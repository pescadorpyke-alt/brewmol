"""
Fermentation engine: yeast kinetics using Monod growth model + Luedeking-Piret
for ethanol production, with secondary metabolite modeling.

Key model:
  Monod growth: μ = μmax * S / (Ks + S)  [S = substrate concentration]
  Luedeking-Piret: dP/dt = α * dX/dt + β * X

  State variables:
    X  = biomass (g/L, dry weight yeast)
    S  = fermentable sugar (g/L, as glucose equivalent)
    P  = ethanol (g/L)
    A  = acetaldehyde (mg/L)
    Di = diacetyl (mg/L)
    Es = ethyl acetate (mg/L)
    Ia = isoamyl acetate (mg/L)
    Fa = fusel alcohols (isoamyl alcohol, mg/L)
"""

import numpy as np
from scipy.integrate import solve_ivp
from dataclasses import dataclass


@dataclass
class FermentationConfig:
    initial_maltose_g_L: float
    initial_glucose_g_L: float
    initial_X0_g_L: float = 0.05           # initial yeast biomass g/L (dry)
    temp_c: float = 20.0                    # fermentation temperature °C
    pH: float = 5.2
    time_hr: float = 168.0                  # 7 days default
    yeast_strain: str = 'saccharomyces'
    initial_ferulic_acid_mg_L: float = 2.0
    initial_catechin_mg_L: float = 20.0
    initial_iso_alpha_mg_L: float = 30.0
    initial_xanthohumol_mg_L: float = 0.2
    initial_silicon_mg_L: float = 20.0
    honey_addition_g_L: float = 0.0        # extra sugar from honey (g/L)
    vitamin_b6_mg_L: float = 0.4
    folate_mg_L: float = 0.04


def yeast_params(temp_c: float, yeast_strain: str = 'saccharomyces') -> dict:
    """
    Temperature-dependent yeast kinetic parameters.
    Calibrated for Saccharomyces cerevisiae ale strains.
    """
    # Arrhenius adjustment factor relative to 20°C
    T_opt = 20.0
    T_k = temp_c + 273.15
    T_opt_k = T_opt + 273.15
    Ea_growth = 40000   # J/mol
    R = 8.314
    temp_factor = np.exp((Ea_growth / R) * (1 / T_opt_k - 1 / T_k))

    # At too high temps, protein denaturation hurts viability
    if temp_c > 30:
        temp_factor *= np.exp(-(temp_c - 30) * 0.3)

    return {
        "mu_max": 0.40 * float(temp_factor),   # h⁻¹
        "Ks_glucose": 0.5,                      # g/L
        "Ks_maltose": 1.5,                      # g/L (maltose has lower affinity)
        "Y_xs": 0.12,                           # biomass yield on sugar g/g
        "alpha_LP": 2.2,                        # Luedeking-Piret α (growth-assoc.)
        "beta_LP": 0.05,                        # Luedeking-Piret β (non-growth-assoc.)
        "ethanol_inhibition_K": 80,             # g/L ethanol → 50% inhibition
        "acetald_prod_rate": 0.8,               # mg acetaldehyde per g ethanol
        "acetald_reduction_k": 0.15,            # h⁻¹ (ALDH reabsorption)
        "diacetyl_prod_rate": 0.04,             # mg/L per g/L biomass at peak
        "diacetyl_reabs_k": 0.08,              # h⁻¹ after diacetyl peak
        "ester_rate": 0.6,                      # mg ethyl acetate per g ethanol
        "isoamyl_ester_rate": 0.07,             # mg isoamyl acetate per g ethanol
        "fusel_rate": 1.2,                      # mg fusel per g ethanol
        "b6_production_mg_per_g_X": 0.8,       # B6 secreted by yeast g/g biomass
        "folate_production_mg_per_g_X": 0.08,  # folate per g biomass
    }


