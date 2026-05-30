"""
Optimization engine: suggest recipe adjustments to reach health objectives.

Uses scipy.optimize.minimize with bounded parameters to find ingredient/process
combinations that maximize or minimize target molecular profiles.
"""

import numpy as np
from scipy.optimize import minimize, differential_evolution
from typing import Dict, List, Optional
from dataclasses import dataclass

from .mashing import simulate_mashing, MashConfig
from .boiling import simulate_boiling, BoilConfig, HopAddition
from .fermentation import simulate_fermentation, FermentationConfig


@dataclass
class OptimizationObjective:
    maximize_antioxidants: float = 0.0      # weight 0–1
    minimize_hepatotoxicity: float = 0.0    # weight 0–1
    maximize_b_vitamins: float = 0.0        # weight 0–1
    maximize_bone_health: float = 0.0       # weight 0–1
    minimize_estrogenic: float = 0.0        # weight 0–1
    minimize_psicoativo: float = 0.0        # weight 0–1
    minimize_acetaldehyde: float = 0.0      # weight 0–1


def score_recipe(final_molecules: dict, objective: OptimizationObjective) -> float:
    """
    Compute a composite health score for a recipe's final molecular profile.
    Higher = better (we minimize negative score).
    """
    score = 0.0

    # Antioxidants: ferulic acid + catechin + xanthohumol + iso-alpha
    antioxidant_score = (
        min(final_molecules.get("ferulic_acid_mg_L", 0) / 5.0, 1.0) * 0.3 +
        min(final_molecules.get("catechin_mg_L", 0) / 50.0, 1.0) * 0.4 +
        min(final_molecules.get("xanthohumol_mg_L", 0) / 0.5, 1.0) * 0.2 +
        min(final_molecules.get("iso_alpha_acids_mg_L", 0) / 60.0, 1.0) * 0.1
    )
    score += objective.maximize_antioxidants * antioxidant_score

    # B vitamins: B6 + folate
    bvitamin_score = (
        min(final_molecules.get("vitamin_b6_mg_L", 0) / 1.0, 1.0) * 0.6 +
        min(final_molecules.get("folate_mg_L", 0) / 0.15, 1.0) * 0.4
    )
    score += objective.maximize_b_vitamins * bvitamin_score

    # Bone health: silicon + 8-prenylnaringenin
    bone_score = (
        min(final_molecules.get("silicon_mg_L", 0) / 30.0, 1.0) * 0.8 +
        min(final_molecules.get("8_prenylnaringenin_mg_L", 0) / 0.05, 1.0) * 0.2
    )
    score += objective.maximize_bone_health * bone_score

    # Minimize hepatotoxicity: ethanol + acetaldehyde (negative contribution)
    hepa_penalty = (
        min(final_molecules.get("ethanol_g_L", 0) / 50.0, 1.0) * 0.7 +
        min(final_molecules.get("acetaldehyde_mg_L", 0) / 5.0, 1.0) * 0.3
    )
    score -= objective.minimize_hepatotoxicity * hepa_penalty

    # Minimize acetaldehyde
    acetald_penalty = min(final_molecules.get("acetaldehyde_mg_L", 0) / 5.0, 1.0)
    score -= objective.minimize_acetaldehyde * acetald_penalty

    # Minimize estrogenic activity (8-PN)
    estrogenic_penalty = min(final_molecules.get("8_prenylnaringenin_mg_L", 0) / 0.1, 1.0)
    score -= objective.minimize_estrogenic * estrogenic_penalty

    return score


