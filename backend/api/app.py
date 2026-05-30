"""
BrewMol API — Flask backend serving simulation endpoints.
"""

import json
import os
import sys
from pathlib import Path

from flask import Flask, jsonify, request
from flask_cors import CORS

# Add parent dir to path for engine imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from engines.mashing import simulate_mashing, MashConfig
from engines.boiling import simulate_boiling, BoilConfig, HopAddition
from engines.fermentation import simulate_fermentation, FermentationConfig
from engines.optimizer import optimize_recipe, OptimizationObjective, run_full_simulation
from routes.reverse import reverse_bp

app = Flask(__name__)
CORS(app)
app.register_blueprint(reverse_bp)

DATA_DIR = Path(__file__).parent.parent / "data"


def load_molecules():
    with open(DATA_DIR / "molecules.json") as f:
        return json.load(f)


@app.route("/api/molecules", methods=["GET"])
def get_molecules():
    data = load_molecules()
    return jsonify(data["molecules"])


@app.route("/api/ingredients", methods=["GET"])
def get_ingredients():
    data = load_molecules()
    return jsonify(data["ingredients"])


@app.route("/api/physio-systems", methods=["GET"])
def get_physio_systems():
    data = load_molecules()
    return jsonify(data["physiological_systems"])


@app.route("/api/simulate/mashing", methods=["POST"])
def api_simulate_mashing():
    body = request.get_json()
    try:
        cfg = MashConfig(
            grain_kg=float(body.get("grain_kg", 4.0)),
            water_L=float(body.get("water_L", 25.0)),
            temp_c=float(body.get("temp_c", 67.0)),
            pH=float(body.get("pH", 5.4)),
            time_min=float(body.get("time_min", 60.0)),
            grain_type=body.get("grain_type", "barley")
        )
        result = simulate_mashing(cfg)
        return jsonify({"ok": True, "data": result})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 400


@app.route("/api/simulate/boiling", methods=["POST"])
def api_simulate_boiling():
    body = request.get_json()
    try:
        raw_hops = body.get("hops", [])
        hops = [
            HopAddition(
                name=h.get("name", "Hop"),
                weight_g=float(h["weight_g"]),
                alpha_acid_pct=float(h.get("alpha_acid_pct", 0.10)),
                time_min=float(h.get("time_min", 60)),
                xanthohumol_pct=float(h.get("xanthohumol_pct", 0.003)),
                myrcene_pct=float(h.get("myrcene_pct", 0.015)),
            )
            for h in raw_hops
        ]
        cfg = BoilConfig(
            wort_volume_L=float(body.get("wort_volume_L", 21.0)),
            boil_time_min=float(body.get("boil_time_min", 60.0)),
            hops=hops,
            initial_maltose_g_L=float(body.get("initial_maltose_g_L", 100.0)),
            initial_glucose_g_L=float(body.get("initial_glucose_g_L", 5.0)),
            initial_ferulic_acid_mg_L=float(body.get("initial_ferulic_acid_mg_L", 2.0)),
            initial_catechin_mg_L=float(body.get("initial_catechin_mg_L", 20.0)),
            initial_silicon_mg_L=float(body.get("initial_silicon_mg_L", 20.0)),
        )
        result = simulate_boiling(cfg)
        return jsonify({"ok": True, "data": result})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 400


