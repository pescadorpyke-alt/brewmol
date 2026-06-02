import React, { useState } from 'react'
import { Beer, Wheat, Leaf, FlaskConical, Pill, ChevronDown, ChevronRight } from 'lucide-react'

// ── Baseline: standard commercial lager 5% ABV ───────────────────────────────
const LAGER_5_BASELINE = {
  ethanol_abv:             5.0,
  ethanol_g_L:             39.5,
  acetaldehyde_mg_L:       3.5,
  diacetyl_mg_L:           0.08,
  ibu:                     12,
  iso_alpha_acids_mg_L:    10,
  xanthohumol_mg_L:        0.01,
  ferulic_acid_mg_L:       0.5,
  catechin_mg_L:           5,
  silicon_mg_L:            8,
  vitamin_b6_mg_L:         0.08,
  folate_mg_L:             0.012,
  beta_glucan_mg_L:        60,
  melanoidins_mg_L:        10,
  isoamyl_alcohol_mg_L:    40,
  ethyl_acetate_mg_L:      12,
  isoamyl_acetate_mg_L:    0.8,
  thujone_mg_L:            0,
  linalool_mg_L:           0,
  apigenin_mg_L:           0,
  hesperidin_mg_L:         0,
  gingerol_mg_L:           0,
  rosmarinic_acid_mg_L:    0,
  beta_caryophyllene_mg_L: 0,
  anthocyanins_mg_L:       0,
  vitamin_c_mg_L:          0,
  withanolides_mg_L:       0,
  rosavins_mg_L:           0,
  kavalactones_mg_L:       0,
  l_theanine_mg_L:         0,
  cbd_mg_L:                0,
  magnesium_mg_L:          0,
  curcumin_mg_L:           0,
}

// ── Grouped fields ────────────────────────────────────────────────────────────
const COMPARE_GROUPS = [
  {
    label: 'Fermentação', Icon: Beer,
    fields: [
      { key: 'ethanol_abv',          label: 'ABV',              unit: '%',    lower_better: true  },
      { key: 'acetaldehyde_mg_L',    label: 'Acetaldeído',      unit: 'mg/L', lower_better: true  },
      { key: 'diacetyl_mg_L',        label: 'Diacetil',         unit: 'mg/L', lower_better: true  },
      { key: 'ibu',                  label: 'IBU',              unit: '',     lower_better: false },
      { key: 'isoamyl_alcohol_mg_L', label: 'Álc. Isoamílico',  unit: 'mg/L', lower_better: true  },
    ]
  },
  {
    label: 'Lúpulo & Malte', Icon: Wheat,
    fields: [
      { key: 'iso_alpha_acids_mg_L', label: 'Iso-α-ácidos',    unit: 'mg/L', lower_better: false },
      { key: 'xanthohumol_mg_L',     label: 'Xanthumol',        unit: 'mg/L', lower_better: false },
      { key: 'ferulic_acid_mg_L',    label: 'Ác. Ferúlico',    unit: 'mg/L', lower_better: false },
      { key: 'catechin_mg_L',        label: 'Catequina',        unit: 'mg/L', lower_better: false },
      { key: 'melanoidins_mg_L',     label: 'Melanoidinas',     unit: 'mg/L', lower_better: false },
      { key: 'beta_glucan_mg_L',     label: 'Beta-Glucanas',   unit: 'mg/L', lower_better: false },
    ]
  },
  {
    label: 'Bioativos / Ervas', Icon: Leaf,
    fields: [
      { key: 'linalool_mg_L',           label: 'Linalool',        unit: 'mg/L', lower_better: false },
      { key: 'apigenin_mg_L',           label: 'Apigenina',       unit: 'mg/L', lower_better: false },
      { key: 'hesperidin_mg_L',         label: 'Hesperidina',     unit: 'mg/L', lower_better: false },
      { key: 'gingerol_mg_L',           label: '6-Gingerol',      unit: 'mg/L', lower_better: false },
      { key: 'beta_caryophyllene_mg_L', label: 'β-Cariofileno',  unit: 'mg/L', lower_better: false },
      { key: 'anthocyanins_mg_L',       label: 'Antocianinas',    unit: 'mg/L', lower_better: false },
      { key: 'rosmarinic_acid_mg_L',    label: 'Ác. Rosmarínico', unit: 'mg/L', lower_better: false },
      { key: 'curcumin_mg_L',           label: 'Curcumina',       unit: 'mg/L', lower_better: false },
    ]
  },
  {
    label: 'Adaptógenos / SRS', Icon: FlaskConical,
    fields: [
      { key: 'withanolides_mg_L', label: 'Withanolídeos',   unit: 'mg/L', lower_better: false },
      { key: 'rosavins_mg_L',     label: 'Rosavinas',        unit: 'mg/L', lower_better: false },
      { key: 'kavalactones_mg_L', label: 'Kavalactonas',     unit: 'mg/L', lower_better: false },
      { key: 'l_theanine_mg_L',   label: 'L-Teanina',        unit: 'mg/L', lower_better: false },
      { key: 'cbd_mg_L',          label: 'CBD',              unit: 'mg/L', lower_better: false },
      { key: 'magnesium_mg_L',    label: 'Magnésio',         unit: 'mg/L', lower_better: false },
    ]
  },
  {
    label: 'Vitaminas & Minerais', Icon: Pill,
    fields: [
      { key: 'vitamin_b6_mg_L',  label: 'Vitamina B6', unit: 'mg/L', lower_better: false },
      { key: 'folate_mg_L',      label: 'Folato',      unit: 'mg/L', lower_better: false },
      { key: 'silicon_mg_L',    label: 'Silício',      unit: 'mg/L', lower_better: false },
      { key: 'vitamin_c_mg_L',  label: 'Vitamina C',  unit: 'mg/L', lower_better: false },
    ]
  },
]

