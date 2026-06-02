import React, { useState } from 'react'
import { Wheat, FlaskConical, Leaf, Clock, Thermometer, Droplets, ChevronDown, ChevronRight, Plus, X, Brain, Moon, Shield, Zap, Heart, Check, ShieldAlert, AlertTriangle, HelpCircle } from 'lucide-react'
import Tooltip, { TooltipLabel } from './Tooltip'
import { PROCESS_TOOLTIPS, INGREDIENT_TOOLTIPS } from '../data/tooltips'
import INGREDIENTS_DB from '../data/ingredientsDb'

// Per-section accent (applied to the icon only — keeps identity without rainbow surfaces)
const SECTION_ACCENTS = {
  amber: '#f59e0b', orange: '#fb923c', green: '#4ade80', lime: '#a3e635',
  yellow: '#facc15', purple: '#c084fc', violet: '#a78bfa', indigo: '#818cf8',
  cyan: '#22d3ee', rose: '#fb7185', red: '#f87171',
}

// ── Sub-components ───────────────────────────────────────────────────────────

const Section = ({ icon: Icon, title, children, color = 'amber', defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen)
  const accent = SECTION_ACCENTS[color] || '#f59e0b'
  return (
    <div className="border border-surface-line rounded-xl overflow-hidden bg-surface-1">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-surface-2 transition-colors duration-200 cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <Icon size={14} strokeWidth={1.75} style={{ color: accent }} />
          <span className="text-stone-300 font-semibold text-[11px] uppercase tracking-[0.14em]">{title}</span>
        </div>
        {open ? <ChevronDown size={13} className="text-stone-600" /> : <ChevronRight size={13} className="text-stone-600" />}
      </button>
      {open && <div className="px-4 pb-4 pt-3 border-t border-surface-line/60">{children}</div>}
    </div>
  )
}

const Slider = ({ label, value, min, max, step, unit, onChange, tooltipData }) => (
  <div className="mb-4">
    <div className="flex justify-between items-center mb-1.5">
      <TooltipLabel label={label} tooltipData={tooltipData} className="text-xs text-stone-400" />
      <span className="text-stone-200 font-mono text-sm font-medium tnum">{value}{unit}</span>
    </div>
    <input
      type="range" min={min} max={max} step={step} value={value}
      onChange={e => onChange(parseFloat(e.target.value))}
      className="w-full"
    />
  </div>
)