def run_full_simulation(params: dict) -> dict:
    """Run mashing → boiling → fermentation and return final molecules."""
    # Mashing
    mash_cfg = MashConfig(
        grain_kg=params.get("grain_kg", 4.0),
        water_L=params.get("water_L", 25.0),
        temp_c=params.get("mash_temp_c", 67.0),
        pH=params.get("mash_pH", 5.4),
        time_min=params.get("mash_time_min", 60.0),
        grain_type=params.get("grain_type", "barley")
    )
    mash_result = simulate_mashing(mash_cfg, n_points=30)

    # Boiling
    hop_weight = params.get("hop_weight_g", 30.0)
    hops = [
        HopAddition("Bittering", hop_weight * 0.7, 0.10, 60),
        HopAddition("Aroma", hop_weight * 0.3, 0.05, 10)
    ] if hop_weight > 0 else []

    boil_cfg = BoilConfig(
        wort_volume_L=mash_cfg.water_L * 0.85,
        boil_time_min=params.get("boil_time_min", 60.0),
        hops=hops,
        initial_maltose_g_L=mash_result["maltose_g_L"][-1],
        initial_glucose_g_L=mash_result["glucose_g_L"][-1],
        initial_ferulic_acid_mg_L=mash_result["ferulic_acid_mg_L"][-1],
        initial_catechin_mg_L=mash_result["catechin_mg_L"][-1],
        initial_silicon_mg_L=mash_result["silicon_mg_L"][-1],
    )
    boil_result = simulate_boiling(boil_cfg, n_points=30)

    # Fermentation
    ferm_cfg = FermentationConfig(
        initial_maltose_g_L=boil_result["catechin_mg_L"][-1],  # negligible
        initial_glucose_g_L=boil_result["iso_alpha_acids_mg_L"][-1],  # proxy, fixed below
        temp_c=params.get("ferm_temp_c", 20.0),
        pH=params.get("ferm_pH", 5.2),
        time_hr=params.get("ferm_time_hr", 168.0),
        honey_addition_g_L=params.get("honey_g_L", 0.0),
    )
    # Override with actual sugars from boiling
    ferm_cfg.initial_maltose_g_L = boil_cfg.initial_maltose_g_L
    ferm_cfg.initial_glucose_g_L = boil_cfg.initial_glucose_g_L
    ferm_cfg.initial_iso_alpha_mg_L = boil_result["iso_alpha_acids_mg_L"][-1]
    ferm_cfg.initial_xanthohumol_mg_L = boil_result["xanthohumol_mg_L"][-1]
    ferm_cfg.initial_ferulic_acid_mg_L = boil_result["ferulic_acid_mg_L"][-1]
    ferm_cfg.initial_catechin_mg_L = boil_result["catechin_mg_L"][-1]
    ferm_cfg.initial_silicon_mg_L = boil_result["silicon_mg_L"][-1]

    ferm_result = simulate_fermentation(ferm_cfg, n_points=30)

    return {
        "ethanol_g_L": ferm_result["ethanol_g_L"][-1],
        "acetaldehyde_mg_L": ferm_result["acetaldehyde_mg_L"][-1],
        "ferulic_acid_mg_L": ferm_result["ferulic_acid_mg_L"][-1],
        "catechin_mg_L": ferm_result["catechin_mg_L"][-1],
        "xanthohumol_mg_L": ferm_result["xanthohumol_mg_L"][-1],
        "iso_alpha_acids_mg_L": ferm_result["iso_alpha_acids_mg_L"][-1],
        "vitamin_b6_mg_L": ferm_result["vitamin_b6_mg_L"][-1],
        "folate_mg_L": ferm_result["folate_mg_L"][-1],
        "silicon_mg_L": ferm_result["silicon_mg_L"][-1],
        "8_prenylnaringenin_mg_L": boil_result["xanthohumol_mg_L"][-1] * 0.05,
        "diacetyl_mg_L": ferm_result["diacetyl_mg_L"][-1],
        "ibu": boil_result.get("ibu", 0),
    }


def optimize_recipe(
    base_params: dict,
    objective: OptimizationObjective,
    bounds_overrides: Optional[Dict] = None
) -> dict:
    """
    Optimize recipe parameters to maximize health score.

    Parameters optimized:
      - grain_kg (1–8)
      - hop_weight_g (0–100)
      - mash_temp_c (60–72)
      - mash_time_min (30–90)
      - ferm_temp_c (12–26)
      - ferm_time_hr (72–336)
      - honey_g_L (0–50)

    Returns suggested parameter changes and expected molecular diff.
    """
    param_names = ["grain_kg", "hop_weight_g", "mash_temp_c", "mash_time_min",
                   "ferm_temp_c", "ferm_time_hr", "honey_g_L"]

    default_bounds = {
        "grain_kg": (1.0, 8.0),
        "hop_weight_g": (0.0, 100.0),
        "mash_temp_c": (60.0, 72.0),
        "mash_time_min": (30.0, 90.0),
        "ferm_temp_c": (12.0, 26.0),
        "ferm_time_hr": (72.0, 336.0),
        "honey_g_L": (0.0, 50.0),
    }
    if bounds_overrides:
        default_bounds.update(bounds_overrides)

    bounds = [default_bounds[p] for p in param_names]

    def objective_fn(x):
        params = dict(base_params)
        for i, name in enumerate(param_names):
            params[name] = x[i]
        try:
            molecules = run_full_simulation(params)
            return -score_recipe(molecules, objective)  # minimize negative
        except Exception:
            return 1e6

    x0 = [base_params.get(p, (b[0] + b[1]) / 2) for p, b in zip(param_names, bounds)]

    result = differential_evolution(
        objective_fn, bounds,
        maxiter=50, popsize=8, seed=42, tol=0.01
    )

    optimized_params = {p: result.x[i] for i, p in enumerate(param_names)}
    baseline_molecules = run_full_simulation(base_params)
    optimized_molecules = run_full_simulation({**base_params, **optimized_params})

    # Compute molecular diff
    molecular_diff = {}
    for mol, val in optimized_molecules.items():
        if isinstance(val, (int, float)) and mol in baseline_molecules:
            baseline_val = baseline_molecules[mol]
            if baseline_val and baseline_val != 0:
                molecular_diff[mol] = {
                    "before": round(baseline_val, 4),
                    "after": round(val, 4),
                    "change_pct": round((val - baseline_val) / baseline_val * 100, 1)
                }

    return {
        "success": result.success,
        "optimized_params": {k: round(v, 2) for k, v in optimized_params.items()},
        "param_changes": {
            p: {
                "before": round(base_params.get(p, 0), 2),
                "after": round(optimized_params[p], 2)
            }
            for p in param_names
        },
        "molecular_diff": molecular_diff,
        "score_before": round(score_recipe(baseline_molecules, objective), 4),
        "score_after": round(score_recipe(optimized_molecules, objective), 4),
    }
