import React, { useState } from 'react'
import {
  ChevronDown, ChevronRight, ExternalLink, AlertTriangle,
  Brain, Zap, Waves, Users, Shield, Heart, FlaskConical,
  Coffee, Beer, Droplets, Syringe, Snowflake, Leaf, GlassWater, CupSoda,
} from 'lucide-react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Legend,
} from 'recharts'

// ── Effect metadata (Lucide icons + data color) ───────────────────────────────
const EFFECT_META = {
  neuroprotection:  { label: 'Neuro',    Icon: Brain,        color: '#a78bfa' },
  focus:            { label: 'Foco',     Icon: Zap,          color: '#fbbf24' },
  relaxation:       { label: 'Relax',    Icon: Waves,        color: '#60a5fa' },
  gabaergic:        { label: 'GABA',     Icon: Users,        color: '#818cf8' },
  anti_inflammatory:{ label: 'Anti-inf', Icon: Shield,       color: '#fb7185' },
  cardiovascular:   { label: 'Cardio',   Icon: Heart,        color: '#f87171' },
  adaptogenic:      { label: 'Adapt',    Icon: FlaskConical, color: '#34d399' },
}

const BREW_ICONS = {
  'chá':               Coffee,
  'fermentado':        Beer,
  'kombuchá':          Droplets,
  'shot':              Syringe,
  'cold brew':         Snowflake,
  'latte':             Coffee,
  'kava tradicional':  CupSoda,
  'dry-hop':           Leaf,
  'cerveja artesanal': Beer,
}

