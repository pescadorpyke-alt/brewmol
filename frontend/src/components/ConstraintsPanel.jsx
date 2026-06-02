import React, { useState } from 'react'
import { ChevronDown, ChevronRight, Settings2, ShieldAlert } from 'lucide-react'

export default function ConstraintsPanel({ constraints, onChange }) {
  const [open, setOpen] = useState(false)
  const upd = (key, val) => onChange({ ...constraints, [key]: val })

  return (
    <div className="border border-surface-line rounded-xl overflow-hidden bg-surface-1">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-surface-2 transition-colors duration-200 cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Settings2 size={13} strokeWidth={1.75} className="text-stone-500" />
          <span className="text-stone-300 font-semibold text-[11px] uppercase tracking-[0.14em]">
            Restrições
          </span>
          {!open && (
            <span className="text-[10px] text-stone-600">
              {constraints.exclude_alcohol ? 'zero-etanol' : 'com álcool'} ·
              máx {constraints.max_ingredients}
            </span>
          )}
        </div>
        {open
          ? <ChevronDown size={13} className="text-stone-600" />
          : <ChevronRight size={13} className="text-stone-600" />
        }
      </button>

      {open && (
        <div className="px-4 pb-4 pt-3 space-y-4 border-t border-surface-line/60">
          {/* Exclude alcohol */}
          <label className="flex items-center gap-3 cursor-pointer group">
            <div
              className={`w-9 h-5 rounded-full transition-colors duration-200 relative flex-shrink-0 ${
                constraints.exclude_alcohol ? 'bg-accent' : 'bg-surface-3'
              }`}
              onClick={() => upd('exclude_alcohol', !constraints.exclude_alcohol)}
            >
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-stone-100 shadow transition-transform duration-200 ${
                constraints.exclude_alcohol ? 'translate-x-4' : 'translate-x-0.5'
              }`} />
            </div>
            <div>
              <div className="text-xs text-stone-200 font-medium">
                Excluir álcool
              </div>
              <div className="text-[10px] text-stone-500">
                Apenas ingredientes zero-etanol · ativa modo SRS
              </div>
            </div>
          </label>

          {/* ABV max (only when alcohol not excluded) */}
          {!constraints.exclude_alcohol && (
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-xs text-stone-400">ABV máximo</span>
                <span className="text-stone-200 font-mono text-sm font-medium tnum">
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
                <div className="text-[10px] text-emerald-500 mt-1">Sem álcool</div>
              )}
            </div>
          )}

          {/* Max ingredients */}
          <div>
            <div className="flex justify-between mb-1.5">
              <span className="text-xs text-stone-400">Máximo de ingredientes</span>
              <span className="text-stone-200 font-mono text-sm font-medium tnum">
                {constraints.max_ingredients}
              </span>
            </div>
            <input
              type="range" min={2} max={8} step={1}
              value={constraints.max_ingredients ?? 5}
              onChange={e => upd('max_ingredients', parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-stone-600 mt-1">
              <span>2 · simples</span>
              <span>8 · complexo</span>
            </div>
          </div>

          {/* Info */}
          <div className="flex items-start gap-2 text-[11px] text-stone-500 leading-relaxed border-t border-surface-line pt-3">
            <ShieldAlert size={13} strokeWidth={1.75} className="text-stone-600 flex-shrink-0 mt-px" />
            <span>Ingredientes em conflito (ex: kava + cafeína) nunca aparecem juntos. O solver detecta pares incompatíveis automaticamente.</span>
          </div>
        </div>
      )}
    </div>
  )
}
