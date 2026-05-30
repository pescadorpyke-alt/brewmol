"""
Boiling engine: hop isomerization, Maillard reactions, DMS volatilization.

Models:
- Alpha-acid isomerization: humulone → iso-humulone (first-order kinetics)
- Xanthohumol and 8-PN: partial isomerization and degradation at boil
- Maillard reaction: amino acid + reducing sugar → melanoidins + flavor compounds
- DMS volatilization: SMM → DMS, DMS evaporation
- Evaporation of volatile terpenes (myrcene)
"""

import numpy as np
from scipy.integrate import solve_ivp
from dataclasses import dataclass, field
from typing import List


@dataclass
class HopAddition:
    name: str
    weight_g: float
    alpha_acid_pct: float        # e.g. 0.10 for 10%
    time_min: float              # time before end of boil (60=bittering, 5=aroma)
    xanthohumol_pct: float = 0.0030  # ~0.3% of hop weight
    myrcene_pct: float = 0.015       # ~1.5% of hop weight (in oils)


@dataclass
class BoilConfig:
    wort_volume_L: float
    boil_time_min: float
    hops: List[HopAddition] = field(default_factory=list)
    initial_maltose_g_L: float = 100.0
    initial_glucose_g_L: float = 5.0
    initial_amino_nitrogen_mg_L: float = 200.0  # Free Amino Nitrogen
    initial_silicon_mg_L: float = 20.0
    initial_ferulic_acid_mg_L: float = 2.0
    initial_catechin_mg_L: float = 20.0
    evaporation_rate_pct_per_hr: float = 10.0    # typical 10% per hour


def isomerization_rate_constant(temp_c: float = 100.0) -> float:
    """
    First-order rate constant for humulone → iso-humulone isomerization.
    At 100°C: k ≈ 0.04 min⁻¹ (Malowicki & Shellhammer, 2005 model).
    Activation energy: ~56 kJ/mol.
    """
    k_100 = 0.04   # min⁻¹ at 100°C
    Ea = 56000     # J/mol
    R = 8.314
    T_ref = 373.15  # 100°C in K
    T = temp_c + 273.15
    return k_100 * np.exp((Ea / R) * (1 / T_ref - 1 / T))


def simulate_boiling(config: BoilConfig, n_points: int = 120) -> dict:
    """
    Simulate wort boiling biochemistry.

    For each hop addition (added at different times), alpha-acid
    isomerization is computed from addition time to end of boil.

    Returns time-series of molecular concentrations.
    """
    k_iso = isomerization_rate_constant(100.0)

    # Evaporation: volume decreases over time
    evap_rate = config.evaporation_rate_pct_per_hr / 60  # % per min → fraction
    t_total = config.boil_time_min

    def volume_at_t(t):
        return config.wort_volume_L * (1 - evap_rate * t / 100)

    # --- Pre-compute hop contribution schedules ---
    # Each hop addition delivers alpha-acids at (t_total - hop.time_min)
    hop_additions = []
    for hop in config.hops:
        addition_time = t_total - hop.time_min   # minutes from start of boil
        if addition_time < 0:
            addition_time = 0
        alpha_mg = hop.weight_g * 1000 * hop.alpha_acid_pct  # mg
        xantho_mg = hop.weight_g * 1000 * hop.xanthohumol_pct
        myrcene_mg = hop.weight_g * 1000 * hop.myrcene_pct
        hop_additions.append({
            "t_add": addition_time,
            "alpha_mg": alpha_mg,
            "xantho_mg": xantho_mg,
            "myrcene_mg": myrcene_mg,
            "duration": t_total - addition_time   # time in boil
        })

    # Initial state per unit volume
    # We track total amounts (mg) to handle volume changes
    DMS_precursor_mg = config.wort_volume_L * 10.0   # SMM → DMS, ~10mg/L initial
    DMS_mg = config.wort_volume_L * 0.5

    # Maillard reaction produces melanoidins; we track proxy via color (SRM-like)
    # and also track protein-bound amino degradation

    # State: [DMS_precursor, DMS, melanoidins_proxy, catechin_total]
    # Hop-derived molecules computed analytically per addition
    y0 = [DMS_precursor_mg, DMS_mg, 0.0, config.catechin_mg_L * config.wort_volume_L]

    # Rate constants
    k_DMS_formation = 0.02    # SMM → DMS (min⁻¹)
    k_DMS_evap = 0.15         # DMS evaporation (min⁻¹)
    k_maillard = 0.001        # proxy melanoidins formation (mg/min)
    k_catechin_loss = 0.005   # catechin polymerization/precipitation

    def dydt(t, y):
        dms_pre, dms, melanoidins, catechin = y

        r_dms_form = k_DMS_formation * dms_pre
        r_dms_evap = k_DMS_evap * dms
        r_melanoidins = k_maillard * config.initial_amino_nitrogen_mg_L
        r_catechin = k_catechin_loss * catechin

        d_dms_pre = -r_dms_form
        d_dms = r_dms_form - r_dms_evap
        d_melanoidins = r_melanoidins
        d_catechin = -r_catechin

        return [d_dms_pre, d_dms, d_melanoidins, d_catechin]

    t_eval = np.linspace(0, t_total, n_points)
    sol = solve_ivp(dydt, (0, t_total), y0, t_eval=t_eval, method='RK45', rtol=1e-6)

    # --- Compute hop isomerization for each addition ---
    iso_alpha_total = np.zeros(n_points)
    xanthohumol_total = np.zeros(n_points)
    myrcene_total = np.zeros(n_points)

    for ha in hop_additions:
        t_add = ha["t_add"]
        for i, t in enumerate(t_eval):
            if t >= t_add:
                tau = t - t_add  # time since addition
                vol = volume_at_t(t)
                # Isomerization: first-order approach to equilibrium
                # Utilization ~35% max (not all alpha-acids isomerize)
                utilization = 0.35 * (1 - np.exp(-k_iso * tau))
                iso_alpha_total[i] += (ha["alpha_mg"] * utilization) / vol

                # Xanthohumol: degrades at boil temp (Maillard + isomerization to 8-PN)
                xantho_remaining = ha["xantho_mg"] * np.exp(-0.03 * tau)
                xanthohumol_total[i] += xantho_remaining / vol

                # Myrcene: highly volatile, evaporates rapidly at boil
                myrcene_remaining = ha["myrcene_mg"] * np.exp(-0.15 * tau)
                myrcene_total[i] += myrcene_remaining / vol

    volumes = np.array([volume_at_t(t) for t in t_eval])
    dms_mg_L = np.maximum(sol.y[1], 0) / volumes

    return {
        "time_min": t_eval.tolist(),
        "iso_alpha_acids_mg_L": np.maximum(iso_alpha_total, 0).tolist(),
        "xanthohumol_mg_L": np.maximum(xanthohumol_total, 0).tolist(),
        "myrcene_mg_L": np.maximum(myrcene_total, 0).tolist(),
        "dms_mg_L": dms_mg_L.tolist(),
        "melanoidins_proxy": np.maximum(sol.y[2], 0).tolist(),
        "catechin_mg_L": (np.maximum(sol.y[3], 0) / volumes).tolist(),
        "volume_L": volumes.tolist(),
        "ferulic_acid_mg_L": [config.initial_ferulic_acid_mg_L] * n_points,
        "silicon_mg_L": [config.initial_silicon_mg_L] * n_points,
        "ibu": round(float(iso_alpha_total[-1] * 1.034), 1),  # IBU approximation
        "n_hop_additions": len(config.hops)
    }
