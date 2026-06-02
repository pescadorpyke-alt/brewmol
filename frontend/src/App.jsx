import React, { useState, useCallback, Suspense, lazy } from 'react'
import {
  Activity, Layers, HeartPulse, GlassWater, Wand2, GitCompareArrows, SlidersHorizontal,
  Beaker, Atom, GitBranch, Columns3, FlaskConical, ArrowLeftRight,
} from 'lucide-react'
import RecipeBuilder from './components/RecipeBuilder'
import MolecularChart from './components/MolecularChart'
import PhysioPanel from './components/PhysioPanel'
import FinalProfile from './components/FinalProfile'
import ComparePanel from './components/ComparePanel'
import OptimizePanel from './components/OptimizePanel'
import ZeroEthanolPanel from './components/ZeroEthanolPanel'
import ReversePage from './pages/ReversePage'
import INGREDIENTS_DB from './data/ingredientsDb'

// Lazy-loaded: pulls in smiles-drawer only when the Moléculas tab is opened
const MoleculesExplorer = lazy(() => import('./pages/MoleculesExplorer'))

// ── Default recipe ────────────────────────────────────────────────────────────
const DEFAULT_RECIPE = {
  selectedMalts:          { barley: 4.0 },
  selectedHerbs:          {},
  selectedAdjuncts:       {},
  selectedAdaptogens:     {},
  selectedGabaergic:      {},
  selectedZeroproof:      {},
  selectedAntiInflammatory: {},
  selectedCardiovascular: {},
  water_L:         25,
  mash_temp_c:     67,
  mash_pH:         5.4,
  mash_time_min:   60,
  boil_time_min:   60,
  hops: [
    { name: 'Cascade', variety: 'cascade', weight_g: 30, alpha_acid_pct: 0.055, time_min: 60, type: 'boil' },
    { name: 'Cascade Aroma', variety: 'cascade', weight_g: 15, alpha_acid_pct: 0.055, time_min: 10, type: 'boil' },
  ],
  ferm_temp_c:  20,
  ferm_time_hr: 168,
  yeast_strain: 'saccharomyces',
}

