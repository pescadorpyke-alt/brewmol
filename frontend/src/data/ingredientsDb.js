// Full ingredient database — mirrors backend ingredients_extended.json
// Used by RecipeBuilder for selection UI and tooltip lookups

const INGREDIENTS_DB = {
  malts: {
    barley: {
      id: 'barley', name: 'Malte de Cevada', emoji: '🌾', category: 'malt',
      risk: 'safe', alpha_acid_pct: null, default_kg: 4.0, color_ebc: 6,
      key_bioactive: 'Silício, beta-glucanas, B6, folato',
      tooltip_key: 'malt_barley',
    },
    pilsen: {
      id: 'pilsen', name: 'Malte Pilsen', emoji: '🌾', category: 'malt',
      risk: 'safe', default_kg: 3.0, color_ebc: 3,
      key_bioactive: 'Alta fermentabilidade, B6, silício',
      tooltip_key: 'malt_pilsen',
    },
    wheat: {
      id: 'wheat', name: 'Malte de Trigo', emoji: '🫙', category: 'malt',
      risk: 'safe', default_kg: 1.5, color_ebc: 3,
      key_bioactive: 'Ácido ferúlico, B6, folato',
      tooltip_key: 'malt_wheat',
    },
    munich: {
      id: 'munich', name: 'Malte Munich', emoji: '🟤', category: 'malt',
      risk: 'safe', default_kg: 1.0, color_ebc: 15,
      key_bioactive: 'Melanoidinas antioxidantes',
      tooltip_key: 'malt_munich',
    },
    crystal_60: {
      id: 'crystal_60', name: 'Crystal 60L', emoji: '🟠', category: 'malt',
      risk: 'safe', default_kg: 0.3, color_ebc: 120,
      key_bioactive: 'Dextrinas (prebiótico leve), corpo',
      tooltip_key: 'malt_crystal',
    },
    chocolate: {
      id: 'chocolate', name: 'Malte Chocolate', emoji: '🍫', category: 'malt',
      risk: 'safe', default_kg: 0.15, color_ebc: 900,
      key_bioactive: 'Maillard avançado, pirazinas antioxidantes',
      tooltip_key: 'malt_chocolate',
    },
    oat: {
      id: 'oat', name: 'Malte de Aveia', emoji: '🌿', category: 'malt',
      risk: 'safe', default_kg: 0.5, color_ebc: 4,
      key_bioactive: 'β-glucanas, avenantramidas (anti-inflamatório vascular)',
      tooltip_key: 'malt_oat',
    },
    rye: {
      id: 'rye', name: 'Malte de Centeio', emoji: '🌾', category: 'malt',
      risk: 'safe', default_kg: 0.5, color_ebc: 5,
      key_bioactive: 'Arabinoxilanos (aumenta Akkermansia)',
      tooltip_key: 'malt_rye',
    },
  },

  hops: {
    cascade: {
      id: 'cascade', name: 'Cascade', emoji: '🌿', category: 'hop',
      risk: 'safe', alpha_acid_pct: 0.055, beta_acid_pct: 0.06,
      key_bioactive: 'Limoneno, geraniol, xanthumol',
      tooltip_key: 'hop_cascade',
    },
    hallertau: {
      id: 'hallertau', name: 'Hallertau Mittelfrüh', emoji: '🌿', category: 'hop',
      risk: 'safe', alpha_acid_pct: 0.045, beta_acid_pct: 0.04,
      key_bioactive: 'Mirceno (sedativo leve), iso-α-ácidos',
      tooltip_key: 'hop_hallertau',
    },
    saaz: {
      id: 'saaz', name: 'Saaz', emoji: '🌿', category: 'hop',
      risk: 'safe', alpha_acid_pct: 0.035, beta_acid_pct: 0.04,
      key_bioactive: 'Humuleno + β-cariofileno (CB2 agonista)',
      tooltip_key: 'hop_saaz',
    },
    mosaic: {
      id: 'mosaic', name: 'Mosaic', emoji: '🌿', category: 'hop',
      risk: 'safe', alpha_acid_pct: 0.125, beta_acid_pct: 0.035,
      key_bioactive: 'Linalool ansiolítico (22% do óleo) + 2-MB2OL sedativo',
      tooltip_key: 'hop_mosaic',
    },
    simcoe: {
      id: 'simcoe', name: 'Simcoe', emoji: '🌿', category: 'hop',
      risk: 'safe', alpha_acid_pct: 0.13, beta_acid_pct: 0.045,
      key_bioactive: 'Máxima iso-humulona (PPAR-α/γ)',
      tooltip_key: 'hop_simcoe',
    },
    nelson_sauvin: {
      id: 'nelson_sauvin', name: 'Nelson Sauvin', emoji: '🌿', category: 'hop',
      risk: 'safe', alpha_acid_pct: 0.12, beta_acid_pct: 0.06,
      key_bioactive: 'Tiois varietais (quelantes de metais)',
      tooltip_key: 'hop_nelson',
    },
  },

  herbs: {
    chamomile: {
      id: 'chamomile', name: 'Camomila', emoji: '🌼', category: 'herb',
      risk: 'safe', default_g: 10,
      key_bioactive: 'Apigenina — GABA-A modulador positivo (ansiolítico seguro)',
      tooltip_key: 'herb_chamomile',
    },
    lavender: {
      id: 'lavender', name: 'Lavanda', emoji: '💜', category: 'herb',
      risk: 'safe', default_g: 8,
      key_bioactive: 'Linalool — ansiolítico documentado',
      tooltip_key: 'herb_lavender',
    },
    ginger: {
      id: 'ginger', name: 'Gengibre', emoji: '🫚', category: 'herb',
      risk: 'safe', default_g: 20,
      key_bioactive: '6-Gingerol — anti-inflamatório COX-1/COX-2',
      tooltip_key: 'herb_ginger',
    },
    elderflower: {
      id: 'elderflower', name: 'Flor de Sabugueiro', emoji: '🤍', category: 'herb',
      risk: 'safe', default_g: 30,
      key_bioactive: 'Rutina + quercetina — cardiovascular, antiviral',
      tooltip_key: 'herb_elderflower',
    },
    rosemary: {
      id: 'rosemary', name: 'Alecrim', emoji: '🌿', category: 'herb',
      risk: 'safe', default_g: 10,
      key_bioactive: 'Ácido rosmarínico — neuroprotetor (Nrf2)',
      tooltip_key: 'herb_rosemary',
    },
    bitter_orange: {
      id: 'bitter_orange', name: 'Casca de Laranja Amarga', emoji: '🍊', category: 'herb',
      risk: 'safe', default_g: 20,
      key_bioactive: 'Hesperidina — inibe ECA, hipotensora',
      tooltip_key: 'herb_bitter_orange',
    },
    coriander: {
      id: 'coriander', name: 'Coentro (sementes)', emoji: '🌿', category: 'herb',
      risk: 'safe', default_g: 15,
      key_bioactive: 'Linalool (60–80% do óleo) — ansiolítico',
      tooltip_key: 'herb_coriander',
    },
    cardamom: {
      id: 'cardamom', name: 'Cardamomo', emoji: '🌿', category: 'herb',
      risk: 'safe', default_g: 5,
      key_bioactive: '1,8-Cineol — broncodilatador, anti-inflamatório',
      tooltip_key: 'herb_cardamom',
    },
    rosehip: {
      id: 'rosehip', name: 'Rosa Mosqueta', emoji: '🌹', category: 'herb',
      risk: 'safe', default_g: 20,
      key_bioactive: 'Vitamina C alta + rutina — antioxidante, ossos',
      tooltip_key: 'herb_rosehip',
    },
    heather: {
      id: 'heather', name: 'Urze (Heather)', emoji: '🌺', category: 'herb',
      risk: 'safe', default_g: 30,
      key_bioactive: 'Quercetina + canferol — cardiovascular',
      tooltip_key: 'herb_heather',
    },
    black_pepper: {
      id: 'black_pepper', name: 'Pimenta-preta', emoji: '🌶️', category: 'herb',
      risk: 'safe', default_g: 3,
      key_bioactive: 'Piperina — amplifica absorção de flavonoides (CYP3A4)',
      tooltip_key: 'herb_black_pepper',
    },
    yarrow: {
      id: 'yarrow', name: 'Mil-folhas (Yarrow)', emoji: '🌸', category: 'herb',
      risk: 'moderate', default_g: 15,
      key_bioactive: 'Apigenina + aquilinina — anti-inflamatório, hemostático',
      tooltip_key: 'herb_yarrow',
    },
    bog_myrtle: {
      id: 'bog_myrtle', name: 'Murta do Pântano', emoji: '🌿', category: 'herb',
      risk: 'moderate', default_g: 12,
      key_bioactive: 'Mirceno + α-pineno — narcótico leve',
      tooltip_key: 'herb_bog_myrtle',
    },
    hyssop: {
      id: 'hyssop', name: 'Hissopo', emoji: '🌿', category: 'herb',
      risk: 'moderate', default_g: 8,
      key_bioactive: 'Pinocamfona — expectorante, leve psicoativo',
      tooltip_key: 'herb_hyssop',
    },
    licorice: {
      id: 'licorice', name: 'Alcaçuz', emoji: '🍬', category: 'herb',
      risk: 'moderate', default_g: 10,
      key_bioactive: 'Glicirrizina — anti-inflamatório ⚠️ hipertensão',
      tooltip_key: 'herb_licorice',
    },
    juniper: {
      id: 'juniper', name: 'Zimbro', emoji: '🫐', category: 'herb',
      risk: 'safe', default_g: 15,
      key_bioactive: 'α-Pineno — broncodilatador, sem thujone',
      tooltip_key: 'herb_juniper',
    },
    artemisia: {
      id: 'artemisia', name: 'Artemísia (Mugwort)', emoji: '🌿', category: 'herb',
      risk: 'high', default_g: 8,
      key_bioactive: 'Thujone — antagonista GABA-A ⚠️',
      tooltip_key: 'herb_artemisia',
    },
    wormwood: {
      id: 'wormwood', name: 'Losna (Wormwood)', emoji: '⚠️', category: 'herb',
      risk: 'very_high', default_g: 2,
      key_bioactive: 'α/β-Thujone — ⛔ MUITO ALTO RISCO',
      tooltip_key: 'herb_wormwood',
    },
  },

  adjuncts: {
    honey: {
      id: 'honey', name: 'Mel', emoji: '🍯', category: 'adjunct',
      risk: 'safe', default_g_per_L: 20,
      key_bioactive: 'Polifenóis florais, H₂O₂ antimicrobiano',
      tooltip_key: 'adj_honey',
    },
    molasses: {
      id: 'molasses', name: 'Melaço', emoji: '🫙', category: 'adjunct',
      risk: 'safe', default_g_per_L: 10,
      key_bioactive: 'Betaína (homocisteína), ferro, cálcio',
      tooltip_key: 'adj_molasses',
    },
    coconut_sugar: {
      id: 'coconut_sugar', name: 'Açúcar de Coco', emoji: '🥥', category: 'adjunct',
      risk: 'safe', default_g_per_L: 15,
      key_bioactive: 'Inulina prebiótica, IG 35',
      tooltip_key: 'adj_coconut_sugar',
    },
    lactose: {
      id: 'lactose', name: 'Lactose', emoji: '🥛', category: 'adjunct',
      risk: 'safe', default_g_per_L: 10,
      key_bioactive: 'Não fermentável — prebiótico leve, cremosidade',
      tooltip_key: 'adj_lactose',
    },
    hibiscus: {
      id: 'hibiscus', name: 'Hibisco', emoji: '🌺', category: 'adjunct',
      risk: 'safe', default_g_per_L: 5,
      key_bioactive: 'Antocianinas hipotensoras, vitamina C',
      tooltip_key: 'adj_hibiscus',
    },
    rose_petals: {
      id: 'rose_petals', name: 'Pétalas de Rosa', emoji: '🌹', category: 'adjunct',
      risk: 'safe', default_g_per_L: 5,
      key_bioactive: 'Antocianinas, geraniol antifúngico',
      tooltip_key: 'adj_rose_petals',
    },
    dates: {
      id: 'dates', name: 'Tâmaras', emoji: '🌴', category: 'adjunct',
      risk: 'safe', default_g_per_L: 20,
      key_bioactive: 'Magnésio (>300 enzimas), polifenóis',
      tooltip_key: 'adj_dates',
    },
    oak_bark: {
      id: 'oak_bark', name: 'Casca de Carvalho', emoji: '🌳', category: 'adjunct',
      risk: 'safe', default_g_per_L: 2,
      key_bioactive: 'Elagitaninos → urolitinas anticarcinogênicas',
      tooltip_key: 'adj_oak_bark',
    },
  },

  // ── NOVOS: Adaptógenos & Neuroprotetores ─────────────────────────────────────
  adaptogens: {
    ashwagandha: {
      id: 'ashwagandha', name: 'Ashwagandha (KSM-66)', emoji: '🌿', category: 'adaptogen',
      risk: 'safe', default_g: 3,
      key_bioactive: 'Withanolídeos — modulam eixo HPA, reduzem cortisol 27%',
      tooltip_key: 'adap_ashwagandha',
    },
    rhodiola: {
      id: 'rhodiola', name: 'Rhodiola rosea', emoji: '🌸', category: 'adaptogen',
      risk: 'safe', default_g: 2,
      key_bioactive: 'Rosavinas + salidrosídeos — anti-fadiga, MAO-A leve',
      tooltip_key: 'adap_rhodiola',
    },
    lion_mane: {
      id: 'lion_mane', name: 'Juba de Leão (Lion\'s Mane)', emoji: '🍄', category: 'adaptogen',
      risk: 'safe', default_g: 5,
      key_bioactive: 'Hericenones + erinacinas — indutor de NGF, neuroplasticidade',
      tooltip_key: 'adap_lion_mane',
    },
    bacopa: {
      id: 'bacopa', name: 'Bacopa monnieri', emoji: '🌱', category: 'adaptogen',
      risk: 'safe', default_g: 2,
      key_bioactive: 'Bacosídeos A+B — inibidor AChE, memória, neuroprotetor',
      tooltip_key: 'adap_bacopa',
    },
    ginkgo: {
      id: 'ginkgo', name: 'Ginkgo biloba', emoji: '🍃', category: 'adaptogen',
      risk: 'moderate', default_g: 1.5,
      key_bioactive: 'Flavonoides + terpenoides — vasodilatação cerebral ⚠️ anticoagulante',
      tooltip_key: 'adap_ginkgo',
    },
  },

  // ── NOVOS: GABAérgicos / Sono ─────────────────────────────────────────────────
  gabaergic: {
    kava: {
      id: 'kava', name: 'Kava Kava (raiz nobre)', emoji: '🥥', category: 'gabaergic',
      risk: 'moderate', default_g: 8,
      key_bioactive: 'Kavalactonas (kavaina, DHK, metisticina) — GABA-A + bloqueia Na⁺',
      tooltip_key: 'gaba_kava',
    },
    valerian: {
      id: 'valerian', name: 'Valeriana', emoji: '🌺', category: 'gabaergic',
      risk: 'safe', default_g: 5,
      key_bioactive: 'Ácido valerênico — potencializa GABA-A sem dependência',
      tooltip_key: 'gaba_valerian',
    },
    passiflora: {
      id: 'passiflora', name: 'Passiflora / Maracujá', emoji: '🌼', category: 'gabaergic',
      risk: 'safe', default_g: 8,
      key_bioactive: 'Crisina — modulador GABA-A, ansiolítico leve',
      tooltip_key: 'gaba_passiflora',
    },
  },

  // ── NOVOS: Moduladores Zero-Etanol / SRS ─────────────────────────────────────
  zeroproof: {
    l_theanine: {
      id: 'l_theanine', name: 'L-Teanina', emoji: '🍵', category: 'zeroproof',
      risk: 'safe', default_g: 2,
      key_bioactive: 'GABA + serotonina + ondas alfa — relaxamento sem sedação',
      tooltip_key: 'zero_l_theanine',
    },
    cbd_isolate: {
      id: 'cbd_isolate', name: 'CBD Isolado', emoji: '🌿', category: 'zeroproof',
      risk: 'moderate', default_g: 0.5,
      key_bioactive: 'CB1 parcial + 5-HT1A + TRPV1 — ansiolítico, neuroprotetor',
      tooltip_key: 'zero_cbd',
    },
    magnesium_glycinate: {
      id: 'magnesium_glycinate', name: 'Magnésio Glicinato', emoji: '💊', category: 'zeroproof',
      risk: 'safe', default_g: 3,
      key_bioactive: 'Bloqueia NMDA, relaxa musculatura lisa, reduz excitabilidade neural',
      tooltip_key: 'zero_magnesium',
    },
  },

  // ── NOVOS: Anti-inflamatórios avançados ──────────────────────────────────────
  antiInflammatory: {
    turmeric: {
      id: 'turmeric', name: 'Cúrcuma', emoji: '🟡', category: 'antiInflammatory',
      risk: 'safe', default_g: 5,
      key_bioactive: 'Curcumina — NF-κB inibidor, COX-2. ⚠️ use com piperina (+2000% biodisponibilidade)',
      tooltip_key: 'anti_turmeric',
    },
    boswellia: {
      id: 'boswellia', name: 'Boswellia serrata', emoji: '🌳', category: 'antiInflammatory',
      risk: 'safe', default_g: 4,
      key_bioactive: 'Ácidos boswélicos (AKBA) — inibidor 5-LOX, articulações',
      tooltip_key: 'anti_boswellia',
    },
    astaxanthin: {
      id: 'astaxanthin', name: 'Astaxantina', emoji: '🦐', category: 'antiInflammatory',
      risk: 'safe', default_g: 0.2,
      key_bioactive: 'Carotenoide — antioxidante 6000× vitamina C, cruza barreira hemato-encefálica',
      tooltip_key: 'anti_astaxanthin',
    },
  },

  // ── NOVOS: Cardiovasculares / Vasoativos ─────────────────────────────────────
  cardiovascular: {
    beet_root: {
      id: 'beet_root', name: 'Beterraba (pó)', emoji: '🫀', category: 'cardiovascular',
      risk: 'safe', default_g_per_L: 10,
      key_bioactive: 'Nitrato → NO — vasodilatação, reduz PA sistólica ~4–5mmHg',
      tooltip_key: 'cardio_beet',
    },
    cacao_nibs: {
      id: 'cacao_nibs', name: 'Nibs de Cacau', emoji: '🍫', category: 'cardiovascular',
      risk: 'safe', default_g_per_L: 15,
      key_bioactive: 'Teobromina + flavanóis — vasodilatação, antiagregante plaquetário',
      tooltip_key: 'cardio_cacao',
    },
  },
}

export default INGREDIENTS_DB
