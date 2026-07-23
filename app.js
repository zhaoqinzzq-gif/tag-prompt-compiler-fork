const setupPage = document.querySelector("#setupPage");
const resultPage = document.querySelector("#resultPage");
const historyPage = document.querySelector("#historyPage");
const form = document.querySelector("#setupForm");
const backButton = document.querySelector("#backButton");
const openHistoryButton = document.querySelector("#openHistoryButton");
const resultHistoryButton = document.querySelector("#resultHistoryButton");
const historyBackButton = document.querySelector("#historyBackButton");
const refreshHistoryButton = document.querySelector("#refreshHistoryButton");
const historyStatus = document.querySelector("#historyStatus");
const historyList = document.querySelector("#historyList");
const historyDetail = document.querySelector("#historyDetail");
const tagInput = document.querySelector("#tagInput");
const promptModelGrid = document.querySelector("#promptModelGrid");
const promptModelStatus = document.querySelector("#promptModelStatus");
const imageModelGrid = document.querySelector("#imageModelGrid");
const imageModelStatus = document.querySelector("#imageModelStatus");
const selectedPromptNameEl = document.querySelector("#selectedPromptName");
const selectedImageNameEl = document.querySelector("#selectedImageName");
const intentSelect = document.querySelector("#intentSelect");
const styleSelect = document.querySelector("#styleSelect");
const diversitySelect = document.querySelector("#diversitySelect");
const countInput = document.querySelector("#countInput");
const resultTitle = document.querySelector("#resultTitle");
const selectedImageModelText = document.querySelector("#selectedImageModelText");
const batchTestButton = document.querySelector("#batchTestButton");
const exportImagesButton = document.querySelector("#exportImagesButton");

const routeTagEl = document.querySelector("#routeTag");
const lockedIdentityEl = document.querySelector("#lockedIdentity");
const assetModeEl = document.querySelector("#assetMode");
const diversitySummaryEl = document.querySelector("#diversitySummary");
const validationSummaryEl = document.querySelector("#validationSummary");

const batchSummary = document.querySelector("#batchSummary");
const promptGrid = document.querySelector("#promptGrid");
const validationLog = document.querySelector("#validationLog");
const copyAllButton = document.querySelector("#copyAllButton");

let selectedImageModel = "gemini-3.1-flash-image-preview";
let selectedPromptModel = "local-semantic-compiler";
let availableImageModels = [];
let availablePromptModels = [];
let promptValidationToken = 0;

const IP_MARKER = "8K image, high-resolution character reference, clean image-to-3D source";
const BACKGROUND_CLAUSE =
  "isolated on a clean, solid, shadowless light gray background, single object focus, no scenery";

const fillerTerms = [
  "highly detailed",
  "premium",
  "masterpiece",
  "cinematic",
  "gorgeous",
  "adorable",
  "epic",
  "ultra realistic",
  "professional",
  "custom design sequence",
  "beautiful",
  "perfect",
  "stunning",
];

const modelingTerms = [
  "topology",
  "quads",
  "subdivision",
  "game ready",
  "pbr",
  "uv",
  "rigged",
  "optimized mesh",
  "render engine",
];

const modeProfiles = [
  {
    mode: "THEMATIC_ASSET_SET",
    assetFamily: "Thematic asset set",
    score: [
      "animation",
      "animated",
      "cartoon",
      "anime",
      "toon",
      "fantasy",
      "sci fi",
      "sci-fi",
      "scifi",
      "cyberpunk",
      "steampunk",
      "horror",
      "medieval",
      "western",
      "space",
      "adventure",
    ],
    ontology: ["Theme", "Asset Collection Intent"],
  },
  {
    mode: "ANATOMICAL_COMPONENT",
    assetFamily: "Anatomical component",
    score: ["eye", "ocular", "organ", "bone", "skull", "tooth", "teeth", "heart", "brain", "horn", "claw", "fang", "wing", "ear", "tail", "tongue", "muscle", "nerve"],
    ontology: ["Biology", "Anatomy", "Component"],
  },
  {
    mode: "SURFACE_OR_FIBER_MODULE",
    assetFamily: "Surface or fiber module",
    score: ["hair", "fur", "fiber", "braid", "dreadlock", "lock", "strand", "feather", "scale", "skin", "mane", "beard", "moustache", "mustache"],
    ontology: ["Biology", "Surface Structure", "Modular Covering"],
  },
  {
    mode: "WEAPON_OR_TOOL",
    assetFamily: "Weapon or tool",
    score: ["sword", "blade", "knife", "axe", "hammer", "wrench", "spear", "bow", "shield", "drill", "saw", "tool", "staff", "baton"],
    ontology: ["Object", "Handled Utility Asset"],
  },
  {
    mode: "APPAREL_OR_ACCESSORY",
    assetFamily: "Apparel or wearable accessory",
    score: ["hat", "cap", "helmet", "shoe", "boot", "glove", "bag", "backpack", "belt", "mask", "goggles", "scarf", "cloak", "jacket", "armor"],
    ontology: ["Object", "Wearable Asset"],
  },
  {
    mode: "MECHANICAL_COMPONENT",
    assetFamily: "Mechanical component",
    score: ["gear", "bearing", "valve", "pipe", "bolt", "nut", "screw", "engine", "motor", "joint", "hinge", "nozzle", "seal", "cap", "plug", "connector", "wheel"],
    ontology: ["Object", "Mechanical System", "Component"],
  },
  {
    mode: "ARCHITECTURAL_ELEMENT",
    assetFamily: "Architectural element",
    score: ["wall", "door", "window", "column", "pillar", "arch", "roof", "stair", "railing", "tile", "brick", "facade", "beam", "floor"],
    ontology: ["Built Environment", "Architectural Element"],
  },
  {
    mode: "MATERIAL_SAMPLE",
    assetFamily: "Material sample",
    score: ["stone", "crystal", "metal", "wood", "glass", "fabric", "rubber", "clay", "marble", "granite", "sand", "liquid", "foam"],
    ontology: ["Material", "Sample"],
  },
  {
    mode: "WHOLE_CREATURE",
    assetFamily: "Whole creature",
    score: ["animal", "dog", "cat", "bird", "fish", "insect", "reptile", "mammal", "creature", "beast", "dragon", "horse", "wolf", "lion", "bear"],
    ontology: ["Biology", "Whole Organism"],
  },
  {
    mode: "CHARACTER_ENTITY",
    assetFamily: "Character entity",
    score: [
      "character",
      "hero",
      "villain",
      "warrior",
      "mage",
      "wizard",
      "sorcerer",
      "druid",
      "shaman",
      "priest",
      "monk",
      "ranger",
      "paladin",
      "necromancer",
      "assassin",
      "archer",
      "knight",
      "bard",
      "rogue",
      "cleric",
      "robot",
      "android",
      "mascot",
      "person",
      "human",
      "soldier",
    ],
    ontology: ["Entity", "Character"],
  },
  {
    mode: "DECORATIVE_OBJECT",
    assetFamily: "Decorative object",
    score: ["statue", "vase", "ornament", "lamp", "toy", "figurine", "mask", "ring", "amulet", "jewel", "chair", "table", "bottle", "cup"],
    ontology: ["Object", "Standalone Asset"],
  },
];

const semanticModePriority = {
  THEMATIC_ASSET_SET: 90,
  ANATOMICAL_COMPONENT: 80,
  SURFACE_OR_FIBER_MODULE: 76,
  MECHANICAL_COMPONENT: 72,
  APPAREL_OR_ACCESSORY: 68,
  WEAPON_OR_TOOL: 66,
  ARCHITECTURAL_ELEMENT: 64,
  DECORATIVE_OBJECT: 58,
  MATERIAL_SAMPLE: 52,
  WHOLE_CREATURE: 48,
  CHARACTER_ENTITY: 46,
  WHOLE_OBJECT: 10,
};

const SEMANTIC_PROMPT_ROUTES = {
  SINGLE_ASSET: "SINGLE_ASSET",
  COMPARISON_REFERENCE: "COMPARISON_REFERENCE",
};

const comparisonRouteHints = [
  "height comparison",
  "size comparison",
  "scale comparison",
  "height chart",
  "size chart",
  "scale chart",
  "comparison chart",
  "comparison reference",
  "lineup reference",
  "height lineup",
  "scale lineup",
  "size lineup",
];

const chineseTagAliases = [
  ["龙角", "dragon horn"],
  ["眼睛", "eye"],
  ["眼球", "eye"],
  ["头发", "hair"],
  ["毛发", "fur"],
  ["羽毛", "feather"],
  ["鳞片", "scale"],
  ["盔甲", "armor"],
  ["头盔", "helmet"],
  ["面具", "mask"],
  ["齿轮", "gear"],
  ["阀门", "valve"],
  ["连接器", "connector"],
  ["螺丝", "screw"],
  ["螺栓", "bolt"],
  ["窗户", "window"],
  ["门", "door"],
  ["柱子", "column"],
  ["石头", "stone"],
  ["水晶", "crystal"],
  ["木头", "wood"],
  ["玻璃", "glass"],
  ["龙", "dragon"],
  ["狼", "wolf"],
  ["猫", "cat"],
  ["角色", "character"],
  ["战士", "warrior"],
  ["机器人", "robot"],
  ["雕像", "statue"],
  ["花瓶", "vase"],
  ["杯子", "cup"],
  ["椅子", "chair"],
].sort((a, b) => b[0].length - a[0].length);

const localSemanticHints = {
  druid: {
    locked_identity: "druid character",
    functional_parts: [
      "hooded robe and layered cloak silhouette",
      "wooden staff or ritual focus held or displayed beside the body",
      "leaf, vine, bone, feather, or natural charm accessories attached to costume",
      "belt pouches, satchel, and simple boots supporting a wilderness caster identity",
    ],
    shape_language: [
      "full-body humanoid nature-caster silhouette with robe, cloak, staff, and readable limbs",
      "upright fantasy druid character reference outline with hooded head, torso, arms, legs, and staff",
      "robe-and-cloak character silhouette with natural accessory clusters kept on the costume",
    ],
    material_hints: ["coarse woven cloth", "weathered carved wood staff", "worn leather belt and pouches", "leaf, vine, bone, and feather accents"],
    negative_boundaries: ["do not become a tree, animal, forest scene, abstract magic symbol, robe-only prop, staff-only prop, or faceless statue"],
    reason: "Druid is a fantasy nature-magic character role, so it should compile as a humanoid character asset.",
  },
  paladin: {
    locked_identity: "paladin character",
    functional_parts: ["armored holy warrior silhouette", "shield or sword focus", "tabard, plate armor, and emblem details"],
    shape_language: ["upright armored character reference silhouette", "heroic full-body armor outline"],
    material_hints: ["polished metal armor", "cloth tabard", "leather straps"],
    negative_boundaries: ["do not become a generic statue, weapon-only prop, or battle scene"],
    reason: "Paladin is a fantasy character class with armor and holy-warrior identity markers.",
  },
  ranger: {
    locked_identity: "ranger character",
    functional_parts: ["hooded or cloaked scout silhouette", "bow or quiver focus", "boots, belt pouches, and travel gear"],
    shape_language: ["lean outdoor scout character silhouette", "full-body archer reference outline"],
    material_hints: ["leather", "cloth cloak", "wood bow", "muted natural colors"],
    negative_boundaries: ["do not become a forest scene, animal companion, or weapon-only prop"],
    reason: "Ranger is a character role with scout, archer, and wilderness equipment anchors.",
  },
  necromancer: {
    locked_identity: "necromancer character",
    functional_parts: ["dark robed caster silhouette", "staff, tome, or ritual focus", "bone, skull, or arcane accessory details"],
    shape_language: ["full-body dark magic caster silhouette", "robe-and-ritual-focus character reference outline"],
    material_hints: ["dark cloth", "aged leather", "bone ornaments", "dull metal accents"],
    negative_boundaries: ["do not become a skeleton-only creature, graveyard scene, or abstract spell symbol"],
    reason: "Necromancer is a fantasy caster character role with dark ritual identity markers.",
  },
};

const contractLibrary = {
  THEMATIC_ASSET_SET: {
    required: [
      "one concrete derived asset identity per prompt",
      "clear asset family selection such as character, prop, creature, vehicle, environment kit piece, or scene diorama",
      "theme-consistent visual language",
    ],
    invariant: [
      "the raw theme tag is not treated as a physical object",
      "each prompt must compile into a specific standalone 3D asset",
      "theme consistency remains visible without mixing multiple unrelated assets in one prompt",
    ],
    bounds: [
      "derived assets may vary across character, prop, creature, vehicle, and small scene kit families",
      "each prompt remains a single focused asset or a compact diorama-style scene kit",
      "style and surface traits support the theme but do not replace the concrete asset identity",
    ],
    surface: ["theme-consistent color blocking, simplified readable forms, and animation-friendly surface treatment"],
    allowedSurface: ["bold color separation", "painted surface accents", "clean stylized material boundaries", "soft edge highlights"],
    forbidden: [
      "abstract theme word modeled as a box",
      "generic cube or container fallback",
      "unrelated realistic industrial object",
      "multi-scene narrative composition",
      "crowded environment",
    ],
    forbiddenTerms: ["box asset", "generic box", "simple cube", "shipping box", "cardboard box", "abstract animation object"],
  },
  APPAREL_OR_ACCESSORY: {
    required: ["wearable asset body", "clear opening or contact region", "recognizable apparel or accessory silhouette"],
    invariant: ["remains a standalone wearable or accessory asset", "does not attach to a full body unless requested", "scale and construction remain wearable"],
    bounds: ["crown, strap, brim, shell, panel, sole, clasp, or fabric volume may vary within the wearable family"],
    surface: ["fabric, leather, plastic, metal trim, stitching, panel seams, or textile texture when suitable"],
    allowedSurface: ["controlled fabric color", "stitched seam detail", "woven surface grain", "matte leather finish", "subtle edge wear"],
    forbidden: ["full person", "face", "animal body", "mechanical engine", "unrelated weapon conversion"],
    forbiddenTerms: ["full person", "face", "eyes", "mouth", "paws", "engine block", "weapon blade"],
  },
  WHOLE_OBJECT: {
    required: ["complete standalone object body", "tag-specific recognizable silhouette", "recognizable functional parts or affordances"],
    invariant: ["single object identity", "part relationships remain physically plausible", "no default box, cube, crate, or container fallback unless named by the tag"],
    bounds: ["proportion changes stay within the object's semantic family", "surface variation cannot replace the object type"],
    surface: ["material and finish match the locked identity and its expected real-world or stylized use"],
    allowedSurface: ["controlled color range", "surface wear", "material finish", "edge treatment", "tag-specific trim or detail"],
    forbidden: ["body parts", "animal behavior", "full character transformation", "magic effects unless identity requires them"],
    forbiddenTerms: ["running", "howling", "paws", "fur coat", "wings", "skull face", "generic box", "simple cube", "rectangular box", "shipping crate"],
  },
  WHOLE_CREATURE: {
    required: ["complete body", "head-to-body relationship", "limbs or locomotion structures", "species-level silhouette anchors"],
    invariant: ["species family proportions remain recognizable", "skeletal layout stays coherent", "limb count and major anatomy stay identity-safe"],
    bounds: ["body mass may vary modestly", "coat or skin pattern may vary only within identity-safe range", "pose must preserve full readable body"],
    surface: ["species-specific surface traits when relevant"],
    allowedSurface: ["natural color range", "pattern density", "coat length", "skin texture"],
    forbidden: ["tool transformation", "mechanical replacement unless identity requires it", "extra limbs outside identity", "unrelated species drift"],
    forbiddenTerms: ["gear teeth", "hinge bracket", "product label"],
  },
  CHARACTER_ENTITY: {
    required: ["complete character body or bust according to use intent", "fixed identity silhouette", "recognizable costume or body markers"],
    invariant: ["identity-defining proportions and signature parts stay fixed", "no unrelated costume swap", "no multi-character scene"],
    bounds: ["neutral pose angle may vary", "expression and accessory changes stay minor", "style cannot erase identity markers"],
    surface: ["fixed color blocks or markings when identity-critical"],
    allowedSurface: ["minor material finish", "controlled lighting-neutral color treatment"],
    forbidden: ["crowd scene", "environment narrative", "identity-changing outfit", "heavy occlusion"],
    forbiddenTerms: ["crowd", "battle scene", "landscape", "vehicle cockpit"],
  },
  ANATOMICAL_COMPONENT: {
    required: ["standalone anatomical part", "primary biological form", "visible component boundary", "identity-specific surface detail"],
    invariant: ["remains an isolated component", "does not become a full creature or face", "does not attach to a complete body"],
    bounds: ["shape variation remains anatomically plausible", "surface tone and tissue finish stay identity-safe", "optional short attachment stump only if appropriate"],
    surface: ["biological tissue color, veining, striation, enamel, keratin, membrane, or cartilage when relevant"],
    allowedSurface: ["controlled biological color", "subtle vascular detail", "gloss or matte tissue finish", "medical specimen cleanliness"],
    forbidden: ["whole creature", "full head", "face", "torso", "limbs", "animal pose", "age stage", "emotion", "behavior"],
    forbiddenTerms: ["newborn", "juvenile", "adult stance", "veteran", "running", "crouching", "howling", "paws", "tail", "full body", "face", "skull with face"],
  },
  SURFACE_OR_FIBER_MODULE: {
    required: ["standalone modular surface or fiber mass", "clear strand or sheet structure", "visible standalone module boundary"],
    invariant: ["does not include scalp, head, face, skin patch, or body unless requested", "remains a detachable module"],
    bounds: ["strand length, density, curl, clumping, and layering may vary", "color variation stays material-safe"],
    surface: ["fiber texture, strand grouping, thickness, sheen, rootless module boundary"],
    allowedSurface: ["natural or dyed color range", "strand thickness", "surface sheen", "braid or clump pattern"],
    forbidden: ["full person", "head", "face", "eyes", "skin pores", "body posture", "character emotion"],
    forbiddenTerms: ["head", "face", "forehead", "eyes", "mouth", "body", "standing", "smiling"],
  },
  MECHANICAL_COMPONENT: {
    required: ["functional mechanical body", "clear hard-surface edges", "connection points or interface geometry"],
    invariant: ["remains a mechanical or industrial part", "no organic growth", "no fantasy aura", "interfaces remain plausible"],
    bounds: ["diameter, thickness, bevels, holes, flanges, ridges, and connector count may vary within function"],
    surface: ["metal, plastic, rubber, ceramic, or industrial coating when suitable"],
    allowedSurface: ["brushed finish", "matte coating", "oxidation", "machined edges", "rubber seal surface"],
    forbidden: ["fur", "skin", "creature limb", "flames", "magic aura", "wings", "character face"],
    forbiddenTerms: ["fur", "paws", "muscle", "lava", "spell", "aura", "wings", "face"],
  },
  WEAPON_OR_TOOL: {
    required: ["handled or functional object body", "working end", "grip or control region", "clear usable silhouette"],
    invariant: ["tool or weapon function remains readable", "handle-to-working-end relationship stays coherent", "no creature body transformation"],
    bounds: ["blade, head, grip, guard, shaft, jaw, edge, or tip proportions may vary within type"],
    surface: ["metal, wood, rubber, leather wrap, industrial coating, or identity-specific material"],
    allowedSurface: ["polished metal", "brushed metal", "dark oxide", "wood grain", "wrapped grip", "light wear"],
    forbidden: ["animal anatomy", "unattached flames", "magic wings", "face", "full character"],
    forbiddenTerms: ["paws", "tail", "fur", "living creature", "winged", "lava", "spell aura"],
  },
  ARCHITECTURAL_ELEMENT: {
    required: ["standalone building component", "load-bearing or enclosure-readable geometry", "clear edges and construction layers"],
    invariant: ["remains an architectural kit piece", "does not become full scenery", "scale cues stay component-focused"],
    bounds: ["profile, trim, panel division, thickness, arch radius, or block segmentation may vary"],
    surface: ["stone, concrete, brick, plaster, metal, glass, or wood when suitable"],
    allowedSurface: ["weathering", "paint finish", "masonry pattern", "surface chips", "trim color"],
    forbidden: ["landscape", "room scene", "people", "creatures", "vehicles"],
    forbiddenTerms: ["street scene", "forest", "crowd", "full building environment"],
  },
  MATERIAL_SAMPLE: {
    required: ["single material body", "clear sample boundary", "surface behavior visible on the object"],
    invariant: ["remains a sample or block of material", "does not become a complete prop unless requested"],
    bounds: ["chunk shape, cut edge, fracture, grain, layer, and polish level may vary"],
    surface: ["material-specific grain, translucency, reflectivity, roughness, inclusions, or veins"],
    allowedSurface: ["color banding", "grain density", "surface polish", "fracture texture", "translucency"],
    forbidden: ["character", "animal", "tool transformation", "environment scene"],
    forbiddenTerms: ["standing character", "creature", "handle", "weapon", "landscape"],
  },
  DECORATIVE_OBJECT: {
    required: ["complete standalone decorative body", "clear silhouette", "base or stable support if needed"],
    invariant: ["remains a single decorative object", "ornamentation cannot replace core form"],
    bounds: ["engraving, rim shape, base width, body curvature, and surface pattern may vary"],
    surface: ["ceramic, glass, metal, fabric, resin, stone, or painted surface when suitable"],
    allowedSurface: ["painted pattern", "gloss level", "engraving depth", "material color", "edge wear"],
    forbidden: ["full scenery", "creature body", "unrelated machine parts", "narrative props"],
    forbiddenTerms: ["forest", "battle", "running", "paws", "engine"],
  },
};

