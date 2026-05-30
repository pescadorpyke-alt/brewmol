import React, { useState } from 'react'
import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Legend,
} from 'recharts'

// ── Effect metadata ───────────────────────────────────────────────────────────
const EFFECT_META = {
  neuroprotection:  { label: 'Neuro',    icon: '🧠', color: '#8b5cf6' },
  focus:            { label: 'Foco',     icon: '⚡', color: '#f59e0b' },
  relaxation:       { label: 'Relax',    icon: '🌊', color: '#3b82f6' },
  gabaergic:        { label: 'GABA',     icon: '🫂', color: '#6366f1' },
  anti_inflammatory:{ label: 'Anti-inf', icon: '🛡️', color: '#f43f5e' },
  cardiovascular:   { label: 'Cardio',   icon: '❤️', color: '#ef4444' },
  adaptogenic:      { label: 'Adapt',    icon: '⚗️', color: '#10b981' },
}

const BREW_BADGES = {
  'chá':               { color: 'bg-green-900/30 text-green-400 border-green-900/40', icon: '🍵' },
  'fermentado':        { color: 'bg-amber-900/30 text-amber-400 border-amber-900/40', icon: '🍺' },
  'kombuchá':          { color: 'bg-purple-900/30 text-purple-400 border-purple-900/40', icon: '🫧' },
  'shot':              { color: 'bg-rose-900/30 text-rose-400 border-rose-900/40', icon: '💉' },
  'cold brew':         { color: 'bg-sky-900/30 text-sky-400 border-sky-900/40', icon: '🧊' },
  'latte':             { color: 'bg-orange-900/30 text-orange-400 border-orange-900/40', icon: '☕' },
  'kava tradicional':  { color: 'bg-stone-800/40 text-stone-300 border-stone-700/40', icon: '🥥' },
  'dry-hop':           { color: 'bg-lime-900/30 text-lime-400 border-lime-900/40', icon: '🌿' },
  'cerveja artesanal': { color: 'bg-amber-900/30 text-amber-400 border-amber-900/40', icon: '🍻' },
}

