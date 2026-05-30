import React, { useState } from 'react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'

const Stat = ({ label, value, unit, color = 'amber', detail }) => (
  <div className={`bg-black/20 border border-${color}-900/30 rounded-xl p-3`}>
    <div className={`text-${color}-400 font-mono text-xl font-bold`}>
      {value !== undefined && value !== null ? (
        typeof value === 'number'
          ? value < 0.0001 ? value.toExponential(2)
          : value < 0.1 ? value.toFixed(4)
          : value < 10 ? value.toFixed(2)
          : value.toFixed(1)
          : value
      ) : '—'}
      <span className={`text-xs text-${color}-600 ml-1 font-normal`}>{unit}</span>
    </div>
    <div className="text-xs text-amber-500/60 mt-0.5">{label}</div>
    {detail && <div className="text-xs text-amber-700 mt-1 leading-tight">{detail}</div>}
  </div>
)

const ClassBadge = ({ cls }) => {
  const colorMap = {
    antioxidante:        'text-green-300 bg-green-900/30',
    hepatotóxico:        'text-red-300 bg-red-900/30',
    'anti-inflamatório': 'text-cyan-300 bg-cyan-900/30',
    psicoativo:          'text-purple-300 bg-purple-900/30',
    nutricional:         'text-yellow-300 bg-yellow-900/30',
    cardioprotetor:      'text-pink-300 bg-pink-900/30',
    osteoprotetor:       'text-orange-300 bg-orange-900/30',
    fitoestrogênio:      'text-fuchsia-300 bg-fuchsia-900/30',
    neurotóxico:         'text-violet-300 bg-violet-900/30',
    ansiolítico:         'text-indigo-300 bg-indigo-900/30',
    neuroprotetor:       'text-blue-300 bg-blue-900/30',
    vasodilatador:       'text-rose-300 bg-rose-900/30',
    prebiótico:          'text-teal-300 bg-teal-900/30',
  }
  const baseClass = Object.keys(colorMap).find(k => cls.includes(k)) || ''
  const style = colorMap[baseClass] || 'text-amber-300 bg-amber-900/30'
  return (
    <span className={`inline-block ${style} text-xs px-2 py-0.5 rounded font-mono mr-1 mb-1`}>{cls}</span>
  )
}

// Single bioactive row with threshold indicator
const BioRow = ({ label, val, unit, ok, warn }) => {
  const missing = val === undefined || val === null || val === 0
  const statusColor = missing ? 'text-amber-800' : warn ? 'text-red-400' : ok ? 'text-green-400' : 'text-amber-400'
  const bg = missing ? '' : warn ? 'bg-red-900/15' : ok ? 'bg-green-900/10' : 'bg-amber-900/10'
  return (
    <div className={`flex justify-between items-center p-2 rounded-lg ${bg}`}>
      <span className="text-amber-400/70 text-xs">{label}</span>
      <span className={`font-mono font-semibold text-xs ${statusColor}`}>
        {missing ? <span className="text-amber-900">—</span> : (
          <>
            {val < 0.001 ? val.toExponential(2) : val < 0.1 ? val.toFixed(4) : val.toFixed(3)}
            <span className="text-xs text-amber-700 ml-1">{unit}</span>
          </>
        )}
      </span>
    </div>
  )
}

const BIOACTIVE_SECTIONS = [
  {
    label: '🌿 Lúpulo & Malte',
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
    label: '🌼 Ervas & Adjuntos',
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
    label: '🧪 Risco & Toxicidade',
    rows: [
      { label: 'Thujone',          key: 'thujone_mg_L',          unit: 'mg/L', ok: v => v < 0.5, warn: v => v > 0.5 },
      { label: 'Acetaldeído',      key: 'acetaldehyde_mg_L',     unit: 'mg/L', ok: v => v < 5,   warn: v => v > 5 },
      { label: 'Diacetil',         key: 'diacetyl_mg_L',         unit: 'mg/L', ok: v => v < 0.15, warn: v => v > 0.15 },
      { label: 'Álc. Isoamílico',  key: 'isoamyl_alcohol_mg_L',  unit: 'mg/L', ok: v => v < 200, warn: v => v > 200 },
    ]
  },
  {
    label: '🍊 Vitaminas & Minerais',
    rows: [
      { label: 'Vitamina B6',  key: 'vitamin_b6_mg_L', unit: 'mg/L', ok: v => v > 0.2 },
      { label: 'Folato',       key: 'folate_mg_L',      unit: 'mg/L', ok: v => v > 0.02 },
      { label: 'Silício',      key: 'silicon_mg_L',     unit: 'mg/L', ok: v => v > 5 },
    ]
  },
]

