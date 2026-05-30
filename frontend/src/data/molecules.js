// Molecule registry — display metadata, colors, system mappings

export const MOLECULES = [
  // Core fermentation
  { id: 'ethanol',            name: 'Etanol',              formula: 'C₂H₅OH',        color: '#ef4444', classification: ['psicoativo', 'hepatotóxico'] },
  { id: 'acetaldehyde',       name: 'Acetaldeído',         formula: 'C₂H₄O',         color: '#f97316', classification: ['hepatotóxico', 'carcinogênico_grupo1'] },
  { id: 'diacetyl',           name: 'Diacetil',            formula: 'C₄H₆O₂',        color: '#6b7280', classification: ['off-flavor'] },
  { id: 'ethyl_acetate',      name: 'Acetato de Etila',    formula: 'C₄H₈O₂',        color: '#60a5fa', classification: ['éster'] },
  { id: 'isoamyl_acetate',    name: 'Acetato de Isoamila', formula: 'C₇H₁₄O₂',       color: '#818cf8', classification: ['éster'] },
  { id: 'isoamyl_alcohol',    name: 'Álcool Isoamílico',   formula: 'C₅H₁₂O',        color: '#f87171', classification: ['fusel', 'hepatotóxico'] },
  // Hop-derived
  { id: 'iso_alpha_acids',    name: 'Iso-alfa-ácidos',     formula: 'C₂₁H₃₀O₅',      color: '#84cc16', classification: ['cardioprotetor', 'anti-inflamatório'] },
  { id: 'xanthohumol',        name: 'Xanthumol',           formula: 'C₂₁H₂₂O₅',      color: '#f59e0b', classification: ['antioxidante', 'anticarcinogênico'] },
  { id: '8_prenylnaringenin', name: '8-Prenilnaringenina', formula: 'C₂₀H₂₀O₅',      color: '#e879f9', classification: ['fitoestrogênio', 'osteoprotetor'] },
  { id: 'myrcene',            name: 'Mirceno',             formula: 'C₁₀H₁₆',        color: '#22d3ee', classification: ['sedativo_leve', 'terpeno', 'GABA_A_leve'] },
  { id: 'linalool',           name: 'Linalool',            formula: 'C₁₀H₁₈O',       color: '#c4b5fd', classification: ['ansiolítico_leve', 'terpeno', 'GABA_A_modulador'] },
  { id: 'beta_caryophyllene', name: 'β-Cariofileno',       formula: 'C₁₅H₂₄',        color: '#86efac', classification: ['anti-inflamatório', 'endocannabinoide', 'CB2_agonista'] },
  // Malt polyphenols & nutrients
  { id: 'ferulic_acid',       name: 'Ácido Ferúlico',      formula: 'C₁₀H₁₀O₄',      color: '#fb923c', classification: ['antioxidante', 'neuroprotetor'] },
  { id: 'catechin',           name: 'Catequina',           formula: 'C₁₅H₁₄O₆',      color: '#34d399', classification: ['antioxidante', 'cardioprotetor'] },
  { id: 'beta_glucan',        name: 'Beta-Glucanas',       formula: 'β-(1,3/1,4)',    color: '#6ee7b7', classification: ['prebiótico', 'imunomodulador'] },
  { id: 'melanoidins',        name: 'Melanoidinas',        formula: 'N-heterocíclico', color: '#a16207', classification: ['antioxidante', 'prebiótico'] },
  // Vitamins & minerals
  { id: 'pyridoxine',         name: 'Vitamina B6',         formula: 'C₈H₁₁NO₃',      color: '#facc15', classification: ['nutricional', 'neuroprotetor'] },
  { id: 'folate',             name: 'Folato (B9)',          formula: 'C₁₉H₁₉N₇O₆',   color: '#a3e635', classification: ['nutricional', 'cardioprotetor'] },
  { id: 'orthosilicic_acid',  name: 'Silício Si(OH)₄',     formula: 'Si(OH)₄',        color: '#94a3b8', classification: ['osteoprotetor'] },
  // Herb molecules
  { id: 'thujone',            name: 'Thujone',             formula: 'C₁₀H₁₆O',       color: '#a855f7', classification: ['neurotóxico', 'psicoativo'] },
  { id: 'apigenin',           name: 'Apigenina',           formula: 'C₁₅H₁₀O₅',      color: '#fde68a', classification: ['ansiolítico_leve', 'antioxidante', 'GABA_A_modulador'] },
  { id: 'hesperidin',         name: 'Hesperidina',         formula: 'C₂₈H₃₄O₁₅',     color: '#fdba74', classification: ['cardioprotetor', 'vasodilatador'] },
  { id: 'gingerol',           name: '6-Gingerol',          formula: 'C₁₇H₂₆O₄',      color: '#fca5a5', classification: ['anti-inflamatório', 'antiemético'] },
  { id: 'rosmarinic_acid',    name: 'Ác. Rosmarínico',     formula: 'C₁₈H₁₆O₈',      color: '#6ee7b7', classification: ['neuroprotetor', 'antioxidante', 'Nrf2_ativador'] },
  { id: 'piperine',           name: 'Piperina',            formula: 'C₁₇H₁₉NO₃',     color: '#fbbf24', classification: ['biodisponibilidade', 'modulador_CYP'] },
  { id: 'anthocyanins',       name: 'Antocianinas',        formula: 'C₁₅H₁₁O⁺',      color: '#e879f9', classification: ['cardioprotetor', 'hipotensor'] },
  { id: 'rutin',              name: 'Rutina',              formula: 'C₂₇H₃₀O₁₆',     color: '#fde68a', classification: ['vasopretetor', 'antioxidante'] },
  { id: 'quercetin',          name: 'Quercetina',          formula: 'C₁₅H₁₀O₇',      color: '#fcd34d', classification: ['antioxidante', 'antiviral', 'imunomodulador'] },
  { id: 'vitamin_c',          name: 'Vitamina C',          formula: 'C₆H₈O₆',        color: '#fbbf24', classification: ['antioxidante', 'nutricional'] },
  { id: 'glycyrrhizin',       name: 'Glicirrizina',        formula: 'C₄₂H₆₂O₁₆',     color: '#fca5a5', classification: ['anti-inflamatório', 'endócrino_ativo'] },

  // ── NOVOS: Adaptógenos & Neuroprotetores ─────────────────────────────────────
  { id: 'withanolides',       name: 'Withanolídeos',       formula: 'C₂₈H₃₈O₆',      color: '#fbbf24', classification: ['adaptogênico', 'anti-cortisol', 'HPA_modulador'] },
  { id: 'rosavins',           name: 'Rosavinas',           formula: 'C₂₀H₂₈O₁₀',     color: '#f9a8d4', classification: ['adaptogênico', 'antidepressivo_leve', 'MAO_A_inibidor'] },
  { id: 'hericenones',        name: 'Hericenones',         formula: 'C₁₇H₂₄O₅',      color: '#d8b4fe', classification: ['neuroprotetor', 'NGF_indutor', 'neuroplasticidade'] },
  { id: 'bacosides',          name: 'Bacosídeos A+B',      formula: 'C₄₁H₆₈O₁₃',     color: '#7dd3fc', classification: ['neuroprotetor', 'AChE_inibidor', 'cognição'] },
  { id: 'ginkgo_flavonoids',  name: 'Flavonoides Ginkgo',  formula: 'C₃₀H₂₆O₁₂',     color: '#86efac', classification: ['neuroprotetor', 'vasodilatador_cerebral', 'antiagregante'] },
  { id: 'salidroside',        name: 'Salidrosídeo',        formula: 'C₁₄H₂₀O₇',      color: '#fbcfe8', classification: ['adaptogênico', 'cardioprotetor', 'anti-fadiga'] },

  // ── NOVOS: GABAérgicos / Sono ─────────────────────────────────────────────────
  { id: 'kavalactones',       name: 'Kavalactonas',        formula: 'C₁₅H₁₄O₃',      color: '#c084fc', classification: ['GABA_A_potenciador', 'ansiolítico_moderado', 'relaxante'] },
  { id: 'valeric_acid',       name: 'Ác. Valerênico',      formula: 'C₁₅H₂₂O₂',      color: '#a5b4fc', classification: ['GABA_A_potenciador', 'sedativo_moderado'] },
  { id: 'chrysin',            name: 'Crisina',             formula: 'C₁₅H₁₀O₄',      color: '#fde68a', classification: ['GABA_A_modulador', 'ansiolítico_leve', 'anti-aromatase'] },
  { id: 'l_theanine',         name: 'L-Teanina',           formula: 'C₇H₁₄N₂O₃',     color: '#6ee7b7', classification: ['GABAérgico', 'serotoninérgico', 'alfa_ondas', 'relaxante_sem_sedação'] },
  { id: 'hop_2mb2ol',         name: '2-Metil-3-buten-2-ol',formula: 'C₅H₁₀O',        color: '#93c5fd', classification: ['sedativo_leve', 'GABA_A_leve', 'lúpulo_metabólito'] },

  // ── NOVOS: SRS / Zero-Etanol ──────────────────────────────────────────────────
  { id: 'cbd',                name: 'CBD',                 formula: 'C₂₁H₃₀O₂',      color: '#4ade80', classification: ['CB1_parcial', 'CB2_agonista', 'ansiolítico', '5HT1A_agonista'] },
  { id: 'magnesium_glycinate', name: 'Magnésio Glicinato', formula: 'C₄H₈MgN₂O₄',    color: '#94a3b8', classification: ['NMDA_antagonista', 'relaxante_muscular', 'ansiolítico_leve'] },

  // ── NOVOS: Anti-inflamatórios avançados ──────────────────────────────────────
  { id: 'curcumin',           name: 'Curcumina',           formula: 'C₂₁H₂₀O₆',      color: '#fbbf24', classification: ['anti-inflamatório', 'NF-κB_inibidor', 'COX2_inibidor'] },
  { id: 'boswellic_acid',     name: 'Ácidos Boswélicos',   formula: 'C₃₀H₄₈O₄',      color: '#d4d4d4', classification: ['anti-inflamatório', '5LOX_inibidor', 'articulações'] },
  { id: 'astaxanthin',        name: 'Astaxantina',         formula: 'C₄₀H₅₂O₄',      color: '#fb923c', classification: ['antioxidante', 'carotenoide', 'anti-inflamatório'] },

  // ── NOVOS: Cardiovasculares ───────────────────────────────────────────────────
  { id: 'theobromine',        name: 'Teobromina',          formula: 'C₇H₈N₄O₂',      color: '#92400e', classification: ['vasodilatador', 'estimulante_leve', 'broncodilatador'] },
  { id: 'nitrate_beet',       name: 'Nitrato (→NO)',        formula: 'NO₃⁻',           color: '#f43f5e', classification: ['vasodilatador', 'óxido_nítrico', 'performance'] },
]