const variationLibrary = {
  ANATOMICAL_COMPONENT: {
    geometry_axis: ["rounded anatomical mass", "slightly elongated biological form", "compact specimen form", "asymmetric natural contour"],
    surface_axis: ["subtle vascular texture", "smooth moist tissue finish", "matte preserved specimen surface", "fine striated biological detail"],
    material_axis: ["organic tissue surface", "translucent membrane layer", "dense keratin-like region", "clean medical specimen finish"],
    construction_axis: ["short trimmed attachment boundary", "clean cut component edge", "single continuous component shell", "layered internal-looking surface bands"],
  },
  SURFACE_OR_FIBER_MODULE: {
    geometry_axis: ["long layered strand mass", "short compact fiber bundle", "coiled clustered silhouette", "flat hanging sheet-like mass"],
    surface_axis: ["fine individual strand texture", "thicker grouped locks", "soft matte fiber surface", "subtle glossy strand highlights"],
    material_axis: ["natural fiber material", "synthetic fiber material", "coarse organic fiber", "smooth treated fiber"],
    construction_axis: ["rootless modular edge", "tied upper band", "segmented strand grouping", "loose tapered ends"],
  },
  MECHANICAL_COMPONENT: {
    geometry_axis: ["thick cylindrical body", "flat plate-like profile", "stepped concentric form", "angular bracket-like silhouette"],
    surface_axis: ["brushed metal surface", "dark matte coating", "light oxidation on edges", "clean molded plastic finish"],
    material_axis: ["machined steel", "black rubber", "cast aluminum", "white ceramic insert"],
    construction_axis: ["flanged rim", "evenly spaced holes", "raised ribs", "recessed central socket"],
  },
  WEAPON_OR_TOOL: {
    geometry_axis: ["long narrow working end", "broad heavy working head", "short compact utility profile", "curved functional edge"],
    surface_axis: ["light edge wear", "brushed metal face", "matte dark handle", "visible wood grain grip"],
    material_axis: ["steel working surface", "wooden handle", "rubberized grip", "wrapped leather grip"],
    construction_axis: ["separate grip and head", "visible fastening pins", "guarded handle junction", "tapered end cap"],
  },
  WHOLE_CREATURE: {
    geometry_axis: ["lean body mass", "fuller torso volume", "longer neck-to-body ratio", "compact balanced proportions"],
    surface_axis: [
      "species-appropriate natural surface pattern",
      "identity-safe coat, skin, scale, or feather detail only if anatomically supported by the tag",
      "natural marking variation without species drift",
      "surface detail matched to the named creature family",
    ],
    material_axis: [
      "species-appropriate organic surface",
      "natural fur, skin, scale, feather, or shell material only when the tag supports it",
      "identity-safe natural creature material",
      "clean biological reference surface without cross-species material swap",
    ],
    pose_axis: ["neutral standing pose", "calm seated pose", "slow walking pose", "balanced side-view pose"],
    construction_axis: ["clear limb segmentation", "visible tail attachment", "distinct head and torso masses", "readable paw or foot forms"],
  },
  CHARACTER_ENTITY: {
    geometry_axis: ["front-facing neutral reference stance", "three-quarter neutral reference stance", "compact full-body silhouette", "upright readable body proportions"],
    surface_axis: ["identity-safe color blocks", "clean costume material separation", "subtle fabric or armor finish", "fixed markings kept visible"],
    material_axis: ["cloth and hard accessory materials", "smooth stylized surface treatment", "painted collectible surface", "neutral reference material finish"],
    pose_axis: ["arms relaxed and visible", "slight turn with full silhouette visible", "balanced standing reference pose", "simple display pose"],
    construction_axis: ["separate head torso and limb masses", "visible accessory boundaries", "clear costume panel divisions", "unoccluded signature parts"],
  },
  ARCHITECTURAL_ELEMENT: {
    geometry_axis: ["thick block profile", "slender vertical profile", "arched opening profile", "layered trim profile"],
    surface_axis: ["weathered stone surface", "painted plaster surface", "clean concrete surface", "brick or tile pattern"],
    material_axis: ["stone", "concrete", "painted wood", "metal and glass"],
    construction_axis: ["panel divisions", "raised trim", "beveled edges", "stacked modular layers"],
  },
  MATERIAL_SAMPLE: {
    geometry_axis: ["cut block sample", "irregular broken chunk", "thin slab sample", "rounded polished nugget"],
    surface_axis: ["visible grain lines", "cloudy inclusions", "polished glossy face", "rough fractured edge"],
    material_axis: ["stone-like material", "glass-like material", "metallic material", "fibrous material"],
    construction_axis: ["single solid sample", "layered cross-section", "faceted cut edges", "flat display base-free form"],
  },
  DECORATIVE_OBJECT: {
    geometry_axis: ["tall narrow body", "wide rounded body", "low compact body", "stepped ornamental silhouette"],
    surface_axis: ["painted surface pattern", "engraved shallow lines", "glossy ceramic-like finish", "matte stone-like finish"],
    material_axis: ["ceramic", "glass", "polished metal", "carved stone"],
    construction_axis: ["stable base", "raised rim", "separate decorative band", "symmetrical central body"],
  },
  WHOLE_OBJECT: {
    geometry_axis: [
      "tag-specific silhouette following the expected object family",
      "recognizable primary form with distinct functional appendages",
      "object-specific profile emphasizing its use-facing side",
      "clear object-specific outline based on the tag's real asset identity",
    ],
    surface_axis: ["identity-matched surface finish", "fine tag-specific texture", "light edge wear on use-contact areas", "clean material separation"],
    material_axis: ["tag-appropriate primary material", "mixed functional materials only where the object requires them", "painted or treated surface matching the object", "natural material finish when identity-safe"],
    construction_axis: ["recognizable functional parts connected coherently", "use-facing feature separated from support or grip areas", "openings, joints, or contact regions only where semantically expected", "part seams following the object's real construction logic"],
  },
};

const diversityAxisLibrary = {
  WHOLE_OBJECT: {
    macro_silhouette_axis: [
      "tag-specific recognizable silhouette with an identity-derived outer contour",
      "primary object form shaped by its expected function, with non-generic outer contour",
      "use-facing profile that makes the object's purpose readable from the silhouette",
      "asymmetric or specialized outline only where the tag's object family supports it",
      "compact standalone object silhouette with tag-specific protrusions, openings, or contact areas",
    ],
    proportion_axis: [
      "main volume sized around the tag's semantic function rather than a neutral placeholder",
      "primary, secondary, and support volumes balanced according to the object's expected use",
      "contact, handle, opening, display, or support areas scaled only when semantically relevant",
      "recognizable object proportions preserved while changing only safe local details",
      "functional feature hierarchy kept readable without turning into a neutral primitive",
    ],
    part_layout_axis: [
      "tag-specific functional parts placed where users expect them on that object type",
      "support, grip, opening, rim, control, or contact regions included only when the tag implies them",
      "major and minor parts separated clearly enough for image-to-3D reconstruction",
      "front, side, top, or use-facing features chosen from the object's semantic anatomy",
      "ornament, trim, or material breaks following the object's identity rather than a generic panel layout",
    ],
    construction_axis: [
      "construction follows the object's real or plausible assembly logic",
      "separate functional regions joined without suggesting unrelated packaging",
      "curved, tapered, hollow, framed, handled, or supported construction only when tag-appropriate",
      "material transitions and seams reinforce the semantic object identity",
      "integrated standalone asset construction with no arbitrary placeholder casing",
    ],
    surface_identity_axis: [
      "surface finish chosen from the object's expected material family",
      "fine identity-specific texture on the most recognizable areas",
      "controlled color separation between actual functional or decorative parts",
      "subtle wear concentrated on semantically plausible contact areas",
      "material grain, polish, fabric, ceramic, glass, metal, wood, or plastic behavior only when object-appropriate",
    ],
    material_axis: [
      "tag-appropriate primary material with a secondary accent only if useful",
      "realistic material choice inferred from the object's common construction",
      "stylized but identity-safe material treatment without changing the object family",
      "natural or manufactured surface matched to the tag's expected asset",
      "clean reference material finish emphasizing recognizability over abstract geometry",
    ],
    presentation_orientation_axis: [
      "front-centered view with slight top visibility",
      "three-quarter view showing front and right side",
      "side-biased view emphasizing thickness",
      "top-biased view showing openings and upper surface layout",
      "straight-on orthographic-like view with full silhouette visible",
    ],
    style_intensity_axis: [
      "realistic product-like surface treatment",
      "lightly stylized simplified edges",
      "clean collectible-object finish",
      "minimal concept sculpt treatment",
      "subtle hand-painted material separation",
    ],
  },
  ANATOMICAL_COMPONENT: {
    macro_silhouette_axis: [
      "near-spherical biological main mass with a shallow raised front dome",
      "slightly elongated oval biological form with a trimmed rear boundary",
      "compact rounded specimen with one flattened display-facing side",
      "asymmetric natural contour with one subtly fuller side volume",
      "smooth bulb-like component with a short rear attachment stump",
    ],
    proportion_axis: [
      "large continuous main volume with a small centered surface detail",
      "dominant rounded shell with a narrow secondary rear connection",
      "wide front-facing region and reduced rear volume",
      "balanced front and rear curvature with shallow surface relief",
      "thick central biological mass with thin membrane-like outer layer",
    ],
    part_layout_axis: [
      "centered circular front feature aligned on the main axis",
      "radial surface structure arranged around the central front area",
      "short rear stump kept opposite the front-facing detail",
      "subtle surface bands wrapping around the main rounded body",
      "small recessed central area surrounded by a broader colored ring",
    ],
    construction_axis: [
      "single continuous organic shell with no host body connection",
      "layered membrane surface over a denser inner-looking form",
      "clean cut rear boundary with a short cylindrical stump",
      "raised transparent front dome integrated into the outer surface",
      "smooth specimen body with shallow radial texture carved into the front",
    ],
    surface_identity_axis: [
      "subtle vascular lines limited to the pale outer surface",
      "fine radial fibers in the central colored region",
      "clean medical specimen surface with controlled moist gloss",
      "slightly translucent membrane edge over opaque biological tissue",
      "soft natural color variation concentrated in the front detail",
    ],
    material_axis: [
      "organic tissue surface with glossy membrane",
      "translucent wet membrane over dense biological mass",
      "matte preserved specimen tissue",
      "smooth keratin-like hard region beside soft tissue",
      "clean anatomical reference material finish",
    ],
    presentation_orientation_axis: [
      "front-centered view with the main circular feature visible",
      "three-quarter view showing front dome and rear boundary",
      "side-biased view emphasizing the rounded depth",
      "top-biased view showing curvature and surface bands",
      "rear-biased three-quarter view showing the trimmed attachment side",
    ],
    style_intensity_axis: [
      "realistic anatomical reference treatment",
      "lightly stylized medical teaching model treatment",
      "clean specimen display treatment",
      "slightly simplified sculptural anatomy treatment",
      "controlled translucent concept material treatment",
    ],
  },
  SURFACE_OR_FIBER_MODULE: {
    macro_silhouette_axis: [
      "long hanging fiber mass with tapered lower ends",
      "short dense bundle with rounded outer contour",
      "wide sheet-like fiber curtain with uneven bottom edge",
      "coiled clustered mass with several thick grouped strands",
      "layered cascade form with staggered strand lengths",
    ],
    proportion_axis: [
      "thick upper bundle tapering into thinner lower strands",
      "even strand density from top to bottom",
      "large central strand group flanked by two smaller side groups",
      "short compact mass with high strand density",
      "long narrow mass with low lateral spread",
    ],
    part_layout_axis: [
      "rootless top boundary kept as a clean modular edge",
      "several parallel strand groups separated by narrow gaps",
      "twisted groups alternating with loose free strands",
      "central hanging cluster surrounded by shorter outer strands",
      "upper tie band gathering the fiber mass into grouped locks",
    ],
    construction_axis: [
      "separate readable strand groups with visible spacing",
      "braided or twisted construction through the central length",
      "loose layered fiber sheets overlapping from front to back",
      "tied upper band with free lower ends",
      "modular rootless cap edge without any host anatomy",
    ],
    surface_identity_axis: [
      "fine individual strand texture along each group",
      "coarser clumped fiber texture with uneven strand thickness",
      "subtle gloss running along strand direction",
      "matte dry fiber surface with broken small flyaway ends",
      "controlled color banding following strand length",
    ],
    material_axis: [
      "natural keratin-like fiber",
      "synthetic fiber with satin sheen",
      "coarse organic fiber bundle",
      "soft treated fiber material",
      "matte textile-like strand material",
    ],
    presentation_orientation_axis: [
      "front-centered view showing strand grouping",
      "three-quarter view showing layered depth",
      "side view emphasizing thickness of the bundle",
      "top-biased view showing the rootless modular edge",
      "slight rotation showing front and lower tapered ends",
    ],
    style_intensity_axis: [
      "realistic fiber asset treatment",
      "lightly stylized strand grouping",
      "clean collectible accessory treatment",
      "hand-painted strand separation",
      "simplified sculpted module treatment",
    ],
  },
  MECHANICAL_COMPONENT: {
    macro_silhouette_axis: [
      "flat circular plate body with a raised outer rim",
      "thick cylindrical body with stepped concentric layers",
      "angular bracket silhouette with two perpendicular arms",
      "rectangular block body with rounded corner bosses",
      "ring-shaped body with open center and thick side wall",
    ],
    proportion_axis: [
      "wide shallow body with low height and broad diameter",
      "thick compact body with deep side wall",
      "large central socket surrounded by a narrow outer flange",
      "small central core inside a broad heavy frame",
      "long rectangular body with short raised end caps",
    ],
    part_layout_axis: [
      "four evenly spaced holes around the main face",
      "central recessed socket aligned inside a raised ring",
      "two side tabs extending from the main body",
      "parallel ribs running across the top surface",
      "offset connector port placed on one short side",
    ],
    construction_axis: [
      "machined layered part with bevelled rim transitions",
      "cast body with raised strengthening ribs",
      "two-piece component joined by visible perimeter seam",
      "flanged body with repeated bolt-hole pattern",
      "recessed center cut into a thicker outer frame",
    ],
    surface_identity_axis: [
      "brushed directional metal marks on flat surfaces",
      "dark coating worn lightly on exposed edges",
      "clean molded surface with crisp edge highlights",
      "subtle oxidation inside recesses and holes",
      "slight machining rings around circular features",
    ],
    material_axis: [
      "machined steel",
      "cast aluminum",
      "black rubber insert with metal frame",
      "matte industrial plastic",
      "ceramic insert inside metal housing",
    ],
    presentation_orientation_axis: [
      "front-centered view showing interface geometry",
      "three-quarter view showing face and side thickness",
      "top-biased view showing holes and sockets",
      "side-biased view emphasizing wall depth",
      "straight-on view with all connection points visible",
    ],
    style_intensity_axis: [
      "realistic industrial component treatment",
      "slightly simplified hard-surface treatment",
      "clean product reference treatment",
      "subtle sci-fi industrial treatment",
      "minimal concept part treatment",
    ],
  },
  CHARACTER_ENTITY: {
    macro_silhouette_axis: [
      "front-facing neutral reference silhouette with the full body readable",
      "three-quarter neutral reference silhouette showing body depth",
      "compact full-body silhouette with signature parts kept unobstructed",
      "upright display silhouette with clear head, torso, and limb separation",
      "slight turn reference silhouette with all identity markers visible",
    ],
    proportion_axis: [
      "identity-safe head-to-body and limb proportions kept consistent",
      "slightly broader stance width while preserving fixed character proportions",
      "balanced torso and limb volume with no costume or body identity changes",
      "clear upper-body emphasis with full lower-body silhouette still visible",
      "even full-body volume distribution for stable reference extraction",
    ],
    part_layout_axis: [
      "head, torso, limb, and identity marker zones separated cleanly",
      "body or outfit features arranged according to the character role rather than a fixed costume template",
      "optional accessories kept secondary and away from the face and silhouette edges",
      "arms relaxed with gaps left around the torso for readable outline",
      "fixed identity markings kept on the most visible front-facing surfaces",
    ],
    construction_axis: [
      "separate head, torso, and limb masses with clean transition zones",
      "clear body, clothing, or equipment boundaries without replacing the original role identity",
      "unoccluded signature parts exposed as independent readable shapes",
      "simple display-pose construction with no overlapping props",
      "role-appropriate clothing, equipment, or body boundaries kept shallow and readable",
    ],
    surface_identity_axis: [
      "identity-safe color blocks kept in their recognizable regions",
      "clean material separation with fixed markings visible",
      "subtle surface finish without role or identity drift",
      "controlled stylized surface while preserving signature color layout",
      "neutral reference lighting on fixed body and identity markers",
    ],
    material_axis: [
      "role-appropriate cloth, skin, armor, fur, or hard accessory materials",
      "smooth stylized character surface without mascot conversion",
      "controlled collectible surface only when suitable for the tag",
      "neutral reference material finish",
      "lightly simplified material mix matched to the character role",
    ],
    presentation_orientation_axis: [
      "front-centered reference view with full silhouette visible",
      "three-quarter reference view showing body depth",
      "side-biased reference view emphasizing profile without occlusion",
      "slight rotation with all major identity parts visible",
      "straight-on neutral display view with no scenery",
    ],
    style_intensity_axis: [
      "high-resolution character reference treatment",
      "lightly stylized reference treatment",
      "clean collectible character treatment",
      "simplified concept sculpt treatment",
      "neutral image-to-3D source treatment",
    ],
  },
  APPAREL_OR_ACCESSORY: {
    macro_silhouette_axis: [
      "curved wearable shell silhouette with a clear opening underside",
      "low-profile rounded accessory form with extended front feature",
      "tall structured wearable silhouette with reinforced front volume",
      "soft fabric-like form with gently collapsed side panels",
      "compact protective accessory silhouette with thicker rim edges",
      "layered wearable silhouette with visible strap or closure region",
    ],
    proportion_axis: [
      "large main wearable volume balanced by a smaller fastening or trim area",
      "wide front feature with shallower rear body volume",
      "medium-height crown-like volume with thin edge thickness",
      "compact rounded body with slightly oversized functional rim",
      "long strap or panel element attached to a smaller central body",
      "balanced left and right side volumes around a central opening",
    ],
    part_layout_axis: [
      "front panel, side panels, and rear closure region separated clearly",
      "central opening kept visible below the main shell",
      "strap, buckle, or fastening detail placed on the rear edge",
      "stitched panel seams radiating from the top or central region",
      "raised rim following the lower edge of the wearable form",
      "main fabric panels arranged symmetrically around the centerline",
    ],
    construction_axis: [
      "stitched multi-panel fabric construction with shallow seam ridges",
      "single soft shell with reinforced edge binding",
      "structured front panel joined to softer side panels",
      "layered strap-and-shell construction with visible overlap",
      "thick protective rim connected to a thinner flexible body",
      "folded textile construction with clean modular panel breaks",
    ],
    surface_identity_axis: [
      "woven fabric grain with visible seam stitching",
      "matte leather-like surface with subtle edge wear",
      "smooth synthetic textile with clean color blocking",
      "padded surface with shallow stitch channels",
      "weathered fabric with controlled discoloration on raised edges",
      "painted toy-like surface with simplified seam lines",
    ],
    material_axis: [
      "cotton canvas fabric",
      "matte synthetic textile",
      "soft leather with stitched trim",
      "padded fabric and plastic buckle material",
      "rubberized protective textile",
      "painted collectible plastic with fabric-like relief",
    ],
    presentation_orientation_axis: [
      "front-centered view showing the main wearable silhouette",
      "three-quarter view showing front, side, and underside opening",
      "side-biased view emphasizing thickness and rim profile",
      "top-biased view showing panel seams and closure layout",
      "rear-biased view showing strap or fastening construction",
      "straight-on display view with the opening clearly readable",
    ],
    style_intensity_axis: [
      "realistic wearable reference treatment",
      "lightly stylized accessory treatment",
      "toy-like collectible accessory treatment",
      "hand-painted fabric model treatment",
      "clean product-reference treatment",
      "fantasy or sci-fi accessory treatment within wearable bounds",
    ],
  },
};