@app.route("/api/simulate/fermentation", methods=["POST"])
def api_simulate_fermentation():
    body = request.get_json()
    try:
        cfg = FermentationConfig(
            initial_maltose_g_L=float(body.get("initial_maltose_g_L", 80.0)),
            initial_glucose_g_L=float(body.get("initial_glucose_g_L", 5.0)),
            initial_X0_g_L=float(body.get("initial_X0_g_L", 0.05)),
            temp_c=float(body.get("temp_c", 20.0)),
            pH=float(body.get("pH", 5.2)),
            time_hr=float(body.get("time_hr", 168.0)),
            yeast_strain=body.get("yeast_strain", "saccharomyces"),
            initial_ferulic_acid_mg_L=float(body.get("initial_ferulic_acid_mg_L", 2.0)),
            initial_catechin_mg_L=float(body.get("initial_catechin_mg_L", 20.0)),
            initial_iso_alpha_mg_L=float(body.get("initial_iso_alpha_mg_L", 30.0)),
            initial_xanthohumol_mg_L=float(body.get("initial_xanthohumol_mg_L", 0.2)),
            initial_silicon_mg_L=float(body.get("initial_silicon_mg_L", 20.0)),
            honey_addition_g_L=float(body.get("honey_addition_g_L", 0.0)),
            vitamin_b6_mg_L=float(body.get("vitamin_b6_mg_L", 0.4)),
            folate_mg_L=float(body.get("folate_mg_L", 0.04)),
        )
        result = simulate_fermentation(cfg)
        return jsonify({"ok": True, "data": result})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 400


@app.route("/api/simulate/full", methods=["POST"])
def api_simulate_full():
    """
    Full pipeline: mashing → boiling → fermentation.
    Accepts a simplified recipe spec and runs all three stages.
    """
    body = request.get_json()
    try:
        # Stage 1: Mashing
        grain_type = body.get("grain_type", "barley")
        grain_kg = float(body.get("grain_kg", 4.0))
        water_L = float(body.get("water_L", 25.0))
        mash_temp = float(body.get("mash_temp_c", 67.0))
        mash_pH = float(body.get("mash_pH", 5.4))
        mash_time = float(body.get("mash_time_min", 60.0))

        mash_cfg = MashConfig(
            grain_kg=grain_kg, water_L=water_L,
            temp_c=mash_temp, pH=mash_pH,
            time_min=mash_time, grain_type=grain_type
        )
        mash = simulate_mashing(mash_cfg, n_points=60)

        # Stage 2: Boiling
        raw_hops = body.get("hops", [])
        hops = [
            HopAddition(
                name=h.get("name", "Hop"),
                weight_g=float(h["weight_g"]),
                alpha_acid_pct=float(h.get("alpha_acid_pct", 0.10)),
                time_min=float(h.get("time_min", 60)),
            )
            for h in raw_hops
        ]
        boil_vol = water_L * 0.85
        boil_cfg = BoilConfig(
            wort_volume_L=boil_vol,
            boil_time_min=float(body.get("boil_time_min", 60.0)),
            hops=hops,
            initial_maltose_g_L=mash["maltose_g_L"][-1],
            initial_glucose_g_L=mash["glucose_g_L"][-1],
            initial_ferulic_acid_mg_L=mash["ferulic_acid_mg_L"][-1],
            initial_catechin_mg_L=mash["catechin_mg_L"][-1],
            initial_silicon_mg_L=mash["silicon_mg_L"][-1],
        )
        boil = simulate_boiling(boil_cfg, n_points=60)

        # Add gruit herbs if specified
        herbs = body.get("herbs", {})
        thujone_mg_L = 0.0
        if herbs.get("artemisia_g", 0) > 0:
            # Artemisia: ~2mg thujone per gram, partial extraction
            thujone_mg_L = (herbs["artemisia_g"] * 2.0 * 0.4) / boil_vol
            thujone_mg_L = min(thujone_mg_L, 0.5)  # EU regulatory cap

        # Honey
        honey_g_L = float(body.get("honey_g_L", 0.0))

        # Stage 3: Fermentation
        ferm_cfg = FermentationConfig(
            initial_maltose_g_L=boil_cfg.initial_maltose_g_L,
            initial_glucose_g_L=boil_cfg.initial_glucose_g_L,
            temp_c=float(body.get("ferm_temp_c", 20.0)),
            pH=float(body.get("ferm_pH", 5.2)),
            time_hr=float(body.get("ferm_time_hr", 168.0)),
            yeast_strain=body.get("yeast_strain", "saccharomyces"),
            initial_ferulic_acid_mg_L=boil["ferulic_acid_mg_L"][-1],
            initial_catechin_mg_L=boil["catechin_mg_L"][-1],
            initial_iso_alpha_mg_L=boil["iso_alpha_acids_mg_L"][-1],
            initial_xanthohumol_mg_L=boil["xanthohumol_mg_L"][-1],
            initial_silicon_mg_L=boil["silicon_mg_L"][-1],
            honey_addition_g_L=honey_g_L,
        )
        ferm = simulate_fermentation(ferm_cfg, n_points=120)

        return jsonify({
            "ok": True,
            "mashing": mash,
            "boiling": boil,
            "fermentation": ferm,
            "final_profile": {
                "ethanol_abv": ferm["final_abv"],
                "ethanol_g_L": round(ferm["ethanol_g_L"][-1], 2),
                "acetaldehyde_mg_L": ferm["final_acetaldehyde_mg_L"],
                "diacetyl_mg_L": ferm["final_diacetyl_mg_L"],
                "iso_alpha_acids_mg_L": round(ferm["iso_alpha_acids_mg_L"][-1], 2),
                "xanthohumol_mg_L": round(ferm["xanthohumol_mg_L"][-1], 4),
                "ferulic_acid_mg_L": round(ferm["ferulic_acid_mg_L"][-1], 3),
                "catechin_mg_L": round(ferm["catechin_mg_L"][-1], 2),
                "silicon_mg_L": round(ferm["silicon_mg_L"][-1], 1),
                "vitamin_b6_mg_L": round(ferm["vitamin_b6_mg_L"][-1], 3),
                "folate_mg_L": round(ferm["folate_mg_L"][-1], 4),
                "ethyl_acetate_mg_L": round(ferm["ethyl_acetate_mg_L"][-1], 2),
                "isoamyl_acetate_mg_L": round(ferm["isoamyl_acetate_mg_L"][-1], 3),
                "isoamyl_alcohol_mg_L": round(ferm["isoamyl_alcohol_mg_L"][-1], 2),
                "thujone_mg_L": round(thujone_mg_L, 3),
                "8_prenylnaringenin_mg_L": round(boil["xanthohumol_mg_L"][-1] * 0.05, 5),
                "ibu": boil["ibu"],
                "apparent_attenuation_pct": ferm["apparent_attenuation_pct"],
            }
        })
    except Exception as e:
        import traceback
        return jsonify({"ok": False, "error": str(e), "trace": traceback.format_exc()}), 400


