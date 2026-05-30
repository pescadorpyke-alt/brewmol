import React, { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'

const RISK_STYLES = {
  safe:      { border: '#166534', bg: '#052e16', badge: '#16a34a', label: '✅ SEGURO / BENÉFICO' },
  moderate:  { border: '#854d0e', bg: '#1c0f00', badge: '#d97706', label: '⚠️ MODERADO' },
  high:      { border: '#7f1d1d', bg: '#1a0000', badge: '#ef4444', label: '⚠️ ALTO RISCO EM EXCESSO' },
  very_high: { border: '#450a0a', bg: '#1a0000', badge: '#dc2626', label: '⛔ MUITO ALTO RISCO' },
  info:      { border: '#1e3a5f', bg: '#0a1628', badge: '#3b82f6', label: 'ℹ️ INFO' },
}

// ── Tooltip Portal ──────────────────────────────────────────────────────────
function TooltipPortal({ anchorRef, children, visible }) {
  const [pos, setPos] = useState({ top: 0, left: 0, placement: 'top' })
  const tipRef = useRef(null)

  useEffect(() => {
    if (!visible || !anchorRef.current) return

    const reposition = () => {
      const anchor = anchorRef.current.getBoundingClientRect()
      const tip = tipRef.current?.getBoundingClientRect()
      const vw = window.innerWidth
      const vh = window.innerHeight
      const W = tip ? tip.width : 340
      const H = tip ? tip.height : 200
      const GAP = 8

      // Prefer above; fall back to below
      let top, left, placement
      if (anchor.top - H - GAP > 10) {
        top = anchor.top - H - GAP
        placement = 'top'
      } else {
        top = anchor.bottom + GAP
        placement = 'bottom'
      }

      // Horizontal: try to center on anchor, clamp to viewport
      left = anchor.left + anchor.width / 2 - W / 2
      left = Math.max(8, Math.min(left, vw - W - 8))

      setPos({ top: top + window.scrollY, left, placement })
    }

    reposition()
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
    }
  }, [visible, anchorRef, children])

  if (!visible) return null

  return createPortal(
    <div
      ref={tipRef}
      style={{ position: 'absolute', top: pos.top, left: pos.left, zIndex: 9999, width: 340 }}
      className="pointer-events-none"
    >
      {children}
    </div>,
    document.body
  )
}

