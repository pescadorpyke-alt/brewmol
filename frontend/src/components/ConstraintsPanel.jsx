import React, { useState } from 'react'
import { ChevronDown, ChevronRight, Settings2 } from 'lucide-react'

export default function ConstraintsPanel({ constraints, onChange }) {
  const [open, setOpen] = useState(false)
  const upd = (key, val) => onChange({ ...constraints, [key]: val })

  return (
    <div className="border border-amber-900/30 rounded-xl overflow-hidden bg-black/20">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-amber-900/10 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Settings2 size={13} className="text-amber-600" />
          <span className="text-amber-600 font-semibold text-xs uppercase tracking-wider">
            Restrições
          </span>
          {!open && (
            <span className="text-[10px] text-amber-800">
              {constraints.exclude_alcohol ? 'Zero-etanol' : 'Com álcool'} ·
              máx {constraints.max_ingredients} ingredientes
            </span>
          )}
        </div>
        {open
          ? <ChevronDown size={12} className="text-amber-700" />
          : <ChevronRight size={12} className="text-amber-700" />
        }
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 space-y-4">
          {/* Exclude alcohol */}
          <label className="flex items-center gap-3 cursor-pointer group">
            <div
              className={`w-9 h-5 rounded-full transition-colors relative flex-shrink-0 ${
                constraints.exclude_alcohol ? 'bg-green-600' : 'bg-amber-900/40'
              }`}
              onClick={() => upd('exclude_alcohol', !constraints.exclude_alcohol)}
            >
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                constraints.exclude_alcohol ? 'translate-x-4' : 'translate-x-0.5'
              }`} />
            </div>
            <div>
              <div className="text-xs text-amber-300 font-medium group-hover:text-amber-200 transition-colors">
                Excluir álcool
              </div>
              <div className="text-[10px] text-amber-800">
                Apenas ingredientes zero-etanol · activa modo SRS
              </div>
            </div>
          </label>

          {/* ABV max (only when alcohol not excluded) */}
          {!constraints.exclude_alcohol && (
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-xs text-amber-200/70">ABV máximo</span>
                <span className="text-amber-400 font-mono text-sm font-semibold">
                  {constraints.abv_max?.toFixed(1)}%
                </span>
              </div>
              <input
                type="range" min={0} max={8} step={0.5}
                value={constraints.abv_max ?? 2}
                onChange={e => upd('abv_max', parseFloat(e.target.value))}
                className="w-full"
              />
              {constraints.abv_max === 0 && (
                <div className="text-[10px] text-green-400 mt-1">✓ Sem álcool</div>
              )}
            </div>
          )}

          {/* Max ingredients */}
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-xs text-amber-200/70">Máximo de ingredientes</span>
              <span className="text-amber-400 font-mono text-sm font-semibold">
                {constraints.max_ingredients}
              </span>
            </div>
            <input
              type="range" min={2} max={8} step={1}
              value={constraints.max_ingredients ?? 5}
              onChange={e => upd('max_ingredients', parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-amber-900/50 mt-0.5">
              <span>2 (simples)</span>
              <span>8 (complexo)</span>
            </div>
          </div>

          {/* Info */}
          <div className="text-[11px] text-amber-900/60 leading-relaxed border-t border-amber-900/20 pt-3">
            ⚠️ Ingredientes em conflito (ex: kava + cafeína) nunca aparecem juntos.
            O solver detecta automaticamente pares incompatíveis.
          </div>
        </div>
      )}
    </div>
  )
}
