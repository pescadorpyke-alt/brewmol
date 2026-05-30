import React, { useState } from 'react'
import Tooltip from './Tooltip'
import { MOLECULE_TOOLTIPS } from '../data/tooltips'

// ── System definitions ───────────────────────────────────────────────────────
const SYSTEMS = {
  cardiovascular: {
    label: 'Cardiovascular',
    icon: '🫀',
    color: '#ec4899',
    glow: 'rgba(236,72,153,0.12)',
    border: 'border-pink-900/50',
    bg: 'bg-pink-950/10',
    molecules: [
      { id: 'iso_alpha_acids',  label: 'Iso-α-ácidos',    key: 'iso_alpha_acids_mg_L',      unit: 'mg/L', dir: 'benefit' },
      { id: 'catechin',         label: 'Catequina',        key: 'catechin_mg_L',              unit: 'mg/L', dir: 'benefit' },
      { id: 'ferulic_acid',     label: 'Ác. Ferúlico',    key: 'ferulic_acid_mg_L',          unit: 'mg/L', dir: 'benefit' },
      { id: 'folate',           label: 'Folato',           key: 'folate_mg_L',                unit: 'mg/L', dir: 'benefit' },
      { id: 'pyridoxine',       label: 'Vitamina B6',      key: 'vitamin_b6_mg_L',            unit: 'mg/L', dir: 'benefit' },
      { id: 'xanthohumol',      label: 'Xanthumol',        key: 'xanthohumol_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'hesperidin',       label: 'Hesperidina',      key: 'hesperidin_mg_L',            unit: 'mg/L', dir: 'benefit' },
      { id: 'anthocyanins',     label: 'Antocianinas',     key: 'anthocyanins_mg_L',          unit: 'mg/L', dir: 'benefit' },
      { id: 'theobromine',      label: 'Teobromina',       key: 'theobromine_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'nitrate_beet',     label: 'Nitrato (→NO)',    key: 'nitrate_mg_L',               unit: 'mg/L', dir: 'benefit' },
      { id: 'ethanol',          label: 'Etanol',           key: 'ethanol_g_L',                unit: 'g/L',  dir: 'dual'    },
    ],
    score_fn: (p) => {
      const good = Math.min(p.iso_alpha_acids_mg_L / 50, 1) * 20
                 + Math.min(p.catechin_mg_L / 40, 1) * 15
                 + Math.min(p.ferulic_acid_mg_L / 4, 1) * 10
                 + Math.min(p.folate_mg_L / 0.1, 1) * 10
                 + Math.min(p.vitamin_b6_mg_L / 0.8, 1) * 8
                 + Math.min(p.xanthohumol_mg_L / 0.3, 1) * 8
                 + Math.min((p.hesperidin_mg_L || 0) / 1, 1) * 7
                 + Math.min((p.anthocyanins_mg_L || 0) / 5, 1) * 7
                 + Math.min((p.theobromine_mg_L || 0) / 5, 1) * 5
                 + Math.min((p.nitrate_mg_L || 0) / 10, 1) * 10
      const bad  = Math.min(p.ethanol_g_L / 60, 1) * 15
      return Math.max(0, Math.min(100, good - bad))
    },
  },

  neural: {
    label: 'Neural',
    icon: '🧠',
    color: '#8b5cf6',
    glow: 'rgba(139,92,246,0.12)',
    border: 'border-violet-900/50',
    bg: 'bg-violet-950/10',
    molecules: [
      { id: 'linalool',         label: 'Linalool',         key: 'linalool_mg_L',              unit: 'mg/L', dir: 'benefit' },
      { id: 'apigenin',         label: 'Apigenina',        key: 'apigenin_mg_L',              unit: 'mg/L', dir: 'benefit' },
      { id: 'pyridoxine',       label: 'Vitamina B6',      key: 'vitamin_b6_mg_L',            unit: 'mg/L', dir: 'benefit' },
      { id: 'rosmarinic_acid',  label: 'Ác. Rosmarínico',  key: 'rosmarinic_acid_mg_L',       unit: 'mg/L', dir: 'benefit' },
      { id: 'folate',           label: 'Folato',           key: 'folate_mg_L',                unit: 'mg/L', dir: 'benefit' },
      { id: 'myrcene',          label: 'Mirceno',          key: 'myrcene_mg_L',               unit: 'mg/L', dir: 'mild'    },
      { id: 'ethanol',          label: 'Etanol',           key: 'ethanol_g_L',                unit: 'g/L',  dir: 'harm'    },
      { id: 'acetaldehyde',     label: 'Acetaldeído',      key: 'acetaldehyde_mg_L',          unit: 'mg/L', dir: 'harm'    },
      { id: 'thujone',          label: 'Thujone',          key: 'thujone_mg_L',               unit: 'mg/L', dir: 'harm'    },
    ],
    score_fn: (p) => {
      const good = Math.min((p.linalool_mg_L || 0) / 5, 1) * 20
                 + Math.min((p.apigenin_mg_L || 0) / 2, 1) * 20
                 + Math.min(p.vitamin_b6_mg_L / 0.8, 1) * 20
                 + Math.min((p.rosmarinic_acid_mg_L || 0) / 1, 1) * 15
                 + Math.min(p.folate_mg_L / 0.1, 1) * 10
      const bad  = Math.min(p.ethanol_g_L / 50, 1) * 20
                 + Math.min(p.acetaldehyde_mg_L / 8, 1) * 15
                 + Math.min((p.thujone_mg_L || 0) / 0.5, 1) * 25
      return Math.max(0, Math.min(100, 55 + good - bad))
    },
  },

  hepatic: {
    label: 'Hepático',
    icon: '🫁',
    color: '#ef4444',
    glow: 'rgba(239,68,68,0.12)',
    border: 'border-red-900/50',
    bg: 'bg-red-950/10',
    molecules: [
      { id: 'xanthohumol',      label: 'Xanthumol',        key: 'xanthohumol_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'ferulic_acid',     label: 'Ác. Ferúlico',    key: 'ferulic_acid_mg_L',          unit: 'mg/L', dir: 'benefit' },
      { id: 'piperine',         label: 'Piperina',         key: 'piperine_mg_L',              unit: 'mg/L', dir: 'dual'    },
      { id: 'curcumin',         label: 'Curcumina',        key: 'curcumin_mg_L',              unit: 'mg/L', dir: 'benefit' },
      { id: 'folate',           label: 'Folato',           key: 'folate_mg_L',                unit: 'mg/L', dir: 'benefit' },
      { id: 'ethanol',          label: 'Etanol',           key: 'ethanol_g_L',                unit: 'g/L',  dir: 'harm'    },
      { id: 'acetaldehyde',     label: 'Acetaldeído',      key: 'acetaldehyde_mg_L',          unit: 'mg/L', dir: 'harm'    },
      { id: 'isoamyl_alcohol',  label: 'Álc. Isoamílico', key: 'isoamyl_alcohol_mg_L',       unit: 'mg/L', dir: 'harm'    },
    ],
    score_fn: (p) => {
      const good = Math.min(p.xanthohumol_mg_L / 0.3, 1) * 15
                 + Math.min(p.ferulic_acid_mg_L / 4, 1) * 15
                 + Math.min(p.folate_mg_L / 0.1, 1) * 10
                 + Math.min((p.curcumin_mg_L || 0) / 2, 1) * 10
      const bad  = Math.min(p.ethanol_g_L / 50, 1) * 35
                 + Math.min(p.acetaldehyde_mg_L / 8, 1) * 30
                 + Math.min(p.isoamyl_alcohol_mg_L / 300, 1) * 10
      return Math.max(0, Math.min(100, 65 - bad + good))
    },
  },

  osseous: {
    label: 'Ósseo',
    icon: '🦴',
    color: '#f59e0b',
    glow: 'rgba(245,158,11,0.12)',
    border: 'border-amber-900/50',
    bg: 'bg-amber-950/10',
    molecules: [
      { id: 'orthosilicic_acid',  label: 'Silício Si(OH)₄', key: 'silicon_mg_L',             unit: 'mg/L', dir: 'benefit' },
      { id: '8_prenylnaringenin', label: '8-PN',             key: '8_prenylnaringenin_mg_L',  unit: 'mg/L', dir: 'dual'    },
      { id: 'vitamin_c',          label: 'Vitamina C',       key: 'vitamin_c_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'rosmarinic_acid',    label: 'Ác. Rosmarínico',  key: 'rosmarinic_acid_mg_L',     unit: 'mg/L', dir: 'benefit' },
      { id: 'magnesium_glycinate',label: 'Magnésio',         key: 'magnesium_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'ethanol',            label: 'Etanol',           key: 'ethanol_g_L',              unit: 'g/L',  dir: 'harm'    },
    ],
    score_fn: (p) => {
      const good = Math.min(p.silicon_mg_L / 25, 1) * 40
                 + Math.min((p['8_prenylnaringenin_mg_L'] || 0) / 0.05, 1) * 15
                 + Math.min((p.vitamin_c_mg_L || 0) / 10, 1) * 20
                 + Math.min((p.magnesium_mg_L || 0) / 50, 1) * 10
      const bad  = Math.min(p.ethanol_g_L / 50, 1) * 20
      return Math.max(0, Math.min(100, 30 + good - bad))
    },
  },

  microbiota: {
    label: 'GI / Microbiota',
    icon: '🦠',
    color: '#06b6d4',
    glow: 'rgba(6,182,212,0.12)',
    border: 'border-cyan-900/50',
    bg: 'bg-cyan-950/10',
    molecules: [
      { id: 'beta_glucan',      label: 'Beta-Glucanas',    key: 'beta_glucan_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'catechin',         label: 'Catequina',        key: 'catechin_mg_L',              unit: 'mg/L', dir: 'benefit' },
      { id: 'iso_alpha_acids',  label: 'Iso-α-ácidos',    key: 'iso_alpha_acids_mg_L',       unit: 'mg/L', dir: 'benefit' },
      { id: 'ferulic_acid',     label: 'Ác. Ferúlico',    key: 'ferulic_acid_mg_L',          unit: 'mg/L', dir: 'benefit' },
      { id: 'melanoidins',      label: 'Melanoidinas',     key: 'melanoidins_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'gingerol',         label: 'Gingerol',         key: 'gingerol_mg_L',              unit: 'mg/L', dir: 'benefit' },
      { id: 'beta_caryophyllene', label: 'β-Cariofileno', key: 'beta_caryophyllene_mg_L',    unit: 'mg/L', dir: 'benefit' },
      { id: 'quercetin',        label: 'Quercetina',       key: 'quercetin_mg_L',             unit: 'mg/L', dir: 'benefit' },
    ],
    score_fn: (p) => Math.min(100,
      Math.min((p.beta_glucan_mg_L || 0) / 500, 1) * 30
      + Math.min(p.catechin_mg_L / 40, 1) * 25
      + Math.min(p.iso_alpha_acids_mg_L / 50, 1) * 20
      + Math.min(p.ferulic_acid_mg_L / 4, 1) * 15
      + Math.min((p.melanoidins_mg_L || 0) / 100, 1) * 10
    ),
  },

  metabolic: {
    label: 'Metabólico',
    icon: '⚡',
    color: '#10b981',
    glow: 'rgba(16,185,129,0.12)',
    border: 'border-emerald-900/50',
    bg: 'bg-emerald-950/10',
    molecules: [
      { id: 'iso_alpha_acids',  label: 'Iso-α-ácidos',    key: 'iso_alpha_acids_mg_L',       unit: 'mg/L', dir: 'benefit' },
      { id: 'piperine',         label: 'Piperina',         key: 'piperine_mg_L',              unit: 'mg/L', dir: 'benefit' },
      { id: 'gingerol',         label: 'Gingerol',         key: 'gingerol_mg_L',              unit: 'mg/L', dir: 'benefit' },
      { id: 'curcumin',         label: 'Curcumina',        key: 'curcumin_mg_L',              unit: 'mg/L', dir: 'benefit' },
      { id: 'astaxanthin',      label: 'Astaxantina',      key: 'astaxanthin_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'glucose',          label: 'Glicose residual', key: 'glucose_g_L',                unit: 'g/L',  dir: 'dual'    },
      { id: '8_prenylnaringenin', label: '8-PN (endócrino)', key: '8_prenylnaringenin_mg_L',  unit: 'mg/L', dir: 'dual'    },
    ],
    score_fn: (p) => {
      const good = Math.min(p.iso_alpha_acids_mg_L / 50, 1) * 35
                 + Math.min((p.piperine_mg_L || 0) / 1, 1) * 20
                 + Math.min((p.gingerol_mg_L || 0) / 2, 1) * 20
                 + Math.min((p.curcumin_mg_L || 0) / 2, 1) * 15
                 + Math.min((p.astaxanthin_mg_L || 0) / 1, 1) * 10
      const bad  = Math.min((p.glucose_g_L || 0) / 10, 1) * 10
      return Math.max(0, Math.min(100, 35 + good - bad))
    },
  },

  // ── Novos 4 sistemas ──────────────────────────────────────────────────────────
  neuroprotection: {
    label: 'Neuroproteção',
    icon: '🔬',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.12)',
    border: 'border-purple-900/50',
    bg: 'bg-purple-950/10',
    molecules: [
      { id: 'hericenones',      label: 'Hericenones (NGF)',   key: 'hericenones_mg_L',       unit: 'mg/L', dir: 'benefit' },
      { id: 'bacosides',        label: 'Bacosídeos (AChE↓)',  key: 'bacosides_mg_L',         unit: 'mg/L', dir: 'benefit' },
      { id: 'rosmarinic_acid',  label: 'Ác. Rosmarínico',     key: 'rosmarinic_acid_mg_L',   unit: 'mg/L', dir: 'benefit' },
      { id: 'ginkgo_flavonoids',label: 'Ginkgo Flavonoides',  key: 'ginkgo_flavonoids_mg_L', unit: 'mg/L', dir: 'benefit' },
      { id: 'rosavins',         label: 'Rosavinas (Rhodiola)',key: 'rosavins_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'astaxanthin',      label: 'Astaxantina',         key: 'astaxanthin_mg_L',       unit: 'mg/L', dir: 'benefit' },
      { id: 'curcumin',         label: 'Curcumina',           key: 'curcumin_mg_L',          unit: 'mg/L', dir: 'benefit' },
      { id: 'ethanol',          label: 'Etanol (neurotóxico)',key: 'ethanol_g_L',             unit: 'g/L',  dir: 'harm'    },
      { id: 'acetaldehyde',     label: 'Acetaldeído',         key: 'acetaldehyde_mg_L',      unit: 'mg/L', dir: 'harm'    },
    ],
    score_fn: (p) => {
      const good = Math.min((p.hericenones_mg_L || 0) / 2, 1) * 25
                 + Math.min((p.bacosides_mg_L || 0) / 2, 1) * 20
                 + Math.min((p.rosmarinic_acid_mg_L || 0) / 1, 1) * 15
                 + Math.min((p.ginkgo_flavonoids_mg_L || 0) / 1, 1) * 15
                 + Math.min((p.rosavins_mg_L || 0) / 1, 1) * 10
                 + Math.min((p.astaxanthin_mg_L || 0) / 0.5, 1) * 10
                 + Math.min((p.curcumin_mg_L || 0) / 2, 1) * 5
      const bad  = Math.min(p.ethanol_g_L / 40, 1) * 25
                 + Math.min(p.acetaldehyde_mg_L / 5, 1) * 15
      return Math.max(0, Math.min(100, 20 + good - bad))
    },
  },

  sleep: {
    label: 'Sono / GABA',
    icon: '😴',
    color: '#818cf8',
    glow: 'rgba(129,140,248,0.12)',
    border: 'border-indigo-900/50',
    bg: 'bg-indigo-950/10',
    molecules: [
      { id: 'kavalactones',     label: 'Kavalactonas',        key: 'kavalactones_mg_L',      unit: 'mg/L', dir: 'benefit' },
      { id: 'valeric_acid',     label: 'Ác. Valerênico',     key: 'valeric_acid_mg_L',      unit: 'mg/L', dir: 'benefit' },
      { id: 'chrysin',          label: 'Crisina (Passiflora)',key: 'chrysin_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'l_theanine',       label: 'L-Teanina',           key: 'l_theanine_mg_L',        unit: 'mg/L', dir: 'benefit' },
      { id: 'apigenin',         label: 'Apigenina',           key: 'apigenin_mg_L',          unit: 'mg/L', dir: 'benefit' },
      { id: 'linalool',         label: 'Linalool',            key: 'linalool_mg_L',          unit: 'mg/L', dir: 'benefit' },
      { id: 'myrcene',          label: 'Mirceno',             key: 'myrcene_mg_L',           unit: 'mg/L', dir: 'mild'    },
      { id: 'hop_2mb2ol',       label: '2-MB2OL (lúpulo)',   key: 'hop_2mb2ol_mg_L',        unit: 'mg/L', dir: 'mild'    },
      { id: 'ethanol',          label: 'Etanol (disruptivo)',  key: 'ethanol_g_L',            unit: 'g/L',  dir: 'dual'    },
    ],
    score_fn: (p) => {
      const good = Math.min((p.kavalactones_mg_L || 0) / 30, 1) * 30
                 + Math.min((p.valeric_acid_mg_L || 0) / 2, 1) * 20
                 + Math.min((p.chrysin_mg_L || 0) / 2, 1) * 15
                 + Math.min((p.l_theanine_mg_L || 0) / 10, 1) * 15
                 + Math.min((p.apigenin_mg_L || 0) / 2, 1) * 10
                 + Math.min((p.linalool_mg_L || 0) / 3, 1) * 10
      // etanol: induz sono mas fragmenta REM
      const ethEffect = Math.min(p.ethanol_g_L / 20, 1)
      const ethScore = ethEffect > 0.5 ? -(ethEffect - 0.5) * 30 : ethEffect * 10
      return Math.max(0, Math.min(100, 20 + good + ethScore))
    },
  },

  immunity: {
    label: 'Imunidade',
    icon: '🛡️',
    color: '#34d399',
    glow: 'rgba(52,211,153,0.12)',
    border: 'border-green-900/50',
    bg: 'bg-green-950/10',
    molecules: [
      { id: 'beta_glucan',      label: 'Beta-Glucanas',       key: 'beta_glucan_mg_L',       unit: 'mg/L', dir: 'benefit' },
      { id: 'quercetin',        label: 'Quercetina',          key: 'quercetin_mg_L',         unit: 'mg/L', dir: 'benefit' },
      { id: 'rutin',            label: 'Rutina',              key: 'rutin_mg_L',             unit: 'mg/L', dir: 'benefit' },
      { id: 'astaxanthin',      label: 'Astaxantina',         key: 'astaxanthin_mg_L',       unit: 'mg/L', dir: 'benefit' },
      { id: 'vitamin_c',        label: 'Vitamina C',          key: 'vitamin_c_mg_L',         unit: 'mg/L', dir: 'benefit' },
      { id: 'catechin',         label: 'Catequina',           key: 'catechin_mg_L',          unit: 'mg/L', dir: 'benefit' },
      { id: 'beta_caryophyllene', label: 'β-Cariofileno (CB2)',key: 'beta_caryophyllene_mg_L',unit: 'mg/L', dir: 'benefit' },
      { id: 'ethanol',          label: 'Etanol (imunossupressor)',key: 'ethanol_g_L',         unit: 'g/L',  dir: 'harm'    },
    ],
    score_fn: (p) => {
      const good = Math.min((p.beta_glucan_mg_L || 0) / 300, 1) * 30
                 + Math.min((p.quercetin_mg_L || 0) / 3, 1) * 20
                 + Math.min((p.astaxanthin_mg_L || 0) / 0.5, 1) * 15
                 + Math.min((p.vitamin_c_mg_L || 0) / 10, 1) * 15
                 + Math.min(p.catechin_mg_L / 30, 1) * 10
                 + Math.min((p.beta_caryophyllene_mg_L || 0) / 2, 1) * 10
      const bad  = Math.min(p.ethanol_g_L / 40, 1) * 20
      return Math.max(0, Math.min(100, 20 + good - bad))
    },
  },

  adaptogenic: {
    label: 'Adaptogênico',
    icon: '⚗️',
    color: '#fb923c',
    glow: 'rgba(251,146,60,0.12)',
    border: 'border-orange-900/50',
    bg: 'bg-orange-950/10',
    molecules: [
      { id: 'withanolides',     label: 'Withanolídeos (HPA↓)',key: 'withanolides_mg_L',       unit: 'mg/L', dir: 'benefit' },
      { id: 'rosavins',         label: 'Rosavinas (MAO-A↓)',  key: 'rosavins_mg_L',           unit: 'mg/L', dir: 'benefit' },
      { id: 'salidroside',      label: 'Salidrosídeo',        key: 'salidroside_mg_L',        unit: 'mg/L', dir: 'benefit' },
      { id: 'magnesium_glycinate', label: 'Magnésio (NMDA↓)', key: 'magnesium_mg_L',         unit: 'mg/L', dir: 'benefit' },
      { id: 'l_theanine',       label: 'L-Teanina',           key: 'l_theanine_mg_L',        unit: 'mg/L', dir: 'benefit' },
      { id: 'piperine',         label: 'Piperina (biodispon.)',key: 'piperine_mg_L',          unit: 'mg/L', dir: 'mild'    },
    ],
    score_fn: (p) => Math.min(100,
      Math.min((p.withanolides_mg_L || 0) / 3, 1) * 35
      + Math.min((p.rosavins_mg_L || 0) / 2, 1) * 25
      + Math.min((p.salidroside_mg_L || 0) / 1, 1) * 15
      + Math.min((p.magnesium_mg_L || 0) / 30, 1) * 15
      + Math.min((p.l_theanine_mg_L || 0) / 10, 1) * 10
    ),
  },
}

// ── Grouping for the selector grid ───────────────────────────────────────────
const SYSTEM_GROUPS = [
  { label: 'Base', keys: ['cardiovascular', 'neural', 'hepatic', 'osseous', 'microbiota', 'metabolic'] },
  { label: 'Avançado', keys: ['neuroprotection', 'sleep', 'immunity', 'adaptogenic'] },
]

// ── Score helpers ─────────────────────────────────────────────────────────────
const scoreColor = (s) =>
  s >= 65 ? '#22c55e' : s >= 40 ? '#eab308' : '#ef4444'

const scoreLabel = (s) =>
  s >= 65 ? 'Favorável' : s >= 40 ? 'Moderado' : 'Desfavorável'

const dirStyle = (dir) => ({
  benefit: { dot: '#22c55e', label: 'Benéfico' },
  harm:    { dot: '#ef4444', label: 'Prejudicial' },
  dual:    { dot: '#60a5fa', label: 'Dual (dose-dependente)' },
  mild:    { dot: '#eab308', label: 'Neutro/Leve' },
}[dir] || { dot: '#6b7280', label: '' })

// ── Molecule row ──────────────────────────────────────────────────────────────
function MolRow({ mol, profile }) {
  const raw = profile[mol.key]
  const val = typeof raw === 'number' ? raw : null
  const tip = MOLECULE_TOOLTIPS[mol.id]
  const ds  = dirStyle(mol.dir)
  const hasValue = val !== null && val !== undefined && val > 0

  const fmt = (v) =>
    v === null ? '—'
    : v < 0.0001 ? v.toExponential(2)
    : v < 0.001  ? v.toFixed(5)
    : v < 0.1    ? v.toFixed(4)
    : v < 10     ? v.toFixed(3)
    : v.toFixed(1)

  return (
    <div className={`flex items-center justify-between py-1.5 px-2 rounded-lg mb-1 transition-colors ${
      hasValue ? 'bg-black/20' : 'opacity-30'
    }`}>
      <div className="flex items-center gap-2 min-w-0">
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: ds.dot }} />
        <span className="text-xs text-amber-300/80 truncate">{mol.label}</span>
        {tip && (
          <Tooltip data={{ ...tip, risk: mol.dir === 'harm' ? 'high' : mol.dir === 'dual' ? 'moderate' : 'safe' }} iconOnly delay={180}>
            <span />
          </Tooltip>
        )}
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
        <span className="font-mono text-xs font-semibold text-amber-400">
          {hasValue ? fmt(val) : '—'}
        </span>
        {hasValue && <span className="text-[10px] text-amber-700">{mol.unit}</span>}
      </div>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function PhysioPanel({ profile }) {
  const [active, setActive] = useState('cardiovascular')
  const [activeGroup, setActiveGroup] = useState(0)

  if (!profile) return (
    <div className="flex items-center justify-center h-32 text-amber-900/60 text-sm">
      Execute uma simulação para ver o painel fisiológico
    </div>
  )

  const scores = Object.fromEntries(
    Object.entries(SYSTEMS).map(([k, s]) => [k, Math.round(s.score_fn(profile))])
  )
  const sys   = SYSTEMS[active]
  const score = scores[active]
  const sColor = scoreColor(score)

  const displayKeys = SYSTEM_GROUPS[activeGroup].keys

  return (
    <div>
      {/* ── Group tabs ── */}
      <div className="flex gap-2 mb-3">
        {SYSTEM_GROUPS.map((g, i) => (
          <button key={i} onClick={() => { setActiveGroup(i); setActive(SYSTEM_GROUPS[i].keys[0]) }}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all border ${
              activeGroup === i
                ? 'bg-amber-700/40 text-amber-200 border-amber-600'
                : 'bg-black/20 text-amber-700 border-amber-900/30 hover:border-amber-700/50'
            }`}>
            {g.label}
          </button>
        ))}
      </div>

      {/* ── System grid ── */}
      <div className={`grid gap-2 mb-5 ${displayKeys.length <= 6 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {displayKeys.map((key) => {
          const s  = SYSTEMS[key]
          const sc = scores[key]
          const sc_color = scoreColor(sc)
          const isActive = key === active
          return (
            <button key={key} onClick={() => setActive(key)}
              className={`rounded-xl p-2.5 text-center transition-all border ${
                isActive ? s.border : 'border-transparent hover:border-amber-900/40'
              }`}
              style={isActive ? { background: s.glow, boxShadow: `0 0 12px ${s.glow}` } : {}}>
              <div className="text-xl mb-1">{s.icon}</div>
              <div className="text-[10px] font-semibold text-amber-300/80 leading-tight mb-1">{s.label}</div>
              <div className="h-1 bg-black/30 rounded-full overflow-hidden mb-1">
                <div className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${sc}%`, background: sc_color }} />
              </div>
              <div className="text-[10px] font-mono font-bold" style={{ color: sc_color }}>{sc}%</div>
            </button>
          )
        })}
      </div>

      {/* ── Active system detail ── */}
      <div className={`rounded-xl border ${sys.border} p-4 transition-all`} style={{ background: sys.glow }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{sys.icon}</span>
            <div>
              <div className="font-bold text-sm" style={{ color: sys.color }}>{sys.label}</div>
              <div className="text-[11px]" style={{ color: sColor }}>{scoreLabel(score)}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-2xl font-bold" style={{ color: sColor }}>{score}</div>
            <div className="text-[10px] text-amber-700">/ 100</div>
          </div>
        </div>

        {/* Score bar */}
        <div className="h-2 bg-black/30 rounded-full overflow-hidden mb-4">
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${score}%`, background: `linear-gradient(90deg, ${sColor}88, ${sColor})` }} />
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mb-3 text-[10px]">
          {[
            { dir: 'benefit', label: 'Benéfico' },
            { dir: 'harm',    label: 'Prejudicial' },
            { dir: 'dual',    label: 'Dual' },
            { dir: 'mild',    label: 'Neutro' },
          ].map(({ dir, label }) => (
            <div key={dir} className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ background: dirStyle(dir).dot }} />
              <span className="text-amber-700">{label}</span>
            </div>
          ))}
        </div>

        {/* Molecule list */}
        <div className="max-h-72 overflow-y-auto pr-1">
          {['benefit', 'dual', 'mild', 'harm'].map(dir => {
            const mols = sys.molecules.filter(m => m.dir === dir)
            if (!mols.length) return null
            return (
              <div key={dir}>
                {mols.map(mol => (
                  <MolRow key={mol.id + mol.key} mol={mol} profile={profile} />
                ))}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Overall summary ── */}
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        {[
          { label: 'Melhor sistema', val: Object.entries(scores).sort((a, b) => b[1] - a[1])[0] },
          { label: 'Atenção',        val: Object.entries(scores).sort((a, b) => a[1] - b[1])[0] },
        ].map(({ label, val: [key, sc] }) => (
          <div key={label} className="bg-black/20 rounded-lg p-2 border border-amber-900/20">
            <div className="text-amber-700 mb-1">{label}</div>
            <div className="flex items-center gap-2">
              <span>{SYSTEMS[key].icon}</span>
              <span className="text-amber-300 font-medium">{SYSTEMS[key].label}</span>
              <span className="font-mono ml-auto" style={{ color: scoreColor(sc) }}>{sc}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