export const getMoleculeById = (id) => MOLECULES.find(m => m.id === id)

export const PHYSIO_SYSTEMS = {
  cardiovascular:   { name: 'Cardiovascular',      icon: '🫀', color: '#ec4899' },
  neural:           { name: 'Neural',              icon: '🧠', color: '#8b5cf6' },
  hepatic:          { name: 'Hepático',            icon: '🫁', color: '#ef4444' },
  osseous:          { name: 'Ósseo',               icon: '🦴', color: '#f59e0b' },
  microbiota:       { name: 'GI / Microbiota',     icon: '🦠', color: '#06b6d4' },
  metabolic:        { name: 'Metabólico',          icon: '⚡', color: '#10b981' },
  neuroprotection:  { name: 'Neuroproteção',       icon: '🔬', color: '#a78bfa' },
  sleep:            { name: 'Sono / GABA',         icon: '😴', color: '#818cf8' },
  immunity:         { name: 'Imunidade',           icon: '🛡️', color: '#34d399' },
  adaptogenic:      { name: 'Adaptogênico',        icon: '⚗️', color: '#fb923c' },
}

// Map profile keys → molecule IDs (for cross-component lookup)
export const PROFILE_KEY_TO_MOL = {
  // original
  ethanol_g_L:              'ethanol',
  acetaldehyde_mg_L:        'acetaldehyde',
  iso_alpha_acids_mg_L:     'iso_alpha_acids',
  xanthohumol_mg_L:         'xanthohumol',
  '8_prenylnaringenin_mg_L':'8_prenylnaringenin',
  ferulic_acid_mg_L:        'ferulic_acid',
  catechin_mg_L:            'catechin',
  silicon_mg_L:             'orthosilicic_acid',
  vitamin_b6_mg_L:          'pyridoxine',
  folate_mg_L:              'folate',
  diacetyl_mg_L:            'diacetyl',
  ethyl_acetate_mg_L:       'ethyl_acetate',
  isoamyl_acetate_mg_L:     'isoamyl_acetate',
  isoamyl_alcohol_mg_L:     'isoamyl_alcohol',
  thujone_mg_L:             'thujone',
  linalool_mg_L:            'linalool',
  apigenin_mg_L:            'apigenin',
  hesperidin_mg_L:          'hesperidin',
  gingerol_mg_L:            'gingerol',
  rosmarinic_acid_mg_L:     'rosmarinic_acid',
  piperine_mg_L:            'piperine',
  anthocyanins_mg_L:        'anthocyanins',
  vitamin_c_mg_L:           'vitamin_c',
  beta_glucan_mg_L:         'beta_glucan',
  melanoidins_mg_L:         'melanoidins',
  myrcene_mg_L:             'myrcene',
  beta_caryophyllene_mg_L:  'beta_caryophyllene',
  // new adaptogens
  withanolides_mg_L:        'withanolides',
  rosavins_mg_L:            'rosavins',
  hericenones_mg_L:         'hericenones',
  bacosides_mg_L:           'bacosides',
  ginkgo_flavonoids_mg_L:   'ginkgo_flavonoids',
  salidroside_mg_L:         'salidroside',
  // new GABAergic/sleep
  kavalactones_mg_L:        'kavalactones',
  valeric_acid_mg_L:        'valeric_acid',
  chrysin_mg_L:             'chrysin',
  l_theanine_mg_L:          'l_theanine',
  hop_2mb2ol_mg_L:          'hop_2mb2ol',
  // SRS / zero-ethanol
  cbd_mg_L:                 'cbd',
  magnesium_mg_L:           'magnesium_glycinate',
  // anti-inflammatory
  curcumin_mg_L:            'curcumin',
  boswellic_acid_mg_L:      'boswellic_acid',
  astaxanthin_mg_L:         'astaxanthin',
  // cardiovascular
  theobromine_mg_L:         'theobromine',
  nitrate_mg_L:             'nitrate_beet',
}