// ── Score ring ────────────────────────────────────────────────────────────────
function ScoreRing({ pct }) {
  const r = 27
  const circ = 2 * Math.PI * r
  const fill = (pct / 100) * circ
  const color = pct >= 80 ? '#34d399' : pct >= 60 ? '#f59e0b' : '#f87171'

  return (
    <svg width="68" height="68" className="flex-shrink-0">
      <circle cx="34" cy="34" r={r} fill="none" stroke="#23232a" strokeWidth="5" />
      <circle
        cx="34" cy="34" r={r} fill="none"
        stroke={color} strokeWidth="5"
        strokeDasharray={`${fill} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 34 34)"
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <text x="34" y="38" textAnchor="middle" fontSize="13" fontWeight="600" fill={color}
        fontFamily="'JetBrains Mono', monospace">
        {pct}%
      </text>
    </svg>
  )
}

// ── Delta bar ─────────────────────────────────────────────────────────────────
function DeltaRow({ effKey, target, achieved }) {
  const meta = EFFECT_META[effKey]
  if (!meta) return null
  const { Icon } = meta
  const delta = achieved - target
  const abs = Math.abs(delta)
  const sign = delta >= 0 ? '+' : '−'
  const color = abs <= 0.1 ? 'text-emerald-400' : abs <= 0.25 ? 'text-yellow-400' : 'text-red-400'

  return (
    <div className="flex items-center gap-2 py-0.5">
      <Icon size={11} strokeWidth={1.75} className="flex-shrink-0" style={{ color: meta.color }} />
      <span className="text-[10px] text-stone-500 w-16 truncate">{meta.label}</span>
      <div className="flex-1 relative h-1.5 bg-surface-3 rounded-full overflow-hidden">
        <div className="absolute left-0 h-full rounded-full opacity-30"
          style={{ width: `${target * 100}%`, background: meta.color }} />
        <div className="absolute left-0 h-full rounded-full"
          style={{ width: `${achieved * 100}%`, background: meta.color }} />
      </div>
      <span className={`text-[10px] font-mono tnum w-10 text-right ${color}`}>
        {sign}{Math.round(abs * 100)}%
      </span>
    </div>
  )
}

// ── Mini radar ────────────────────────────────────────────────────────────────
function MiniRadar({ target, achieved }) {
  const data = Object.keys(EFFECT_META).map(k => ({
    subject: EFFECT_META[k].label,
    target:   Math.round((target?.[k] ?? 0) * 100),
    achieved: Math.round((achieved?.[k] ?? 0) * 100),
  }))

  return (
    <ResponsiveContainer width="100%" height={190}>
      <RadarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
        <PolarGrid stroke="#23232a" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: '#8a857d', fontSize: 9 }} />
        <Radar name="Alvo" dataKey="target" stroke="#6b7280" fill="#6b7280" fillOpacity={0.06}
          strokeDasharray="3 3" strokeWidth={1} />
        <Radar name="Alcançado" dataKey="achieved" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.16}
          strokeWidth={1.5} />
        <Legend iconSize={6} iconType="circle" wrapperStyle={{ fontSize: 9, color: '#8a857d' }} />
      </RadarChart>
    </ResponsiveContainer>
  )
}

// ── Main card ─────────────────────────────────────────────────────────────────
export default function RecipeResultCard({ recipe, onLoadRecipe, isTop }) {
  const [expanded, setExpanded] = useState(isTop)
  const [tab, setTab] = useState('bars')

  const {
    rank, match_pct, ingredients, profile_achieved,
    profile_target, conflicts_avoided, brew_style,
  } = recipe

  const BrewIcon = BREW_ICONS[brew_style] ?? GlassWater

  return (
    <div className={`rounded-xl border transition-colors duration-200 ${
      isTop
        ? 'border-accent/40 bg-accent/[0.04]'
        : 'border-surface-line bg-surface-2/30 hover:border-stone-700'
    }`}>
      {/* ── Header ── */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer"
        onClick={() => setExpanded(e => !e)}
      >
        {/* Rank badge */}
        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold tnum ${
          rank === 1 ? 'bg-accent text-surface-0' :
          rank === 2 ? 'bg-stone-400 text-surface-0' :
          rank === 3 ? 'bg-stone-700 text-stone-200' :
          'bg-surface-3 text-stone-500'
        }`}>
          {rank}
        </div>

        <ScoreRing pct={Math.round(match_pct)} />

        <div className="flex-1 min-w-0">
          <div className="text-xs text-stone-200 font-medium truncate">
            {ingredients.map(i => i.name).join(' + ')}
          </div>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {Object.entries(profile_achieved)
              .filter(([, v]) => v >= 0.5)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 4)
              .map(([k]) => {
                const meta = EFFECT_META[k]
                if (!meta) return null
                const { Icon } = meta
                return (
                  <span key={k}
                    className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded border border-surface-line text-stone-400">
                    <Icon size={9} strokeWidth={2} style={{ color: meta.color }} />
                    {meta.label}
                  </span>
                )
              })
            }
          </div>
        </div>

        {/* Brew badge + chevron */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="hidden sm:flex items-center gap-1 text-[10px] px-2 py-0.5 rounded border border-surface-line bg-surface-2 text-stone-400">
            <BrewIcon size={11} strokeWidth={1.75} className="text-stone-500" />
            {brew_style}
          </span>
          {expanded
            ? <ChevronDown size={14} className="text-stone-600" />
            : <ChevronRight size={14} className="text-stone-600" />
          }
        </div>
      </div>

      {/* ── Expanded body ── */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-surface-line pt-3">
          {/* Tab switcher */}
          <div className="flex gap-1 mb-3">
            {['bars', 'radar', 'detalhes'].map(t => (
              <button key={t}
                onClick={() => setTab(t)}
                className={`px-2.5 py-1 text-[10px] rounded-md border transition-colors duration-200 uppercase tracking-wider cursor-pointer ${
                  tab === t
                    ? 'border-accent/40 text-accent bg-accent/10'
                    : 'border-surface-line text-stone-500 hover:text-stone-300'
                }`}
              >
                {t === 'bars' ? 'Barras' : t === 'radar' ? 'Radar' : 'Ingredientes'}
              </button>
            ))}
          </div>

          {/* Bars tab */}
          {tab === 'bars' && (
            <div className="space-y-0.5">
              {Object.keys(EFFECT_META).map(k => (
                <DeltaRow
                  key={k} effKey={k}
                  target={profile_target?.[k] ?? 0}
                  achieved={profile_achieved?.[k] ?? 0}
                />
              ))}
              <div className="text-[10px] text-stone-600 pt-1.5">
                Barra clara = alvo · barra sólida = alcançado · delta à direita
              </div>
            </div>
          )}

          {/* Radar tab */}
          {tab === 'radar' && (
            <MiniRadar target={profile_target} achieved={profile_achieved} />
          )}

          {/* Detalhes tab */}
          {tab === 'detalhes' && (
            <div className="space-y-2">
              {ingredients.map(ing => (
                <div key={ing.id}
                  className="bg-surface-1 rounded-lg border border-surface-line px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-stone-200 font-medium truncate">{ing.name}</div>
                      <div className="text-[10px] text-stone-500 mt-0.5">
                        {ing.key_compounds?.join(', ')}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-stone-200 font-mono text-sm font-semibold tnum">{ing.dose_g}g</div>
                      <div className="text-[9px] text-stone-600">dose</div>
                    </div>
                  </div>
                  {ing.contributes_to?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {ing.contributes_to.map(k => {
                        const meta = EFFECT_META[k]
                        if (!meta) return null
                        const { Icon } = meta
                        return (
                          <span key={k}
                            className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded bg-surface-3 text-stone-400">
                            <Icon size={9} strokeWidth={2} style={{ color: meta.color }} />
                            {meta.label}
                          </span>
                        )
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Conflicts avoided */}
          {conflicts_avoided?.length > 0 && (
            <div className="mt-3 flex items-start gap-2 text-[10px] text-orange-300/90 bg-orange-950/20 border border-orange-900/30 rounded-lg px-3 py-2">
              <AlertTriangle size={12} strokeWidth={1.75} className="text-orange-500 flex-shrink-0 mt-px" />
              <span>Conflito evitado: {conflicts_avoided[0]}</span>
            </div>
          )}

          {/* Open in BrewMol */}
          {onLoadRecipe && (
            <button
              onClick={() => onLoadRecipe(recipe)}
              className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg
                border border-accent/40 bg-accent/10 text-accent text-xs font-semibold
                hover:bg-accent/15 hover:border-accent/60 transition-colors duration-200 cursor-pointer"
            >
              <ExternalLink size={12} strokeWidth={1.75} />
              Abrir no BrewMol
            </button>
          )}
        </div>
      )}
    </div>
  )
}