const COMPARE_FIELDS = COMPARE_GROUPS.flatMap(g => g.fields)

// ── SRS quick compute (mirrors ZeroEthanolPanel logic) ────────────────────────
function quickSRS(p) {
  if (!p) return 0
  const gaba = Math.min(1,
    Math.min((p.kavalactones_mg_L || 0) / 30, 1) * 0.40
  + Math.min((p.linalool_mg_L || 0) / 5, 1) * 0.15
  + Math.min((p.apigenin_mg_L || 0) / 2, 1) * 0.10
  + Math.min((p.l_theanine_mg_L || 0) / 15, 1) * 0.10
  )
  const nmda = Math.min(1,
    Math.min((p.magnesium_mg_L || 0) / 60, 1) * 0.40
  + Math.min((p.cbd_mg_L || 0) / 10, 1) * 0.30
  + Math.min((p.l_theanine_mg_L || 0) / 15, 1) * 0.20
  )
  const dopa = Math.min(1,
    Math.min((p.rosavins_mg_L || 0) / 2, 1) * 0.45
  + Math.min((p.theobromine_mg_L || 0) / 8, 1) * 0.30
  + Math.min((p.cbd_mg_L || 0) / 10, 1) * 0.25
  )
  const sero = Math.min(1,
    Math.min((p.l_theanine_mg_L || 0) / 15, 1) * 0.35
  + Math.min((p.cbd_mg_L || 0) / 10, 1) * 0.30
  + Math.min((p.apigenin_mg_L || 0) / 2, 1) * 0.20
  )
  return Math.round((gaba * 0.35 + nmda * 0.25 + dopa * 0.20 + sero * 0.20) * 100)
}

function hepaticLoad(p) {
  if (!p) return 0
  return Math.min(100,
    Math.min((p.ethanol_g_L || 0) / 50, 1) * 70
  + Math.min((p.acetaldehyde_mg_L || 0) / 8, 1) * 20
  + Math.min((p.isoamyl_alcohol_mg_L || 0) / 300, 1) * 10
  )
}

function recoveryHours(p) {
  if (!p) return 0
  return Math.max(0, Math.round((p.ethanol_g_L || 0) * 1.5))
}