def simulate_fermentation(config: FermentationConfig, n_points: int = 200) -> dict:
    """
    Simulate full fermentation kinetics.

    Sugar substrate = glucose + maltose (maltose uptake after glucose via diauxic shift).
    Ethanol, acetaldehyde, diacetyl, esters, fusel alcohols tracked.
    """
    params = yeast_params(config.temp_c, config.yeast_strain)

    # Add honey sugars (50% glucose, 50% fructose treated as equivalent)
    honey_sugar_g_L = config.honey_addition_g_L * 0.75  # ~75% fermentable

    # Initial state
    S_glucose = config.initial_glucose_g_L + honey_sugar_g_L * 0.5
    S_maltose = config.initial_maltose_g_L + honey_sugar_g_L * 0.5

    y0 = [
        config.initial_X0_g_L,  # X: biomass g/L
        S_glucose,               # S1: glucose g/L
        S_maltose,               # S2: maltose g/L
        0.0,                     # P: ethanol g/L
        0.0,                     # A: acetaldehyde mg/L
        0.3,                     # Di: diacetyl mg/L (pre-formed before lag)
        0.0,                     # Es: ethyl acetate mg/L
        0.0,                     # Ia: isoamyl acetate mg/L
        0.0,                     # Fa: fusel alcohol (isoamyl) mg/L
        config.vitamin_b6_mg_L,  # B6 mg/L
        config.folate_mg_L,      # Folate mg/L
    ]

    def dydt(t, y):
        X, S1, S2, P, A, Di, Es, Ia, Fa, B6, Folate = y
        X = max(X, 1e-6)

        # Ethanol inhibition (competitive product inhibition)
        ethanol_inhib = 1.0 / (1.0 + P / params["ethanol_inhibition_K"])

        # Monod kinetics with glucose (preferred) and maltose (diauxic)
        # Glucose represses maltose uptake until glucose is low
        glucose_repression = S1 / (S1 + 0.3)   # maltose repressed while glucose present
        mu_glucose = params["mu_max"] * (S1 / (params["Ks_glucose"] + S1)) * ethanol_inhib
        mu_maltose = params["mu_max"] * 0.8 * (S2 / (params["Ks_maltose"] + S2)) * (1 - glucose_repression) * ethanol_inhib

        mu_total = mu_glucose + mu_maltose

        # Biomass growth
        dX = mu_total * X

        # Sugar consumption (yield-based)
        dS1 = -mu_glucose * X / params["Y_xs"] if S1 > 0 else 0
        dS2 = -mu_maltose * X / params["Y_xs"] if S2 > 0 else 0

        # Prevent negative sugars
        if S1 <= 0 and dS1 < 0:
            dS1 = 0
        if S2 <= 0 and dS2 < 0:
            dS2 = 0

        # Ethanol: Luedeking-Piret
        dP = params["alpha_LP"] * dX + params["beta_LP"] * X

        # Acetaldehyde: produced with ethanol, reabsorbed by ALDH
        dA = params["acetald_prod_rate"] * dP - params["acetald_reduction_k"] * A

        # Diacetyl: produced early (alpha-acetolactate), reabsorbed late
        diacetyl_prod = params["diacetyl_prod_rate"] * max(dX, 0)
        dDi = diacetyl_prod - params["diacetyl_reabs_k"] * Di

        # Esters: growth-associated (higher temp = more esters)
        temp_ester_boost = 1 + max(0, (config.temp_c - 18) * 0.05)
        dEs = params["ester_rate"] * dP * temp_ester_boost
        dIa = params["isoamyl_ester_rate"] * dP * temp_ester_boost

        # Fusel alcohols: produced via Ehrlich pathway, more at higher temps
        fusel_temp_factor = 1 + max(0, (config.temp_c - 18) * 0.08)
        dFa = params["fusel_rate"] * dP * fusel_temp_factor

        # B6 and folate: produced by yeast during growth
        dB6 = params["b6_production_mg_per_g_X"] * max(dX, 0)
        dFolate = params["folate_production_mg_per_g_X"] * max(dX, 0)

        return [dX, dS1, dS2, dP, dA, dDi, dEs, dIa, dFa, dB6, dFolate]

    t_eval = np.linspace(0, config.time_hr, n_points)
    sol = solve_ivp(
        dydt, (0, config.time_hr), y0, t_eval=t_eval,
        method='RK45', rtol=1e-6, atol=1e-8
    )

    # Derived quantities
    ethanol_g_L = np.maximum(sol.y[3], 0)
    ethanol_pct_abv = ethanol_g_L / 7.89  # density-corrected ABV

    # Sugar utilization (for attenuation)
    initial_sugar = S_glucose + S_maltose
    final_glucose = max(sol.y[1][-1], 0)
    final_maltose = max(sol.y[2][-1], 0)
    apparent_attenuation = ((initial_sugar - final_glucose - final_maltose) / initial_sugar * 100) if initial_sugar > 0 else 0

    return {
        "time_hr": t_eval.tolist(),
        "biomass_g_L": np.maximum(sol.y[0], 0).tolist(),
        "glucose_g_L": np.maximum(sol.y[1], 0).tolist(),
        "maltose_g_L": np.maximum(sol.y[2], 0).tolist(),
        "ethanol_g_L": ethanol_g_L.tolist(),
        "ethanol_abv": ethanol_pct_abv.tolist(),
        "acetaldehyde_mg_L": np.maximum(sol.y[4], 0).tolist(),
        "diacetyl_mg_L": np.maximum(sol.y[5], 0).tolist(),
        "ethyl_acetate_mg_L": np.maximum(sol.y[6], 0).tolist(),
        "isoamyl_acetate_mg_L": np.maximum(sol.y[7], 0).tolist(),
        "isoamyl_alcohol_mg_L": np.maximum(sol.y[8], 0).tolist(),
        "vitamin_b6_mg_L": np.maximum(sol.y[9], 0).tolist(),
        "folate_mg_L": np.maximum(sol.y[10], 0).tolist(),
        # Carried from wort
        "iso_alpha_acids_mg_L": [config.initial_iso_alpha_mg_L] * n_points,
        "xanthohumol_mg_L": [config.initial_xanthohumol_mg_L] * n_points,
        "ferulic_acid_mg_L": [config.initial_ferulic_acid_mg_L] * n_points,
        "catechin_mg_L": [config.initial_catechin_mg_L] * n_points,
        "silicon_mg_L": [config.initial_silicon_mg_L] * n_points,
        # Summary stats
        "final_abv": round(float(ethanol_pct_abv[-1]), 2),
        "final_acetaldehyde_mg_L": round(float(np.maximum(sol.y[4][-1], 0)), 3),
        "final_diacetyl_mg_L": round(float(np.maximum(sol.y[5][-1], 0)), 4),
        "apparent_attenuation_pct": round(apparent_attenuation, 1),
        "peak_biomass_g_L": round(float(np.max(sol.y[0])), 3),
        "temperature_c": config.temp_c,
        "yeast_strain": config.yeast_strain,
    }
