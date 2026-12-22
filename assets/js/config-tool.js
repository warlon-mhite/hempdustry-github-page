// Config builder for the "For servers and modpacks" section. Three steps: the game (where, Minecraft, mod version),
// the changes (ready-made ones, then one topic at a time) and the file, with where it goes.
//
// KEYS mirrors HempdustryConfig.java: a key, default or range that changes in the mod changes here too. Every release
// fits one of four sets, so a key only says which it is in: 2.0; 2.1, which added creepersSeekHemp; 2.1 on 26.2 and
// 26.3, which had mildew first; 2.2, which added the rest and gave each player's own choices a file of their own,
// hempdustry-client.json. Defaults and ranges have never changed.
//
// The file holds only what differs from the defaults, since the mod fills the rest in itself. Below a laptop's width
// the builder waits behind a button, and is only drawn once that is pressed. Without JavaScript the static "hemp
// only" card stays.
(function () {
  'use strict';
  const mount = document.querySelector('[data-cfg-tool]');
  if (!mount) return;

  // ---- the releases, newest first ----
  const GAMES = {
    '26.3': ['2.2.0', '2.1.2', '2.1.1', '2.1.0'],
    '1.21.11': ['2.2.0', '2.1.2', '2.1.1', '2.1.0', '2.0.3', '2.0.2', '2.0.1-beta'],
    '1.21.1': ['2.2.1', '2.2.0', '2.1.2', '2.1.1', '2.1.0', '2.0.3', '2.0.2', '2.0.1-beta'],
    '26.2': ['2.1.2', '2.1.1', '2.1.0'],
    '26.1.2': ['2.1.2', '2.1.1'],
    '1.20.1': ['2.1.2', '2.1.1'],
    '1.18.2': ['2.1.0'],
    '1.16.5': ['2.1.0']
  };
  const game = { where: 'solo', mc: '26.3', mod: '2.2.0' };
  const line = () => +game.mod.slice(0, 3);
  const is22 = () => line() >= 2.2;
  const is20 = () => line() < 2.1;
  // On 2.2 a player's own choices are read from hempdustry-client.json; only a modpack still sets them in the main file.
  const ownFile = () => is22() && game.where === 'solo';

  // ---- the keys ----
  const MAX_TIME = 32000;
  const since21 = () => line() >= 2.1;
  const mildewed = () => is22() || (line() === 2.1 && (game.mc === '26.2' || game.mc === '26.3'));
  const sw = more => Object.assign({ type: 'bool', def: true }, more);
  const dec = (def, min, max) => ({ type: 'dec', def, min, max });
  const int = (def, min, max) => ({ type: 'int', def, min, max });
  const KEYS = {
    'client.animations': { type: 'choice', def: 'auto', options: ['auto', 'vanilla', 'off'], on: is22 },
    'client.biomeTintStrength': dec(0.35, 0, 1),
    'client.fanPuffs': sw({ on: is22 }),
    'client.ripeAroma': sw(),
    'client.terpenePuffs': sw({ on: is22 }),
    'client.updateCheck': sw(),
    'effects.cooldownMultiplier': dec(1, 0, 10),
    'effects.debuffs': sw(),
    'effects.durationMultiplier': dec(1, 0.05, 10),
    'effects.enabled': sw({ rule: 'effects' }),
    'effects.greenOut': sw({ rule: 'green_outs' }),
    'effects.greenOutChanceMultiplier': dec(1, 0, 100),
    'effects.maxBuffLevel': int(2, 1, 10),
    'effects.maxLevel': int(4, 1, 10),
    'effects.munchies': sw(),
    'effects.nausea': sw(),
    'effects.onsetMultiplier': dec(1, 0.05, 10),
    'world.creepersSeekHemp': sw({ on: since21, rule: 'mobs_drawn_to_hemp' }),
    'world.cropGrowthMultiplier': dec(1, 0.05, 20),
    'world.machineSpeedMultiplier': dec(1, 0.05, 20),
    'world.mildew': sw({ on: mildewed, rule: 'mildew' }),
    'world.plantStress': sw({ on: is22, rule: 'plant_stress' }),
    'infuser.fullTimeTicks': int(18000, 40, MAX_TIME),
    'infuser.minTimeTicks': int(6000, 20, MAX_TIME - 20),
    'loot.archaeologySeeds': sw({ on: is22 }),
    'loot.barterSeeds': sw({ on: is22 }),
    'loot.chanceMultiplier': dec(1, 0, 10),
    'loot.chestBuds': sw({ on: is22 }),
    'loot.chestSeeds': sw({ on: is22 }),
    'loot.discs': sw({ on: is22 }),
    'loot.enabled': sw(),
    'loot.fisherBait': sw({ on: is22 }),
    'loot.fishingJunk': sw({ on: is22 }),
    'loot.grassSeeds': sw({ on: is22 }),
    'loot.shipwreckFiber': sw({ on: is22 })
  };
  const MIN = 'infuser.minTimeTicks', FULL = 'infuser.fullTimeTicks';
  const IDS = Object.keys(KEYS);
  const isClient = id => id.startsWith('client.');

  const state = {};
  const reset = ids => ids.forEach(id => { state[id] = KEYS[id].def; });
  reset(IDS);

  // The version picked has the key, whoever would read it.
  const exists = id => !KEYS[id].on || KEYS[id].on();
  // It has it, and the game picked reads it: a server never reads the players' own choices.
  const live = id => exists(id) && !(isClient(id) && game.where === 'server');
  const differs = id => state[id] !== KEYS[id].def;
  const changed = id => live(id) && differs(id);

  // Pulls a value into its range the way the mod does, the Infuser's full simmer after its earliest take-out.
  function setValue(id, v) {
    const k = KEYS[id];
    if (typeof v !== 'number') { state[id] = v; return; }
    v = Math.min(k.max, Math.max(id === FULL ? state[MIN] + 20 : k.min, v));
    state[id] = k.type === 'int' ? Math.trunc(v) : +v.toFixed(3);
    if (id === MIN && state[FULL] < state[MIN] + 20) state[FULL] = state[MIN] + 20;
  }

  // ---- how a value is said ----
  const n = (v, digits) => String(+v.toFixed(digits === undefined ? 3 : digits));
  const as = (v, word) => (v === 0.5 ? 'half as ' : v === 2 ? 'twice as ' : n(v) + '× as ') + word;
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  const clock = t => {
    const s = Math.round(t / 20), m = Math.floor(s / 60), r = s % 60;
    return (m ? m + ' min' : '') + (m && r ? ' ' : '') + (r || !m ? r + ' s' : '');
  };
  const speed = [[0.5, '½×'], [1, 'Normal'], [2, '2×'], [3, '3×'], [5, '5×']];

  // ---- the topics ----
  // key: what a row sets. needs: switches that have to be on for it to do anything (it hides without them). picks: the
  // buttons of a number, with "Other" for the rest. say: a line under them. sum: the change in the list by the file.
  const loot = (key, name, help, sum) => ({ key: 'loot.' + key, name, help, sum, needs: ['loot.enabled'], small: true });
  const TOPICS = [
    { id: 'effects', title: 'Highs', icon: 'indica_spliff', rows: [
      { key: 'effects.enabled', name: 'Effects from smoking and edibles', sum: 'No highs: smoking and edibles do nothing',
        help: 'Off, hemp gets nobody high. The farming, the building and the food all stay.' },
      { key: 'effects.debuffs', name: 'Bad effects', needs: ['effects.enabled'], sum: 'No bad effects, and no green-outs',
        help: 'Hunger, nausea, slowness and the like. Off, a high only does good, and nobody greens out.' },
      // 2.0 rolls a green-out without asking the master switch.
      { key: 'effects.greenOut', name: 'Green-outs', needs: () => is20() ? ['effects.debuffs'] : ['effects.enabled', 'effects.debuffs'], sum: 'Nobody greens out',
        help: () => 'Too much in one go can turn a high against you. One bud alone never does.' + (is20() ? ' On 2.0, switch this off too when you switch the effects off.' : '') },
      { key: 'effects.greenOutChanceMultiplier', name: 'How often people green out', needs: () => is20() ? ['effects.debuffs', 'effects.greenOut'] : ['effects.enabled', 'effects.debuffs', 'effects.greenOut'],
        picks: [[0.5, '½×'], [1, 'Normal'], [2, '2×'], [5, '5×']], sum: v => v === 0 ? 'Green-outs never happen' : 'Green-outs are ' + as(v, 'likely') },
      { key: 'effects.nausea', name: 'Nausea', needs: ['effects.enabled', 'effects.debuffs'], sum: 'No nausea',
        help: 'Off, the screen never wobbles, which helps with motion sickness.' },
      { key: 'effects.munchies', name: 'Munchies', needs: ['effects.enabled', 'effects.debuffs'], sum: 'No munchies',
        help: 'Off, a high never gives Hunger.' },
      { key: 'effects.maxBuffLevel', name: 'Strongest good effect', needs: ['effects.enabled'],
        help: 'Speed, Haste, Absorption and so on. Raise it for a pack full of strong gear.', picks: [[1, 'I'], [2, 'II'], [3, 'III'], [4, 'IV']],
        say: v => v > state['effects.maxLevel'] ? 'Held at ' + ROMAN[state['effects.maxLevel']] + ' by the next setting.' : '', sum: v => 'Good effects go up to level ' + ROMAN[v] },
      { key: 'effects.maxLevel', name: 'Strongest effect of any kind', needs: ['effects.enabled'],
        help: 'Good and bad ones alike. Lower it to keep PvP fair.', picks: [[1, 'I'], [2, 'II'], [3, 'III'], [4, 'IV']], sum: v => 'No effect goes past level ' + ROMAN[v] },
      { key: 'effects.durationMultiplier', name: 'How long a high lasts', needs: ['effects.enabled'], picks: speed.slice(0, 4), sum: v => 'Highs last ' + as(v, 'long') },
      { key: 'effects.onsetMultiplier', name: 'How long edibles take to kick in', needs: ['effects.enabled'], picks: speed.slice(0, 3), sum: v => 'Edibles take ' + as(v, 'long') + ' to kick in' },
      { key: 'effects.cooldownMultiplier', name: 'Wait between two smokes', help: 'The forced break after a green-out changes with it.',
        picks: [[0, 'None'], [0.5, '½×'], [1, 'Normal'], [2, '2×']], sum: v => v === 0 ? 'No wait between two smokes' : 'The wait between two smokes is ' + as(v, 'long') }
    ] },
    { id: 'growing', title: 'Growing', icon: 'grow_pot', rows: [
      { key: 'world.cropGrowthMultiplier', name: 'How fast hemp grows', help: 'In fields, Grow Pots and Hydro Trays.', picks: speed, sum: v => 'Hemp grows ' + as(v, 'fast') },
      { key: 'world.mildew', name: 'Powdery mildew', sum: 'No powdery mildew',
        help: () => (is22() ? 'A plant disease: rare in the open, more likely under glass or a roof.' : 'A plant disease that hemp under a roof can catch.') + ' Off, sick plants get better.' },
      { key: 'world.plantStress', name: 'Plant stress', sum: 'No plant stress',
        help: 'Too much water or feed, dry ground or a lost lamp makes flowering hemp put seeds in its own buds. Off, it never does.' },
      { key: 'world.creepersSeekHemp', name: () => is22() ? 'Mobs drawn to hemp' : 'Creepers drawn to hemp', sum: () => is22() ? 'No mobs drawn to hemp' : 'No creepers in hemp fields',
        help: () => is22() ? 'Creepers come to grown fields, an opened stash and loose buds. Endermen come to Ender Haze, drowned to Maui Wowie.' : 'Now and then a creeper lurks in a grown field under the open sky.' }
    ] },
    { id: 'machines', title: 'Machines', icon: 'infuser_front', rows: [
      { key: 'world.machineSpeedMultiplier', name: 'How fast the machines work', help: () => is20() ? 'The Decarboxylator.' : 'The Decarboxylator and the Hemp Press.', picks: speed,
        say: v => 'A tray decarbs in ' + n(25 / v, 1) + ' s' + (is20() ? '.' : ', an item is pressed in ' + n(10 / v, 1) + ' s.'), sum: v => 'Machines work ' + as(v, 'fast') },
      { key: FULL, keys: [MIN, FULL], type: 'infuser', name: 'How long the Infuser simmers', help: 'You can take a batch out early, but only a full simmer makes Perfect cannabutter.',
        picks: [[1, 'Normal'], [2, '2× faster'], [4, '4× faster']], sum: () => 'The Infuser simmers for ' + clock(state[FULL]) + ', at least ' + clock(state[MIN]) }
    ] },
    { id: 'loot', title: 'Loot', icon: 'industrial_hemp_seeds', rows: [
      { key: 'loot.enabled', name: 'Hemp in the world’s loot', sum: 'Nothing from the mod in loot',
        help: 'Seeds in grass and chests, music discs in dungeons, hemp in shipwrecks. Off, there are only the wild plants to find.' },
      { key: 'loot.chanceMultiplier', name: 'How often it turns up', needs: ['loot.enabled'], help: 'A few rare finds keep their own odds.',
        picks: [[0.5, '½×'], [1, 'Normal'], [2, '2×'], [5, '5×']], sum: v => v === 0 ? 'Loot by chance never turns up' : 'Loot turns up ' + as(v, 'often') },
      loot('grassSeeds', 'Seeds from grass', 'Tall grass and large ferns', 'No seeds from grass'),
      loot('chestSeeds', 'Seeds in chests', 'The way to most strains that grow wild in one place only', 'No seeds in chests'),
      loot('chestBuds', 'Buds in treasure', 'Ancient Cities, bastions, shipwrecks, buried treasure', 'No buds in treasure'),
      loot('archaeologySeeds', 'Seeds from digging', 'Brushed sand and gravel, and sniffers', 'No seeds from digging'),
      loot('barterSeeds', 'Seeds from piglins', 'Nether seeds, for gold', 'No seeds from piglins'),
      loot('shipwreckFiber', 'Fibre in shipwrecks', 'Hemp fibre and canvas', 'No fibre in shipwrecks'),
      loot('fisherBait', 'Seeds in a fisher’s chest', 'Toasted ones, in villages', 'No seeds in a fisher’s chest'),
      loot('fishingJunk', 'Fibre from fishing', 'Among the junk', 'No fibre from fishing'),
      loot('discs', 'Music discs', 'Dungeons and mansions. Creepers still drop them', 'No music discs in chests')
    ] },
    { id: 'looks', title: 'Looks', icon: 'spyglass',
      intro: () => ownFile() ? 'These are yours alone, and go in a second file.' : is22() ? 'What your players start with. Each of them can change it afterwards.' : game.where === 'pack' ? 'Each player’s game reads these from its own copy of the file.' : '',
      rows: [
        { key: 'client.updateCheck', name: 'Tell me about updates', sum: 'No message about updates', help: 'One line in chat when a newer Hempdustry is out. In a modpack, turn it off: players can’t take the update on their own.' },
        { key: 'client.animations', name: 'Smoking animations', help: 'Automatic matches Not Enough Animations or Fresh Animations if you have one of them.',
          picks: [['auto', 'Automatic'], ['vanilla', 'Vanilla style'], ['off', 'Off']], sum: v => v === 'off' ? 'No smoking animations' : 'Smoking animations in vanilla’s style' },
        { key: 'client.biomeTintStrength', name: 'Hemp takes on the colour of the grass', help: 'So that a plant fits its biome.', percent: true,
          picks: [[0, 'Not at all'], [0.35, 'Normal'], [1, 'Fully']], sum: v => v === 0 ? 'Hemp keeps its own colour everywhere' : 'Hemp takes ' + n(v * 100, 1) + '% of the grass colour' },
        { key: 'client.ripeAroma', name: 'Wisps over ripe plants', sum: 'No wisps over ripe plants' },
        { key: 'client.fanPuffs', name: 'Puffs of air from a Grow Fan', sum: 'No puffs from Grow Fans', help: 'Only the look. The fan blows either way.' },
        { key: 'client.terpenePuffs', name: 'Puff from an opened Stash Jar', sum: 'No puff from Stash Jars', help: 'Only the look. The smell gets out either way.' }
      ] }
  ];
  const ROWS = [];
  TOPICS.forEach(t => t.rows.forEach(r => { r.topic = t; r.keys = r.keys || [r.key]; ROWS.push(r); }));
  const get = v => typeof v === 'function' ? v() : v;
  const rowChanged = r => r.keys.some(changed);
  const rowShown = r => live(r.key) && (get(r.needs) || []).every(id => state[id]);

  // Named as on the wiki's Server Guide, whose presets they are. They combine, and a second press takes one back.
  const PRESETS = [
    { name: 'Hemp only', icon: 'hemp_fiber', say: 'No highs, just farming and building', set: { 'effects.enabled': false, 'effects.greenOut': false } },
    { name: 'No green-outs', icon: 'indica_buds', say: 'Smoke as much as you like', set: { 'effects.greenOut': false } },
    { name: 'No nausea', icon: 'hemp_milk_bucket', say: 'The screen never wobbles', set: { 'effects.nausea': false } },
    { name: 'Easy growing', icon: 'hygrometer', say: () => is22() ? 'No mildew, no plant stress' : 'No mildew', set: { 'world.mildew': false, 'world.plantStress': false } },
    { name: 'Fast farming', icon: 'grow_lamp', say: 'Plants and machines twice as fast', set: { 'world.cropGrowthMultiplier': 2, 'world.machineSpeedMultiplier': 2, [MIN]: 3000, [FULL]: 9000 } },
    { name: 'No creepers in fields', icon: 'gunpowder', say: () => is22() ? 'Nor any other mob after your hemp' : 'They leave your hemp alone', set: { 'world.creepersSeekHemp': false } },
    { name: 'No loot', icon: 'industrial_hemp_seeds', say: 'Hemp only from wild plants', set: { 'loot.enabled': false } },
    { name: 'For a modpack', icon: 'knowledge_book', say: 'No update message for your players', where: 'pack', set: { 'client.updateCheck': false } }
  ];
  const presetKeys = p => Object.keys(p.set).filter(live);
  const presetShown = p => (!p.where || p.where === game.where) && presetKeys(p).length > 0;
  const presetOn = p => presetKeys(p).every(id => state[id] === p.set[id]);

  // ---- the files ----
  // In the order the mod writes them: these sections, and the keys of each in alphabetical order.
  const SECTIONS = ['client', 'effects', 'world', 'infuser', 'loot'];
  function files() {
    const main = {}, own = {};
    SECTIONS.forEach(sid => {
      let ids = IDS.filter(id => id.startsWith(sid + '.') && changed(id));
      // The Infuser's two times go together, so the file says what its grading will read.
      if (sid === 'infuser' && ids.length) ids = [FULL, MIN];
      if (!ids.length) return;
      const o = {};
      ids.sort().forEach(id => { o[id.slice(sid.length + 1)] = state[id]; });
      (sid === 'client' && ownFile() ? own : main)[sid] = o;
    });
    const out = [];
    if (Object.keys(main).length) out.push({ name: 'hempdustry.json', data: main });
    if (Object.keys(own).length) out.push({ name: 'hempdustry-client.json', data: own });
    return out;
  }
  // JSON as the mod writes it: two spaces, and a decimal always with its point (1.0, not 1).
  const fileText = data => '{\n' + Object.entries(data).map(([sid, sec]) => '  "' + sid + '": {\n' + Object.entries(sec).map(([key, v]) =>
    '    "' + key + '": ' + (KEYS[sid + '.' + key].type === 'dec' && Number.isInteger(v) ? v.toFixed(1) : JSON.stringify(v))).join(',\n') + '\n  }').join(',\n') + '\n}\n';
  const paint = t => t.replace(/"([^"]+)":/g, '<span class="k">"$1"</span>:').replace(/: ([^,\n{]+)/g, ': <span class="v">$1</span>');

  // ---- a file someone already has ----
  // Known keys are taken and pulled into range; what was left out is told.
  function load(datas) {
    const told = { taken: 0, moved: [], unknown: [], wrong: [], old: false };
    const onlyClient = d => Object.keys(d).filter(s => s !== '_comment').join() === 'client';
    // The main file first: it starts everything over, and a player's own file then only sets their own choices.
    datas.sort((a, b) => onlyClient(a) - onlyClient(b)).forEach(data => {
      const own = onlyClient(data);
      const entries = [];
      Object.entries(data).forEach(([sid, sec]) => {
        if (sid === '_comment') return;
        if (!SECTIONS.includes(sid) || !sec || typeof sec !== 'object' || Array.isArray(sec)) { told.unknown.push(sid); return; }
        Object.entries(sec).forEach(([key, v]) => { if (key !== '_comment') entries.push([sid + '.' + key, v]); });
      });
      // The client section 2.2 keeps in the main file says nothing about a game that has its own file. 2.1's does.
      const stale = !own && ownFile() && entries.some(([id]) => isClient(id) && KEYS[id] && KEYS[id].on);
      reset(IDS.filter(id => own ? isClient(id) : !(stale && isClient(id))));
      // The earliest take-out goes first, so the full simmer is checked against the new one.
      entries.sort((a, b) => (a[0] === FULL) - (b[0] === FULL)).forEach(([id, v]) => {
        const k = Object.prototype.hasOwnProperty.call(KEYS, id) && KEYS[id];
        if (!k) { told.unknown.push(id); return; }
        if (stale && isClient(id)) { if (v !== k.def) told.old = true; return; }
        const ok = k.type === 'bool' ? typeof v === 'boolean' : k.type === 'choice' ? k.options.includes(v) : typeof v === 'number';
        if (!ok) { told.wrong.push(id); return; }
        setValue(id, v);
        if (state[id] !== v) told.moved.push(id);
        told.taken++;
      });
    });
    return told;
  }

  // ---- the page ----
  const el = (tag, attrs, html) => {
    const e = document.createElement(tag);
    if (attrs) Object.entries(attrs).forEach(([a, v]) => { if (v !== undefined && v !== null && v !== false) e.setAttribute(a, v === true ? '' : v); });
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const pixel = icon => '<img src="assets/icons/' + icon + '.png" alt="" width="16" height="16">';
  const idOf = r => 'cfg-' + r.key.replace('.', '-');
  const show = (e, on) => { if (e.hidden === on) e.hidden = !on; };
  const put = (e, html) => { if (e.cfgHtml !== html) { e.cfgHtml = html; e.innerHTML = html; } };

  let build = function () {
    build = () => {};
    const tool = mount.querySelector('.cfg-tool');
    const paints = [];
    let topic = TOPICS[0], opened = false;

    // -- 1. the game --
    const setup = el('div', { class: 'cfg-setup' },
      '<h4 class="cfg-step"><b>1</b> Your game</h4><div class="cfg-setup-row">' +
      '<fieldset class="cfg-field cfg-where"><legend>Where do you play?</legend><div class="cfg-picks">' +
      [['solo', 'My own world'], ['server', 'My server'], ['pack', 'A modpack I make']].map(([v, t]) =>
        '<label><input type="radio" name="cfg-where" value="' + v + '"' + (v === game.where ? ' checked' : '') + '><span>' + t + '</span></label>').join('') +
      '</div></fieldset>' +
      '<div class="cfg-field"><label for="cfg-mc">Minecraft</label><select id="cfg-mc" class="cfg-select">' + Object.keys(GAMES).map(v => '<option>' + v + '</option>').join('') + '</select></div>' +
      '<div class="cfg-field"><label for="cfg-mod">Hempdustry</label><select id="cfg-mod" class="cfg-select"></select></div>' +
      '<button type="button" class="cfg-textbtn cfg-have" aria-expanded="false" aria-controls="cfg-import">I already have a config file</button></div>' +
      '<p class="cfg-tip">Not sure which version? The mod’s file name ends with both: <code></code></p>' +
      '<div class="cfg-import" id="cfg-import" hidden><p>Open it to carry on from your settings. It stays on your computer.</p>' +
      '<div class="cfg-import-row"><input type="file" id="cfg-open" accept=".json,application/json" multiple><label for="cfg-open" class="button">Choose the file</label>' +
      '<details><summary>Or paste what’s in it</summary><textarea rows="5" spellcheck="false" aria-label="What’s in your config file"></textarea><button type="button" class="button">Use this</button></details></div></div>' +
      '<p class="cfg-import-note" role="status"></p>');
    const mcPick = setup.querySelector('#cfg-mc'), modPick = setup.querySelector('#cfg-mod');
    const fillMods = () => { modPick.innerHTML = GAMES[game.mc].map((v, i) => '<option value="' + v + '">' + v + (i ? '' : ' (newest)') + '</option>').join(''); modPick.value = game.mod; };
    fillMods();
    setup.querySelectorAll('[name="cfg-where"]').forEach(r => r.addEventListener('change', () => { game.where = r.value; render(); }));
    mcPick.addEventListener('change', () => {
      const newest = game.mod === GAMES[game.mc][0];
      game.mc = mcPick.value;
      if (newest || !GAMES[game.mc].includes(game.mod)) game.mod = GAMES[game.mc][0];
      fillMods();
      render();
    });
    modPick.addEventListener('change', () => { game.mod = modPick.value; render(); });
    const tip = setup.querySelector('.cfg-tip code');
    paints.push(() => { tip.textContent = '…-' + game.mod + '+' + game.mc + '.jar'; });

    const importer = setup.querySelector('.cfg-import'), note = setup.querySelector('.cfg-import-note'), have = setup.querySelector('.cfg-have');
    have.addEventListener('click', () => {
      importer.hidden = !importer.hidden;
      have.setAttribute('aria-expanded', String(!importer.hidden));
    });
    function take(texts) {
      let datas;
      try { datas = texts.map(t => JSON.parse(t.replace(/^﻿/, ''))); } catch (e) {
        note.textContent = 'There’s a typo in that file, so it can’t be read. Look for a missing comma, quote or bracket.';
        return;
      }
      if (!datas.length || datas.some(d => !d || typeof d !== 'object' || Array.isArray(d))) { note.textContent = 'That doesn’t look like a Hempdustry config file.'; return; }
      const told = load(datas);
      if (!told.taken && !told.old) { note.textContent = 'There are no Hempdustry settings in that file.'; render(); return; }
      opened = true;
      const count = IDS.filter(changed).length;
      note.textContent = 'Opened. ' + (count ? count + (count === 1 ? ' setting differs' : ' settings differ') + ' from normal.' : 'Everything in it is at its normal value.') +
        (told.moved.length ? ' Outside its limits, so moved to the nearest one: ' + told.moved.join(', ') + '.' : '') +
        (told.wrong.length ? ' Not a value the mod can read, so back to normal: ' + told.wrong.join(', ') + '.' : '') +
        (told.unknown.length ? ' Not a setting of the mod, so left out: ' + told.unknown.join(', ') + '.' : '') +
        (told.old ? ' Your own looks are in hempdustry-client.json since 2.2: open that one too to change them.' : '');
      importer.hidden = true;
      have.setAttribute('aria-expanded', 'false');
      render();
    }
    const opener = setup.querySelector('#cfg-open'), pasted = setup.querySelector('textarea');
    opener.addEventListener('change', () => {
      Promise.all([...opener.files].map(f => f.text())).then(take, () => { note.textContent = 'Your browser couldn’t open that file. Try pasting what’s in it.'; });
      opener.value = '';
    });
    setup.querySelector('details .button').addEventListener('click', () => take([pasted.value]));

    // -- 2. the changes --
    const change = el('div', { class: 'cfg-change' }, '<h4 class="cfg-step"><b>2</b> Your changes</h4>');
    const presets = el('div', { class: 'cfg-presets', role: 'group', 'aria-label': 'Ready-made changes' });
    PRESETS.forEach(p => {
      const b = el('button', { type: 'button', class: 'cfg-preset' }, pixel(p.icon) + '<span><b>' + p.name + '</b> <small></small></span>');
      b.addEventListener('click', () => {
        const on = presetOn(p);
        presetKeys(p).forEach(id => setValue(id, on ? KEYS[id].def : p.set[id]));
        render();
      });
      paints.push(() => { show(b, presetShown(p)); b.setAttribute('aria-pressed', String(presetOn(p))); b.querySelector('small').textContent = get(p.say); });
      presets.append(b);
    });
    change.append(presets);

    const body = el('div', { class: 'cfg-body' }), form = el('div', { class: 'cfg-form' });
    const tabs = el('div', { class: 'cfg-tabs', role: 'tablist', 'aria-label': 'Settings by topic' });
    const shownTopics = () => TOPICS.filter(t => t.rows.some(r => live(r.key)));
    const pickTopic = (t, focus) => { topic = t; render(); if (focus) t.tab.focus(); };
    form.append(tabs);
    TOPICS.forEach(t => {
      t.tab = el('button', { type: 'button', role: 'tab', class: 'cfg-tab', id: 'cfg-tab-' + t.id, 'aria-controls': 'cfg-panel-' + t.id }, pixel(t.icon) + '<span>' + t.title + '</span><i></i>');
      t.tab.addEventListener('click', () => pickTopic(t));
      t.tab.addEventListener('keydown', e => {
        const all = shownTopics(), at = all.indexOf(t);
        const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: all.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        pickTopic(all[(to + all.length) % all.length], true);
      });
      tabs.append(t.tab);
      const panel = el('div', { role: 'tabpanel', class: 'cfg-panel', id: 'cfg-panel-' + t.id, 'aria-labelledby': 'cfg-tab-' + t.id }, '<p class="cfg-topic-intro"></p>');
      const intro = panel.firstChild, badge = t.tab.querySelector('i');
      paints.push(() => {
        const on = t === topic, count = t.rows.filter(rowChanged).length, text = get(t.intro) || '';
        show(t.tab, t.rows.some(r => live(r.key)));
        t.tab.setAttribute('aria-selected', String(on));
        t.tab.tabIndex = on ? 0 : -1;
        put(badge, count ? '<span class="cfg-sr">, changed: </span>' + count : '');
        show(panel, on);
        show(intro, !!text);
        intro.textContent = text;
      });
      let grid = null;
      t.rows.forEach(r => {
        const row = r.type === 'infuser' ? infuserRow(r) : KEYS[r.key].type === 'bool' ? switchRow(r) : pickRow(r);
        paints.push(() => { show(row, rowShown(r)); row.classList.toggle('is-changed', rowChanged(r)); });
        if (r.small && !grid) { grid = el('div', { class: 'cfg-small-rows' }); panel.append(grid); }
        (r.small ? grid : panel).append(row);
      });
      form.append(panel);
    });

    const names = el('label', { class: 'cfg-names' }, '<input type="checkbox"> Show the names used in the file');
    names.firstChild.addEventListener('change', e => tool.classList.toggle('show-names', e.target.checked));
    form.append(names);

    // The words of a row: its name, its help, and the names a server owner knows it by, hidden until asked for.
    function words(r, tag, attrs) {
      const text = el('div', { class: 'cfg-text' });
      const name = el(tag, Object.assign({ class: 'cfg-name' }, attrs)), help = el('p', { class: 'cfg-help', id: 'cfg-help-' + r.key.replace('.', '-') });
      const code = el('p', { class: 'cfg-key' });
      text.append(name, help, code);
      paints.push(() => {
        const h = get(r.help) || '', rule = is22() && KEYS[r.key].rule;
        name.textContent = get(r.name);
        help.textContent = h;
        show(help, !!h);
        put(code, r.keys.map(id => '<code>' + id + '</code>').join(' ') + (rule ? ' <code>/gamerule hempdustry:' + rule + '</code>' : ''));
      });
      return text;
    }

    function switchRow(r) {
      const row = el('div', { class: 'cfg-row cfg-row-switch' });
      const box = el('input', { type: 'checkbox', role: 'switch', class: 'cfg-switch', id: idOf(r), 'aria-describedby': 'cfg-help-' + r.key.replace('.', '-') });
      box.addEventListener('change', () => { setValue(r.key, box.checked); render(); });
      row.append(words(r, 'label', { for: idOf(r) }), box);
      paints.push(() => { box.checked = state[r.key]; });
      return row;
    }

    // Buttons for the usual values and, for a number, "Other" with a box for any value the mod takes.
    function picksOf(r, now, choose, other) {
      const row = el('div', { class: 'cfg-row', role: 'group', 'aria-labelledby': idOf(r) });
      const ctl = el('div', { class: 'cfg-control' }), picks = el('div', { class: 'cfg-picks' });
      let typing = false, opening = false;
      const radio = (v, label) => {
        const l = el('label', null, '<input type="radio" name="' + idOf(r) + '-pick"><span>' + label + '</span>');
        l.firstChild.addEventListener('change', () => { typing = opening = v === null; if (!typing) choose(v); render(); if (typing) other.querySelector('input').focus(); opening = false; });
        picks.append(l);
        return l.firstChild;
      };
      const radios = r.picks.map(([v, label]) => [v, radio(v, label)]);
      const last = other && radio(null, 'Other');
      ctl.append(picks);
      if (other) ctl.append(other);
      const say = el('p', { class: 'cfg-say' });
      ctl.append(say);
      row.append(words(r, 'p', { id: idOf(r) }), ctl);
      paints.push(() => {
        const v = now(), known = r.picks.some(p => p[0] === v);
        // Back to normal by another way (a preset, the list by the file) closes the box again.
        if (typing && known && !opening && !other.contains(document.activeElement)) typing = false;
        radios.forEach(([p, input]) => { input.checked = !typing && p === v; });
        if (other) { last.checked = typing || !known; show(other, typing || !known); }
        const s = r.say ? r.say(state[r.key]) : '';
        say.textContent = s;
        show(say, !!s);
      });
      return row;
    }
    // A number box: takes a value as it is typed when it is in range, and pulls it in once the box is left.
    function numberBox(id, label, factor, digits, after) {
      const wrap = el('label', { class: 'cfg-number' }, (label ? '<span>' + label + '</span>' : '') + '<input type="number" step="any" inputmode="decimal"' + (label ? '' : ' aria-labelledby="' + after.by + '"') + '><span>' + after.unit + '</span>');
      const input = wrap.querySelector('input');
      const read = () => Math.round(parseFloat(input.value) * factor * 1000) / 1000;
      input.addEventListener('input', () => {
        const v = read(), low = id === FULL ? state[MIN] + 20 : KEYS[id].min;
        if (v >= low && v <= KEYS[id].max) { setValue(id, v); render(); }
      });
      input.addEventListener('change', () => { const v = read(); if (!isNaN(v)) setValue(id, v); input.value = n(state[id] / factor, digits); render(); });
      paints.push(() => { if (input !== document.activeElement) input.value = n(state[id] / factor, digits); });
      return wrap;
    }
    function pickRow(r) {
      const k = KEYS[r.key];
      let other = null;
      if (k.type !== 'choice') {
        const f = r.percent ? 0.01 : 1;
        other = el('div', { class: 'cfg-other' });
        other.append(numberBox(r.key, '', f, r.percent ? 1 : 3, { by: idOf(r), unit: (r.percent ? '% ' : k.type === 'int' ? '' : '× ') + '<small>' + n(k.min / f) + ' to ' + n(k.max / f) + '</small>' }));
      }
      return picksOf(r, () => state[r.key], v => setValue(r.key, v), other);
    }
    function infuserRow(r) {
      const other = el('div', { class: 'cfg-other' });
      other.append(numberBox(MIN, 'Earliest', 1200, 2, { unit: 'min' }), numberBox(FULL, 'Full simmer', 1200, 2, { unit: 'min <small>26.67 at most</small>' }));
      r.say = () => 'Full after ' + clock(state[FULL]) + ', out after ' + clock(state[MIN]) + ' at the earliest.';
      const now = () => KEYS[MIN].def / state[MIN] === KEYS[FULL].def / state[FULL] ? KEYS[FULL].def / state[FULL] : null;
      return picksOf(r, now, v => { setValue(MIN, KEYS[MIN].def / v); setValue(FULL, KEYS[FULL].def / v); }, other);
    }

    // -- 3. the file --
    const out = el('section', { class: 'config-card cfg-out', id: 'cfg-file', tabindex: '-1', 'aria-labelledby': 'cfg-file-title' },
      '<h4 class="cfg-step" id="cfg-file-title"><b>3</b> Your file <span class="cfg-count" role="status"></span></h4>' +
      '<p class="cfg-empty"></p>' +
      '<ul class="cfg-list"></ul><p class="cfg-left"></p><div class="cfg-actions"></div>' +
      '<div class="cfg-then"><h5>Then</h5><ol></ol><p class="cfg-warn"></p></div>' +
      '<details class="cfg-more cfg-world"><summary>Only for one of your worlds?</summary><p></p><pre><code></code></pre></details>' +
      '<details class="cfg-more cfg-inside"><summary>See what’s inside</summary><div></div></details>');
    const q = s => out.querySelector(s);
    const count = q('.cfg-count'), list = q('.cfg-list'), actions = q('.cfg-actions'), inside = q('.cfg-inside div');
    list.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const at = [...list.children].indexOf(b.parentNode);
      out.focus({ preventScroll: true });
      reset(ROWS[+b.dataset.row].keys);
      render();
      const next = list.querySelectorAll('button');
      (next[Math.min(at, next.length - 1)] || out).focus({ preventScroll: true });
    });
    actions.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.reset !== undefined) { out.focus({ preventScroll: true }); reset(IDS); opened = false; note.textContent = ''; render(); return; }
      const f = files().find(x => x.name === b.dataset.file);
      const url = URL.createObjectURL(new Blob([fileText(f.data)], { type: 'application/json' }));
      const a = el('a', { href: url, download: f.name });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    inside.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const code = b.closest('figure').querySelector('pre code');
      const done = ok => { b.textContent = ok ? 'Copied' : 'Press Ctrl+C'; setTimeout(() => { b.textContent = 'Copy'; }, 2000); };
      const select = () => { const r = document.createRange(); r.selectNodeContents(code); const s = getSelection(); s.removeAllRanges(); s.addRange(r); done(false); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(code.textContent).then(() => done(true), select);
      else select();
    });

    function steps(fs) {
      const main = fs.some(f => f.name === 'hempdustry.json');
      const it = fs.length > 1 ? 'both files' : 'the file', called = fs.map(f => '<code>' + f.name + '</code>').join(' and ');
      const name = 'Put ' + it + ' in it, over what’s there. ' + (fs.length > 1 ? 'They have' : 'It has') + ' to be called ' + called + ', so take off any “(1)” your browser added.';
      if (game.where === 'server') return ['Open the <code>config</code> folder in your server’s files. A host’s control panel has a file manager for that.', name,
        'Restart the server, or type <code>/hempdustry reload</code>' + (fs[0].data.loot ? ' and then <code>/reload</code>' : '') + ' as an operator. Players don’t need the file.'];
      if (game.where === 'pack') return ['Open the pack’s <code>config</code> folder.', name,
        'Export the pack with that folder in it.' + (main && Object.keys(fs[0].data).some(s => s !== 'client') ? ' If the pack has a server, put the file in the server’s <code>config</code> folder too.' : '') +
        (is22() && fs[0].data.client ? ' Leave <code>hempdustry-client.json</code> out: that one belongs to each player.' : '')];
      return ['Open your game’s folder, then the <code>config</code> folder in it.<details class="cfg-find"><summary>Where is that?</summary><p><b>CurseForge, Modrinth:</b> the ⋮ menu of the profile, <i>Open folder</i>.</p><p><b>Prism:</b> pick the instance, then <i>Folder</i>.</p><p><b>Minecraft’s own launcher on Windows:</b> press Win + R and type <code>%appdata%\\.minecraft</code></p></details>',
        name, 'Start the game, or restart it if it was open.' + (main ? ' It counts for all your worlds.' : '')];
    }

    paints.push(() => {
      const fs = files(), rows = ROWS.filter(rowChanged);
      count.textContent = rows.length ? rows.length + (rows.length === 1 ? ' change' : ' changes') : '';
      show(q('.cfg-empty'), !rows.length);
      q('.cfg-empty').textContent = opened ? 'Everything is back to normal. To have that in your game, delete your old file and restart: the mod writes a fresh one.' : 'Nothing changed yet. The mod runs fine without a file from here, so pick something you’d like different.';
      put(list, rows.map(r => {
        const text = typeof r.sum === 'function' ? r.sum(state[r.key]) : r.sum;
        return '<li><span>' + text + '</span><button type="button" data-row="' + ROWS.indexOf(r) + '" aria-label="Undo: ' + text + '" title="Back to normal">×</button></li>';
      }).join(''));
      // What was set for another version, or for the players of a server, is kept but not written.
      const gone = IDS.filter(id => differs(id) && !exists(id)).length, theirs = IDS.some(id => differs(id) && exists(id) && !live(id));
      const left = [gone ? (gone === 1 ? 'One change isn’t' : gone + ' changes aren’t') + ' in Hempdustry ' + game.mod + ' for Minecraft ' + game.mc + ', so left out.' : '',
        theirs ? 'The looks are left out: a server doesn’t read them, each player’s game does.' : ''].filter(Boolean).join(' ');
      q('.cfg-left').textContent = left;
      show(q('.cfg-left'), !!left);
      put(actions, fs.map(f => '<button type="button" class="button button-primary" data-file="' + f.name + '">Download ' + f.name + '</button>').join('') +
        (rows.length ? '<button type="button" class="cfg-textbtn" data-reset>Start over</button>' : ''));
      show(actions, !!rows.length);
      show(q('.cfg-then'), !!fs.length);
      if (fs.length) put(q('.cfg-then ol'), steps(fs).map(s => '<li>' + s + '</li>').join(''));
      put(q('.cfg-warn'), opened ? '' : 'Changed your config before? <button type="button" class="cfg-textbtn">Open your old file</button> first. The new one replaces it, and what isn’t in this list goes back to normal.');
      show(q('.cfg-warn'), !opened);
      // The five switches 2.2 also has as game rules.
      const rules = is22() && game.where !== 'pack' ? rows.map(r => KEYS[r.key].rule).filter(Boolean) : [];
      show(q('.cfg-world'), !!rules.length);
      q('.cfg-world p').textContent = 'The file counts for every world. To switch ' + (rules.length > 1 ? 'these' : 'this') + ' off in one world only, undo ' + (rules.length > 1 ? 'them' : 'it') + ' here and type this in that world, ' + (game.where === 'server' ? 'as an operator:' : 'with cheats on:');
      q('.cfg-world code').textContent = rules.map(r => '/gamerule hempdustry:' + r + ' false').join('\n');
      show(q('.cfg-inside'), !!fs.length);
      put(inside, '<p>Only your changes: the mod adds the rest by itself.</p>' + fs.map(f => '<figure><figcaption><code>' + f.name + '</code><button type="button" class="cfg-textbtn">Copy</button></figcaption><pre><code>' + paint(fileText(f.data)) + '</code></pre></figure>').join(''));
      jump.textContent = 'Your file: ' + count.textContent + ' ↓';
      aim();
    });
    q('.cfg-warn').addEventListener('click', e => {
      if (!e.target.closest('button')) return;
      if (importer.hidden) have.click();
      setup.scrollIntoView({ block: 'start' });
      setup.querySelector('#cfg-open').focus({ preventScroll: true });
    });

    // Where the file sits under the settings, a bar at the bottom of the screen leads to it.
    const jump = el('a', { class: 'cfg-jump', href: '#cfg-file', hidden: true });
    let outSeen = false, formSeen = false;
    const aim = () => { jump.hidden = outSeen || !formSeen || !ROWS.some(rowChanged); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { outSeen = es[es.length - 1].isIntersecting; aim(); }).observe(out);
      new IntersectionObserver(es => { formSeen = es[es.length - 1].isIntersecting; aim(); }).observe(form);
    }
    form.append(jump);

    function render() {
      if (!shownTopics().includes(topic)) topic = TOPICS[0];
      paints.forEach(p => p());
    }
    body.append(form, out);
    change.append(body);
    tool.append(setup, change);
    render();
  };

  // ---- shown at once on a laptop or wider, behind a button below that ----
  const wide = matchMedia('(min-width: 64rem)');
  const gate = mount.querySelector('.cfg-gate button');
  const setOpen = open => {
    if (open) build();
    mount.classList.toggle('is-open', open);
    gate.setAttribute('aria-expanded', String(open));
    gate.textContent = open ? 'Hide the config builder' : 'Open the config builder';
  };
  gate.addEventListener('click', () => setOpen(!mount.classList.contains('is-open')));
  if (wide.matches) build();
  wide.addEventListener('change', () => { if (wide.matches) build(); });
  mount.hidden = false;
  document.querySelectorAll('[data-cfg-static]').forEach(s => { s.hidden = true; });

  // A link to #config-builder (the wiki has them) asks for the builder: open it on any screen. One that arrives with the
  // page does so before the builder exists, so aim again now, and once the page around it has finished loading.
  const asked = () => location.hash === '#' + mount.id;
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href="#' + mount.id + '"]')) setOpen(true); }, true);
  addEventListener('hashchange', () => { if (asked()) { setOpen(true); mount.scrollIntoView({ block: 'start' }); } });
  if (asked()) {
    setOpen(true);
    const go = () => mount.scrollIntoView({ behavior: 'instant', block: 'start' });
    requestAnimationFrame(go);
    if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(go), { once: true });
  }
})();