// ── Single bar field ──────────────────────────────────────────────────────────
function FieldBar({ fieldKey, label, unit, lower_better, p1, p2, l1, l2, mode }) {
  const v1 = mode === 'baseline' ? (p1?.[fieldKey] ?? 0) : (p1?.[fieldKey] ?? 0)
  const v2 = mode === 'baseline' ? (LAGER_5_BASELINE[fieldKey] ?? 0) : (p2?.[fieldKey] ?? 0)
  if (v1 === 0 && v2 === 0) return null
  const max = Math.max(v1, v2, 0.001)
  const betterA = lower_better ? v1 < v2 : v1 > v2
  const fmt = (v) => v < 0.001 ? v.toExponential(2) : v < 0.1 ? v.toFixed(4) : v < 10 ? v.toFixed(2) : v.toFixed(1)

  const nameA = l1
  const nameB = mode === 'baseline' ? 'Lager 5% ABV' : l2

  return (
    <div className="bg-surface-1 rounded-lg p-3">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-stone-400">{label}</span>
        <span className="text-xs text-stone-500">{unit}</span>
      </div>
      <div className="mb-1">
        <div className="flex justify-between text-xs mb-0.5">
          <span className={betterA ? 'text-stone-200 font-semibold' : 'text-stone-500'}>{nameA}</span>
          <span className={`font-mono ${betterA ? 'text-amber-400' : 'text-stone-500'}`}>{fmt(v1)}</span>
        </div>
        <div className="h-2 bg-surface-3 rounded-full overflow-hidden">
          <div className="h-full bg-amber-500 rounded-full transition-all duration-700" style={{ width: `${(v1 / max * 100)}%` }} />
        </div>
      </div>
      <div>
        <div className="flex justify-between text-xs mb-0.5">
          <span className={!betterA ? 'text-purple-300 font-semibold' : 'text-purple-700'}>{nameB}</span>
          <span className={`font-mono ${!betterA ? 'text-purple-400' : 'text-purple-700'}`}>{fmt(v2)}</span>
        </div>
        <div className="h-2 bg-purple-900/20 rounded-full overflow-hidden">
          <div className="h-full bg-purple-500 rounded-full transition-all duration-700" style={{ width: `${(v2 / max * 100)}%` }} />
        </div>
      </div>
    </div>
  )
}