// ── Score ring ────────────────────────────────────────────────────────────────
function ScoreRing({ pct }) {
  const r = 28
  const circ = 2 * Math.PI * r
  const fill = (pct / 100) * circ
  const color = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444'

  return (
    <svg width="72" height="72" className="flex-shrink-0">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#1c1917" strokeWidth="6" />
      <circle
        cx="36" cy="36" r={r} fill="none"
        stroke={color} strokeWidth="6"
        strokeDasharray={`${fill} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <text x="36" y="40" textAnchor="middle" fontSize="14" fontWeight="bold" fill={color} fontFamily="monospace">
        {pct}%
      </text>
    </svg>
  )
}

// ── Delta bar ─────────────────────────────────────────────────────────────────
function DeltaRow({ effKey, target, achieved }) {
  const meta = EFFECT_META[effKey]
  if (!meta) return null
  const delta = achieved - target
  const abs = Math.abs(delta)
  const sign = delta >= 0 ? '+' : '−'
  const color = abs <= 0.1 ? 'text-green-400' : abs <= 0.25 ? 'text-yellow-400' : 'text-red-400'

  return (
    <div className="flex items-center gap-2 py-0.5">
      <span className="text-[10px] w-4 text-center">{meta.icon}</span>
      <span className="text-[10px] text-amber-700 w-16 truncate">{meta.label}</span>
      {/* Target bar */}
      <div className="flex-1 relative h-1.5 bg-amber-900/20 rounded-full overflow-hidden">
        <div
          className="absolute left-0 h-full rounded-full opacity-30"
          style={{ width: `${target * 100}%`, background: meta.color }}
        />
        <div
          className="absolute left-0 h-full rounded-full"
          style={{ width: `${achieved * 100}%`, background: meta.color }}
        />
      </div>
      <span className={`text-[10px] font-mono w-10 text-right ${color}`}>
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
    <ResponsiveContainer width="100%" height={180}>
      <RadarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
        <PolarGrid stroke="#1c1917" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: '#78350f', fontSize: 9 }} />
        <Radar name="Alvo" dataKey="target" stroke="#6b7280" fill="#6b7280" fillOpacity={0.08}
          strokeDasharray="3 3" strokeWidth={1} />
        <Radar name="Alcançado" dataKey="achieved" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.18}
          strokeWidth={1.5} />
        <Legend
          iconSize={6} iconType="circle"
          wrapperStyle={{ fontSize: 9, color: '#78350f' }}
        />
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

  const badgeMeta = BREW_BADGES[brew_style] ?? {
    color: 'bg-amber-900/30 text-amber-400 border-amber-900/40',
    icon: '🍹',
  }

  return (
    <div className={`rounded-xl border transition-all ${
      isTop
        ? 'border-amber-700/60 bg-gradient-to-b from-amber-950/30 to-black/20'
        : 'border-amber-900/30 bg-black/20 hover:border-amber-900/50'
    }`}>
      {/* ── Header ── */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer"
        onClick={() => setExpanded(e => !e)}
      >
        {/* Rank badge */}
        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
          rank === 1 ? 'bg-amber-500 text-black' :
          rank === 2 ? 'bg-slate-400 text-black' :
          rank === 3 ? 'bg-amber-800 text-amber-200' :
          'bg-amber-900/40 text-amber-700'
        }`}>
          {rank}
        </div>

        <ScoreRing pct={Math.round(match_pct)} />

        <div className="flex-1 min-w-0">
          {/* Ingredient names */}
          <div className="text-xs text-amber-300 font-medium truncate">
            {ingredients.map(i => i.name).join(' + ')}
          </div>
          {/* Effect tags */}
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.entries(profile_achieved)
              .filter(([, v]) => v >= 0.5)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 4)
              .map(([k]) => (
                <span key={k}
                  className="text-[9px] px-1.5 py-0.5 rounded border border-amber-900/30 text-amber-700">
                  {EFFECT_META[k]?.icon} {EFFECT_META[k]?.label}
                </span>
              ))
            }
          </div>
        </div>

        {/* Brew badge + chevron */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`text-[10px] px-2 py-0.5 rounded border ${badgeMeta.color} hidden sm:inline`}>
            {badgeMeta.icon} {brew_style}
          </span>
          {expanded
            ? <ChevronDown size={14} className="text-amber-700" />
            : <ChevronRight size={14} className="text-amber-700" />
          }
        </div>
      </div>

      {/* ── Expanded body ── */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-amber-900/20 pt-3">
          {/* Tab switcher */}
          <div className="flex gap-0.5 mb-3">
            {['bars', 'radar', 'detalhes'].map(t => (
              <button key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1 text-[10px] rounded border transition-all uppercase tracking-wider ${
                  tab === t
                    ? 'border-amber-700/60 text-amber-400 bg-amber-900/20'
                    : 'border-amber-900/20 text-amber-800 hover:text-amber-600'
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
              <div className="text-[10px] text-amber-900/50 pt-1.5">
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
                  className="bg-black/20 rounded-lg border border-amber-900/20 px-3 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-amber-300 font-medium truncate">{ing.name}</div>
                      <div className="text-[10px] text-amber-700 mt-0.5">
                        {ing.key_compounds?.join(', ')}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-amber-400 font-mono text-sm font-bold">{ing.dose_g}g</div>
                      <div className="text-[9px] text-amber-900/60">dose</div>
                    </div>
                  </div>
                  {ing.contributes_to?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {ing.contributes_to.map(k => (
                        <span key={k}
                          className="text-[9px] px-1 py-0.5 rounded bg-amber-900/20 text-amber-700">
                          {EFFECT_META[k]?.icon} {EFFECT_META[k]?.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Conflicts avoided */}
          {conflicts_avoided?.length > 0 && (
            <div className="mt-3 text-[10px] text-orange-400 bg-orange-950/20 border border-orange-900/30 rounded-lg px-3 py-2">
              ⚠️ Conflito evitado: {conflicts_avoided[0]}
            </div>
          )}

          {/* Open in BrewMol */}
          {onLoadRecipe && (
            <button
              onClick={() => onLoadRecipe(recipe)}
              className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg
                bg-gradient-to-r from-amber-900/40 to-amber-800/30
                border border-amber-700/40 text-amber-300 text-xs font-semibold
                hover:from-amber-800/50 hover:to-amber-700/40 hover:border-amber-600/60
                transition-all"
            >
              <ExternalLink size={12} />
              Abrir no BrewMol
            </button>
          )}
        </div>
      )}
    </div>
  )
}
