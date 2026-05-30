import React from 'react'

const EFFECTS = [
  {
    key: 'neuroprotection',
    label: 'Neuroproteção',
    icon: '🧠',
    description: 'NGF, BDNF, neuroplasticidade',
    color: 'violet',
    trackFrom: '#4c1d95',
    trackTo: '#8b5cf6',
  },
  {
    key: 'focus',
    label: 'Foco / Clareza Mental',
    icon: '⚡',
    description: 'Acetilcolina, dopamina pré-frontal',
    color: 'yellow',
    trackFrom: '#78350f',
    trackTo: '#f59e0b',
  },
  {
    key: 'relaxation',
    label: 'Relaxamento',
    icon: '🌊',
    description: 'GABA-A, cortisol↓, ansiedade↓',
    color: 'blue',
    trackFrom: '#1e3a5f',
    trackTo: '#3b82f6',
  },
  {
    key: 'gabaergic',
    label: 'Sociabilidade / GABAérgico',
    icon: '🫂',
    description: 'Potenciação GABA-A, inibição NMDA',
    color: 'indigo',
    trackFrom: '#312e81',
    trackTo: '#6366f1',
  },
  {
    key: 'anti_inflammatory',
    label: 'Anti-inflamatório',
    icon: '🛡️',
    description: 'NF-κB↓, COX-2↓, IL-6↓',
    color: 'rose',
    trackFrom: '#881337',
    trackTo: '#f43f5e',
  },
  {
    key: 'cardiovascular',
    label: 'Cardiovascular',
    icon: '❤️',
    description: 'NO↑, pressão arterial↓, endotélio',
    color: 'red',
    trackFrom: '#7f1d1d',
    trackTo: '#ef4444',
  },
  {
    key: 'adaptogenic',
    label: 'Adaptogênico / Anti-Cortisol',
    icon: '⚗️',
    description: 'Eixo HPA, cortisol↓, resiliência',
    color: 'emerald',
    trackFrom: '#064e3b',
    trackTo: '#10b981',
  },
]

const COLOR_CLASSES = {
  violet:  { label: 'text-violet-300', bar: 'bg-violet-500', ring: 'ring-violet-500/40', num: 'text-violet-400' },
  yellow:  { label: 'text-yellow-300', bar: 'bg-yellow-500', ring: 'ring-yellow-500/40', num: 'text-yellow-400' },
  blue:    { label: 'text-blue-300',   bar: 'bg-blue-500',   ring: 'ring-blue-500/40',   num: 'text-blue-400'   },
  indigo:  { label: 'text-indigo-300', bar: 'bg-indigo-500', ring: 'ring-indigo-500/40', num: 'text-indigo-400' },
  rose:    { label: 'text-rose-300',   bar: 'bg-rose-500',   ring: 'ring-rose-500/40',   num: 'text-rose-400'   },
  red:     { label: 'text-red-300',    bar: 'bg-red-500',    ring: 'ring-red-500/40',     num: 'text-red-400'    },
  emerald: { label: 'text-emerald-300',bar: 'bg-emerald-500',ring: 'ring-emerald-500/40',num: 'text-emerald-400'},
}

export default function EffectSliderPanel({ targets, onChange }) {
  const activeCount = Object.values(targets).filter(v => v > 0).length

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] text-amber-700 leading-relaxed">
          Defina a intensidade desejada para cada eixo fisiológico.
          Deixe em zero os eixos que não importam.
        </p>
        {activeCount > 0 && (
          <span className="text-[10px] bg-amber-900/30 border border-amber-900/40 text-amber-500 rounded px-2 py-0.5 flex-shrink-0 ml-2">
            {activeCount} ativo{activeCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {EFFECTS.map(({ key, label, icon, description, color }) => {
        const cls = COLOR_CLASSES[color]
        const val = targets[key] ?? 0
        const pct = Math.round(val * 100)

        return (
          <div key={key}
            className={`rounded-lg border px-3 py-2.5 transition-all ${
              val > 0
                ? `border-${color}-900/50 bg-${color}-950/15 ring-1 ${cls.ring}`
                : 'border-amber-900/20 bg-black/10'
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-base leading-none flex-shrink-0">{icon}</span>
              <div className="flex-1 min-w-0">
                <div className={`text-xs font-semibold ${val > 0 ? cls.label : 'text-amber-500/60'}`}>
                  {label}
                </div>
                <div className="text-[10px] text-amber-900/50 truncate">{description}</div>
              </div>
              <div className={`font-mono text-sm font-bold w-10 text-right flex-shrink-0 ${
                val > 0 ? cls.num : 'text-amber-900/40'
              }`}>
                {pct}%
              </div>
            </div>

            {/* Track + Slider */}
            <div className="relative">
              {/* Filled track */}
              {val > 0 && (
                <div
                  className={`absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full ${cls.bar} opacity-60 pointer-events-none`}
                  style={{ width: `${pct}%` }}
                />
              )}
              <input
                type="range"
                min={0} max={100} step={5}
                value={pct}
                onChange={e => onChange(key, parseFloat(e.target.value) / 100)}
                className="w-full h-1 appearance-none bg-amber-900/20 rounded-full cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-3.5
                  [&::-webkit-slider-thumb]:h-3.5
                  [&::-webkit-slider-thumb]:rounded-full
                  [&::-webkit-slider-thumb]:bg-amber-300
                  [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-webkit-slider-thumb]:shadow-sm
                  relative z-10"
              />
            </div>
          </div>
        )
      })}

      {/* Quick presets */}
      <div className="pt-3 border-t border-amber-900/20">
        <div className="text-[10px] text-amber-800 mb-1.5 uppercase tracking-wider">Presets rápidos</div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: '🧘 Relaxar',   vals: { relaxation: 0.8, gabaergic: 0.6, adaptogenic: 0.5 } },
            { label: '🎯 Foco',      vals: { focus: 0.9, neuroprotection: 0.6, adaptogenic: 0.4 } },
            { label: '💪 Performance', vals: { cardiovascular: 0.9, anti_inflammatory: 0.7, adaptogenic: 0.6 } },
            { label: '🧠 Neuro',     vals: { neuroprotection: 0.9, focus: 0.7, adaptogenic: 0.5 } },
            { label: '🔄 Reset',     vals: {} },
          ].map(({ label, vals }) => (
            <button
              key={label}
              onClick={() => {
                // Zero all first, then apply preset
                const zeroed = Object.fromEntries(EFFECTS.map(e => [e.key, 0]))
                const merged = { ...zeroed, ...vals }
                Object.entries(merged).forEach(([k, v]) => onChange(k, v))
              }}
              className="text-[10px] px-2 py-1 rounded border border-amber-900/30 text-amber-700 hover:border-amber-600/50 hover:text-amber-500 transition-all"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export { EFFECTS }
