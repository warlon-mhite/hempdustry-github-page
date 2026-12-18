/* The strains, up close: a rack of seed packets, the back of each one with its plant in 3D, a line-up of
   every plant at true height, and a table to compare them. The numbers are the mod's own (2.2.0, the
   strain files and the wiki's Strains and Genetics pages); the plants are drawn from the mod's ripe crop
   textures, as Minecraft draws a crop: two crossed planes per block, standing on its ground.
   Without JavaScript the plain list in the page stays. */
(function () {
  'use strict';

  var root = document.querySelector('[data-strains]');
  if (!root || !('classList' in root)) return;

  var P = 'assets/strains/';
  var WIKI = 'https://github.com/warlon-mhite/hempdustry-java/wiki/';

  // ---- the data ------------------------------------------------------------------------------------

  var WORLDS = {
    overworld: { name: 'Overworld', sky: ['#78a7ff', '#b9d2ff'] },
    nether: { name: 'Nether', sky: ['#3a0b08', '#8f2a16'] },
    end: { name: 'The End', sky: ['#0d0a16', '#2a1f3d'] },
    deep: { name: 'Deep Dark', sky: ['#020708', '#0b2a2e'] },
    ocean: { name: 'Ocean', sky: ['#103f8f', '#2f7ad1'] }
  };

  var CHEMO = {
    thc: { name: 'THC-dominant', short: 'THC', thc: 1, cbd: 0, cbg: 0 },
    balanced: { name: 'Balanced', short: 'THC + CBD', thc: 0.5, cbd: 0.5, cbg: 0 },
    cbd: { name: 'CBD-dominant', short: 'CBD', thc: 0, cbd: 1, cbg: 0 },
    cbg: { name: 'CBG-dominant', short: 'CBG', thc: 0, cbd: 0, cbg: 1 }
  };

  // colours are the terpene files' own
  var TERPENES = {
    linalool: { name: 'Linalool', smell: 'lavender', color: 12165362 },
    limonene: { name: 'Limonene', smell: 'lemon', color: 16110919 },
    myrcene: { name: 'Myrcene', smell: 'ripe mango', color: 15241786 },
    humulene: { name: 'Humulene', smell: 'hops', color: 11775580 },
    pinene: { name: 'Pinene', smell: 'pine needles', color: 7189344 },
    eucalyptol: { name: 'Eucalyptol', smell: 'eucalyptus', color: 4171716 },
    caryophyllene: { name: 'Caryophyllene', smell: 'black pepper', color: 13656127 },
    terpinolene: { name: 'Terpinolene', smell: 'green apple, lilac', color: 10999886 },
    geraniol: { name: 'Geraniol', smell: 'rose', color: 16093880 },
    nerolidol: { name: 'Nerolidol', smell: 'bark, wood', color: 11567962 },
    borneol: { name: 'Borneol', smell: 'camphor, cold earth', color: 37525 },
    ocimene: { name: 'Ocimene', smell: 'basil, mango', color: 4881368 }
  };

  var EFFECTS = {
    resistance: 'Resistance', mining_fatigue: 'Mining Fatigue', hunger: 'Hunger', speed: 'Speed', haste: 'Haste',
    weakness: 'Weakness', invisibility: 'Invisibility', blindness: 'Blindness', luck: 'Luck',
    fire_resistance: 'Fire Resistance', jump_boost: 'Jump Boost', darkness: 'Darkness', strength: 'Strength',
    glowing: 'Glowing', levitation: 'Levitation', regeneration: 'Regeneration', slowness: 'Slowness',
    health_boost: 'Health Boost', weaving: 'Weaving', unluck: 'Bad Luck', water_breathing: 'Water Breathing',
    dolphins_grace: "Dolphin's Grace", averted_gaze: 'Averted Gaze', hush: 'Hush'
  };
  var EFFECT_NOTES = {
    averted_gaze: 'The mod’s own: endermen treat you as if you wore a carved pumpkin.',
    hush: 'The mod’s own: your body makes no vibration a sculk sensor or a Warden can hear.',
    weaving: 'Cobwebs slow you less, and you leave webs where you die.',
    glowing: 'Outlined through walls, to everyone.'
  };

  var SOILS = {
    farmland: { top: 'farmland_moist', side: 'dirt', name: 'Farmland' },
    sand: { top: 'sand', side: 'sand', name: 'Sand' },
    podzol: { top: 'podzol_top', side: 'podzol_side', name: 'Podzol' },
    nylium: { top: 'warped_nylium', side: 'warped_nylium_side', bottom: 'netherrack', name: 'Warped nylium' },
    wart: { top: 'nether_wart_block', side: 'nether_wart_block', name: 'Nether wart block' },
    endstone: { top: 'end_stone', side: 'end_stone', name: 'End stone' },
    sculk: { top: 'sculk', side: 'sculk', name: 'Sculk' }
  };

  var RESIST_STEPS = ['very weak', 'weak', 'neutral', 'resistant', 'very resistant'];
  var RESIN_STEPS = ['very low', 'low', 'average', 'resinous', 'very resinous'];
  var BANDS = ['Low', 'Mid', 'High', 'Extra-High'];
  var TIERS = ['Mids', 'Dank', 'Top Shelf'];

  // segs: the ripe crop's textures, root first (a hanging plant: from its ceiling down)
  var STRAINS = [
    {
      id: 'purple-kush', name: 'Purple Kush', icon: 'indica_buds', seeds: 'indica_seeds', color: 0xB57BFF,
      world: 'overworld', since: '2.0', wiki: 'Strains#purple-kush', habitat: 'field-purple-kush',
      habitatAlt: 'A ripe field of Purple Kush either side of a water channel',
      tagline: 'The short, leafy one',
      about: 'The easiest to start with. It grows at exactly wheat’s pace and gives five leaves a plant, which is what the Decarboxylator and the Sifting Box like to eat.',
      facts: ['Kush is the Hindu Kush, the mountains that made hashish.', 'Purple says nothing about strength: colour never does, in the mod.'],
      wild: 'Plains, jungles, swamps, lush caves', plantOn: 'Farmland, Grow Pot, Hydro Tray',
      height: 2, light: 'Like wheat: 9 to grow', pace: 24, paceNote: 'about 24 min on a good field',
      chem: 'thc', terpene: 'linalool',
      helps: ['resistance'], costs: ['mining_fatigue', 'hunger'], smokeNote: '',
      harvest: [2, 5, 2, 3],
      potency: [25, 50, 25, 0], resin: [0, 5, 25, 50, 20], texture: 'even',
      resist: { dry: 2, over: 3, light: 2, mildew: 1 }, luck: 0, tiers: [61, 37, 2],
      soil: 'farmland', segs: ['indica_crop_stage7', 'indica_crop_stage11']
    },
    {
      id: 'lemon-haze', name: 'Lemon Haze', icon: 'sativa_buds', seeds: 'sativa_seeds', color: 0xC7D14A,
      world: 'overworld', since: '2.0', wiki: 'Strains#lemon-haze', habitat: 'field-lemon-haze',
      habitatAlt: 'A ripe field of Lemon Haze in a savanna',
      tagline: 'The tall, slow one',
      about: 'Three blocks tall, a third slower, and it pays out in stems rather than leaves: the bud strain to grow for hemp fibre and canvas. Under a low ceiling it stops and waits.',
      facts: ['Haze was bred around 1970 from slow-flowering equatorial plants: hence tall, slow and found in the sun belt.'],
      wild: 'Savannas, sunflower plains, badlands', plantOn: 'Farmland, Grow Pot, Hydro Tray',
      height: 3, light: 'Like wheat: 9 to grow', pace: 32, paceNote: 'about 32 min, wants 3 blocks of headroom',
      chem: 'thc', terpene: 'limonene',
      helps: ['speed', 'haste'], costs: ['weakness', 'hunger'], smokeNote: '',
      harvest: [2, 3, 4, 3],
      potency: [25, 50, 25, 0], resin: [10, 40, 40, 10, 0], texture: 'even',
      resist: { dry: 3, over: 1, light: 2, mildew: 3 }, luck: 0, tiers: [62, 37, 2],
      soil: 'farmland', segs: ['sativa_crop_stage7_bottom', 'sativa_crop_stage7_middle', 'sativa_crop_stage7_top']
    },
    {
      id: 'beldia', name: 'Beldía', icon: 'beldia_buds', seeds: 'beldia_seeds', color: 0xD9A94E,
      world: 'overworld', since: '2.1', wiki: 'Strains#beld%C3%ADa', habitat: 'field-beldia',
      habitatAlt: 'A ripe field of Beldía on sand in the desert',
      tagline: 'The plant hash came from',
      about: 'The landrace of the Rif mountains, the plant Moroccan hash was made from. Every bud counts twice at the Sifting Box. It wants sand with water close by and never touches farmland.',
      facts: ['Take its water away and it stops growing, but it never dies.', 'Beldia means “of the country” in Moroccan Arabic.'],
      wild: 'Desert riverbanks', plantOn: 'Sand by water, Grow Pot, Hydro Tray',
      height: 2, light: 'Like wheat: 9 to grow', pace: 24, paceNote: 'Purple Kush’s pace',
      chem: 'balanced', terpene: 'myrcene',
      helps: ['invisibility'], costs: ['blindness', 'hunger'], smokeNote: 'Harsh: you cough twice as often.',
      harvest: [2, 5, 1, 3],
      potency: [30, 50, 20, 0], resin: [0, 0, 0, 20, 80], texture: 'dry',
      resist: { dry: 4, over: 1, light: 2, mildew: 3 }, luck: -1, tiers: [69, 31, 0.5],
      soil: 'sand', segs: ['beldia_crop_stage7', 'beldia_crop_stage11']
    },
    {
      id: 'industrial-hemp', name: 'Industrial Hemp', icon: 'hemp_stem', seeds: 'industrial_hemp_seeds', color: 0xB3AE5C,
      world: 'overworld', since: '2.2', wiki: 'Strains#industrial-hemp-and-ditchweed', habitat: 'field-industrial-hemp',
      habitatAlt: 'A ripe field of Industrial Hemp: tall, thin plants, all stem',
      tagline: 'All stem, no buds',
      about: 'The fibre crop: three blocks of stalk and no buds at all. Crowding is what grows a tall, unbranched stem, so a solid field grows as fast as single rows. The quickest way to fibre, canvas and rope.',
      facts: ['Never stressed, never mildewed. Its wild form is Ditchweed, growing by water.', 'Its only flower is the odd schwag, more often under a lamp.'],
      wild: 'As Ditchweed, by water in plains and rivers', plantOn: 'Farmland only',
      height: 3, light: 'Like wheat: 9 to grow', pace: 24, paceNote: 'about 24 min, even packed solid',
      chem: 'cbd', terpene: 'humulene', noBuds: true,
      helps: [], costs: [], smokeNote: 'Not smoked: it has no buds.',
      harvest: [0, 0.5, 5, 1],
      soil: 'farmland', segs: ['industrial_hemp_crop_stage7_bottom', 'industrial_hemp_crop_stage7_middle', 'industrial_hemp_crop_stage7_top']
    },
    {
      id: 'ruderalis', name: 'Ruderalis', icon: 'ruderalis_buds', seeds: 'ruderalis_seeds', color: 0x8CCB5E,
      world: 'overworld', since: '2.2', wiki: 'Strains#ruderalis', habitat: 'field-ruderalis',
      habitatAlt: 'Ruderalis grown on podzol in a taiga',
      tagline: 'The wild ancestor',
      about: 'A weed of waste ground, one block tall, and the one plant nothing hurries: no bone meal, no lamp, no water, no crowding changes its pace. Sniffers dig up its seeds.',
      facts: ['Smoked, it gives Luck, which helps with fishing and a few loot rolls. That is the joke.', 'Nothing in it scales: a bong of three hits like a pipe of one.'],
      wild: 'Taiga and snowy taiga (rare); dug up by sniffers', plantOn: 'Dirt, grass, podzol, moss, mud. Never farmland',
      height: 1, light: '9 to grow, lives in the dark', pace: 32, paceNote: 'always about 32 min',
      chem: 'balanced', terpene: 'pinene',
      helps: ['luck'], costs: ['hunger'], smokeNote: 'Coughs twice as often, half the green-out risk.',
      harvest: [1, 1, 1, 4],
      potency: [50, 40, 10, 0], resin: [25, 50, 25, 0, 0], texture: 'dry',
      resist: { dry: 3, over: 2, light: 4, mildew: 2 }, luck: 0, tiers: [63, 36, 1],
      soil: 'podzol', segs: ['ruderalis_crop_stage7'], flat: true
    },
    {
      id: 'cherry-wine', name: 'Cherry Wine', icon: 'cherry_wine_buds', seeds: 'cherry_wine_seeds', color: 0xF4799E,
      world: 'overworld', since: '2.2', wiki: 'Strains#cherry-wine', habitat: 'field-cherry-wine',
      habitatAlt: 'A ripe field of Cherry Wine in a cherry grove',
      tagline: 'The first CBD strain',
      about: 'A real high-CBD cultivar, grown exactly like Purple Kush. No high: Regeneration and Slowness, both at level I, and more buds make them last longer, not stronger.',
      facts: ['Its wild plant is a one-block flower of the cherry groves.'],
      wild: 'Cherry groves', plantOn: 'Farmland, Grow Pot, Hydro Tray',
      height: 2, light: 'Like wheat: 9 to grow', pace: 24, paceNote: 'Purple Kush’s pace',
      chem: 'cbd', terpene: 'geraniol',
      helps: ['regeneration'], costs: ['slowness'], smokeNote: 'CBD: no high, no Hunger, no green-out.',
      harvest: [2, 5, 2, 3],
      potency: [40, 50, 10, 0], resin: [0, 10, 30, 45, 15], texture: 'even',
      resist: { dry: 2, over: 3, light: 2, mildew: 1 }, luck: 0, tiers: [61, 37, 2],
      soil: 'farmland', segs: ['cherry_wine_crop_stage7', 'cherry_wine_crop_stage11']
    },
    {
      id: 'white-widow', name: 'White Widow', icon: 'white_widow_buds', seeds: 'white_widow_seeds', color: 0xE9ECE4, ui: 0xD9702B,
      world: 'overworld', since: '2.2', wiki: 'Strains#white-widow', habitat: 'field-white-widow',
      habitatAlt: 'A ripe field of White Widow in a pale garden at night',
      tagline: 'Touchy about its light',
      about: 'White with resin. It needs its light by day and can’t stand it at night: the way to grow it indoors is a Grow Lamp on a daylight detector.',
      facts: ['Its wild flower keeps the eyeblossom’s hours: closed by day, open at night.', 'On Minecraft 1.21.1 there is no pale garden: its seeds come from woodland mansions.'],
      wild: 'Pale gardens', plantOn: 'Farmland, Grow Pot, Hydro Tray',
      height: 2, light: 'Like wheat, and none at night', pace: 24, paceNote: 'Purple Kush’s pace',
      chem: 'thc', terpene: 'nerolidol',
      helps: ['health_boost'], costs: ['hunger', 'weaving', 'unluck'], smokeNote: 'Health Boost stays at level I.',
      harvest: [2, 5, 2, 3],
      potency: [20, 50, 25, 5], resin: [0, 0, 15, 50, 35], texture: 'sticky',
      resist: { dry: 2, over: 2, light: 0, mildew: 2 }, luck: 0, tiers: [60, 37, 3],
      soil: 'farmland', segs: ['white_widow_crop_stage7', 'white_widow_crop_stage11']
    },
    {
      id: 'warped-kush', name: 'Warped Kush', icon: 'warped_kush_buds', seeds: 'warped_kush_seeds', color: 0x35D0B4,
      world: 'nether', since: '2.2', wiki: 'Strains#warped-kush', habitat: 'wild-warped-kush',
      habitatAlt: 'Wild Warped Kush on warped nylium in a warped forest',
      tagline: 'The Nether’s cannabis',
      about: 'It plays by nether wart’s rules: no light, no water, no bone meal. Hoglins keep away from it, piglins love its buds as they love gold, and striders follow its seeds.',
      facts: ['Four times slower anywhere water doesn’t boil away.'],
      wild: 'Warped forests', plantOn: 'Warped nylium only',
      height: 2, light: 'None needed', pace: 40, paceNote: 'about 40 min in the Nether',
      chem: 'thc', terpene: 'eucalyptol',
      helps: ['fire_resistance', 'jump_boost'], costs: ['darkness', 'hunger'], smokeNote: '',
      harvest: [2, 4, 2, 3],
      potency: [20, 50, 25, 5], resin: [0, 0, 10, 30, 60], texture: 'sticky',
      resist: { dry: 3, over: 2, light: 4, mildew: 2 }, luck: 2, tiers: [39, 46, 14],
      soil: 'nylium', segs: ['warped_kush_crop_stage7', 'warped_kush_crop_stage11']
    },
    {
      id: 'crimson-weed', name: 'Crimson Weed', icon: 'crimson_buds', seeds: 'crimson_seeds', color: 0xE8364F,
      world: 'nether', since: '2.2', wiki: 'Strains#crimson-weed', habitat: 'wild-crimson-weed',
      habitatAlt: 'Crimson Weed hanging from nether wart blocks in a crimson forest',
      tagline: 'The one that hangs',
      about: 'It grows from the underside of a nether wart block and down, two blocks long, the way weeping vines do. Three buds a harvest, one more than any other plant. Hoglins breed on its seeds.',
      facts: ['It needs air below its tip to finish growing.', 'It grows only in the Nether; hung anywhere else it lives but never grows.'],
      wild: 'Under the canopy of crimson forests', plantOn: 'The underside of a nether wart block',
      height: 2, hangs: true, light: 'None needed', pace: 40, paceNote: 'about 40 min, Nether only',
      chem: 'thc', terpene: 'caryophyllene',
      helps: ['strength'], costs: ['glowing', 'hunger'], smokeNote: '',
      harvest: [3, 3, 2, 3],
      potency: [20, 50, 25, 5], resin: [0, 0, 20, 50, 30], texture: 'sticky',
      resist: { dry: 3, over: 2, light: 4, mildew: 2 }, luck: 2, tiers: [39, 46, 14],
      soil: 'wart', segs: ['crimson_crop_stage7', 'crimson_crop_stage11']
    },
    {
      id: 'ender-haze', name: 'Ender Haze', icon: 'ender_haze_buds', seeds: 'ender_haze_seeds', color: 0xE580FF,
      world: 'end', since: '2.2', wiki: 'Strains#ender-haze', habitat: 'wild-ender-haze',
      habitatAlt: 'Wild Ender Haze, five blocks tall, on an outer End island',
      tagline: 'Five blocks of trouble',
      about: 'The tallest plant in the mod. Break one and every enderman within 16 blocks turns on you, unless you wear a carved pumpkin, or smoked it first: Averted Gaze lets you look them in the eye.',
      facts: ['Endermen wander into its patches and loiter there.', 'A working Hydro Tray is the one thing that doubles its pace.'],
      wild: 'Outer End islands', plantOn: 'End stone, Hydro Tray',
      height: 5, light: 'Like wheat: 9 to grow', pace: 60, paceNote: 'about an hour, the same everywhere',
      chem: 'balanced', terpene: 'terpinolene',
      helps: ['speed', 'averted_gaze'], costs: ['levitation', 'hunger'], smokeNote: 'A lift of Levitation as you breathe out.',
      harvest: [2, 4, 2, 3],
      potency: [28, 50, 20, 2], resin: [5, 25, 50, 15, 5], texture: 'even',
      resist: { dry: 2, over: 1, light: 3, mildew: 3 }, luck: 0, tiers: [59, 38, 3],
      soil: 'endstone', segs: ['ender_haze_crop_stage7_bottom', 'ender_haze_crop_stage7_middle', 'ender_haze_crop_stage7_middle_mirrored', 'ender_haze_crop_stage7_middle', 'ender_haze_crop_stage7_top']
    },
    {
      id: 'echo-og', name: 'Echo OG', icon: 'echo_og_buds', seeds: 'echo_og_seeds', color: 0x29DFEB,
      world: 'deep', since: '2.2', wiki: 'Strains#echo-og', habitat: 'wild-echo-og',
      habitatAlt: 'Echo OG growing on sculk in an Ancient City',
      tagline: 'Fed on experience',
      about: 'The Ancient City’s plant, on sculk’s rules. It shuns the light and refuses bone meal: every 10 experience points make it grow a step. Ripe, it glows faintly and gives a little back.',
      facts: ['Smoked, a Warden can’t hear a single step. It can still smell you.', 'The first CBG strain: no high, no Hunger, no green-out.'],
      wild: 'Ancient Cities', plantOn: 'Sculk only',
      height: 2, light: 'Dark: 6 or less, never open sky', pace: 150, paceNote: 'about 2½ h alone, far less on experience',
      chem: 'cbg', terpene: 'borneol', glow: true,
      helps: ['hush'], costs: ['darkness'], smokeNote: 'CBG: no high, no Hunger, no green-out.',
      harvest: [2, 4, 2, 3],
      potency: [20, 50, 25, 5], resin: [15, 40, 35, 10, 0], texture: 'even',
      resist: { dry: 2, over: 2, light: 0, mildew: 1 }, luck: 2, tiers: [38, 47, 15],
      soil: 'sculk', segs: ['echo_og_crop_stage7', 'echo_og_crop_stage11']
    },
    {
      id: 'maui-wowie', name: 'Maui Wowie', icon: 'maui_wowie_buds', seeds: 'maui_wowie_seeds', color: 0xFF6F4F,
      world: 'ocean', since: '2.2', wiki: 'Strains#maui-wowie', habitat: 'field-maui-wowie',
      habitatAlt: 'Maui Wowie planted on sand under the sea, among seagrass',
      tagline: 'Grown under the sea',
      about: 'Three blocks tall, every one of them under water. A seagrass meadow is its farmland: on bare sand it crawls, in a full meadow it keeps Lemon Haze’s pace. Drowned drift to a ripe patch.',
      facts: ['Under open sky it grows at most 6 blocks deep; sea lanterns take a farm deeper.', 'A plant in water never catches powdery mildew.'],
      wild: 'Warm and lukewarm oceans', plantOn: 'Under water: sand, gravel, clay, mud',
      height: 3, light: '9, through the water', pace: 32, paceNote: 'about 32 min in a full seagrass meadow',
      chem: 'thc', terpene: 'ocimene', water: true,
      helps: ['water_breathing', 'dolphins_grace'], costs: ['mining_fatigue', 'hunger'], smokeNote: 'More buds buy a longer dive.',
      harvest: [2, 3, 4, 3],
      potency: [25, 50, 25, 0], resin: [5, 35, 45, 15, 0], texture: 'sticky',
      resist: { dry: 1, over: 4, light: 2, mildew: 4 }, luck: 0, tiers: [61, 37, 2],
      soil: 'sand', segs: ['maui_wowie_crop_stage7_bottom', 'maui_wowie_crop_stage7_middle', 'maui_wowie_crop_stage7_top']
    }
  ];

  // ---- small helpers ---------------------------------------------------------------------------------

  function hex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function icon(src, alt) { return '<img src="' + src + '" alt="' + esc(alt || '') + '" width="16" height="16">'; }
  function slot(src, cls) { return '<span class="slot' + (cls ? ' ' + cls : '') + '">' + icon(src) + '</span>'; }
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var fine = matchMedia('(hover: hover) and (pointer: fine)');

  // ---- the plant, in 3D --------------------------------------------------------------------------------
  // One block is --b wide. The world's origin is the middle of the ground block's top face (or of the
  // ceiling block's underside, for a hanging plant). A crop is two planes crossed at 45 degrees, 14.4
  // pixels of 16 wide scaled by the square root of two, sunk one pixel into its ground.

  function face(cls, tex) {
    var f = el('i', 'p3-face ' + cls);
    f.style.backgroundImage = 'url(' + P + 'soil/' + tex + '.png)';
    return f;
  }

  function cube(soil, cls) {
    var s = SOILS[soil];
    var c = el('i', 'p3-cube ' + (cls || ''));
    c.appendChild(face('p3-top', s.top));
    c.appendChild(face('p3-bottom', s.bottom || s.side));
    ['p3-front', 'p3-back', 'p3-left', 'p3-right'].forEach(function (k) { c.appendChild(face(k, s.side)); });
    return c;
  }

  function plant(s, opts) {
    opts = opts || {};
    var wrap = el('div', 'p3' + (s.hangs ? ' p3-hangs' : '') + (s.glow ? ' p3-glow' : ''));
    wrap.style.setProperty('--h', s.height);
    var world = el('div', 'p3-world');
    wrap.appendChild(world);
    world.appendChild(cube(s.soil, s.hangs ? 'p3-ceiling' : 'p3-ground'));
    s.segs.forEach(function (t, i) {
      var seg = el('i', 'p3-seg' + (s.flat ? ' p3-flat' : ''));
      seg.style.setProperty('--i', i);
      [45, -45].forEach(function (a) {
        var plane = el('i', 'p3-plane');
        plane.style.setProperty('--a', a + 'deg');
        plane.style.backgroundImage = 'url(' + P + 'plant/' + t + '.png)';
        seg.appendChild(plane);
        if (s.glow) {
          var g = el('i', 'p3-plane p3-glowplane');
          g.style.setProperty('--a', a + 'deg');
          g.style.backgroundImage = 'url(' + P + 'plant/' + t + '_glow.png)';
          seg.appendChild(g);
        }
      });
      world.appendChild(seg);
    });
    if (s.water) {
      var w = el('i', 'p3-water');
      ['p3-wf', 'p3-wb', 'p3-wl', 'p3-wr', 'p3-wt'].forEach(function (k) { w.appendChild(el('i', 'p3-wface ' + k)); });
      world.appendChild(w);
    }
    if (opts.label) wrap.setAttribute('aria-hidden', 'true');
    return wrap;
  }

  // ---- the rack --------------------------------------------------------------------------------------

  var state = { index: 0, open: false, view: 'rack', filter: 'all', lineSort: 'height', tableSort: null, tableDir: 1 };

  function packet(s, i, mini) {
    var b = el('button', 'packet' + (mini ? ' packet-mini' : ''));
    b.type = 'button';
    b.id = (mini ? 'strain-tab-' : 'strain-packet-') + s.id;
    b.dataset.index = i;
    b.dataset.world = s.world;
    b.style.setProperty('--c', hex(s.color));
    b.style.setProperty('--sky-a', WORLDS[s.world].sky[0]);
    b.style.setProperty('--sky-b', WORLDS[s.world].sky[1]);
    var no = ('0' + (i + 1)).slice(-2);
    var chem = CHEMO[s.chem];
    b.innerHTML =
      '<span class="packet-crimp" aria-hidden="true"></span>' +
      '<span class="packet-head"><span>Hempdustry Seeds</span><span>No. ' + no + '</span></span>' +
      '<span class="packet-window" aria-hidden="true"></span>' +
      '<span class="packet-name">' + esc(s.name) + '</span>' +
      (mini ? '' :
        '<span class="packet-tag">' + esc(s.tagline) + '</span>' +
        '<span class="packet-foot">' +
          '<span class="pill pill-chem pill-' + s.chem + '">' + chem.short + '</span>' +
          '<span class="pill">' + s.height + (s.height === 1 ? ' block' : ' blocks') + (s.hangs ? ', hanging' : '') + '</span>' +
          '<span class="pill">' + WORLDS[s.world].name + '</span>' +
        '</span>') +
      (s.since === '2.2' && !mini ? '<span class="packet-new">New in 2.2</span>' : '') +
      '<span class="packet-glare" aria-hidden="true"></span>';
    b.querySelector('.packet-window').appendChild(plant(s, { label: true }));
    b.setAttribute('aria-label', s.name + ': ' + s.tagline.toLowerCase() + '. ' + WORLDS[s.world].name + ', ' + chem.name + ', ' + s.height + ' blocks tall');
    if (fine.matches && !reduced.matches) tilt(b);
    return b;
  }

  // A packet leans towards the pointer and catches the light where it is; its plant turns a little.
  function tilt(card) {
    var frame = 0;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        card.style.setProperty('--rx', ((x - 0.5) * 18).toFixed(2));
        card.style.setProperty('--ry', ((0.5 - y) * 14).toFixed(2));
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        card.classList.add('is-tilting');
      });
    });
    card.addEventListener('pointerleave', function () {
      cancelAnimationFrame(frame);
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', 0);
      card.style.setProperty('--ry', 0);
    });
  }

  // ---- the back of the packet -------------------------------------------------------------------------

  function meter(values, labels, cls) {
    var total = values.reduce(function (a, b) { return a + b; }, 0) || 1;
    var bar = '<span class="meter ' + (cls || '') + '" role="img" aria-label="' +
      esc(values.map(function (v, i) { return v ? labels[i] + ' ' + (v < 1 ? 'under 1' : v) + '%' : ''; }).filter(Boolean).join(', ')) + '">';
    values.forEach(function (v, i) {
      if (!v) return;
      bar += '<span class="meter-part m' + i + '" style="flex-grow:' + (v / total * 100).toFixed(2) + '" title="' + esc(labels[i]) + ': ' + (v < 1 ? 'under 1' : v) + '%"></span>';
    });
    bar += '</span><span class="meter-key">' + values.map(function (v, i) {
      return v ? '<span><i class="k' + i + '"></i>' + esc(labels[i]) + ' <b>' + (v < 1 ? '&lt;1' : v) + '%</b></span>' : '';
    }).join('') + '</span>';
    return bar;
  }

  function pips(step) {
    var out = '<span class="pips" role="img" aria-label="' + RESIST_STEPS[step] + '">';
    for (var i = 0; i < 5; i++) out += '<i class="' + (i <= step ? 'on' : '') + '"></i>';
    return out + '</span>';
  }

  function effectList(list, kind) {
    return list.map(function (k) {
      var src = P + 'effect/' + k + '.png';
      var note = EFFECT_NOTES[k] ? '<small>' + esc(EFFECT_NOTES[k]) + '</small>' : '';
      return '<li class="fx fx-' + kind + '">' + slot(src, 'slot-fx') + '<span><b>' + esc(EFFECTS[k]) + '</b>' + note + '</span></li>';
    }).join('');
  }

  function blocksRuler(n, hangs) {
    var out = '<span class="ruler" aria-hidden="true">';
    for (var i = 0; i < 5; i++) out += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    return out + '</span>';
  }

  function detail(s, i) {
    var terp = TERPENES[s.terpene];
    var chem = CHEMO[s.chem];
    var c = hex(s.ui || s.color);
    var d = el('article', 'strain-detail');
    d.style.setProperty('--c', c);
    d.style.setProperty('--t', hex(terp.color));
    d.style.setProperty('--sky-a', WORLDS[s.world].sky[0]);
    d.style.setProperty('--sky-b', WORLDS[s.world].sky[1]);
    var prev = STRAINS[(i + STRAINS.length - 1) % STRAINS.length], next = STRAINS[(i + 1) % STRAINS.length];
    var h = s.harvest;
    var harvest = [
      [P + '../icons/' + s.icon + '.png', 'Buds', h[0]],
      [P + 'item/hemp_leaf.png', 'Leaves', h[1]],
      [P + 'item/hemp_stem.png', 'Stems', h[2]],
      [P + 'item/' + s.seeds + '.png', 'Seeds', h[3]]
    ].filter(function (x) { return x[2] > 0; }).map(function (x) {
      var n = x[2] === 0.5 ? '½' : x[2];
      return '<li>' + '<span class="slot slot-count">' + icon(x[0], x[1]) + '<b>' + n + '</b></span><small>' + x[1] + '</small></li>';
    }).join('');

    d.innerHTML =
      '<div class="sd-stage">' +
        '<img class="sd-habitat" src="' + P + 'habitat/' + s.habitat + '.webp" alt="' + esc(s.habitatAlt) + '" width="1200" height="675" decoding="async">' +
        '<div class="sd-plant"></div>' +
        '<p class="sd-drag" aria-hidden="true">Drag to turn</p>' +
        '<p class="sd-height"><b>' + s.height + '</b> ' + (s.height === 1 ? 'block' : 'blocks') + (s.hangs ? ' down' : ' tall') + '</p>' +
      '</div>' +
      '<div class="sd-copy">' +
        '<p class="sd-kicker"><span class="sd-world">' + WORLDS[s.world].name + '</span>' + (s.since === '2.2' ? '<span class="sd-new">New in 2.2</span>' : '<span>Since ' + s.since + '</span>') + '</p>' +
        '<h3 class="sd-name" id="strain-name">' + slot(P + '../icons/' + s.icon + '.png', 'slot-lg') + '<span>' + esc(s.name) + '<small>' + esc(s.tagline) + '</small></span></h3>' +
        '<p class="sd-about">' + esc(s.about) + '</p>' +
        '<dl class="sd-grow">' +
          '<div><dt>Found wild</dt><dd>' + esc(s.wild) + '</dd></div>' +
          '<div><dt>Plant on</dt><dd>' + esc(s.plantOn) + '</dd></div>' +
          '<div><dt>Height</dt><dd>' + blocksRuler(s.height) + s.height + (s.height === 1 ? ' block' : ' blocks') + (s.hangs ? ', hanging down' : '') + '</dd></div>' +
          '<div><dt>Light</dt><dd>' + esc(s.light) + '</dd></div>' +
          '<div class="sd-pace"><dt>Seed to ripe</dt><dd><span class="pace"><i style="inline-size:' + Math.min(100, s.pace / 150 * 100).toFixed(1) + '%"></i></span>' + esc(s.paceNote) + '</dd></div>' +
        '</dl>' +
        '<div class="sd-genes">' +
          '<div class="gene gene-chem"><h4>Makes</h4>' +
            '<p class="chem-name">' + chem.name + (s.noBuds ? ' <small>(no buds)</small>' : '') + '</p>' +
            '<span class="chem-bars"><span><i class="cb-thc" style="inline-size:' + chem.thc * 100 + '%"></i>THC</span><span><i class="cb-cbd" style="inline-size:' + chem.cbd * 100 + '%"></i>CBD</span><span><i class="cb-cbg" style="inline-size:' + chem.cbg * 100 + '%"></i>CBG</span></span>' +
          '</div>' +
          '<div class="gene gene-terp"><h4>Smells of</h4><p class="terp"><i class="terp-puff" aria-hidden="true"></i><b>' + terp.name + '</b><span>' + terp.smell + '</span></p></div>' +
          (s.noBuds ? '<p class="gene gene-none">No buds, so no potency, resin or tier to roll. It is grown for its stems.</p>' :
          '<div class="gene gene-wide"><h4>Potency band <span>rolled when planted</span></h4>' + meter(s.potency, BANDS, 'meter-potency') + '</div>' +
          '<div class="gene gene-wide"><h4>Resin <span>' + s.texture + ' texture: ' + ({ dry: 'pays at the sieve', sticky: 'pays at the rub, for charas', even: 'half at the sieve, half at the rub' })[s.texture] + '</span></h4>' + meter(s.resin, RESIN_STEPS, 'meter-resin') + '</div>' +
          '<div class="gene gene-wide"><h4>Buds of an untended plant <span>' + (s.luck ? 'grow luck ' + (s.luck > 0 ? '+' : '−') + Math.abs(s.luck) + ' of its own; care adds more' : 'care, light and trims add grow luck') + '</span></h4>' + meter(s.tiers, TIERS, 'meter-tier') + '</div>' +
          '<div class="gene gene-wide"><h4>Hardiness <span>the strain’s most likely step</span></h4><ul class="resist">' +
            [['dry', 'Dry ground'], ['over', 'Overwatering'], ['light', 'Losing its light'], ['mildew', 'Mildew']].map(function (r) {
              return '<li><span>' + r[1] + '</span>' + pips(s.resist[r[0]]) + '<small>' + RESIST_STEPS[s.resist[r[0]]] + '</small></li>';
            }).join('') + '</ul></div>') +
        '</div>' +
        '<div class="sd-smoke"><h4>Smoked</h4>' +
          (s.helps.length || s.costs.length ? '<ul class="fx-list">' + effectList(s.helps, 'help') + effectList(s.costs, 'cost') + '</ul>' : '') +
          (s.smokeNote ? '<p class="small">' + esc(s.smokeNote) + '</p>' : '') +
        '</div>' +
        '<div class="sd-harvest"><h4>A ripe plant gives <span>before trims, lamps and Fortune</span></h4><ul class="harvest">' + harvest + '</ul></div>' +
        '<ul class="sd-facts">' + s.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '<p class="sd-wiki"><a href="' + WIKI + s.wiki + '" target="_blank" rel="noopener noreferrer">' + esc(s.name) + ' on the wiki<span aria-hidden="true">&nbsp;&#8599;</span></a></p>' +
      '</div>' +
      '<nav class="sd-nav" aria-label="Other strains">' +
        '<button type="button" class="sd-step" data-step="-1"><span aria-hidden="true">&larr;</span> ' + slot(P + '../icons/' + prev.icon + '.png') + '<span>' + esc(prev.name) + '</span></button>' +
        '<button type="button" class="sd-step" data-step="1"><span>' + esc(next.name) + '</span>' + slot(P + '../icons/' + next.icon + '.png') + ' <span aria-hidden="true">&rarr;</span></button>' +
      '</nav>';
    var stage = d.querySelector('.sd-plant');
    stage.appendChild(plant(s));
    spinner(d.querySelector('.sd-stage'), stage.firstChild);
    return d;
  }

  // The plant on the back turns slowly, and follows a drag.
  var spin = { raf: 0, yaw: 30, vel: 0, dragging: false, target: null };
  function spinner(stage, p) {
    cancelAnimationFrame(spin.raf);
    spin.target = p.querySelector('.p3-world');
    spin.vel = 0;
    var lastX = 0, lastT = 0;
    function apply() { spin.target.style.setProperty('--yaw', spin.yaw.toFixed(2) + 'deg'); }
    function loop() {
      if (!spin.dragging) {
        if (Math.abs(spin.vel) > 0.02) { spin.yaw += spin.vel; spin.vel *= 0.95; }
        else if (!reduced.matches) spin.yaw += 0.18;
      }
      apply();
      spin.raf = requestAnimationFrame(loop);
    }
    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      spin.dragging = true; lastX = e.clientX; lastT = performance.now();
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-dragging');
    });
    stage.addEventListener('pointermove', function (e) {
      if (!spin.dragging) return;
      var dx = e.clientX - lastX, now = performance.now();
      spin.yaw += dx * 0.5;
      spin.vel = dx * 0.5 / Math.max(1, (now - lastT) / 16);
      lastX = e.clientX; lastT = now;
    });
    function end() { spin.dragging = false; stage.classList.remove('is-dragging'); }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    apply();
    loop();
  }

  // ---- the line-up and the table -------------------------------------------------------------------------

  // the strains the world filter lets through
  function shown() {
    return STRAINS.map(function (s, i) { return i; }).filter(function (i) {
      return state.filter === 'all' || STRAINS[i].world === state.filter;
    });
  }

  function lineup() {
    var wrap = el('div', 'lineup-wrap');
    var order = shown();
    var worldOrder = ['overworld', 'ocean', 'deep', 'nether', 'end'];
    if (state.lineSort === 'height') order.sort(function (a, b) { return STRAINS[a].height - STRAINS[b].height || a - b; });
    else order.sort(function (a, b) { return worldOrder.indexOf(STRAINS[a].world) - worldOrder.indexOf(STRAINS[b].world) || a - b; });
    var row = el('ol', 'lineup');
    order.forEach(function (i) {
      var s = STRAINS[i];
      var li = el('li', 'lineup-item');
      li.style.setProperty('--c', hex(s.ui || s.color));
      li.dataset.world = s.world;
      var b = el('button', 'lineup-plant');
      b.type = 'button';
      b.dataset.index = i;
      b.appendChild(plant(s, { label: true }));
      b.insertAdjacentHTML('beforeend', '<span class="lineup-name">' + esc(s.name) + '</span><span class="lineup-meta">' + s.height + (s.height === 1 ? ' block' : ' blocks') + ' · ' + WORLDS[s.world].name + '</span>');
      b.setAttribute('aria-label', s.name + ', ' + s.height + ' blocks, ' + WORLDS[s.world].name + ': open its packet');
      li.appendChild(b);
      row.appendChild(li);
    });
    wrap.appendChild(row);
    return wrap;
  }

  var COLUMNS = [
    { key: 'name', label: 'Plant', val: function (s) { return s.name; } },
    { key: 'world', label: 'World', val: function (s) { return ['overworld', 'ocean', 'deep', 'nether', 'end'].indexOf(s.world); } },
    { key: 'height', label: 'Height', val: function (s) { return s.height; } },
    { key: 'pace', label: 'Seed to ripe', val: function (s) { return s.pace; } },
    { key: 'chem', label: 'Makes', val: function (s) { return ['thc', 'balanced', 'cbd', 'cbg'].indexOf(s.chem); } },
    { key: 'terpene', label: 'Smells of', val: function (s) { return s.terpene; } },
    { key: 'smoked', label: 'Smoked', sort: false },
    { key: 'buds', label: 'Buds', val: function (s) { return s.harvest[0]; } },
    { key: 'top', label: 'Top Shelf, untended', val: function (s) { return s.tiers ? s.tiers[2] : -1; } }
  ];

  function table() {
    var wrap = el('div', 'compare-wrap');
    var order = shown();
    if (state.tableSort) {
      var col = COLUMNS.filter(function (c) { return c.key === state.tableSort; })[0];
      order.sort(function (a, b) {
        var x = col.val(STRAINS[a]), y = col.val(STRAINS[b]);
        return (x < y ? -1 : x > y ? 1 : a - b) * state.tableDir;
      });
    }
    var head = '<thead><tr>' + COLUMNS.map(function (c) {
      if (c.sort === false) return '<th scope="col">' + c.label + '</th>';
      var on = state.tableSort === c.key;
      return '<th scope="col"' + (on ? ' aria-sort="' + (state.tableDir > 0 ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-sort="' + c.key + '">' + c.label + '<span aria-hidden="true">' + (on ? (state.tableDir > 0 ? ' ↑' : ' ↓') : ' ↕') + '</span></button></th>';
    }).join('') + '</tr></thead>';
    var body = '<tbody>' + order.map(function (i) {
      var s = STRAINS[i], t = TERPENES[s.terpene];
      var fx = s.helps.map(function (k) { return '<span class="cfx cfx-help" title="' + EFFECTS[k] + '">' + icon(P + 'effect/' + k + '.png', EFFECTS[k]) + '</span>'; }).join('') +
        s.costs.map(function (k) { return '<span class="cfx cfx-cost" title="' + EFFECTS[k] + '">' + icon(P + 'effect/' + k + '.png', EFFECTS[k]) + '</span>'; }).join('');
      return '<tr style="--c:' + hex(s.ui || s.color) + ';--t:' + hex(t.color) + '">' +
        '<th scope="row"><button type="button" class="compare-name" data-index="' + i + '">' + slot(P + '../icons/' + s.icon + '.png') + '<span>' + esc(s.name) + '</span></button></th>' +
        '<td>' + WORLDS[s.world].name + '</td>' +
        '<td><span class="ruler ruler-sm" aria-hidden="true">' + new Array(s.height + 1).join('<i class="on"></i>') + '</span>' + s.height + (s.hangs ? ' ↓' : '') + '</td>' +
        '<td>' + (s.pace >= 60 ? (s.pace / 60).toString().replace('.5', '½') + ' h' : s.pace + ' min') + '</td>' +
        '<td><span class="pill pill-chem pill-' + s.chem + '">' + CHEMO[s.chem].short + '</span></td>' +
        '<td><span class="terp-dot"></span>' + t.name + '</td>' +
        '<td><span class="compare-fx">' + (fx || '<span class="muted">not smoked</span>') + '</span></td>' +
        '<td>' + (s.harvest[0] || '—') + '</td>' +
        '<td>' + (s.tiers ? (s.tiers[2] < 1 ? '&lt;1' : s.tiers[2]) + '%' : '—') + '</td>' +
        '</tr>';
    }).join('') + '</tbody>';
    wrap.innerHTML = '<table class="compare"><caption class="sr-only">Every plant side by side</caption>' + head + body + '</table>';
    return wrap;
  }

  // ---- putting it on the page ------------------------------------------------------------------------------

  var views = root.querySelector('.strain-views');
  var panes = {
    rack: root.querySelector('[data-view="rack"]'),
    lineup: root.querySelector('[data-view="lineup"]'),
    table: root.querySelector('[data-view="table"]')
  };
  var filters = root.querySelector('.strain-filters');
  var rack = el('div', 'rack');
  rack.setAttribute('role', 'list');
  var focus = el('div', 'focus');
  focus.hidden = true;
  var strip = el('div', 'focus-strip');
  strip.setAttribute('role', 'tablist');
  strip.setAttribute('aria-label', 'Strains');
  var close = el('button', 'focus-close', '<span aria-hidden="true">&#8862;</span> All packets');
  close.type = 'button';
  var panel = el('div', 'focus-panel');
  panel.setAttribute('role', 'tabpanel');
  panel.id = 'strain-panel';
  panel.tabIndex = -1;
  var bar = el('div', 'focus-bar');
  bar.appendChild(close);
  bar.appendChild(strip);
  focus.appendChild(bar);
  focus.appendChild(panel);
  panes.rack.appendChild(rack);
  panes.rack.appendChild(focus);

  STRAINS.forEach(function (s, i) {
    var holder = el('div', 'rack-hook');
    holder.setAttribute('role', 'listitem');
    holder.dataset.world = s.world;
    holder.appendChild(packet(s, i, false));
    rack.appendChild(holder);
    var tab = packet(s, i, true);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'strain-panel');
    tab.removeAttribute('aria-label');
    tab.title = s.name;
    strip.appendChild(tab);
  });

  // a few counts for the filter chips
  filters.querySelectorAll('[data-filter]').forEach(function (b) {
    var f = b.dataset.filter;
    var n = f === 'all' ? STRAINS.length : STRAINS.filter(function (s) { return s.world === f; }).length;
    b.insertAdjacentHTML('beforeend', ' <span class="chip-n">' + n + '</span>');
  });

  function transition(fn, dir) {
    if (!document.startViewTransition || reduced.matches) { fn(); return; }
    document.documentElement.dataset.strainDir = dir > 0 ? 'next' : dir < 0 ? 'prev' : 'open';
    var t = document.startViewTransition(fn);
    t.finished.finally(function () {
      delete document.documentElement.dataset.strainDir;
      // a name is lent to one packet for one move; two at once would cancel the next
      rack.querySelectorAll('.packet-window').forEach(function (w) { w.style.viewTransitionName = ''; });
    });
  }

  function show(i, opts) {
    opts = opts || {};
    var dir = opts.dir || 0;
    var s = STRAINS[i];
    var draw = function () {
      state.index = i;
      state.open = true;
      rack.hidden = true;
      filters.hidden = true;
      focus.hidden = false;
      panel.replaceChildren(detail(s, i));
      panel.setAttribute('aria-labelledby', 'strain-tab-' + s.id);
      strip.querySelectorAll('.packet').forEach(function (t) {
        var on = +t.dataset.index === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.style.viewTransitionName = '';
      });
      rack.querySelectorAll('.packet').forEach(function (p) { p.style.viewTransitionName = ''; });
    };
    if (!state.open && opts.from) {
      // the packet you picked becomes the back you read
      opts.from.querySelector('.packet-window').style.viewTransitionName = 'strain-stage';
    }
    transition(draw, state.open ? dir : 0);
    var tab = strip.querySelector('[data-index="' + i + '"]');
    if (tab) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced.matches ? 'auto' : 'smooth' });
    if (opts.scroll) panes.rack.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    if (opts.focusTab && tab) tab.focus({ preventScroll: true });
    if (opts.hash !== false) history.replaceState(null, '', '#strain-' + s.id);
  }

  function shut() {
    if (!state.open) return;
    var i = state.index;
    transition(function () {
      state.open = false;
      focus.hidden = true;
      rack.hidden = false;
      filters.hidden = false;
      cancelAnimationFrame(spin.raf);
      panel.replaceChildren();
      // the back you were reading folds into its packet again, and the packet takes the focus
      var p = rack.querySelector('[data-index="' + i + '"]');
      if (p) {
        p.querySelector('.packet-window').style.viewTransitionName = 'strain-stage';
        p.focus({ preventScroll: true });
        p.scrollIntoView({ block: 'nearest' });
      }
    }, 0);
    history.replaceState(null, '', '#strains');
  }

  function setView(v) {
    state.view = v;
    views.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.show === v ? 'true' : 'false'); });
    Object.keys(panes).forEach(function (k) { panes[k].hidden = k !== v; });
    if (v === 'lineup') drawLineup();
    if (v === 'table') drawTable();
    if (v !== 'rack') cancelAnimationFrame(spin.raf);
    else if (state.open) show(state.index, { hash: false });
  }

  function drawLineup() { panes.lineup.querySelector('.lineup-wrap') && panes.lineup.querySelector('.lineup-wrap').remove(); panes.lineup.appendChild(lineup()); }
  function drawTable() { panes.table.replaceChildren(table()); }

  rack.addEventListener('click', function (e) {
    var p = e.target.closest('.packet');
    if (p) show(+p.dataset.index, { from: p });
  });
  strip.addEventListener('click', function (e) {
    var p = e.target.closest('.packet');
    if (p && +p.dataset.index !== state.index) show(+p.dataset.index, { dir: +p.dataset.index > state.index ? 1 : -1 });
  });
  strip.addEventListener('keydown', function (e) {
    var k = e.key, i = state.index, n = STRAINS.length;
    var to = k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i + n - 1) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    show(to, { dir: to > i ? 1 : -1, focusTab: true });
  });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('.sd-step');
    if (!b) return;
    var n = STRAINS.length, step = +b.dataset.step;
    show((state.index + step + n) % n, { dir: step });
  });
  close.addEventListener('click', shut);
  focus.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });

  // swipe between strains on the plant itself is a turn; on the copy it moves to the next one
  (function () {
    var x0 = null, y0 = 0;
    panel.addEventListener('touchstart', function (e) {
      if (e.target.closest('.sd-stage')) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    panel.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        var n = STRAINS.length, step = dx < 0 ? 1 : -1;
        show((state.index + step + n) % n, { dir: step });
      }
      x0 = null;
    }, { passive: true });
  })();

  views.addEventListener('click', function (e) {
    var b = e.target.closest('[data-show]');
    if (b) setView(b.dataset.show);
  });

  filters.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filter]');
    if (!b) return;
    state.filter = b.dataset.filter;
    filters.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    var go = function () {
      rack.querySelectorAll('.rack-hook').forEach(function (h) { h.hidden = !(state.filter === 'all' || h.dataset.world === state.filter); });
      if (state.view === 'lineup') drawLineup();
      if (state.view === 'table') drawTable();
    };
    transition(go, 0);
  });

  panes.lineup.addEventListener('click', function (e) {
    var sortB = e.target.closest('[data-line-sort]');
    if (sortB) {
      state.lineSort = sortB.dataset.lineSort;
      panes.lineup.querySelectorAll('[data-line-sort]').forEach(function (x) { x.setAttribute('aria-pressed', x === sortB ? 'true' : 'false'); });
      transition(drawLineup, 0);
      return;
    }
    var b = e.target.closest('.lineup-plant');
    if (b) { setView('rack'); show(+b.dataset.index, { scroll: true }); }
  });

  panes.table.addEventListener('click', function (e) {
    var sortB = e.target.closest('[data-sort]');
    if (sortB) {
      var k = sortB.dataset.sort;
      if (state.tableSort === k) state.tableDir = -state.tableDir; else { state.tableSort = k; state.tableDir = 1; }
      drawTable();
      var again = panes.table.querySelector('[data-sort="' + k + '"]');
      if (again) again.focus();
      return;
    }
    var n = e.target.closest('.compare-name');
    if (n) { setView('rack'); show(+n.dataset.index, { scroll: true }); }
  });

  // swap the plain list for the explorer
  var plain = document.querySelector('[data-strains-static]');
  if (plain) plain.hidden = true;
  root.hidden = false;
  setView('rack');

  // a link to #strain-<id> opens that packet
  function fromHash() {
    var m = /^#strain-([a-z-]+)$/.exec(location.hash);
    if (!m) return;
    for (var i = 0; i < STRAINS.length; i++) {
      if (STRAINS[i].id === m[1]) {
        if (state.view !== 'rack') setView('rack');
        show(i, { hash: false });
        requestAnimationFrame(function () { panes.rack.scrollIntoView({ block: 'start' }); });
        return;
      }
    }
  }
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