// ── Ingredient Tile ──────────────────────────────────────────────────────────
function IngredientTile({ item, selected, onToggle, amount, onAmountChange }) {
  const tip = INGREDIENT_TOOLTIPS[item.tooltip_key]
  // Functional status icon (Lucide, not emoji)
  const RiskIcon = item.risk === 'very_high' || item.risk === 'high' ? ShieldAlert
    : item.risk === 'moderate' ? AlertTriangle
    : item.risk === 'safe'     ? null
    : HelpCircle
  const riskColor = item.risk === 'very_high' ? 'text-red-400'
    : item.risk === 'high'     ? 'text-orange-400'
    : item.risk === 'moderate' ? 'text-yellow-400'
    : 'text-stone-500'

  // Risk-driven framing takes priority; otherwise neutral, with accent when selected
  const frame = item.risk === 'very_high' ? 'border-red-900/60 bg-red-950/20'
    : item.risk === 'high'     ? 'border-orange-900/50 bg-orange-950/15'
    : item.risk === 'moderate' ? 'border-yellow-900/40 bg-yellow-950/10'
    : selected                 ? 'border-accent/40 bg-accent/[0.06]'
    : 'border-surface-line bg-surface-2/40 hover:border-stone-600'

  return (
    <div className={`rounded-lg border transition-colors duration-200 ${frame}`}>
      <div
        className="flex items-center gap-2.5 px-3 py-2 cursor-pointer"
        onClick={() => onToggle(item.id)}
      >
        <span className="text-sm flex-shrink-0 opacity-90 grayscale-[0.15]">{item.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-stone-200 truncate">{item.name}</div>
          {item.key_bioactive && (
            <div className="text-[10px] text-stone-500 truncate">{item.key_bioactive}</div>
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {tip && (
            <Tooltip data={tip} iconOnly delay={150}>
              <span />
            </Tooltip>
          )}
          {!tip && RiskIcon && (
            <RiskIcon size={12} strokeWidth={1.75} className={riskColor} aria-label={`risco ${item.risk}`} />
          )}
          <div
            className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
              selected ? 'bg-accent border-accent' : 'border-stone-600 hover:border-stone-500'
            }`}
          >
            {selected && <Check size={11} strokeWidth={3} className="text-surface-0" />}
          </div>
        </div>
      </div>

      {/* Amount input when selected */}
      {selected && onAmountChange && (
        <div className="flex items-center gap-2 px-3 pb-2">
          <span className="text-[10px] text-stone-500 flex-shrink-0">Quantidade</span>
          <input
            type="number"
            value={amount || ''}
            min="0"
            step={item.category === 'malt' ? 0.1 : item.category === 'adjunct' ? 5 : 1}
            onChange={e => onAmountChange(item.id, parseFloat(e.target.value) || 0)}
            onClick={e => e.stopPropagation()}
            className="w-20 bg-surface-0 border border-surface-line rounded px-2 py-0.5 text-xs text-stone-200 font-mono tnum text-center focus:border-accent/50 outline-none"
          />
          <span className="text-[10px] text-stone-500">
            {item.category === 'malt' ? 'kg' : item.category === 'adjunct' ? 'g/L' : 'g'}
          </span>
        </div>
      )}
    </div>
  )
}

// ── Hop Row ──────────────────────────────────────────────────────────────────
function HopRow({ hop, onChange, onRemove, index }) {
  const hopDef = INGREDIENTS_DB.hops[hop.variety] || {}
  const tip = INGREDIENT_TOOLTIPS[hopDef.tooltip_key]
  return (
    <div className="bg-green-950/20 rounded-lg p-2 mb-2 border border-green-900/30">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-green-400 font-mono">Adição #{index + 1}</span>
          {tip && <Tooltip data={tip} iconOnly delay={150}><span /></Tooltip>}
        </div>
        <button onClick={onRemove} className="text-red-500/50 hover:text-red-400 text-sm leading-none">
          <X size={12} />
        </button>
      </div>
      {/* Variety selector */}
      <div className="mb-2">
        <label className="text-[10px] text-amber-600 block mb-1">Variedade</label>
        <select
          value={hop.variety || 'cascade'}
          onChange={e => {
            const v = INGREDIENTS_DB.hops[e.target.value]
            onChange({ ...hop, variety: e.target.value, alpha_acid_pct: v?.alpha_acid_pct || 0.08, name: v?.name || e.target.value })
          }}
          className="w-full bg-black/30 border border-green-900/40 rounded px-2 py-1 text-xs text-green-300"
        >
          {Object.entries(INGREDIENTS_DB.hops).map(([id, h]) => (
            <option key={id} value={id}>{h.emoji} {h.name} (α {(h.alpha_acid_pct * 100).toFixed(0)}%)</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-[10px] text-amber-600 block mb-1">Peso (g)</label>
          <input type="number" value={hop.weight_g} min="0" max="200" step="5"
            onChange={e => onChange({ ...hop, weight_g: parseFloat(e.target.value) || 0 })}
            className="w-full bg-black/30 border border-green-900/40 rounded px-2 py-1 text-xs text-green-300 font-mono" />
        </div>
        <div>
          <label className="text-[10px] text-amber-600 block mb-1">
            <TooltipLabel label="Tempo (min)" tooltipData={PROCESS_TOOLTIPS.hop_timing} />
          </label>
          <input type="number" value={hop.time_min} min="0" max="90" step="5"
            onChange={e => onChange({ ...hop, time_min: parseFloat(e.target.value) || 0 })}
            className="w-full bg-black/30 border border-green-900/40 rounded px-2 py-1 text-xs text-green-300 font-mono" />
        </div>
        <div>
          <label className="text-[10px] text-amber-600 block mb-1">Tipo</label>
          <select value={hop.type || 'boil'}
            onChange={e => onChange({ ...hop, type: e.target.value })}
            className="w-full bg-black/30 border border-green-900/40 rounded px-1 py-1 text-xs text-green-300">
            <option value="boil">Fervura</option>
            <option value="dryhop">Dry-hop</option>
            <option value="whirlpool">Whirlpool</option>
          </select>
        </div>
      </div>
      {hop.type === 'dryhop' && (
        <div className="mt-1.5 text-[10px] text-green-400 bg-green-900/10 rounded px-2 py-1">
          ✅ Dry-hop: linalool, mirceno e xanthumol preservados integralmente
        </div>
      )}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function RecipeBuilder({ recipe, onChange, onSimulate, loading }) {
  const upd = (key, val) => onChange({ ...recipe, [key]: val })
  const updHop = (i, hop) => { const h = [...recipe.hops]; h[i] = hop; upd('hops', h) }
  const addHop = () => upd('hops', [...recipe.hops, { name: 'Cascade', variety: 'cascade', weight_g: 30, alpha_acid_pct: 0.055, time_min: 60, type: 'boil' }])
  const removeHop = i => upd('hops', recipe.hops.filter((_, idx) => idx !== i))

  const toggleMalt = (id) => {
    const cur = recipe.selectedMalts || {}
    if (cur[id]) { const n = { ...cur }; delete n[id]; upd('selectedMalts', n) }
    else upd('selectedMalts', { ...cur, [id]: INGREDIENTS_DB.malts[id]?.default_kg || 1.0 })
  }
  const setMaltAmt = (id, val) => upd('selectedMalts', { ...(recipe.selectedMalts || {}), [id]: val })

  const toggleHerb = (id) => {
    const cur = recipe.selectedHerbs || {}
    if (cur[id]) { const n = { ...cur }; delete n[id]; upd('selectedHerbs', n) }
    else upd('selectedHerbs', { ...cur, [id]: INGREDIENTS_DB.herbs[id]?.default_g || 10 })
  }
  const setHerbAmt = (id, val) => upd('selectedHerbs', { ...(recipe.selectedHerbs || {}), [id]: val })

  const toggleAdj = (id) => {
    const cur = recipe.selectedAdjuncts || {}
    if (cur[id]) { const n = { ...cur }; delete n[id]; upd('selectedAdjuncts', n) }
    else upd('selectedAdjuncts', { ...cur, [id]: INGREDIENTS_DB.adjuncts[id]?.default_g_per_L || 10 })
  }
  const setAdjAmt = (id, val) => upd('selectedAdjuncts', { ...(recipe.selectedAdjuncts || {}), [id]: val })

  const toggleAdapt = (id) => {
    const cur = recipe.selectedAdaptogens || {}
    if (cur[id]) { const n = { ...cur }; delete n[id]; upd('selectedAdaptogens', n) }
    else upd('selectedAdaptogens', { ...cur, [id]: INGREDIENTS_DB.adaptogens[id]?.default_g || 3 })
  }
  const setAdaptAmt = (id, val) => upd('selectedAdaptogens', { ...(recipe.selectedAdaptogens || {}), [id]: val })

  const toggleGaba = (id) => {
    const cur = recipe.selectedGabaergic || {}
    if (cur[id]) { const n = { ...cur }; delete n[id]; upd('selectedGabaergic', n) }
    else upd('selectedGabaergic', { ...cur, [id]: INGREDIENTS_DB.gabaergic[id]?.default_g || 5 })
  }
  const setGabaAmt = (id, val) => upd('selectedGabaergic', { ...(recipe.selectedGabaergic || {}), [id]: val })

  const toggleZero = (id) => {
    const cur = recipe.selectedZeroproof || {}
    if (cur[id]) { const n = { ...cur }; delete n[id]; upd('selectedZeroproof', n) }
    else upd('selectedZeroproof', { ...cur, [id]: INGREDIENTS_DB.zeroproof[id]?.default_g || 2 })
  }
  const setZeroAmt = (id, val) => upd('selectedZeroproof', { ...(recipe.selectedZeroproof || {}), [id]: val })

  const toggleAnti = (id) => {
    const cur = recipe.selectedAntiInflammatory || {}
    if (cur[id]) { const n = { ...cur }; delete n[id]; upd('selectedAntiInflammatory', n) }
    else upd('selectedAntiInflammatory', { ...cur, [id]: INGREDIENTS_DB.antiInflammatory[id]?.default_g || 2 })
  }
  const setAntiAmt = (id, val) => upd('selectedAntiInflammatory', { ...(recipe.selectedAntiInflammatory || {}), [id]: val })

  const toggleCardio = (id) => {
    const cur = recipe.selectedCardiovascular || {}
    if (cur[id]) { const n = { ...cur }; delete n[id]; upd('selectedCardiovascular', n) }
    else upd('selectedCardiovascular', { ...cur, [id]: INGREDIENTS_DB.cardiovascular[id]?.default_g || 5 })
  }
  const setCardioAmt = (id, val) => upd('selectedCardiovascular', { ...(recipe.selectedCardiovascular || {}), [id]: val })

  const selectedMalts = recipe.selectedMalts || { barley: 4.0 }
  const selectedHerbs = recipe.selectedHerbs || {}
  const selectedAdjuncts = recipe.selectedAdjuncts || {}
  const selectedAdaptogens = recipe.selectedAdaptogens || {}
  const selectedGabaergic = recipe.selectedGabaergic || {}
  const selectedZeroproof = recipe.selectedZeroproof || {}
  const selectedAntiInflammatory = recipe.selectedAntiInflammatory || {}
  const selectedCardiovascular = recipe.selectedCardiovascular || {}

  const totalGrain = Object.values(selectedMalts).reduce((s, v) => s + v, 0)

  // Derived thujone warning
  const thujoneHerbs = ['artemisia', 'wormwood']
  const thujoneEstimate = thujoneHerbs.reduce((sum, id) => {
    const g = selectedHerbs[id] || 0
    const mgPerG = id === 'wormwood' ? 4 : 2
    return sum + (g * mgPerG * 0.4) / ((recipe.water_L || 25) * 0.85)
  }, 0)

  return (
    <div className="space-y-3">

      {/* ── MALTES ── */}
      <Section icon={Wheat} title="Grist — Maltes" color="amber">
        <div className="grid grid-cols-1 gap-1.5 mb-3">
          {Object.values(INGREDIENTS_DB.malts).map(malt => (
            <IngredientTile
              key={malt.id} item={malt}
              selected={!!selectedMalts[malt.id]}
              amount={selectedMalts[malt.id]}
              onToggle={toggleMalt}
              onAmountChange={setMaltAmt}
            />
          ))}
        </div>
        {totalGrain > 0 && (
          <div className="text-xs text-stone-500 text-right">Total grist: <strong className="text-stone-200 font-mono tnum font-medium">{totalGrain.toFixed(1)} kg</strong></div>
        )}
        <div className="mt-3">
          <Slider label="Volume de água" value={recipe.water_L} min={10} max={40} step={1} unit=" L"
            onChange={v => upd('water_L', v)} tooltipData={null} />
        </div>
      </Section>

      {/* ── MOSTURAÇÃO ── */}
      <Section icon={Thermometer} title="Mosturação" color="orange">
        <Slider
          label="Temperatura"
          value={recipe.mash_temp_c} min={38} max={78} step={1} unit="°C"
          onChange={v => upd('mash_temp_c', v)}
          tooltipData={PROCESS_TOOLTIPS.mash_temp}
        />
        {recipe.mash_temp_c >= 38 && recipe.mash_temp_c <= 47 && (
          <div className="text-[11px] text-orange-300 bg-orange-900/20 rounded-lg p-2 mb-3 -mt-2">
            ⚡ Rest de ácido ferúlico ativo (38–47°C) — máxima extração de ácido ferúlico antioxidante
          </div>
        )}
        {recipe.mash_temp_c > 75 && (
          <div className="text-[11px] text-red-400 bg-red-900/20 rounded-lg p-2 mb-3 -mt-2">
            ⚠️ Acima de 76°C: enzimas desnaturadas — mosto pouco fermentável
          </div>
        )}
        <Slider
          label="pH do Mosto"
          value={recipe.mash_pH} min={4.8} max={5.8} step={0.05} unit=""
          onChange={v => upd('mash_pH', v)}
          tooltipData={PROCESS_TOOLTIPS.mash_ph}
        />
        <div className="text-[11px] mb-3 -mt-2 px-1">
          {recipe.mash_pH < 5.1
            ? <span className="text-red-400">⚠️ pH baixo — inativa enzimas prematuramente</span>
            : recipe.mash_pH > 5.7
            ? <span className="text-red-400">⚠️ pH alto — favorece contaminação e extração de taninos</span>
            : <span className="text-green-400">✓ pH ótimo para α/β-amilase</span>
          }
        </div>
        <Slider label="Duração" value={recipe.mash_time_min} min={20} max={120} step={5} unit=" min"
          onChange={v => upd('mash_time_min', v)} tooltipData={null} />
      </Section>

      {/* ── FERVURA ── */}
      <Section icon={FlaskConical} title="Fervura & Lúpulo" color="green">
        <Slider
          label="Tempo de fervura"
          value={recipe.boil_time_min} min={30} max={120} step={5} unit=" min"
          onChange={v => upd('boil_time_min', v)}
          tooltipData={PROCESS_TOOLTIPS.boil_time}
        />
        {recipe.boil_time_min >= 90 && (
          <div className="text-[11px] text-green-400 bg-green-900/10 rounded p-1.5 -mt-2 mb-3">
            ✅ 90 min: DMS eliminado, melanoidinas máximas
          </div>
        )}

        <div className="mb-1 flex items-center justify-between">
          <TooltipLabel
            label="Adições de lúpulo"
            tooltipData={PROCESS_TOOLTIPS.hop_amount}
            className="text-xs text-amber-200/70"
          />
          <button onClick={addHop}
            className="flex items-center gap-1 text-[10px] text-green-500 hover:text-green-300 transition-colors">
            <Plus size={10} /> Adicionar
          </button>
        </div>
        {(recipe.hops || []).map((hop, i) => (
          <HopRow key={i} hop={hop} index={i}
            onChange={h => updHop(i, h)}
            onRemove={() => removeHop(i)} />
        ))}
        {recipe.hops?.length === 0 && (
          <div className="text-[11px] text-amber-900/60 text-center py-3 border border-dashed border-amber-900/20 rounded-lg">
            Nenhum lúpulo — cerveja sem amargor
          </div>
        )}
      </Section>

      {/* ── ERVAS MEDIEVAIS ── */}
      <Section icon={Leaf} title="Ervas Medievais & Botânicos" color="lime" defaultOpen={false}>
        <div className="mb-2 text-[11px] text-amber-700 leading-relaxed">
          Ingredientes do <em>gruit</em> medieval e cervejas históricas.
          Risco indicado por ícone — passe o mouse para detalhes fisiológicos.
        </div>
        <div className="space-y-1.5">
          {Object.values(INGREDIENTS_DB.herbs).map(herb => (
            <IngredientTile
              key={herb.id} item={herb}
              selected={!!selectedHerbs[herb.id]}
              amount={selectedHerbs[herb.id]}
              onToggle={toggleHerb}
              onAmountChange={setHerbAmt}
            />
          ))}
        </div>
        {thujoneEstimate > 0 && (
          <div className={`mt-3 text-[11px] rounded-lg px-3 py-2 border ${thujoneEstimate > 0.5 ? 'text-red-400 bg-red-900/20 border-red-900/40' : 'text-yellow-400 bg-yellow-900/10 border-yellow-900/30'}`}>
            {thujoneEstimate > 0.5 ? '⛔' : '⚠️'} Thujone estimado:{' '}
            <strong className="font-mono">{thujoneEstimate.toFixed(3)} mg/L</strong>
            {thujoneEstimate > 0.5 && ' — ACIMA DO LIMITE UE (0.5 mg/L)'}
          </div>
        )}
      </Section>

      {/* ── ADJUNTOS ── */}
      <Section icon={Droplets} title="Adjuntos & Aditivos" color="yellow" defaultOpen={false}>
        <div className="space-y-1.5">
          {Object.values(INGREDIENTS_DB.adjuncts).map(adj => (
            <IngredientTile
              key={adj.id} item={adj}
              selected={!!selectedAdjuncts[adj.id]}
              amount={selectedAdjuncts[adj.id]}
              onToggle={toggleAdj}
              onAmountChange={setAdjAmt}
            />
          ))}
        </div>
      </Section>

      {/* ── ADAPTÓGENOS ── */}
      <Section icon={Brain} title="Adaptógenos & Neuroprotectores" color="violet" defaultOpen={false}>
        <div className="mb-2 text-[11px] text-amber-700 leading-relaxed">
          Extratos que modulam o eixo HPA, reduzem cortisol e potenciam cognição.
          Suportam os sistemas <em>Neuroprotecção</em> e <em>Adaptogênico</em> na Fisiologia.
        </div>
        <div className="space-y-1.5">
          {Object.values(INGREDIENTS_DB.adaptogens).map(item => (
            <IngredientTile
              key={item.id} item={item}
              selected={!!selectedAdaptogens[item.id]}
              amount={selectedAdaptogens[item.id]}
              onToggle={toggleAdapt}
              onAmountChange={setAdaptAmt}
            />
          ))}
        </div>
        {Object.keys(selectedAdaptogens).length > 0 && (
          <div className="mt-3 text-[11px] text-violet-300 bg-violet-900/10 rounded-lg px-3 py-2 border border-violet-900/30">
            🧠 {Object.keys(selectedAdaptogens).length} adaptógeno(s) ativo(s) — verifique interações com medicamentos serotoninérgicos
          </div>
        )}
      </Section>

      {/* ── GABAÉRGICOS / SONO ── */}
      <Section icon={Moon} title="GABAérgicos & Sono" color="indigo" defaultOpen={false}>
        <div className="mb-2 text-[11px] text-amber-700 leading-relaxed">
          Compostos que potenciam GABA-A, reduzem ansiedade e melhoram a qualidade do sono.
          Contribuem para o <em>Social Relaxation Score (SRS)</em>.
        </div>
        <div className="space-y-1.5">
          {Object.values(INGREDIENTS_DB.gabaergic).map(item => (
            <IngredientTile
              key={item.id} item={item}
              selected={!!selectedGabaergic[item.id]}
              amount={selectedGabaergic[item.id]}
              onToggle={toggleGaba}
              onAmountChange={setGabaAmt}
            />
          ))}
        </div>
        {selectedGabaergic['kava'] && (
          <div className="mt-3 text-[11px] text-red-300 bg-red-900/20 rounded-lg px-3 py-2 border border-red-900/40">
            ⛔ KAVA + ETANOL: Hepatotoxicidade potenciada — use exclusivamente em receitas zero-etanol
          </div>
        )}
      </Section>

      {/* ── ZERO-ETANOL / SRS ── */}
      <Section icon={Zap} title="Zero-Etanol (SRS Boosters)" color="cyan" defaultOpen={false}>
        <div className="mb-2 text-[11px] text-amber-700 leading-relaxed">
          Compostos neurológicos para maximizar o SRS em cervejas sem álcool.
          L-teanina, CBD e magnésio modulam GABA, NMDA, dopamina e serotonina.
        </div>
        <div className="space-y-1.5">
          {Object.values(INGREDIENTS_DB.zeroproof).map(item => (
            <IngredientTile
              key={item.id} item={item}
              selected={!!selectedZeroproof[item.id]}
              amount={selectedZeroproof[item.id]}
              onToggle={toggleZero}
              onAmountChange={setZeroAmt}
            />
          ))}
        </div>
        {selectedZeroproof['cbd'] && (
          <div className="mt-3 text-[11px] text-yellow-300 bg-yellow-900/10 rounded-lg px-3 py-2 border border-yellow-900/30">
            ⚠️ CBD: Verifique legislação local — status legal varia por país/estado
          </div>
        )}
      </Section>

      {/* ── ANTI-INFLAMATÓRIOS ── */}
      <Section icon={Shield} title="Anti-inflamatórios & Antioxidantes" color="rose" defaultOpen={false}>
        <div className="mb-2 text-[11px] text-amber-700 leading-relaxed">
          Inibidores de NF-κB, COX-2 e produtores de óxido nítrico.
          Suportam os sistemas <em>Imunomodulação</em> e <em>Cardiovascular</em>.
        </div>
        <div className="space-y-1.5">
          {Object.values(INGREDIENTS_DB.antiInflammatory).map(item => (
            <IngredientTile
              key={item.id} item={item}
              selected={!!selectedAntiInflammatory[item.id]}
              amount={selectedAntiInflammatory[item.id]}
              onToggle={toggleAnti}
              onAmountChange={setAntiAmt}
            />
          ))}
        </div>
      </Section>

      {/* ── CARDIOVASCULARES ── */}
      <Section icon={Heart} title="Cardiovasculares & Performance" color="red" defaultOpen={false}>
        <div className="mb-2 text-[11px] text-amber-700 leading-relaxed">
          Beterraba (NO₃⁻→NO vasodilatador) e cacau (teobromina + flavanóis).
          Maximizam o <em>Índice Cardiovascular</em> na Fisiologia.
        </div>
        <div className="space-y-1.5">
          {Object.values(INGREDIENTS_DB.cardiovascular).map(item => (
            <IngredientTile
              key={item.id} item={item}
              selected={!!selectedCardiovascular[item.id]}
              amount={selectedCardiovascular[item.id]}
              onToggle={toggleCardio}
              onAmountChange={setCardioAmt}
            />
          ))}
        </div>
      </Section>

      {/* ── FERMENTAÇÃO ── */}
      <Section icon={Clock} title="Fermentação" color="purple">
        <Slider
          label="Temperatura"
          value={recipe.ferm_temp_c} min={10} max={28} step={1} unit="°C"
          onChange={v => upd('ferm_temp_c', v)}
          tooltipData={PROCESS_TOOLTIPS.ferm_temp}
        />
        <div className="text-[11px] mb-3 -mt-2 px-1">
          {recipe.ferm_temp_c > 24
            ? <span className="text-red-400">⚠️ Estresse da levedura — pico de acetaldeído e fusel</span>
            : recipe.ferm_temp_c < 16
            ? <span className="text-green-400">✅ Perfil limpo — mínimo acetaldeído e álcoois fusel</span>
            : <span className="text-amber-400">~ Equilíbrio ésteres / fusel</span>
          }
        </div>
        <Slider
          label="Duração"
          value={recipe.ferm_time_hr} min={48} max={336} step={12} unit="h"
          onChange={v => upd('ferm_time_hr', v)}
          tooltipData={PROCESS_TOOLTIPS.ferm_time}
        />
        <div className="text-[11px] mb-3 -mt-2 px-1 text-amber-700">
          {Math.round(recipe.ferm_time_hr / 24)} dias
          {recipe.ferm_time_hr >= 168 ? ' — inclui maturação secundária ✅' : ' — apenas fermentação primária'}
        </div>
        <div className="mb-3">
          <label className="text-xs text-amber-200/70 block mb-1">Cepa de levedura</label>
          <select value={recipe.yeast_strain}
            onChange={e => upd('yeast_strain', e.target.value)}
            className="w-full bg-black/30 border border-purple-900/40 rounded px-3 py-2 text-sm text-purple-300">
            <option value="saccharomyces">Saccharomyces cerevisiae — Ale</option>
            <option value="saccharomyces_lager">S. pastorianus — Lager</option>
          </select>
        </div>
      </Section>

      {/* ── SIMULATE ── */}
      <button
        onClick={onSimulate} disabled={loading}
        className="w-full py-3.5 rounded-xl font-semibold text-[13px] tracking-wide transition-colors duration-200 cursor-pointer
          bg-accent text-surface-0 hover:bg-accent-soft shadow-accent
          disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-accent
          flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-surface-0/30 border-t-surface-0 rounded-full animate-spin" />
            Simulando reações moleculares…
          </>
        ) : (
          <>
            <FlaskConical size={15} strokeWidth={2} />
            Simular composição molecular
          </>
        )}
      </button>
    </div>
  )
}