// ── Summary row ───────────────────────────────────────────────────────────────
function SummaryRow({ label, v1, v2, unit, lower_better, l1, l2 }) {
  const betterA = lower_better ? v1 < v2 : v1 > v2
  const fmt = (v) => typeof v === 'number' ? (v < 0.01 ? v.toFixed(3) : v < 10 ? v.toFixed(1) : Math.round(v).toString()) : String(v)
  return (
    <div className="flex items-center gap-2 py-1.5 px-3 rounded-lg bg-surface-1">
      <span className="text-xs text-stone-500 w-32 flex-shrink-0">{label}</span>
      <span className={`text-xs font-mono font-bold flex-1 ${betterA ? 'text-green-400' : 'text-amber-400'}`}>
        {fmt(v1)}{unit && ` ${unit}`}
        <span className="text-stone-500 font-normal ml-1 text-[10px]">{l1}</span>
      </span>
      <span className="text-stone-600 text-xs">vs</span>
      <span className={`text-xs font-mono font-bold flex-1 text-right ${!betterA ? 'text-green-400' : 'text-purple-400'}`}>
        {fmt(v2)}{unit && ` ${unit}`}
        <span className="text-stone-500 font-normal ml-1 text-[10px]">{l2}</span>
      </span>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function ComparePanel({ profile1, profile2, label1 = 'Receita A', label2 = 'Receita B' }) {
  const [mode, setMode]   = useState('baseline') // 'baseline' | 'ab'
  const [expanded, setExpanded] = useState(null)

  const p1 = profile1
  const p2 = mode === 'baseline' ? LAGER_5_BASELINE : profile2
  const l1 = label1
  const l2 = mode === 'baseline' ? 'Lager 5% ref.' : label2

  const srs1  = quickSRS(p1)
  const srs2  = mode === 'baseline' ? 56 /* ethanol SRS */ : quickSRS(p2)
  const hep1  = Math.round(hepaticLoad(p1))
  const hep2  = mode === 'baseline' ? 62 : Math.round(hepaticLoad(p2))
  const rec1  = recoveryHours(p1)
  const rec2  = mode === 'baseline' ? Math.round(LAGER_5_BASELINE.ethanol_g_L * 1.5) : recoveryHours(p2)

  const showEmpty = !p1 && !p2

  return (
    <div className="space-y-4">
      {/* Mode selector */}
      <div className="flex gap-2">
        <button onClick={() => setMode('baseline')}
          className={`flex-1 py-2 rounded-lg text-[11px] font-medium border transition-colors duration-200 cursor-pointer ${
            mode === 'baseline'
              ? 'bg-accent/12 text-accent border-accent/40'
              : 'bg-surface-1 text-stone-500 border-surface-line hover:text-stone-300'
          }`}>
          vs Lager 5% ABV (baseline)
        </button>
        <button onClick={() => setMode('ab')}
          className={`flex-1 py-2 rounded-lg text-[11px] font-medium border transition-colors duration-200 cursor-pointer ${
            mode === 'ab'
              ? 'bg-purple-500/15 text-purple-300 border-purple-500/40'
              : 'bg-surface-1 text-stone-500 border-surface-line hover:text-stone-300'
          }`}>
          A/B Receitas
        </button>
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-xs">
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-500" />{l1}</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-purple-500" />{l2}</div>
      </div>

      {showEmpty && mode === 'ab' ? (
        <div className="text-xs text-stone-600 text-center py-8">
          <p>Simule uma receita, depois clique "Comparar" para carregar a segunda.</p>
          <p className="mt-1 text-stone-500/40">O diff molecular aparecerá aqui.</p>
        </div>
      ) : !p1 && mode === 'baseline' ? (
        <div className="text-xs text-stone-600 text-center py-8">
          Execute uma simulação para comparar com o baseline de lager 5%.
        </div>
      ) : (
        <>
          {/* ── Summary KPIs ── */}
          <div className="bg-surface-1 rounded-xl border border-surface-line p-3">
            <div className="text-xs text-stone-500 uppercase tracking-wider mb-2">Resumo Comparativo</div>
            <div className="space-y-1">
              <SummaryRow label="Social Relax. Score" v1={srs1} v2={srs2}  unit="pts" lower_better={false} l1={l1} l2={l2} />
              <SummaryRow label="Carga Hepática"       v1={hep1} v2={hep2} unit="%"   lower_better={true}  l1={l1} l2={l2} />
              <SummaryRow label="Recuperação estimada" v1={rec1} v2={rec2} unit="h"   lower_better={true}  l1={l1} l2={l2} />
              <SummaryRow label="ABV"                  v1={p1?.ethanol_abv ?? 0} v2={p2?.ethanol_abv ?? 5} unit="%"  lower_better={true} l1={l1} l2={l2} />
            </div>
          </div>

          {/* ── Molecule groups (accordion) ── */}
          {COMPARE_GROUPS.map((group, gi) => {
            const isOpen = expanded === gi
            const { Icon } = group
            const hasData = group.fields.some(f => {
              const v1 = p1?.[f.key] ?? 0
              const v2 = p2?.[f.key] ?? 0
              return v1 > 0 || v2 > 0
            })
            return (
              <div key={gi} className="border border-surface-line rounded-xl overflow-hidden bg-surface-1">
                <button
                  onClick={() => setExpanded(isOpen ? null : gi)}
                  className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-surface-2 transition-colors duration-200 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs font-medium text-stone-300">
                    <Icon size={13} strokeWidth={1.75} className="text-stone-500" />
                    {group.label}
                  </span>
                  <div className="flex items-center gap-2">
                    {!hasData && <span className="text-[10px] text-stone-600">sem dados</span>}
                    {isOpen
                      ? <ChevronDown size={13} className="text-stone-600" />
                      : <ChevronRight size={13} className="text-stone-600" />}
                  </div>
                </button>
                {isOpen && (
                  <div className="p-2 space-y-2 border-t border-surface-line/60">
                    {group.fields.map(({ key, label, unit, lower_better }) => (
                      <FieldBar
                        key={key}
                        fieldKey={key}
                        label={label}
                        unit={unit}
                        lower_better={lower_better}
                        p1={p1}
                        p2={p2}
                        l1={l1}
                        l2={l2}
                        mode={mode}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
