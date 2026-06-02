import React, { useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from 'recharts'
import { MOLECULES } from '../data/molecules'

const MOLECULE_GROUPS = {
  fermentation: {
    label: 'Fermentação',
    keys: [
      { key: 'ethanol_g_L',         label: 'Etanol (g/L)',           color: '#ef4444', yAxis: 'left' },
      { key: 'acetaldehyde_mg_L',   label: 'Acetaldeído (mg/L)',      color: '#f97316', yAxis: 'right' },
      { key: 'diacetyl_mg_L',       label: 'Diacetil (mg/L)',         color: '#6b7280', yAxis: 'right' },
      { key: 'biomass_g_L',         label: 'Biomassa (g/L)',          color: '#84cc16', yAxis: 'right' },
    ]
  },
  esters: {
    label: 'Ésteres & Fusel',
    keys: [
      { key: 'ethyl_acetate_mg_L',   label: 'Acetato de Etila (mg/L)',  color: '#60a5fa', yAxis: 'left' },
      { key: 'isoamyl_acetate_mg_L', label: 'Acetato de Isoamila (mg/L)', color: '#818cf8', yAxis: 'right' },
      { key: 'isoamyl_alcohol_mg_L', label: 'Álcool Isoamílico (mg/L)',  color: '#f87171', yAxis: 'left' },
    ]
  },
  sugars: {
    label: 'Açúcares',
    keys: [
      { key: 'glucose_g_L',  label: 'Glicose (g/L)',  color: '#facc15', yAxis: 'left' },
      { key: 'maltose_g_L',  label: 'Maltose (g/L)',  color: '#fb923c', yAxis: 'left' },
    ]
  },
  bioactive: {
    label: 'Lúpulo & Polifenóis',
    keys: [
      { key: 'iso_alpha_acids_mg_L', label: 'Iso-alfa-ácidos (mg/L)', color: '#84cc16', yAxis: 'left' },
      { key: 'xanthohumol_mg_L',     label: 'Xanthumol (mg/L)',        color: '#f59e0b', yAxis: 'right' },
      { key: 'ferulic_acid_mg_L',    label: 'Ácido Ferúlico (mg/L)',   color: '#fb923c', yAxis: 'right' },
      { key: 'catechin_mg_L',        label: 'Catequina (mg/L)',         color: '#34d399', yAxis: 'left' },
      { key: 'melanoidins_mg_L',     label: 'Melanoidinas (mg/L)',      color: '#a16207', yAxis: 'left' },
      { key: 'beta_glucan_mg_L',     label: 'Beta-Glucanas (mg/L)',     color: '#6ee7b7', yAxis: 'left' },
    ]
  },
  herbs: {
    label: 'Ervas & Adjuntos',
    keys: [
      { key: 'linalool_mg_L',           label: 'Linalool (mg/L)',          color: '#c4b5fd', yAxis: 'left' },
      { key: 'apigenin_mg_L',           label: 'Apigenina (mg/L)',          color: '#fde68a', yAxis: 'right' },
      { key: 'hesperidin_mg_L',         label: 'Hesperidina (mg/L)',        color: '#fdba74', yAxis: 'right' },
      { key: 'gingerol_mg_L',           label: '6-Gingerol (mg/L)',         color: '#fca5a5', yAxis: 'right' },
      { key: 'rosmarinic_acid_mg_L',    label: 'Ác. Rosmarínico (mg/L)',    color: '#6ee7b7', yAxis: 'left' },
      { key: 'beta_caryophyllene_mg_L', label: 'β-Cariofileno (mg/L)',      color: '#86efac', yAxis: 'right' },
      { key: 'anthocyanins_mg_L',       label: 'Antocianinas (mg/L)',       color: '#e879f9', yAxis: 'left' },
      { key: 'myrcene_mg_L',            label: 'Mirceno (mg/L)',            color: '#22d3ee', yAxis: 'right' },
    ]
  },
  vitamins: {
    label: 'Vitaminas & Minerais',
    keys: [
      { key: 'vitamin_b6_mg_L', label: 'Vitamina B6 (mg/L)', color: '#facc15', yAxis: 'left' },
      { key: 'folate_mg_L',     label: 'Folato (mg/L)',       color: '#a3e635', yAxis: 'right' },
      { key: 'silicon_mg_L',   label: 'Silício (mg/L)',       color: '#94a3b8', yAxis: 'left' },
      { key: 'vitamin_c_mg_L', label: 'Vitamina C (mg/L)',    color: '#fbbf24', yAxis: 'right' },
    ]
  },
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-2 border border-surface-line rounded-lg p-3 text-xs shadow-raised">
      <p className="text-amber-400 font-mono mb-2 tnum">{label}h de fermentação</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-stone-400">{p.name}:</span>
          <span className="text-stone-200 font-mono font-semibold">
            {typeof p.value === 'number' ? p.value.toFixed(4).replace(/\.?0+$/, '') : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function MolecularChart({ data }) {
  const [activeGroup, setActiveGroup] = useState('fermentation')

  if (!data) return (
    <div className="flex items-center justify-center h-64 text-stone-600 text-sm">
      Execute uma simulação para ver os gráficos
    </div>
  )

  const timeKey = 'time_hr'
  const timeData = data[timeKey] || []

  // Build flat data for recharts
  const chartData = timeData.map((t, i) => {
    const point = { t: parseFloat(t.toFixed(1)) }
    for (const group of Object.values(MOLECULE_GROUPS)) {
      for (const { key } of group.keys) {
        if (data[key]) point[key] = data[key][i] ?? null
      }
    }
    return point
  })

  const group = MOLECULE_GROUPS[activeGroup]
  const hasRightAxis = group.keys.some(k => k.yAxis === 'right')

  // Only render lines that have actual data
  const activeKeys = group.keys.filter(({ key }) => data[key])

  return (
    <div>
      {/* Group selector */}
      <div className="flex flex-wrap gap-2 mb-4">
        {Object.entries(MOLECULE_GROUPS).map(([key, g]) => (
          <button key={key} onClick={() => setActiveGroup(key)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-colors duration-200 border cursor-pointer ${activeGroup === key
              ? 'bg-accent/12 text-accent border-accent/40'
              : 'bg-surface-1 text-stone-500 border-surface-line hover:text-stone-300'
            }`}>
            {g.label}
          </button>
        ))}
      </div>

      {activeKeys.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-stone-600 text-sm border border-surface-line rounded-xl">
          Nenhum dado para este grupo na receita atual
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1c1c20" />
            <XAxis
              dataKey="t"
              label={{ value: 'Tempo (horas)', position: 'insideBottom', offset: -2, fill: '#6b6862', fontSize: 11 }}
              tick={{ fontSize: 10, fill: '#8a857d' }}
              tickFormatter={v => `${v}h`}
            />
            <YAxis yAxisId="left" tick={{ fontSize: 10, fill: '#8a857d' }} width={45}
              tickFormatter={v => v > 1 ? v.toFixed(1) : v.toFixed(3)} />
            {hasRightAxis && (
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: '#8a857d' }} width={45}
                tickFormatter={v => v > 1 ? v.toFixed(1) : v.toFixed(3)} />
            )}
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11, color: '#8a857d' }} />
            {activeKeys.map(({ key, label, color, yAxis }) => (
              <Line
                key={key}
                yAxisId={yAxis || 'left'}
                type="monotone"
                dataKey={key}
                name={label}
                stroke={color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
