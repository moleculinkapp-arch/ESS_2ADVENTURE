const state = {
  role: "student",
  view: "village",
  islandPanel: "lesson",
  quizIndex: 0,
  quizCorrect: {},
  quizPicked: {},
  landformMode: "weathering",
  currentIsland: Number(localStorage.getItem("esa_current_island") || 0),
  xp: Number(localStorage.getItem("esa_xp") || 0),
  coins: Number(localStorage.getItem("esa_coins") || 25),
  completed: JSON.parse(localStorage.getItem("esa_completed") || "[]"),
  avatar: JSON.parse(localStorage.getItem("esa_avatar") || "null") || {
    name: "Luna",
    skin: "#b8794f",
    hair: "#442416",
    cloth: "#2c82c9",
    accent: "#ffd45e",
    outfit: "Explorer",
    hairStyle: "Short",
    accessory: "Hat",
    character: "custom"
  },
  landform: {
    rainfall: 56,
    wind: 34,
    river: 48,
    vegetation: 46,
    rock: 42,
    slope: 52,
    time: 35
  },
  boundary: "divergent"
};

const movementKeys = {};
let boardingTimer = null;
let musicContext = null;
let musicOscillator = null;
let musicGain = null;
const guideSprite = new Image();
guideSprite.src = "./assets/explorer-guide.png";

const missions = [
  {
    id: "luzon",
    title: "Luzon: Continental Drift Trail",
    topic: "Plate Tectonics",
    coords: [16.1, 121.0],
    unlock: 0,
    badge: "Fossil Scout",
    competency: "Assess evidence for continental drift and seafloor spreading.",
    lesson: "Continental drift uses matching coastlines, fossils, rock belts, and paleoclimate clues. Seafloor spreading supplies the mechanism: new crust forms at ridges, moves outward, and older ocean crust is recycled at subduction zones.",
    game: "Fossil Matching: pair Mesosaurus, Glossopteris, jigsaw-fit coasts, and magnetic stripes with their evidence type.",
    quiz: {
      q: "Which observation is classic evidence for continental drift?",
      options: ["Similar fossils on now-separated continents", "Daily tides", "Modern city locations", "Random cloud patterns"],
      answer: 0
    }
  },
  {
    id: "palawan",
    title: "Palawan: Plate Boundary Builder",
    topic: "Plate Boundaries",
    coords: [10.0, 118.8],
    unlock: 1,
    badge: "Boundary Builder",
    competency: "Identify major plates and the three plate-boundary types.",
    lesson: "Divergent boundaries pull apart to form ridges and rifts. Convergent boundaries collide to form subduction zones, trenches, volcanic arcs, and mountains. Transform boundaries slide sideways and produce shallow earthquakes.",
    game: "Drag-and-Drop Plate Matching: match arrows to divergent, convergent, and transform labels. Bonus: identify the Pacific, Eurasian, Philippine Sea, Nazca, Cocos, African, Antarctic, Indo-Australian, Arabian, Caribbean, North American, and South American plates.",
    quiz: {
      q: "A trench and volcanic island arc most likely form by what process?",
      options: ["Subduction at a convergent boundary", "Rifting", "No plate motion", "Transform sliding"],
      answer: 0
    }
  },
  {
    id: "visayas",
    title: "Visayas: Earthquake Survival Challenge",
    topic: "Earthquakes",
    coords: [10.9, 123.8],
    unlock: 2,
    badge: "Quake Ready",
    competency: "Explain how plate stress causes faults, earthquakes, and ground shaking.",
    lesson: "Plate motion builds stress. Tension pulls rocks apart, compression squeezes rocks together, and shear slides rocks past each other. Rocks deform until strength is exceeded, then sudden fault slip releases energy as seismic waves. The focus is the underground start of rupture; the epicenter is directly above it.",
    game: "Earthquake Survival: choose Drop, Cover, Hold; avoid windows; identify aftershock and tsunami cues. Bonus: sort tension, compression, and shear into their matching fault motions.",
    quiz: {
      q: "What directly causes most tectonic earthquakes?",
      options: ["Sudden slip along a fault", "Cloud movement", "Plant growth", "Daily rainfall"],
      answer: 0
    }
  },
  {
    id: "bohol",
    title: "Bohol: Seismic Wave Race",
    topic: "Seismic Waves",
    coords: [9.85, 124.14],
    unlock: 3,
    badge: "Wave Tracker",
    competency: "Describe P waves, S waves, and surface waves by speed, motion, and materials traveled.",
    lesson: "P waves are fastest and compressional; they travel through solids, liquids, and gases. S waves are slower shear waves and travel only through solids. Surface waves move along the ground and often cause strong damage.",
    game: "Seismic Wave Race: launch P, S, and surface waves and compare arrival times.",
    quiz: {
      q: "Which seismic wave usually arrives first?",
      options: ["P wave", "S wave", "Love wave", "Rayleigh wave"],
      answer: 0
    }
  },
  {
    id: "mindanao",
    title: "Mindanao: Philippine Fault Investigation",
    topic: "Philippine Hazards",
    coords: [7.3, 125.8],
    unlock: 4,
    badge: "Fault Finder",
    competency: "Identify earthquake generators in the Philippines and mitigation actions.",
    lesson: "Philippine earthquake generators include the Philippine Fault Zone, Valley Fault System, local active faults, East Luzon Trough, and Manila, Philippine, Cotabato, Sulu, and Negros trenches. A trench marks subduction; a strike-slip fault records shear; folds and mountain belts can form from compression.",
    game: "Map Explorer: click faults, trenches, and cities to estimate risk and choose mitigation.",
    quiz: {
      q: "Which source is best for official Philippine earthquake information?",
      options: ["PHIVOLCS", "A movie scene", "A horoscope", "Unverified screenshots"],
      answer: 0
    }
  },
  {
    id: "bicol",
    title: "Bicol: Volcano Escape",
    topic: "Volcanoes",
    coords: [13.25, 123.69],
    unlock: 5,
    badge: "Volcano Watch",
    competency: "Connect magma viscosity, gas, and water interaction to eruption style.",
    lesson: "Low-silica magma is less viscous and allows gas to escape more easily. High-silica magma is sticky, traps gas, and may erupt explosively. Magma becomes lava at the surface. Phreatic blasts are steam driven; phreatomagmatic eruptions involve magma-water interaction.",
    game: "Volcano Escape: read ashfall, lahar, lava, and pyroclastic-flow warnings and choose safe routes.",
    quiz: {
      q: "High-silica magma is usually:",
      options: ["More viscous and more explosive if gas is trapped", "Always runny", "Unable to erupt", "Identical to seawater"],
      answer: 0
    }
  },
  {
    id: "zambales",
    title: "Zambales: Pinatubo Lahar Rescue",
    topic: "Volcanic Hazards",
    coords: [15.13, 120.35],
    unlock: 6,
    badge: "Hazard Hero",
    competency: "Describe volcanic hazards and ways to reduce impacts.",
    lesson: "Ashfall affects breathing, roofs, crops, and engines. Pyroclastic flows and surges are fast, hot, and require exclusion zones. Lahars can continue after eruptions because rain remobilizes loose ash and debris through valleys.",
    game: "Island Rescue Mission: guide families away from river channels after ashfall and heavy rain.",
    quiz: {
      q: "Why can lahars continue after volcanic explosions stop?",
      options: ["Rain can remobilize loose ash and debris", "They move uphill", "They form from P waves", "They require lava fountains"],
      answer: 0
    }
  },
  {
    id: "batanes",
    title: "Batanes: Weathering Coast Lab",
    topic: "Weathering and Erosion",
    coords: [20.45, 121.97],
    unlock: 7,
    badge: "Landform Keeper",
    competency: "Model how weathering, erosion, and sedimentation shape Philippine landforms.",
    lesson: "Weathering breaks rock apart. Erosion transports sediment by water, wind, gravity, and waves. Sedimentation deposits material when energy decreases, reshaping coasts, rivers, hills, terraces, and volcanic slopes.",
    game: "Landform Lab: adjust rainfall, wind, river flow, vegetation, rock strength, slope, and time. Watch weathering break rock, erosion move sediment, and sedimentation deposit it in lower-energy areas.",
    quiz: {
      q: "Which process deposits sediment when water or wind loses energy?",
      options: ["Sedimentation", "Subduction", "Magnetism", "Epicenter formation"],
      answer: 0
    }
  }
];

const islandConfigs = {
  luzon: {
    reward: "Ancient Fossil Badge",
    simulation: "Move continents apart and watch jigsaw fit, fossils, rock layers, and paleoclimate clues appear.",
    game: "Drag the continents back together to rebuild Pangaea.",
    controls: ["Separate Continents", "Show Fossils", "Show Rock Belts", "Rebuild Pangaea"]
  },
  palawan: {
    reward: "Plate Master Badge",
    simulation: "Drag plates apart, together, or sideways to see divergent, convergent, and transform boundaries.",
    game: "Match motion arrows to the correct boundary type.",
    controls: ["Divergent", "Convergent", "Transform", "Check Match"]
  },
  visayas: {
    reward: "Quake Ready Badge",
    simulation: "Build tension, compression, or shear on a locked fault until seismic waves release.",
    game: "Choose safe actions during shaking.",
    controls: ["Tension", "Compression", "Shear", "Release Quake"]
  },
  bohol: {
    reward: "Seismic Explorer Badge",
    simulation: "Race P waves, S waves, and surface waves to a seismic station and compare arrivals.",
    game: "Pick the wave that arrives first and identify which wave cannot pass through liquids.",
    controls: ["Start Race", "P Wave", "S Wave", "Surface Wave"]
  },
  mindanao: {
    reward: "Fault Finder Badge",
    simulation: "Click Philippine earthquake sources to reveal faults, trenches, and likely hazards.",
    game: "Identify whether a source is a fault, trench, or volcanic system.",
    controls: ["Philippine Fault", "Cotabato Trench", "Philippine Trench", "Valley Fault"]
  },
  bicol: {
    reward: "Volcano Guardian Badge",
    simulation: "Change viscosity and gas to see effusive, explosive, phreatic, or phreatomagmatic eruption styles.",
    game: "Guide villagers along safe evacuation routes away from ashfall, lahars, and pyroclastic flows.",
    controls: ["Low Viscosity", "High Viscosity", "More Gas", "Water Interaction"]
  },
  zambales: {
    reward: "Lahar Rescue Badge",
    simulation: "Increase rainfall and watch loose Pinatubo ash remobilize into lahar channels.",
    game: "Move communities away from river valleys and lahar paths.",
    controls: ["Light Rain", "Heavy Rain", "Clear Valley", "Evacuate"]
  },
  batanes: {
    reward: "Coastal Scientist Badge",
    simulation: "Click Weathering, Erosion, or Sedimentation to isolate and demonstrate that process.",
    game: "Protect or reshape a coast using vegetation, rocks, and barriers.",
    controls: ["Weathering", "Erosion", "Sedimentation", "Add Vegetation"]
  }
};

const islandQuestionSets = {
  luzon: [
    ["Which observation is classic evidence for continental drift?", ["Similar fossils on now-separated continents", "Daily tides", "Modern city locations", "Random cloud patterns"], 0],
    ["Which continents are often used for the jigsaw-fit clue?", ["South America and Africa", "Australia and Greenland", "Europe and Antarctica", "Asia and North America only"], 0],
    ["What do matching rock belts across oceans suggest?", ["A shared geologic past", "Cloud movement", "No plate movement", "Only weathering"], 0],
    ["What evidence helped seafloor spreading become accepted?", ["Symmetric magnetic stripes", "City locations", "Daily tides", "Random rainfall"], 0],
    ["Where is the youngest oceanic crust found?", ["Near a mid-ocean ridge", "Far from the ridge", "Only on continents", "Inside clouds"], 0]
  ],
  palawan: [
    ["What boundary forms when plates move apart?", ["Divergent", "Convergent", "Transform", "Impact"], 0],
    ["What boundary forms when plates collide?", ["Convergent", "Transform", "Divergent", "Silent"], 0],
    ["What boundary slides sideways?", ["Transform", "Convergent", "Divergent", "Ridge"], 0],
    ["Which plate lies east of the Philippines?", ["Philippine Sea Plate", "African Plate", "Caribbean Plate", "Nazca Plate"], 0],
    ["A trench and volcanic arc usually show:", ["Subduction", "No motion", "Only wind erosion", "Cloud formation"], 0]
  ],
  visayas: [
    ["Which stress pulls rocks apart?", ["Tension", "Compression", "Shear", "Condensation"], 0],
    ["Which stress pushes rocks together?", ["Compression", "Tension", "Shear", "Evaporation"], 0],
    ["Which stress slides rocks past each other?", ["Shear", "Compression", "Tension", "Cooling"], 0],
    ["The focus is:", ["Where rupture starts underground", "Point above rupture", "Tallest mountain", "First cloud"], 0],
    ["Ground shaking is produced by:", ["Seismic waves", "Wind", "Tides", "Sunlight"], 0]
  ],
  bohol: [
    ["Which wave usually arrives first?", ["P wave", "S wave", "Surface wave", "Ocean wave"], 0],
    ["Which wave is a shear body wave?", ["S wave", "P wave", "Sound wave", "Tide"], 0],
    ["Which wave can travel through liquids?", ["P wave", "S wave", "Only Love wave", "No seismic wave"], 0],
    ["Surface waves travel mainly:", ["Along Earth's surface", "Only in air", "Only in magma", "Only in the inner core"], 0],
    ["Why does P-S time help locate quakes?", ["The gap grows with distance", "They arrive together", "S waves are light", "P waves are volcanic"], 0]
  ],
  mindanao: [
    ["Which fault cuts through much of the Philippines?", ["Philippine Fault Zone", "San Andreas only", "Mid-Atlantic Ridge", "Equator Fault"], 0],
    ["The Philippine Trench is a:", ["Subduction trench", "Rift valley", "Cloud belt", "Folded coal seam"], 0],
    ["Which source is best for official earthquake info?", ["PHIVOLCS", "Rumors", "Horoscope", "Movie scene"], 0],
    ["A coastal quake near a trench may require checking:", ["Tsunami risk", "Snow avalanche", "Solar flare", "Desert storm"], 0],
    ["Local faults are dangerous because:", ["They can be close to cities", "They cannot move", "They stop shaking", "They create rainfall"], 0]
  ],
  bicol: [
    ["What is magma at the surface called?", ["Lava", "Ashfall", "Lahar", "Fault"], 0],
    ["High-silica magma is usually:", ["More viscous", "Always runny", "Gas-free", "Seawater"], 0],
    ["Dissolved volcanic gases are:", ["Volatiles", "Stripes", "Faults", "Fossils"], 0],
    ["A steam blast with little/no new magma is:", ["Phreatic", "Transform", "Divergent", "Seafloor spreading"], 0],
    ["Sticky gas-rich magma tends to be:", ["Explosive", "Always silent", "Impossible", "A P wave"], 0]
  ],
  zambales: [
    ["Pinatubo's 1991 eruption is known for:", ["Lahars and pyroclastic flows", "No hazards", "Only tides", "Only rifts"], 0],
    ["Lahars follow mostly:", ["Valleys and channels", "Mountain peaks", "Cloud paths", "Road signs"], 0],
    ["Rain can remobilize:", ["Loose ash and debris", "P waves", "Magnetic stripes", "Pangaea"], 0],
    ["Ashfall can affect:", ["Breathing and roofs", "Only stars", "Only tides", "Only compass needles"], 0],
    ["Pyroclastic flows require:", ["Exclusion zones", "Beach games", "Elevators", "Open windows"], 0]
  ],
  batanes: [
    ["Weathering means:", ["Breaking rock in place", "Transporting sediment", "Depositing sediment", "Subducting plates"], 0],
    ["Erosion means:", ["Transporting sediment", "Breaking rock only", "Making magma", "Finding epicenter"], 0],
    ["Sedimentation means:", ["Depositing sediment", "Fault slip", "Gas release", "Magnetic reversal"], 0],
    ["Vegetation usually:", ["Reduces erosion", "Always increases erosion", "Creates P waves", "Stops all weather"], 0],
    ["Strong waves can shape:", ["Coastlines", "Only volcano vents", "Only clouds", "Only mantle rocks"], 0]
  ]
};