// ── Mock simulation (API fallback) ────────────────────────────────────────────
function buildMockProfile(recipe) {
  const totalGrain = Object.values(recipe.selectedMalts || { barley: 4 }).reduce((s, v) => s + v, 0)
  const hops = (recipe.hops || []).filter(h => h.type !== 'dryhop')
  const dryHops = (recipe.hops || []).filter(h => h.type === 'dryhop')
  const hopWeight = hops.reduce((s, h) => s + (h.weight_g || 0), 0)
  const dryHopWeight = dryHops.reduce((s, h) => s + (h.weight_g || 0), 0)
  const avgAlpha = hops.length ? hops.reduce((s, h) => s + h.alpha_acid_pct, 0) / hops.length : 0.08
  const vol = (recipe.water_L || 25) * 0.85
  const fermTemp = recipe.ferm_temp_c || 20
  const fermTime = recipe.ferm_time_hr || 168
  const malts = recipe.selectedMalts || {}
  const herbs = recipe.selectedHerbs || {}
  const adjs  = recipe.selectedAdjuncts || {}

  // Base fermentation model
  const ethanol_abv = Math.min(12, (totalGrain * 4.5 + (adjs.honey || 0) * 0.03) * (fermTime / 168) ** 0.6)
  const ethanol_g_L = ethanol_abv * 7.89

  // Temperature penalty on acetaldeído
  const tempFactor = Math.max(0.2, (fermTemp - 10) / 12)
  const fermentFactor = Math.min(1, fermTime / 120)   // reabsorption over time
  const acetaldehyde_mg_L = Math.max(0.1, 8 * tempFactor * (1 - fermentFactor * 0.75))

  // Hops
  const iso_alpha_acids_mg_L = (hopWeight * avgAlpha * 1000 * 0.30) / vol
  const xanthohumol_mg_L = ((hopWeight * 0.003 * 0.5) + (dryHopWeight * 0.003)) / vol * 1000
  const myrcene_mg_L = dryHopWeight * 0.35 / vol                  // only dry-hop preserves
  const linalool_mg_L = (() => {                                   // only Mosaic dry-hop
    const mosaicDry = dryHops.filter(h => h.variety === 'mosaic').reduce((s, h) => s + h.weight_g, 0)
    const coriDry   = dryHops.filter(h => h.variety === 'coriander').reduce((s, h) => s + h.weight_g, 0)
    return (mosaicDry * 0.22 + coriDry * 0.12 + (herbs.lavender || 0) * 0.40) / vol
  })()

  // β-Cariofileno — survives partial boil (Saaz, black pepper)
  const saazW = (recipe.hops || []).filter(h => h.variety === 'saaz').reduce((s, h) => s + h.weight_g, 0)
  const beta_caryophyllene_mg_L = (saazW * 0.01 + (herbs.black_pepper || 0) * 0.15) / vol

  // Malt-derived
  const hasOat  = malts.oat || 0
  const hasRye  = malts.rye || 0
  const hasWheat = malts.wheat || 0
  const hasMunich = malts.munich || 0
  const hasChoc = malts.chocolate || 0

  const ferulic_acid_mg_L   = (totalGrain * 0.4) * (recipe.mash_temp_c >= 38 && recipe.mash_temp_c <= 47 ? 2.5 : 1)
  const catechin_mg_L       = totalGrain * 3.5
  const beta_glucan_mg_L    = (hasOat * 400 + hasRye * 250 + totalGrain * 80) / vol * 1000
  const melanoidins_mg_L    = (hasMunich * 120 + hasChoc * 200 + totalGrain * 20)
  const silicon_mg_L        = 20 + (malts.barley || 0) * 1.5
  const vitamin_b6_mg_L     = 0.4 + totalGrain * 0.05 + fermTime * 0.002
  const folate_mg_L         = 0.04 + hasWheat * 0.02 + fermTime * 0.0002
  const attenuation_pct     = Math.min(85, 65 + (recipe.mash_temp_c < 65 ? 10 : 0))

  // Herb-derived molecules
  const thujone_mg_L        = Math.min(0.5, ((herbs.artemisia || 0) * 2 + (herbs.wormwood || 0) * 4) * 0.4 / vol)
  const apigenin_mg_L       = ((herbs.chamomile || 0) * 0.8 + (herbs.yarrow || 0) * 0.3) / vol
  const hesperidin_mg_L     = (herbs.bitter_orange || 0) * 1.5 / vol
  const gingerol_mg_L       = (herbs.ginger || 0) * 0.6 / vol
  const rosmarinic_acid_mg_L= (herbs.rosemary || 0) * 0.8 / vol
  const piperine_mg_L       = (herbs.black_pepper || 0) * 1.5 / vol
  const anthocyanins_mg_L   = ((adjs.hibiscus || 0) * 8 + (adjs.rose_petals || 0) * 3) / vol
  const vitamin_c_mg_L      = (herbs.rosehip || 0) * 5 / vol
  const rutin_mg_L          = (herbs.elderflower || 0) * 0.5 / vol
  const glycyrrhizin_mg_L   = (herbs.licorice || 0) * 1.2 / vol

  // New ingredient categories
  const adaps  = recipe.selectedAdaptogens     || {}
  const gabas  = recipe.selectedGabaergic      || {}
  const zeros  = recipe.selectedZeroproof      || {}
  const antiInf = recipe.selectedAntiInflammatory || {}
  const cardio  = recipe.selectedCardiovascular  || {}

  // Adaptogens
  const withanolides_mg_L    = (adaps.ashwagandha || 0) * 50 / vol   // 5% withanolides in 3g = 150mg/20L
  const rosavins_mg_L        = ((adaps.rhodiola || 0) * 45 + (adaps.rhodiola || 0) * 15) / vol  // 3% rosavins
  const salidroside_mg_L     = (adaps.rhodiola || 0) * 10 / vol
  const hericenones_mg_L     = (adaps.lion_mane || 0) * 8 / vol
  const bacosides_mg_L       = (adaps.bacopa || 0) * 40 / vol         // 20% bacosides
  const ginkgo_flavonoids_mg_L = (adaps.ginkgo || 0) * 24 / vol       // 24% flavonoids

  // GABAergic / Sleep
  const kavalactones_mg_L    = (gabas.kava || 0) * 35 / vol           // ~35% kavalactones in kava root
  const valeric_acid_mg_L    = (gabas.valerian || 0) * 4 / vol        // 0.4% valerianic acid
  const chrysin_mg_L         = (gabas.passiflora || 0) * 1.5 / vol

  // Zero-proof / SRS
  const l_theanine_mg_L      = (zeros.l_theanine || 0) * 100 / vol   // ~100mg/g
  const cbd_mg_L             = (zeros.cbd_isolate || 0) * 20 / vol    // 20mg/g CBD isolate at 100% purity
  const magnesium_mg_L       = (zeros.magnesium_glycinate || 0) * 65 / vol  // ~200mg Mg/3g glycinate

  // Anti-inflammatory
  const curcumin_mg_L        = (antiInf.turmeric || 0) * 30 / vol     // ~3% curcumin
  const boswellic_acid_mg_L  = (antiInf.boswellia || 0) * 65 / vol
  const astaxanthin_mg_L     = (antiInf.astaxanthin || 0) * 50 / vol  // 10% in extract → 5g * 10% = 50mg

  // Cardiovascular
  const nitrate_mg_L         = (cardio.beet_root || 0) * 25 / vol     // ~250mg nitrate/10g beet powder
  const theobromine_mg_L     = (cardio.cacao_nibs || 0) * 45 / vol    // ~450mg theobromine/10g nibs
  const quercetin_mg_L       = ((herbs.elderflower || 0) * 0.8 + (herbs.heather || 0) * 0.6) / vol

  // Adjuncts
  const honey_g_L           = (adjs.honey || 0) / 1000
  const betaine_mg_L        = (adjs.molasses || 0) * 0.3 / vol

  // Esters & fusel (temperature-dependent)
  const esterBoost       = 1 + Math.max(0, (fermTemp - 18) * 0.06)
  const ethyl_acetate_mg_L     = Math.min(30, ethanol_g_L * 0.6 * esterBoost)
  const isoamyl_acetate_mg_L   = Math.min(5, ethanol_g_L * 0.07 * esterBoost)
  const isoamyl_alcohol_mg_L   = Math.min(80, ethanol_g_L * 1.2 * (1 + (fermTemp - 18) * 0.08))
  const diacetyl_mg_L          = Math.max(0, 0.3 * Math.exp(-fermTime / 80))
  const ibu                    = parseFloat((iso_alpha_acids_mg_L * 1.034).toFixed(1))

  // Time-series (120 points)
  const pts  = 120
  const time = Array.from({ length: pts }, (_, i) => i * (fermTime / pts))
  const K    = ethanol_g_L
  const r    = 0.35 + (fermTemp - 18) * 0.01

  const ethSeries  = time.map(t => K / (1 + Math.exp(-r * (t / fermTime * 10 - 5))))
  const acetSeries = time.map(t => Math.max(0, acetaldehyde_mg_L * 5 * Math.exp(-0.025 * t)))
  const gluSeries  = time.map(t => Math.max(0, 5  * Math.exp(-0.5 * t)))
  const maltSeries = time.map(t => Math.max(0, totalGrain * 20 * Math.exp(-0.06 * t)))
  const diacSeries = time.map(t => Math.max(0, 0.3 * Math.exp(-0.04 * t)))
  const bioSeries  = time.map(t => Math.min(totalGrain * 0.3, t * totalGrain * 0.005))

  return {
    ok: true,
    mashing: {
      efficiency_percent: Math.round(attenuation_pct * 0.9),
      alpha_amylase_activity: recipe.mash_temp_c > 68 ? 0.9 : 0.5,
      beta_amylase_activity:  recipe.mash_temp_c < 66 ? 0.9 : 0.5,
    },
    fermentation: {
      time_hr: time,
      ethanol_g_L:          ethSeries,
      ethanol_abv:          ethSeries.map(e => e / 7.89),
      acetaldehyde_mg_L:    acetSeries,
      biomass_g_L:          time.map(t => 2 * t / (t + 15)),
      glucose_g_L:          gluSeries,
      maltose_g_L:          maltSeries,
      diacetyl_mg_L:        diacSeries,
      ethyl_acetate_mg_L:   time.map(t => Math.min(ethyl_acetate_mg_L, t * 0.18)),
      isoamyl_acetate_mg_L: time.map(t => Math.min(isoamyl_acetate_mg_L, t * 0.03)),
      isoamyl_alcohol_mg_L: time.map(t => Math.min(isoamyl_alcohol_mg_L, t * 0.48)),
      vitamin_b6_mg_L:      time.map(t => 0.4 + t * 0.002),
      folate_mg_L:          time.map(t => 0.04 + t * 0.0002),
      iso_alpha_acids_mg_L: Array(pts).fill(iso_alpha_acids_mg_L),
      xanthohumol_mg_L:     Array(pts).fill(xanthohumol_mg_L),
      ferulic_acid_mg_L:    Array(pts).fill(ferulic_acid_mg_L),
      catechin_mg_L:        Array(pts).fill(catechin_mg_L),
      silicon_mg_L:         Array(pts).fill(silicon_mg_L),
    },
    final_profile: {
      ethanol_abv:                parseFloat(ethanol_abv.toFixed(2)),
      ethanol_g_L:                parseFloat(ethanol_g_L.toFixed(2)),
      acetaldehyde_mg_L:          parseFloat(acetaldehyde_mg_L.toFixed(3)),
      diacetyl_mg_L:              parseFloat(diacetyl_mg_L.toFixed(4)),
      iso_alpha_acids_mg_L:       parseFloat(iso_alpha_acids_mg_L.toFixed(2)),
      xanthohumol_mg_L:           parseFloat(xanthohumol_mg_L.toFixed(4)),
      ferulic_acid_mg_L:          parseFloat(ferulic_acid_mg_L.toFixed(3)),
      catechin_mg_L:              parseFloat(catechin_mg_L.toFixed(2)),
      silicon_mg_L:               parseFloat(silicon_mg_L.toFixed(1)),
      vitamin_b6_mg_L:            parseFloat(vitamin_b6_mg_L.toFixed(3)),
      folate_mg_L:                parseFloat(folate_mg_L.toFixed(4)),
      beta_glucan_mg_L:           parseFloat(beta_glucan_mg_L.toFixed(1)),
      melanoidins_mg_L:           parseFloat(melanoidins_mg_L.toFixed(1)),
      ethyl_acetate_mg_L:         parseFloat(ethyl_acetate_mg_L.toFixed(2)),
      isoamyl_acetate_mg_L:       parseFloat(isoamyl_acetate_mg_L.toFixed(3)),
      isoamyl_alcohol_mg_L:       parseFloat(isoamyl_alcohol_mg_L.toFixed(2)),
      thujone_mg_L:               parseFloat(thujone_mg_L.toFixed(4)),
      '8_prenylnaringenin_mg_L':  parseFloat((xanthohumol_mg_L * 0.05).toFixed(5)),
      linalool_mg_L:              parseFloat(linalool_mg_L.toFixed(4)),
      myrcene_mg_L:               parseFloat(myrcene_mg_L.toFixed(3)),
      beta_caryophyllene_mg_L:    parseFloat(beta_caryophyllene_mg_L.toFixed(4)),
      apigenin_mg_L:              parseFloat(apigenin_mg_L.toFixed(4)),
      hesperidin_mg_L:            parseFloat(hesperidin_mg_L.toFixed(4)),
      gingerol_mg_L:              parseFloat(gingerol_mg_L.toFixed(4)),
      rosmarinic_acid_mg_L:       parseFloat(rosmarinic_acid_mg_L.toFixed(4)),
      piperine_mg_L:              parseFloat(piperine_mg_L.toFixed(4)),
      anthocyanins_mg_L:          parseFloat(anthocyanins_mg_L.toFixed(4)),
      vitamin_c_mg_L:             parseFloat(vitamin_c_mg_L.toFixed(3)),
      rutin_mg_L:                 parseFloat(rutin_mg_L.toFixed(4)),
      quercetin_mg_L:             parseFloat(quercetin_mg_L.toFixed(4)),
      glycyrrhizin_mg_L:          parseFloat(glycyrrhizin_mg_L.toFixed(4)),
      betaine_mg_L:               parseFloat(betaine_mg_L.toFixed(3)),
      // Adaptogens
      withanolides_mg_L:          parseFloat(withanolides_mg_L.toFixed(4)),
      rosavins_mg_L:              parseFloat(rosavins_mg_L.toFixed(4)),
      salidroside_mg_L:           parseFloat(salidroside_mg_L.toFixed(4)),
      hericenones_mg_L:           parseFloat(hericenones_mg_L.toFixed(4)),
      bacosides_mg_L:             parseFloat(bacosides_mg_L.toFixed(4)),
      ginkgo_flavonoids_mg_L:     parseFloat(ginkgo_flavonoids_mg_L.toFixed(4)),
      // GABAergic
      kavalactones_mg_L:          parseFloat(kavalactones_mg_L.toFixed(4)),
      valeric_acid_mg_L:          parseFloat(valeric_acid_mg_L.toFixed(4)),
      chrysin_mg_L:               parseFloat(chrysin_mg_L.toFixed(4)),
      // Zero-proof / SRS
      l_theanine_mg_L:            parseFloat(l_theanine_mg_L.toFixed(4)),
      cbd_mg_L:                   parseFloat(cbd_mg_L.toFixed(4)),
      magnesium_mg_L:             parseFloat(magnesium_mg_L.toFixed(3)),
      hop_2mb2ol_mg_L:            parseFloat(((myrcene_mg_L * 0.15)).toFixed(4)),
      // Anti-inflammatory
      curcumin_mg_L:              parseFloat(curcumin_mg_L.toFixed(4)),
      boswellic_acid_mg_L:        parseFloat(boswellic_acid_mg_L.toFixed(4)),
      astaxanthin_mg_L:           parseFloat(astaxanthin_mg_L.toFixed(4)),
      // Cardiovascular
      nitrate_mg_L:               parseFloat(nitrate_mg_L.toFixed(4)),
      theobromine_mg_L:           parseFloat(theobromine_mg_L.toFixed(4)),
      ibu:                        parseFloat(ibu),
      apparent_attenuation_pct:   attenuation_pct,
      // pass-through for glucose sugar chart
      glucose_g_L:                parseFloat(gluSeries[gluSeries.length - 1].toFixed(3)),
      maltose_residual_g_L:       parseFloat(maltSeries[maltSeries.length - 1].toFixed(2)),
    },
  }
}

