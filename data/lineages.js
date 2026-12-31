// ─────────────────────────────────────────────────────────────────────────────
// AETHERBORN · 11 Divine Lineages Showcase Data + Custom Organic SVG Crests
// ─────────────────────────────────────────────────────────────────────────────

window.AETHER_CRESTS = {
  zeus: (c, hi) => `<path d="M13.8 2.2 6.4 13.1c-.4.6 0 1.4.8 1.4h4.4l-1.9 7.3 8.1-11.2c.4-.6 0-1.4-.8-1.4h-4.5l2.3-6.2c.2-.6-.6-1.2-1-.8z" fill="${hi}" fill-opacity="0.28" stroke="${hi}" stroke-width="1.5" stroke-linejoin="round"/><path d="M3.2 8.8c2.6-2.4 5.5-3.4 8.2-3.4M20.8 15.2c-2.6 2.4-5.5 3.4-8.2 3.4" stroke="${c}" stroke-width="1.4" stroke-linecap="round" fill="none"/><circle cx="12" cy="12" r="2" fill="#fff"/>`,
  poseidon: (c, hi) => `<path d="M12 21.5V4.2" stroke="${hi}" stroke-width="1.8" stroke-linecap="round"/><path d="M6.4 5.6c0 4.2 1.8 6.5 5.6 6.5s5.6-2.3 5.6-6.5" fill="none" stroke="${hi}" stroke-width="1.7" stroke-linecap="round"/><path d="M12 2.4l-1.9 3.6h3.8L12 2.4zM6.4 3.4 4.8 6.6h3.1L6.4 3.4zm11.2 0-1.5 3.2h3.1l-1.6-3.2z" fill="${hi}"/><path d="M3.5 18.2c2.2-1.8 4.4-1.8 6.6 0s4.4 1.8 6.6 0c1.3-1 2.5-1.3 3.8-.7" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`,
  hades: (c, hi) => `<path d="M12 21.8V11.2M8.2 3.5c-1.8 4.6-.5 8.2 3.8 8.2s5.6-3.6 3.8-8.2" fill="none" stroke="${hi}" stroke-width="1.7" stroke-linecap="round"/><path d="M12 6.8c2.2-2.6 4.8-1 4.2 1.7-.4 1.8-2.2 3.2-4.2 4.3-2-1.1-3.8-2.5-4.2-4.3-.6-2.7 2-4.3 4.2-1.7z" fill="${c}" fill-opacity="0.45" stroke="${hi}" stroke-width="1.2"/>`,
  atenea: (c, hi) => `<path d="M5.5 7.2c1.8 2.8 4.2 4.2 6.5 4.2s4.7-1.4 6.5-4.2c1.3 5.2-1.5 11.4-6.5 14-5-2.6-7.8-8.8-6.5-14z" fill="${c}" fill-opacity="0.22" stroke="${hi}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="9.2" cy="11.4" r="1.9" fill="none" stroke="${hi}" stroke-width="1.4"/><circle cx="14.8" cy="11.4" r="1.9" fill="none" stroke="${hi}" stroke-width="1.4"/><path d="M12 12.8l-1.3 2.4 1.3 1.4 1.3-1.4L12 12.8z" fill="${hi}"/>`,
  apolo: (c, hi) => `<circle cx="12" cy="12" r="4.8" fill="${c}" fill-opacity="0.35" stroke="${hi}" stroke-width="1.6"/><circle cx="12" cy="12" r="2.1" fill="#fffbeb"/><path d="M12 2.4v3.2M12 18.4v3.2M2.4 12h3.2M18.4 12h3.2M5.2 5.2l2.3 2.3M16.5 16.5l2.3 2.3M18.8 5.2l-2.3 2.3M7.5 16.5l-2.3 2.3" stroke="${hi}" stroke-width="1.5" stroke-linecap="round"/>`,
  ares: (c, hi) => `<path d="M12 3.2c4.4 0 7.2 3 7.2 7.4 0 5-2.6 8.8-7.2 10.6-4.6-1.8-7.2-5.6-7.2-10.6 0-4.4 2.8-7.4 7.2-7.4z" fill="${c}" fill-opacity="0.28" stroke="${hi}" stroke-width="1.5"/><path d="M7.6 12.2h3.4l.8 2.8M16.4 12.2H13l-.8 2.8" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`,
  hermes: (c, hi) => `<path d="M12 21.6V5.5" stroke="${hi}" stroke-width="1.6" stroke-linecap="round"/><path d="M12 7.2c-3.5-3.4-7.6-3.8-9.2-1.8 2.4.8 4.4 2.8 6.4 3.4M12 7.2c3.5-3.4 7.6-3.8 9.2-1.8-2.4.8-4.4 2.8-6.4 3.4" fill="${c}" fill-opacity="0.3" stroke="${hi}" stroke-width="1.3" stroke-linecap="round"/><circle cx="12" cy="4.2" r="1.8" fill="${hi}"/>`,
  dionisio: (c, hi) => `<path d="M6.8 5.2h10.4c.1 5.2-2.2 8.4-5.2 8.8-3-.4-5.3-3.6-5.2-8.8z" fill="${c}" fill-opacity="0.35" stroke="${hi}" stroke-width="1.5"/><path d="M12 14v5.8M8.4 20.6h7.2" stroke="${hi}" stroke-width="1.6" stroke-linecap="round"/>`,
  demeter: (c, hi) => `<path d="M12 21.5V3.2" stroke="${hi}" stroke-width="1.6" stroke-linecap="round"/><path d="M12 15.2c-4.4-.2-6.6-2.8-6.2-6 3.2.2 5.6 2.2 6.2 6zm0 0c4.4-.2 6.6-2.8 6.2-6-3.2.2-5.6 2.2-6.2 6z" fill="${c}" fill-opacity="0.38" stroke="${hi}" stroke-width="1.3"/>`,
  hefesto: (c, hi) => `<path d="M3.6 10.2h12.6c2.6 0 4.6-1 5.4-2.4-.5 3.6-2.8 5.8-6.4 5.8l1.6 5.2H6.4l1.5-5.2c-2.6-.2-4.1-1.5-4.3-3.4z" fill="${c}" fill-opacity="0.35" stroke="${hi}" stroke-width="1.5" stroke-linejoin="round"/><path d="M11 8.8c-1.8-2.2-.8-4.2 1-5.8.2 1.8 2.2 2.4 1.8 5.2" fill="${hi}" fill-opacity="0.7"/>`,
  afrodita: (c, hi) => `<path d="M12 20.8c-4.8-2.6-8.4-6.4-8.4-10.2 0-3.2 2.4-5.2 5-5.2 1.6 0 2.8.8 3.4 2.1.6-1.3 1.8-2.1 3.4-2.1 2.6 0 5 2 5 5.2 0 3.8-3.6 7.6-8.4 10.2z" fill="${c}" fill-opacity="0.32" stroke="${hi}" stroke-width="1.5"/><circle cx="12" cy="12.6" r="2.2" fill="#fff1f2"/>`
};

