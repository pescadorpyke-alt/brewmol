import React, { useMemo, useState } from 'react'
import { Search, Atom, FlaskConical } from 'lucide-react'
import { MOLECULES } from '../data/molecules'
import { getStructure, MOLECULE_STRUCTURES } from '../data/moleculeStructures'
import MoleculeStructure from '../components/MoleculeStructure'

// Quick filters → match against name + classification keywords
const FILTERS = [
  { id: 'all',      label: 'Todas',        test: () => true },
  { id: 'struct',   label: 'Com estrutura 2D', test: (m) => !!MOLECULE_STRUCTURES[m.id] },
  { id: 'antiox',   label: 'Antioxidante', test: (m) => m.classification.some(c => c.includes('antioxidante')) },
  { id: 'gaba',     label: 'GABA / Relax', test: (m) => m.classification.some(c => /gaba|ansiol|relax|sedativo|serotonin/i.test(c)) },
  { id: 'neuro',    label: 'Neuro',        test: (m) => m.classification.some(c => /neuro|cogni|ngf|nrf2/i.test(c)) },
  { id: 'cardio',   label: 'Cardio',       test: (m) => m.classification.some(c => /cardio|vasodilat|óxido|hipotensor/i.test(c)) },
  { id: 'antiinf',  label: 'Anti-inflam.', test: (m) => m.classification.some(c => c.includes('anti-inflamatório')) },
]

function MoleculeCard({ mol, active, onClick }) {
  const struct = getStructure(mol.id)
  return (
    <button
      onClick={onClick}
      className={`group text-left rounded-xl border p-2.5 transition-colors duration-200 cursor-pointer ${
        active
          ? 'border-accent/50 bg-accent/[0.06]'
          : 'border-surface-line bg-surface-1 hover:border-stone-700'
      }`}
    >
      <MoleculeStructure smiles={struct?.smiles} formula={mol.formula} name={mol.name} height={96} compact />
      <div className="mt-2 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: mol.color }} />
        <span className="text-xs font-medium text-stone-200 truncate">{mol.name}</span>
      </div>
      <div className="font-mono text-[10px] text-stone-500 mt-0.5 truncate">{mol.formula}</div>
    </button>
  )
}

function DetailPanel({ mol }) {
  const struct = mol ? getStructure(mol.id) : null
  if (!mol) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center text-stone-600">
        <Atom size={26} strokeWidth={1.25} className="mb-3 text-stone-700" />
        <p className="text-xs">Selecione uma molécula para ver a estrutura</p>
      </div>
    )
  }
  return (
    <div>
      <MoleculeStructure smiles={struct?.smiles} formula={mol.formula} name={mol.name} height={240} />

      <div className="mt-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: mol.color }} />
          <h4 className="text-base font-semibold text-stone-100 leading-tight">{mol.name}</h4>
        </div>
        <div className="font-mono text-sm text-amber-400 mt-1">{mol.formula}</div>
      </div>

      {/* Data rows */}
      <div className="mt-3 space-y-1.5 text-xs">
        {struct?.molarMass && (
          <div className="flex justify-between border-b border-surface-line/60 pb-1.5">
            <span className="text-stone-500">Massa molar</span>
            <span className="font-mono tnum text-stone-300">{struct.molarMass} g/mol</span>
          </div>
        )}
        {struct?.smiles && (
          <div className="flex justify-between gap-3 border-b border-surface-line/60 pb-1.5">
            <span className="text-stone-500 flex-shrink-0">SMILES</span>
            <span className="font-mono text-[10px] text-stone-400 text-right break-all">{struct.smiles}</span>
          </div>
        )}
      </div>

      {/* Classification pills */}
      <div className="mt-3">
        <div className="text-[10px] text-stone-600 uppercase tracking-[0.14em] mb-1.5">Classificação</div>
        <div className="flex flex-wrap gap-1.5">
          {mol.classification.map(c => (
            <span key={c} className="text-[10px] px-2 py-0.5 rounded-md bg-surface-3 text-stone-400 font-mono">
              {c.replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      </div>

      {struct?.note && (
        <div className="mt-3 text-[11px] text-stone-500 leading-relaxed bg-surface-2/40 border border-surface-line rounded-lg px-3 py-2">
          {struct.note}
        </div>
      )}
    </div>
  )
}

export default function MoleculesExplorer() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState('ethanol')

  const activeFilter = FILTERS.find(f => f.id === filter) || FILTERS[0]

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return MOLECULES.filter(m => {
      if (!activeFilter.test(m)) return false
      if (!q) return true
      return (
        m.name.toLowerCase().includes(q) ||
        m.formula.toLowerCase().includes(q) ||
        m.classification.some(c => c.toLowerCase().includes(q))
      )
    })
  }, [query, activeFilter])

  const selected = MOLECULES.find(m => m.id === selectedId) || null
  const structCount = Object.keys(MOLECULE_STRUCTURES).length

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold text-stone-200">Explorador Molecular</h3>
        <span className="text-[11px] text-stone-600 font-mono">
          {MOLECULES.length} moléculas · {structCount} com estrutura 2D
        </span>
      </div>
      <p className="text-xs text-stone-500 mb-4 max-w-2xl leading-relaxed">
        Estruturas esqueléticas 2D renderizadas a partir de SMILES. Átomos coloridos por elemento
        (O vermelho, N azul, C cinza). Moléculas sem estrutura catalogada exibem a fórmula.
      </p>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr,360px] gap-5">
        {/* ── Left: search + grid ── */}
        <div>
          {/* Search */}
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-600" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar por nome, fórmula ou classificação…"
              className="w-full bg-surface-1 border border-surface-line rounded-lg pl-9 pr-3 py-2 text-xs text-stone-200 placeholder:text-stone-600 focus:border-accent/50 outline-none"
            />
          </div>

          {/* Filter chips */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {FILTERS.map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors duration-200 cursor-pointer ${
                  filter === f.id
                    ? 'border-accent/40 text-accent bg-accent/10'
                    : 'border-surface-line text-stone-400 hover:text-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-stone-500 text-sm">
              Nenhuma molécula corresponde à busca.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {filtered.map(mol => (
                <MoleculeCard
                  key={mol.id}
                  mol={mol}
                  active={mol.id === selectedId}
                  onClick={() => setSelectedId(mol.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Right: detail ── */}
        <div className="xl:sticky xl:top-24 h-fit bg-surface-1 border border-surface-line rounded-xl p-4">
          <DetailPanel mol={selected} />
        </div>
      </div>
    </div>
  )
}