async function callApi(recipe) {
  // Build API payload from new recipe shape
  const totalGrain = Object.values(recipe.selectedMalts || { barley: 4 }).reduce((s, v) => s + v, 0)
  const payload = {
    grain_kg:       totalGrain,
    grain_type:     Object.keys(recipe.selectedMalts || { barley: 1 })[0] === 'wheat' ? 'wheat' : 'barley',
    water_L:        recipe.water_L,
    mash_temp_c:    recipe.mash_temp_c,
    mash_pH:        recipe.mash_pH,
    mash_time_min:  recipe.mash_time_min,
    boil_time_min:  recipe.boil_time_min,
    ferm_temp_c:    recipe.ferm_temp_c,
    ferm_time_hr:   recipe.ferm_time_hr,
    yeast_strain:   recipe.yeast_strain,
    honey_g_L:      (recipe.selectedAdjuncts?.honey || 0) / 1000,
    hops:           (recipe.hops || []).filter(h => h.type === 'boil' || h.type === 'whirlpool').map(h => ({
      name:           h.name || h.variety,
      weight_g:       h.weight_g,
      alpha_acid_pct: h.alpha_acid_pct,
      time_min:       h.type === 'whirlpool' ? 0 : h.time_min,
    })),
    herbs: Object.fromEntries(
      Object.entries(recipe.selectedHerbs || {}).map(([k, v]) => [`${k}_g`, v])
    ),
  }

  try {
    const res = await fetch('/api/simulate/full', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (!data.ok) throw new Error(data.error)
    return data
  } catch {
    return buildMockProfile(recipe)
  }
}

async function callOptimize(baseParams, objective) {
  try {
    const res = await fetch('/api/optimize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base_params: baseParams, objective }),
    })
    const data = await res.json()
    if (!data.ok) throw new Error(data.error)
    return data.data
  } catch {
    // Mock result
    return {
      success: true,
      score_before: 0.33,
      score_after: 0.62,
      param_changes: {
        grain_kg:       { before: baseParams.grain_kg || 4, after: (baseParams.grain_kg || 4) * 1.1 },
        hop_weight_g:   { before: baseParams.hop_weight_g || 30, after: (baseParams.hop_weight_g || 30) * 1.4 },
        mash_temp_c:    { before: baseParams.mash_temp_c || 67, after: 64 },
        ferm_temp_c:    { before: baseParams.ferm_temp_c || 20, after: 17 },
        ferm_time_hr:   { before: baseParams.ferm_time_hr || 168, after: 240 },
      },
      molecular_diff: {
        iso_alpha_acids_mg_L:  { before: 25, after: 40, change_pct: 60 },
        xanthohumol_mg_L:      { before: 0.15, after: 0.22, change_pct: 46.7 },
        acetaldehyde_mg_L:     { before: 3.8, after: 0.9, change_pct: -76.3 },
        catechin_mg_L:         { before: 14, after: 17, change_pct: 21.4 },
        ethanol_g_L:           { before: 38, after: 34, change_pct: -10.5 },
        linalool_mg_L:         { before: 0, after: 2.1, change_pct: 100 },
      },
    }
  }
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'fermentation', label: 'Cinética',    icon: Activity },
  { id: 'profile',      label: 'Perfil',      icon: Layers },
  { id: 'physio',       label: 'Fisiologia',  icon: HeartPulse },
  { id: 'zeroproof',    label: 'Zero-Etanol', icon: GlassWater,        badge: true },
  { id: 'reverse',      label: 'Reverso',     icon: Wand2,             badge: true },
  { id: 'molecules',    label: 'Moléculas',   icon: Atom,              badge: true },
  { id: 'compare',      label: 'Comparar',    icon: Columns3 },
  { id: 'optimize',     label: 'Otimizar',    icon: SlidersHorizontal },
]

