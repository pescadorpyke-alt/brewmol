"""
BrewMol — Reverse Solver
Finds the top-5 ingredient combinations that best match a target physiological profile.

Algorithm:
  1. Score compounds by relevance to target (dot product)
  2. Generate candidate subsets (greedy + random perturbation)
  3. For each non-conflicting subset, optimize doses via scipy SLSQP
  4. Rank by match score (1 - mean absolute deviation)
  5. Return top-5 unique recipes
"""

import json
import random
from collections import Counter
from itertools import combinations
from pathlib import Path

import numpy as np
from scipy.optimize import minimize

DATA_DIR = Path(__file__).parent.parent / "data"

EFFECT_KEYS = [
    "neuroprotection",
    "relaxation",
    "focus",
    "anti_inflammatory",
    "cardiovascular",
    "adaptogenic",
    "gabaergic",
]


# ── Data loading ──────────────────────────────────────────────────────────────

def load_compounds():
    with open(DATA_DIR / "compounds.json", encoding="utf-8") as f:
        return json.load(f)


def load_conflicts():
    with open(DATA_DIR / "conflicts.json", encoding="utf-8") as f:
        return json.load(f)


# ── Utility ───────────────────────────────────────────────────────────────────

def compound_relevance(compound: dict, target_vec: np.ndarray) -> float:
    """Dot product of compound effect vector with target — measures relevance."""
    eff = np.array([compound["effects"].get(k, 0.0) for k in EFFECT_KEYS])
    return float(np.dot(eff, target_vec))


def build_effect_matrix(subset: list) -> np.ndarray:
    """Return (n_compounds × n_effects) matrix."""
    return np.array([[c["effects"].get(k, 0.0) for k in EFFECT_KEYS] for c in subset])


def brew_style_for(active_compounds: list) -> str:
    styles = [s for c in active_compounds for s in c.get("brew_compatible", [])]
    if not styles:
        return "chá funcional frio"
    return Counter(styles).most_common(1)[0][0]


# ── Per-subset optimizer ──────────────────────────────────────────────────────

def optimize_doses(subset: list, target_vec: np.ndarray) -> tuple[np.ndarray, float]:
    """
    Find doses x ∈ [0,1]^n that minimise ||clip(A·x, 0, 1) - target||².
    Tries multiple random starting points and returns the best result.
    """
    n = len(subset)
    A = build_effect_matrix(subset)  # (n, 7)

    def objective(x: np.ndarray) -> float:
        achieved = np.clip(A.T @ x, 0.0, 1.0)
        return float(np.sum((achieved - target_vec) ** 2))

    def gradient(x: np.ndarray) -> np.ndarray:
        raw = A.T @ x
        grad_mask = np.where((raw >= 0.0) & (raw <= 1.0), 1.0, 0.0)
        diff = np.clip(raw, 0.0, 1.0) - target_vec
        return 2.0 * A @ (grad_mask * diff)

    bounds = [(0.0, 1.0)] * n
    best_res = None

    rng = np.random.default_rng(42)
    for _ in range(6):
        x0 = rng.uniform(0.15, 0.85, n)
        res = minimize(
            objective, x0, jac=gradient,
            method="SLSQP", bounds=bounds,
            options={"maxiter": 600, "ftol": 1e-9},
        )
        if best_res is None or res.fun < best_res.fun:
            best_res = res

    return best_res.x, best_res.fun


# ── Recipe builder ────────────────────────────────────────────────────────────

def build_recipe(
    subset: list,
    doses: np.ndarray,
    targets: dict,
    conflicts_avoided: list,
) -> dict | None:
    """Convert optimised doses + subset into a structured recipe dict."""

    target_vec = np.array([targets.get(k, 0.0) for k in EFFECT_KEYS])

    # Active compounds (dose threshold: 5 %)
    active = [(c, float(d)) for c, d in zip(subset, doses) if float(d) >= 0.05]
    if not active:
        return None

    ingredients = []
    for comp, dose_norm in active:
        dose_g = comp["dose_min_g"] + dose_norm * (comp["dose_max_g"] - comp["dose_min_g"])
        contributes = [
            k for k in EFFECT_KEYS
            if comp["effects"].get(k, 0.0) >= 0.4 and targets.get(k, 0.0) > 0.0
        ]
        ingredients.append({
            "id":             comp["id"],
            "name":           comp["name"],
            "dose_g":         round(dose_g, 2),
            "key_compounds":  comp.get("key_compounds", []),
            "contributes_to": contributes,
            "brew_compatible": comp.get("brew_compatible", []),
        })

    # Achieved profile
    A_active = build_effect_matrix([c for c, _ in active])
    d_active = np.array([d for _, d in active])
    achieved_raw = np.clip(A_active.T @ d_active, 0.0, 1.0)
    achieved = {k: round(float(v), 3) for k, v in zip(EFFECT_KEYS, achieved_raw)}

    # Match score: 1 − (mean |achieved − target|) for non-zero target dimensions
    active_dims = [k for k in EFFECT_KEYS if targets.get(k, 0.0) > 0.0]
    if not active_dims:
        active_dims = EFFECT_KEYS
    deviations = [abs(achieved.get(k, 0.0) - targets.get(k, 0.0)) for k in active_dims]
    match = max(0.0, 1.0 - sum(deviations) / len(active_dims))

    brew_style = brew_style_for([c for c, _ in active])

    return {
        "match_score":      round(match, 3),
        "match_pct":        round(match * 100, 1),
        "ingredients":      ingredients,
        "profile_achieved": achieved,
        "profile_target":   {k: targets.get(k, 0.0) for k in EFFECT_KEYS},
        "conflicts_avoided": conflicts_avoided,
        "brew_style":       brew_style,
    }


