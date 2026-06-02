import React, { useState } from 'react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'
import { Wheat, Leaf, FlaskConical, Pill, ChevronDown, ChevronRight, AlertTriangle, OctagonAlert } from 'lucide-react'

// Value color per stat (border stays neutral — fixes the old dynamic-class purge bug)
const STAT_COLORS = {
  red:    { text: 'text-red-400',     sub: 'text-red-800' },
  green:  { text: 'text-emerald-400', sub: 'text-emerald-800' },
  amber:  { text: 'text-amber-400',   sub: 'text-amber-800' },
  orange: { text: 'text-orange-400',  sub: 'text-orange-800' },
  lime:   { text: 'text-lime-400',    sub: 'text-lime-800' },
  slate:  { text: 'text-stone-300',   sub: 'text-stone-600' },
}

const fmtNum = (value) =>
  value === undefined || value === null ? '—'
  : typeof value !== 'number' ? value
  : value < 0.0001 ? value.toExponential(2)
  : value < 0.1 ? value.toFixed(4)
  : value < 10 ? value.toFixed(2)
  : value.toFixed(1)

const Stat = ({ label, value, unit, color = 'amber', detail }) => {
  const c = STAT_COLORS[color] || STAT_COLORS.amber
  return (
    <div className="bg-surface-1 border border-surface-line rounded-xl p-3">
      <div className={`${c.text} font-mono text-xl font-semibold tnum`}>
        {fmtNum(value)}
        <span className={`text-xs ${c.sub} ml-1 font-normal`}>{unit}</span>
      </div>
      <div className="text-xs text-stone-500 mt-0.5">{label}</div>
      {detail && <div className="text-[11px] text-stone-600 mt-1 leading-tight">{detail}</div>}
    </div>
  )
}

// Single bioactive row with threshold indicator
const BioRow = ({ label, val, unit, ok, warn }) => {
  const missing = val === undefined || val === null || val === 0
  const statusColor = missing ? 'text-stone-600' : warn ? 'text-red-400' : ok ? 'text-emerald-400' : 'text-amber-400'
  const bg = missing ? '' : warn ? 'bg-red-950/20' : ok ? 'bg-emerald-950/15' : 'bg-surface-3/40'
  return (
    <div className={`flex justify-between items-center p-2 rounded-lg ${bg}`}>
      <span className="text-stone-400 text-xs">{label}</span>
      <span className={`font-mono font-semibold tnum text-xs ${statusColor}`}>
        {missing ? <span className="text-stone-600">—</span> : (
          <>
            {val < 0.001 ? val.toExponential(2) : val < 0.1 ? val.toFixed(4) : val.toFixed(3)}
            <span className="text-xs text-stone-600 ml-1">{unit}</span>
          </>
        )}
      </span>
    </div>
  )
}

const BIOACTIVE_SECTIONS = [
  {
    label: 'Lúpulo & Malte', Icon: Wheat,
    rows: [
      { label: 'Iso-α-ácidos',    key: 'iso_alpha_acids_mg_L',  unit: 'mg/L', ok: v => v > 10 },
      { label: 'Xanthumol',       key: 'xanthohumol_mg_L',       unit: 'mg/L', ok: v => v > 0.05 },
      { label: 'Catequina',       key: 'catechin_mg_L',          unit: 'mg/L', ok: v => v > 5 },
      { label: 'Ácido Ferúlico',  key: 'ferulic_acid_mg_L',      unit: 'mg/L', ok: v => v > 0.5 },
      { label: 'Melanoidinas',    key: 'melanoidins_mg_L',        unit: 'mg/L', ok: v => v > 5 },
      { label: 'Beta-Glucanas',   key: 'beta_glucan_mg_L',        unit: 'mg/L', ok: v => v > 100 },
    ]
  },
  {
    label: 'Ervas & Adjuntos', Icon: Leaf,
    rows: [
      { label: 'Linalool',        key: 'linalool_mg_L',           unit: 'mg/L', ok: v => v > 0.2 },
      { label: 'Apigenina',       key: 'apigenin_mg_L',           unit: 'mg/L', ok: v => v > 0.5 },
      { label: 'Hesperidina',     key: 'hesperidin_mg_L',         unit: 'mg/L', ok: v => v > 1 },
      { label: '6-Gingerol',      key: 'gingerol_mg_L',           unit: 'mg/L', ok: v => v > 0.5 },
      { label: 'Ác. Rosmarínico', key: 'rosmarinic_acid_mg_L',    unit: 'mg/L', ok: v => v > 0.3 },
      { label: 'β-Cariofileno',   key: 'beta_caryophyllene_mg_L', unit: 'mg/L', ok: v => v > 0.1 },
      { label: 'Antocianinas',    key: 'anthocyanins_mg_L',       unit: 'mg/L', ok: v => v > 2 },
      { label: 'Vitamina C',      key: 'vitamin_c_mg_L',          unit: 'mg/L', ok: v => v > 5 },
      { label: 'Mirceno',         key: 'myrcene_mg_L',            unit: 'mg/L', ok: v => v > 0.1 },
    ]
  },
  {
    label: 'Risco & Toxicidade', Icon: FlaskConical,
    rows: [
      { label: 'Thujone',          key: 'thujone_mg_L',          unit: 'mg/L', ok: v => v < 0.5, warn: v => v > 0.5 },
      { label: 'Acetaldeído',      key: 'acetaldehyde_mg_L',     unit: 'mg/L', ok: v => v < 5,   warn: v => v > 5 },
      { label: 'Diacetil',         key: 'diacetyl_mg_L',         unit: 'mg/L', ok: v => v < 0.15, warn: v => v > 0.15 },
      { label: 'Álc. Isoamílico',  key: 'isoamyl_alcohol_mg_L',  unit: 'mg/L', ok: v => v < 200, warn: v => v > 200 },
    ]
  },
  {
    label: 'Vitaminas & Minerais', Icon: Pill,
    rows: [
      { label: 'Vitamina B6',  key: 'vitamin_b6_mg_L', unit: 'mg/L', ok: v => v > 0.2 },
      { label: 'Folato',       key: 'folate_mg_L',      unit: 'mg/L', ok: v => v > 0.02 },
      { label: 'Silício',      key: 'silicon_mg_L',     unit: 'mg/L', ok: v => v > 5 },
    ]
  },
]