window.AETHER_LINEAGES = [
  {
    id: "poseidon", name: "Poseidón", accent: "#22d3ee", rgb: "34,211,238",
    stats: { power: 75, defense: 78, mobility: 62, control: 86 },
    domain: { es: "Marea y Terremoto", en: "Tide & Quake", pt: "Maré e Terremoto" },
    role: { es: "Presión · Flujo · Control", en: "Pressure · Flow · Control", pt: "Pressão · Fluxo · Controle" },
    lore: {
      es: "Empapa, debilita y arrastra. Combina Látigo de Marea, Esfera Abisal y Muro de Ola antes de desatar el Maelstrom.",
      en: "Soak, erode, and drag your foes. Chain Tide Whip, Abyssal Sphere, and Wave Wall before unleashing the Maelstrom.",
      pt: "Encharque, enfraqueça e arraste. Combine Chicote de Maré, Esfera Abissal e Muralha de Onda até liberar o Maelstrom."
    },
    skills: {
      es: ["Látigo de Marea", "Esfera Abisal", "Maelstrom"],
      en: ["Tide Whip", "Abyssal Sphere", "Maelstrom"],
      pt: ["Chicote de Maré", "Esfera Abissal", "Maelstrom"]
    }
  },
  {
    id: "zeus", name: "Zeus", accent: "#60a5fa", rgb: "96,165,250",
    stats: { power: 92, defense: 58, mobility: 72, control: 82 },
    domain: { es: "Éter y Tormenta", en: "Ether & Storm", pt: "Éter e Tempestade" },
    role: { es: "Daño en cadena · Silencio", en: "Chain lightning · Silence", pt: "Raio em cadeia · Silêncio" },
    lore: {
      es: "El cielo castiga a sus enemigos con rayos en cadena, lanzas perforantes, silenciadores sónicos y la devastadora Ira del Olimpo.",
      en: "The sky punishes foes with chain lightning, piercing storm spears, sonic silences, and the devastating Wrath of Olympus.",
      pt: "O céu pune com raios em cadeia, lanças perfurantes, silêncio e a devastadora Ira do Olimpo."
    },
    skills: {
      es: ["Juicio del Éter", "Lanza del Trueno", "Ira del Olimpo"],
      en: ["Ether Judgment", "Thunder Spear", "Wrath of Olympus"],
      pt: ["Juízo do Éter", "Lança do Trovão", "Ira do Olimpo"]
    }
  },
  {
    id: "hades", name: "Hades", accent: "#a855f7", rgb: "168,85,247",
    stats: { power: 84, defense: 68, mobility: 66, control: 88 },
    domain: { es: "Estigio y Sombra", en: "Styx & Shadow", pt: "Estige e Sombra" },
    role: { es: "Robo de vida · Ejecución", en: "Lifesteal · Execution", pt: "Roubo de vida · Execução" },
    lore: {
      es: "Camina entre sombras, drena vitalidad con Hambre del Estigio y marca a sus presas para el Juicio de los Muertos.",
      en: "Walk between shadows, siphon vitality with Hunger of Styx, and mark your prey for the Judgment of the Dead.",
      pt: "Caminhe nas sombras, drene vitalidade e marque seus alvos para o Juízo dos Mortos."
    },
    skills: {
      es: ["Falla del Estigio", "Orbes de Ánimas", "Juicio de los Muertos"],
      en: ["Stygian Rift", "Soul Orbs", "Judgment of the Dead"],
      pt: ["Fenda do Estige", "Orbes das Almas", "Juízo dos Mortos"]
    }
  },
  {
    id: "atenea", name: "Atenea", accent: "#eab308", rgb: "234,179,8",
    stats: { power: 72, defense: 92, mobility: 62, control: 78 },
    domain: { es: "Táctica y Égida", en: "Tactics & Aegis", pt: "Tática e Égide" },
    role: { es: "Crítico · Escudos · Precisión", en: "Crit · Shields · Precision", pt: "Crítico · Escudos · Precisão" },
    lore: {
      es: "Premia el golpe calculado: analiza debilidades, protege la formación y remata con Lluvia de Jabalinas y Bastión de Partenón.",
      en: "Rewards calculated strikes: analyze weak points, hold the line, and finish with Javelin Rain and Bastion of Parthenon.",
      pt: "Recompensa golpes precisos: analise fraquezas e proteja a formação."
    },
    skills: {
      es: ["Lanza de Sabiduría", "Égida Táctica", "Bastión de Partenón"],
      en: ["Spear of Wisdom", "Tactical Aegis", "Bastion of Parthenon"],
      pt: ["Lança da Sabedoria", "Égide Tática", "Bastião do Partenon"]
    }
  },
  {
    id: "apolo", name: "Apolo", accent: "#f59e0b", rgb: "245,158,11",
    stats: { power: 82, defense: 54, mobility: 78, control: 74 },
    domain: { es: "Sol y Armonía", en: "Sun & Harmony", pt: "Sol e Harmonia" },
    role: { es: "Arco · Luz · Curación", en: "Bow · Light · Healing", pt: "Arco · Luz · Cura" },
    lore: {
      es: "Guía la luz del alba en disparos de abanico, ciega a sus atacantes y purifica el campo con el Carro del Sol.",
      en: "Channels dawnlight into volley shots, blinds aggressors, and purifies the battlefield with the Chariot of the Sun.",
      pt: "Canaliza a luz da aurora em disparos solares e purifica com o Carro do Sol."
    },
    skills: {
      es: ["Flecha Helios", "Himno de Curación", "Carro del Sol"],
      en: ["Helios Arrow", "Hymn of Healing", "Chariot of the Sun"],
      pt: ["Flecha Hélio", "Hino de Cura", "Carro do Sol"]
    }
  },
  {
    id: "ares", name: "Ares", accent: "#f43f5e", rgb: "244,63,94",
    stats: { power: 98, defense: 74, mobility: 64, control: 52 },
    domain: { es: "Guerra y Sangre", en: "War & Blood", pt: "Guerra e Sangue" },
    role: { es: "Fuerza bruta · Ejecución", en: "Brute force · Execute", pt: "Força bruta · Execução" },
    lore: {
      es: "Imparable en primera línea: desgarra armaduras, acumula sangrado y sentencia duelos en el Campo de Carnicería.",
      en: "Unstoppable on the frontline: shatters armor, stacks bleed, and ends duels inside the Field of Carnage.",
      pt: "Imparável na linha de frente: quebra armaduras e domina o Campo de Carnificina."
    },
    skills: {
      es: ["Hendidura Bélica", "Grito de Guerra", "Campo de Carnicería"],
      en: ["War Cleave", "Battle Cry", "Field of Carnage"],
      pt: ["Fenda Bélica", "Grito de Guerra", "Campo de Carnificina"]
    }
  },
  {
    id: "hermes", name: "Hermes", accent: "#38bdf8", rgb: "56,189,248",
    stats: { power: 74, defense: 50, mobility: 99, control: 72 },
    domain: { es: "Brisa y Celeridad", en: "Breeze & Swiftness", pt: "Brisa e Celeridade" },
    role: { es: "Hipermovilidad · Combos", en: "Hyper-mobility · Combos", pt: "Hipermobilidade · Combos" },
    lore: {
      es: "Imposible de fijar en el mapa: encadena dobles pasos, roba impulso y desata el Huracán del Mensajero.",
      en: "Impossible to pin down: chain double-dashes, steal momentum, and unleash the Messenger's Hurricane.",
      pt: "Impossível de prender: encadeie avanços e libere o Furacão do Mensageiro."
    },
    skills: {
      es: ["Cuchillas de Viento", "Doble Paso", "Huracán del Mensajero"],
      en: ["Wind Blades", "Double Step", "Messenger's Hurricane"],
      pt: ["Lâminas de Vento", "Passo Duplo", "Furacão do Mensageiro"]
    }
  },
  {
    id: "dionisio", name: "Dionisio", accent: "#c026d3", rgb: "192,38,211",
    stats: { power: 72, defense: 60, mobility: 74, control: 92 },
    domain: { es: "Vid y Frenesí", en: "Vine & Frenzy", pt: "Videira e Frenesi" },
    role: { es: "Caos · Toxinas · Control", en: "Chaos · Toxins · Control", pt: "Caos · Toxinas · Controle" },
    lore: {
      es: "Desorienta packs enteros con zarcillos embriagantes, toxinas de fermentación y el desmadre táctico de la Bacanal del Caos.",
      en: "Confuse entire packs with intoxicating tendrils, fermenting toxins, and the tactical riot of the Bacchanal of Chaos.",
      pt: "Confunda grupos inteiros com gavinhas e o caos da Bacanal."
    },
    skills: {
      es: ["Fermentación", "Zarcillos Embriagantes", "Bacanal del Caos"],
      en: ["Fermentation", "Intoxicating Tendrils", "Bacchanal of Chaos"],
      pt: ["Fermentação", "Gavinhas Embriagantes", "Bacanal do Caos"]
    }
  },
  {
    id: "demeter", name: "Deméter", accent: "#22c55e", rgb: "34,197,94",
    stats: { power: 68, defense: 84, mobility: 58, control: 90 },
    domain: { es: "Cosecha y Raíces", en: "Harvest & Roots", pt: "Colheita e Raízes" },
    role: { es: "DoTs · Raíces · Regeneración", en: "DoTs · Roots · Regen", pt: "DoTs · Raízes · Regeneração" },
    lore: {
      es: "Controla el terreno con enredaderas, veneno de polen y savia vital hasta culminar en la Ira de la Estación.",
      en: "Dominate the ground with creeping vines, pollen blight, and vital sap culminating in the Season's Wrath.",
      pt: "Domine o terreno com raízes, pólen venenoso e a Ira da Estação."
    },
    skills: {
      es: ["Cosecha de Espinas", "Enredadera Apresadora", "Ira de la Estación"],
      en: ["Thorn Harvest", "Binding Vine", "Season's Wrath"],
      pt: ["Colheita de Espinhos", "Trepadeira", "Ira da Estação"]
    }
  },
  {
    id: "hefesto", name: "Hefesto", accent: "#f97316", rgb: "249,115,22",
    stats: { power: 84, defense: 96, mobility: 48, control: 72 },
    domain: { es: "Fragua y Bronce", en: "Forge & Bronze", pt: "Forja e Bronze" },
    role: { es: "Armadura · Torretas · Fuego", en: "Armor · Turrets · Fire", pt: "Armadura · Torres · Fogo" },
    lore: {
      es: "Derrite hasta el 40% de la armadura rival, despliega torretas autómatas y desata la Erupción del Etna.",
      en: "Melt up to 40% enemy armor, deploy brass automaton turrets, and trigger the Eruption of Etna.",
      pt: "Derreta armaduras, implante torres autômatas e libere a Erupção do Etna."
    },
    skills: {
      es: ["Yunque Volcánico", "Torreta Autómata", "Erupción del Etna"],
      en: ["Volcanic Anvil", "Automaton Turret", "Eruption of Etna"],
      pt: ["Bigorna Vulcânica", "Torre Autômata", "Erupção do Etna"]
    }
  },
  {
    id: "afrodita", name: "Afrodita", accent: "#ec4899", rgb: "236,72,153",
    stats: { power: 66, defense: 72, mobility: 78, control: 95 },
    domain: { es: "Encanto y Vínculo", en: "Charm & Bond", pt: "Encanto e Vínculo" },
    role: { es: "Control · Escudos · Armonía", en: "Control · Shields · Harmony", pt: "Controle · Escudos · Harmonia" },
    lore: {
      es: "Replica el daño entre enemigos con Vínculo de Almas, purifica penalizaciones y deslumbra con la Apoteosis de la Belleza.",
      en: "Replicate damage across foes via Soul Bond, cleanse debuffs, and dazzle with the Apotheosis of Beauty.",
      pt: "Replique dano com Vínculo de Almas e encante com a Apoteose da Beleza."
    },
    skills: {
      es: ["Lluvia de Pétalos", "Vínculo de Almas", "Apoteosis de la Belleza"],
      en: ["Petal Rain", "Soul Bond", "Apotheosis of Beauty"],
      pt: ["Chuva de Pétalas", "Vínculo de Almas", "Apoteose da Beleza"]
    }
  }
];