// ── Rich Tooltip Body ───────────────────────────────────────────────────────
function TooltipBody({ data }) {
  if (!data) return null
  const risk = data.risk || 'info'
  const style = RISK_STYLES[risk] || RISK_STYLES.info

  return (
    <div
      className="rounded-xl text-xs leading-relaxed shadow-2xl"
      style={{
        background: style.bg,
        border: `1px solid ${style.border}`,
        padding: '12px 14px',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <div className="font-bold text-amber-200 text-sm leading-tight mb-0.5">{data.title}</div>
          {data.risk && data.risk !== 'info' && (
            <span
              className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{ background: style.badge + '22', color: style.badge, border: `1px solid ${style.badge}44` }}
            >
              {style.label}
            </span>
          )}
        </div>
        {data.icon && <span className="text-xl flex-shrink-0">{data.icon}</span>}
      </div>

      {/* Sections (process tooltips) */}
      {data.sections?.map((sec, i) => (
        <div key={i} className="mb-2">
          <div className="font-semibold text-amber-400/90 mb-0.5">{sec.heading}</div>
          <div className="text-amber-200/60">{sec.text}</div>
        </div>
      ))}

      {/* Ingredient/molecule structured info */}
      {data.main_molecule && (
        <InfoRow label="Molécula principal" value={data.main_molecule} />
      )}
      {data.metabolic_pathway && (
        <InfoRow label="Via metabólica" value={data.metabolic_pathway} />
      )}
      {data.target_organ && (
        <InfoRow label="Órgão-alvo" value={data.target_organ} />
      )}
      {data.produced_by && (
        <InfoRow label="Produzido por" value={data.produced_by} />
      )}
      {data.in_blood && (
        <InfoRow label="No sangue" value={data.in_blood} />
      )}
      {data.system && (
        <InfoRow label="Sistema afetado" value={data.system} />
      )}
      {data.benefit_text && (
        <div className="mt-2 p-2 rounded-lg" style={{ background: '#052e1620', border: '1px solid #16653460' }}>
          <div className="text-green-400 font-semibold mb-0.5">✅ Benefício</div>
          <div className="text-green-300/70">{data.benefit_text}</div>
        </div>
      )}
      {data.benefit && !data.benefit_text && (
        <div className="mt-2 p-2 rounded-lg" style={{ background: '#052e1620', border: '1px solid #16653460' }}>
          <div className="text-green-400 font-semibold mb-0.5">✅ Benefício</div>
          <div className="text-green-300/70">{data.benefit}</div>
        </div>
      )}
      {data.risk_text && (
        <div className="mt-2 p-2 rounded-lg" style={{ background: '#7f1d1d20', border: '1px solid #ef444440' }}>
          <div className="text-red-400 font-semibold mb-0.5">⚠️ Risco</div>
          <div className="text-red-300/70">{data.risk_text}</div>
        </div>
      )}
      {data.ethanol_interaction && (
        <div className="mt-2 p-2 rounded-lg" style={{ background: '#78350f20', border: '1px solid #d9770640' }}>
          <div className="text-amber-400 font-semibold mb-0.5">🍺 Interação com etanol</div>
          <div className="text-amber-300/70">{data.ethanol_interaction}</div>
        </div>
      )}

      {/* Thresholds bar */}
      {data.thresholds && (data.thresholds.benefit || data.thresholds.toxic) && (
        <div className="mt-2 pt-2 border-t border-amber-900/30">
          <div className="text-[10px] text-amber-700 mb-1">LIMIAR DE CONCENTRAÇÃO</div>
          <div className="flex gap-3">
            {data.thresholds.benefit && (
              <div>
                <div className="text-green-400 text-[10px]">Benéfico ≥</div>
                <div className="text-green-300 font-mono font-semibold">{data.thresholds.benefit}</div>
              </div>
            )}
            {data.thresholds.toxic && (
              <div>
                <div className="text-red-400 text-[10px]">Tóxico ≥</div>
                <div className="text-red-300 font-mono font-semibold">{data.thresholds.toxic}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dose info */}
      {data.dose && (
        <div className="mt-2 pt-2 border-t border-amber-900/30">
          <span className="text-amber-700 text-[10px]">DOSE TÍPICA: </span>
          <span className="text-amber-400 font-mono text-[10px]">{data.dose}</span>
        </div>
      )}
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="mb-1.5">
      <span className="text-amber-600 text-[10px] uppercase tracking-wide font-semibold">{label}: </span>
      <span className="text-amber-300/70">{value}</span>
    </div>
  )
}

// ── Public Component ─────────────────────────────────────────────────────────
// Usage:
//   <Tooltip data={PROCESS_TOOLTIPS.mash_temp}>
//     <label>Temperatura</label>
//   </Tooltip>
//
//   <Tooltip data={tooltipData} iconOnly />  ← renders just the ❓ icon
//
export default function Tooltip({ data, children, iconOnly = false, delay = 220 }) {
  const [visible, setVisible] = useState(false)
  const anchorRef = useRef(null)
  const showTimer = useRef(null)
  const hideTimer = useRef(null)

  const show = useCallback(() => {
    clearTimeout(hideTimer.current)
    showTimer.current = setTimeout(() => setVisible(true), delay)
  }, [delay])

  const hide = useCallback(() => {
    clearTimeout(showTimer.current)
    hideTimer.current = setTimeout(() => setVisible(false), 80)
  }, [])

  useEffect(() => () => {
    clearTimeout(showTimer.current)
    clearTimeout(hideTimer.current)
  }, [])

  if (!data) return <>{children}</>

  const risk = data.risk || 'info'
  const iconChar = risk === 'very_high' ? '⛔'
    : risk === 'high'     ? '⚠️'
    : risk === 'moderate' ? '⚠️'
    : '❓'
  const iconColor = risk === 'safe'     ? '#16a34a'
    : risk === 'moderate' ? '#d97706'
    : risk === 'high' || risk === 'very_high' ? '#ef4444'
    : '#6b7280'

  return (
    <span className="inline-flex items-center gap-1 relative">
      {!iconOnly && children}
      <span
        ref={anchorRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        className="cursor-help select-none flex-shrink-0"
        style={{ color: iconColor, fontSize: '0.7rem', lineHeight: 1 }}
        aria-label="Mais informações"
      >
        {iconChar}
      </span>
      <TooltipPortal anchorRef={anchorRef} visible={visible}>
        <TooltipBody data={data} />
      </TooltipPortal>
    </span>
  )
}

// Convenience wrapper for just an inline label + icon
export function TooltipLabel({ label, tooltipData, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span>{label}</span>
      <Tooltip data={tooltipData} iconOnly />
    </span>
  )
}