// Tabs that don't require a prior simulation
const STANDALONE_TABS = ['reverse', 'molecules']

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [recipe, setRecipe]             = useState(DEFAULT_RECIPE)
  const [activeTab, setActiveTab]       = useState('fermentation')
  const [loading, setLoading]           = useState(false)
  const [result, setResult]             = useState(null)
  const [compareResult, setCompareResult] = useState(null)
  const [compareMode, setCompareMode]   = useState(false)

  const simulate = useCallback(async () => {
    setLoading(true)
    try {
      const data = await callApi(recipe)
      if (compareMode) {
        setCompareResult(data)
        setActiveTab('compare')
        setCompareMode(false)
      } else {
        setResult(data)
        setActiveTab('fermentation')
      }
    } finally {
      setLoading(false)
    }
  }, [recipe, compareMode])

  const optimize = useCallback(async (baseParams, objective) => {
    setLoading(true)
    try { return await callOptimize(baseParams, objective) }
    finally { setLoading(false) }
  }, [])

  // Load a recipe from the Reverse solver into the builder
  const loadRecipeFromReverse = useCallback((newRecipe) => {
    setRecipe(newRecipe)
    setActiveTab('fermentation')   // switch to main tab so user can simulate
  }, [])

  const profile = result?.final_profile
  const fermData = result?.fermentation

  // Summary bar stats
  const summaryStats = profile ? [
    { label: 'ABV',          val: `${profile.ethanol_abv?.toFixed(1)}%`,       color: profile.ethanol_abv > 7 ? 'text-red-400' : 'text-amber-400' },
    { label: 'IBU',          val: profile.ibu?.toFixed(0),                     color: 'text-green-400' },
    { label: 'Acetaldeído',  val: `${profile.acetaldehyde_mg_L?.toFixed(2)} mg/L`, color: profile.acetaldehyde_mg_L > 5 ? 'text-red-400' : 'text-orange-400' },
    { label: 'Silício',      val: `${profile.silicon_mg_L?.toFixed(0)} mg/L`,  color: 'text-slate-400' },
    { label: 'B6',           val: `${profile.vitamin_b6_mg_L?.toFixed(2)} mg/L`, color: 'text-yellow-400' },
    { label: 'Atenuação',    val: `${profile.apparent_attenuation_pct}%`,       color: 'text-amber-400' },
  ] : []

  return (
    <div className="relative z-10 min-h-screen bg-surface-0">
      {/* Header */}
      <header className="border-b border-surface-line bg-surface-0/85 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Molecule mark */}
            <div className="grid place-items-center w-9 h-9 rounded-lg bg-surface-2 border border-surface-line">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="5" r="2.1" />
                <circle cx="5" cy="16" r="2.1" />
                <circle cx="19" cy="16" r="2.1" />
                <path d="M11.1 6.9 6 14M12.9 6.9 18 14M7 16h10" />
              </svg>
            </div>
            <div>
              <h1 className="font-semibold text-stone-100 text-[15px] tracking-tightest leading-none">BrewMol</h1>
              <p className="text-[11px] text-stone-500 mt-1">Simulador molecular de bebidas funcionais</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-stone-500 font-mono border border-surface-line rounded-full px-3 py-1 bg-surface-1">
            <span className="relative flex w-1.5 h-1.5">
              <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-500/50 animate-ping" />
              <span className="relative inline-flex w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </span>
            <span className="hidden sm:inline">RK45 · SciPy</span>
            <span className="sm:hidden">ativo</span>
          </div>
        </div>
      </header>

      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[360px,1fr] gap-6">

          {/* ── LEFT: Recipe Builder ── */}
          <aside>
            <div className="sticky top-20">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[11px] font-semibold text-stone-400 uppercase tracking-[0.18em]">Receita</h2>
                {result && (
                  <button
                    onClick={() => setCompareMode(m => !m)}
                    className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-md border transition-colors duration-200 cursor-pointer ${
                      compareMode
                        ? 'border-accent/50 text-accent bg-accent/10'
                        : 'border-surface-line text-stone-400 hover:text-stone-200 hover:border-stone-600'
                    }`}
                  >
                    <ArrowLeftRight size={12} strokeWidth={1.75} />
                    {compareMode ? 'Comparação ativa' : 'Comparar'}
                  </button>
                )}
              </div>

              {compareMode && (
                <div className="mb-3 text-[11px] leading-relaxed text-accent/90 bg-accent/8 border border-accent/25 rounded-lg px-3 py-2">
                  Modifique a receita e clique em Simular para comparação molecular lado a lado.
                </div>
              )}

              <div className="overflow-y-auto max-h-[calc(100vh-130px)] pr-1">
                <RecipeBuilder
                  recipe={recipe}
                  onChange={setRecipe}
                  onSimulate={simulate}
                  loading={loading}
                />
              </div>
            </div>
          </aside>

          {/* ── RIGHT: Results ── */}
          <main>
            {/* Tabs — always visible */}
            <div className="flex gap-0.5 mb-5 border-b border-surface-line overflow-x-auto">
              {TABS.map(tab => {
                const Icon = tab.icon
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`group flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 border-b-2 -mb-px cursor-pointer ${
                      active
                        ? 'text-stone-100 border-accent'
                        : 'text-stone-500 border-transparent hover:text-stone-300'
                    }`}
                  >
                    <Icon size={14} strokeWidth={1.75}
                      className={active ? 'text-accent' : 'text-stone-600 group-hover:text-stone-400 transition-colors'} />
                    {tab.label}
                    {tab.badge && (
                      <span className="ml-0.5 text-[9px] font-semibold uppercase tracking-wide text-accent/90 bg-accent/12 border border-accent/25 rounded px-1 py-px">
                        novo
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Standalone tabs — always accessible, no simulation required */}
            {activeTab === 'reverse' && (
              <div className="bg-surface-1 border border-surface-line rounded-xl p-5 elev-1">
                <ReversePage
                  currentRecipe={recipe}
                  onLoadRecipe={loadRecipeFromReverse}
                />
              </div>
            )}

            {activeTab === 'molecules' && (
              <div className="bg-surface-1 border border-surface-line rounded-xl p-5 elev-1">
                <Suspense fallback={
                  <div className="flex items-center justify-center h-64 gap-2 text-stone-500 text-sm">
                    <span className="w-4 h-4 border-2 border-stone-700 border-t-accent rounded-full animate-spin" />
                    Carregando visualizador molecular…
                  </div>
                }>
                  <MoleculesExplorer />
                </Suspense>
              </div>
            )}

            {!STANDALONE_TABS.includes(activeTab) && (!result ? (
              <div className="flex flex-col items-center justify-center min-h-[500px] text-center px-4">
                <div className="grid place-items-center w-16 h-16 rounded-2xl bg-surface-1 border border-surface-line mb-6">
                  <FlaskConical size={26} strokeWidth={1.25} className="text-stone-600" />
                </div>
                <h3 className="text-stone-200 text-lg font-medium mb-2.5 tracking-tight">Configure e simule sua receita</h3>
                <p className="text-stone-500 text-sm max-w-md leading-relaxed">
                  Selecione ingredientes no painel à esquerda e execute a simulação molecular.
                  Passe o cursor sobre os rótulos para ver a bioquímica de cada composto.
                </p>
                <div className="mt-9 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl w-full">
                  {[
                    { icon: Beaker,     label: 'Motor ODE',      sub: 'RK45 · 3 estágios' },
                    { icon: Atom,       label: '50+ moléculas',  sub: 'rastreadas' },
                    { icon: HeartPulse, label: '10 sistemas',    sub: 'fisiológicos' },
                    { icon: Wand2,      label: 'Cálculo reverso', sub: 'top-5 receitas' },
                  ].map(({ icon: Icon, label, sub }) => (
                    <div key={label}
                      className="flex flex-col items-start gap-2 border border-surface-line bg-surface-1 rounded-xl py-3.5 px-4 text-left">
                      <Icon size={17} strokeWidth={1.5} className="text-accent/80" />
                      <div>
                        <div className="text-[13px] text-stone-300 font-medium leading-tight">{label}</div>
                        <div className="text-[11px] text-stone-600 mt-0.5">{sub}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Summary bar */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {summaryStats.map(({ label, val, color }) => (
                    <div key={label} className="bg-surface-1 border border-surface-line rounded-lg px-3.5 py-2 min-w-[78px]">
                      <div className={`font-mono text-sm font-semibold tnum ${color}`}>{val}</div>
                      <div className="text-[10px] text-stone-500 uppercase tracking-wider mt-0.5">{label}</div>
                    </div>
                  ))}
                  {profile?.thujone_mg_L > 0 && (
                    <div className={`rounded-lg px-3.5 py-2 border ${profile.thujone_mg_L > 0.5 ? 'border-red-900/60 bg-red-950/30' : 'border-yellow-900/50 bg-yellow-950/20'}`}>
                      <div className={`font-mono text-sm font-semibold tnum ${profile.thujone_mg_L > 0.5 ? 'text-red-400' : 'text-yellow-400'}`}>
                        {profile.thujone_mg_L.toFixed(3)} mg/L
                      </div>
                      <div className={`text-[10px] uppercase tracking-wider mt-0.5 ${profile.thujone_mg_L > 0.5 ? 'text-red-500/80' : 'text-yellow-600/80'}`}>
                        Thujone {profile.thujone_mg_L > 0.5 ? '· acima do limite' : '· atenção'}
                      </div>
                    </div>
                  )}
                </div>

                {/* Tab panels */}
                <div className="bg-surface-1 border border-surface-line rounded-xl p-5 elev-1">
                  {activeTab === 'fermentation' && (
                    <div>
                      <h3 className="text-sm font-semibold text-stone-200 mb-4">Cinética Molecular — Fermentação</h3>
                      <MolecularChart data={fermData} />
                      {result.mashing && (
                        <div className="mt-4 pt-4 border-t border-surface-line flex flex-wrap gap-5 text-xs text-stone-500">
                          <span>Eficiência: <strong className="text-stone-300 font-mono tnum font-medium">{result.mashing.efficiency_percent}%</strong></span>
                          <span>α-amilase: <strong className="text-stone-300 font-mono tnum font-medium">{Math.round((result.mashing.alpha_amylase_activity || 0) * 100)}%</strong></span>
                          <span>β-amilase: <strong className="text-stone-300 font-mono tnum font-medium">{Math.round((result.mashing.beta_amylase_activity || 0) * 100)}%</strong></span>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'profile' && (
                    <div>
                      <h3 className="text-sm font-semibold text-stone-200 mb-4">Perfil Molecular Final</h3>
                      <FinalProfile profile={profile} mashEfficiency={result.mashing?.efficiency_percent} />
                    </div>
                  )}

                  {activeTab === 'physio' && (
                    <div>
                      <h3 className="text-sm font-semibold text-stone-200 mb-4">Impacto Fisiológico por Sistema</h3>
                      <PhysioPanel profile={profile} />
                    </div>
                  )}

                  {activeTab === 'zeroproof' && (
                    <div>
                      <h3 className="text-sm font-semibold text-stone-200 mb-1">Experiência Zero-Etanol</h3>
                      <p className="text-xs text-stone-500 mb-4 leading-relaxed max-w-2xl">
                        Modelo neuroquímico de substituição — Social Relaxation Score (SRS) comparado ao etanol 5% ABV.
                        Adicione adaptógenos, GABAérgicos e moduladores na receita para ativar este painel.
                      </p>
                      <ZeroEthanolPanel profile={profile} />
                    </div>
                  )}

                  {activeTab === 'compare' && (
                    <div>
                      <h3 className="text-sm font-semibold text-stone-200 mb-2">Comparação Molecular</h3>
                      {!compareResult && (
                        <p className="text-xs text-stone-500 mb-4 leading-relaxed max-w-2xl">
                          Clique em "Comparar" no painel esquerdo, modifique ingredientes e simule novamente.
                        </p>
                      )}
                      <ComparePanel
                        profile1={profile}
                        profile2={compareResult?.final_profile}
                        label1="Receita A"
                        label2="Receita B"
                      />
                    </div>
                  )}

                  {activeTab === 'optimize' && (
                    <div>
                      <h3 className="text-sm font-semibold text-stone-200 mb-4">Motor de Otimização</h3>
                      <OptimizePanel recipe={recipe} onOptimize={optimize} loading={loading} />
                    </div>
                  )}
                </div>
              </>
            ))}
          </main>
        </div>
      </div>

      <footer className="border-t border-surface-line mt-10 py-5">
        <div className="max-w-screen-xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[11px] text-stone-600">
          <span className="font-mono">SciPy RK45 · Monod + Luedeking-Piret</span>
          <span>50+ moléculas · 10 sistemas fisiológicos · Social Relaxation Score</span>
        </div>
      </footer>
    </div>
  )
}
