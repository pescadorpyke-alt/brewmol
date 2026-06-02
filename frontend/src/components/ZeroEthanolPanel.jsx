import React, { useState } from 'react'
import { Zap, ChevronDown, ChevronRight, AlertTriangle } from 'lucide-react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
} from 'recharts'

// ── SRS computation ───────────────────────────────────────────────────────────
// Social Relaxation Score = GABA_agonism×0.35 + NMDA_inh×0.25 + Dopamine×0.20 + Serotonin×0.20
// Each axis 0–1 → final SRS 0–100

function computeAxes(profile) {
  const p = profile || {}

  // GABA_agonism: kavalactones (potent) + linalool + apigenin + chrysin + valeric_acid + l_theanine
  const gaba = Math.min(1,
    Math.min((p.kavalactones_mg_L || 0) / 30,  1) * 0.40
  + Math.min((p.valeric_acid_mg_L || 0) / 3,   1) * 0.20
  + Math.min((p.chrysin_mg_L || 0) / 2,        1) * 0.15
  + Math.min((p.linalool_mg_L || 0) / 5,       1) * 0.12
  + Math.min((p.apigenin_mg_L || 0) / 2,       1) * 0.08
  + Math.min((p.l_theanine_mg_L || 0) / 15,    1) * 0.05
  )

  // NMDA_inhibition: magnesium + cbd + l_theanine + kavalactones
  const nmda = Math.min(1,
    Math.min((p.magnesium_mg_L || 0) / 60,      1) * 0.40
  + Math.min((p.cbd_mg_L || 0) / 10,            1) * 0.30
  + Math.min((p.l_theanine_mg_L || 0) / 15,     1) * 0.20
  + Math.min((p.kavalactones_mg_L || 0) / 30,   1) * 0.10
  )

  // Dopamine_modulation: rosavins + theobromine + cbd (subtle DA effects)
  const dopa = Math.min(1,
    Math.min((p.rosavins_mg_L || 0) / 2,        1) * 0.45
  + Math.min((p.theobromine_mg_L || 0) / 8,     1) * 0.30
  + Math.min((p.cbd_mg_L || 0) / 10,            1) * 0.25
  )

  // Serotonin_modulation: l_theanine + cbd + apigenin + rosavins
  const sero = Math.min(1,
    Math.min((p.l_theanine_mg_L || 0) / 15,     1) * 0.35
  + Math.min((p.cbd_mg_L || 0) / 10,            1) * 0.30
  + Math.min((p.apigenin_mg_L || 0) / 2,        1) * 0.20
  + Math.min((p.rosavins_mg_L || 0) / 2,        1) * 0.15
  )

  return { gaba, nmda, dopa, sero }
}

function computeSRS(axes) {
  return Math.round(
    (axes.gaba  * 0.35
   + axes.nmda  * 0.25
   + axes.dopa  * 0.20
   + axes.sero  * 0.20) * 100
  )
}

// Ethanol 5% ABV baseline axes (pharmacological reference)
const ETHANOL_BASELINE_AXES = {
  gaba: 0.75,  // main mechanism of ethanol relaxation
  nmda: 0.60,  // ethanol blocks NMDA
  dopa: 0.50,  // dopamine surge in reward pathway
  sero: 0.35,  // indirect serotonin modulation
}
const ETHANOL_BASELINE_SRS = Math.round(
  (ETHANOL_BASELINE_AXES.gaba  * 0.35
 + ETHANOL_BASELINE_AXES.nmda  * 0.25
 + ETHANOL_BASELINE_AXES.dopa  * 0.20
 + ETHANOL_BASELINE_AXES.sero  * 0.20) * 100
)

// ── Axis descriptions ─────────────────────────────────────────────────────────
const AXIS_INFO = {
  gaba: {
    label: 'GABA-A',
    icon: '🔵',
    color: '#818cf8',
    desc: 'Agonismo/potenciação de receptores GABA-A — mecanismo principal do relaxamento do etanol',
    compounds: 'Kavalactonas, Ác. Valerênico, Crisina, Linalool, Apigenina, L-Teanina',
  },
  nmda: {
    label: 'NMDA↓',
    icon: '🟢',
    color: '#34d399',
    desc: 'Inibição do receptor NMDA (glutamato excitatório) — reduz hiperexcitabilidade neural',
    compounds: 'Magnésio, CBD, L-Teanina, Kavalactonas',
  },
  dopa: {
    label: 'Dopamina',
    icon: '🟡',
    color: '#fbbf24',
    desc: 'Modulação dopaminérgica — prazer social, motivação, bem-estar',
    compounds: 'Rosavinas, Teobromina, CBD',
  },
  sero: {
    label: 'Serotonina',
    icon: '🟠',
    color: '#fb923c',
    desc: 'Modulação serotoninérgica — humor, ansiedade, bem-estar geral',
    compounds: 'L-Teanina, CBD, Apigenina, Rosavinas',
  },
}

