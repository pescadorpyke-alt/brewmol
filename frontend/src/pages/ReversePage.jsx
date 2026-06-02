/**
 * ReversePage — Cálculo Reverso
 * User defines target physiological profile → solver finds best ingredient combos.
 */

import React, { useState, useCallback } from 'react'
import { Search, Loader2, AlertCircle, RefreshCw, Wand2, FlaskConical, Ban, Trophy, BarChart3 } from 'lucide-react'
import EffectSliderPanel from '../components/EffectSliderPanel'
import ConstraintsPanel from '../components/ConstraintsPanel'
import RecipeResultCard from '../components/RecipeResultCard'

// ── Compound → Recipe key mapping ────────────────────────────────────────────
// Used by "Abrir no BrewMol" to populate the recipe builder
const COMPOUND_TO_RECIPE_FN = {
  lions_mane:        (r, g) => ({ ...r, selectedAdaptogens:     { ...r.selectedAdaptogens,     lion_mane:  g } }),
  bacopa:            (r, g) => ({ ...r, selectedAdaptogens:     { ...r.selectedAdaptogens,     bacopa:     g } }),
  ginkgo:            (r, g) => ({ ...r, selectedAdaptogens:     { ...r.selectedAdaptogens,     ginkgo:     g } }),
  rhodiola:          (r, g) => ({ ...r, selectedAdaptogens:     { ...r.selectedAdaptogens,     rhodiola:   g } }),
  ashwagandha:       (r, g) => ({ ...r, selectedAdaptogens:     { ...r.selectedAdaptogens,     ashwagandha:g } }),
  kava:              (r, g) => ({ ...r, selectedGabaergic:      { ...r.selectedGabaergic,      kava:       g } }),
  valerian:          (r, g) => ({ ...r, selectedGabaergic:      { ...r.selectedGabaergic,      valerian:   g } }),
  passiflora:        (r, g) => ({ ...r, selectedGabaergic:      { ...r.selectedGabaergic,      passiflora: g } }),
  l_theanine:        (r, g) => ({ ...r, selectedZeroproof:      { ...r.selectedZeroproof,      l_theanine: g } }),
  cbd:               (r, g) => ({ ...r, selectedZeroproof:      { ...r.selectedZeroproof,      cbd_isolate:g } }),
  turmeric_piperine: (r, g) => ({ ...r, selectedAntiInflammatory:{ ...r.selectedAntiInflammatory, turmeric: g } }),
  boswellia:         (r, g) => ({ ...r, selectedAntiInflammatory:{ ...r.selectedAntiInflammatory, boswellia:g } }),
  astaxanthin:       (r, g) => ({ ...r, selectedAntiInflammatory:{ ...r.selectedAntiInflammatory, astaxanthin:g} }),
  hibiscus:          (r, g) => ({ ...r, selectedAdjuncts:       { ...r.selectedAdjuncts,       hibiscus:   g } }),
  elderflower:       (r, g) => ({ ...r, selectedHerbs:          { ...r.selectedHerbs,          elderflower:g } }),
  cacao_nibs:        (r, g) => ({ ...r, selectedCardiovascular: { ...r.selectedCardiovascular, cacao_nibs: g } }),
  beet_root:         (r, g) => ({ ...r, selectedCardiovascular: { ...r.selectedCardiovascular, beet_root:  g } }),
  matcha:            (r, g) => ({ ...r, selectedHerbs:          { ...r.selectedHerbs,          elderflower:g } }),
  mate:              (r, g) => ({ ...r, selectedAdjuncts:       { ...r.selectedAdjuncts,       honey:      g } }),
  mosaic_hop:        (r, g) => {
    const hop = { name: 'Mosaic', variety: 'mosaic', weight_g: g, alpha_acid_pct: 0.125, time_min: 0, type: 'dryhop' }
    return { ...r, hops: [...(r.hops || []), hop] }
  },
}

