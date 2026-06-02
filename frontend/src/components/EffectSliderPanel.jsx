import React from 'react'
import { Brain, Zap, Waves, Users, Shield, Heart, FlaskConical } from 'lucide-react'

const EFFECTS = [
  { key: 'neuroprotection',   label: 'Neuroproteção',              Icon: Brain,        description: 'NGF, BDNF, neuroplasticidade',       hex: '#a78bfa' },
  { key: 'focus',             label: 'Foco / Clareza Mental',      Icon: Zap,          description: 'Acetilcolina, dopamina pré-frontal', hex: '#fbbf24' },
  { key: 'relaxation',        label: 'Relaxamento',                Icon: Waves,        description: 'GABA-A, cortisol↓, ansiedade↓',      hex: '#60a5fa' },
  { key: 'gabaergic',         label: 'Sociabilidade / GABAérgico', Icon: Users,        description: 'Potenciação GABA-A, inibição NMDA',  hex: '#818cf8' },
  { key: 'anti_inflammatory', label: 'Anti-inflamatório',          Icon: Shield,       description: 'NF-κB↓, COX-2↓, IL-6↓',              hex: '#fb7185' },
  { key: 'cardiovascular',    label: 'Cardiovascular',             Icon: Heart,        description: 'NO↑, pressão arterial↓, endotélio',  hex: '#f87171' },
  { key: 'adaptogenic',       label: 'Adaptogênico / Anti-Cortisol', Icon: FlaskConical, description: 'Eixo HPA, cortisol↓, resiliência',   hex: '#34d399' },
]

const PRESETS = [
  { label: 'Relaxar',     vals: { relaxation: 0.8, gabaergic: 0.6, adaptogenic: 0.5 } },
  { label: 'Foco',        vals: { focus: 0.9, neuroprotection: 0.6, adaptogenic: 0.4 } },
  { label: 'Performance', vals: { cardiovascular: 0.9, anti_inflammatory: 0.7, adaptogenic: 0.6 } },
  { label: 'Neuro',       vals: { neuroprotection: 0.9, focus: 0.7, adaptogenic: 0.5 } },
  { label: 'Limpar',      vals: {} },
]

export default function EffectSliderPanel({ targets, onChange }) {
  const activeCount = Object.values(targets).filter(v => v > 0).length

  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-2 mb-3">
        <p className="text-[11px] text-stone-500 leading-relaxed">
          Defina a intensidade desejada para cada eixo fisiológico.
          Deixe em zero os eixos que não importam.
        </p>
        {activeCount > 0 && (
          <span className="text-[10px] font-mono bg-surface-3 border border-surface-line text-stone-300 rounded px-1.5 py-0.5 flex-shrink-0">
            {activeCount} ativo{activeCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {EFFECTS.map(({ key, label, Icon, description, hex }) => {
        const val = targets[key] ?? 0
        const pct = Math.round(val * 100)
        const active = val > 0

        return (
          <div key={key}
            className="rounded-lg border px-3 py-2.5 transition-colors duration-200 bg-surface-2/40"
            style={{
              borderColor: active ? `${hex}55` : 'var(--line)',
              backgroundColor: active ? `${hex}0f` : undefined,
            }}
          >
            <div className="flex items-center gap-2.5 mb-2">
              <Icon size={15} strokeWidth={1.75} className="flex-shrink-0"
                style={{ color: active ? hex : '#6b6862' }} />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium leading-tight"
                  style={{ color: active ? '#e7e5e4' : '#8a857d' }}>
                  {label}
                </div>
                <div className="text-[10px] text-stone-600 truncate">{description}</div>
              </div>
              <div className="font-mono text-sm font-semibold tnum w-10 text-right flex-shrink-0"
                style={{ color: active ? hex : '#57534e' }}>
                {pct}%
              </div>
            </div>

            {/* Track + Slider */}
            <div className="relative h-3 flex items-center">
              <div className="absolute inset-x-0 h-1 rounded-full bg-surface-3" />
              {active && (
                <div className="absolute left-0 h-1 rounded-full pointer-events-none"
                  style={{ width: `${pct}%`, backgroundColor: hex, opacity: 0.7 }} />
              )}
              <input
                type="range"
                min={0} max={100} step={5}
                value={pct}
                onChange={e => onChange(key, parseFloat(e.target.value) / 100)}
                aria-label={label}
                className="w-full appearance-none bg-transparent cursor-pointer relative z-10
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5
                  [&::-webkit-slider-thumb]:rounded-full
                  [&::-webkit-slider-thumb]:bg-stone-200
                  [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-surface-2
                  [&::-webkit-slider-thumb]:cursor-pointer"
              />
            </div>
          </div>
        )
      })}

      {/* Quick presets */}
      <div className="pt-3 mt-1 border-t border-surface-line">
        <div className="text-[10px] text-stone-600 mb-2 uppercase tracking-[0.14em]">Presets rápidos</div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map(({ label, vals }) => (
            <button
              key={label}
              onClick={() => {
                const zeroed = Object.fromEntries(EFFECTS.map(e => [e.key, 0]))
                const merged = { ...zeroed, ...vals }
                Object.entries(merged).forEach(([k, v]) => onChange(k, v))
              }}
              className="text-[11px] px-2.5 py-1 rounded-md border border-surface-line text-stone-400 hover:border-stone-600 hover:text-stone-200 transition-colors duration-200 cursor-pointer"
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