export default function FinalProfile({ profile, mashEfficiency }) {
  const [expandedSection, setExpandedSection] = useState(null)

  if (!profile) return null

  // Enhanced radar data using new molecules
  const radarData = [
    {
      subject: 'Antioxidantes',
      A: Math.min(100,
        ((profile.catechin_mg_L || 0) / 50
         + (profile.ferulic_acid_mg_L || 0) / 5
         + (profile.xanthohumol_mg_L || 0) / 0.5
         + (profile.melanoidins_mg_L || 0) / 100
         + (profile.vitamin_c_mg_L || 0) / 20
         + (profile.anthocyanins_mg_L || 0) / 20) * 15
      )
    },
    {
      subject: 'Ansiolítico',
      A: Math.min(100,
        ((profile.linalool_mg_L || 0) / 0.5
         + (profile.apigenin_mg_L || 0) / 1.0
         + (profile.myrcene_mg_L || 0) / 0.3) * 33
      )
    },
    {
      subject: 'Cardio',
      A: Math.min(100,
        ((profile.iso_alpha_acids_mg_L || 0) / 60
         + (profile.catechin_mg_L || 0) / 50
         + (profile.hesperidin_mg_L || 0) / 5
         + (profile.anthocyanins_mg_L || 0) / 20) * 25
      )
    },
    {
      subject: 'Ossos',
      A: Math.min(100,
        ((profile.silicon_mg_L || 0) / 30
         + (profile.vitamin_c_mg_L || 0) / 20) * 50
      )
    },
    {
      subject: 'GI / Microbiota',
      A: Math.min(100,
        ((profile.beta_glucan_mg_L || 0) / 300
         + (profile.melanoidins_mg_L || 0) / 80) * 50
      )
    },
    {
      subject: 'Baixo Risco',
      A: Math.max(0, 100
        - Math.min(50, (profile.ethanol_g_L || 0) / 50 * 50)
        - Math.min(30, (profile.acetaldehyde_mg_L || 0) / 5 * 30)
        - Math.min(20, (profile.thujone_mg_L || 0) / 0.5 * 20)
      )
    },
  ]

  // Warnings
  const warnings = []
  if ((profile.thujone_mg_L || 0) > 0.5)              warnings.push('⛔ Thujone acima do limite UE (0.5 mg/L) — presença de artemísia/losna')
  if ((profile.acetaldehyde_mg_L || 0) > 5)           warnings.push('⚠️ Acetaldeído elevado — fermentação incompleta ou temperatura alta')
  if ((profile.diacetyl_mg_L || 0) > 0.15)            warnings.push('⚠️ Diacetil acima do threshold sensorial (0.15 mg/L)')
  if ((profile.ethanol_abv || 0) > 8)                 warnings.push('⚠️ ABV alto — maior carga hepática e maior produção de acetaldeído')
  if ((profile['8_prenylnaringenin_mg_L'] || 0) > 0.05) warnings.push('⚠️ 8-PN elevado — atividade estrogênica potencial em indivíduos sensíveis')
  if ((profile.isoamyl_alcohol_mg_L || 0) > 200)      warnings.push('⚠️ Álcool isoamílico elevado — fermentação quente ou excesso de leucina')

  return (
    <div className="space-y-4">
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
        <h4 className="text-xs text-amber-500/60 uppercase tracking-wider mb-2">Perfil de Saúde</h4>
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#3d2b12" />
            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#d6b896' }} />
            <Radar name="Cerveja" dataKey="A" stroke="#d97706" fill="#d97706" fillOpacity={0.2} strokeWidth={2} />
            <Tooltip formatter={(v) => [`${v.toFixed(0)}%`, 'Score']} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Bioactive concentrations — accordion sections */}
      <div>
        <h4 className="text-xs text-amber-500/60 uppercase tracking-wider mb-2">Concentrações Moleculares</h4>
        <div className="space-y-2">
          {BIOACTIVE_SECTIONS.map((section, si) => {
            const isOpen = expandedSection === si
            // check if any row has data
            const hasData = section.rows.some(r => profile[r.key] !== undefined && profile[r.key] !== null && profile[r.key] !== 0)
            return (
              <div key={si} className="border border-amber-900/30 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedSection(isOpen ? null : si)}
                  className="w-full flex items-center justify-between px-3 py-2 bg-black/20 hover:bg-amber-900/10 transition-colors text-left"
                >
                  <span className="text-xs font-medium text-amber-400/80">{section.label}</span>
                  <div className="flex items-center gap-2">
                    {!hasData && <span className="text-xs text-amber-900">sem dados</span>}
                    <span className="text-amber-700">{isOpen ? '▲' : '▼'}</span>
                  </div>
                </button>
                {isOpen && (
                  <div className="grid grid-cols-2 gap-1 p-2 bg-black/10">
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
        <div className="flex justify-between items-center bg-amber-900/10 rounded-lg px-3 py-2 text-xs">
          <span className="text-amber-500/60">Eficiência de mosturação</span>
          <span className="text-amber-400 font-mono font-semibold">{mashEfficiency}%</span>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-1">
          <h4 className="text-xs text-amber-500/60 uppercase tracking-wider mb-1">Alertas</h4>
          {warnings.map((w, i) => {
            const isHigh = w.startsWith('⛔')
            return (
              <div key={i} className={`text-xs rounded-lg px-3 py-2 border ${isHigh
                ? 'text-red-400 bg-red-900/15 border-red-900/40'
                : 'text-yellow-400 bg-yellow-900/10 border-yellow-900/30'}`}>
                {w}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