const SectionLabel = ({ children }) => (
  <h4 className="text-[11px] text-stone-500 uppercase tracking-[0.14em] mb-2">{children}</h4>
)

export default function FinalProfile({ profile, mashEfficiency }) {
  const [expandedSection, setExpandedSection] = useState(null)

  if (!profile) return null

  const radarData = [
    { subject: 'Antioxidantes', A: Math.min(100,
        ((profile.catechin_mg_L || 0) / 50 + (profile.ferulic_acid_mg_L || 0) / 5
         + (profile.xanthohumol_mg_L || 0) / 0.5 + (profile.melanoidins_mg_L || 0) / 100
         + (profile.vitamin_c_mg_L || 0) / 20 + (profile.anthocyanins_mg_L || 0) / 20) * 15) },
    { subject: 'Ansiolítico', A: Math.min(100,
        ((profile.linalool_mg_L || 0) / 0.5 + (profile.apigenin_mg_L || 0) / 1.0
         + (profile.myrcene_mg_L || 0) / 0.3) * 33) },
    { subject: 'Cardio', A: Math.min(100,
        ((profile.iso_alpha_acids_mg_L || 0) / 60 + (profile.catechin_mg_L || 0) / 50
         + (profile.hesperidin_mg_L || 0) / 5 + (profile.anthocyanins_mg_L || 0) / 20) * 25) },
    { subject: 'Ossos', A: Math.min(100,
        ((profile.silicon_mg_L || 0) / 30 + (profile.vitamin_c_mg_L || 0) / 20) * 50) },
    { subject: 'GI / Microbiota', A: Math.min(100,
        ((profile.beta_glucan_mg_L || 0) / 300 + (profile.melanoidins_mg_L || 0) / 80) * 50) },
    { subject: 'Baixo Risco', A: Math.max(0, 100
        - Math.min(50, (profile.ethanol_g_L || 0) / 50 * 50)
        - Math.min(30, (profile.acetaldehyde_mg_L || 0) / 5 * 30)
        - Math.min(20, (profile.thujone_mg_L || 0) / 0.5 * 20)) },
  ]

  // Warnings: { high, text }
  const warnings = []
  if ((profile.thujone_mg_L || 0) > 0.5)                warnings.push({ high: true,  text: 'Thujone acima do limite UE (0.5 mg/L) — presença de artemísia/losna' })
  if ((profile.acetaldehyde_mg_L || 0) > 5)             warnings.push({ high: false, text: 'Acetaldeído elevado — fermentação incompleta ou temperatura alta' })
  if ((profile.diacetyl_mg_L || 0) > 0.15)              warnings.push({ high: false, text: 'Diacetil acima do threshold sensorial (0.15 mg/L)' })
  if ((profile.ethanol_abv || 0) > 8)                   warnings.push({ high: false, text: 'ABV alto — maior carga hepática e maior produção de acetaldeído' })
  if ((profile['8_prenylnaringenin_mg_L'] || 0) > 0.05) warnings.push({ high: false, text: '8-PN elevado — atividade estrogênica potencial em indivíduos sensíveis' })
  if ((profile.isoamyl_alcohol_mg_L || 0) > 200)        warnings.push({ high: false, text: 'Álcool isoamílico elevado — fermentação quente ou excesso de leucina' })

  return (
    <div className="space-y-5">
      {/* Key metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Stat label="ABV" value={profile.ethanol_abv} unit="%" color="red"
          detail={profile.ethanol_abv > 7 ? 'Forte' : profile.ethanol_abv > 4 ? 'Moderada' : 'Leve'} />
        <Stat label="IBU" value={profile.ibu} unit="IBU" color="green"
          detail={profile.ibu > 50 ? 'Very Bitter' : profile.ibu > 25 ? 'Amargo' : 'Suave'} />
        <Stat label="Atenuação" value={profile.apparent_attenuation_pct} unit="%" color="amber"
          detail="Açúcares fermentados" />
        <Stat label="Acetaldeído" value={profile.acetaldehyde_mg_L} unit="mg/L" color="orange"
          detail="Tóxico intermediário hepático" />
        <Stat label="Iso-α-ácidos" value={profile.iso_alpha_acids_mg_L} unit="mg/L" color="lime"
          detail="PPAR-α/γ agonistas" />
        <Stat label="Silício" value={profile.silicon_mg_L} unit="mg/L" color="slate"
          detail="Si(OH)₄ — densidade óssea" />
      </div>

      {/* Radar */}
      <div>
        <SectionLabel>Perfil de Saúde</SectionLabel>
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#23232a" />
            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#8a857d' }} />
            <Radar name="Cerveja" dataKey="A" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.16} strokeWidth={2} />
            <Tooltip formatter={(v) => [`${v.toFixed(0)}%`, 'Score']} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Bioactive concentrations — accordion sections */}
      <div>
        <SectionLabel>Concentrações Moleculares</SectionLabel>
        <div className="space-y-2">
          {BIOACTIVE_SECTIONS.map((section, si) => {
            const isOpen = expandedSection === si
            const { Icon } = section
            const hasData = section.rows.some(r => profile[r.key] !== undefined && profile[r.key] !== null && profile[r.key] !== 0)
            return (
              <div key={si} className="border border-surface-line rounded-xl overflow-hidden bg-surface-1">
                <button
                  onClick={() => setExpandedSection(isOpen ? null : si)}
                  className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-surface-2 transition-colors duration-200 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-xs font-medium text-stone-300">
                    <Icon size={13} strokeWidth={1.75} className="text-stone-500" />
                    {section.label}
                  </span>
                  <div className="flex items-center gap-2">
                    {!hasData && <span className="text-[10px] text-stone-600">sem dados</span>}
                    {isOpen
                      ? <ChevronDown size={13} className="text-stone-600" />
                      : <ChevronRight size={13} className="text-stone-600" />}
                  </div>
                </button>
                {isOpen && (
                  <div className="grid grid-cols-2 gap-1 p-2 border-t border-surface-line/60">
                    {section.rows.map(({ label, key, unit, ok, warn }) => {
                      const v = profile[key]
                      return (
                        <BioRow
                          key={key}
                          label={label}
                          val={v}
                          unit={unit}
                          ok={v !== undefined && v !== null && ok ? ok(v) : false}
                          warn={v !== undefined && v !== null && warn ? warn(v) : false}
                        />
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Mash efficiency */}
      {mashEfficiency !== undefined && (
        <div className="flex justify-between items-center bg-surface-1 border border-surface-line rounded-lg px-3 py-2 text-xs">
          <span className="text-stone-500">Eficiência de mosturação</span>
          <span className="text-amber-400 font-mono font-semibold tnum">{mashEfficiency}%</span>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-1.5">
          <SectionLabel>Alertas</SectionLabel>
          {warnings.map((w, i) => {
            const Icon = w.high ? OctagonAlert : AlertTriangle
            return (
              <div key={i} className={`flex items-start gap-2 text-xs rounded-lg px-3 py-2 border ${w.high
                ? 'text-red-300/90 bg-red-950/20 border-red-900/40'
                : 'text-yellow-300/90 bg-yellow-950/15 border-yellow-900/30'}`}>
                <Icon size={13} strokeWidth={1.75} className={`flex-shrink-0 mt-px ${w.high ? 'text-red-500' : 'text-yellow-500'}`} />
                <span>{w.text}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
