"""
Mashing engine: enzymatic hydrolysis of starch.
Models alpha/beta-amylase activity as a function of temperature and pH,
producing maltose, glucose, and dextrins from starch over time.
"""

import numpy as np
from scipy.integrate import solve_ivp
from dataclasses import dataclass
from typing import List


@dataclass
class MashConfig:
    grain_kg: float          # total grain mass (kg)
    water_L: float           # strike water volume (liters)
    temp_c: float            # mash temperature (°C)
    pH: float                # mash pH
    time_min: float          # mash duration (minutes)
    grain_type: str          # 'barley' | 'wheat'


def alpha_amylase_activity(temp_c: float, pH: float) -> float:
    """
    Relative activity of α-amylase (0–1).
    Optimal: 68–72°C, pH 5.3–5.7.
    Denaturing: >75°C rapidly, <50°C slow.
    """
    temp_opt = 70.0
    pH_opt = 5.5
    sigma_T = 6.0
    sigma_pH = 0.5

    temp_factor = np.exp(-((temp_c - temp_opt) ** 2) / (2 * sigma_T ** 2))
    pH_factor = np.exp(-((pH - pH_opt) ** 2) / (2 * sigma_pH ** 2))

    # Rapid denaturation above 76°C
    if temp_c > 76:
        temp_factor *= np.exp(-(temp_c - 76) * 0.5)

    return float(np.clip(temp_factor * pH_factor, 0, 1))


def beta_amylase_activity(temp_c: float, pH: float) -> float:
    """
    Relative activity of β-amylase (0–1).
    Optimal: 60–65°C, pH 5.4–5.5.
    Denaturing: >68°C (less thermostable than alpha).
    """
    temp_opt = 63.0
    pH_opt = 5.45
    sigma_T = 4.0
    sigma_pH = 0.4

    temp_factor = np.exp(-((temp_c - temp_opt) ** 2) / (2 * sigma_T ** 2))
    pH_factor = np.exp(-((pH - pH_opt) ** 2) / (2 * sigma_pH ** 2))

    if temp_c > 68:
        temp_factor *= np.exp(-(temp_c - 68) * 0.8)

    return float(np.clip(temp_factor * pH_factor, 0, 1))


def ferulic_acid_rest_activity(temp_c: float) -> float:
    """Ferulic acid rest (40–45°C) activates feruloyl esterase."""
    if 38 <= temp_c <= 47:
        return 1.0 - abs(temp_c - 42.5) / 4.5
    return 0.0