const islandGameChallenges = {
  luzon: {
    prompt: "Choose the evidence pair that best supports continental drift.",
    choices: ["Mesosaurus fossils on South America and Africa", "Daily tides in Manila Bay", "Clouds above the ocean"],
    answer: 0,
    success: "Correct. Matching fossils on separated continents support continental drift."
  },
  palawan: {
    prompt: "Match the arrows that move away from each other.",
    choices: ["Divergent boundary", "Convergent boundary", "Transform boundary"],
    answer: 0,
    success: "Correct. Divergent plates move apart and form new crust."
  },
  visayas: {
    prompt: "Pick the safest action during strong shaking.",
    choices: ["Drop, Cover, and Hold", "Run beside windows", "Use an elevator"],
    answer: 0,
    success: "Correct. Drop, Cover, and Hold reduces injury during shaking."
  },
  bohol: {
    prompt: "Which wave wins the race to the station?",
    choices: ["P wave", "S wave", "Surface wave"],
    answer: 0,
    success: "Correct. P waves are the fastest seismic waves."
  },
  mindanao: {
    prompt: "Identify the source that is a trench.",
    choices: ["Philippine Trench", "Valley Fault", "Philippine Fault Zone"],
    answer: 0,
    success: "Correct. Trenches mark subduction zones."
  },
  bicol: {
    prompt: "Choose the safest route during lahar warning.",
    choices: ["Move to higher ground away from river channels", "Follow the river valley", "Wait on a bridge"],
    answer: 0,
    success: "Correct. Lahars follow valleys and channels."
  },
  zambales: {
    prompt: "What makes Pinatubo lahars continue after eruption?",
    choices: ["Rain remobilizes loose ash and debris", "P waves melt ash", "Wind creates magma"],
    answer: 0,
    success: "Correct. Rain can remobilize ash into dangerous flows."
  },
  batanes: {
    prompt: "Choose the tool that helps reduce coastal erosion.",
    choices: ["Vegetation cover", "Removing all plants", "Steeper bare slopes"],
    answer: 0,
    success: "Correct. Vegetation helps hold sediment in place."
  }
};

const glossary = [
  ["Pangaea", "Ancient supercontinent used to explain matching continents."],
  ["Continental drift", "Idea that continents changed position over geologic time."],
  ["Magnetic striping", "Mirror patterns in ocean crust recording magnetic reversals."],
  ["Mid-ocean ridge", "Divergent boundary where new oceanic crust forms."],
  ["Subduction", "One plate sinks beneath another at a convergent boundary."],
  ["Transform fault", "Boundary where plates slide past each other horizontally."],
  ["Stress", "Force per area that deforms rocks."],
  ["Fault", "Break in rock where movement has occurred."],
  ["Focus", "Point underground where earthquake rupture begins."],
  ["Epicenter", "Surface point directly above the focus."],
  ["P wave", "Fast compressional body wave; travels through solids and fluids."],
  ["S wave", "Slower shear body wave; travels only through solids."],
  ["Liquefaction", "Water-saturated ground loses strength during shaking."],
  ["Lahar", "Volcanic mudflow made of water, ash, and rock debris."],
  ["Viscosity", "Resistance to flow; higher viscosity traps gas more easily."],
  ["Phreatomagmatic", "Explosive eruption from magma-water interaction."]
];

const landforms = {
  "Chocolate Hills": {
    province: "Bohol",
    coords: [9.83, 124.17],
    description: "Rounded limestone hills shaped by weathering, erosion, vegetation cover, and long-term drainage changes.",
    base: "karst hills"
  },
  "Mayon Volcano Surroundings": {
    province: "Albay",
    coords: [13.25, 123.69],
    description: "Volcanic slopes modified by ash, lava, pyroclastic deposits, river erosion, and lahars.",
    base: "volcanic cone"
  },
  "Batanes Coastline": {
    province: "Batanes",
    coords: [20.45, 121.97],
    description: "Wave-cut cliffs and coastal slopes shaped by wind, rain, wave energy, and rock resistance.",
    base: "coast"
  },
  "Banaue Rice Terraces": {
    province: "Ifugao",
    coords: [16.92, 121.06],
    description: "Mountain slopes where vegetation, water control, and sediment retention reduce erosion.",
    base: "terraces"
  },
  "Cagayan River": {
    province: "Cagayan Valley",
    coords: [17.62, 121.73],
    description: "A river system that erodes outer bends, transports sediment, and deposits floodplain materials.",
    base: "river valley"
  },
  "Hundred Islands": {
    province: "Pangasinan",
    coords: [16.2, 120.04],
    description: "Limestone islands shaped by marine erosion, solution weathering, and sediment movement.",
    base: "islands"
  }
};

const plates = [
  { name: "Pacific Plate", coords: [5, -155], speed: "7-11 cm/yr, generally northwest", neighbors: "North American, Philippine Sea, Indo-Australian, Nazca, Cocos", countries: "Japan, Philippines, New Zealand nearby margins", volcanoes: "Japan arc, Aleutians, Tonga-Kermadec", earthquakes: "Ring of Fire subduction zones", characteristics: "Largest oceanic plate; many convergent margins." },
  { name: "Eurasian Plate", coords: [48, 75], speed: "1-3 cm/yr regionally variable", neighbors: "African, Arabian, Indo-Australian, Philippine Sea, North American", countries: "Europe, Russia, China, mainland Southeast Asia", volcanoes: "Mediterranean arcs, western Pacific arcs nearby", earthquakes: "Himalaya collision, Anatolia, western Pacific margins", characteristics: "Large continental plate with collision and subduction margins." },
  { name: "Philippine Sea Plate", coords: [20, 135], speed: "6-8 cm/yr, generally west-northwest", neighbors: "Pacific, Eurasian/Sunda, Indo-Australian", countries: "Philippines, Japan, Taiwan nearby", volcanoes: "Izu-Bonin-Mariana, Philippine volcanic arcs nearby", earthquakes: "Philippine Trench, Ryukyu, Mariana region", characteristics: "Oceanic plate east of the Philippines." },
  { name: "North American Plate", coords: [48, -105], speed: "1-3 cm/yr west-southwest in many references", neighbors: "Pacific, Eurasian, Caribbean, Cocos", countries: "USA, Canada, Greenland, parts of Russia", volcanoes: "Cascades, Alaska", earthquakes: "San Andreas, Alaska subduction", characteristics: "Includes continental and oceanic lithosphere." },
  { name: "South American Plate", coords: [-18, -60], speed: "2-3 cm/yr generally westward", neighbors: "Nazca, African, Caribbean, Antarctic", countries: "Brazil, Argentina, Chile, Peru", volcanoes: "Andes volcanic belt", earthquakes: "Peru-Chile trench megathrust", characteristics: "Western edge is an active convergent margin." },
  { name: "African Plate", coords: [1, 20], speed: "2-3 cm/yr generally northeast", neighbors: "South American, Eurasian, Arabian, Antarctic, Indo-Australian", countries: "Most of Africa", volcanoes: "East African Rift, Cameroon line", earthquakes: "East African Rift, Mediterranean margin", characteristics: "Rifting in the east; passive Atlantic margin." },
  { name: "Antarctic Plate", coords: [-78, 20], speed: "1-2 cm/yr", neighbors: "African, Indo-Australian, Pacific, Nazca, South American", countries: "Antarctica", volcanoes: "Mount Erebus", earthquakes: "Ocean-ridge boundaries around Antarctica", characteristics: "Mostly surrounded by divergent boundaries." },
  { name: "Indo-Australian Plate", coords: [-25, 125], speed: "5-7 cm/yr north to northeast", neighbors: "Eurasian, Pacific, Antarctic, African", countries: "Australia, India region, Indonesia nearby", volcanoes: "Indonesia arc, Papua New Guinea nearby", earthquakes: "Sunda trench, Himalaya collision", characteristics: "Often treated as Indian and Australian plates in detailed models." },
  { name: "Nazca Plate", coords: [-15, -110], speed: "7-9 cm/yr eastward", neighbors: "Pacific, Cocos, Antarctic, South American", countries: "Peru, Chile, Ecuador nearby", volcanoes: "Andes volcanic belt", earthquakes: "Peru-Chile trench", characteristics: "Oceanic plate subducting below South America." },
  { name: "Cocos Plate", coords: [9, -92], speed: "7-9 cm/yr northeast", neighbors: "Pacific, Nazca, Caribbean, North American", countries: "Mexico, Guatemala, Costa Rica nearby", volcanoes: "Central American volcanic arc", earthquakes: "Middle America Trench", characteristics: "Small oceanic plate under Central America." },
  { name: "Arabian Plate", coords: [24, 45], speed: "2-3 cm/yr north-northeast", neighbors: "African, Eurasian, Indo-Australian", countries: "Saudi Arabia, Yemen, Oman, UAE", volcanoes: "Harrat volcanic fields", earthquakes: "Zagros collision, Red Sea rift", characteristics: "Moves away from Africa at the Red Sea and collides with Eurasia." },
  { name: "Caribbean Plate", coords: [15, -75], speed: "1-2 cm/yr eastward", neighbors: "North American, South American, Cocos, Nazca", countries: "Caribbean islands, Central America margins", volcanoes: "Lesser Antilles arc", earthquakes: "Haiti, Puerto Rico trench region", characteristics: "Small plate with transform and subduction boundaries." }
];

const riskSites = [
  { name: "Metro Manila", coords: [14.6, 121.0], risk: "Very High", faults: "Valley Fault System nearby; West Valley Fault is the key urban hazard.", trenches: "Manila Trench offshore west of Luzon", volcanoes: "Taal and Pinatubo are regional volcanic hazards.", quakes: "The 1990 Luzon earthquake and repeated local events are major preparedness references." },
  { name: "Bohol", coords: [9.85, 124.14], risk: "High", faults: "North Bohol Fault was mapped after the 2013 Mw 7.2 Bohol earthquake.", trenches: "Negros Trench and other offshore structures affect regional hazard.", volcanoes: "No major active volcano in Bohol; volcanic hazards are regional.", quakes: "2013 Bohol earthquake produced ground rupture, uplift, landslides, and strong shaking." },
  { name: "Eastern Mindanao", coords: [7.6, 126.4], risk: "Very High", faults: "Philippine Fault Zone segments and local faults cross Mindanao.", trenches: "Philippine Trench offshore east; Cotabato Trench affects south-central Mindanao.", volcanoes: "Apo, Leonard Kniaseff, Matutum, Parker and other Mindanao systems.", quakes: "Large trench and fault earthquakes make tsunami and aftershock checks important." },
  { name: "Bicol", coords: [13.25, 123.69], risk: "High", faults: "Local active faults and Philippine Fault-related structures influence shaking.", trenches: "Philippine Trench and East Luzon Trough influence eastern hazards.", volcanoes: "Mayon, Bulusan, Iriga, Isarog and nearby systems.", quakes: "Earthquake, lahar, ashfall, and volcanic risk must be planned together." },
  { name: "Central Luzon", coords: [15.4, 120.8], risk: "High", faults: "Philippine Fault Zone, local faults, and Valley Fault System to the south.", trenches: "Manila Trench offshore; subduction affects western Luzon.", volcanoes: "Pinatubo and Arayat regionally relevant.", quakes: "The 1990 Luzon earthquake is a major historical case for shaking and landslides." }
];

const historicalEarthquakes = [
  {
    name: "1990 Luzon Earthquake",
    coords: [15.7, 121.2],
    magnitude: "M7.8",
    date: "July 16, 1990",
    detail: "A destructive earthquake associated with the Philippine Fault system. It caused severe damage in Baguio, Cabanatuan, Dagupan, and nearby areas, and is a key case for ground shaking, liquefaction, landslides, and building safety."
  },
  {
    name: "1976 Moro Gulf Earthquake and Tsunami",
    coords: [6.3, 124.0],
    magnitude: "M8.1",
    date: "August 17, 1976",
    detail: "One of the deadliest Philippine earthquake disasters. Offshore rupture generated a major tsunami affecting coastal communities around Moro Gulf, making it important for trench and tsunami-risk lessons."
  },
  {
    name: "2013 Bohol Earthquake",
    coords: [9.86, 124.07],
    magnitude: "M7.2",
    date: "October 15, 2013",
    detail: "Generated strong shaking, landslides, uplift, and a newly recognized surface rupture now known as the North Bohol Fault. It is useful for fault formation, reverse faulting, and earthquake hazards."
  },
  {
    name: "1994 Mindoro Earthquake and Tsunami",
    coords: [13.5, 121.1],
    magnitude: "M7.1",
    date: "November 15, 1994",
    detail: "A coastal earthquake that produced a damaging tsunami in Oriental Mindoro. It supports lessons about offshore earthquakes, coastal evacuation, and tsunami warning awareness."
  },
  {
    name: "2012 Negros Oriental Earthquake",
    coords: [9.97, 123.14],
    magnitude: "M6.9",
    date: "February 6, 2012",
    detail: "A damaging Visayas earthquake that triggered landslides and strong shaking. It is helpful for studying local faults, slope hazards, and community preparedness."
  },
  {
    name: "2019 Cotabato Earthquake Sequence",
    coords: [6.9, 125.1],
    magnitude: "up to M6.6",
    date: "October 2019",
    detail: "A damaging sequence in Mindanao with repeated strong events. It helps students understand aftershocks, clustered earthquakes, and why repeated shaking increases structural risk."
  }
];

