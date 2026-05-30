import React, { useState } from 'react'
import { Zap } from 'lucide-react'

const OBJECTIVES = [
  { key: 'maximize_antioxidants', label: 'Maximizar Antioxidantes', icon: '🛡️',
    description: 'Mais catequina, xanthumol, ácido ferúlico, iso-alfa-ácidos' },
  { key: 'minimize_hepatotoxicity', label: 'Minimizar Toxicidade Hepática', icon: '🫁',
    description: 'Reduzir etanol e acetaldeído' },
  { key: 'maximize_b_vitamins', label: 'Maximizar Vitaminas B', icon: '💊',
    description: 'B6 e folato: saúde neural e cardiovascular' },
  { key: 'maximize_bone_health', label: 'Maximizar Saúde Óssea', icon: '🦴',
    description: 'Silício biodisponível e 8-prenilnaringenina' },
  { key: 'minimize_estrogenic', label: 'Minimizar Atividade Estrogênica', icon: '⚗️',
    description: 'Reduzir 8-PN do lúpulo' },
  { key: 'minimize_acetaldehyde', label: 'Minimizar Acetaldeído', icon: '🧪',
    description: 'Otimiza temperatura/tempo de fermentação' },
]

export default function OptimizePanel({ recipe, onOptimize, loading }) {
  const [weights, setWeights] = useState(
    Object.fromEntries(OBJECTIVES.map(o => [o.key, 0]))
  )
  const [result, setResult] = useState(null)

  const setWeight = (key, val) => setWeights(w => ({ ...w, [key]: val }))

  const handleOptimize = async () => {
    const baseParams = {
      grain_kg: recipe.grain_kg,
      hop_weight_g: (recipe.hops || []).reduce((s, h) => s + h.weight_g, 0),
      mash_temp_c: recipe.mash_temp_c,
      mash_time_min: recipe.mash_time_min,
      ferm_temp_c: recipe.ferm_temp_c,
      ferm_time_hr: recipe.ferm_time_hr,
      honey_g_L: recipe.honey_g_L || 0,
      grain_type: recipe.grain_type,
    }
    const res = await onOptimize(baseParams, weights)
    if (res) setResult(res)
  }

  const totalWeight = Object.values(weights).reduce((s, v) => s + v, 0)

  return (
    <div>
      <p className="text-xs text-amber-500/60 mb-4 leading-relaxed">
        Ajuste os sliders para definir seus objetivos. O motor de otimização usará evolução diferencial
        para sugerir modificações de ingrediente e processo.
      </p>

      <div className="space-y-3 mb-4">
        {OBJECTIVES.map(({ key, label, icon, description }) => (
          <div key={key} className="bg-black/20 border border-amber-900/20 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span>{icon}</span>
                <span className="text-sm text-amber-200 font-medium">{label}</span>
              </div>
              <span className={`font-mono text-sm font-bold ${weights[key] > 0 ? 'text-amber-400' : 'text-amber-900'}`}>
                {(weights[key] * 100).toFixed(0)}%
              </span>
            </div>
            <p className="text-xs text-amber-700 mb-2">{description}</p>
            <input type="range" min={0} max={1} step={0.05} value={weights[key]}
              onChange={e => setWeight(key, parseFloat(e.target.value))}
              className="w-full" />
          </div>
        ))}
      </div>

      {totalWeight === 0 && (
        <p className="text-xs text-amber-700 text-center mb-3">Defina pelo menos um objetivo acima</p>
      )}

      <button onClick={handleOptimize}
        disabled={loading || totalWeight === 0}
        className="w-full py-3 rounded-xl font-bold text-sm uppercase tracking-widest transition-all
          bg-gradient-to-r from-purple-800 to-purple-600 hover:from-purple-700 hover:to-purple-500
          disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center gap-2">
        {loading ? (
          <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          Otimizando (evolução diferencial)...</>
        ) : (
          <><Zap size={14} /> Otimizar Receita</>
        )}
      </button>

      {result && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-amber-500/60">Score antes</span>
            <span className="text-amber-600 font-mono">{result.score_before?.toFixed(4)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-green-400">Score depois</span>
            <span className="text-green-400 font-mono font-bold">{result.score_after?.toFixed(4)}</span>
          </div>

          <div className="border-t border-amber-900/30 pt-3">
            <h4 className="text-xs text-amber-500/60 uppercase tracking-wider mb-2">Mudanças Sugeridas</h4>
            <div className="space-y-1">
              {Object.entries(result.param_changes || {}).map(([param, { before, after }]) => {
                if (Math.abs(before - after) < 0.01) return null
                const diff = after - before
                return (
                  <div key={param} className="flex justify-between text-xs">
                    <span className="text-amber-400/70 font-mono">{param}</span>
                    <span>
                      <span className="text-amber-700">{before}</span>
                      <span className="text-amber-600 mx-1">→</span>
                      <span className={`font-mono font-semibold ${diff > 0 ? 'text-green-400' : 'text-red-400'}`}>{after}</span>
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {Object.keys(result.molecular_diff || {}).length > 0 && (
            <div className="border-t border-amber-900/30 pt-3">
              <h4 className="text-xs text-amber-500/60 uppercase tracking-wider mb-2">Impacto Molecular</h4>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {Object.entries(result.molecular_diff || {})
                  .filter(([, v]) => Math.abs(v.change_pct) > 5)
                  .sort(([, a], [, b]) => Math.abs(b.change_pct) - Math.abs(a.change_pct))
                  .map(([mol, { before, after, change_pct }]) => (
                    <div key={mol} className="flex justify-between text-xs">
                      <span className="text-amber-400/70 font-mono truncate max-w-[120px]">{mol}</span>
                      <span className={`font-mono font-semibold ${change_pct > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {change_pct > 0 ? '+' : ''}{change_pct.toFixed(1)}%
                      </span>
                    </div>
                  ))
                }
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
