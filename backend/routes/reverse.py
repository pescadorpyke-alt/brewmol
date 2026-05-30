"""
BrewMol — /api/reverse Blueprint
POST /api/reverse  →  top-5 recipes matching the requested physiological profile
"""

import sys
import traceback
from pathlib import Path

from flask import Blueprint, jsonify, request

# Make parent dir importable
sys.path.insert(0, str(Path(__file__).parent.parent))
from services.solver import solve_reverse

reverse_bp = Blueprint("reverse", __name__)

VALID_EFFECTS = {
    "neuroprotection", "relaxation", "focus", "anti_inflammatory",
    "cardiovascular", "adaptogenic", "gabaergic",
}


@reverse_bp.route("/api/reverse", methods=["POST"])
def api_reverse():
    body = request.get_json(silent=True)
    if not body:
        return jsonify({"ok": False, "error": "JSON body required"}), 400

    # ── Validate targets ──────────────────────────────────────────────────────
    raw_targets = body.get("targets", {})
    if not raw_targets:
        return jsonify({"ok": False, "error": "'targets' field required"}), 400

    targets: dict[str, float] = {}
    for k, v in raw_targets.items():
        if k not in VALID_EFFECTS:
            return jsonify({"ok": False, "error": f"Unknown effect key: '{k}'"}), 400
        try:
            clamped = max(0.0, min(1.0, float(v)))
        except (TypeError, ValueError):
            return jsonify({"ok": False, "error": f"Invalid value for '{k}': {v}"}), 400
        targets[k] = clamped

    # ── Validate constraints ──────────────────────────────────────────────────
    raw_c = body.get("constraints", {})
    constraints = {
        "max_ingredients": int(raw_c.get("max_ingredients", 5)),
        "exclude_alcohol":  bool(raw_c.get("exclude_alcohol", True)),
        "abv_max":          float(raw_c.get("abv_max", 0.5)),
    }

    # ── Solve ─────────────────────────────────────────────────────────────────
    try:
        result = solve_reverse(targets, constraints)
        return jsonify({"ok": True, **result})
    except Exception as exc:
        return jsonify({
            "ok":    False,
            "error": str(exc),
            "trace": traceback.format_exc(),
        }), 500