const thematicBlueprintLibrary = {
  animation: {
    themeName: "animation",
    identities: [
      "stylized animation hero character",
      "expressive sidekick creature",
      "villain character bust",
      "animation workshop prop cart",
      "whimsical flying delivery vehicle",
      "miniature town street diorama",
      "magical stage doorway prop",
      "animated mascot statue",
      "cartoon gadget backpack",
      "small fantasy forest scene kit",
      "storybook house facade module",
      "expressive animal companion",
    ],
    assetFamilies: [
      "CHARACTER_ENTITY",
      "WHOLE_CREATURE",
      "CHARACTER_ENTITY",
      "WHOLE_OBJECT",
      "WHOLE_OBJECT",
      "ARCHITECTURAL_ELEMENT",
      "DECORATIVE_OBJECT",
      "DECORATIVE_OBJECT",
      "WHOLE_OBJECT",
      "ARCHITECTURAL_ELEMENT",
      "ARCHITECTURAL_ELEMENT",
      "WHOLE_CREATURE",
    ],
    silhouette: [
      "large simple primary shapes with a strong readable outline",
      "rounded squash-and-stretch silhouette with oversized key forms",
      "compact chibi-like proportions with clear head-to-body contrast",
      "tall narrow silhouette with exaggerated vertical rhythm",
      "wide low silhouette with big side volumes and simplified edges",
      "asymmetric playful silhouette built from curved modular shapes",
    ],
    proportion: [
      "exaggerated but identity-safe proportions with clear major and minor volumes",
      "large focal mass balanced by smaller supporting parts",
      "short compact proportions with oversized readable features",
      "long curved proportions with simplified construction and stable base",
      "balanced toy-like volume distribution without fragile thin details",
      "foreground focal element scaled larger than secondary support forms",
    ],
    layout: [
      "front-facing identity features placed on broad visible surfaces",
      "primary form centered with secondary parts arranged in a clear arc",
      "layered foreground, midground, and backplate elements kept as one compact asset",
      "signature parts separated by clean gaps for strong silhouette reading",
      "large central feature flanked by two smaller supporting shapes",
      "modular parts stacked vertically with clear spacing and no clutter",
    ],
    construction: [
      "soft rounded construction with thick simplified edges",
      "modular toy-like construction with large connected parts",
      "layered cutout-style construction with readable depth steps",
      "single compact diorama base holding a few fused environment forms",
      "smooth sculpted construction with shallow engraved accents",
      "chunky assembled parts with visible but simple separation lines",
    ],
    surface: [
      "bold animation color blocking on large readable regions",
      "painted surface accents with simplified highlight shapes",
      "soft cel-shaded color separation without complex texture noise",
      "warm storybook palette with clean material boundaries",
      "matte toy-like surface with small bright accent colors",
      "subtle hand-painted gradients limited to broad surfaces",
    ],
    material: [
      "painted resin-like character material",
      "soft matte toy material",
      "smooth painted plastic",
      "painted wood and resin mix",
      "light ceramic-like collectible finish",
      "clean hand-painted model surface",
    ],
    orientation: [
      "front-centered view with full silhouette visible",
      "three-quarter view showing front identity and side depth",
      "slight top-biased view showing compact scene layout",
      "straight-on display view with no scenery outside the asset",
      "side-biased view emphasizing profile and thickness",
      "three-quarter display view on a compact integrated base",
    ],
    style: [
      "animation reference style with simplified readable forms",
      "lightly stylized character asset treatment",
      "toy-like collectible treatment",
      "storybook animation treatment",
      "hand-painted animation model treatment",
      "clean image-to-3D friendly stylized treatment",
    ],
  },
  default: {
    themeName: "thematic",
    identities: [
      "themed hero character",
      "themed creature companion",
      "themed handheld prop",
      "themed vehicle asset",
      "themed architectural facade module",
      "themed miniature scene kit",
      "themed decorative statue",
      "themed tool or gadget",
    ],
    assetFamilies: [
      "CHARACTER_ENTITY",
      "WHOLE_CREATURE",
      "WHOLE_OBJECT",
      "WHOLE_OBJECT",
      "ARCHITECTURAL_ELEMENT",
      "ARCHITECTURAL_ELEMENT",
      "DECORATIVE_OBJECT",
      "WHOLE_OBJECT",
    ],
    silhouette: [
      "concrete asset-family silhouette, not an abstract theme placeholder",
      "recognizable character, creature, prop, vehicle, facade, or scene-kit outline",
      "theme-specific outer contour with clear identity features",
      "single focused asset silhouette with no neutral placeholder fallback",
      "readable prop or kit shape derived from the theme's visual language",
    ],
    proportion: [
      "proportions based on the chosen derived asset family",
      "primary and secondary volumes arranged to make the concrete asset identity readable",
      "theme exaggeration applied to real asset parts, not to a neutral block",
      "functional or character-like proportions preserved according to the selected asset",
      "compact display-safe proportions without collapsing into a primitive placeholder",
    ],
    layout: [
      "identity features placed according to the selected asset family",
      "theme motifs attached to meaningful parts such as costume, shell, facade, wheels, handle, or base",
      "major parts separated clearly for one concrete asset",
      "decorative theme language distributed over actual object surfaces",
      "no unrelated mixed crowd of assets",
    ],
    construction: [
      "construction follows the selected asset family before applying theme style",
      "theme elements integrated as trims, materials, symbols, or part shapes",
      "single coherent asset assembly with no arbitrary placeholder casing",
      "compact diorama construction only when the derived asset is a scene kit",
      "readable connected parts with clean image-to-3D boundaries",
    ],
    surface: [
      "theme-consistent surface treatment on meaningful asset parts",
      "painted, material, or motif accents tied to the concrete asset identity",
      "clear material boundaries that support the chosen derived asset",
      "stylized surface language without abstract block simplification",
      "recognizable theme colors and motifs kept secondary to the asset subject",
    ],
    material: [
      "theme-appropriate material matched to the selected asset family",
      "painted resin, cloth, metal, ceramic, wood, glass, or creature surface only when family-appropriate",
      "stylized collectible material supporting the concrete asset identity",
      "functional material mix derived from prop, vehicle, facade, or tool use",
      "clean image-to-3D material treatment without generic primitive surfaces",
    ],
    orientation: diversityAxisLibrary.WHOLE_OBJECT.presentation_orientation_axis,
    style: diversityAxisLibrary.WHOLE_OBJECT.style_intensity_axis,
  },
};

const collectionFamilyTemplates = {
  ANATOMICAL_COMPONENT: {
    identities: [
      "realistic {tag} anatomical specimen",
      "clean medical {tag} reference model",
      "stylized teaching {tag} model",
      "sectioned {tag} study asset",
      "preserved laboratory {tag} specimen",
      "toy-like educational {tag} model",
      "fantasy creature {tag} component",
      "transparent layered {tag} anatomy asset",
    ],
    families: ["ANATOMICAL_COMPONENT"],
  },
  SURFACE_OR_FIBER_MODULE: {
    identities: [
      "modular {tag} fiber bundle",
      "long layered {tag} accessory",
      "short dense {tag} module",
      "stylized {tag} collectible piece",
      "braided {tag} construction asset",
      "loose hanging {tag} strand cluster",
      "clean game-style {tag} module",
      "hand-painted {tag} surface asset",
    ],
    families: ["SURFACE_OR_FIBER_MODULE"],
  },
  APPAREL_OR_ACCESSORY: {
    identities: [
      "classic {tag} wearable asset",
      "sport-style {tag} accessory",
      "fantasy adventurer {tag}",
      "sci-fi utility {tag}",
      "toy-like collectible {tag}",
      "vintage fabric {tag}",
      "armored protective {tag}",
      "minimal modern {tag}",
    ],
    families: ["APPAREL_OR_ACCESSORY"],
  },
  WEAPON_OR_TOOL: {
    identities: [
      "standard functional {tag}",
      "compact utility {tag}",
      "heavy-duty industrial {tag}",
      "vintage workshop {tag}",
      "sci-fi modular {tag}",
      "fantasy crafted {tag}",
      "toy-like stylized {tag}",
      "clean product-reference {tag}",
    ],
    families: ["WEAPON_OR_TOOL"],
  },
  MECHANICAL_COMPONENT: {
    identities: [
      "standard mechanical {tag}",
      "heavy-duty industrial {tag}",
      "compact machine {tag}",
      "sci-fi technical {tag}",
      "rubber-sealed {tag}",
      "machined metal {tag}",
      "toy-like simplified {tag}",
      "clean product-reference {tag}",
    ],
    families: ["MECHANICAL_COMPONENT"],
  },
  WHOLE_CREATURE: {
    identities: [
      "realistic {tag} animal asset",
      "stylized {tag} companion creature",
      "toy-like collectible {tag}",
      "young-looking but anatomically safe {tag} model",
      "fantasy-inspired {tag} creature variant",
      "low-saturation natural {tag} reference",
      "hand-painted {tag} game creature",
      "miniature figurine {tag}",
    ],
    families: ["WHOLE_CREATURE"],
  },
  CHARACTER_ENTITY: {
    identities: [
      "neutral reference {tag} character",
      "stylized full-body {tag} character",
      "collectible figurine {tag}",
      "bust reference {tag}",
      "toy-like {tag} character",
      "animation-ready visual reference {tag}",
      "role-focused {tag} character asset",
      "clean readable {tag} character reference",
    ],
    families: ["CHARACTER_ENTITY"],
  },
  ARCHITECTURAL_ELEMENT: {
    identities: [
      "modular {tag} kit piece",
      "stylized {tag} facade module",
      "weathered {tag} architectural asset",
      "clean product-reference {tag} building component",
      "fantasy village {tag} element",
      "sci-fi panelized {tag} element",
      "miniature diorama {tag} piece",
      "hand-painted {tag} environment module",
    ],
    families: ["ARCHITECTURAL_ELEMENT"],
  },
  MATERIAL_SAMPLE: {
    identities: [
      "cut {tag} material sample",
      "polished {tag} display piece",
      "rough fractured {tag} chunk",
      "layered {tag} cross-section",
      "stylized collectible {tag} sample",
      "translucent {tag} study asset",
      "hand-painted {tag} material block",
      "natural irregular {tag} specimen",
    ],
    families: ["MATERIAL_SAMPLE"],
  },
  DECORATIVE_OBJECT: {
    identities: [
      "classic {tag} decorative object",
      "stylized collectible {tag}",
      "ornamental fantasy {tag}",
      "minimal modern {tag}",
      "toy-like {tag} prop",
      "hand-painted {tag}",
      "vintage display {tag}",
      "premium-looking but physically simple {tag}",
    ],
    families: ["DECORATIVE_OBJECT"],
  },
  WHOLE_OBJECT: {
    identities: [
      "recognizable {tag} asset with tag-specific functional parts",
      "semantic reference {tag} object with a tag-specific silhouette",
      "use-readable {tag} asset showing expected contact and support regions",
      "stylized {tag} object preserving its real asset anatomy",
      "collectible {tag} with identity-specific silhouette and surface details",
      "vintage {tag} with plausible construction and material cues",
      "fantasy adapted {tag} with the original object family still readable",
      "clean image-to-3D {tag} reference with no generic placeholder fallback",
    ],
    families: ["WHOLE_OBJECT"],
  },
};

const comparisonBlueprintLibrary = {
  identities: [
    "character height comparison board",
    "object size comparison board",
    "scale reference lineup sheet",
    "silhouette comparison chart",
    "measurement reference panel",
    "proportion comparison layout",
  ],
  layout_axis: [
    "vertical lineup with aligned baseline and evenly spaced subjects",
    "side-by-side silhouette lineup with a centered comparison ruler",
    "front-facing comparison board with subjects arranged by height",
    "clean chart-style layout with one dominant scale column",
    "reference sheet with aligned feet position and top markers",
  ],
  marker_axis: [
    "clear metric height ticks and readable scale markers",
    "minimal neutral ruler marks with consistent interval spacing",
    "subtle infographic labels with clean measuring guides",
    "thin comparison lines and evenly spaced measurement bands",
  ],
  density_axis: [
    "sparse layout with strong spacing between compared subjects",
    "balanced presentation with one main scale marker and a few subjects",
    "dense comparison board while keeping each silhouette readable",
    "reference layout with moderate spacing and visible measurement bands",
  ],
  orientation_axis: [
    "straight-on orthographic-style presentation",
    "front-facing layout with no perspective scene distortion",
    "flat comparison board view with all subjects aligned to the same ground line",
  ],
  style_axis: [
    "clean reference-board treatment",
    "neutral design-sheet presentation",
    "minimal infographic display style",
    "production reference sheet style",
  ],
};

let latestResult = null;
let historyReturnPage = "setup";

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const rawTag = tagInput.value.trim();
  if (!rawTag) return;
  const isRemote = selectedPromptModel && selectedPromptModel !== "local-semantic-compiler";
  let semanticOverride = null;

  if (isRemote) {
    promptModelStatus.textContent = `Analyzing tag semantics with ${selectedPromptModel}...`;
    semanticOverride = await resolveModelSemanticAnalysis(rawTag, selectedPromptModel);
    if (semanticOverride?.ip_gate === "LLM_CONFIRMED") {
      promptModelStatus.textContent = `Building IP policy with ${selectedPromptModel}...`;
      const ipPolicy = await resolveModelIpPolicy(rawTag, selectedPromptModel, semanticOverride);
      if (ipPolicy) semanticOverride.ip_policy = ipPolicy;
    }
    promptModelStatus.textContent = semanticOverride
      ? `宸茶瘑鍒涔変富浣擄細${semanticOverride.subject_term} / ${semanticOverride.selected_mode}`
      : "Semantic pre-analysis unavailable; using local semantic lexicon.";
  }

  // Local compiler builds the full structure (identity, route, diversity
  // matrix, validation) and a fallback set of prompts.
  const result = compileAssetPrompts({
    rawTag,
    requestedIntent: intentSelect.value,
    requestedStyle: styleSelect.value,
    diversityLevel: diversitySelect.value,
    count: clamp(Number(countInput.value) || 6, 1, 50),
    semanticOverride,
    authorPrompts: !isRemote,
  });

  latestResult = result;
  result.prompt_model = selectedPromptModel;
  result.prompt_source = isRemote ? "lumina" : "local";

  // For a remote model, every prompt must be model-authored 鈥?show a
  // pending placeholder instead of the local draft (no local fallback).
  if (isRemote) {
    while (result.prompts.length < result.requested_count) {
      result.prompts.push({ prompt: "", variation_axes: [], validation: { status: "PASS", issues: [] } });
    }
    result.prompts.forEach((item) => {
      item.prompt = "";
      item.variation_axes = [];
      item.pending = true;
    });
  }

  renderResult(result);
  showResultPage();
  await saveArchive(result);

  if (isRemote) {
    await applyLuminaPrompts(result);
    if (latestResult === result) {
      await saveArchive(result);
    }
  }
});

copyAllButton.addEventListener("click", async () => {
  if (!latestResult) return;
  const text = latestResult.prompts.map((item) => item.prompt).join("\n\n");
  await navigator.clipboard.writeText(text);
  copyAllButton.textContent = "已复制";
  setTimeout(() => {
    copyAllButton.textContent = "复制全部";
  }, 1100);
});

backButton.addEventListener("click", () => {
  showSetupPage();
});

openHistoryButton.addEventListener("click", () => {
  showHistoryPage("setup");
});

resultHistoryButton.addEventListener("click", () => {
  showHistoryPage("result");
});

historyBackButton.addEventListener("click", () => {
  if (historyReturnPage === "result" && latestResult) {
    showResultPage();
  } else {
    showSetupPage();
  }
});

refreshHistoryButton.addEventListener("click", () => {
  loadHistoryList();
});

exportImagesButton.addEventListener("click", async () => {
  await exportGeneratedImages();
});

// Run the batch with a bounded number of concurrent lanes (the gateway is
// slow per image, so a few in parallel cut total time without overloading it).
const BATCH_CONCURRENCY = 3;

batchTestButton.addEventListener("click", async () => {
  if (!latestResult?.prompts?.length) return;
  batchTestButton.disabled = true;
  batchTestButton.textContent = "测试中…";

  const prompts = latestResult.prompts;
  let cursor = 0;
  const lanes = Array.from({ length: Math.min(BATCH_CONCURRENCY, prompts.length) }, async () => {
    while (cursor < prompts.length) {
      const index = cursor++;
      const prompt = prompts[index].prompt;
      if (!prompt || !prompt.trim()) continue;
      const button = promptGrid.querySelector(`[data-test-index="${index}"]`);
      await testPromptImage(prompt, index, button);
    }
  });

  try {
    await Promise.all(lanes);
  } finally {
    batchTestButton.disabled = false;
    batchTestButton.textContent = "批量测试";
  }
});

// Click a generated preview image to view it enlarged in a lightbox.
const imageLightbox = document.querySelector("#imageLightbox");
const lightboxImage = document.querySelector("#lightboxImage");

function openLightbox(src) {
  lightboxImage.src = src;
  imageLightbox.classList.remove("is-hidden");
}

function closeLightbox() {
  imageLightbox.classList.add("is-hidden");
  lightboxImage.removeAttribute("src");
}

promptGrid.addEventListener("click", (event) => {
  const img = event.target.closest(".image-preview img");
  const src = img && img.getAttribute("src");
  if (src) openLightbox(src);
});

imageLightbox.addEventListener("click", closeLightbox);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !imageLightbox.classList.contains("is-hidden")) {
    closeLightbox();
  }
});

loadPromptModels();
loadDeerModels();

function showResultPage() {
  setupPage.classList.add("is-hidden");
  historyPage.classList.add("is-hidden");
  resultPage.classList.remove("is-hidden");
}

function showSetupPage() {
  resultPage.classList.add("is-hidden");
  historyPage.classList.add("is-hidden");
  setupPage.classList.remove("is-hidden");
}

function showHistoryPage(returnPage = "setup") {
  historyReturnPage = returnPage;
  setupPage.classList.add("is-hidden");
  resultPage.classList.add("is-hidden");
  historyPage.classList.remove("is-hidden");
  loadHistoryList();
}

async function saveArchive(result) {
  if (!result) return null;
  try {
    const response = await fetch("/api/archive/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ record: buildArchiveRecord(result) }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || "Archive save failed.");
    result.archive_id = data.id;
    result.id = data.id;
    return data.id;
  } catch (error) {
    console.warn("Archive save failed:", error);
    return null;
  }
}

async function saveArchiveImage(result, promptIndex, payload) {
  if (!result || !payload?.imageUrl) return null;
  const archiveId = result.archive_id || (await saveArchive(result));
  if (!archiveId) return null;

  try {
    const response = await fetch("/api/archive/image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        archive_id: archiveId,
        prompt_index: promptIndex,
        imageUrl: payload.imageUrl,
        source: payload.source,
        model: payload.model,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || "Archive image save failed.");

    const prompt = result.prompts[promptIndex];
    if (prompt) {
      if (!Array.isArray(prompt.images)) prompt.images = [];
      prompt.images.push(data.image);
    }
    return data.image;
  } catch (error) {
    console.warn("Archive image save failed:", error);
    return null;
  }
}

function buildArchiveRecord(result) {
  return JSON.parse(
    JSON.stringify({
      id: result.archive_id || result.id,
      archive_id: result.archive_id || result.id,
      raw_tag: result.raw_tag,
      route_tag: result.route_tag,
      asset_form_mode: result.asset_form_mode,
      prompt_model: result.prompt_model,
      prompt_source: result.prompt_source,
      image_model: selectedImageModel,
      locked_identity: result.locked_identity,
      semantic_analysis: result.semantic_analysis,
      prompts: result.prompts,
      validation_log: result.validation_log,
      diversity_level: result.diversity_level,
      diversity_matrix: result.diversity_matrix,
      use_intent: result.use_intent,
      identity_contract: result.identity_contract,
    }),
  );
}

async function loadHistoryList() {
  historyStatus.textContent = "正在加载历史记录…";
  historyList.className = "history-list empty-state";
  historyList.innerHTML = "正在加载…";
  try {
    const response = await fetch("/api/archive/list");
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || "无法加载历史记录。");
    renderHistoryList(data.items || []);
    historyStatus.textContent = `本地已保存 ${(data.items || []).length} 条历史记录。`;
  } catch (error) {
    historyStatus.textContent = error.message || "历史记录加载失败。";
    historyList.className = "history-list empty-state";
    historyList.innerHTML = "历史记录加载失败。";
  }
}

function renderHistoryList(items) {
  if (!items.length) {
    historyList.className = "history-list empty-state";
    historyList.innerHTML = "暂无历史记录。";
    historyDetail.className = "history-detail empty-state";
    historyDetail.innerHTML = "先生成一组提示词，系统会自动保存到历史记录。";
    return;
  }

  historyList.className = "history-list";
  historyList.innerHTML = items
    .map(
      (item) => `
        <button class="history-item" type="button" data-archive-id="${escapeHtml(item.id)}">
          ${
            item.thumbnail_url
              ? `<img class="history-thumb" src="${escapeHtml(item.thumbnail_url)}" alt="" />`
              : `<span class="history-thumb is-empty"></span>`
          }
          <span class="history-main">
            <strong>${escapeHtml(item.raw_tag || item.route_tag || "未命名")}</strong>
            <span>${escapeHtml(item.locked_identity || item.asset_form_mode || "语义资产")}</span>
            <span>${formatArchiveDate(item.updated_at || item.created_at)} · ${item.prompt_count || 0} 条提示词 · ${item.image_count || 0} 张图片</span>
          </span>
        </button>
      `,
    )
    .join("");

  historyList.querySelectorAll("[data-archive-id]").forEach((button) => {
    button.addEventListener("click", () => openArchive(button.dataset.archiveId));
  });
}