def simulate_mashing(config: MashConfig, n_points: int = 60) -> dict:
    """
    Simulate mash biochemistry using coupled ODEs.

    State vector:
      y[0] = starch (g/L)
      y[1] = maltose (g/L)
      y[2] = glucose (g/L)
      y[3] = dextrins (g/L)
      y[4] = ferulic_acid (mg/L)

    Returns time-series dict with concentrations at each time point.
    """
    # Calculate initial concentrations
    starch_pct = 0.65 if config.grain_type == 'barley' else 0.70
    total_starch_g = config.grain_kg * 1000 * starch_pct
    vol_L = config.water_L

    # Ferulic acid content in malt: ~500mg/kg
    ferulic_total_mg = config.grain_kg * 500

    alpha_act = alpha_amylase_activity(config.temp_c, config.pH)
    beta_act = beta_amylase_activity(config.temp_c, config.pH)
    ferulic_rest = ferulic_acid_rest_activity(config.temp_c)

    # Kinetic constants (g/L per minute)
    # Alpha amylase: liquefaction, produces dextrins + some maltose
    k_alpha = 0.08 * alpha_act          # starch → dextrins
    k_alpha_maltose = 0.02 * alpha_act  # starch → maltose (minor)

    # Beta amylase: saccharification, produces maltose from dextrins
    k_beta_starch = 0.05 * beta_act     # starch → maltose
    k_beta_dextrin = 0.04 * beta_act    # dextrins → maltose

    # Glucose release from maltose (minor, via β-glucosidase)
    k_glucose = 0.005 * alpha_act

    # Ferulic acid release rate
    k_ferulic = 0.03 * ferulic_rest if ferulic_rest > 0 else 0.005

    # Polyphenol (catechin) extraction: driven by temperature
    catechin_mg_per_kg = 150
    catechin_total = config.grain_kg * catechin_mg_per_kg
    catechin_extract_rate = 0.02 * (config.temp_c / 70)

    # Silicon: ~20mg/L baseline from barley
    silicon_mg_L = 20.0 if config.grain_type == 'barley' else 10.0

    y0 = [
        total_starch_g / vol_L,    # starch g/L
        0.0,                        # maltose g/L
        0.0,                        # glucose g/L
        0.0,                        # dextrins g/L
        0.0,                        # ferulic acid mg/L
        0.0,                        # catechin mg/L
    ]

    def dydt(t, y):
        starch, maltose, glucose, dextrins, ferulic, catechin = y

        # Starch → dextrins (alpha-amylase liquefaction)
        r_alpha_liquefy = k_alpha * starch if starch > 0 else 0

        # Starch → maltose (beta-amylase direct)
        r_beta_starch = k_beta_starch * starch if starch > 0 else 0

        # Starch → maltose (alpha-amylase minor)
        r_alpha_maltose = k_alpha_maltose * starch if starch > 0 else 0

        # Dextrins → maltose (beta-amylase)
        r_beta_dextrin = k_beta_dextrin * dextrins if dextrins > 0 else 0

        # Maltose → glucose (minor)
        r_glucose = k_glucose * maltose if maltose > 0 else 0

        # Ferulic acid extraction (limited)
        ferulic_max = ferulic_total_mg / vol_L
        r_ferulic = k_ferulic * (ferulic_max - ferulic) if ferulic < ferulic_max else 0

        # Catechin extraction
        catechin_max = catechin_total / vol_L
        r_catechin = catechin_extract_rate * (catechin_max - catechin) if catechin < catechin_max else 0

        d_starch = -(r_alpha_liquefy + r_beta_starch + r_alpha_maltose)
        d_maltose = r_beta_starch + r_alpha_maltose + r_beta_dextrin - r_glucose
        d_glucose = r_glucose
        d_dextrins = r_alpha_liquefy - r_beta_dextrin
        d_ferulic = r_ferulic
        d_catechin = r_catechin

        return [d_starch, d_maltose, d_glucose, d_dextrins, d_ferulic, d_catechin]

    t_span = (0, config.time_min)
    t_eval = np.linspace(0, config.time_min, n_points)

    sol = solve_ivp(dydt, t_span, y0, t_eval=t_eval, method='RK45', rtol=1e-6)

    # Convert to mg/L for uniformity (starch/maltose/glucose in g/L kept as-is for wort)
    results = {
        "time_min": sol.t.tolist(),
        "starch_g_L": np.maximum(sol.y[0], 0).tolist(),
        "maltose_g_L": np.maximum(sol.y[1], 0).tolist(),
        "glucose_g_L": np.maximum(sol.y[2], 0).tolist(),
        "dextrins_g_L": np.maximum(sol.y[3], 0).tolist(),
        "ferulic_acid_mg_L": np.maximum(sol.y[4], 0).tolist(),
        "catechin_mg_L": np.maximum(sol.y[5], 0).tolist(),
        "silicon_mg_L": [silicon_mg_L] * n_points,
        "alpha_amylase_activity": alpha_act,
        "beta_amylase_activity": beta_act,
        "ferulic_rest_active": ferulic_rest > 0.3,
        "efficiency_percent": None  # calculated after
    }

    # Mash efficiency: fraction of theoretical fermentable sugars extracted
    starch_initial = y0[0]
    starch_final = max(sol.y[0][-1], 0)
    sugars_final = max(sol.y[1][-1], 0) + max(sol.y[2][-1], 0)
    if starch_initial > 0:
        results["efficiency_percent"] = round(
            (sugars_final / starch_initial) * 100, 1
        )

    return results