const canvaLessons = [
  ["Lesson 1 Canva Material", "https://www.canva.com/design/DAG39-BNZV8/cZhaEUOXnSvPQq-Ux6p7FA/view?utm_content=DAG39-BNZV8&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=ha9aadb5c7b&fbclid=IwY2xjawS21jBleHRuA2FlbQIxMQBzcnRjBmFwcF9pZAEwAAEe1dtZfsoSzY7dPxjTOJ_uuKy5XAGEJ3H4LzpGH7j6rtXKzNS4R2vE2UFWuDU_aem_em1UoOJViX39xbEn8Pj-xg#1"],
  ["Lesson 2 Canva Material", "https://www.canva.com/design/DAG5iPTahpI/iksDoX-Zpe2fy6s-cpwKBg/view?utm_content=DAG5iPTahpI&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h718ed56909&fbclid=IwY2xjawS21lNleHRuA2FlbQIxMQBzcnRjBmFwcF9pZAEwAAEeP1JcJJZIpBvnoOSqTfCNGPB_FEPfJ2mGV-KvtpvpXsSEhjyXOCBPocv5vRg_aem_tZXi1G1HYpsFAvhmQ1mktw#1"],
  ["Lesson 3 Canva Material", "https://www.canva.com/design/DAG5rwngO0g/oK8wUchACQHkmvB9RcJXdw/view?utm_content=DAG5rwngO0g&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hea67958d90&fbclid=IwY2xjawS21mxleHRuA2FlbQIxMQBzcnRjBmFwcF9pZAEwAAEeZUC790FX-rS0YW1nfir95wovOc7HwNwQGLZRBOFzA2dQClQFdyapXIa9pqI_aem_l0ZZFc-Xa7QR-tG25FKcHw"],
  ["Lesson 4 Canva Material", "https://www.canva.com/design/DAG6Z5TybzM/tca9LCbx6Zl7Y9A3k2ahJA/view?utm_content=DAG6Z5TybzM&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h104c6303e1&fbclid=IwY2xjawS21m9leHRuA2FlbQIxMQBzcnRjBmFwcF9pZAEwAAEeRKKhjX-7wWWdEusN13-mSsYSGaOHCWE6SXzDAbomGXk-9Ng6hDGbii-5iFE_aem_Vc3Z9J4ltoqgon2sIAvM1g"],
  ["Lesson 5 Canva Material", "https://www.canva.com/design/DAG7DsE54ag/wt4NHvKVs0e0QaIjxKMl7g/view?utm_content=DAG7DsE54ag&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h0963e77f3f&fbclid=IwY2xjawS21nZleHRuA2FlbQIxMQBzcnRjBmFwcF9pZAEwAAEe1fp42cMrCr7GRgLdDA39gpDqrfa-wfmbly6jVFPEb7hroBti-Hf8DE71b7U_aem_-DTTyAgqSvos79opEsvrMQ"],
  ["Lesson 6 Canva Material", "https://www.canva.com/design/DAG9rtU2VoU/qzePz4AKaKG6klzknja_MQ/view?utm_content=DAG9rtU2VoU&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hcd017c15b0&fbclid=IwY2xjawS21ntleHRuA2FlbQIxMQBzcnRjBmFwcF9pZAEwAAEe6NI6YlX-Q11i24Cr-bJRxM9uLb6NijhsrPPJ8q9JLYdhFfsPWayDlDRWW18_aem_p6BPhOdbj5-iWQsfBn0QpA"],
  ["Lesson 7 Canva Material", "https://www.canva.com/design/DAHAFsMEaZE/tFO7F6WLPdOiXsICaIXjjA/view?utm_content=DAHAFsMEaZE&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hc2cc5d1dd7&fbclid=IwY2xjawS21opleHRuA2FlbQIxMQBzcnRjBmFwcF9pZAEwAAEekOJ10ltwbyUXqApWSbLNtYzVhUz4EpY_x4tW-d6icubPnQffVCet8xEDFtE_aem_ZQcsFjQH5D5lIccGVPjR7Q"],
  ["Lesson 8 Canva Material", "https://www.canva.com/design/DAHA7l99ees/5AqtBfiVw7nbq9lTjxeasg/view?utm_content=DAHA7l99ees&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h339bcb2174&fbclid=IwY2xjawS21plleHRuA2FlbQIxMQBzcnRjBmFwcF9pZAEwAAEe8Z38a7BETzf6QfrZ6T6KZ7vn8nlZPY8q_9-jAwE1ogxi0WVLfJ0ihiAR5MA_aem_GbhhjenthmplFDEde1IbZg"]
];

const boundaries = {
  divergent: {
    title: "Divergent Boundary",
    prompt: "Drag the plates apart.",
    shows: ["Rising magma", "New crust formation", "Mid-ocean ridge", "Rift valley"],
    example: "Mid-Atlantic Ridge; East African Rift"
  },
  convergent: {
    title: "Convergent Boundary",
    prompt: "Push the plates together.",
    shows: ["Subduction", "Volcano formation", "Mountain building", "Ocean trench formation", "Earthquakes"],
    example: "Philippine Trench; Andes; Himalayas for continent-continent collision"
  },
  transform: {
    title: "Transform Boundary",
    prompt: "Slide plates horizontally.",
    shows: ["Stress buildup", "Fault movement", "Sudden earthquakes"],
    example: "San Andreas Fault; Philippine Fault Zone strike-slip segments"
  }
};

const libraryItems = [
  { title: "Earth and Space 2 Reviewer", category: "Plate Tectonics", type: "PowerPoint source", detail: "Source deck: 181 slides covering plate tectonics, earthquakes, volcanism, terminology, and 80 questions." },
  ...canvaLessons.map(([title, url], index) => ({ title, category: "Learning Materials", url, type: "Canva lesson", detail: `Uploaded lesson link ${index + 1} for Earth and Space 2 learning materials.` })),
  { title: "PHIVOLCS Latest Earthquakes", category: "PHIVOLCS Resources", url: "https://earthquake.phivolcs.dost.gov.ph/", type: "Official live website", detail: "Check current earthquake bulletins and official parameters." },
  { title: "PHIVOLCS FaultFinder", category: "PHIVOLCS Resources", url: "https://faultfinder.phivolcs.dost.gov.ph/", type: "Official map", detail: "Search active faults and distance from mapped fault traces." },
  { title: "Volcanoes of the Philippines", category: "Volcanoes", url: "https://www.phivolcs.dost.gov.ph/index.php/volcano-hazard/volcanoes-of-the-philippines", type: "Official reference", detail: "PHIVOLCS volcano information and classification." },
  { title: "USGS Plate Tectonics", category: "Plate Tectonics", url: "https://www.usgs.gov/programs/earthquake-hazards/plate-tectonics", type: "Reference", detail: "Global plate tectonics background and diagrams." }
];

const studentRows = [
  ["Mika", "Luzon", "92%", "Needs volcano extension"],
  ["Rafi", "Bohol", "88%", "Strong wave vocabulary"],
  ["Aya", "Mindanao", "79%", "Review trench vs fault"],
  ["Nico", "Bicol", "95%", "Ready for challenge set"],
  ["Sam", "Palawan", "73%", "Needs boundary simulator replay"]
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

document.addEventListener("DOMContentLoaded", () => {
  applyRoleMode();
  setupLogin();
  setupAvatar();
  setupNavigation();
  setupVillage();
  setupVoyage();
  setupIslandMission();
  setupMissions();
  setupWeathering();
  setupPlateExplorer();
  setupBoundary();
  setupRisk();
  setupLibrary();
  setupDashboard();
  setupAssistant();
  setupThemeAndSound();
  $("#closeReminder").addEventListener("click", () => $("#expeditionReminder").classList.remove("is-active"));
  $("#forceVoyage").addEventListener("click", goToVoyage);
  updateStats();
  requestAnimationFrame(landformAnimationLoop);
});

function setupLogin() {
  $$(".role").forEach((button) => {
    button.addEventListener("click", () => {
      state.role = button.dataset.role;
      $$(".role").forEach((b) => b.classList.toggle("is-selected", b === button));
    });
  });

  $("#loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (state.role === "teacher") {
      showScreen("gameScreen");
      applyRoleMode();
      setView("dashboard");
      return;
    }
    applyRoleMode();
    showScreen("gameScreen");
    setView("village");
    renderVillage();
  });
}

function applyRoleMode() {
  document.body.dataset.role = state.role;
  $$("[data-teacher-only]").forEach((el) => {
    el.style.display = state.role === "teacher" ? "" : "none";
  });
}

function showScreen(id) {
  $$(".screen").forEach((screen) => screen.classList.toggle("is-active", screen.id === id));
}

function setupAvatar() {
  const groups = [
    ["skin", ["#8d5524", "#b8794f", "#d6a176", "#f0c6a3", "#6b3f2a"]],
    ["hair", ["#26140c", "#442416", "#7b4528", "#c9823f", "#111827"]],
    ["cloth", ["#2c82c9", "#2d8f63", "#cf5f45", "#6d5bd0", "#0f766e"]],
    ["accent", ["#ffd45e", "#f59e0b", "#ec4899", "#38bdf8", "#f4f4f5"]]
  ];
  const grid = $("#customGrid");
  grid.innerHTML = groups.map(([name, colors]) => `
    <div>
      <strong>${capitalize(name)}</strong>
      <div class="swatches" data-group="${name}">
        ${colors.map((color) => `<button type="button" class="swatch" style="background:${color}" data-color="${color}" aria-label="${name} ${color}"></button>`).join("")}
      </div>
    </div>
  `).join("") + `
    <label>Hair style
      <select id="hairStyleSelect">
        <option>Short</option>
        <option>Long</option>
        <option>Curly</option>
      </select>
    </label>
    <label>Outfit
      <select id="outfitSelect">
        <option>Explorer</option>
        <option>Pirate Navigator</option>
        <option>Field Geologist</option>
        <option>Island Cartographer</option>
      </select>
    </label>
    <label>Accessory
      <select id="accessorySelect">
        <option>Hat</option>
        <option>Spyglass</option>
        <option>Map</option>
      </select>
    </label>
    <button class="primary guide-character-btn" id="guideCharacter" type="button">Use Guide Character</button>
  `;

  $("#explorerName").value = state.avatar.name;
  $("#outfitSelect").value = state.avatar.outfit;
  $("#hairStyleSelect").value = state.avatar.hairStyle || "Short";
  $("#accessorySelect").value = state.avatar.accessory || "Hat";
  grid.addEventListener("click", (event) => {
    const swatch = event.target.closest(".swatch");
    if (!swatch) return;
    const group = swatch.parentElement.dataset.group;
    state.avatar[group] = swatch.dataset.color;
    state.avatar.character = "custom";
    renderAvatar();
  });
  $("#outfitSelect").addEventListener("change", (event) => {
    state.avatar.outfit = event.target.value;
    state.avatar.character = "custom";
    renderAvatar();
  });
  $("#hairStyleSelect").addEventListener("change", (event) => {
    state.avatar.hairStyle = event.target.value;
    state.avatar.character = "custom";
    renderAvatar();
  });
  $("#accessorySelect").addEventListener("change", (event) => {
    state.avatar.accessory = event.target.value;
    state.avatar.character = "custom";
    renderAvatar();
  });
  $("#guideCharacter").addEventListener("click", () => {
    state.avatar.character = "guide";
    state.avatar.name = $("#explorerName").value.trim() || state.avatar.name || "Guide";
    renderAvatar();
  });
  $("#saveAvatar").addEventListener("click", () => {
    state.avatar.name = $("#explorerName").value.trim() || "Explorer";
    localStorage.setItem("esa_avatar", JSON.stringify(state.avatar));
    $("#playerLabel").textContent = state.avatar.name;
    showScreen("gameScreen");
    renderVillage();
  });
  renderAvatar();
}

function renderAvatar() {
  if (state.avatar.character === "guide") {
    $("#avatarPreview").innerHTML = `<img class="guide-avatar-preview" src="./assets/explorer-guide.png" alt="Guide character avatar">`;
    $("#playerLabel").textContent = state.avatar.name;
    return;
  }
  const outfitClass = `outfit-${slug(state.avatar.outfit || "Explorer")}`;
  const hairClass = `hair-${slug(state.avatar.hairStyle || "Short")}`;
  const accessoryClass = `accessory-${slug(state.avatar.accessory || "Hat")}`;
  $("#avatarPreview").innerHTML = `<div class="avatar ${outfitClass} ${hairClass} ${accessoryClass}" style="--skin:${state.avatar.skin};--hair:${state.avatar.hair};--cloth:${state.avatar.cloth};--accent:${state.avatar.accent}"><span class="hat"></span></div>`;
  $$(".swatches").forEach((group) => {
    const key = group.dataset.group;
    group.querySelectorAll(".swatch").forEach((swatch) => swatch.classList.toggle("is-selected", swatch.dataset.color === state.avatar[key]));
  });
  $("#playerLabel").textContent = state.avatar.name;
}

function setupNavigation() {
  if (innerWidth < 980) $("#sideNav").classList.add("is-closed");
  $("#menuToggle").addEventListener("click", () => $("#sideNav").classList.toggle("is-closed"));
  $$("#sideNav button").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.id === "customizeAvatar") {
        showScreen("creatorScreen");
        return;
      }
      if (button.dataset.view === "dashboard" && state.role !== "teacher") return;
      setView(button.dataset.view);
    });
  });
}

function setView(view) {
  if (!view) return;
  state.view = view;
  $$(".view").forEach((section) => section.classList.toggle("is-active", section.id === `view-${view}`));
  $$("#sideNav button").forEach((button) => button.classList.toggle("is-active", button.dataset.view === view));
  $("#missionLabel").textContent = $(`#sideNav button[data-view="${view}"]`)?.textContent || "Expedition";
  setTimeout(() => {
    if (view === "map" && window.phMissionMap) window.phMissionMap.invalidateSize();
    if (view === "plates" && window.worldPlateMap) window.worldPlateMap.invalidateSize();
    if (view === "risk" && window.riskMap) window.riskMap.invalidateSize();
    if (view === "weathering") drawLandform();
    if (view === "voyage") drawVoyage();
    if (view === "island") {
      renderIslandMission(missions[state.currentIsland % missions.length]);
      drawIslandPanel();
    }
    if (view === "dashboard") drawProgressChart();
  }, 80);
  if (innerWidth < 980) $("#sideNav").classList.add("is-closed");
}

function setupVillage() {
  const player = { x: 150, y: 390, vy: 0, moving: false, jump: false };
  window.villagePlayer = player;
  document.addEventListener("keydown", (event) => {
    movementKeys[event.key.toLowerCase()] = true;
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(event.key.toLowerCase())) event.preventDefault();
  });
  document.addEventListener("keyup", (event) => movementKeys[event.key.toLowerCase()] = false);
  $("#jumpBtn").addEventListener("click", () => movementKeys[" "] = true);
  $("#skipDock").addEventListener("click", playCinematic);

  const joystick = $("#joystick");
  joystick.addEventListener("pointerdown", (event) => {
    joystick.setPointerCapture(event.pointerId);
    handleJoy(event);
  });
  joystick.addEventListener("pointermove", handleJoy);
  joystick.addEventListener("pointerup", () => {
    movementKeys.arrowleft = movementKeys.arrowright = movementKeys.arrowup = movementKeys.arrowdown = false;
    joystick.querySelector("span").style.transform = "translate(0,0)";
  });

  function handleJoy(event) {
    if (!event.pressure && event.type !== "pointerdown") return;
    const rect = joystick.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const limit = 28;
    const x = Math.max(-limit, Math.min(limit, dx));
    const y = Math.max(-limit, Math.min(limit, dy));
    joystick.querySelector("span").style.transform = `translate(${x}px,${y}px)`;
    movementKeys.arrowleft = x < -10;
    movementKeys.arrowright = x > 10;
    movementKeys.arrowup = y < -10;
    movementKeys.arrowdown = y > 10;
  }

  function loop() {
    const keys = movementKeys;
    const speed = keys.shift ? 5 : 3.2;
    player.moving = false;
    if (keys.a || keys.arrowleft) { player.x -= speed; player.moving = true; }
    if (keys.d || keys.arrowright) { player.x += speed; player.moving = true; }
    if (keys.w || keys.arrowup) { player.y -= speed; player.moving = true; }
    if (keys.s || keys.arrowdown) { player.y += speed; player.moving = true; }
    if ((keys[" "] || keys.spacebar) && !player.jump) { player.vy = -12; player.jump = true; keys[" "] = false; }
    player.y += player.vy;
    player.vy += 0.65;
    if (player.y > 390) { player.y = 390; player.vy = 0; player.jump = false; }
    player.x = Math.max(55, Math.min(870, player.x));
    if (player.x > 760 && player.y > 320) playCinematic();
    renderVillage();
    requestAnimationFrame(loop);
  }
  loop();
}

