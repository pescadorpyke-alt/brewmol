import { useState, useCallback } from 'react'

const API = '/api'

export function useSimulation() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [compareResult, setCompareResult] = useState(null)

  const runSimulation = useCallback(async (recipe) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API}/simulate/full`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipe),
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error)
      setResult(data)
      return data
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const runCompare = useCallback(async (recipe) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API}/simulate/full`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipe),
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error)
      setCompareResult(data)
      return data
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const runOptimize = useCallback(async (baseParams, objective) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API}/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base_params: baseParams, objective }),
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error)
      return data.data
    } catch (e) {
      setError(e.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return { loading, error, result, compareResult, runSimulation, runCompare, runOptimize }
}

// Demo mode: generates mock data when API is unavailable
export function mockSimulation(recipe) {
  const grain = recipe.grain_kg || 4
  const hops = (recipe.hops || []).reduce((s, h) => s + (h.weight_g || 0), 0)
  const fermTemp = recipe.ferm_temp_c || 20
  const fermTime = recipe.ferm_time_hr || 168
  const honey = recipe.honey_g_L || 0

  const pts = 120
  const time = Array.from({ length: pts }, (_, i) => i * (fermTime / pts))

  // Fermentation curve (logistic)
  const K = 50 + grain * 3 + honey * 0.5
  const r = 0.4 * (1 + (fermTemp - 18) * 0.02)
  const ethanol = time.map(t => K / (1 + Math.exp(-r * (t / fermTime * 10 - 5))) * (grain / 4))
  const acetald = time.map((t, i) => {
    const peak = 8 * Math.exp(-0.02 * t)
    return Math.max(0, peak)
  })

  const finalEthanol = ethanol[ethanol.length - 1]

  return {
    ok: true,
    fermentation: {
      time_hr: time,
      ethanol_g_L: ethanol,
      ethanol_abv: ethanol.map(e => e / 7.89),
      acetaldehyde_mg_L: acetald,
      biomass_g_L: time.map(t => 2 * t / (t + 10)),
      glucose_g_L: time.map(t => Math.max(0, 5 * Math.exp(-0.5 * t))),
      maltose_g_L: time.map(t => Math.max(0, grain * 20 * Math.exp(-0.08 * t))),
      diacetyl_mg_L: time.map(t => Math.max(0, 0.3 * Math.exp(-0.05 * t))),
      ethyl_acetate_mg_L: time.map(t => Math.min(25, t * 0.15)),
      isoamyl_acetate_mg_L: time.map(t => Math.min(3, t * 0.018) * (1 + (fermTemp - 18) * 0.05)),
      isoamyl_alcohol_mg_L: time.map(t => Math.min(50, t * 0.3)),
      vitamin_b6_mg_L: time.map(t => 0.4 + t * 0.002),
      folate_mg_L: time.map(t => 0.04 + t * 0.0002),
      iso_alpha_acids_mg_L: Array(pts).fill(hops * 0.35 / (recipe.wort_volume_L || 21) * 1000),
      xanthohumol_mg_L: Array(pts).fill(hops * 0.003 * 0.5 / (recipe.wort_volume_L || 21) * 1000),
      ferulic_acid_mg_L: Array(pts).fill(grain * 0.4),
      catechin_mg_L: Array(pts).fill(grain * 3.5),
      silicon_mg_L: Array(pts).fill(20),
    },
    mashing: { efficiency_percent: 72 },
    final_profile: {
      ethanol_abv: parseFloat((finalEthanol / 7.89).toFixed(2)),
      ethanol_g_L: parseFloat(finalEthanol.toFixed(2)),
      acetaldehyde_mg_L: parseFloat(acetald[acetald.length - 1].toFixed(3)),
      diacetyl_mg_L: 0.02,
      iso_alpha_acids_mg_L: parseFloat((hops * 0.35 / ((recipe.wort_volume_L || 21)) * 1000).toFixed(1)),
      xanthohumol_mg_L: parseFloat((hops * 0.0015 / (recipe.wort_volume_L || 21) * 1000).toFixed(4)),
      ferulic_acid_mg_L: parseFloat((grain * 0.4).toFixed(2)),
      catechin_mg_L: parseFloat((grain * 3.5).toFixed(1)),
      silicon_mg_L: 20,
      vitamin_b6_mg_L: 0.72,
      folate_mg_L: 0.074,
      ethyl_acetate_mg_L: 24,
      isoamyl_acetate_mg_L: parseFloat((2.5 * (1 + (fermTemp - 18) * 0.05)).toFixed(2)),
      isoamyl_alcohol_mg_L: 48,
      thujone_mg_L: ((recipe.herbs?.artemisia_g || 0) * 2 * 0.4) / (recipe.wort_volume_L || 21),
      '8_prenylnaringenin_mg_L': parseFloat((hops * 0.00015 / (recipe.wort_volume_L || 21) * 1000).toFixed(5)),
      ibu: parseFloat((hops * 0.35 * 1.034 / (recipe.wort_volume_L || 21) * 1000).toFixed(1)),
      apparent_attenuation_pct: 72,
    }
  }
}