@app.route("/api/optimize", methods=["POST"])
def api_optimize():
    body = request.get_json()
    try:
        obj_raw = body.get("objective", {})
        objective = OptimizationObjective(
            maximize_antioxidants=float(obj_raw.get("maximize_antioxidants", 0)),
            minimize_hepatotoxicity=float(obj_raw.get("minimize_hepatotoxicity", 0)),
            maximize_b_vitamins=float(obj_raw.get("maximize_b_vitamins", 0)),
            maximize_bone_health=float(obj_raw.get("maximize_bone_health", 0)),
            minimize_estrogenic=float(obj_raw.get("minimize_estrogenic", 0)),
            minimize_psicoativo=float(obj_raw.get("minimize_psicoativo", 0)),
            minimize_acetaldehyde=float(obj_raw.get("minimize_acetaldehyde", 0)),
        )
        base_params = body.get("base_params", {
            "grain_kg": 4.0, "hop_weight_g": 30.0,
            "mash_temp_c": 67.0, "ferm_temp_c": 20.0,
            "ferm_time_hr": 168.0, "honey_g_L": 0.0,
        })
        result = optimize_recipe(base_params, objective)
        return jsonify({"ok": True, "data": result})
    except Exception as e:
        import traceback
        return jsonify({"ok": False, "error": str(e), "trace": traceback.format_exc()}), 400


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "BrewMol API"})


if __name__ == "__main__":
    app.run(debug=True, port=5001, host="0.0.0.0")