function applyRecipeFromResult(baseRecipe, recipeResult) {
  let updated = {
    ...baseRecipe,
    selectedAdaptogens:      {},
    selectedGabaergic:       {},
    selectedZeroproof:       {},
    selectedAntiInflammatory:{},
    selectedCardiovascular:  {},
  }
  for (const ing of recipeResult.ingredients) {
    const fn = COMPOUND_TO_RECIPE_FN[ing.id]
    if (fn) updated = fn(updated, ing.dose_g)
  }
  return updated
}

// ── Inline mock solver (when backend offline) ─────────────────────────────────
// Deterministic offline approximation — returns plausible ranked results.
function mockSolve(targets, constraints) {
  const COMPOUNDS = [
    { id: 'lions_mane',        name: "Lion's Mane",      key_compounds: ['hericenones'], brew_compatible: ['chá'],      dose_min: 0.3, dose_max: 1.5, effects: { neuroprotection: 0.92, focus: 0.75, relaxation: 0.10, anti_inflammatory: 0.40, cardiovascular: 0.20, adaptogenic: 0.50, gabaergic: 0.00 } },
    { id: 'bacopa',            name: 'Bacopa monnieri',  key_compounds: ['bacosídeos'],  brew_compatible: ['chá'],      dose_min: 0.2, dose_max: 1.0, effects: { neuroprotection: 0.80, focus: 0.85, relaxation: 0.25, anti_inflammatory: 0.45, cardiovascular: 0.15, adaptogenic: 0.55, gabaergic: 0.10 } },
    { id: 'ashwagandha',       name: 'Ashwagandha KSM-66', key_compounds: ['withanolídeos'], brew_compatible: ['chá'],  dose_min: 0.3, dose_max: 1.5, effects: { neuroprotection: 0.50, focus: 0.40, relaxation: 0.65, anti_inflammatory: 0.60, cardiovascular: 0.30, adaptogenic: 0.95, gabaergic: 0.20 } },
    { id: 'rhodiola',          name: 'Rhodiola rosea',   key_compounds: ['rosavinas'],   brew_compatible: ['chá'],      dose_min: 0.2, dose_max: 1.0, effects: { neuroprotection: 0.55, focus: 0.70, relaxation: 0.45, anti_inflammatory: 0.30, cardiovascular: 0.35, adaptogenic: 0.90, gabaergic: 0.10 } },
    { id: 'kava',              name: 'Kava Kava',        key_compounds: ['kavalactonas'],brew_compatible: ['chá'],      dose_min: 2.0, dose_max: 10.0, effects: { neuroprotection: 0.05, focus: 0.00, relaxation: 0.95, anti_inflammatory: 0.20, cardiovascular: 0.00, adaptogenic: 0.10, gabaergic: 0.90 } },
    { id: 'valerian',          name: 'Valeriana',        key_compounds: ['ac.valerênico'], brew_compatible: ['chá'],    dose_min: 0.5, dose_max: 3.0, effects: { neuroprotection: 0.05, focus: 0.00, relaxation: 0.80, anti_inflammatory: 0.10, cardiovascular: 0.05, adaptogenic: 0.10, gabaergic: 0.75 } },
    { id: 'l_theanine',        name: 'L-Teanina',        key_compounds: ['L-teanina'],   brew_compatible: ['chá'],      dose_min: 0.1, dose_max: 0.4, effects: { neuroprotection: 0.35, focus: 0.55, relaxation: 0.60, anti_inflammatory: 0.15, cardiovascular: 0.15, adaptogenic: 0.30, gabaergic: 0.45 } },
    { id: 'turmeric_piperine', name: 'Cúrcuma+Piperina', key_compounds: ['curcumina'],   brew_compatible: ['shot'],     dose_min: 0.5, dose_max: 3.0, effects: { neuroprotection: 0.45, focus: 0.20, relaxation: 0.10, anti_inflammatory: 0.95, cardiovascular: 0.40, adaptogenic: 0.35, gabaergic: 0.00 } },
    { id: 'beet_root',         name: 'Beterraba',        key_compounds: ['nitrato→NO'],  brew_compatible: ['shot'],     dose_min: 3.0, dose_max: 12.0, effects: { neuroprotection: 0.15, focus: 0.20, relaxation: 0.10, anti_inflammatory: 0.35, cardiovascular: 0.95, adaptogenic: 0.20, gabaergic: 0.00 } },
    { id: 'matcha',            name: 'Matcha',           key_compounds: ['L-teanina','EGCG'], brew_compatible: ['chá'], dose_min: 1.0, dose_max: 4.0, effects: { neuroprotection: 0.40, focus: 0.90, relaxation: 0.35, anti_inflammatory: 0.40, cardiovascular: 0.25, adaptogenic: 0.30, gabaergic: 0.30 } },
    { id: 'cacao_nibs',        name: 'Cacau Nibs',       key_compounds: ['teobromina'],  brew_compatible: ['fermentado'], dose_min: 3.0, dose_max: 15.0, effects: { neuroprotection: 0.30, focus: 0.50, relaxation: 0.20, anti_inflammatory: 0.55, cardiovascular: 0.75, adaptogenic: 0.25, gabaergic: 0.05 } },
    { id: 'hibiscus',          name: 'Hibisco',          key_compounds: ['antocianinas'],brew_compatible: ['chá'],      dose_min: 2.0, dose_max: 8.0, effects: { neuroprotection: 0.15, focus: 0.10, relaxation: 0.15, anti_inflammatory: 0.60, cardiovascular: 0.80, adaptogenic: 0.15, gabaergic: 0.05 } },
  ]

  const CONFLICTS = new Set(['kava|matcha', 'kava|mate', 'valerian|matcha', 'valerian|mate'])
  const hasConflict = (a, b) => CONFLICTS.has(`${a}|${b}`) || CONFLICTS.has(`${b}|${a}`)

  const maxIng = constraints.max_ingredients ?? 5
  const KEYS = ['neuroprotection', 'focus', 'relaxation', 'gabaergic', 'anti_inflammatory', 'cardiovascular', 'adaptogenic']

  // Score each compound
  const scored = COMPOUNDS.map(c => {
    const score = KEYS.reduce((s, k) => s + (c.effects[k] ?? 0) * (targets[k] ?? 0), 0)
    return { ...c, score }
  }).sort((a, b) => b.score - a.score)

  // Build recipes with diversity
  const recipeSeeds = [
    scored.slice(0, maxIng),
    scored.slice(1, maxIng + 1),
    [scored[0], ...scored.slice(2, maxIng + 1)],
    scored.slice(0, 2).concat(scored.slice(3, maxIng + 1)),
    [scored[2], scored[3], ...scored.slice(4, maxIng + 2)].slice(0, maxIng),
  ]

  const recipes = recipeSeeds.map((seed, ri) => {
    // Filter conflicts greedily
    const valid = []
    const avoidances = []
    for (const c of seed) {
      const blocked = valid.some(ex => {
        if (hasConflict(ex.id, c.id)) {
          avoidances.push(`${ex.name} + ${c.name}`)
          return true
        }
        return false
      })
      if (!blocked) valid.push(c)
    }
    if (valid.length < 2) return null

    // Compute achieved (uniform doses at 0.65)
    const doses = valid.map(() => 0.65)
    const achieved = {}
    for (const k of KEYS) {
      let val = 0
      valid.forEach((c, i) => { val += doses[i] * (c.effects[k] ?? 0) })
      achieved[k] = Math.min(1, Math.round(val * 100) / 100)
    }

    const activeTargets = KEYS.filter(k => (targets[k] ?? 0) > 0)
    const deviations = activeTargets.map(k => Math.abs((achieved[k] ?? 0) - (targets[k] ?? 0)))
    const matchScore = Math.max(0, 1 - (deviations.reduce((s, v) => s + v, 0) / Math.max(1, activeTargets.length)))

    const ingredients = valid.map((c, i) => ({
      id: c.id, name: c.name, dose_g: parseFloat((c.dose_min + doses[i] * (c.dose_max - c.dose_min)).toFixed(2)),
      key_compounds: c.key_compounds, brew_compatible: c.brew_compatible,
      contributes_to: KEYS.filter(k => (c.effects[k] ?? 0) >= 0.4 && (targets[k] ?? 0) > 0),
    }))

    const allStyles = valid.flatMap(c => c.brew_compatible ?? [])
    const styleCount = {}
    allStyles.forEach(s => { styleCount[s] = (styleCount[s] ?? 0) + 1 })
    const brewStyle = Object.entries(styleCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'chá funcional frio'

    return {
      rank: ri + 1, match_pct: Math.round(matchScore * 100), match_score: matchScore,
      ingredients, profile_achieved: achieved,
      profile_target: { ...KEYS.reduce((o, k) => ({ ...o, [k]: targets[k] ?? 0 }), {}) },
      conflicts_avoided: avoidances, brew_style: brewStyle,
    }
  }).filter(Boolean).sort((a, b) => b.match_score - a.match_score)

  recipes.forEach((r, i) => { r.rank = i + 1 })
  return { recipes: recipes.slice(0, 5), source: 'mock' }
}

// ── API call ──────────────────────────────────────────────────────────────────
async function callReverse(targets, constraints) {
  try {
    const res = await fetch('/api/reverse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targets, constraints }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (!data.ok) throw new Error(data.error || 'Solver error')
    return { ...data, source: 'api' }
  } catch {
    return mockSolve(targets, constraints)
  }
}

// ── Default state ─────────────────────────────────────────────────────────────
const DEFAULT_TARGETS = {
  neuroprotection: 0, focus: 0, relaxation: 0, gabaergic: 0,
  anti_inflammatory: 0, cardiovascular: 0, adaptogenic: 0,
}
const DEFAULT_CONSTRAINTS = { max_ingredients: 5, exclude_alcohol: true, abv_max: 0.5 }

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ReversePage({ currentRecipe, onLoadRecipe }) {
  const [targets, setTargets]           = useState(DEFAULT_TARGETS)
  const [constraints, setConstraints]   = useState(DEFAULT_CONSTRAINTS)
  const [loading, setLoading]           = useState(false)
  const [results, setResults]           = useState(null)
  const [error, setError]               = useState(null)

  const setTarget = useCallback((key, val) => {
    setTargets(prev => ({ ...prev, [key]: val }))
  }, [])

  const activeTargets = Object.values(targets).filter(v => v > 0).length

  const handleSolve = useCallback(async () => {
    if (activeTargets === 0) return
    setLoading(true)
    setError(null)
    try {
      const data = await callReverse(targets, constraints)
      setResults(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [targets, constraints, activeTargets])

  const handleLoadRecipe = useCallback((recipeResult) => {
    if (!onLoadRecipe) return
    const updated = applyRecipeFromResult(currentRecipe, recipeResult)
    onLoadRecipe(updated)
  }, [currentRecipe, onLoadRecipe])

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[380px,1fr] gap-6">

      {/* ── LEFT: Inputs ── */}
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-stone-200 mb-0.5">Perfil Desejado</h3>
          <p className="text-[11px] text-stone-500 leading-relaxed mb-3">
            Defina os eixos fisiológicos — o solver encontra as melhores combinações de ingredientes.
          </p>
        </div>

        <div className="bg-surface-2/30 border border-surface-line rounded-xl p-4">
          <EffectSliderPanel targets={targets} onChange={setTarget} />
        </div>

        <ConstraintsPanel constraints={constraints} onChange={setConstraints} />

        <button
          onClick={handleSolve}
          disabled={loading || activeTargets === 0}
          className="w-full py-3.5 rounded-xl font-semibold text-[13px] tracking-wide transition-colors duration-200 cursor-pointer
            bg-accent text-surface-0 hover:bg-accent-soft shadow-accent
            disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-accent
            flex items-center justify-center gap-2"
        >
          {loading
            ? <><Loader2 size={16} className="animate-spin" /> Calculando receitas…</>
            : <><Search size={15} strokeWidth={2} /> Calcular receitas {activeTargets > 0 ? `· ${activeTargets} eixo${activeTargets > 1 ? 's' : ''}` : ''}</>
          }
        </button>

        {activeTargets === 0 && !loading && (
          <p className="text-[11px] text-stone-600 text-center">
            Ative pelo menos um eixo fisiológico para calcular.
          </p>
        )}
      </div>

      {/* ── RIGHT: Results ── */}
      <div>
        {/* Empty state */}
        {!results && !loading && !error && (
          <div className="flex flex-col items-center justify-center min-h-64 text-center px-4">
            <div className="grid place-items-center w-14 h-14 rounded-2xl bg-surface-1 border border-surface-line mb-5">
              <Wand2 size={22} strokeWidth={1.25} className="text-stone-600" />
            </div>
            <h4 className="text-stone-300 text-base font-medium mb-2">Cálculo reverso</h4>
            <p className="text-stone-500 text-xs max-w-xs leading-relaxed">
              Configure os eixos à esquerda e clique em "Calcular receitas".
              O solver encontra até 5 combinações otimizadas que melhor atingem o perfil desejado.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2 max-w-xs w-full">
              {[
                { Icon: FlaskConical, label: 'SciPy SLSQP' },
                { Icon: Ban,          label: 'Sem conflitos' },
                { Icon: Trophy,       label: 'Top 5 receitas' },
                { Icon: BarChart3,    label: 'Perfil vs alvo' },
              ].map(({ Icon, label }) => (
                <div key={label} className="flex items-center gap-2 border border-surface-line bg-surface-1 rounded-lg py-2 px-2.5 text-left">
                  <Icon size={13} strokeWidth={1.5} className="text-stone-600 flex-shrink-0" />
                  <span className="text-[11px] text-stone-500">{label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 bg-red-950/20 border border-red-900/40 rounded-xl p-4">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-red-400 text-sm font-semibold">Erro no solver</div>
              <div className="text-red-700 text-xs mt-1">{error}</div>
            </div>
          </div>
        )}

        {/* Results */}
        {results && !loading && (
          <div>
            {/* Header bar */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-semibold text-stone-200">
                  {results.recipes?.length ?? 0} receitas encontradas
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-stone-500">
                    {results.source === 'api' ? 'Motor backend · SciPy' : 'Aproximação offline'}
                  </span>
                  {results.source === 'mock' && (
                    <span className="text-[9px] bg-yellow-950/30 text-yellow-500/90 border border-yellow-900/40 rounded px-1.5 py-0.5">
                      backend offline
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={handleSolve}
                className="flex items-center gap-1.5 text-[11px] text-stone-400 hover:text-stone-200 transition-colors duration-200 border border-surface-line hover:border-stone-600 rounded-md px-2.5 py-1.5 cursor-pointer"
              >
                <RefreshCw size={11} strokeWidth={1.75} /> Recalcular
              </button>
            </div>

            {results.recipes?.length === 0 ? (
              <div className="text-center py-12 text-stone-500 text-sm">
                Nenhuma receita válida encontrada. Tente ajustar as restrições.
              </div>
            ) : (
              <div className="space-y-3">
                {results.recipes.map((recipe, i) => (
                  <RecipeResultCard
                    key={recipe.rank}
                    recipe={recipe}
                    isTop={i === 0}
                    onLoadRecipe={onLoadRecipe ? handleLoadRecipe : null}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