// ── Key compounds in this profile ────────────────────────────────────────────
const KEY_COMPOUNDS = [
  { key: 'kavalactones_mg_L',   label: 'Kavalactonas',   mechanism: 'GABA-A + Na⁺ bloqueio',    safe_range: '20–250 mg', color: '#c084fc' },
  { key: 'l_theanine_mg_L',     label: 'L-Teanina',      mechanism: 'GABA + Serotonina + α-EEG', safe_range: '100–200 mg', color: '#6ee7b7' },
  { key: 'apigenin_mg_L',       label: 'Apigenina',      mechanism: 'GABA-A modulador',          safe_range: '5–20 mg',   color: '#fde68a' },
  { key: 'linalool_mg_L',       label: 'Linalool',       mechanism: 'GABA-A + NMDA',             safe_range: '10–50 mg',  color: '#c4b5fd' },
  { key: 'beta_caryophyllene_mg_L', label: 'β-Cariofileno', mechanism: 'CB2 agonista',          safe_range: '5–15 mg',   color: '#86efac' },
  { key: 'cbd_mg_L',            label: 'CBD',             mechanism: 'CB1+CB2+5-HT1A',           safe_range: '10–25 mg',  color: '#4ade80' },
  { key: 'magnesium_mg_L',      label: 'Magnésio',        mechanism: 'NMDA antagonista',         safe_range: '50–100 mg', color: '#94a3b8' },
  { key: 'valeric_acid_mg_L',   label: 'Ác. Valerênico', mechanism: 'GABA-A potenciador',        safe_range: '2–10 mg',   color: '#a5b4fc' },
  { key: 'chrysin_mg_L',        label: 'Crisina',         mechanism: 'GABA-A modulador',         safe_range: '1–5 mg',    color: '#fde68a' },
  { key: 'theobromine_mg_L',    label: 'Teobromina',      mechanism: 'PDE inibidor + DA leve',   safe_range: '5–15 mg',   color: '#92400e' },
]

// ── Synergy matrix ────────────────────────────────────────────────────────────
const SYNERGIES = [
  { a: 'Kava + Linalool',      effect: 'GABA-A aditivo — relaxamento 1.4×',      level: 'strong'  },
  { a: 'L-Teanina + CBD',      effect: 'Ansiolítico + Anti-inflamatório neural',  level: 'strong'  },
  { a: 'Magnésio + L-Teanina', effect: 'NMDA duplo bloqueio — sono profundo',     level: 'strong'  },
  { a: 'β-Cariofileno + CBD',  effect: 'CB1/CB2 ativação endocanabinoide plena',  level: 'moderate'},
  { a: 'Curcumina + Piperina', effect: 'Biodisponibilidade +2000% (CYP3A4↓)',     level: 'moderate'},
  { a: 'Apigenina + Linalool', effect: 'Ansiolítico GABA dual, sem sedação forte',level: 'moderate'},
]

const synergyColor = { strong: '#22c55e', moderate: '#eab308', weak: '#94a3b8' }

// ── Components ────────────────────────────────────────────────────────────────
const SRSGauge = ({ srs, ethanolSrs }) => {
  const pct = srs / 100
  const eqPct = Math.round((srs / ethanolSrs) * 100)
  const color = srs >= 60 ? '#22c55e' : srs >= 35 ? '#eab308' : '#94a3b8'
  return (
    <div className="bg-surface-2/40 rounded-2xl p-4 border border-surface-line text-center">
      <div className="text-xs text-stone-500 uppercase tracking-wider mb-1">Social Relaxation Score</div>
      <div className="font-mono text-5xl font-black mb-1" style={{ color }}>{srs}</div>
      <div className="text-xs text-stone-500 mb-3">/ 100</div>
      {/* SRS bar */}
      <div className="relative h-3 bg-surface-2 rounded-full overflow-hidden mb-2">
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${srs}%`, background: `linear-gradient(90deg, ${color}66, ${color})` }} />
        {/* Ethanol baseline marker */}
        <div className="absolute top-0 bottom-0 w-0.5 bg-red-500/60"
          style={{ left: `${ethanolSrs}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-stone-500 mb-3">
        <span>0 — Nenhum</span>
        <span className="text-red-600/60">▲ Etanol 5%</span>
        <span>100 — Máximo</span>
      </div>
      <div className={`text-sm font-semibold ${eqPct >= 80 ? 'text-green-400' : eqPct >= 50 ? 'text-yellow-400' : 'text-stone-500'}`}>
        Equivalência funcional ao etanol: <span className="font-mono text-lg">{eqPct}%</span>
      </div>
      <div className="text-[10px] text-stone-500 mt-1">
        Etanol 5% → SRS {ethanolSrs} | Sua receita → SRS {srs}
      </div>
    </div>
  )
}