# ── Main solver ───────────────────────────────────────────────────────────────

def solve_reverse(targets: dict, constraints: dict) -> dict:
    """
    Entry point: find top-5 recipes that best match `targets`.

    targets:     {effect_key: 0.0–1.0, ...}
    constraints: {max_ingredients, exclude_alcohol, abv_max}
    """
    compounds = load_compounds()
    conflicts_data = load_conflicts()

    max_ings = max(2, min(8, int(constraints.get("max_ingredients", 5))))
    exclude_alcohol = bool(constraints.get("exclude_alcohol", True))

    # Filter
    if exclude_alcohol:
        compounds = [c for c in compounds if not c.get("contains_alcohol", False)]

    # Build conflict lookup
    conflict_pairs: set[tuple[str, str]] = set()
    conflict_reasons: dict[tuple[str, str], str] = {}
    for pair in conflicts_data:
        a, b, reason = pair["compound_a"], pair["compound_b"], pair.get("reason", "conflito")
        conflict_pairs.add((a, b))
        conflict_pairs.add((b, a))
        conflict_reasons[(a, b)] = reason
        conflict_reasons[(b, a)] = reason

    # Rank compounds by relevance
    target_vec = np.array([targets.get(k, 0.0) for k in EFFECT_KEYS])
    scored = sorted(compounds, key=lambda c: compound_relevance(c, target_vec), reverse=True)

    # Candidate pool: top 3×max_ings compounds (at least 6)
    pool_size = min(len(scored), max(6, max_ings * 3))
    pool = scored[:pool_size]
    n_pool = len(pool)
    n_pick = min(max_ings, n_pool)

    # ── Generate diverse candidate subsets ────────────────────────────────────
    candidate_sets: list[tuple[int, ...]] = []

    # 1. All subsets if pool is small
    if n_pool <= 12:
        candidate_sets.extend(combinations(range(n_pool), n_pick))
    else:
        # Greedy top-k
        candidate_sets.append(tuple(range(n_pick)))
        # Random perturbations
        rng_py = random.Random(7)
        for _ in range(300):
            s = tuple(sorted(rng_py.sample(range(n_pool), n_pick)))
            candidate_sets.append(s)

    # Deduplicate candidate sets
    candidate_sets = list(dict.fromkeys(candidate_sets))

    # ── Optimise each non-conflicting subset ──────────────────────────────────
    seen_sigs: set[frozenset] = set()
    recipes: list[dict] = []

    for sub_idx in candidate_sets:
        raw_subset = [pool[i] for i in sub_idx]

        # Greedily remove conflicting compounds, recording avoidances
        valid: list[dict] = []
        avoided: list[str] = []
        for comp in raw_subset:
            blocked = False
            for existing in valid:
                key = (existing["id"], comp["id"])
                if key in conflict_pairs:
                    avoided.append(
                        f"{existing['name']} + {comp['name']}: {conflict_reasons[key]}"
                    )
                    blocked = True
                    break
            if not blocked:
                valid.append(comp)

        if len(valid) < 2:
            continue

        sig = frozenset(c["id"] for c in valid)
        if sig in seen_sigs:
            continue
        seen_sigs.add(sig)

        # Optimise doses
        doses, _ = optimize_doses(valid, target_vec)

        recipe = build_recipe(valid, doses, targets, avoided)
        if recipe and recipe["ingredients"]:
            recipes.append(recipe)

    # ── Rank and deduplicate by active-ingredient fingerprint ─────────────────
    recipes.sort(key=lambda r: -r["match_score"])

    seen_finals: set[frozenset] = set()
    unique: list[dict] = []
    for r in recipes:
        fs = frozenset(i["id"] for i in r["ingredients"])
        if fs not in seen_finals:
            seen_finals.add(fs)
            unique.append(r)

    top5 = unique[:5]
    for rank, r in enumerate(top5, start=1):
        r["rank"] = rank

    return {"recipes": top5}