async function openArchive(id) {
  if (!id) return;
  historyDetail.className = "history-detail empty-state";
  historyDetail.innerHTML = "正在加载…";
  try {
    const response = await fetch(`/api/archive/item/${encodeURIComponent(id)}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || "未找到历史记录。");
    renderArchiveDetail(data.item);
  } catch (error) {
    historyDetail.className = "history-detail empty-state";
    historyDetail.innerHTML = escapeHtml(error.message || "历史记录加载失败。");
  }
}

function renderArchiveDetail(item) {
  const prompts = Array.isArray(item.prompts) ? item.prompts : [];
  historyDetail.className = "history-detail";
  historyDetail.innerHTML = `
    <div class="archive-summary">
      <div>
        <p class="eyebrow">历史档案</p>
        <h2>${escapeHtml(item.raw_tag || item.route_tag || "未命名")}</h2>
        <p class="section-subtitle">${escapeHtml(item.locked_identity?.locked_identity || item.asset_form_mode || "")}</p>
      </div>
      <div class="archive-tags">
        <span class="tag info">${escapeHtml(item.prompt_source || "local")}</span>
        <span class="tag">${escapeHtml(item.prompt_model || "local-semantic-compiler")}</span>
        <span class="tag">${formatArchiveDate(item.created_at)}</span>
      </div>
    </div>
    <div class="archive-prompt-list">
      ${prompts.map((prompt, index) => renderArchivePrompt(prompt, index)).join("") || `<div class="empty-state">暂无已保存提示词。</div>`}
    </div>
  `;
}

function renderArchivePrompt(prompt, index) {
  const images = Array.isArray(prompt.images) ? prompt.images : [];
  return `
    <article class="archive-prompt">
      <div class="prompt-head">
        <p class="prompt-title">提示词 ${index + 1}</p>
        <span class="tag ${prompt.pending ? "warn" : prompt.error ? "bad" : "ok"}">${prompt.pending ? "生成中" : prompt.error ? "异常" : "已保存"}</span>
      </div>
      <pre class="prompt-body">${escapeHtml(prompt.prompt || prompt.error || "暂无提示词文本。")}</pre>
      <div class="archive-images">
        ${
          images.length
            ? images
                .map(
                  (image) => `
                    <button class="archive-image" type="button" onclick="openLightbox('${escapeHtml(image.url)}')">
                      <img src="${escapeHtml(image.url)}" alt="已保存图片 ${index + 1}" />
                      <span>${escapeHtml(image.model || image.source || "图片")}</span>
                    </button>
                  `,
                )
                .join("")
            : `<span class="muted-text">这一条提示词还没有保存图片。</span>`
        }
      </div>
    </article>
  `;
}

function formatArchiveDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

// Render a model list as labelled groups of clickable chip buttons.
// onSelect(id) fires on click; the active chip is highlighted.
function renderModelButtons(container, models, selectedId, labelFor, onSelect) {
  const groups = new Map();
  for (const model of models) {
    const label = labelFor(model.id);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(model);
  }
  container.innerHTML = Array.from(groups.entries())
    .map(([label, items]) => {
      const chips = items
        .map((model) => {
          const name = escapeHtml(model.name || model.id);
          const active = model.id === selectedId ? " is-active" : "";
          return `<button type="button" class="model-chip${active}" data-model="${escapeHtml(model.id)}" title="${name}">${name}</button>`;
        })
        .join("");
      return `<div class="model-group"><span class="model-group-label">${escapeHtml(label)}</span><div class="model-chips">${chips}</div></div>`;
    })
    .join("");

  container.querySelectorAll(".model-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll(".model-chip.is-active").forEach((el) => el.classList.remove("is-active"));
      btn.classList.add("is-active");
      onSelect(btn.dataset.model);
    });
  });
}

function imageModelGroupLabel(id) {
  const text = String(id || "").toLowerCase();
  if (text.includes("midjourney") || text.includes("niji")) return "Midjourney";
  if (text.startsWith("gpt-image")) return "GPT Image";
  if (text.startsWith("gemini")) return "Nano Banana (Gemini)";
  return "Other";
}

function promptModelGroupLabel(id) {
  if (id === "local-semantic-compiler") return "Local compiler";
  const text = String(id || "").toLowerCase();
  if (text.startsWith("qwen")) return "Qwen";
  if (text.startsWith("claude")) return "Claude";
  if (text.startsWith("gpt") || text.startsWith("o1") || text.startsWith("o3") || text.startsWith("o4")) return "GPT / OpenAI";
  if (text.startsWith("glm")) return "GLM";
  if (text.startsWith("deepseek")) return "DeepSeek";
  if (text.startsWith("minimax")) return "MiniMax";
  if (text.startsWith("gemini")) return "Gemini";
  if (text.startsWith("kimi") || text.startsWith("moonshot")) return "Kimi";
  if (text.startsWith("llama")) return "Llama";
  if (text.startsWith("grok")) return "Grok";
  return "其他";
}

const LOCAL_PROMPT_MODEL = { id: "local-semantic-compiler", name: "本地语义编译器" };

// Keep the persistent selection labels under the title in sync.
function updateSelectedModelsDisplay() {
  if (selectedPromptNameEl) {
    const match = availablePromptModels.find((model) => model.id === selectedPromptModel);
    selectedPromptNameEl.textContent = (match && match.name) || selectedPromptModel || "-";
  }
  if (selectedImageNameEl) {
    const match = availableImageModels.find((model) => model.id === selectedImageModel);
    selectedImageNameEl.textContent = (match && match.name) || selectedImageModel || "-";
  }
}

async function loadPromptModels() {
  promptModelGrid.innerHTML = `<div class="model-empty">正在加载提示词模型…</div>`;
  try {
    const response = await fetch("/api/luma/models");
    const data = await response.json().catch(() => ({}));
    const models = (Array.isArray(data.models) ? data.models : []).slice();
    if (!models.length) models.push(LOCAL_PROMPT_MODEL);
    availablePromptModels = models;
    const firstRemoteModel = models.find((model) => model.id !== "local-semantic-compiler");
    selectedPromptModel = firstRemoteModel ? firstRemoteModel.id : models[0].id;
    renderModelButtons(promptModelGrid, models, selectedPromptModel, promptModelGroupLabel, (id) => {
      selectedPromptModel = id;
      updateSelectedModelsDisplay();
      validateSelectedPromptModel();
    });
    updateSelectedModelsDisplay();
    promptModelStatus.textContent = data.note || `已加载 ${models.length} 个提示词模型。`;
    await validateSelectedPromptModel();
  } catch (error) {
    selectedPromptModel = LOCAL_PROMPT_MODEL.id;
    availablePromptModels = [LOCAL_PROMPT_MODEL];
    renderModelButtons(promptModelGrid, [LOCAL_PROMPT_MODEL], selectedPromptModel, promptModelGroupLabel, (id) => {
      selectedPromptModel = id;
      updateSelectedModelsDisplay();
    });
    updateSelectedModelsDisplay();
    promptModelStatus.textContent = "提示词模型列表不可用，已启用本地语义编译器。";
  }
}

async function validateSelectedPromptModel() {
  const model = selectedPromptModel;
  const token = (promptValidationToken += 1);
  promptModelStatus.textContent = `正在校验 ${model}…`;

  try {
    const response = await fetch("/api/luma/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model }),
    });
    const data = await response.json().catch(() => ({}));
    if (token !== promptValidationToken) return;

    promptModelStatus.textContent = data.ok
      ? `${model} 可用。${data.note || ""}`.trim()
      : `${model} 不可用。${data.note || data.error || "校验失败。"}`;
  } catch (error) {
    if (token !== promptValidationToken) return;
    promptModelStatus.textContent = `${model} 不可用。`;
  }
}

// Build the chat messages that ask the selected Lumina model to author one
// prompt per local variation brief, under the locked identity contract.
function buildLuminaMessages(result, indices) {
  const contract = result.identity_contract || {};
  const isIpAsset = result.is_ip_asset === true;
  const briefs = indices.map((promptIndex, order) => {
    return {
      index: order + 1,
      global_prompt_index: promptIndex + 1,
      instruction: "Author a fresh variation plan from the boundary contract. Do not reuse local placeholder axes.",
    };
  });

  const system = [
    "You are a senior prompt engineer for image-to-3D asset reference generation.",
    "For each requested prompt, first design your own logically valid variation plan, then write exactly one rich English image-generation prompt.",
    "Local data is a boundary contract, not copy text. Do not stitch local axis wording into the prompt; use it only to understand allowed and forbidden boundaries.",
    "Every prompt MUST: keep one single centered subject with a clear readable silhouette;",
    "If is_ip_asset is true, follow ip_policy as the highest-priority contract: select canonical_entities, preserve their visual_anchors, use only allowed_variation_axes, and avoid every forbidden_variation_axes / forbidden_drift item.",
    "For IP assets, do not invent generic crowns, royal costumes, mascot costumes, unrelated bases, alternate materials, or new franchise elements unless they are explicitly present in ip_policy.",
    "For IP assets, name the chosen canonical entity directly and keep it more important than the generic tag text.",
    "Treat the semantic_subject as the asset category owner; modifier terms may influence material, source language, or style, but must not replace the subject;",
    "If asset_mode is CHARACTER_ENTITY, write a character reference asset with visible head/body/limbs/costume identity markers; do not collapse it into a prop, symbol, scenery, or abstract object;",
    "If asset_mode is CHARACTER_ENTITY, the subject itself MUST be the full character. Accessories such as staff, amulet, cloak, belt, book, shield, bow, or ritual focus may appear only as worn, held, or attached character parts; never as standalone assets.",
    "Never reinterpret a role/class word such as druid, paladin, ranger, necromancer, priest, monk, assassin, knight, or mage as a themed object collection when asset_mode is CHARACTER_ENTITY.",
    "Use semantic_functional_parts and semantic_boundary_rules as hard constraints, not optional flavor.",
    "isolate it on a clean solid shadowless light-gray background; include no extra scenery, no text, no watermark;",
    "stay faithful to the locked identity and never include any forbidden drift.",
    `Return ONLY a compact JSON array of exactly ${indices.length} objects, in request order.`,
    `Each object shape: {"title":"short asset title","prompt":"full English image prompt","variation_axes":[{"axis":"brief axis name","value":"your variation value"}]}. No commentary, no code fences.`,
  ].join(" ");

  const user = JSON.stringify(
    {
      tag: result.raw_tag,
      route: result.route_tag,
      locked_identity: result.locked_identity && result.locked_identity.locked_identity,
      asset_mode: result.asset_form_mode,
      semantic_analysis: result.semantic_analysis,
      ip_policy: isIpAsset ? result.ip_policy || null : null,
      semantic_source: result.semantic_analysis && result.semantic_analysis.source,
      semantic_functional_parts: contract.required_recognizable_parts,
      boundary_contract: isIpAsset
        ? {
            required_parts: contract.required_recognizable_parts,
            invariant_geometry: contract.invariant_geometry,
            semantic_boundary_rules: contract.semantic_boundary_rules,
            forbidden_drift: contract.forbidden_drift_boundaries,
          }
        : {
            required_parts: contract.required_recognizable_parts?.slice(0, 5) || [],
            semantic_boundary_rules: contract.semantic_boundary_rules?.slice(0, 5) || [],
            forbidden_drift: contract.forbidden_drift_boundaries?.slice(0, 5) || [],
          },
      prompt_policy: {
        local_role: "boundary_only",
        model_role: "author_variation_plan_and_prompt",
        required_end_state: "single image-to-3D reference prompt per item",
        avoid: ["copying local axis phrases verbatim", "template-like prompt stitching", "unsupported category drift"],
      },
      is_ip_asset: isIpAsset,
      prompt_requests: briefs,
    },
    null,
    2,
  );

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

// Parse the model output into a list of prompt strings (JSON array first,
// numbered/bulleted lines as a fallback).
function parsePromptList(content) {
  if (!content) return null;
  const text = String(content).trim();
  const arrayMatch = text.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    try {
      const parsed = JSON.parse(arrayMatch[0]);
      if (Array.isArray(parsed)) {
        const cleaned = parsed
          .map((entry) => {
            if (entry && typeof entry === "object" && !Array.isArray(entry)) {
              return {
                title: String(entry.title || "").trim(),
                prompt: String(entry.prompt || entry.text || "").trim(),
                variation_axes: Array.isArray(entry.variation_axes)
                  ? entry.variation_axes
                      .map((axis) => ({
                        axis: String(axis.axis || "variation").trim(),
                        value: String(axis.value || "").trim(),
                        risk: "LOW",
                      }))
                      .filter((axis) => axis.axis && axis.value)
                  : [],
              };
            }
            return { prompt: String(entry).trim(), variation_axes: [] };
          })
          .filter((entry) => entry.prompt);
        if (cleaned.length) return cleaned;
      }
    } catch (error) {
      return null;
    }
  }
  if (looksLikeJsonPromptOutput(text)) return null;
  const lines = text
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, "").replace(/^["']|["']$/g, "").trim())
    .filter(isLikelyPromptText);
  return lines.length ? lines.map((prompt) => ({ prompt, variation_axes: [] })) : null;
}

function ensureBackgroundClause(prompt) {
  const text = String(prompt).trim();
  if (/background/i.test(text)) return text;
  return `${text}, ${BACKGROUND_CLAUSE}`;
}

function looksLikeJsonPromptOutput(text) {
  const value = String(text || "").trim();
  return /^[\[{]/.test(value) || /"(?:title|prompt|variation_axes)"\s*:/.test(value);
}

function isLikelyPromptText(value) {
  const text = String(value || "").trim();
  if (!text) return false;
  if (text.length < 40) return false;
  if (/^[\[{,\]}]+$/.test(text)) return false;
  if (/^"(?:title|prompt|variation_axes)"\s*:/.test(text)) return false;
  if (/^["']?(?:title|prompt|variation_axes)["']?\s*[:,]?$/i.test(text)) return false;
  if (!/[a-zA-Z]/.test(text)) return false;
  const wordCount = (text.match(/[a-zA-Z][a-zA-Z'-]*/g) || []).length;
  return wordCount >= 8;
}

const SEMANTIC_MODE_ENUM = [
  "THEMATIC_ASSET_SET",
  "ANATOMICAL_COMPONENT",
  "SURFACE_OR_FIBER_MODULE",
  "APPAREL_OR_ACCESSORY",
  "WEAPON_OR_TOOL",
  "MECHANICAL_COMPONENT",
  "ARCHITECTURAL_ELEMENT",
  "MATERIAL_SAMPLE",
  "WHOLE_CREATURE",
  "CHARACTER_ENTITY",
  "DECORATIVE_OBJECT",
  "WHOLE_OBJECT",
];

async function resolveModelSemanticAnalysis(rawTag, model) {
  const attempts = [
    { messages: buildSemanticAnalysisMessages(rawTag), max_tokens: 2200 },
    { messages: buildSemanticAnalysisRetryMessages(rawTag), max_tokens: 1800 },
  ];
  let lastError = "";

  for (const attempt of attempts) {
    try {
      const response = await fetch("/api/luma/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: attempt.messages,
          temperature: 0,
          max_tokens: attempt.max_tokens,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!data.ok) throw new Error(data.error || "semantic analysis failed");
      const normalized = normalizeSemanticAnalysisWithIpGate(parseJsonObject(data.content), rawTag);
      if (normalized) return normalized;
      throw new Error("semantic analysis JSON did not normalize");
    } catch (error) {
      lastError = error.message || String(error);
    }
  }

  console.warn("Semantic pre-analysis failed:", lastError);
  return null;
}

function buildSemanticAnalysisMessages(rawTag) {
  const system = [
    "You classify TAG words for image-to-3D asset prompt generation.",
    "Return ONLY one compact JSON object under 180 words. No markdown, no commentary.",
    "Decide whether the tag is a named IP/franchise/character universe/fixed-identity asset.",
    "Product policy: if the tag plausibly names a known character, mascot, internet monster, horror entity, game character, franchise title, cast universe, brand figure, or pop-culture entity, prefer the IP/fixed-identity interpretation.",
    "Only set is_ip_asset false when the tag is clearly a generic/common object, animal, anatomy, material, profession, gender, style, tool, or broad asset category with no fixed named identity.",
    "If IP-like or ambiguous-but-known, set is_ip_asset true, provide numeric ip_confidence, a human-readable locked_identity, and concrete visual identity_anchors.",
    "locked_identity must be the actual name or family identity, never true, false, yes, no, or a category label by itself.",
    "Use selected_mode from the allowed list only. For franchise/cast IP tags, prefer CHARACTER_ENTITY unless the tag is clearly a place, object, vehicle, or material.",
    "For non-IP tags, keep normal semantic classification and do not force CHARACTER_ENTITY.",
    "Do not spend tokens explaining your reasoning.",
  ].join(" ");
  const user = JSON.stringify({
    tag: rawTag,
    allowed_modes: SEMANTIC_MODE_ENUM,
    output_json_keys: [
      "is_ip_asset",
      "ip_confidence",
      "ip_reason",
      "normalized_tag",
      "subject_term",
      "selected_mode",
      "locked_identity",
      "identity_anchors",
      "functional_parts",
      "shape_language",
      "material_hints",
      "negative_boundaries",
      "confidence",
      "reason",
    ],
  });
  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

function buildSemanticAnalysisRetryMessages(rawTag) {
  return [
    {
      role: "system",
      content:
        "Return only minified JSON. No reasoning text. For ambiguous known characters/monsters/franchises, prefer IP. For clearly generic common tags, do not force IP. Keys: is_ip_asset, ip_confidence, subject_term, selected_mode, locked_identity, identity_anchors, reason.",
    },
    {
      role: "user",
      content: `Classify this TAG for image-to-3D prompt generation: "${rawTag}". If it is a known or plausibly known franchise/IP/character universe/internet monster/horror entity/game character, mark it as IP and return concrete visual anchors. locked_identity must be a name, not true/false.`,
    },
  ];
}

function parseJsonObject(content) {
  const text = String(content || "").trim();
  const objectMatch = text.match(/\{[\s\S]*\}/);
  if (!objectMatch) return null;
  try {
    const parsed = JSON.parse(objectMatch[0]);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch (error) {
    return null;
  }
}

function normalizeSemanticAnalysis(value, rawTag = "") {
  if (!value || typeof value !== "object") return null;
  const lockedIdentityText = normalizeLockedIdentityText(value.locked_identity);
  const selectedModeRaw = value.selected_mode || value.category || "";
  const selectedMode =
    SEMANTIC_MODE_ENUM.includes(selectedModeRaw)
      ? selectedModeRaw
      : String(selectedModeRaw).toLowerCase().includes("character")
        ? "CHARACTER_ENTITY"
        : /\bip\b|franchise|brand|series|universe/i.test(String(selectedModeRaw))
          ? "CHARACTER_ENTITY"
        : String(selectedModeRaw).toLowerCase().includes("creature") || String(selectedModeRaw).toLowerCase().includes("animal")
          ? "WHOLE_CREATURE"
          : String(value.ip_like || value.is_ip_asset) === "true"
            ? "CHARACTER_ENTITY"
            : "";
  const subject = String(value.subject_term || value.subject || value.normalized_tag || lockedIdentityText || rawTag).trim().toLowerCase();
  if (!subject) return null;
  const rawIpConfidence = Number(value.ip_confidence);
  const isIpAsset =
    typeof value.is_ip_asset === "boolean"
      ? value.is_ip_asset
      : typeof value.ip_like === "boolean"
        ? value.ip_like
        : typeof value.is_ip === "boolean"
          ? value.is_ip
          : undefined;
  const identityAnchors = toStringArray(value.identity_anchors || value.anchors || value.visual_anchors);
  const ipConfidence = Number.isFinite(rawIpConfidence)
    ? clamp(rawIpConfidence, 0, 1)
    : isIpAsset === true && identityAnchors.length
      ? 0.82
      : undefined;
  return {
    source: "language_model",
    normalized_tag: String(value.normalized_tag || subject).trim().toLowerCase(),
    subject_term: subject,
    selected_mode: selectedMode || "WHOLE_OBJECT",
    locked_identity: lockedIdentityText || (isIpAsset === true ? toTitleCase(subject || normalizeTag(rawTag)) : subject),
    is_ip_asset: isIpAsset,
    ip_confidence: ipConfidence,
    ip_reason: String(value.ip_reason || "").trim(),
    identity_anchors: identityAnchors,
    modifiers: Array.isArray(value.modifiers)
      ? value.modifiers
          .map((modifier) => ({
            term: String(modifier.term || "").trim().toLowerCase(),
            mode: SEMANTIC_MODE_ENUM.includes(modifier.mode) ? modifier.mode : "WHOLE_OBJECT",
            role: String(modifier.role || "semantic modifier").trim(),
          }))
          .filter((modifier) => modifier.term)
      : [],
    functional_parts: toStringArray(value.functional_parts),
    shape_language: toStringArray(value.shape_language),
    material_hints: toStringArray(value.material_hints),
    negative_boundaries: toStringArray(value.negative_boundaries),
    confidence: clamp(Number(value.confidence) || 0.7, 0, 1),
    reason: String(value.reason || "Language model semantic pre-analysis.").trim(),
  };
}

function normalizeSemanticAnalysisWithIpGate(value, rawTag = "") {
  const analysis = normalizeSemanticAnalysis(value, rawTag);
  if (!analysis) return null;
  const confidence = typeof analysis.ip_confidence === "number" ? analysis.ip_confidence : 0;
  const hasAnchors = Array.isArray(analysis.identity_anchors) && analysis.identity_anchors.length > 0;
  const ipClear = analysis.is_ip_asset === true && confidence >= 0.72 && hasAnchors;
  const ipClearFalse = analysis.is_ip_asset === false && (confidence <= 0.35 || confidence >= 0.55);
  return {
    ...analysis,
    is_ip_asset: ipClear ? true : ipClearFalse ? false : undefined,
    ip_gate: ipClear ? "LLM_CONFIRMED" : ipClearFalse ? "LLM_REJECTED" : "LLM_INCONCLUSIVE",
  };
}

function buildIpPolicy(analysis, rawTag) {
  if (analysis?.ip_policy && isUsableIpPolicy(analysis.ip_policy)) {
    return normalizeIpPolicy(analysis.ip_policy, analysis, rawTag);
  }
  const lockedIdentity = analysis?.locked_identity || toTitleCase(normalizeTag(rawTag) || rawTag || "asset");
  const subjectTerm = analysis?.subject_term || normalizeTag(rawTag);
  const anchors = Array.isArray(analysis?.identity_anchors) && analysis.identity_anchors.length
    ? analysis.identity_anchors.slice(0, 8)
    : inferIpAnchorsFromTag(subjectTerm);
  const familyLabel = analysis?.reason || `${lockedIdentity} IP family`;
  const canonicalEntities = inferCanonicalEntities(lockedIdentity, subjectTerm, analysis);
  const allowedVariationAxes = [
    "entity_selection",
    "pose",
    "expression",
    "age_or_stage",
    "canonical_outfit_or_state",
    "view_angle",
    "reference_style",
  ];
  const forbiddenVariationAxes = [
    "material_replacement",
    "species_swap",
    "genre_swap",
    "unrelated_costume",
    "abstract_object_conversion",
  ];
  return {
    ip_family: familyLabel,
    ip_subject_type: analysis?.selected_mode === "CHARACTER_ENTITY" ? "character_cast" : "single_character",
    locked_ip_identity: lockedIdentity,
    canonical_entities: canonicalEntities,
    identity_anchors: anchors,
    allowed_variation_axes: allowedVariationAxes,
    forbidden_variation_axes: forbiddenVariationAxes,
    variation_policy:
      "Generate diverse prompts only by selecting canonical entities and varying allowed axes while preserving visual anchors.",
  };
}

async function resolveModelIpPolicy(rawTag, model, semanticAnalysis) {
  try {
    const response = await fetch("/api/luma/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: buildIpPolicyMessages(rawTag, semanticAnalysis),
        temperature: 0.2,
        max_tokens: 1800,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!data.ok) throw new Error(data.error || "IP policy generation failed");
    return normalizeIpPolicy(parseJsonObject(data.content), semanticAnalysis, rawTag);
  } catch (error) {
    console.warn("IP policy generation failed:", error);
    return null;
  }
}

function buildIpPolicyMessages(rawTag, semanticAnalysis) {
  const system = [
    "You build a reusable IP prompt policy for image-to-3D reference generation.",
    "Return ONLY one compact JSON object. No markdown, no commentary.",
    "Do not invent random decorative variants. Canonical entities and allowed variations must be plausible for the IP identity.",
    "If the IP is a cast/franchise tag, include multiple major canonical entities. If it is a single character/object IP, include that entity only plus logical variations.",
  ].join(" ");
  const user = JSON.stringify({
    tag: rawTag,
    semantic_analysis: semanticAnalysis,
    required_json_shape: {
      ip_family: "franchise / character universe / brand universe",
      ip_subject_type: "single_character | character_cast | object_asset | creature_species | vehicle | location | symbol",
      locked_ip_identity: "fixed IP identity to preserve",
      canonical_entities: [
        {
          name: "canonical entity name",
          role: "primary | secondary | antagonist | iconic_object",
          visual_anchors: ["specific visual identity anchor"],
          allowed_variations: ["pose/expression/stage/outfit/view variation that fits canon"],
          forbidden_drift: ["identity-breaking drift to avoid"],
        },
      ],
      identity_anchors: ["overall IP visual anchors"],
      allowed_variation_axes: ["entity_selection", "pose", "expression", "age_or_stage", "canonical_outfit_or_state", "view_angle", "reference_style"],
      forbidden_variation_axes: ["material_replacement", "species_swap", "genre_swap", "unrelated_costume", "abstract_object_conversion"],
      variation_policy: "one sentence rule",
    },
  });
  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

function normalizeIpPolicy(value, analysis, rawTag) {
  const fallbackIdentity = analysis?.locked_identity || toTitleCase(normalizeTag(rawTag) || rawTag || "asset");
  if (!value || typeof value !== "object") return null;
  const entities = Array.isArray(value.canonical_entities)
    ? value.canonical_entities
        .map((entity) => ({
          name: String(entity.name || "").trim(),
          role: String(entity.role || "primary").trim(),
          visual_anchors: toStringArray(entity.visual_anchors || entity.identity_anchors || entity.anchors),
          allowed_variations: toStringArray(entity.allowed_variations),
          forbidden_drift: toStringArray(entity.forbidden_drift),
        }))
        .filter((entity) => entity.name && entity.visual_anchors.length)
    : [];
  if (!entities.length) return null;
  return {
    ip_family: String(value.ip_family || value.family || fallbackIdentity).trim(),
    ip_subject_type: String(value.ip_subject_type || "single_character").trim(),
    locked_ip_identity: String(value.locked_ip_identity || fallbackIdentity).trim(),
    canonical_entities: entities,
    identity_anchors: toStringArray(value.identity_anchors || analysis?.identity_anchors),
    allowed_variation_axes: toStringArray(value.allowed_variation_axes).length
      ? toStringArray(value.allowed_variation_axes)
      : ["entity_selection", "pose", "expression", "age_or_stage", "canonical_outfit_or_state", "view_angle", "reference_style"],
    forbidden_variation_axes: toStringArray(value.forbidden_variation_axes).length
      ? toStringArray(value.forbidden_variation_axes)
      : ["material_replacement", "species_swap", "genre_swap", "unrelated_costume", "abstract_object_conversion"],
    variation_policy: String(value.variation_policy || "Preserve canonical identity while varying only logically allowed axes.").trim(),
  };
}

function isUsableIpPolicy(value) {
  return Boolean(value && typeof value === "object" && Array.isArray(value.canonical_entities) && value.canonical_entities.length);
}

function inferIpAnchorsFromTag(subjectTerm) {
  const text = String(subjectTerm || "").toLowerCase();
  const anchors = [];
  if (/lion|cat|feline/.test(text)) {
    anchors.push("recognizable feline silhouette", "distinctive facial proportions", "iconic mane or head framing");
  } else if (/mouse|rat/.test(text)) {
    anchors.push("small animal silhouette", "large signature ears", "iconic facial proportions");
  } else if (/princess|queen|king|hero|villain|character/.test(text)) {
    anchors.push("distinctive face", "signature costume identity", "recognizable character silhouette");
  } else {
    anchors.push("recognizable silhouette", "signature face or head markers", "canonical color and costume identity");
  }
  return anchors;
}

function inferCanonicalEntities(lockedIdentity, subjectTerm, analysis) {
  const text = `${lockedIdentity} ${subjectTerm} ${analysis?.normalized_tag || ""}`.toLowerCase();
  const entities = [];
  const push = (name, role, anchors, variations, drift) => {
    entities.push({
      name,
      role,
      visual_anchors: anchors,
      allowed_variations: variations,
      forbidden_drift: drift,
    });
  };

  const baseName = lockedIdentity;
  push(
    baseName,
    "primary",
    analysis?.identity_anchors?.length ? analysis.identity_anchors.slice(0, 4) : inferIpAnchorsFromTag(subjectTerm).slice(0, 4),
    ["pose variation", "expression variation", "age or stage variation", "view angle variation", "canonical outfit/state variation"],
    ["material swap that breaks identity", "species swap", "genre swap", "genericization"],
  );
  return entities;
}

function toStringArray(value) {
  return Array.isArray(value) ? value.map((item) => String(item).trim()).filter(Boolean) : [];
}

// Author every prompt with the selected Lumina model. Briefs are split into
// small chunks fired concurrently (so the model doesn't serialize one huge
// generation), results stream in as each chunk lands, and unfilled briefs are
// retried over a few rounds. There is NO local fallback.
const PROMPT_CHUNK = 3;
const PROMPT_GEN_CONCURRENCY = 4;

async function applyLuminaPrompts(result) {
  const model = result.prompt_model;
  const total = result.prompts.length;
  if (!total) return;

  const MAX_ROUNDS = 3;
  const isFilled = (index) => Boolean(result.prompts[index].prompt && result.prompts[index].prompt.trim());
  const updateProgress = (round) => {
    const done = result.prompts.filter((_, index) => isFilled(index)).length;
    batchSummary.textContent = `正在使用 ${model} 生成提示词…（${done}/${total}${round > 1 ? `，第 ${round} 轮` : ""}）`;
  };
  let lastError = "";

  for (let round = 1; round <= MAX_ROUNDS; round += 1) {
    if (latestResult !== result) return;
    const missing = result.prompts.map((_, index) => index).filter((index) => !isFilled(index));
    if (!missing.length) break;

    // Split the still-missing briefs into chunks and run them through a
    // bounded pool of concurrent /api/luma/generate calls.
    const chunks = [];
    for (let i = 0; i < missing.length; i += PROMPT_CHUNK) {
      chunks.push(missing.slice(i, i + PROMPT_CHUNK));
    }
    updateProgress(round);

    let cursor = 0;
    const lanes = Array.from({ length: Math.min(PROMPT_GEN_CONCURRENCY, chunks.length) }, async () => {
      while (cursor < chunks.length) {
        if (latestResult !== result) return;
        const chunk = chunks[cursor++];
        try {
          const response = await fetch("/api/luma/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model,
              messages: buildLuminaMessages(result, chunk),
              temperature: 0.75,
              max_tokens: Math.min(6000, 1200 + chunk.length * 900),
            }),
          });
          const data = await response.json().catch(() => ({}));
          if (!data.ok) throw new Error(data.error || "提示词生成失败。");
          const generated = parsePromptList(data.content);
          if (!generated || !generated.length) throw new Error("无法从模型输出中解析提示词。");

          const applied = Math.min(generated.length, chunk.length);
          for (let i = 0; i < applied; i += 1) {
            const idx = chunk[i];
            const authored = normalizeAuthoredPrompt(generated[i]);
            result.prompts[idx].prompt = ensureBackgroundClause(authored.prompt);
            if (authored.title) result.prompts[idx].title = authored.title;
            if (authored.variation_axes.length) result.prompts[idx].variation_axes = authored.variation_axes;
            result.prompts[idx].pending = false;
            delete result.prompts[idx].error;
          }
          if (latestResult === result) {
            renderResult(result);
            updateProgress(round);
          }
        } catch (error) {
          lastError = error.message || String(error);
        }
      }
    });
    await Promise.all(lanes);
  }

  if (latestResult !== result) return;

  const stillMissing = result.prompts.map((_, index) => index).filter((index) => !isFilled(index));
  if (stillMissing.length) {
    for (const idx of stillMissing) {
      result.prompts[idx].pending = false;
      result.prompts[idx].error = `${model} 未生成这一条，请重试。`;
    }
    renderResult(result);
    batchSummary.textContent = `${model} 已生成 ${total - stillMissing.length}/${total} 条提示词${lastError ? `；${lastError}` : ""}。`;
  } else {
    renderResult(result);
    batchSummary.textContent = `${model} 已完成全部 ${total} 条提示词生成。`;
  }
}

function normalizeAuthoredPrompt(entry) {
  if (entry && typeof entry === "object" && !Array.isArray(entry)) {
    const prompt = String(entry.prompt || entry.text || "").trim();
    return {
      title: String(entry.title || "").trim(),
      prompt: isLikelyPromptText(prompt) ? prompt : "",
      variation_axes: Array.isArray(entry.variation_axes) ? entry.variation_axes : [],
    };
  }
  const prompt = String(entry || "").trim();
  return {
    title: "",
    prompt: isLikelyPromptText(prompt) ? prompt : "",
    variation_axes: [],
  };
}

function buildLocalPromptFallback(result, index) {
  const item = result.prompts[index] || {};
  const axes = Array.isArray(item.variation_axes) ? item.variation_axes : [];
  const axisText = axes
    .map((axis) => `${formatAxisName(axis.axis)}: ${axis.value}`)
    .join(", ");
  const identity = result.locked_identity?.locked_identity || result.raw_tag || "asset";
  const mode = result.asset_form_mode || "WHOLE_OBJECT";
  const subject = result.semantic_analysis?.locked_identity || identity;
  if (result.is_ip_asset) {
    const policy = result.ip_policy || buildIpPolicy(result.semantic_analysis, result.raw_tag);
    const entities = policy.canonical_entities || [];
    const entity = entities[index % Math.max(entities.length, 1)] || { name: subject, visual_anchors: policy.identity_anchors || [] };
    const anchors = (entity.visual_anchors?.length ? entity.visual_anchors : policy.identity_anchors || []).slice(0, 4).join(", ");
    return `${IP_MARKER}. A single centered ${entity.name} from ${policy.locked_ip_identity || subject}, preserving canonical visual identity anchors: ${anchors}. Variation plan: ${axisText || "canonically valid pose, expression, age or view variation"}. Avoid generic animal drift, crowns or royal costumes not present in the source identity, unrelated materials, species swaps, and new franchise elements, ${BACKGROUND_CLAUSE}`;
  }
  const prefix = "";
  return `${prefix}A single centered ${subject} ${mode.toLowerCase().replace(/_/g, " ")} reference with ${axisText || "clean balanced structure"}, preserving the locked identity, clear silhouette, explicit primary forms, and consistent material cues`;
}

async function loadDeerModels() {
  imageModelGrid.innerHTML = `<div class="model-empty">正在加载生图模型…</div>`;
  imageModelStatus.textContent = "正在加载生图模型…";
  try {
    const response = await fetch("/api/deer/models");
    const data = await response.json().catch(() => ({}));
    const models = Array.isArray(data.models) ? data.models : [];
    if (!models.length) {
      throw new Error(data.error || "未返回任何生图模型。");
    }
    availableImageModels = models;
    const preferredModel =
      models.find((model) => model.id === "gemini-3.1-flash-image-preview") ||
      models.find((model) => model.id.includes("gemini") && model.id.includes("image")) ||
      models[0];
    selectedImageModel = preferredModel.id;
    imageModelStatus.textContent = data.note || `已加载 ${models.length} 个生图模型。`;
    renderModelButtons(imageModelGrid, models, selectedImageModel, imageModelGroupLabel, (id) => {
      selectedImageModel = id;
      updateSelectedModelsDisplay();
    });
    updateSelectedModelsDisplay();
  } catch (error) {
    availableImageModels = [{ id: "gemini-3.1-flash-image-preview", name: "gemini-3.1-flash-image-preview" }];
    selectedImageModel = "gemini-3.1-flash-image-preview";
    imageModelStatus.textContent = error.message || "生图模型列表不可用，已启用默认模型。";
    renderModelButtons(imageModelGrid, availableImageModels, selectedImageModel, imageModelGroupLabel, (id) => {
      selectedImageModel = id;
      updateSelectedModelsDisplay();
    });
    updateSelectedModelsDisplay();
  }
}

function compileAssetPrompts({ rawTag, requestedIntent, requestedStyle, diversityLevel, count, semanticOverride = null, authorPrompts = true }) {
  const normalizedTag = normalizeTag(rawTag);
  const route = detectRouteTag(rawTag, normalizedTag, semanticOverride);
  const semanticRoute = detectSemanticPromptRoute(rawTag, normalizedTag, semanticOverride);
  const semanticAnalysis = analyzeTagSemantics(normalizedTag, route, semanticOverride);
  const ipPolicy = route.is_ip_asset ? buildIpPolicy(semanticAnalysis, rawTag) : null;
  route.ip_policy = ipPolicy;
  const candidates = analyzeCandidateSenses(normalizedTag, route, semanticAnalysis);
  const locked = lockIdentity(normalizedTag, candidates, semanticAnalysis);
  const ontology = classifyOntology(locked, candidates[0]);
  const contract = buildIdentityContract(locked, candidates[0]);
  const assetFormMode =
    semanticRoute.prompt_route === SEMANTIC_PROMPT_ROUTES.COMPARISON_REFERENCE
      ? "COMPARISON_REFERENCE"
      : candidates[0].asset_type;
  const useIntent = resolveUseIntent(assetFormMode, route, requestedIntent, requestedStyle);
  const diversityMatrix = createBatchDiversityMatrix(assetFormMode, count, diversityLevel, rawTag, semanticAnalysis, semanticRoute);
  const prompts = [];
  const logs = [];
  let attempts = 0;

  if (!authorPrompts) {
    return {
      raw_tag: rawTag,
      requested_count: count,
      route_tag: route.route_tag,
      is_ip_asset: route.is_ip_asset,
      ip_confidence: route.ip_confidence,
      ip_policy: ipPolicy,
      semantic_route: semanticRoute,
      semantic_analysis: semanticAnalysis,
      candidate_senses: candidates,
      locked_identity: locked,
      ontology,
      identity_contract: contract,
      asset_form_mode: assetFormMode,
      use_intent: useIntent,
      diversity_level: diversityLevel,
      diversity_matrix: diversityMatrix,
      prompts: Array.from({ length: count }, () => ({
        prompt: "",
        variation_axes: [],
        validation: { status: "PASS", issues: [] },
      })),
      validation_log: logs,
    };
  }

  while (prompts.length < count && attempts < count * 10) {
    const variation = selectVariationPlan(assetFormMode, attempts, diversityMatrix, diversityLevel);
    const prompt = buildPrompt({
      route,
      locked,
      assetFormMode,
      contract,
      useIntent,
      variation,
    });
    const validation = validatePrompt({
      prompt,
      route,
      locked,
      contract,
      assetFormMode,
      existingPrompts: prompts,
      variation,
    });

    logs.push({
      promptIndex: prompts.length + 1,
      status: validation.status,
      issues: validation.issues,
      variation,
    });

    if (validation.status === "PASS") {
      prompts.push({ prompt, variation_axes: variation, validation });
    }

    attempts += 1;
  }

  return {
    raw_tag: rawTag,
    requested_count: count,
    route_tag: route.route_tag,
    is_ip_asset: route.is_ip_asset,
    ip_confidence: route.ip_confidence,
    ip_policy: ipPolicy,
    semantic_route: semanticRoute,
    semantic_analysis: semanticAnalysis,
    candidate_senses: candidates,
    locked_identity: locked,
    ontology,
    identity_contract: contract,
    asset_form_mode: assetFormMode,
    use_intent: useIntent,
    diversity_level: diversityLevel,
    diversity_matrix: diversityMatrix,
    prompts,
    validation_log: logs,
  };
}

function normalizeTag(rawTag) {
  const aliased = chineseTagAliases.reduce(
    (text, [source, target]) => text.replaceAll(source, ` ${target} `),
    rawTag,
  );

  return aliased
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function detectRouteTag(rawTag, normalizedTag, semanticOverride = null) {
  if (semanticOverride?.ip_gate === "LLM_REJECTED") {
    const confidence = Number.isFinite(Number(semanticOverride.ip_confidence))
      ? clamp(Number(semanticOverride.ip_confidence), 0, 0.98)
      : 0.28;
    return {
      route_tag: "GENERIC_ASSET",
      is_ip_asset: false,
      ip_confidence: confidence,
      route_reason:
        semanticOverride.ip_reason ||
        semanticOverride.reason ||
        "Language model explicitly rejected the IP route; local IP fallback is disabled.",
    };
  }

  const overrideIsIp =
    semanticOverride && semanticOverride.ip_gate === "LLM_CONFIRMED" && typeof semanticOverride.is_ip_asset === "boolean"
      ? semanticOverride.is_ip_asset
      : null;
  if (overrideIsIp !== null) {
    const confidence = Number.isFinite(Number(semanticOverride.ip_confidence))
      ? clamp(Number(semanticOverride.ip_confidence), 0, 0.98)
      : overrideIsIp
        ? 0.72
        : 0.28;
    return {
      route_tag: overrideIsIp ? "IP_ASSET" : "GENERIC_ASSET",
      is_ip_asset: overrideIsIp,
      ip_confidence: confidence,
      route_reason:
        semanticOverride.ip_reason ||
        semanticOverride.reason ||
        "Language model decided the IP route during semantic analysis.",
    };
  }

  const hasLegalMark = /[©®™]|\bTM\b/i.test(rawTag);
  const words = rawTag.trim().split(/\s+/).filter(Boolean);
  const properCaseWords = words.filter((word) => /^[A-Z][A-Za-z0-9'+-]*$/.test(word)).length;
  const hasSeriesToken = /\b(mk|model|version|series|type)\s*[-]?\s*[a-z0-9]+\b/i.test(rawTag);
  const hasNamedEntityShape =
    words.length >= 2 && properCaseWords >= Math.max(2, Math.ceil(words.length * 0.7));
  const hasFranchiseShape = /\b[a-z]+[0-9]{2,}\b/i.test(rawTag) || /[A-Z]{2,}[-_][A-Z0-9]{2,}/.test(rawTag);

  let confidence = 0.08;
  if (hasLegalMark) confidence += 0.58;
  if (hasNamedEntityShape) confidence += 0.48;
  if (hasFranchiseShape) confidence += 0.28;
  if (hasSeriesToken) confidence += 0.12;
  if (normalizedTag.length <= 3) confidence -= 0.12;
  confidence = clamp(confidence, 0, 0.98);

  const isIpAsset = confidence >= 0.55;

  return {
    route_tag: isIpAsset ? "IP_ASSET" : "GENERIC_ASSET",
    is_ip_asset: isIpAsset,
    ip_confidence: confidence,
    route_reason:
      isIpAsset
        ? "The tag has named-entity or fixed-identity signals. It keeps the same compiler path and receives the IP marker."
        : "The tag does not meet strong named-entity criteria. It uses the generic compiler path without the IP marker.",
  };
}

function detectSemanticPromptRoute(rawTag, normalizedTag, semanticOverride = null) {
  const text = `${rawTag} ${normalizedTag}`.toLowerCase();
  const overrideRoute = semanticOverride && semanticOverride.prompt_route;
  if (overrideRoute && Object.values(SEMANTIC_PROMPT_ROUTES).includes(overrideRoute)) {
    return {
      prompt_route: overrideRoute,
      is_asset_subject: overrideRoute === SEMANTIC_PROMPT_ROUTES.SINGLE_ASSET,
      reason: "Language-model semantic route override.",
    };
  }

  const matchedHint = comparisonRouteHints.find((hint) => text.includes(hint));
  if (matchedHint) {
    return {
      prompt_route: SEMANTIC_PROMPT_ROUTES.COMPARISON_REFERENCE,
      is_asset_subject: false,
      reason: `Matched comparison/reference intent: ${matchedHint}.`,
    };
  }

  return {
    prompt_route: SEMANTIC_PROMPT_ROUTES.SINGLE_ASSET,
    is_asset_subject: true,
    reason: "Default single-asset route.",
  };
}

function analyzeTagSemantics(normalizedTag, route, semanticOverride = null) {
  const tokens = normalizedTag.split(" ").filter(Boolean);
  const matches = modeProfiles.flatMap((profile) =>
    profile.score
      .map((term) => {
        const index = termIndexInTag(normalizedTag, term);
        if (index < 0) return null;
        const isExactTag = normalizedTag === term;
        const tokenIndex = tokens.findIndex((token) => token === term);
        return {
          term,
          mode: profile.mode,
          assetFamily: profile.assetFamily,
          index,
          tokenIndex,
          isExactTag,
          priority: semanticModePriority[profile.mode] || 0,
        };
      })
      .filter(Boolean),
  );

  if (semanticOverride && SEMANTIC_MODE_ENUM.includes(semanticOverride.selected_mode)) {
    const overrideSubject = semanticOverride.subject_term || normalizedTag;
    const localModifiers = matches
      .filter((match) => match.term !== overrideSubject)
      .map((match) => ({
        term: match.term,
        mode: match.mode,
        role: semanticModifierRole(match.mode),
      }));
    const overrideModifiers = semanticOverride.modifiers || [];
    return {
      subject_term: overrideSubject,
      selected_mode: route.is_ip_asset ? "CHARACTER_ENTITY" : semanticOverride.selected_mode,
      locked_identity_hint: semanticOverride.locked_identity,
      modifiers: mergeSemanticModifiers(overrideModifiers, localModifiers),
      matched_terms: matches.map((match) => ({
        term: match.term,
        mode: match.mode,
        index: match.index,
      })),
      functional_parts: semanticOverride.functional_parts || [],
      shape_language: semanticOverride.shape_language || [],
      material_hints: semanticOverride.material_hints || [],
      negative_boundaries: semanticOverride.negative_boundaries || [],
      source: semanticOverride.source || "language_model",
      confidence: semanticOverride.confidence,
      reason: semanticOverride.reason || `Language model selected "${overrideSubject}" as the semantic subject.`,
    };
  }

  const nonThemeMatches = matches.filter((match) => match.mode !== "THEMATIC_ASSET_SET");
  const pureTheme =
    matches.some((match) => match.mode === "THEMATIC_ASSET_SET") &&
    !nonThemeMatches.length;
  const subjectPool = pureTheme ? matches : nonThemeMatches;
  const subject =
    subjectPool
      .slice()
      .sort((a, b) => {
        if (a.isExactTag !== b.isExactTag) return a.isExactTag ? -1 : 1;
        if (a.index !== b.index) return b.index - a.index;
        return b.priority - a.priority;
      })[0] || null;
  const modifiers = matches
    .filter((match) => !subject || match.term !== subject.term || match.mode !== subject.mode)
    .map((match) => ({
      term: match.term,
      mode: match.mode,
      role: semanticModifierRole(match.mode),
    }));
  const selectedMode = route.is_ip_asset
    ? "CHARACTER_ENTITY"
    : subject
      ? subject.mode
      : "WHOLE_OBJECT";
  const subjectTerm = subject ? subject.term : normalizedTag;
  const localHint = localSemanticHints[subjectTerm] || null;

  return {
    subject_term: subjectTerm,
    selected_mode: selectedMode,
    locked_identity_hint: localHint && localHint.locked_identity,
    modifiers,
    matched_terms: matches.map((match) => ({
      term: match.term,
      mode: match.mode,
      index: match.index,
    })),
    reason: subject
      ? localHint?.reason || `Selected "${subject.term}" as the 3D asset semantic subject; earlier matched terms are treated as modifiers unless they define a pure theme.`
      : "No strong semantic subject matched; using standalone whole object fallback.",
    functional_parts: localHint?.functional_parts || [],
    shape_language: localHint?.shape_language || [],
    material_hints: localHint?.material_hints || [],
    negative_boundaries: localHint?.negative_boundaries || [],
    source: localHint ? "local_semantic_hint" : "local_lexicon",
    confidence: localHint ? 0.82 : undefined,
  };
}

function mergeSemanticModifiers(primary, secondary) {
  const seen = new Set();
  return [...primary, ...secondary].filter((modifier) => {
    const key = `${modifier.term}:${modifier.mode}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function analyzeCandidateSenses(normalizedTag, route, semanticAnalysis) {
  const tokens = normalizedTag.split(" ").filter(Boolean);
  const candidates = modeProfiles.map((profile) => {
    const matched = profile.score.filter((term) => termIndexInTag(normalizedTag, term) >= 0);
    const subjectMatch = semanticAnalysis.selected_mode === profile.mode;
    const exactSubjectTerm = matched.includes(semanticAnalysis.subject_term);
    const hasMatch = matched.length > 0;
    const compoundBonus = hasMatch && tokens.length > 1 ? 0.08 : 0;
    const priorityBonus = hasMatch || subjectMatch ? (semanticModePriority[profile.mode] || 0) / 1000 : 0;
    const score = clamp(
      (hasMatch || subjectMatch ? 0.12 : 0.04) +
        matched.length * 0.16 +
        compoundBonus +
        (subjectMatch ? 0.44 : 0) +
        (exactSubjectTerm ? 0.14 : 0) +
        priorityBonus,
      0.04,
      0.96,
    );
    return {
      semantic_sense: `${toTitleCase(normalizedTag)} as ${profile.assetFamily}`,
      possible_ontology_path: profile.ontology.concat([toTitleCase(normalizedTag)]),
      asset_type: profile.mode,
      asset_family: profile.assetFamily,
      semantic_subject: semanticAnalysis.subject_term,
      semantic_analysis: semanticAnalysis,
      asset_3d_relevance: matched.length ? "strong lexical asset match" : "fallback candidate",
      confidence: score,
      reason: matched.length
        ? `${subjectMatch ? "Selected semantic subject route. " : ""}Matched structural terms: ${matched.join(", ")}. ${semanticAnalysis.reason}`
        : "No direct structural term matched; retained as a fallback sense.",
    };
  });

  if (route.is_ip_asset) {
    candidates.push({
      semantic_sense: `${toTitleCase(normalizedTag)} as fixed-identity named asset`,
      possible_ontology_path: ["Entity", "Fixed Identity Asset", toTitleCase(normalizedTag)],
      asset_type: "CHARACTER_ENTITY",
      asset_family: "Fixed identity asset",
      semantic_subject: semanticAnalysis.subject_term,
      semantic_analysis: semanticAnalysis,
      asset_3d_relevance: "high for reference-image-style 3D reconstruction",
      confidence: clamp(route.ip_confidence + 0.25, 0, 0.98),
      reason: "Route tag indicates a fixed visual identity; prompt logic remains identity-contract based.",
    });
  }

  candidates.push({
    semantic_sense: `${toTitleCase(normalizedTag)} as standalone whole object`,
    possible_ontology_path: ["Object", "Standalone Asset", toTitleCase(normalizedTag)],
    asset_type: "WHOLE_OBJECT",
    asset_family: "Standalone whole object",
    semantic_subject: semanticAnalysis.subject_term,
    semantic_analysis: semanticAnalysis,
    asset_3d_relevance: "safe default for unknown asset tags",
    confidence: tokens.length === 1 ? 0.34 : 0.28,
    reason: "Generic fallback used when the tag has insufficient structural evidence.",
  });

  return candidates.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
}

function lockIdentity(normalizedTag, candidates, semanticAnalysis = null) {
  const top = candidates[0];
  const second = candidates[1];
  const confidenceGap = second ? top.confidence - second.confidence : top.confidence;
  const ambiguityState =
    top.confidence >= 0.62
      ? "LOCKED"
      : confidenceGap >= 0.14
        ? "AMBIGUOUS_RESOLVED"
        : "AMBIGUOUS_RESOLVED";

  return {
    locked_identity:
      semanticAnalysis && semanticAnalysis.locked_identity_hint
        ? toTitleCase(semanticAnalysis.locked_identity_hint)
        : top.asset_type === "THEMATIC_ASSET_SET"
        ? `${toTitleCase(normalizedTag)} Asset Collection`
        : toTitleCase(normalizedTag),
    confidence: top.confidence,
    ambiguity_state: ambiguityState,
    selected_reason: `${top.semantic_sense} selected as the single core identity. ${semanticAnalysis?.reason || top.reason}`,
    rejected_senses: candidates.slice(1).map((candidate) => candidate.semantic_sense),
  };
}

function classifyOntology(locked, candidate) {
  const path = candidate.possible_ontology_path;
  return {
    ontology_path: path,
    parent_classes: path.slice(0, -1),
    sibling_classes: inferSiblingClasses(candidate.asset_type),
    asset_family: candidate.asset_family,
    inherited_constraints: [
      "Ontology answers what the asset is, not how it should be styled.",
      "Style, pose, and use intent are resolved after identity locking.",
    ],
  };
}

function buildIdentityContract(locked, candidate) {
  const mode = candidate.asset_type;
  const profile = contractLibrary[mode] || contractLibrary.WHOLE_OBJECT;
  const identity = locked.locked_identity.toLowerCase();
  const requiredParts = profile.required.map((item) => item.replace("identity", identity));
  const semantic = candidate.semantic_analysis || {};
  const functionalParts = semantic.functional_parts || [];
  const shapeLanguage = semantic.shape_language || [];
  const materialHints = semantic.material_hints || [];
  const negativeBoundaries = semantic.negative_boundaries || [];

  return {
    semantic_subject: semantic.subject_term || candidate.semantic_subject || identity,
    semantic_modifiers: semantic.modifiers || [],
    semantic_boundary_rules: [...semanticBoundaryRules(mode, semantic), ...negativeBoundaries],
    required_recognizable_parts: [...functionalParts, ...requiredParts].slice(0, 8),
    invariant_geometry: profile.invariant,
    allowed_geometry_bounds: [...shapeLanguage, ...profile.bounds].slice(0, 8),
    required_surface_traits: profile.surface,
    allowed_surface_variation: profile.allowedSurface,
    material_constraints: [...materialHints, ...inferMaterials(mode)].slice(0, 8),
    part_segmentation_rules: inferSegmentationRules(mode),
    scale_and_volume_rules: inferScaleRules(mode),
    pose_constraints: inferPoseConstraints(mode),
    forbidden_drift_boundaries: profile.forbidden,
    forbidden_lexical_terms: profile.forbiddenTerms,
    identity_preservation_notes: [
      "All variation axes must preserve the locked identity.",
      "When the tag is compound, the semantic subject controls the asset type; modifiers may affect material, source, or style only.",
      "Surface traits may vary only when they stay within the identity contract.",
      "Geometry variation is rejected when it crosses asset-family boundaries.",
    ],
  };
}

function resolveUseIntent(mode, route, requestedIntent, requestedStyle) {
  const defaultIntentByMode = {
    COMPARISON_REFERENCE: "comparison reference layout",
    THEMATIC_ASSET_SET: "thematic asset collection",
    ANATOMICAL_COMPONENT: "anatomical reference",
    SURFACE_OR_FIBER_MODULE: "modular asset component",
    MECHANICAL_COMPONENT: "industrial component",
    WEAPON_OR_TOOL: "neutral 3D asset",
    WHOLE_CREATURE: "neutral 3D asset",
    CHARACTER_ENTITY: "character reference asset",
    ARCHITECTURAL_ELEMENT: "architectural kit piece",
    MATERIAL_SAMPLE: "neutral 3D asset",
    DECORATIVE_OBJECT: "product-like object",
    WHOLE_OBJECT: "neutral 3D asset",
  };

  const intent =
    requestedIntent && requestedIntent !== "auto"
      ? requestedIntent
      : route.is_ip_asset
        ? "character reference asset"
        : defaultIntentByMode[mode] || "neutral 3D asset";

  const style =
    requestedStyle && requestedStyle !== "auto" ? requestedStyle : defaultStyleForMode(mode, intent);
  const ratios = realismRatios(mode, style);

  return {
    inferred_use_intent: intent,
    style_profile: style,
    pose_policy: posePolicyForMode(mode),
    detail_density: detailDensityForMode(mode, intent),
    realism_ratio: ratios.realism,
    stylization_ratio: ratios.stylization,
  };
}

function createBatchDiversityMatrix(mode, count, diversityLevel, rawTag = "", semanticAnalysis = null) {
  if (mode === "COMPARISON_REFERENCE") {
    return createComparisonDiversityMatrix(rawTag, count);
  }
  if (mode === "THEMATIC_ASSET_SET") {
    return createThematicDiversityMatrix(rawTag, count, diversityLevel);
  }
  if (semanticAnalysis?.is_ip_asset === true || semanticAnalysis?.ip_gate === "LLM_CONFIRMED") {
    return createIpDiversityMatrix(rawTag, count, diversityLevel, semanticAnalysis);
  }

  return createSemanticCollectionMatrix(rawTag, mode, count, diversityLevel, semanticAnalysis);
}

function createComparisonDiversityMatrix(rawTag, count) {
  const rows = count * 3;
  const subject = normalizeTag(rawTag) || "comparison reference";
  return Array.from({ length: rows }, (_, rowIndex) => ({
    comparison_asset_identity:
      comparisonBlueprintLibrary.identities[rowIndex % comparisonBlueprintLibrary.identities.length],
    comparison_layout_axis:
      comparisonBlueprintLibrary.layout_axis[rowIndex % comparisonBlueprintLibrary.layout_axis.length],
    comparison_marker_axis:
      comparisonBlueprintLibrary.marker_axis[(rowIndex * 2) % comparisonBlueprintLibrary.marker_axis.length],
    comparison_density_axis:
      comparisonBlueprintLibrary.density_axis[(rowIndex * 3) % comparisonBlueprintLibrary.density_axis.length],
    presentation_orientation_axis:
      comparisonBlueprintLibrary.orientation_axis[(rowIndex * 2) % comparisonBlueprintLibrary.orientation_axis.length],
    style_intensity_axis:
      comparisonBlueprintLibrary.style_axis[(rowIndex * 5) % comparisonBlueprintLibrary.style_axis.length],
    comparison_subject: subject,
  }));
}

function createSemanticCollectionMatrix(rawTag, mode, count, diversityLevel, semanticAnalysis = null) {
  const baseTag = normalizeTag(rawTag);
  const collection = getSemanticCollectionBlueprint(baseTag, mode);
  const library = getDiversityLibrary(mode);
  const axes = axesForDiversityLevel(diversityLevel, mode);
  const rows = count * 4;

  return Array.from({ length: rows }, (_, rowIndex) => {
    const plan = {};
    const identityIndex = rowIndex % collection.identities.length;
    const cycle = Math.floor(rowIndex / collection.identities.length);
    plan.collection_asset_identity = collection.identities[identityIndex];
    plan.derived_asset_family = collection.families[identityIndex % collection.families.length];

    const structuralAxes = ["macro_silhouette_axis", "proportion_axis", "construction_axis"];
    const structuralSets = structuralAxes.map((axis) => library[axis] || diversityAxisLibrary.WHOLE_OBJECT[axis] || []);
    const structuralTotal = structuralSets.reduce((total, values) => total * Math.max(values.length, 1), 1);
    let structuralIndex = structuralTotal ? (rowIndex * 37 + cycle * 11 + identityIndex * 5) % structuralTotal : rowIndex;

    structuralAxes.forEach((axis, axisIndex) => {
      const values = structuralSets[axisIndex];
      if (!values.length) return;
      plan[axis] = values[structuralIndex % values.length];
      structuralIndex = Math.floor(structuralIndex / values.length);
    });

    axes.forEach((axis, axisIndex) => {
      if (structuralAxes.includes(axis)) return;
      const values = library[axis] || diversityAxisLibrary.WHOLE_OBJECT[axis] || [];
      if (!values.length) return;
      const stride = axisIndex * 2 + 1;
      const stagger = Math.floor(rowIndex / (axisIndex + 1));
      plan[axis] = values[(rowIndex * stride + stagger + axisIndex * 2) % values.length];
    });
    applySemanticAxisHints(plan, semanticAnalysis, rowIndex);
    return plan;
  });
}

function applySemanticAxisHints(plan, semanticAnalysis, rowIndex) {
  if (!semanticAnalysis || (!semanticAnalysis.shape_language?.length && !semanticAnalysis.functional_parts?.length && !semanticAnalysis.material_hints?.length)) return;
  const pick = (values) => (values && values.length ? values[rowIndex % values.length] : "");
  const shape = pick(semanticAnalysis.shape_language);
  const parts = pick(semanticAnalysis.functional_parts);
  const material = pick(semanticAnalysis.material_hints);
  if (shape) {
    plan.macro_silhouette_axis = shape;
    if (!plan.proportion_axis || /placeholder|generic/i.test(plan.proportion_axis)) {
      plan.proportion_axis = `${shape} with identity-safe proportions`;
    }
  }
  if (parts) {
    plan.part_layout_axis = `${parts} kept visible as a recognizable functional or identity anchor`;
  }
  if (material) {
    plan.material_axis = material;
  }
}

function getSemanticCollectionBlueprint(baseTag, mode) {
  const template = collectionFamilyTemplates[mode] || collectionFamilyTemplates.WHOLE_OBJECT;
  const readableTag = baseTag || "asset";
  return {
    identities: template.identities.map((identity) => identity.replace(/\{tag\}/g, readableTag)),
    families: template.families,
  };
}

function createThematicDiversityMatrix(rawTag, count, diversityLevel) {
  const theme = getThemeBlueprint(rawTag);
  const rows = count * 4;

  return Array.from({ length: rows }, (_, rowIndex) => {
    const identityIndex = rowIndex % theme.identities.length;
    const cycle = Math.floor(rowIndex / theme.identities.length);
    const family = theme.assetFamilies[identityIndex % theme.assetFamilies.length];
    return {
      theme_asset_identity: theme.identities[identityIndex],
      derived_asset_family: family,
      macro_silhouette_axis: theme.silhouette[(rowIndex * 2 + identityIndex + cycle) % theme.silhouette.length],
      proportion_axis: theme.proportion[(rowIndex * 3 + identityIndex + cycle * 2) % theme.proportion.length],
      part_layout_axis: theme.layout[(rowIndex * 5 + identityIndex + cycle * 3) % theme.layout.length],
      construction_axis: theme.construction[(rowIndex * 7 + identityIndex + cycle * 4) % theme.construction.length],
      surface_identity_axis: theme.surface[(rowIndex * 3 + identityIndex * 2 + cycle) % theme.surface.length],
      material_axis: theme.material[(rowIndex * 5 + identityIndex + cycle * 2) % theme.material.length],
      presentation_orientation_axis: theme.orientation[(rowIndex * 7 + identityIndex + cycle * 3) % theme.orientation.length],
      style_intensity_axis: theme.style[(rowIndex * 2 + identityIndex + cycle * 4) % theme.style.length],
    };
  });
}

function getThemeBlueprint(rawTag) {
  const normalized = normalizeTag(rawTag);
  if (normalized.includes("animation") || normalized.includes("animated") || normalized.includes("cartoon") || normalized.includes("toon")) {
    return thematicBlueprintLibrary.animation;
  }
  return thematicBlueprintLibrary.default;
}

function selectVariationPlan(mode, attemptIndex, diversityMatrix, diversityLevel) {
  const matrixRow = diversityMatrix[attemptIndex % diversityMatrix.length] || {};
  if (mode === "COMPARISON_REFERENCE") {
    return [
      { axis: "comparison_asset_identity", value: matrixRow.comparison_asset_identity, risk: "LOW" },
      { axis: "comparison_layout_axis", value: matrixRow.comparison_layout_axis, risk: "LOW" },
      { axis: "comparison_marker_axis", value: matrixRow.comparison_marker_axis, risk: "LOW" },
      { axis: "comparison_density_axis", value: matrixRow.comparison_density_axis, risk: "LOW" },
      { axis: "presentation_orientation_axis", value: matrixRow.presentation_orientation_axis, risk: "LOW" },
      { axis: "style_intensity_axis", value: matrixRow.style_intensity_axis, risk: "LOW" },
    ].filter((item) => item.value);
  }
  const axes = axesForDiversityLevel(diversityLevel, mode);
  const identityAxes =
    mode === "THEMATIC_ASSET_SET"
      ? [
          { axis: "theme_asset_identity", value: matrixRow.theme_asset_identity, risk: "MEDIUM" },
          { axis: "derived_asset_family", value: matrixRow.derived_asset_family, risk: "MEDIUM" },
        ].filter((item) => item.value)
      : [
          { axis: "collection_asset_identity", value: matrixRow.collection_asset_identity, risk: "MEDIUM" },
          { axis: "derived_asset_family", value: matrixRow.derived_asset_family, risk: "MEDIUM" },
        ].filter((item) => item.value);

  const effectiveAxes = axes.slice();
  ["part_layout_axis", "material_axis"].forEach((axis) => {
    if (matrixRow[axis] && !effectiveAxes.includes(axis)) effectiveAxes.push(axis);
  });

  return identityAxes.concat(effectiveAxes
    .filter((axis) => matrixRow[axis])
    .map((axis) => ({
      axis,
      value: matrixRow[axis],
      risk: riskForAxis(axis),
    })));
}

function getDiversityLibrary(mode) {
  if (!diversityAxisLibrary[mode] && variationLibrary[mode]) {
    const source = variationLibrary[mode];
    return {
      ...diversityAxisLibrary.WHOLE_OBJECT,
      macro_silhouette_axis: source.geometry_axis || diversityAxisLibrary.WHOLE_OBJECT.macro_silhouette_axis,
      proportion_axis: expandAxisValues(source.geometry_axis, "with identity-safe proportion balance"),
      part_layout_axis: expandAxisValues(source.construction_axis, "arranged as readable part layout"),
      construction_axis: source.construction_axis || diversityAxisLibrary.WHOLE_OBJECT.construction_axis,
      surface_identity_axis: source.surface_axis || diversityAxisLibrary.WHOLE_OBJECT.surface_identity_axis,
      material_axis: source.material_axis || diversityAxisLibrary.WHOLE_OBJECT.material_axis,
      presentation_orientation_axis:
        mode === "CHARACTER_ENTITY" || mode === "WHOLE_CREATURE"
          ? [
              "front-centered reference view with full silhouette visible",
              "three-quarter reference view showing body depth",
              "side-biased reference view emphasizing profile",
              "slight rotation with all major identity parts visible",
              "straight-on neutral display view with no scenery",
            ]
          : diversityAxisLibrary.WHOLE_OBJECT.presentation_orientation_axis,
      style_intensity_axis: diversityAxisLibrary.WHOLE_OBJECT.style_intensity_axis,
    };
  }

  return {
    ...diversityAxisLibrary.WHOLE_OBJECT,
    ...(diversityAxisLibrary[mode] || {}),
  };
}

function expandAxisValues(values, suffix) {
  if (!values || !values.length) return diversityAxisLibrary.WHOLE_OBJECT.proportion_axis;
  return values.map((value) => `${value} ${suffix}`);
}

function axesForDiversityLevel(level, mode) {
  if (mode === "COMPARISON_REFERENCE") {
    return [
      "comparison_layout_axis",
      "comparison_marker_axis",
      "comparison_density_axis",
      "presentation_orientation_axis",
      "style_intensity_axis",
    ];
  }
  const baseAxes = [
    "macro_silhouette_axis",
    "proportion_axis",
    "part_layout_axis",
    "construction_axis",
    "surface_identity_axis",
    "material_axis",
    "presentation_orientation_axis",
  ];

  if (level === "balanced") {
    return [
      "macro_silhouette_axis",
      "proportion_axis",
      "construction_axis",
      "surface_identity_axis",
      "presentation_orientation_axis",
    ];
  }

  if (level === "maximum") {
    return [...baseAxes, "style_intensity_axis"];
  }

  return mode === "WHOLE_CREATURE" || mode === "CHARACTER_ENTITY" || mode === "THEMATIC_ASSET_SET"
    ? [...baseAxes, "style_intensity_axis"]
    : baseAxes;
}

function riskForAxis(axis) {
  if (axis === "style_intensity_axis" || axis === "presentation_orientation_axis") return "LOW";
  if (axis === "surface_identity_axis" || axis === "material_axis") return "LOW";
  if (axis === "macro_silhouette_axis" || axis === "construction_axis") return "MEDIUM";
  return "MEDIUM";
}

function buildPrompt({ route, locked, assetFormMode, contract, useIntent, variation }) {
  const identity = locked.locked_identity.toLowerCase();
  const selected = Object.fromEntries(variation.map((item) => [item.axis, item.value]));
  if (assetFormMode === "COMPARISON_REFERENCE") {
    return buildComparisonPrompt({ locked, useIntent, selected });
  }
  if (assetFormMode === "THEMATIC_ASSET_SET") {
    return buildThematicPrompt({ route, locked, contract, useIntent, selected });
  }

  if (route.is_ip_asset) {
    return buildIpPrompt({ route, locked, contract, useIntent, selected });
  }

  if (selected.collection_asset_identity) {
    return buildCollectionPrompt({ route, locked, contract, useIntent, selected });
  }

  const silhouette = selected.macro_silhouette_axis || "clear readable standalone silhouette";
  const proportion = selected.proportion_axis || contract.allowed_geometry_bounds[0];
  const layout = selected.part_layout_axis || contract.part_segmentation_rules[0];
  const construction = selected.construction_axis || contract.part_segmentation_rules[0];
  const surface = selected.surface_identity_axis || contract.required_surface_traits[0];
  const material = selected.material_axis || contract.material_constraints[0];
  const orientation = selected.presentation_orientation_axis || "front-centered object view";
  const styleIntensity = selected.style_intensity_axis || useIntent.style_profile;
  const marker = route.is_ip_asset ? `${IP_MARKER}. ` : "";
  const negativeClause = buildNegativeClause(assetFormMode, contract);
  const semanticClause = buildSemanticClause(contract);

  return `${marker}A standalone 3D asset of ${articleFor(identity)} ${identity}. ${semanticClause} Identity anchors: ${contract.required_recognizable_parts[0]}, ${contract.required_recognizable_parts[1] || "clear identity-safe structure"}, and ${contract.required_recognizable_parts[2] || "readable outer silhouette"}. Shape plan: ${silhouette}. Proportion plan: ${proportion}. Part layout: ${layout}. Construction: ${construction}. Surface and material: ${surface}, using ${material}. Presentation: ${orientation}, ${styleIntensity}. Use intent: ${useIntent.inferred_use_intent}. ${negativeClause}, ${BACKGROUND_CLAUSE}.`;
}

function createIpDiversityMatrix(rawTag, count, diversityLevel, semanticAnalysis = null) {
  const policy = buildIpPolicy(semanticAnalysis, rawTag);
  const entities = Array.isArray(policy.canonical_entities) && policy.canonical_entities.length
    ? policy.canonical_entities
    : [{ name: policy.locked_ip_identity, visual_anchors: policy.identity_anchors, allowed_variations: ["pose", "expression", "age_or_stage", "view_angle", "reference_style"], forbidden_drift: policy.forbidden_variation_axes }];
  const variationAxes = axesForDiversityLevel(densityLevelSafe(diversityLevel), "CHARACTER_ENTITY");
  const rows = count * Math.max(entities.length, 4);
  return Array.from({ length: rows }, (_, rowIndex) => {
    const entity = entities[rowIndex % entities.length];
    const cycle = Math.floor(rowIndex / entities.length);
    const allowed = Array.isArray(entity.allowed_variations) ? entity.allowed_variations : [];
    const plan = {
      ip_entity_name: entity.name,
      ip_pose_axis: pickFromCycle(["standing pose", "alert pose", "roaring pose", "crouching pose", "walking pose"], rowIndex),
      ip_expression_axis: pickFromCycle(["calm expression", "focused expression", "regal expression", "intense expression", "soft expression"], rowIndex + cycle),
      ip_stage_axis: pickFromCycle(["cub stage", "young adult stage", "adult stage", "elder stage"], rowIndex + cycle * 2),
      ip_outfit_axis: pickFromCycle(["canonical state", "screen-accurate state", "battle-ready state", "ceremonial state"], rowIndex + cycle * 3),
      ip_view_axis: pickFromCycle(["front-facing", "three-quarter view", "side view", "slight low-angle view"], rowIndex + cycle),
      ip_style_axis: pickFromCycle(["screen-accurate reference style", "clean character reference style", "slightly stylized animation reference", "production reference sheet style"], rowIndex + cycle * 2),
      ip_allowed_variation_hint: allowed.length ? allowed[rowIndex % allowed.length] : "canonical variation",
    };
    const fallback = createSemanticCollectionMatrix(rawTag, "CHARACTER_ENTITY", 1, diversityLevel, semanticAnalysis)[0] || {};
    return {
      ...fallback,
      ...plan,
      macro_silhouette_axis: entity.visual_anchors?.[0] || fallback.macro_silhouette_axis,
      proportion_axis: entity.visual_anchors?.[1] || fallback.proportion_axis,
      part_layout_axis: `${entity.visual_anchors?.[2] || fallback.part_layout_axis || "recognizable identity parts"} kept visible`,
      construction_axis: `${entity.allowed_variations?.[0] || "identity-preserving construction"}`,
      surface_identity_axis: entity.visual_anchors?.[0] || fallback.surface_identity_axis,
      material_axis: "identity-preserving canonical surface treatment",
    };
  });
}

function densityLevelSafe(level) {
  return level === "balanced" || level === "maximum" ? level : "expanded";
}

function pickFromCycle(values, index) {
  return values[index % values.length];
}

function buildComparisonPrompt({ locked, useIntent, selected }) {
  const identity = locked.locked_identity.toLowerCase();
  const layout = selected.comparison_layout_axis || "clean comparison board layout";
  const marker = selected.comparison_marker_axis || "clear measurement markers";
  const density = selected.comparison_density_axis || "balanced spacing between compared subjects";
  const orientation = selected.presentation_orientation_axis || "straight-on reference board view";
  const style = selected.style_intensity_axis || useIntent.style_profile;
  const identityLabel = selected.comparison_asset_identity || "comparison reference board";
  return `A clean comparison reference layout for ${identity}: ${identityLabel}. Layout: ${layout}. Measurement system: ${marker}. Density: ${density}. Presentation: ${orientation}, ${style}. Keep it as a reference-board or chart-style comparison image rather than a single standalone object. Use intent: ${useIntent.inferred_use_intent}. No scenery, no decorative environment, no dramatic perspective, no unrelated props, ${BACKGROUND_CLAUSE}.`;
}

function buildCollectionPrompt({ route, locked, contract, useIntent, selected }) {
  const collectionName = locked.locked_identity.toLowerCase();
  const assetIdentity = selected.collection_asset_identity;
  const family = selected.derived_asset_family || "WHOLE_OBJECT";
  const marker = route.is_ip_asset ? `${IP_MARKER}. ` : "";
  const negativeClause = buildNegativeClause(family, contract);
  const semanticClause = buildSemanticClause(contract);
  const silhouette = selected.macro_silhouette_axis || "tag-specific readable standalone silhouette";
  const proportion = selected.proportion_axis || contract.allowed_geometry_bounds[0];
  const layout = selected.part_layout_axis || contract.part_segmentation_rules[0];
  const construction = selected.construction_axis || contract.part_segmentation_rules[0];
  const surface = selected.surface_identity_axis || contract.required_surface_traits[0];
  const material = selected.material_axis || contract.material_constraints[0];
  const orientation = selected.presentation_orientation_axis || "front-centered object view";
  const styleIntensity = selected.style_intensity_axis || useIntent.style_profile;

  return `${marker}A standalone 3D asset from the ${collectionName} asset collection: ${assetIdentity}. Derived asset family: ${family}. ${semanticClause} Identity anchors: ${contract.required_recognizable_parts[0]}, ${contract.required_recognizable_parts[1] || "clear identity-safe structure"}, and ${contract.required_recognizable_parts[2] || "readable outer silhouette"}. Shape plan: ${silhouette}. Proportion plan: ${proportion}. Part layout: ${layout}. Construction: ${construction}. Surface and material: ${surface}, using ${material}. Presentation: ${orientation}, ${styleIntensity}. Use intent: ${useIntent.inferred_use_intent}. ${negativeClause}, ${BACKGROUND_CLAUSE}.`;
}

function buildThematicPrompt({ route, locked, contract, useIntent, selected }) {
  const theme = locked.locked_identity.replace(/\s+Asset Collection$/i, "").toLowerCase();
  const assetIdentity = selected.theme_asset_identity || `${theme} themed 3D asset`;
  const family = selected.derived_asset_family || "WHOLE_OBJECT";
  const marker = route.is_ip_asset ? `${IP_MARKER}. ` : "";
  const negativeClause = buildNegativeClause("THEMATIC_ASSET_SET", contract);
  const semanticClause = buildSemanticClause(contract);
  const silhouette = selected.macro_silhouette_axis || "concrete asset-family silhouette";
  const proportion = selected.proportion_axis || contract.allowed_geometry_bounds[0];
  const layout = selected.part_layout_axis || contract.part_segmentation_rules[0];
  const construction = selected.construction_axis || contract.part_segmentation_rules[0];
  const surface = selected.surface_identity_axis || contract.required_surface_traits[0];
  const material = selected.material_axis || contract.material_constraints[0];
  const orientation = selected.presentation_orientation_axis || "front-centered object view";
  const styleIntensity = selected.style_intensity_axis || useIntent.style_profile;

  return `${marker}A standalone 3D asset from the ${theme} theme: ${assetIdentity}. Derived asset family: ${family}. ${semanticClause} Identity anchors: a concrete single asset identity, theme-consistent animation design language, and a readable 3D silhouette. Shape plan: ${silhouette}. Proportion plan: ${proportion}. Part layout: ${layout}. Construction: ${construction}. Surface and material: ${surface}, using ${material}. Presentation: ${orientation}, ${styleIntensity}. Use intent: ${useIntent.inferred_use_intent}. ${negativeClause}, ${BACKGROUND_CLAUSE}.`;
}

function buildIpPrompt({ route, locked, contract, useIntent, selected }) {
  const policy = route.ip_policy || {};
  const entities = Array.isArray(policy.canonical_entities) ? policy.canonical_entities : [];
  const chosen = selected.ip_entity_name || entities[0]?.name || locked.locked_identity;
  const entity = entities.find((item) => item.name === chosen) || entities[0] || {
    name: chosen,
    visual_anchors: policy.identity_anchors || contract.required_recognizable_parts.slice(0, 4),
    allowed_variations: ["pose variation", "expression variation", "age or stage variation", "view angle variation"],
    forbidden_drift: contract.forbidden_drift_boundaries || [],
  };
  const anchors = Array.isArray(entity.visual_anchors) && entity.visual_anchors.length
    ? entity.visual_anchors
    : policy.identity_anchors || contract.required_recognizable_parts.slice(0, 4);
  const variation = [
    selected.ip_pose_axis,
    selected.ip_expression_axis,
    selected.ip_stage_axis,
    selected.ip_outfit_axis,
    selected.ip_view_axis,
    selected.ip_style_axis,
  ].filter(Boolean).join(", ");
  const variationText = variation || "canonically valid identity-preserving variation";
  const marker = `${IP_MARKER}. `;
  const anchorText = anchors.slice(0, 4).join(", ");
  const driftText = Array.isArray(entity.forbidden_drift) && entity.forbidden_drift.length
    ? `Forbidden drift: ${entity.forbidden_drift.join(", ")}.`
    : `Forbidden drift: ${policy.forbidden_variation_axes?.join(", ") || "identity-breaking material, species, genre, or costume changes"}.`;
  return `${marker}A single centered ${entity.name} from the ${policy.ip_family || locked.locked_identity} IP family, preserving the canonical visual identity and recognisable character silhouette. Identity anchors: ${anchorText}. Variation plan: ${variationText}. Allowed variation must stay logically consistent with the original IP and only vary within canonical entity selection, pose, expression, age or stage, outfit or state, view angle, and reference style. ${driftText} Use intent: ${useIntent.inferred_use_intent}. Keep the same character identity, avoid generic animal drift, avoid unrelated material replacement, ${BACKGROUND_CLAUSE}.`;
}

function buildNegativeClause(mode, contract) {
  const semanticBoundary = (contract.semantic_boundary_rules || []).join(", ");
  if (mode === "THEMATIC_ASSET_SET") {
    return `compile the theme into one concrete asset only and avoid default container fallback, crowded compositions, abstract non-object forms${semanticBoundary ? `, ${semanticBoundary}` : ""}`;
  }
  if (mode === "CHARACTER_ENTITY") {
    return `keep the fixed identity markers visible with clear separation from unsupported scene content${semanticBoundary ? `, ${semanticBoundary}` : ""}`;
  }
  return `keep the asset inside its locked identity boundary and exclude unsupported attachments, behaviors, or cross-category additions${semanticBoundary ? `, ${semanticBoundary}` : ""}`;
}

function validatePrompt({ prompt, route, contract, assetFormMode, existingPrompts, variation }) {
  const text = prompt.toLowerCase();
  const positiveText = text.split(/\buse intent:/i)[0] || text;
  const issues = [];
  const forbidden = [
    ...fillerTerms,
    ...modelingTerms,
    ...(contract.forbidden_lexical_terms || []),
  ];

  forbidden.forEach((term) => {
    if (containsTerm(positiveText, term)) {
      issues.push(`Forbidden term detected: ${term}`);
    }
  });

  if (route.is_ip_asset && !prompt.includes(IP_MARKER)) {
    issues.push("Missing IP prompt marker.");
  }

  if (!route.is_ip_asset && prompt.includes(IP_MARKER)) {
    issues.push("Generic asset incorrectly contains IP prompt marker.");
  }

  if (!prompt.includes(BACKGROUND_CLAUSE)) {
    issues.push("Missing isolation/background clause.");
  }

  if (assetFormMode !== "WHOLE_CREATURE" && /\b(newborn|juvenile|adult stage|veteran|running|howling|crouching)\b/i.test(prompt)) {
    issues.push("Whole-creature pose or age language used outside WHOLE_CREATURE mode.");
  }

  const duplicateVariation = existingPrompts.some((item) => {
    const a = item.variation_axes.map((axis) => `${axis.axis}:${axis.value}`).sort().join("|");
    const b = variation.map((axis) => `${axis.axis}:${axis.value}`).sort().join("|");
    return a === b;
  });
  if (duplicateVariation) {
    issues.push("Duplicate variation axis set.");
  }

  const structuralDuplicate = existingPrompts.some((item) => {
    const previous = Object.fromEntries(item.variation_axes.map((axis) => [axis.axis, axis.value]));
    const current = Object.fromEntries(variation.map((axis) => [axis.axis, axis.value]));
    if (previous.theme_asset_identity && current.theme_asset_identity && previous.theme_asset_identity !== current.theme_asset_identity) {
      return false;
    }
    if (previous.collection_asset_identity && current.collection_asset_identity && previous.collection_asset_identity !== current.collection_asset_identity) {
      return false;
    }
    return (
      previous.macro_silhouette_axis === current.macro_silhouette_axis &&
      previous.proportion_axis === current.proportion_axis &&
      previous.construction_axis === current.construction_axis
    );
  });
  if (structuralDuplicate) {
    issues.push("Structural duplicate: silhouette, proportion, and construction already used together.");
  }

  return {
    status: issues.length ? "DRIFT_ERROR" : "PASS",
    issues,
  };
}

function diversityLabelCn(level) {
  const map = { balanced: "Balanced", expanded: "Expanded", maximum: "Maximum" };
  return map[level] || toTitleCase(level || "");
}

function validationStatusCn(status) {
  const map = { PASS: "通过", DRIFT_ERROR: "偏移" };
  return map[status] || status;
}

function renderResult(result) {
  resultTitle.textContent = `${result.raw_tag} · 提示词结果`;
  selectedImageModelText.textContent = `生图测试模型：${selectedImageModel}`;
  routeTagEl.textContent = `${result.route_tag} (${Math.round(result.ip_confidence * 100)}%)`;
  lockedIdentityEl.textContent = `${result.locked_identity.locked_identity} · ${result.locked_identity.ambiguity_state}`;
  assetModeEl.textContent = `${result.asset_form_mode}${result.semantic_route?.prompt_route ? ` · ${result.semantic_route.prompt_route}` : ""}${result.prompt_source ? ` · ${result.prompt_source}` : ""}`;
  diversitySummaryEl.textContent = `${diversityLabelCn(result.diversity_level)} · 规划 ${result.diversity_matrix.length} 条`;
  validationSummaryEl.textContent = result.prompt_source === "lumina"
    ? `${result.prompts.filter((item) => item.prompt && !item.error).length} 已生成 / ${result.prompts.filter((item) => item.error).length} 缺失`
    : `${result.prompts.length} 通过 / ${result.validation_log.filter((item) => item.status === "DRIFT_ERROR").length} 重生成`;
  batchSummary.textContent = `已为 ${result.locked_identity.locked_identity} 生成 ${result.prompts.length} 条提示词。提示词模型：${result.prompt_model || "local-semantic-compiler"}。`;
  renderPrompts(result);
  renderLog(result.validation_log);
}

function renderCandidates(candidates) {
  candidatePanel.className = "stack-list";
  candidatePanel.innerHTML = candidates
    .map(
      (candidate, index) => `
        <div class="sense-card">
          <div class="sense-head">
            <p class="sense-title">${index === 0 ? "Locked candidate" : "Rejected candidate"}</p>
            <span class="confidence">${Math.round(candidate.confidence * 100)}%</span>
          </div>
          <div class="tag ${index === 0 ? "ok" : ""}">${candidate.asset_type}</div>
          <p class="muted-text">${escapeHtml(candidate.semantic_sense)}</p>
          <p class="muted-text">${escapeHtml(candidate.reason)}</p>
        </div>
      `,
    )
    .join("");
}

function renderContract(contract) {
  contractPanel.className = "contract-grid";
  const sections = [
    ["Required parts", contract.required_recognizable_parts],
    ["Invariant geometry", contract.invariant_geometry],
    ["Allowed geometry", contract.allowed_geometry_bounds],
    ["Surface identity", contract.required_surface_traits],
    ["Allowed surface", contract.allowed_surface_variation],
    ["Forbidden drift", contract.forbidden_drift_boundaries],
  ];

  contractPanel.innerHTML = sections
    .map(
      ([title, items]) => `
        <div class="contract-card">
          <p class="contract-title">${title}</p>
          ${items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("")}
        </div>
      `,
    )
    .join("");
}

function renderOntology(ontology, useIntent) {
  ontologyPanel.className = "info-grid";
  ontologyPanel.innerHTML = `
    <div class="info-card">
      <p class="info-title">Ontology path</p>
      ${ontology.ontology_path.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("")}
    </div>
    <div class="info-card">
      <p class="info-title">Use intent</p>
      <span class="tag ok">${escapeHtml(useIntent.inferred_use_intent)}</span>
      <span class="tag">${escapeHtml(useIntent.style_profile)}</span>
      <span class="tag">${escapeHtml(useIntent.pose_policy)}</span>
    </div>
    <div class="info-card">
      <p class="info-title">Style ratio</p>
      <span class="tag">realism ${Math.round(useIntent.realism_ratio * 100)}%</span>
      <span class="tag">stylization ${Math.round(useIntent.stylization_ratio * 100)}%</span>
    </div>
  `;
}

function renderAxes(prompts) {
  axisPanel.className = "axis-list";
  axisPanel.innerHTML = prompts
    .map(
      (prompt, index) => `
        <div class="axis-card">
          <p class="axis-title">Prompt ${index + 1}</p>
          ${prompt.variation_axes
            .map((axis) => `<span class="tag">${escapeHtml(axis.axis)}: ${escapeHtml(axis.value)}</span>`)
            .join("")}
        </div>
      `,
    )
    .join("");
}

function imageModelName(id) {
  const match = availableImageModels.find((model) => model.id === id);
  return (match && match.name) || id;
}

function renderPrompts(result) {
  promptGrid.className = "prompt-grid";
  const currentImageModelName = imageModelName(selectedImageModel);
  promptGrid.innerHTML = result.prompts
    .map(
      (item, index) => {
        const promptTitle = getPromptCardTitle(result, item, index);
        return `
        <article class="prompt-row">
          <div class="prompt-side">
            <div class="prompt-head">
              <p class="prompt-title">${escapeHtml(promptTitle)}</p>
              <div class="prompt-actions">
                <button class="test-button" type="button" data-test-index="${index}">测试</button>
                <button class="copy-button" type="button" data-copy-index="${index}">复制</button>
              </div>
            </div>
            <pre class="prompt-body${item.prompt ? "" : " is-pending"}">${escapeHtml(item.prompt || item.error || "正在生成…")}</pre>
            <div class="prompt-meta">
              <span class="tag ${item.pending ? "warn" : item.error ? "bad" : "ok"}">${item.pending ? "生成中" : item.error ? "缺失" : validationStatusCn(item.validation.status)}</span>
              <span class="tag info">${escapeHtml(result.route_tag)}</span>
              ${item.variation_axes
                .slice(0, 5)
                .map((axis) => `<span class="tag">${formatAxisName(axis.axis)}</span>`)
                .join("")}
            </div>
          </div>
          <div class="preview-side">
            <div class="image-preview" data-preview-index="${index}" aria-live="polite">
              <div class="preview-message">暂无预览。</div>
            </div>
            <div class="preview-model" data-model-index="${index}">生图模型：${escapeHtml(currentImageModelName)}</div>
          </div>
        </article>
      `;
      },
    )
    .join("");

  result.prompts.forEach((item, index) => {
    const images = Array.isArray(item.images) ? item.images : [];
    const savedImage = images[images.length - 1];
    if (!savedImage?.url) return;
    const preview = promptGrid.querySelector(`[data-preview-index="${index}"]`);
    if (!preview) return;
    preview.className = "image-preview has-image";
    preview.innerHTML = `
      <img src="${escapeHtml(savedImage.url)}" alt="已保存提示词图片 ${index + 1}" />
      <div class="preview-caption">
        <span class="tag ok">已保存</span>
        <span class="tag">${escapeHtml(savedImage.source || savedImage.model || "archive")}</span>
      </div>
    `;
  });

  promptGrid.querySelectorAll("[data-test-index]").forEach((button) => {
    button.addEventListener("click", async () => {
      const index = Number(button.dataset.testIndex);
      await testPromptImage(result.prompts[index].prompt, index, button);
    });
  });

  promptGrid.querySelectorAll("[data-copy-index]").forEach((button) => {
    button.addEventListener("click", async () => {
      const index = Number(button.dataset.copyIndex);
      await navigator.clipboard.writeText(result.prompts[index].prompt);
      button.textContent = "已复制";
      setTimeout(() => {
        button.textContent = "复制";
      }, 1000);
    });
  });
}

function getPromptCardTitle(result, item, index) {
  if (item.title) {
    return `${item.title} · 提示词 ${index + 1}`;
  }
  const selected = Object.fromEntries(item.variation_axes.map((axis) => [axis.axis, axis.value]));
  if (selected.collection_asset_identity) {
    return `${toTitleCase(selected.collection_asset_identity)} · 提示词 ${index + 1}`;
  }
  if (selected.theme_asset_identity) {
    return `${toTitleCase(selected.theme_asset_identity)} · 提示词 ${index + 1}`;
  }
  return `${result.locked_identity.locked_identity} · 提示词 ${index + 1}`;
}

async function testPromptImage(prompt, index, button) {
  if (!prompt || !String(prompt).trim()) return;

  const preview = promptGrid.querySelector(`[data-preview-index="${index}"]`);
  if (!preview) return;

  const modelFooter = preview.parentElement.querySelector(".preview-model");
  if (modelFooter) modelFooter.textContent = `生图模型：${imageModelName(selectedImageModel)}`;

  if (button) {
    button.disabled = true;
    button.textContent = "测试中…";
  }
  preview.className = "image-preview is-loading";
  preview.innerHTML = `<div class="preview-message">正在使用 ${escapeHtml(selectedImageModel)} 生成图片…</div>`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 130000);

  try {
    const response = await fetch("/api/deer/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({ prompt, model: selectedImageModel, aspectRatio: "1:1" }),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `生图失败（${response.status}）。`);
    }
    if (!data.imageUrl) {
      throw new Error("生图完成，但没有返回图片地址。");
    }

    preview.className = "image-preview has-image";
    preview.innerHTML = `
      <img src="${escapeHtml(data.imageUrl)}" alt="提示词 ${index + 1} 的测试图" />
      <div class="preview-caption">
        <span class="tag ok">图片就绪</span>
        <span class="tag">${escapeHtml(data.source || "cometapi")}</span>
      </div>
    `;
  } catch (error) {
    const message =
      error.name === "AbortError"
        ? "生图超时，CometAPI 未在本地超时前返回。"
        : error.message || "生图失败。";
    preview.className = "image-preview has-error";
    preview.innerHTML = `<div class="preview-message">${escapeHtml(message)}</div>`;
  } finally {
    clearTimeout(timeout);
    if (button) {
      button.disabled = false;
      button.textContent = "测试";
    }
  }
}

async function exportGeneratedImages() {
  const images = Array.from(promptGrid.querySelectorAll(".image-preview img"));
  if (!images.length) {
    exportImagesButton.textContent = "无图片";
    setTimeout(() => {
      exportImagesButton.textContent = "导出图片";
    }, 1200);
    return;
  }

  exportImagesButton.disabled = true;
  exportImagesButton.textContent = "导出中…";

  try {
    for (let index = 0; index < images.length; index += 1) {
      const src = images[index].getAttribute("src");
      if (!src) continue;
      const link = document.createElement("a");
      link.href = src;
      link.download = `${slugify(tagInput.value || "prompt")}-${index + 1}.jpg`;
      document.body.append(link);
      link.click();
      link.remove();
      await wait(160);
    }
    exportImagesButton.textContent = "已导出";
    setTimeout(() => {
      exportImagesButton.textContent = "导出图片";
    }, 1200);
  } finally {
    exportImagesButton.disabled = false;
  }
}

function renderLog(logs) {
  const issueLogs = logs.filter((log) => log.status === "DRIFT_ERROR");
  validationLog.className = "log-list";
  if (!issueLogs.length) {
    validationLog.className = "log-list empty-state";
    validationLog.innerHTML = "未发现偏移或结构重复问题。";
    return;
  }

  const issueCounts = issueLogs.reduce((acc, log) => {
    const key = log.issues[0] || "已重新生成不安全候选。";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  validationLog.innerHTML = Object.entries(issueCounts)
    .slice(0, 6)
    .map(
      ([issue, count], index) => `
        <div class="log-card">
          <div>
            <span class="tag bad">已重生成</span>
            <span class="tag">问题 ${index + 1}</span>
            <span class="tag">${count} 个候选</span>
          </div>
          <div class="muted-text">${escapeHtml(issue)}</div>
        </div>
      `,
    )
    .join("");
}

function inferSiblingClasses(mode) {
  const siblingMap = {
    ANATOMICAL_COMPONENT: ["Whole organism", "Surface module", "Medical prop"],
    SURFACE_OR_FIBER_MODULE: ["Anatomical component", "Fabric module", "Material sample"],
    MECHANICAL_COMPONENT: ["Whole machine", "Tool", "Industrial fixture"],
    WEAPON_OR_TOOL: ["Mechanical component", "Handheld prop", "Industrial object"],
    WHOLE_CREATURE: ["Anatomical component", "Character entity", "Creature prop"],
    CHARACTER_ENTITY: ["Whole creature", "Costume asset", "Collectible figurine"],
    ARCHITECTURAL_ELEMENT: ["Furniture", "Environment prop", "Material sample"],
    MATERIAL_SAMPLE: ["Decorative object", "Architectural element", "Surface module"],
    DECORATIVE_OBJECT: ["Product object", "Material sample", "Furniture"],
    WHOLE_OBJECT: ["Decorative object", "Tool", "Mechanical component"],
  };
  return siblingMap[mode] || siblingMap.WHOLE_OBJECT;
}

function inferMaterials(mode) {
  const map = {
    THEMATIC_ASSET_SET: ["theme-appropriate stylized material", "painted resin", "smooth plastic", "painted wood", "soft matte collectible finish"],
    ANATOMICAL_COMPONENT: ["organic tissue", "membrane", "keratin", "bone or enamel when identity-safe"],
    SURFACE_OR_FIBER_MODULE: ["natural fiber", "synthetic fiber", "keratin-like strands"],
    MECHANICAL_COMPONENT: ["metal", "rubber", "plastic", "ceramic"],
    WEAPON_OR_TOOL: ["metal", "wood", "rubber", "leather wrap"],
    WHOLE_CREATURE: ["skin", "fur", "feathers", "scales"],
    CHARACTER_ENTITY: ["cloth", "armor-like hard parts", "painted collectible surface"],
    ARCHITECTURAL_ELEMENT: ["stone", "concrete", "wood", "metal", "glass"],
    MATERIAL_SAMPLE: ["single material body", "polished face", "rough fracture"],
    DECORATIVE_OBJECT: ["ceramic", "glass", "metal", "stone", "resin"],
    WHOLE_OBJECT: ["metal", "plastic", "wood", "glass", "rubber"],
  };
  return map[mode] || map.WHOLE_OBJECT;
}

function inferSegmentationRules(mode) {
  const map = {
    THEMATIC_ASSET_SET: ["one concrete derived asset per prompt", "derived parts remain readable", "no mixed asset crowding"],
    ANATOMICAL_COMPONENT: ["one isolated component", "visible biological boundary", "no host body attachment"],
    SURFACE_OR_FIBER_MODULE: ["rootless modular boundary", "strand groups remain readable", "no host head or body"],
    MECHANICAL_COMPONENT: ["interfaces remain visible", "fasteners and sockets are coherent", "hard edges stay functional"],
    WEAPON_OR_TOOL: ["working end remains distinct", "handle region remains distinct", "fastening or transition zone stays visible"],
    WHOLE_CREATURE: ["head, torso, limbs, and tail remain readable when present", "joint placement stays anatomical"],
    CHARACTER_ENTITY: ["head, torso, limbs, costume panels, and signature parts remain unoccluded"],
    ARCHITECTURAL_ELEMENT: ["module edges remain visible", "trim and panel layers stay connected"],
    MATERIAL_SAMPLE: ["sample boundary remains clear", "surface and cross-section do not imply a complete prop"],
    DECORATIVE_OBJECT: ["main body, rim, base, and ornament bands remain separable when present"],
    WHOLE_OBJECT: ["functional parts remain visible", "seams and openings stay physically plausible"],
  };
  return map[mode] || map.WHOLE_OBJECT;
}

function inferScaleRules(mode) {
  const map = {
    THEMATIC_ASSET_SET: ["single asset or compact diorama scale", "theme controls style but does not replace concrete identity"],
    ANATOMICAL_COMPONENT: ["component-scale volume", "no full-body scale cues"],
    SURFACE_OR_FIBER_MODULE: ["module-scale volume", "strand mass defines silhouette"],
    MECHANICAL_COMPONENT: ["functional component scale", "interfaces define usable size"],
    WEAPON_OR_TOOL: ["handheld or functional scale", "working end and grip volumes stay balanced"],
    WHOLE_CREATURE: ["body mass distribution follows species or creature family"],
    CHARACTER_ENTITY: ["character proportions and fixed identity silhouette remain readable"],
    ARCHITECTURAL_ELEMENT: ["kit-piece scale", "does not become a full environment"],
    MATERIAL_SAMPLE: ["sample-scale object", "surface behavior is primary"],
    DECORATIVE_OBJECT: ["single object display scale", "base and body remain balanced"],
    WHOLE_OBJECT: ["single object scale", "volume distribution follows function"],
  };
  return map[mode] || map.WHOLE_OBJECT;
}

function inferPoseConstraints(mode) {
  const map = {
    THEMATIC_ASSET_SET: ["asset-family-specific display orientation only"],
    WHOLE_CREATURE: ["neutral or simple full-body poses allowed"],
    CHARACTER_ENTITY: ["neutral reference poses allowed"],
    ANATOMICAL_COMPONENT: ["no body pose, no behavior"],
    SURFACE_OR_FIBER_MODULE: ["no body pose, module display only"],
    MECHANICAL_COMPONENT: ["no pose, object orientation only"],
    WEAPON_OR_TOOL: ["no character pose, object orientation only"],
    ARCHITECTURAL_ELEMENT: ["no pose, kit piece display only"],
    MATERIAL_SAMPLE: ["no pose, sample display only"],
    DECORATIVE_OBJECT: ["no pose, object orientation only"],
    WHOLE_OBJECT: ["no pose, object orientation only"],
  };
  return map[mode] || map.WHOLE_OBJECT;
}

function semanticBoundaryRules(mode, semantic) {
  const modifierNotes = (semantic.modifiers || []).map((modifier) => {
    if (modifier.mode === "MATERIAL_SAMPLE") return `${modifier.term} acts as material or surface behavior, not as a separate prop`;
    if (modifier.mode === "WHOLE_CREATURE") return `${modifier.term} acts as species/source language, not a whole creature`;
    if (modifier.mode === "THEMATIC_ASSET_SET") return `${modifier.term} acts as theme language, not the physical object itself`;
    return `${modifier.term} remains a modifier, not the asset subject`;
  });
  const byMode = {
    THEMATIC_ASSET_SET: ["do not model the theme word as an abstract box or generic object"],
    ANATOMICAL_COMPONENT: ["do not include a host body, full creature, full head, face, pose, age, emotion, or behavior"],
    SURFACE_OR_FIBER_MODULE: ["do not include scalp, head, face, eyes, body, standing pose, or character emotion"],
    APPAREL_OR_ACCESSORY: ["do not include a full wearer body, face, animal body, engine, or weapon conversion"],
    WEAPON_OR_TOOL: ["do not attach the object to a character hand or convert it into creature anatomy"],
    MECHANICAL_COMPONENT: ["do not add fur, skin, creature limbs, wings, magic aura, or character face"],
    ARCHITECTURAL_ELEMENT: ["do not expand into a full room, street, landscape, people, vehicles, or environment scene"],
    MATERIAL_SAMPLE: ["do not transform the material into a weapon, character, animal, tool, or environment"],
    DECORATIVE_OBJECT: ["do not expand into full scenery, creature body, machine assembly, or narrative prop set"],
    WHOLE_CREATURE: ["do not convert the species into a tool, machine, unrelated creature, or extra-limb hybrid"],
    CHARACTER_ENTITY: ["do not create a crowd, battle scene, heavy occlusion, or identity-changing outfit"],
    WHOLE_OBJECT: ["do not add unrelated biology, character action, story scene, or cross-category attachments", "do not use a box, cube, crate, or container as the fallback shape unless the tag explicitly names one"],
  };
  return [...(byMode[mode] || byMode.WHOLE_OBJECT), ...modifierNotes];
}

function defaultStyleForMode(mode, intent) {
  if (mode === "THEMATIC_ASSET_SET") return "lightly stylized";
  if (intent.includes("toy")) return "toy-like";
  if (intent.includes("fantasy")) return "fantasy concept";
  if (intent.includes("sci-fi")) return "sci-fi concept";
  if (intent.includes("stylized")) return "lightly stylized";
  if (mode === "WHOLE_CREATURE" || mode === "CHARACTER_ENTITY") return "realistic with controlled stylization";
  return "realistic";
}

function realismRatios(mode, style) {
  if (mode === "THEMATIC_ASSET_SET") return { realism: 0.35, stylization: 0.65 };
  if (style.includes("fantasy") || style.includes("sci-fi")) return { realism: 0.25, stylization: 0.75 };
  if (style.includes("toy") || style.includes("hand-painted") || style.includes("low-poly")) {
    return { realism: 0.45, stylization: 0.55 };
  }
  if (mode === "WHOLE_CREATURE" || mode === "CHARACTER_ENTITY") return { realism: 0.62, stylization: 0.38 };
  if (mode === "ANATOMICAL_COMPONENT") return { realism: 0.9, stylization: 0.1 };
  return { realism: 0.93, stylization: 0.07 };
}

function posePolicyForMode(mode) {
  if (mode === "THEMATIC_ASSET_SET") return "asset-family-specific display orientation";
  if (mode === "WHOLE_CREATURE") return "simple full-body readable pose";
  if (mode === "CHARACTER_ENTITY") return "neutral reference pose";
  return "object-centered orientation only";
}

function detailDensityForMode(mode, intent) {
  if (mode === "THEMATIC_ASSET_SET") return "medium-high shape diversity";
  if (intent.includes("reference")) return "medium-high structural detail";
  if (mode === "MECHANICAL_COMPONENT" || mode === "WEAPON_OR_TOOL") return "medium functional detail";
  return "medium controlled detail";
}

function toTitleCase(value) {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normalizeLockedIdentityText(value) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (!text || /^(true|false|yes|no|null|undefined)$/i.test(text)) return "";
  if (/^(ip|character|asset|object|creature|franchise|entity)$/i.test(text)) return "";
  return text;
}

function articleFor(value) {
  return /^[aeiou]/i.test(value) ? "an" : "a";
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function containsTerm(text, term) {
  const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const startsWithWord = /^[a-z0-9]/i.test(term);
  const endsWithWord = /[a-z0-9]$/i.test(term);
  const prefix = startsWithWord ? "\\b" : "";
  const suffix = endsWithWord ? "\\b" : "";
  return new RegExp(`${prefix}${escaped}${suffix}`, "i").test(text);
}

function termIndexInTag(text, term) {
  const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const startsWithWord = /^[a-z0-9]/i.test(term);
  const endsWithWord = /[a-z0-9]$/i.test(term);
  const prefix = startsWithWord ? "\\b" : "";
  const suffix = endsWithWord ? "\\b" : "";
  const match = new RegExp(`${prefix}${escaped}${suffix}`, "i").exec(text);
  return match ? match.index : -1;
}

function semanticModifierRole(mode) {
  const roles = {
    THEMATIC_ASSET_SET: "theme or world-language modifier",
    MATERIAL_SAMPLE: "material or surface modifier",
    WHOLE_CREATURE: "species/source modifier",
    CHARACTER_ENTITY: "character identity modifier",
    ARCHITECTURAL_ELEMENT: "construction style modifier",
    MECHANICAL_COMPONENT: "mechanical-detail modifier",
    APPAREL_OR_ACCESSORY: "wearable-detail modifier",
    WEAPON_OR_TOOL: "functional-detail modifier",
    SURFACE_OR_FIBER_MODULE: "surface-detail modifier",
    ANATOMICAL_COMPONENT: "anatomical-detail modifier",
    DECORATIVE_OBJECT: "ornamental modifier",
  };
  return roles[mode] || "descriptive modifier";
}

function buildSemanticClause(contract) {
  const subject = contract.semantic_subject;
  const modifiers = contract.semantic_modifiers || [];
  if (!subject && !modifiers.length) return "";
  const modifierText = modifiers.length
    ? ` Modifiers: ${modifiers.map((modifier) => `${modifier.term} as ${modifier.role}`).join("; ")}.`
    : "";
  return `Semantic subject: ${subject}; this subject defines the asset category and must not be replaced by modifier terms.${modifierText}`;
}

function formatAxisName(axis) {
  const labels = {
    macro_silhouette_axis: "silhouette",
    proportion_axis: "proportion",
    part_layout_axis: "layout",
    construction_axis: "construction",
    surface_identity_axis: "surface",
    material_axis: "material",
    presentation_orientation_axis: "orientation",
    style_intensity_axis: "style",
  };
  return labels[axis] || axis.replace(/_/g, " ");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return entities[char];
  });
}

function slugify(value) {
  return String(value || "prompt")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "prompt";
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

tagInput.value = "modular ocular component";