export default function ZeroEthanolPanel({ profile }) {
  const [showSynergies, setShowSynergies] = useState(false)

  const axes       = computeAxes(profile)
  const srs        = computeSRS(axes)
  const isLowEthanol = !profile || (profile.ethanol_g_L || 0) < 2.5 // ABV < ~0.5%
  const hasCbd     = (profile?.cbd_mg_L || 0) > 0
  const hasKava    = (profile?.kavalactones_mg_L || 0) > 0

  // Radar data — current vs ethanol baseline
  const radarData = [
    { axis: 'GABA-A',     receita: Math.round(axes.gaba * 100), etanol: Math.round(ETHANOL_BASELINE_AXES.gaba * 100) },
    { axis: 'NMDA↓',      receita: Math.round(axes.nmda * 100), etanol: Math.round(ETHANOL_BASELINE_AXES.nmda * 100) },
    { axis: 'Dopamina',   receita: Math.round(axes.dopa * 100), etanol: Math.round(ETHANOL_BASELINE_AXES.dopa * 100) },
    { axis: 'Serotonina', receita: Math.round(axes.sero * 100), etanol: Math.round(ETHANOL_BASELINE_AXES.sero * 100) },
  ]

  // Active compounds in this recipe
  const activeCompounds = KEY_COMPOUNDS.filter(c => (profile?.[c.key] || 0) > 0)

  // Build hepatic comparison
  const hepaticLoad   = Math.min(100, ((profile?.ethanol_g_L || 0) / 50) * 80 + ((profile?.acetaldehyde_mg_L || 0) / 8) * 20)
  const recoveryHours = Math.round((profile?.ethanol_g_L || 0) * 1.5 * ((profile?.ethanol_abv || 0) / 5 || 1))

  return (
    <div className="space-y-4">

      {/* ── SRS Gauge ── */}
      <SRSGauge srs={srs} ethanolSrs={ETHANOL_BASELINE_SRS} />

      {/* ── Radar comparison ── */}
      <div className="bg-surface-1 rounded-xl border border-surface-line p-3">
        <div className="text-xs text-stone-500 uppercase tracking-wider mb-1 text-center">
          Perfil Neuroquímico — Sua Receita vs Etanol 5%
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#23232a" />
            <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fill: '#8a857d' }} />
            <Radar name="Receita Atual" dataKey="receita" stroke="#22c55e" fill="#22c55e" fillOpacity={0.25} strokeWidth={2} />
            <Radar name="Etanol 5% ABV" dataKey="etanol"  stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} strokeWidth={1.5} strokeDasharray="5 3" />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <RechartsTooltip
              formatter={(v, name) => [`${v}%`, name]}
              contentStyle={{ background: '#1a1a1f', border: '1px solid #2a2a31', borderRadius: 8, fontSize: 11 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Axis breakdown ── */}
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(AXIS_INFO).map(([key, info]) => {
          const val   = Math.round(axes[key] * 100)
          const etVal = Math.round(ETHANOL_BASELINE_AXES[key] * 100)
          const delta = val - etVal
          return (
            <div key={key} className="bg-surface-1 rounded-xl p-3 border border-surface-line">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: info.color }} />
                <span className="text-xs font-semibold text-stone-200">{info.label}</span>
                <span className={`text-[10px] font-mono ml-auto ${delta >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {delta >= 0 ? '+' : ''}{delta}%
                </span>
              </div>
              <div className="h-1.5 bg-surface-2/40 rounded-full overflow-hidden mb-1">
                <div className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${val}%`, background: info.color }} />
              </div>
              <div className="text-[10px] text-stone-500 leading-tight">{info.desc}</div>
            </div>
          )
        })}
      </div>

      {/* ── Active compounds table ── */}
      <div className="bg-surface-1 rounded-xl border border-surface-line p-3">
        <div className="text-xs text-stone-500 uppercase tracking-wider mb-2">Compostos Ativos Detectados</div>
        {activeCompounds.length === 0 ? (
          <div className="text-xs text-stone-600 text-center py-4">
            Adicione ervas/adjuntos GABAérgicos na receita para ativar o modo Zero-Etanol
          </div>
        ) : (
          <div className="space-y-1.5">
            {activeCompounds.map(({ key, label, mechanism, safe_range, color }) => {
              const val = profile?.[key] || 0
              return (
                <div key={key} className="flex items-center gap-2 bg-surface-1 rounded-lg px-3 py-2">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                  <span className="text-xs text-stone-200/80 w-24 flex-shrink-0">{label}</span>
                  <span className="text-[10px] text-stone-500 flex-1">{mechanism}</span>
                  <span className="text-[10px] text-stone-500 flex-shrink-0 font-mono">
                    {val < 0.1 ? val.toFixed(4) : val.toFixed(2)} mg/L
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Synergies ── */}
      <div className="bg-surface-1 rounded-xl border border-surface-line overflow-hidden">
        <button
          onClick={() => setShowSynergies(!showSynergies)}
          className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-surface-2 transition-colors duration-200 cursor-pointer">
          <span className="flex items-center gap-2 text-xs font-medium text-stone-300">
            <Zap size={13} strokeWidth={1.75} className="text-accent" />
            Sinergias Moleculares
          </span>
          {showSynergies
            ? <ChevronDown size={13} className="text-stone-600" />
            : <ChevronRight size={13} className="text-stone-600" />}
        </button>
        {showSynergies && (
          <div className="px-3 pb-3 space-y-1.5">
            {SYNERGIES.map((syn, i) => (
              <div key={i} className="flex items-start gap-2 bg-surface-1 rounded-lg px-3 py-2">
                <span className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: synergyColor[syn.level] }} />
                <div>
                  <div className="text-xs font-semibold text-stone-200">{syn.a}</div>
                  <div className="text-[10px] text-stone-500">{syn.effect}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Hepatic load comparison ── */}
      <div className="bg-surface-1 rounded-xl border border-surface-line p-3">
        <div className="text-xs text-stone-500 uppercase tracking-wider mb-2">Comparativo Hepático</div>
        <div className="space-y-2 text-xs">
          <div>
            <div className="flex justify-between mb-0.5">
              <span className="text-stone-400">Carga hepática (receita atual)</span>
              <span className={`font-mono font-bold ${hepaticLoad < 20 ? 'text-green-400' : hepaticLoad < 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                {Math.round(hepaticLoad)}%
              </span>
            </div>
            <div className="h-2 bg-surface-2/40 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${hepaticLoad}%`, background: hepaticLoad < 20 ? '#22c55e' : hepaticLoad < 50 ? '#eab308' : '#ef4444' }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-0.5">
              <span className="text-stone-400">Carga hepática (etanol 5% ref.)</span>
              <span className="font-mono font-bold text-red-400">62%</span>
            </div>
            <div className="h-2 bg-surface-2/40 rounded-full overflow-hidden">
              <div className="h-full bg-red-500/50 rounded-full" style={{ width: '62%' }} />
            </div>
          </div>
          <div className="flex justify-between pt-1 border-t border-surface-line">
            <span className="text-stone-500">Tempo de recuperação fisiológica</span>
            <span className="font-mono text-stone-200 font-bold">
              {recoveryHours > 0 ? `~${recoveryHours}h` : '< 1h'}
            </span>
          </div>
        </div>
      </div>

      {/* ── Mandatory disclaimer ── */}
      <div className="bg-yellow-950/25 border border-yellow-800/40 rounded-xl p-3">
        <div className="text-[11px] leading-relaxed text-yellow-200/70">
          <div className="flex items-center gap-1.5 font-semibold text-yellow-400 mb-1.5">
            <AlertTriangle size={13} strokeWidth={1.75} />
            Aviso de Saúde — Leitura Obrigatória
          </div>
          Esta simulação modela compostos que produzem efeitos fisiológicos reais. Interações medicamentosas são possíveis.
          <ul className="list-disc list-inside mt-1 space-y-0.5 text-yellow-300/60">
            {hasKava && <li>Kavalactonas interagem com benzodiazepínicos e álcool — NUNCA combinar</li>}
            {hasCbd  && <li>CBD pode interagir com anticoagulantes (varfarina) e estatinas via CYP3A4</li>}
            <li>Ginkgo biloba: efeito anticoagulante — cuidado com AAS e varfarina</li>
            <li>Todos os compostos GABAérgicos potencializam efeito de álcool se combinados</li>
          </ul>
          <div className="mt-1 text-yellow-400/50 font-medium">
            Consulte um profissional de saúde antes de consumir, especialmente se fizer uso de medicamentos.
          </div>
          {hasCbd && (
            <div className="mt-1 text-yellow-300/50">
              ⚠️ CBD: verifique a legislação local antes de produzir ou consumir.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