function renderVillage() {
  const canvas = $("#villageCanvas");
  const ctx = canvas.getContext("2d");
  const p = window.villagePlayer || { x: 150, y: 390, moving: false, jump: false };
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, "#7bd5f1");
  sky.addColorStop(1, "#dcfbff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawCloud(ctx, 110, 72); drawCloud(ctx, 640, 88); drawCloud(ctx, 440, 48);
  ctx.fillStyle = "#37a87c"; ctx.beginPath(); ctx.ellipse(405, 505, 520, 165, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f4d78a"; ctx.beginPath(); ctx.ellipse(335, 485, 360, 112, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1c9ab1"; ctx.fillRect(710, 370, 250, 190);
  ctx.strokeStyle = "#87512f"; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(690, 380); ctx.lineTo(900, 380); ctx.stroke();
  ctx.fillStyle = "#87512f"; for (let x = 704; x < 900; x += 36) ctx.fillRect(x, 382, 16, 84);
  drawPirateShip(ctx, 824, 315, 0.8);
  ctx.fillStyle = "#6b9d44"; ctx.fillRect(78, 280, 80, 110); ctx.fillStyle = "#a85d37"; ctx.fillRect(110, 320, 22, 82);
  ctx.fillStyle = "#2d8f63"; ctx.beginPath(); ctx.arc(120, 278, 72, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7f4b32"; ctx.fillRect(285, 310, 95, 70); ctx.fillStyle = "#d94f3d"; ctx.beginPath(); ctx.moveTo(272, 314); ctx.lineTo(333, 262); ctx.lineTo(396, 314); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff8e6"; ctx.fillRect(312, 333, 28, 46);
  drawPlayer(ctx, p.x, p.y, p);
  ctx.fillStyle = "#15313a"; ctx.font = "700 20px system-ui"; ctx.fillText("Dock", 796, 404);
}

function drawCloud(ctx, x, y) {
  ctx.fillStyle = "rgba(255,255,255,.85)";
  ctx.beginPath();
  ctx.arc(x, y, 28, 0, Math.PI * 2);
  ctx.arc(x + 34, y - 12, 38, 0, Math.PI * 2);
  ctx.arc(x + 76, y, 30, 0, Math.PI * 2);
  ctx.fillRect(x - 5, y, 92, 24);
  ctx.fill();
}

function drawPlayer(ctx, x, y, p) {
  const bounce = p.moving ? Math.sin(Date.now() / 90) * 4 : Math.sin(Date.now() / 500) * 2;
  if (state.avatar.character === "guide" && guideSprite.complete && guideSprite.naturalWidth) {
    ctx.save();
    ctx.translate(x, y + bounce);
    ctx.fillStyle = "rgba(0,0,0,.18)";
    ctx.beginPath(); ctx.ellipse(0, 60, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(guideSprite, -44, -120, 88, 168);
    ctx.restore();
    return;
  }
  const outfit = state.avatar.outfit || "Explorer";
  ctx.save();
  ctx.translate(x, y + bounce);
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.beginPath(); ctx.ellipse(0, 58, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = outfit === "Field Geologist" ? "#e5c07b" : state.avatar.cloth; ctx.fillRect(-23, -12, 46, 58);
  if (outfit === "Island Cartographer") {
    ctx.fillStyle = "#fff1c0"; ctx.fillRect(-18, -7, 36, 20);
  }
  ctx.fillStyle = state.avatar.accent; ctx.fillRect(-36, -7, 14, 48); ctx.fillRect(22, -7, 14, 48);
  ctx.fillStyle = "#21313a"; ctx.fillRect(-20, 42, 16, 40); ctx.fillRect(5, 42, 16, 40);
  ctx.fillStyle = state.avatar.skin; ctx.beginPath(); ctx.arc(0, -38, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.avatar.hair; ctx.beginPath(); ctx.arc(0, -50, 28, Math.PI, Math.PI * 2); ctx.fill();
  if (state.avatar.hairStyle === "Long") {
    ctx.fillRect(-25, -44, 12, 50); ctx.fillRect(13, -44, 12, 50);
  }
  if (state.avatar.hairStyle === "Curly") {
    for (let i = -24; i <= 24; i += 12) { ctx.beginPath(); ctx.arc(i, -58, 9, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = outfit === "Pirate Navigator" ? "#111827" : state.avatar.accent;
  ctx.fillRect(-34, -67, 68, 12); ctx.fillRect(-16, -88, 32, 24);
  if (state.avatar.accessory === "Spyglass") {
    ctx.fillStyle = "#6b3f2a"; ctx.fillRect(28, -18, 42, 10); ctx.fillStyle = state.avatar.accent; ctx.fillRect(62, -20, 10, 14);
  }
  if (state.avatar.accessory === "Map") {
    ctx.fillStyle = "#fff1c0"; ctx.fillRect(-62, -10, 28, 22); ctx.strokeStyle = "#9b6a2f"; ctx.strokeRect(-62, -10, 28, 22);
  }
  ctx.restore();
}

function drawPirateShip(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#5b2f20";
  ctx.beginPath();
  ctx.moveTo(-95, 35); ctx.lineTo(92, 35); ctx.lineTo(56, 82); ctx.lineTo(-65, 82); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2c170f"; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#7a452b";
  for (let i = -62; i < 62; i += 28) ctx.fillRect(i, 42, 12, 30);
  ctx.fillStyle = "#4a2618";
  ctx.fillRect(-6, -88, 10, 128); ctx.fillRect(50, -48, 9, 86); ctx.fillRect(-58, -34, 8, 72);
  ctx.fillStyle = "#111827";
  ctx.beginPath(); ctx.moveTo(6, -82); ctx.lineTo(80, -22); ctx.lineTo(6, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff1c0";
  ctx.beginPath(); ctx.moveTo(-8, -78); ctx.lineTo(-78, -24); ctx.lineTo(-8, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#111827"; ctx.fillRect(54, -72, 46, 24);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(72, -60, 5, 0, Math.PI * 2); ctx.arc(84, -60, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function playCinematic() {
  const cinematic = $("#cinematic");
  if (cinematic.classList.contains("is-active")) return;
  $("#forceVoyage").hidden = true;
  cinematic.classList.add("is-active");
  clearTimeout(boardingTimer);
  boardingTimer = setTimeout(() => {
    $("#forceVoyage").hidden = false;
    $("#forceVoyage").focus();
  }, 2000);
}

function goToVoyage() {
  clearTimeout(boardingTimer);
  $("#cinematic").classList.remove("is-active");
  setView("voyage");
  drawVoyage();
}

function setupVoyage() {
  window.ship = { x: 108, y: 446, angle: 0, trail: [] };
  $("#dockIsland").addEventListener("click", dockAtCurrentIsland);
  $("#openCurrentMission").addEventListener("click", dockAtCurrentIsland);
  $("#backToVillage").addEventListener("click", () => setView("village"));
  $$(".ship-touch-controls button").forEach((button) => {
    const key = button.dataset.shipKey;
    button.addEventListener("pointerdown", () => movementKeys[key] = true);
    button.addEventListener("pointerup", () => movementKeys[key] = false);
    button.addEventListener("pointerleave", () => movementKeys[key] = false);
  });
  renderVoyageSteps();
  requestAnimationFrame(voyageLoop);
}

function voyageLoop() {
  const ship = window.ship;
  if (ship && state.view === "voyage") {
    const speed = movementKeys.shift ? 4.5 : 2.7;
    let dx = 0, dy = 0;
    if (movementKeys.a || movementKeys.arrowleft) dx -= speed;
    if (movementKeys.d || movementKeys.arrowright) dx += speed;
    if (movementKeys.w || movementKeys.arrowup) dy -= speed;
    if (movementKeys.s || movementKeys.arrowdown) dy += speed;
    ship.x = Math.max(60, Math.min(940, ship.x + dx));
    ship.y = Math.max(80, Math.min(520, ship.y + dy));
    if (dx || dy) ship.angle = Math.atan2(dy, dx || 0.01);
    const nearest = voyageIslandPositions()
      .map((island, index) => ({ index, dist: Math.hypot(ship.x - island.x, ship.y - island.y) }))
      .sort((a, b) => a.dist - b.dist)[0];
    state.nearestIslandIndex = nearest && nearest.dist <= 86 ? nearest.index : null;
    if (dx || dy) {
      ship.trail = [...(ship.trail || []), { x: ship.x, y: ship.y, life: 1 }].slice(-32);
    }
    ship.trail = (ship.trail || []).map((item) => ({ ...item, life: item.life - 0.018 })).filter((item) => item.life > 0);
    const hazard = voyageHazards().find((item) => {
      const pos = currentHazardPosition(item, Date.now() / 1000);
      return Math.hypot(ship.x - pos.x, ship.y - pos.y) < item.r;
    });
    if (hazard) {
      ship.x -= dx * 4;
      ship.y -= dy * 4;
      ship.bump = 18;
    }
    ship.bump = Math.max(0, (ship.bump || 0) - 1);
    $("#dockIsland").disabled = state.nearestIslandIndex === null;
    drawVoyage();
  }
  requestAnimationFrame(voyageLoop);
}

function voyageIslandPositions() {
  return [
    { x: 190, y: 180 }, { x: 388, y: 115 }, { x: 590, y: 198 }, { x: 792, y: 116 },
    { x: 846, y: 356 }, { x: 620, y: 444 }, { x: 390, y: 380 }, { x: 198, y: 428 }
  ];
}

function voyageHazards() {
  return [
    { type: "rock", x: 300, y: 250, r: 44, move: 0 },
    { type: "whirlpool", x: 520, y: 318, r: 54, move: 0.7 },
    { type: "storm", x: 742, y: 256, r: 58, move: 0.55 },
    { type: "wave", x: 710, y: 462, r: 48, move: 0.8 }
  ];
}

function currentHazardPosition(hazard, t) {
  return {
    x: hazard.x + Math.sin(t * 1.15 + hazard.x) * (hazard.move || 0) * 42,
    y: hazard.y + Math.cos(t * 1.05 + hazard.y) * (hazard.move || 0) * 24
  };
}

function drawVoyage() {
  const canvas = $("#voyageCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const t = Date.now() / 1000;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const water = ctx.createLinearGradient(0, 0, 0, canvas.height);
  water.addColorStop(0, "#5bd6ef");
  water.addColorStop(1, "#117f9e");
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(255,255,255,.28)";
  ctx.lineWidth = 3;
  for (let y = 40; y < canvas.height; y += 44) {
    ctx.beginPath();
    for (let x = 0; x <= canvas.width; x += 24) {
      const yy = y + Math.sin(x / 55 + t * 1.6) * 7;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  drawShipInteriorFrame(ctx);
  const points = voyageIslandPositions();
  points.forEach((point, i) => {
    const mission = missions[i];
    const done = state.completed.includes(mission.id);
    const current = i === state.currentIsland % missions.length || i === state.nearestIslandIndex;
    drawMapIsland(ctx, point.x, point.y, mission.topic, current, done);
  });
  voyageHazards().forEach((hazard) => drawHazard(ctx, hazard, t));
  ctx.strokeStyle = "rgba(255,214,109,.75)";
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  points.forEach((point, i) => i ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
  ctx.stroke();
  ctx.setLineDash([]);
  const ship = window.ship || { x: 108, y: 446, angle: 0 };
  (ship.trail || []).forEach((dot, index) => {
    ctx.fillStyle = `rgba(255,248,230,${Math.max(0, dot.life) * 0.42})`;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, 5 + index * 0.12, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.save();
  ctx.translate(ship.x, ship.y + Math.sin(t * 3) * 3);
  ctx.rotate(ship.angle);
  drawPirateShip(ctx, 0, (ship.bump || 0) ? Math.sin(t * 30) * 5 : 0, 0.42);
  ctx.restore();
  const target = missions[state.currentIsland % missions.length];
  ctx.fillStyle = "#15313a";
  ctx.font = "900 25px system-ui";
  ctx.fillText(`Next Island: ${target.title}`, 28, 42);
  ctx.font = "700 16px system-ui";
  ctx.fillText("Use WASD or arrow keys to steer the ship. Dock button unlocks near the glowing island.", 28, 70);
  ctx.fillStyle = "rgba(255,252,236,.9)";
  ctx.fillRect(26, 88, 430, 96);
  ctx.fillStyle = "#15313a";
  ctx.font = "800 15px system-ui";
  ctx.fillText("Avoid rocks, whirlpools, storm clouds, and tall waves.", 44, 116);
  ctx.fillText("Dock only when the glowing island is close.", 44, 142);
  ctx.fillText("The ship leaves a trail so you can steer like a maze game.", 44, 168);
}

function drawHazard(ctx, hazard, t) {
  ctx.save();
  const pos = currentHazardPosition(hazard, t);
  ctx.translate(pos.x, pos.y);
  if (hazard.type === "rock") {
    ctx.fillStyle = "#4d5961";
    ctx.beginPath(); ctx.moveTo(-36, 24); ctx.lineTo(-14, -30); ctx.lineTo(18, -22); ctx.lineTo(38, 24); ctx.closePath(); ctx.fill();
  } else if (hazard.type === "whirlpool") {
    ctx.strokeStyle = "rgba(255,255,255,.8)";
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, 12 + i * 10, t + i, t + Math.PI * 1.45 + i);
      ctx.stroke();
    }
  } else if (hazard.type === "storm") {
    ctx.fillStyle = "rgba(39,57,72,.82)";
    ctx.beginPath(); ctx.arc(-22, 0, 24, 0, Math.PI * 2); ctx.arc(6, -12, 32, 0, Math.PI * 2); ctx.arc(36, 2, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f8c645"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4, 20); ctx.lineTo(-8, 48); ctx.lineTo(18, 36); ctx.lineTo(8, 66); ctx.stroke();
  } else {
    ctx.strokeStyle = "rgba(255,255,255,.78)";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-42, 0); ctx.quadraticCurveTo(-12, -28, 18, 0); ctx.quadraticCurveTo(36, 18, 52, 0); ctx.stroke();
  }
  ctx.restore();
}

function drawShipInteriorFrame(ctx) {
  ctx.fillStyle = "rgba(85,47,32,.22)";
  ctx.fillRect(0, 500, 1000, 80);
  ctx.strokeStyle = "rgba(91,47,32,.5)";
  ctx.lineWidth = 8;
  for (let x = 0; x < 1000; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, 506); ctx.lineTo(x + 44, 580); ctx.stroke();
  }
}

function drawMapIsland(ctx, x, y, label, current, done) {
  ctx.save();
  if (current) {
    ctx.fillStyle = "rgba(255,214,109,.38)";
    ctx.beginPath(); ctx.arc(x, y, 74 + Math.sin(Date.now() / 240) * 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = done ? "#68b66a" : "#f4d78a";
  ctx.beginPath();
  ctx.ellipse(x, y, 70, 42, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2d8f63";
  ctx.beginPath(); ctx.arc(x - 26, y - 17, 20, 0, Math.PI * 2); ctx.arc(x + 18, y - 12, 28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7f4b32"; ctx.fillRect(x + 36, y - 38, 8, 34);
  ctx.fillStyle = "#2d8f63"; ctx.beginPath(); ctx.arc(x + 40, y - 44, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#15313a"; ctx.font = "800 13px system-ui"; ctx.textAlign = "center"; ctx.fillText(label, x, y + 66);
  ctx.restore();
}

function dockAtCurrentIsland() {
  const index = Number.isInteger(state.nearestIslandIndex) ? state.nearestIslandIndex : state.currentIsland % missions.length;
  state.currentIsland = index;
  localStorage.setItem("esa_current_island", state.currentIsland);
  renderVoyageSteps();
  const mission = missions[index];
  renderIslandMission(mission);
  setView("island");
}

function renderVoyageSteps() {
  $("#voyageSteps").innerHTML = missions.map((mission, i) => `<li class="${i === state.currentIsland ? "current" : ""}">${mission.title}</li>`).join("");
}

function setupIslandMission() {
  $("#backToShip").addEventListener("click", () => setView("voyage"));
  $("#nextIsland").addEventListener("click", () => {
    const mission = missions[state.currentIsland % missions.length];
    completeMission(mission.id);
    state.currentIsland = (missions.findIndex((item) => item.id === mission.id) + 1) % missions.length;
    persistProgress();
    renderVoyageSteps();
    setTimeout(() => setView("voyage"), 700);
  });
  $("#islandTabs").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-panel]");
    if (!button) return;
    state.islandPanel = button.dataset.panel;
    $$("#islandTabs button").forEach((item) => item.classList.toggle("is-selected", item === button));
    renderIslandControls(missions[state.currentIsland % missions.length]);
    drawIslandPanel();
  });
  $("#islandControls").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (button) {
      window.islandAction = button.dataset.action;
      $$("#islandControls button[data-action]").forEach((item) => item.classList.toggle("is-selected", item === button));
      if (button.dataset.action === "Rotate Piece") window.continentRotation = ((window.continentRotation || 0) + Math.PI / 10) % (Math.PI * 2);
      drawIslandPanel();
      return;
    }
    const quizButton = event.target.closest("button[data-quiz]");
    if (quizButton) {
      const mission = missions[state.currentIsland % missions.length];
      const questionIndex = Number(quizButton.dataset.quiz);
      const question = islandQuestionSets[mission.id][questionIndex];
      const correct = Number(quizButton.dataset.choice) === question[2];
      state.quizPicked[`${mission.id}-${questionIndex}`] = Number(quizButton.dataset.choice);
      state.quizCorrect[`${mission.id}-${questionIndex}`] = correct;
      if (correct && questionIndex < 4) state.quizIndex = questionIndex + 1;
      renderIslandControls(mission);
      drawIslandPanel();
      return;
    }
    const gameButton = event.target.closest("button[data-game-choice]");
    if (gameButton) {
      const mission = missions[state.currentIsland % missions.length];
      const challenge = islandGameChallenges[mission.id];
      const correct = Number(gameButton.dataset.gameChoice) === challenge.answer;
      $("#gameFeedback").textContent = correct ? challenge.success : "Try another choice. Use the lesson clue and simulation.";
      $$("#islandControls [data-game-choice]").forEach((item) => item.classList.remove("correct", "wrong"));
      gameButton.classList.add(correct ? "correct" : "wrong");
      return;
    }
    if (event.target.closest("[data-complete-island]")) {
      completeMission(missions[state.currentIsland % missions.length].id);
      return;
    }
    if (event.target.closest("[data-go-next-island]")) {
      state.currentIsland = (state.currentIsland + 1) % missions.length;
      persistProgress();
      renderVoyageSteps();
      setView("voyage");
    }
  });
  const canvas = $("#islandCanvas");
  canvas.addEventListener("pointerdown", (event) => {
    if (state.islandPanel !== "simulation" || missions[state.currentIsland % missions.length].id !== "luzon") return;
    window.draggingContinent = true;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!window.draggingContinent) return;
    const rect = canvas.getBoundingClientRect();
    window.continentDrag = {
      x: (event.clientX - rect.left) / rect.width * canvas.width - 480,
      y: (event.clientY - rect.top) / rect.height * canvas.height - 250
    };
    drawIslandPanel();
  });
  canvas.addEventListener("pointerup", () => window.draggingContinent = false);
}

function renderIslandMission(mission) {
  const config = islandConfigs[mission.id];
  $("#islandEyebrow").textContent = mission.topic;
  $("#islandTitle").textContent = mission.title;
  $("#islandLesson").innerHTML = `<span class="badge">${config.reward}</span>
    <h3>${mission.title}</h3>
    <p><strong>Lesson:</strong> ${mission.lesson}</p>
    <p><strong>Simulation:</strong> ${config.simulation}</p>
    <p><strong>Game:</strong> ${config.game}</p>
    <p><strong>How to complete:</strong> Try the simulation and game tabs, then answer the quiz to open the treasure chest.</p>
    <button class="secondary" onclick="document.querySelector('[data-panel=&quot;simulation&quot;]').click()">Next: Simulation</button>`;
  state.islandPanel = "lesson";
  state.quizIndex = 0;
  window.islandAction = config.controls[0];
  $$("#islandTabs button").forEach((item) => item.classList.toggle("is-selected", item.dataset.panel === "lesson"));
  renderIslandControls(mission);
  drawIslandPanel();
}

function renderIslandControls(mission) {
  const config = islandConfigs[mission.id];
  if (state.islandPanel === "lesson") {
    $("#islandControls").innerHTML = `<button class="secondary" type="button" onclick="document.querySelector('[data-panel=&quot;simulation&quot;]').click()">Next</button>
      <button class="secondary" type="button" onclick="document.querySelector('#backToShip').click()">Back</button>
      <button class="primary" data-complete-island type="button">Open Treasure Chest</button>`;
    return;
  }
  if (state.islandPanel === "game") {
    const challenge = islandGameChallenges[mission.id];
    const gizmo = mission.id === "luzon" ? `<a class="primary" href="https://gizmos.explorelearning.com/find-gizmos/launch-gizmo?resourceId=633" target="_blank" rel="noreferrer">Open Mission 1 Gizmo Preview</a>` : "";
    $("#islandControls").innerHTML = `<div class="game-preview">
      <div class="game-preview-frame">
        <span>${mission.id === "luzon" ? "ExploreLearning Gizmo Preview" : "Island Mini Game"}</span>
        <strong>${mission.title}</strong>
      </div>
      <p>${config.game}</p>
      ${gizmo}
      <div class="game-challenge">
        <strong>${challenge.prompt}</strong>
        <div class="quiz-options">${challenge.choices.map((choice, index) => `<button class="quiz-pick" data-game-choice="${index}" type="button">${choice}</button>`).join("")}</div>
        <p id="gameFeedback" class="feedback-line">Choose one answer to play.</p>
      </div>
      <button class="secondary" type="button" onclick="document.querySelector('[data-panel=&quot;quiz&quot;]').click()">Next: Quiz</button>
      <button class="secondary" type="button" onclick="document.querySelector('[data-panel=&quot;simulation&quot;]').click()">Back</button>
    </div>`;
    return;
  }
  if (state.islandPanel === "quiz") {
    const questions = islandQuestionSets[mission.id] || [];
    const index = Math.min(state.quizIndex || 0, questions.length - 1);
    const [q, options] = questions[index];
    const answered = state.quizCorrect[`${mission.id}-${index}`];
    const picked = state.quizPicked[`${mission.id}-${index}`];
    const solved = questions.filter((_, qi) => state.quizCorrect[`${mission.id}-${qi}`]).length;
    $("#islandControls").innerHTML = `<div class="quiz-stack">
      <div class="quiz-status"><strong>Checkpoint Quiz</strong><span id="quizProgress">${solved}/5 correct</span></div>
      <div class="quiz-card active-quiz-card">
        <p>${index + 1}. ${q}</p>
        <div class="quiz-options">${options.map((option, oi) => {
          const cls = picked === oi ? (answered ? "correct" : "wrong") : "";
          return `<button class="quiz-pick ${cls}" data-quiz="${index}" data-choice="${oi}" type="button">${option}</button>`;
        }).join("")}</div>
        <p class="feedback-line">${answered ? "Correct. Next checkpoint unlocked." : answered === false ? "Try again. Use the lesson clue." : "Choose an answer to check it."}</p>
      </div>
      <button class="primary" data-complete-island type="button">Open Treasure Chest</button>
      <button class="secondary" data-go-next-island type="button">Sail to Another Island</button>
      <button class="secondary" type="button" onclick="document.querySelector('[data-panel=&quot;game&quot;]').click()">Back</button>
    </div>`;
    return;
  }
  const rotate = mission.id === "luzon" ? ["Rotate Piece"] : [];
  $("#islandControls").innerHTML = `<p class="sim-note">${config.simulation}</p>` + [...config.controls, ...rotate].map((control, index) => `<button data-action="${control}" class="${index === 0 ? "is-selected" : ""}" type="button">${control}</button>`).join("") +
    `<button class="secondary" type="button" onclick="document.querySelector('[data-panel=&quot;game&quot;]').click()">Next: Game</button>
    <button class="secondary" type="button" onclick="document.querySelector('[data-panel=&quot;lesson&quot;]').click()">Back</button>`;
}

function drawIslandPanel() {
  const mission = missions[state.currentIsland % missions.length];
  const canvas = $("#islandCanvas");
  if (!canvas || !mission) return;
  const ctx = canvas.getContext("2d");
  const panel = state.islandPanel;
  const action = window.islandAction || islandConfigs[mission.id].controls[0];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawIslandBackground(ctx, mission);
  if (panel === "lesson") drawIslandLessonCanvas(ctx, mission);
  if (panel === "simulation") drawIslandSimulation(ctx, mission, action);
  if (panel === "game") drawIslandGame(ctx, mission, action);
  if (panel === "quiz") drawIslandQuiz(ctx, mission);
}

function drawIslandBackground(ctx, mission) {
  const theme = {
    luzon: ["#83d9f3", "#7dbb5d"],
    palawan: ["#60d5df", "#d3bd62"],
    visayas: ["#9dd7ff", "#76aa68"],
    bohol: ["#94d7f3", "#c8a453"],
    mindanao: ["#7ac7e8", "#689b59"],
    bicol: ["#8fdcf5", "#7a7666"],
    zambales: ["#95d6ee", "#8f8065"],
    batanes: ["#79d0ef", "#5f9c73"]
  }[mission.id] || ["#8fdcf5", "#68b66a"];
  const grad = ctx.createLinearGradient(0, 0, 0, 560);
  grad.addColorStop(0, theme[0]); grad.addColorStop(0.55, "#e4fbff"); grad.addColorStop(1, theme[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 960, 560);
  drawCloud(ctx, 110, 70); drawCloud(ctx, 690, 90);
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.fillRect(0, 402, 960, 12);
}

function drawIslandLessonCanvas(ctx, mission) {
  drawPlayer(ctx, 118, 394, { moving: true });
  ctx.fillStyle = "rgba(255,248,230,.92)";
  ctx.fillRect(245, 92, 560, 300);
  ctx.fillStyle = "#15313a";
  ctx.font = "900 32px system-ui";
  ctx.fillText(mission.title, 280, 145);
  ctx.font = "700 18px system-ui";
  wrapText(ctx, mission.competency, 280, 190, 480, 28);
  wrapText(ctx, "Choose Simulation, Game, or Quiz above. Use Next after completing the island to sail onward.", 280, 280, 480, 26);
}

function drawIslandSimulation(ctx, mission, action) {
  const t = Date.now() / 650;
  ctx.fillStyle = "#15313a";
  ctx.font = "900 26px system-ui";
  ctx.fillText(`Simulation: ${action}`, 28, 42);
  if (mission.id === "luzon") drawContinentalDriftSim(ctx, action, t);
  if (mission.id === "palawan") drawBoundaryMiniSim(ctx, action, t);
  if (mission.id === "visayas") drawFaultStressSim(ctx, action, t);
  if (mission.id === "bohol") drawWaveRaceSim(ctx, action, t);
  if (mission.id === "mindanao") drawPhilippineSourceSim(ctx, action, t);
  if (mission.id === "bicol") drawVolcanoMiniSim(ctx, action, t);
  if (mission.id === "zambales") drawLaharMiniSim(ctx, action, t);
  if (mission.id === "batanes") drawCoastProcessSim(ctx, action, t);
}

function drawIslandGame(ctx, mission, action) {
  const challenge = islandGameChallenges[mission.id];
  ctx.fillStyle = "rgba(255,248,230,.94)";
  ctx.fillRect(52, 74, 856, 370);
  ctx.fillStyle = "#15313a";
  ctx.font = "900 30px system-ui";
  ctx.fillText("Island Mini Game", 88, 126);
  ctx.font = "700 19px system-ui";
  wrapText(ctx, challenge.prompt, 88, 170, 720, 30);
  const cards = challenge.choices;
  cards.forEach((choice, i) => {
    const x = 100 + i * 270;
    const y = 290;
    ctx.fillStyle = i === 0 ? "#f8c645" : "#216b76";
    ctx.beginPath();
    ctx.roundRect(x, y, 220, 86, 8);
    ctx.fill();
    ctx.fillStyle = i === 0 ? "#15313a" : "#ffffff";
    ctx.font = "900 17px system-ui";
    wrapText(ctx, choice, x + 16, y + 32, 184, 23);
  });
  ctx.fillStyle = "#15313a";
  ctx.font = "800 16px system-ui";
  ctx.fillText("Choose your answer in the game panel below.", 88, 420);
}

function drawIslandQuiz(ctx, mission) {
  ctx.fillStyle = "rgba(255,248,230,.96)";
  ctx.fillRect(64, 64, 832, 410);
  ctx.fillStyle = "#15313a";
  ctx.font = "900 28px system-ui";
  ctx.fillText("Checkpoint Quiz", 100, 120);
  ctx.font = "700 18px system-ui";
  wrapText(ctx, "Answer one checkpoint at a time below the diagram. Correct answers unlock the next checkpoint and prepare the treasure chest.", 100, 168, 640, 28);
  const solved = (islandQuestionSets[mission.id] || []).filter((_, qi) => state.quizCorrect[`${mission.id}-${qi}`]).length;
  for (let i = 0; i < 5; i++) {
    const x = 150 + i * 128;
    ctx.fillStyle = i < solved ? "#2d8f63" : "#216b76";
    ctx.beginPath(); ctx.arc(x, 318, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "white"; ctx.font = "900 20px system-ui"; ctx.textAlign = "center";
    ctx.fillText(String(i + 1), x, 326);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#15313a";
  ctx.font = "800 18px system-ui";
  ctx.fillText(`${solved}/5 checkpoints complete`, 100, 428);
}

function drawContinentalDriftSim(ctx, action, t) {
  const apart = action === "Separate Continents" || action === "Show Fossils" || action === "Show Rock Belts";
  const offset = apart ? 115 + Math.sin(t) * 8 : 20;
  const drag = window.continentDrag || { x: 0, y: 0 };
  const rotation = window.continentRotation || 0;
  drawContinent(ctx, 405 - offset, 250, "#6fbf73", "South America");
  ctx.save();
  ctx.translate(525 + offset + drag.x * 0.25, 250 + drag.y * 0.25);
  ctx.rotate(rotation);
  drawContinent(ctx, 0, 0, "#76aa68", "Africa");
  ctx.restore();
  if (action === "Show Fossils") {
    drawEvidenceDot(ctx, 330 - offset, 240, "Mesosaurus");
    drawEvidenceDot(ctx, 570 + offset + drag.x * 0.25, 238 + drag.y * 0.25, "Mesosaurus");
  }
  if (action === "Show Rock Belts") {
    ctx.strokeStyle = "#7b4528"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(344 - offset, 296); ctx.lineTo(430 - offset, 330); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(520 + offset + drag.x * 0.25, 292 + drag.y * 0.25); ctx.lineTo(606 + offset + drag.x * 0.25, 326 + drag.y * 0.25); ctx.stroke();
  }
  ctx.fillStyle = "#15313a"; ctx.font = "800 18px system-ui";
  wrapText(ctx, apart ? "Drag or rotate Africa. Matching fossils, rock belts, and coastline fit are evidence that continents were once joined." : "Pangaea rebuilt: coastlines fit together before seafloor spreading moved continents apart.", 245, 452, 520, 24);
}

function drawContinent(ctx, x, y, color, label) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 108); ctx.bezierCurveTo(x - 104, y - 70, x - 84, y + 28, x - 42, y + 88);
  ctx.bezierCurveTo(x - 8, y + 126, x + 56, y + 88, x + 50, y + 30);
  ctx.bezierCurveTo(x + 98, y - 14, x + 68, y - 98, x - 38, y - 108);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#15313a"; ctx.font = "800 15px system-ui"; ctx.fillText(label, x - 52, y + 136);
}

function drawEvidenceDot(ctx, x, y, label) {
  ctx.fillStyle = "#f8c645"; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#15313a"; ctx.font = "800 13px system-ui"; ctx.fillText(label, x - 42, y - 22);
}

function drawBoundaryMiniSim(ctx, action, t) {
  const mode = action.toLowerCase();
  const pull = mode.includes("divergent") ? 80 : mode.includes("convergent") ? -58 : 0;
  const slide = mode.includes("transform") ? Math.sin(t * 2) * 55 : 0;
  ctx.fillStyle = "#6d695d";
  ctx.fillRect(210 - pull, 250 - slide, 230, 82);
  ctx.fillRect(520 + pull, 250 + slide, 230, 82);
  ctx.fillStyle = mode.includes("convergent") ? "#ef6f5a" : "#f8c645";
  ctx.beginPath(); ctx.arc(480, 290, mode.includes("divergent") ? 46 : 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#15313a"; ctx.font = "900 22px system-ui";
  ctx.fillText(mode.includes("convergent") ? "Subduction, trench, volcanoes" : mode.includes("transform") ? "Shear stress and shallow quakes" : "Rising magma and new crust", 284, 420);
}

function drawFaultStressSim(ctx, action, t) {
  const stress = action === "Release Quake" ? Math.abs(Math.sin(t * 3)) * 90 : 45 + Math.sin(t) * 18;
  ctx.fillStyle = "#8b6f47";
  ctx.fillRect(170, 240, 290, 140);
  ctx.fillRect(502, 240, 290, 140);
  ctx.strokeStyle = "#15313a"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(480, 210); ctx.lineTo(480, 410); ctx.stroke();
  ctx.strokeStyle = "#ef6f5a"; ctx.lineWidth = 4;
  for (let i = 0; i < stress / 9; i++) {
    ctx.beginPath(); ctx.arc(480, 310, i * 18, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "#15313a"; ctx.font = "900 20px system-ui";
  ctx.fillText(`${action}: stress ${stress.toFixed(0)}%`, 360, 450);
}

function drawWaveRaceSim(ctx, action, t) {
  const start = 120, station = 820;
  ctx.fillStyle = "#15313a"; ctx.fillRect(station, 160, 18, 250);
  [["P wave", 1.7, "#f8c645"], ["S wave", 1.05, "#22a9b6"], ["Surface wave", .72, "#ef6f5a"]].forEach(([label, speed, color], i) => {
    const x = Math.min(station, start + ((t * 90 * speed) % 760));
    const y = 205 + i * 72;
    ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(start, y); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#15313a"; ctx.font = "800 17px system-ui"; ctx.fillText(label, 54, y + 6);
  });
  ctx.fillText("P arrives first; S cannot travel through liquids.", 290, 456);
}

function drawPhilippineSourceSim(ctx, action, t) {
  ctx.fillStyle = "#f4d78a"; ctx.beginPath();
  ctx.ellipse(470, 270, 90, 220, .2, 0, Math.PI * 2); ctx.fill();
  const sources = [
    ["Philippine Fault", 470, 260, "#d71920"],
    ["Cotabato Trench", 420, 396, "#31516b"],
    ["Philippine Trench", 566, 280, "#31516b"],
    ["Valley Fault", 438, 155, "#d71920"]
  ];
  sources.forEach(([label, x, y, color]) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, action === label ? 18 + Math.sin(t * 4) * 4 : 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#15313a"; ctx.font = "800 14px system-ui"; ctx.fillText(label, x + 18, y + 4);
  });
  ctx.fillText("Click controls to inspect earthquake generators and likely hazards.", 220, 492);
}

function drawVolcanoMiniSim(ctx, action, t) {
  drawMountain(ctx, 480, 120, 380, 300, "#5d5c55", "#454b43");
  const explosive = action === "High Viscosity" || action === "More Gas" || action === "Water Interaction";
  ctx.fillStyle = explosive ? "#343a40" : "#ef4e37";
  for (let i = 0; i < (explosive ? 18 : 6); i++) {
    ctx.beginPath();
    ctx.arc(480 + Math.sin(i * 2 + t) * (30 + i * 4), 136 - i * 8 - Math.abs(Math.sin(t + i)) * 18, explosive ? 12 : 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ef4e37"; ctx.fillRect(466, 190, 28, explosive ? 54 : 135);
  ctx.fillStyle = "#15313a"; ctx.font = "900 20px system-ui";
  ctx.fillText(explosive ? "Gas-rich sticky magma: explosive eruption risk." : "Runny magma: more effusive lava flow.", 270, 472);
}

function drawLaharMiniSim(ctx, action, t) {
  drawMountain(ctx, 480, 88, 360, 290, "#777060", "#555448");
  const heavy = action === "Heavy Rain" || action === "Evacuate";
  for (let i = 0; i < (heavy ? 34 : 12); i++) {
    ctx.strokeStyle = "rgba(31,143,180,.5)";
    ctx.beginPath(); ctx.moveTo(260 + i * 14, 80); ctx.lineTo(246 + i * 14, 130); ctx.stroke();
  }
  ctx.fillStyle = "#8b6f47";
  ctx.beginPath(); ctx.moveTo(480, 245); ctx.bezierCurveTo(420, 350, 560, 380, 388, 520); ctx.lineTo(520, 520); ctx.bezierCurveTo(640, 380, 500, 350, 500, 245); ctx.fill();
  ctx.fillStyle = "#15313a"; ctx.font = "900 20px system-ui";
  ctx.fillText(heavy ? "Heavy rain remobilizes ash into fast lahar channels." : "Loose ash remains dangerous in valleys.", 234, 474);
}

function drawCoastProcessSim(ctx, action, t) {
  ctx.fillStyle = "#5f9c73"; ctx.fillRect(0, 270, 420, 290);
  ctx.fillStyle = "#f4d78a"; ctx.fillRect(380, 340, 260, 220);
  ctx.fillStyle = "#1f8fb4"; ctx.fillRect(620, 260, 340, 300);
  if (action === "Weathering") {
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = "#8b6f47"; ctx.beginPath(); ctx.arc(352 + Math.sin(i) * 38, 210 + i * 8, 4 + (i % 4), 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillText("Weathering: cliff rock breaks apart in place.", 284, 470);
  } else if (action === "Erosion") {
    for (let i = 0; i < 28; i++) {
      const x = 390 + ((Date.now() / 18 + i * 18) % 260);
      ctx.fillStyle = "#8b6f47"; ctx.beginPath(); ctx.arc(x, 382 + Math.sin(i + t) * 18, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillText("Erosion: waves and runoff transport sediment.", 284, 470);
  } else {
    ctx.fillStyle = "#c89f46"; ctx.fillRect(545, 408, 180 + Math.sin(t) * 24, 46);
    ctx.fillText("Sedimentation: material settles where energy drops.", 284, 470);
  }
  ctx.fillStyle = "#15313a"; ctx.font = "900 20px system-ui";
}

function setupMissions() {
  renderMissionCards();
  const map = makeLeafletMap("phMissionMap", [12.9, 122.6], 5);
  if (map) {
    window.phMissionMap = map;
    missions.forEach((mission) => {
      const marker = L.marker(mission.coords).addTo(map);
      marker.bindPopup(`<strong>${mission.title}</strong><br>${mission.topic}`);
      marker.on("click", () => renderMissionDetail(mission));
    });
    historicalEarthquakes.forEach((quake) => {
      L.circleMarker(quake.coords, {
        radius: 8,
        color: "#fff",
        weight: 2,
        fillColor: "#d71920",
        fillOpacity: 0.95
      }).addTo(map).bindPopup(`<strong>${quake.name}</strong><br>${quake.date}<br>${quake.magnitude}<br>${quake.detail}`);
    });
  }
  renderMissionDetail(missions[0]);
  $("#completeMission").addEventListener("click", () => completeMission(missions[state.currentIsland % missions.length].id));
  $("#closeTreasure").addEventListener("click", () => $("#treasure").classList.remove("is-active"));
}

function renderMissionCards() {
  $("#missionCards").innerHTML = missions.map((mission, index) => {
    const done = state.completed.includes(mission.id);
    return `<article class="mission-card" data-id="${mission.id}">
      <span class="badge">${done ? "Complete" : "Open"}</span>
      <h3>${mission.title}</h3>
      <p>${mission.competency}</p>
      <strong>${mission.game}</strong>
    </article>`;
  }).join("");
  $$("#missionCards .mission-card").forEach((card) => {
    card.addEventListener("click", () => {
      const mission = missions.find((item) => item.id === card.dataset.id);
      renderMissionDetail(mission);
    });
  });
}

function renderMissionDetail(mission) {
  const missionIndex = missions.findIndex((item) => item.id === mission.id);
  if (missionIndex >= 0) {
    state.currentIsland = missionIndex;
    localStorage.setItem("esa_current_island", state.currentIsland);
    renderVoyageSteps();
  }
  const activities = islandActivities(mission);
  $("#missionDetail").innerHTML = `<span class="badge">${mission.topic}</span>
    <h3>${mission.title}</h3>
    <p><strong>Competency:</strong> ${mission.competency}</p>
    <p>${mission.lesson}</p>
    <p><strong>Main mini game:</strong> ${mission.game}</p>
    <h3>Island Activities</h3>
    <ul>${activities.map((item) => `<li>${item}</li>`).join("")}</ul>
    <div class="quiz" data-mission="${mission.id}">
      <h3>Checkpoint Quiz</h3>
      <p>${mission.quiz.q}</p>
      <div class="quiz-options">${mission.quiz.options.map((option, index) => `<button class="secondary quiz-option" data-index="${index}">${option}</button>`).join("")}</div>
      <p class="quiz-result"></p>
    </div>`;
  $$(".quiz-option").forEach((button) => {
    button.addEventListener("click", () => {
      const correct = Number(button.dataset.index) === mission.quiz.answer;
      $(".quiz-result").textContent = correct ? `Correct. ${mission.badge} badge ready in the treasure chest.` : "Try again. Use the mission lesson clue above.";
      if (correct) completeMission(mission.id);
    });
  });
}

function islandActivities(mission) {
  const shared = [
    "Interactive lesson scroll with voice-narration prompt",
    "Treasure hunt checkpoint with glossary clues",
    "Competency quiz from the PowerPoint reviewer"
  ];
  const byTopic = {
    "Plate Tectonics": ["Continental Drift Puzzle", "Fossil Matching", "Seafloor Magnetic Stripe Sort"],
    "Plate Boundaries": ["Boundary Builder Simulation", "Major Plate Click Map", "Ridge-Trench-Transform Sorting Game"],
    "Earthquakes": ["Stress Lab: Tension, Compression, Shear", "Fault Formation Mini Model", "Earthquake Survival Challenge"],
    "Seismic Waves": ["P-Wave and S-Wave Race", "Epicenter Triangulation Challenge", "Surface-Wave Damage Sort"],
    "Philippine Hazards": ["PHIVOLCS Map Explorer", "Fault vs Trench Identification", "Community Safety Plan Challenge"],
    "Volcanoes": ["Magma Viscosity Mixer", "Eruption Type Selector", "Volcano Escape Route Game"],
    "Volcanic Hazards": ["Ashfall Safety Sort", "Lahar Valley Rescue", "Pyroclastic Flow Exclusion-Zone Challenge"],
    "Weathering and Erosion": ["Weathering-Erosion-Sedimentation Lab", "Landform Time-Lapse Challenge", "Sediment Path Tracer"]
  };
  return [...(byTopic[mission.topic] || []), ...shared];
}

function completeMission(id) {
  const missionIndex = missions.findIndex((mission) => mission.id === id);
  if (!state.completed.includes(id)) {
    state.completed.push(id);
    state.xp += 120;
    state.coins += 40;
  }
  if (missionIndex >= 0) state.currentIsland = (missionIndex + 1) % missions.length;
  persistProgress();
  $("#treasure").classList.add("is-active");
  updateStats();
  renderMissionCards();
  renderVoyageSteps();
  setupDashboard();
}

function persistProgress() {
  localStorage.setItem("esa_xp", state.xp);
  localStorage.setItem("esa_coins", state.coins);
  localStorage.setItem("esa_completed", JSON.stringify(state.completed));
  localStorage.setItem("esa_current_island", state.currentIsland);
}

function updateStats() {
  $("#xpStat").textContent = state.xp;
  $("#coinStat").textContent = state.coins;
  $("#levelStat").textContent = Math.max(1, Math.floor(state.xp / 300) + 1);
}

function setupThemeAndSound() {
  const savedDark = localStorage.getItem("esa_dark_mode") === "true";
  document.body.classList.toggle("dark-mode", savedDark);
  $("#darkModeToggle").textContent = savedDark ? "Light" : "Dark";
  $("#darkModeToggle").addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark-mode");
    document.body.classList.toggle("dark-mode", dark);
    localStorage.setItem("esa_dark_mode", String(dark));
    $("#darkModeToggle").textContent = dark ? "Light" : "Dark";
  });
  $("#musicToggle").addEventListener("click", () => {
    const panel = $("#musicPanel");
    if (panel.classList.contains("is-active")) {
      stopMusic();
      return;
    }
    $("#musicPanel").classList.add("is-active");
    $("#musicPanel").setAttribute("aria-hidden", "false");
    if (!$("#musicFrame").src) {
      $("#musicFrame").src = "https://www.youtube.com/embed/58bVfV_RL8Q?autoplay=1&loop=1&playlist=58bVfV_RL8Q";
    }
    $("#musicToggle").textContent = "Music On";
  });
  $("#closeMusic").addEventListener("click", stopMusic);
}

function stopMusic() {
  $("#musicPanel").classList.remove("is-active");
  $("#musicPanel").setAttribute("aria-hidden", "true");
  $("#musicFrame").src = "";
  $("#musicToggle").textContent = "Music";
}

function setupWeathering() {
  const select = $("#landformSelect");
  select.innerHTML = Object.keys(landforms).map((name) => `<option>${name}</option>`).join("");
  select.addEventListener("change", drawLandform);
  const controls = [
    ["rainfall", "Rainfall intensity"],
    ["wind", "Wind strength"],
    ["river", "River flow"],
    ["vegetation", "Vegetation cover"],
    ["rock", "Rock resistance"],
    ["slope", "Slope steepness"],
    ["time", "Time progression"]
  ];
  $("#landformControls").innerHTML = `<h3>Choose Process</h3>
    <div class="process-selector">
      <button class="process-btn is-selected" type="button" data-process="weathering">Weathering</button>
      <button class="process-btn" type="button" data-process="erosion">Erosion</button>
      <button class="process-btn" type="button" data-process="sedimentation">Sedimentation</button>
    </div>
    <h3>Environment Controls</h3>
    <div class="process-legend">
      <span class="weathering-key">Weathering: breaks rock</span>
      <span class="erosion-key">Erosion: moves sediment</span>
      <span class="sedimentation-key">Sedimentation: deposits sediment</span>
    </div>` + controls.map(([key, label]) => `
    <label>${label}
      <input type="range" min="0" max="100" value="${state.landform[key]}" data-factor="${key}">
    </label>`).join("") + `<p>Higher rainfall, river flow, slope, wind, and time increase erosion. Vegetation and stronger rock reduce erosion.</p>`;
  $("#landformControls").addEventListener("input", (event) => {
    if (!event.target.matches("input[type=range]")) return;
    state.landform[event.target.dataset.factor] = Number(event.target.value);
    drawLandform();
  });
  $("#landformControls").addEventListener("click", (event) => {
    const process = event.target.closest("[data-process]");
    if (!process) return;
    state.landformMode = process.dataset.process;
    $$(".process-btn").forEach((button) => button.classList.toggle("is-selected", button === process));
    drawLandform();
  });
  drawLandform();
}

function drawLandform() {
  const canvas = $("#landformCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const name = $("#landformSelect").value || "Chocolate Hills";
  const lf = landforms[name];
  const f = state.landform;
  const mode = state.landformMode || "weathering";
  const weathering = Math.max(5, (f.rainfall * 0.65 + f.wind * 0.35 + f.time * 0.55 - f.rock * 0.45) / 1.7);
  const erosion = Math.max(0, (f.rainfall + f.wind * 0.45 + f.river + f.slope + f.time * 0.8 - f.vegetation * 0.9 - f.rock * 0.7) / 4.2);
  const sediment = Math.max(8, (f.river + f.rainfall + f.time - f.slope * 0.35) / 3);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFocusedLandform(ctx, canvas, lf, name, mode, { weathering, erosion, sediment }, f);
  ctx.fillStyle = "#15313a";
  ctx.font = "800 25px system-ui";
  ctx.fillText(name, 28, 42);
  ctx.font = "600 16px system-ui";
  wrapText(ctx, lf.description, 28, 70, 420, 22);
  const explanation = {
    weathering: "Weathering breaks rock in place. Watch cracks and fragments form before anything is transported.",
    erosion: "Erosion transports weathered sediment by rain, wind, river flow, slope, waves, or gravity.",
    sedimentation: "Sedimentation deposits material where moving water or wind loses energy."
  }[mode];
  $("#landformReadout").innerHTML = `<span class="badge">${lf.province}</span><strong>Mode:</strong> ${capitalize(mode)} <strong>Weathering:</strong> ${weathering.toFixed(0)} <strong>Erosion:</strong> ${erosion.toFixed(0)} <strong>Sedimentation:</strong> ${sediment.toFixed(0)} <span>${explanation}</span>`;
}

function drawFocusedLandform(ctx, canvas, lf, name, mode, metrics, factors) {
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, "#8bdff3");
  sky.addColorStop(0.58, "#ecfbff");
  sky.addColorStop(1, "#f2d492");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f5d89b";
  ctx.fillRect(0, 438, canvas.width, 90);
  ctx.fillStyle = "#216b76";
  ctx.fillRect(610, 380, 290, 148);
  const title = {
    weathering: "Weathering: rock breaks in place",
    erosion: "Erosion: sediment is transported",
    sedimentation: "Sedimentation: sediment is deposited"
  }[mode];
  ctx.fillStyle = "rgba(255,248,230,.94)";
  ctx.fillRect(470, 84, 374, 130);
  ctx.fillStyle = "#15313a";
  ctx.font = "900 24px system-ui";
  wrapText(ctx, title, 492, 124, 315, 30);
  ctx.font = "700 15px system-ui";
  wrapText(ctx, lf.description, 492, 166, 320, 21);

  if (mode === "weathering") {
    drawMountain(ctx, 290, 140, 310, 320, "#777060", "#566450");
    const count = Math.min(30, 8 + Math.round(metrics.weathering / 3));
    ctx.strokeStyle = "#4a2d1d";
    ctx.lineWidth = 3;
    for (let i = 0; i < count; i++) {
      const x = 210 + (i * 31) % 170;
      const y = 190 + (i * 23) % 170;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(Date.now() / 260 + i) * 18, y + 28);
      ctx.lineTo(x - 10, y + 46);
      ctx.stroke();
    }
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = "#8b6f47";
      ctx.beginPath();
      ctx.arc(185 + i * 18, 430 - Math.sin(i) * 12, 5 + i % 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mode === "erosion") {
    ctx.fillStyle = "#6fbf73";
    ctx.beginPath();
    ctx.moveTo(70, 430); ctx.lineTo(300, 210 - factors.slope * .5); ctx.lineTo(520, 430); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#1f8fb4";
    ctx.lineWidth = 22 + factors.river * .18;
    ctx.beginPath();
    ctx.moveTo(210, 236);
    ctx.bezierCurveTo(275, 310, 365, 320, 465, 438);
    ctx.stroke();
    animateSedimentParticles(ctx, metrics.erosion, metrics.sediment);
    drawArrow(ctx, 300, 286, 430, 385, "#ef6f5a");
  } else {
    ctx.fillStyle = "#5f9c73";
    ctx.fillRect(80, 245, 330, 205);
    ctx.fillStyle = "#1f8fb4";
    ctx.beginPath();
    ctx.moveTo(370, 334); ctx.bezierCurveTo(485, 388, 560, 382, 650, 438); ctx.lineTo(430, 438); ctx.closePath(); ctx.fill();
    const layers = Math.min(7, 2 + Math.round(metrics.sediment / 15));
    for (let i = 0; i < layers; i++) {
      ctx.fillStyle = i % 2 ? "#c89f46" : "#e8bd67";
      ctx.fillRect(455 - i * 8, 430 - i * 18, 230 + i * 30, 18);
    }
    animateSedimentDeposit(ctx, metrics.sediment);
  }
}

function drawArrow(ctx, x1, y1, x2, y2, color) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(angle - .45) * 24, y2 - Math.sin(angle - .45) * 24);
  ctx.lineTo(x2 - Math.cos(angle + .45) * 24, y2 - Math.sin(angle + .45) * 24);
  ctx.closePath(); ctx.fill();
}

function animateWeatheringCracks(ctx, weathering) {
  ctx.strokeStyle = "#5b2f20";
  ctx.lineWidth = 2;
  const count = Math.min(34, 8 + Math.round(weathering / 3));
  for (let i = 0; i < count; i++) {
    const x = 120 + (i * 73) % 690;
    const y = 300 + Math.sin(i * 1.3) * 60;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 10 + Math.sin(Date.now() / 300 + i) * 8, y + 20);
    ctx.lineTo(x - 2, y + 34);
    ctx.stroke();
  }
}

function landformAnimationLoop() {
  if (state.view === "weathering") drawLandform();
  requestAnimationFrame(landformAnimationLoop);
}

function animateSedimentParticles(ctx, erosion, sediment) {
  const time = Date.now() / 1000;
  const count = Math.min(46, 8 + Math.round(erosion / 2));
  for (let i = 0; i < count; i++) {
    const phase = (time * (0.35 + erosion / 140) + i / count) % 1;
    const x = 260 + Math.sin(i * 1.7) * 60 + phase * 360;
    const y = 250 + phase * 245 + Math.sin(i + time * 4) * 12;
    ctx.fillStyle = phase > 0.78 ? "#c89f46" : "#8b6f47";
    ctx.beginPath();
    ctx.arc(x % 900, Math.min(510, y), 3 + sediment / 55, 0, Math.PI * 2);
    ctx.fill();
  }
}

function animateSedimentDeposit(ctx, sediment) {
  const width = 140 + sediment * 2.5 + Math.sin(Date.now() / 260) * 12;
  ctx.fillStyle = "rgba(200,159,70,.86)";
  ctx.beginPath();
  ctx.ellipse(620, 488, width, 34 + sediment * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#15313a";
  ctx.font = "800 16px system-ui";
  ctx.fillText("Growing sediment deposit", 520, 438);
}

function drawProcessLabels(ctx, weathering, erosion, sediment) {
  const labels = [
    ["Weathering breaks rock", 660, 120, "#8b6f47", weathering],
    ["Erosion transports pieces", 610, 250, "#1f8fb4", erosion],
    ["Sedimentation deposits material", 520, 470, "#c89f46", sediment]
  ];
  labels.forEach(([text, x, y, color, value]) => {
    if (value <= 0) return;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.88;
    ctx.fillRect(x - 10, y - 24, Math.min(260, 120 + value * 1.3), 34);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "white";
    ctx.font = "800 16px system-ui";
    ctx.fillText(text, x, y);
  });
}

function drawHill(ctx, x, base, height, green) {
  ctx.fillStyle = `rgb(${Math.max(68, 125 - green / 3)}, ${Math.min(160, 105 + green / 1.8)}, 70)`;
  ctx.beginPath();
  ctx.moveTo(x - 72, base);
  ctx.quadraticCurveTo(x, base - height * 1.55, x + 72, base);
  ctx.closePath();
  ctx.fill();
}

function drawMountain(ctx, x, y, width, height, color, shade) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x - width / 2, y + height); ctx.lineTo(x, y); ctx.lineTo(x + width / 2, y + height); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + width / 2, y + height); ctx.lineTo(x + 22, y + height); ctx.closePath(); ctx.fill();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  words.forEach((word) => {
    const test = `${line}${word} `;
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, x, y);
      line = `${word} `;
      y += lineHeight;
    } else line = test;
  });
  ctx.fillText(line, x, y);
}

function setupPlateExplorer() {
  renderPlateDetail(plates[2]);
  $("#plateList").innerHTML = plates.map((plate) => `<button class="plate-chip" data-name="${plate.name}"><strong>${plate.name}</strong><br><small>${plate.speed}</small></button>`).join("");
  $$(".plate-chip").forEach((button) => button.addEventListener("click", () => renderPlateDetail(plates.find((plate) => plate.name === button.dataset.name))));
  const map = makeLeafletMap("worldPlateMap", [12, 120], 2);
  if (map) {
    window.worldPlateMap = map;
    plates.forEach((plate) => {
      L.circleMarker(plate.coords, { radius: 10, color: "#15313a", fillColor: "#f8c645", fillOpacity: 0.88 }).addTo(map)
        .bindPopup(`<strong>${plate.name}</strong><br>${plate.speed}`)
        .on("click", () => renderPlateDetail(plate));
    });
    const boundaryLines = [
      [[36, 140], [20, 125], [8, 126], [-5, 132]],
      [[60, -150], [35, -125], [15, -105], [-20, -75]],
      [[30, -45], [0, -30], [-35, -15]],
      [[-55, -180], [-55, -90], [-55, 0], [-55, 90], [-55, 180]]
    ];
    boundaryLines.forEach((line) => L.polyline(line, { color: "#ef6f5a", weight: 3, dashArray: "8 8" }).addTo(map));
  }
}

function renderPlateDetail(plate) {
  $("#plateDetail").innerHTML = `<span class="badge">Major Plate</span>
    <h3>${plate.name}</h3>
    <p><strong>Movement:</strong> ${plate.speed}</p>
    <p><strong>Neighboring plates:</strong> ${plate.neighbors}</p>
    <p><strong>Countries nearby:</strong> ${plate.countries}</p>
    <p><strong>Associated volcanoes:</strong> ${plate.volcanoes}</p>
    <p><strong>Associated earthquakes:</strong> ${plate.earthquakes}</p>
    <p><strong>Characteristics:</strong> ${plate.characteristics}</p>`;
}

function setupBoundary() {
  $("#boundaryTabs").innerHTML = Object.keys(boundaries).map((key) => `<button class="${key === state.boundary ? "is-selected" : ""}" data-boundary="${key}">${capitalize(key)}</button>`).join("");
  $("#boundaryTabs").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    state.boundary = button.dataset.boundary;
    $$("#boundaryTabs button").forEach((b) => b.classList.toggle("is-selected", b === button));
    positionPlates(0, 0);
    renderBoundaryDetail();
  });
  ["leftPlate", "rightPlate"].forEach((id) => {
    const plate = $(`#${id}`);
    plate.addEventListener("pointerdown", (event) => {
      plate.setPointerCapture(event.pointerId);
      plate.dataset.startX = event.clientX;
      plate.dataset.startY = event.clientY;
    });
    plate.addEventListener("pointermove", (event) => {
      if (!plate.dataset.startX) return;
      const dx = Math.max(-115, Math.min(115, event.clientX - Number(plate.dataset.startX)));
      const dy = Math.max(-70, Math.min(70, event.clientY - Number(plate.dataset.startY)));
      positionPlates(id === "leftPlate" ? dx : -dx, dy);
    });
    plate.addEventListener("pointerup", () => {
      plate.dataset.startX = "";
      plate.dataset.startY = "";
    });
  });
  renderBoundaryDetail();
}

function positionPlates(amount, vertical) {
  const left = $("#leftPlate");
  const right = $("#rightPlate");
  if (state.boundary === "divergent") {
    left.style.transform = `translateX(${-Math.abs(amount)}px)`;
    right.style.transform = `translateX(${Math.abs(amount)}px)`;
    $(".magma").style.height = `${Math.min(170, 30 + Math.abs(amount))}px`;
    $(".magma").style.top = `${Math.max(26, 54 - Math.abs(amount) / 7)}%`;
    $("#effectLabel").textContent = Math.abs(amount) > 45 ? "New crust rises at the spreading center." : boundaries.divergent.prompt;
  } else if (state.boundary === "convergent") {
    left.style.transform = `translateX(${Math.abs(amount)}px) rotate(${Math.abs(amount) / 18}deg)`;
    right.style.transform = `translateX(${-Math.abs(amount)}px) translateY(${Math.abs(amount) / 6}px) rotate(${-Math.abs(amount) / 22}deg)`;
    $(".magma").style.height = `${Math.min(145, 15 + Math.abs(amount) * 0.8)}px`;
    $(".magma").style.top = `${Math.max(30, 57 - Math.abs(amount) / 9)}%`;
    $("#effectLabel").textContent = Math.abs(amount) > 45 ? "Subduction creates a trench, earthquakes, and volcanic arc." : boundaries.convergent.prompt;
  } else {
    left.style.transform = `translateY(${-Math.abs(vertical || amount)}px)`;
    right.style.transform = `translateY(${Math.abs(vertical || amount)}px)`;
    $(".magma").style.height = "0";
    $("#effectLabel").textContent = Math.abs(vertical || amount) > 36 ? "Stress releases as sudden strike-slip fault motion." : boundaries.transform.prompt;
  }
}

function renderBoundaryDetail() {
  const item = boundaries[state.boundary];
  $("#boundaryDetail").innerHTML = `<span class="badge">${item.title}</span>
    <h3>${item.prompt}</h3>
    <ul>${item.shows.map((point) => `<li>${point}</li>`).join("")}</ul>
    <p><strong>Real-world examples:</strong> ${item.example}</p>`;
}

function setupRisk() {
  renderRiskDetail(riskSites[0]);
  const map = makeLeafletMap("riskMap", [12.7, 122.7], 5);
  if (map) {
    window.riskMap = map;
    riskSites.forEach((site) => {
      L.circleMarker(site.coords, { radius: 11, color: "#fff", weight: 2, fillColor: site.risk === "Very High" ? "#ef4e37" : "#f59e0b", fillOpacity: 0.9 })
        .addTo(map).bindPopup(`<strong>${site.name}</strong><br>${site.risk} risk`).on("click", () => renderRiskDetail(site));
    });
    L.polyline([[18.6, 120.8], [16.4, 121.1], [14.2, 121.6], [12.4, 123.4], [10.9, 124.4], [8.5, 125.7], [6.5, 126.2]], { color: "#d63d32", weight: 4 }).addTo(map).bindPopup("Approximate Philippine Fault Zone trend");
    L.polyline([[19.5, 119.0], [16.2, 118.0], [13.4, 119.0]], { color: "#31516b", weight: 4, dashArray: "10 8" }).addTo(map).bindPopup("Manila Trench region");
    L.polyline([[17.8, 124.5], [13.0, 126.0], [9.0, 127.0], [6.0, 127.5]], { color: "#31516b", weight: 4, dashArray: "10 8" }).addTo(map).bindPopup("Philippine Trench region");
    [[13.25, 123.69, "Mayon"], [14.01, 120.99, "Taal"], [15.13, 120.35, "Pinatubo"], [10.41, 123.13, "Kanlaon"], [12.77, 124.05, "Bulusan"]].forEach(([lat, lng, name]) => {
      L.marker([lat, lng]).addTo(map).bindPopup(`${name} Volcano`);
    });
  }
}

function renderRiskDetail(site) {
  $("#riskDetail").innerHTML = `<span class="badge">${site.risk} Risk</span>
    <h3>${site.name}</h3>
    <p><strong>Nearby active faults:</strong> ${site.faults}</p>
    <p><strong>Nearby trenches:</strong> ${site.trenches}</p>
    <p><strong>Nearby volcanoes:</strong> ${site.volcanoes}</p>
    <p><strong>Earthquake history:</strong> ${site.quakes}</p>
    <p><strong>Student task:</strong> verify the latest earthquake bulletins and local hazard maps using PHIVOLCS links below before making a safety plan.</p>`;
}

function setupLibrary() {
  const upload = $("#pdfUpload");
  upload.addEventListener("change", () => {
    Array.from(upload.files).forEach((file) => {
      libraryItems.unshift({ title: file.name, category: "Uploaded PDF", type: "PDF", detail: "Uploaded in this browser session.", objectUrl: URL.createObjectURL(file) });
    });
    renderLibrary();
    setupDashboard();
  });
  $("#librarySearch").addEventListener("input", renderLibrary);
  $("#libraryCategory").addEventListener("change", renderLibrary);
  renderLibrary();
}

function renderLibrary() {
  const query = $("#librarySearch").value?.toLowerCase() || "";
  const category = $("#libraryCategory").value || "all";
  const favorites = JSON.parse(localStorage.getItem("esa_library_favorites") || "[]");
  const recent = JSON.parse(localStorage.getItem("esa_library_recent") || "[]");
  const items = libraryItems.filter((item) => {
    const matchesQuery = `${item.title} ${item.category} ${item.detail}`.toLowerCase().includes(query);
    const matchesCategory = category === "all" || item.category === category;
    return matchesQuery && matchesCategory;
  });
  $("#libraryList").innerHTML = items.map((item, index) => `<article class="library-card">
    <div class="library-thumb">${item.type || "Lesson"}<br>${item.title.replace("Canva Material", "")}</div>
    <span class="badge">${item.category}</span>
    ${favorites.includes(item.title) ? `<span class="badge">Favorite</span>` : ""}
    ${recent.includes(item.title) ? `<span class="badge">Recently Viewed</span>` : ""}
    <h3>${item.title}</h3>
    <p>${item.detail}</p>
    <div class="library-actions">
      <button class="secondary preview-resource" data-index="${libraryItems.indexOf(item)}">Open Preview</button>
      <button class="secondary favorite-resource" data-index="${libraryItems.indexOf(item)}">Favorite</button>
      <button class="secondary open-resource" data-index="${libraryItems.indexOf(item)}">${item.objectUrl ? "Download/View" : item.url ? "Open Link" : "Open"}</button>
    </div>
  </article>`).join("");
  $$(".preview-resource").forEach((button) => {
    button.addEventListener("click", () => {
      const item = libraryItems[Number(button.dataset.index)];
      rememberRecent(item.title);
      if (item.objectUrl) {
        $("#pdfViewer").src = item.objectUrl;
      } else {
        $("#pdfViewer").srcdoc = `<html><body style="font-family:system-ui;padding:24px;background:#fff8e6;color:#15313a"><h1>${item.title}</h1><p><b>${item.category}</b></p><p>${item.detail}</p><p>${item.url ? "Use Open Link to view this Canva or official resource." : "Preview placeholder for this learning material."}</p></body></html>`;
      }
      renderLibrary();
    });
  });
  $$(".favorite-resource").forEach((button) => {
    button.addEventListener("click", () => {
      const item = libraryItems[Number(button.dataset.index)];
      const favs = JSON.parse(localStorage.getItem("esa_library_favorites") || "[]");
      const next = favs.includes(item.title) ? favs.filter((title) => title !== item.title) : [item.title, ...favs];
      localStorage.setItem("esa_library_favorites", JSON.stringify(next));
      renderLibrary();
    });
  });
  $$(".open-resource").forEach((button) => {
    button.addEventListener("click", () => {
      const item = libraryItems[Number(button.dataset.index)];
      rememberRecent(item.title);
      if (item.objectUrl) $("#pdfViewer").src = item.objectUrl;
      else if (item.url) window.open(item.url, "_blank", "noreferrer");
    });
  });
  $("#pdfCount").textContent = libraryItems.filter((item) => item.objectUrl).length;
}

function rememberRecent(title) {
  const recent = JSON.parse(localStorage.getItem("esa_library_recent") || "[]");
  localStorage.setItem("esa_library_recent", JSON.stringify([title, ...recent.filter((item) => item !== title)].slice(0, 6)));
}

function setupDashboard() {
  $("#doneMissions").textContent = state.completed.length;
  $("#studentTable").innerHTML = `<table>
    <thead><tr><th>Student</th><th>Current mission</th><th>Quiz</th><th>Teacher note</th></tr></thead>
    <tbody>${studentRows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
  </table>`;
  $("#exportReport").onclick = () => {
    const csv = ["Student,Current mission,Quiz,Teacher note", ...studentRows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "earth-space-progress-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  drawProgressChart();
}

function setupAssistant() {
  $("#aiGuideButton").addEventListener("click", () => $("#aiPanel").classList.add("is-open"));
  $("#closeAi").addEventListener("click", () => $("#aiPanel").classList.remove("is-open"));
  $("#aiForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#aiQuestion");
    const question = input.value.trim();
    if (!question) return;
    addAiMessage("You", question);
    addAiMessage("Guide", answerQuestion(question));
    input.value = "";
  });
}

function addAiMessage(sender, text) {
  const message = document.createElement("p");
  const label = document.createElement("b");
  label.textContent = `${sender}:`;
  message.append(label, ` ${text}`);
  $("#aiMessages").appendChild(message);
  $("#aiMessages").scrollTop = $("#aiMessages").scrollHeight;
}

function answerQuestion(question) {
  const q = question.toLowerCase().replace(/[-_]/g, " ");
  const answers = [
    [["plate tectonics", "tectonic plate", "plates"], "Plate tectonics explains how Earth's lithosphere is broken into moving plates. Plate motion forms mountains, trenches, rift valleys, volcanoes, faults, and many earthquakes."],
    [["continental drift", "pangaea", "jigsaw"], "Continental drift is the idea that continents moved over geologic time. Evidence includes the jigsaw fit of South America and Africa, matching fossils, matching rock belts, and paleoclimate clues."],
    [["seafloor spreading", "sea floor spreading", "magnetic stripes", "mid ocean ridge"], "Seafloor spreading happens at mid-ocean ridges where magma forms new oceanic crust. Young crust is near the ridge, older crust is farther away, and magnetic stripes mirror on both sides."],
    [["divergent"], "A divergent boundary forms where plates move apart. It can create mid-ocean ridges, rift valleys, rising magma, and new crust."],
    [["convergent", "subduction"], "A convergent boundary forms where plates move together. Oceanic plates may subduct to form trenches, volcanic arcs, and earthquakes; continental collision can build mountains."],
    [["transform"], "A transform boundary forms where plates slide sideways past each other. It commonly creates strike-slip faults and shallow earthquakes, but usually not volcanoes."],
    [["tension"], "Tension pulls rocks apart. It can create normal faults, rift valleys, and divergent-boundary features."],
    [["compression"], "Compression squeezes rocks together. It can create folds, reverse faults, mountain ranges, trenches, and subduction-related volcanoes."],
    [["shear"], "Shear stress slides rocks past each other. It is linked to strike-slip faults and transform boundaries where shallow earthquakes can happen."],
    [["fault"], "A fault is a break in rock where movement has occurred. Sudden slip on a fault releases energy as seismic waves and causes earthquakes."],
    [["fold"], "A fold is a bend in rock layers caused mainly by compression. Folded rock layers are evidence of crustal shortening."],
    [["earthquake"], "Most tectonic earthquakes happen when stress builds along a fault until rocks suddenly slip. Shaking comes from released energy traveling as seismic waves."],
    [["focus", "hypocenter"], "The focus, or hypocenter, is the underground point where earthquake rupture begins."],
    [["epicenter"], "The epicenter is the point on Earth's surface directly above the earthquake focus."],
    [["seismic wave", "seismic waves"], "Seismic waves carry earthquake energy. P waves arrive first, S waves arrive next, and surface waves travel along the ground and often cause strong damage."],
    [["p wave", "primary wave"], "P waves are the fastest seismic waves. They are compressional and can travel through solids, liquids, and gases."],
    [["s wave", "secondary wave"], "S waves are slower shear body waves. They travel through solids only because liquids cannot support shear stress."],
    [["surface wave", "surface waves"], "Surface waves travel along Earth's surface. They are slower than P and S waves but often produce larger ground motion near buildings."],
    [["volcano", "volcanoes", "volcanism"], "Volcanoes form where magma reaches the surface. Eruption style depends on magma viscosity, gas content, water interaction, and the pathway to the vent."],
    [["magma", "lava"], "Magma is molten rock below the surface. Lava is magma that reaches the surface."],
    [["viscosity"], "Viscosity is resistance to flow. High-viscosity magma traps gas more easily and can erupt explosively; low-viscosity magma flows more easily."],
    [["ashfall", "ash fall"], "Ashfall is fine volcanic material falling from an eruption cloud. It can affect breathing, roofs, crops, engines, water, and visibility."],
    [["lahar", "lahars"], "A lahar is a volcanic mudflow made of water, ash, and rock debris. Rain can remobilize ash long after an eruption, especially in valleys."],
    [["phivolcs"], "PHIVOLCS is the official Philippine agency for volcano, earthquake, and tsunami monitoring. Use PHIVOLCS for live earthquake bulletins, FaultFinder, volcano updates, and hazard guidance."],
    [["weathering"], "Weathering breaks rock into smaller pieces in place. Rain, wind, temperature changes, roots, and chemical reactions can weaken rock."],
    [["erosion"], "Erosion transports weathered material by water, wind, waves, ice, or gravity."],
    [["sedimentation", "deposition"], "Sedimentation, or deposition, happens when transported sediment settles because water or wind loses energy."]
  ];
  const hit = answers.find(([terms]) => terms.some((term) => q.includes(term)));
  if (hit) return hit[1];
  const glossaryHit = glossary.find(([term]) => q.includes(term.toLowerCase()));
  if (glossaryHit) return `${glossaryHit[0]} means: ${glossaryHit[1]}`;
  if (q.includes("next") || q.includes("mission") || q.includes("island")) {
    const mission = missions[state.currentIsland % missions.length];
    return `Your next island is ${mission.title}. Focus on: ${mission.competency}`;
  }
  const mission = missions[state.currentIsland % missions.length];
  return `I can help with that by connecting it to your current mission: ${mission.title}. Try asking a more specific question such as "What is ${mission.topic}?", "Explain faults", "What is viscosity?", or "How do P waves and S waves differ?"`;
}

function drawProgressChart() {
  const canvas = $("#progressChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const labels = ["Drift", "Boundaries", "Features", "Quakes", "Waves", "PH Risk", "Mitigation", "Volcanoes"];
  const values = [88, 82, 79, 86, 84, 76, 91, 83];
  ctx.fillStyle = "#fffdf4"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#15313a"; ctx.font = "800 20px system-ui"; ctx.fillText("Competency Mastery", 24, 36);
  const maxBar = canvas.width - 190;
  labels.forEach((label, i) => {
    const y = 68 + i * 28;
    ctx.fillStyle = "#5b6f74"; ctx.font = "700 14px system-ui"; ctx.fillText(label, 24, y + 15);
    ctx.fillStyle = "#d9eadf"; ctx.fillRect(130, y, maxBar, 17);
    ctx.fillStyle = values[i] > 85 ? "#2d8f63" : values[i] > 80 ? "#22a9b6" : "#ef6f5a";
    ctx.fillRect(130, y, maxBar * values[i] / 100, 17);
    ctx.fillStyle = "#15313a"; ctx.fillText(`${values[i]}%`, 145 + maxBar, y + 15);
  });
}

function makeLeafletMap(id, center, zoom) {
  const el = document.getElementById(id);
  if (!window.L || !el) {
    if (el) el.innerHTML = `<div class="mission-detail"><h3>Map unavailable offline</h3><p>Reconnect to load accurate OpenStreetMap tiles. The lesson and simulation panels still work.</p></div>`;
    return null;
  }
  if (el.dataset.ready) return window[id];
  el.dataset.ready = "true";
  const map = L.map(id, { scrollWheelZoom: false }).setView(center, zoom);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);
  return map;
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function slug(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
