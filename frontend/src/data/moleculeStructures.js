// 2D structure data for molecules — SMILES + approx. molar mass.
// Molecules absent here (polymers, ion mixtures, terpenoid classes) fall back
// to a formula/composition card in the viewer.

export const MOLECULE_STRUCTURES = {
  // ── Fermentation ──────────────────────────────────────────────
  ethanol:            { smiles: 'CCO',                                molarMass: 46.07 },
  acetaldehyde:       { smiles: 'CC=O',                               molarMass: 44.05 },
  diacetyl:           { smiles: 'CC(=O)C(C)=O',                       molarMass: 86.09 },
  ethyl_acetate:      { smiles: 'CCOC(C)=O',                          molarMass: 88.11 },
  isoamyl_acetate:    { smiles: 'CC(C)CCOC(C)=O',                     molarMass: 130.18 },
  isoamyl_alcohol:    { smiles: 'CC(C)CCO',                           molarMass: 88.15 },

  // ── Hop-derived ───────────────────────────────────────────────
  xanthohumol:        { smiles: 'CC(C)=CCc1c(O)cc(OC)c(C(=O)/C=C/c2ccc(O)cc2)c1O', molarMass: 354.40 },
  myrcene:            { smiles: 'C=CC(=C)CCC=C(C)C',                  molarMass: 136.23 },
  linalool:           { smiles: 'CC(C)=CCCC(C)(O)C=C',               molarMass: 154.25 },
  '8_prenylnaringenin': { smiles: 'CC(C)=CCc1c(O)cc(O)c2c1OC(c1ccc(O)cc1)CC2=O', molarMass: 340.37 },
  hop_2mb2ol:         { smiles: 'CC(C)(O)C=C',                        molarMass: 86.13 },

  // ── Malt polyphenols & nutrients ──────────────────────────────
  ferulic_acid:       { smiles: 'COc1cc(/C=C/C(=O)O)ccc1O',          molarMass: 194.18 },
  catechin:           { smiles: 'O[C@@H]1Cc2c(O)cc(O)cc2O[C@H]1c1ccc(O)c(O)c1', molarMass: 290.27 },
  pyridoxine:         { smiles: 'Cc1ncc(CO)c(CO)c1O',               molarMass: 169.18 },
  folate:             { smiles: 'Nc1nc2ncc(CNc3ccc(C(=O)N[C@@H](CCC(=O)O)C(=O)O)cc3)nc2c(=O)[nH]1', molarMass: 441.40 },

  // ── Herb molecules ────────────────────────────────────────────
  apigenin:           { smiles: 'O=c1cc(-c2ccc(O)cc2)oc2cc(O)cc(O)c12', molarMass: 270.24 },
  gingerol:           { smiles: 'CCCCC[C@@H](O)CC(=O)CCc1ccc(O)c(OC)c1', molarMass: 294.39 },
  rosmarinic_acid:    { smiles: 'O=C(O)[C@@H](Cc1ccc(O)c(O)c1)OC(=O)/C=C/c1ccc(O)c(O)c1', molarMass: 360.31 },
  piperine:           { smiles: 'O=C(/C=C/C=C/c1ccc2c(c1)OCO2)N1CCCCC1', molarMass: 285.34 },
  quercetin:          { smiles: 'O=c1c(O)c(-c2ccc(O)c(O)c2)oc2cc(O)cc(O)c12', molarMass: 302.24 },
  vitamin_c:          { smiles: 'OC[C@@H](O)[C@@H]1OC(=O)C(O)=C1O',  molarMass: 176.12 },

  // ── Adaptogens / neuroprotective ──────────────────────────────
  salidroside:        { smiles: 'OC[C@H]1O[C@@H](OCCc2ccc(O)cc2)[C@H](O)[C@@H](O)[C@@H]1O', molarMass: 300.30 },

  // ── GABAergic / sleep ─────────────────────────────────────────
  // Kavalactonas é uma classe — exibimos a kavaína como representante.
  kavalactones:       { smiles: 'COC1=CC(=O)O[C@@H](/C=C/c2ccccc2)C1', molarMass: 230.26, note: 'Estrutura representante: kavaína (principal kavalactona)' },
  chrysin:            { smiles: 'O=c1cc(-c2ccccc2)oc2cc(O)cc(O)c12',  molarMass: 254.24 },
  l_theanine:         { smiles: 'CCNC(=O)CC[C@H](N)C(=O)O',           molarMass: 174.20 },

  // ── SRS / zero-ethanol ────────────────────────────────────────
  cbd:                { smiles: 'CCCCCc1cc(O)c([C@@H]2C=C(C)CC[C@H]2C(=C)C)c(O)c1', molarMass: 314.46 },

  // ── Anti-inflammatory ─────────────────────────────────────────
  curcumin:           { smiles: 'COc1cc(/C=C/C(=O)CC(=O)/C=C/c2ccc(O)c(OC)c2)ccc1O', molarMass: 368.38 },

  // ── Cardiovascular ────────────────────────────────────────────
  theobromine:        { smiles: 'Cn1cnc2c1c(=O)[nH]c(=O)n2C',         molarMass: 180.16 },
  nitrate_beet:       { smiles: '[O-][N+](=O)[O-]',                   molarMass: 62.00, note: 'Íon nitrato — convertido em óxido nítrico (NO) in vivo' },
}

export const getStructure = (id) => MOLECULE_STRUCTURES[id] || null
