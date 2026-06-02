import React, { useEffect, useRef, useState } from 'react'
import SmilesDrawer from 'smiles-drawer'
import { Hexagon } from 'lucide-react'

// Custom theme tuned for the charcoal-lab background.
const DARK_THEME = {
  C: '#d6d3d1', O: '#f87171', N: '#60a5fa', F: '#34d399',
  CL: '#34d399', BR: '#fb923c', I: '#c084fc', P: '#fbbf24',
  S: '#fbbf24', B: '#fbbf24', SI: '#94a3b8', H: '#a8a29e',
  BACKGROUND: '#131316',
}

/**
 * Renders a 2D skeletal structure from SMILES onto a canvas.
 * Falls back to a formula card when no SMILES is available or parsing fails.
 */
export default function MoleculeStructure({ smiles, formula, name, height = 240, compact = false }) {
  const canvasRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
    if (!smiles || !canvasRef.current) return
    let cancelled = false

    try {
      const drawer = new SmilesDrawer.Drawer({
        width: canvasRef.current.width,
        height: canvasRef.current.height,
        bondThickness: 1.1,
        bondLength: compact ? 16 : 22,
        atomVisualization: 'default',
        terminalCarbons: false,
        explicitHydrogens: false,
        compactDrawing: false,
        padding: 18,
        themes: { dark: DARK_THEME },
      })
      SmilesDrawer.parse(
        smiles,
        (tree) => {
          if (cancelled) return
          try { drawer.draw(tree, canvasRef.current, 'dark', false) }
          catch { setFailed(true) }
        },
        () => { if (!cancelled) setFailed(true) }
      )
    } catch {
      setFailed(true)
    }

    return () => { cancelled = true }
  }, [smiles, compact])

  // Fallback: formula / composition card
  if (!smiles || failed) {
    return (
      <div
        className="w-full flex flex-col items-center justify-center gap-2 rounded-lg bg-surface-2/40 border border-dashed border-surface-line"
        style={{ height }}
      >
        <Hexagon size={26} strokeWidth={1.25} className="text-stone-700" />
        {formula && (
          <div className="font-mono text-lg text-stone-300 tracking-wide">{formula}</div>
        )}
        <div className="text-[10px] text-stone-600">
          {smiles ? 'estrutura indisponível' : 'estrutura 2D não catalogada'}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full rounded-lg bg-surface-1 border border-surface-line overflow-hidden" style={{ height }}>
      <canvas
        ref={canvasRef}
        width={compact ? 220 : 380}
        height={compact ? 150 : 220}
        className="w-full h-full"
        role="img"
        aria-label={`Estrutura molecular de ${name || smiles}`}
      />
    </div>
  )
}
