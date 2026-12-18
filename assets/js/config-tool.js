// Config builder for the "For servers and modpacks" section: every key of config/hempdustry.json with its
// default and range (copied from HempdustryConfig.java), presets from the wiki's Server Guide, and a live file that
// holds only what differs from the defaults, since the mod fills the rest in itself. The keys follow the version
// picked: 2.2 (26.3, 1.21.11 and 1.21.1, the same keys on all three) added plantStress, nine loot switches and three
// client keys, and moved the client keys to each player's own hempdustry-client.json; of the 2.1 builds only 26.2's
// has mildew. Without JavaScript the static "hemp only" card stays.
(function () {
  'use strict';
  const mount = document.querySelector('[data-cfg-tool]');
  if (!mount) return;

  const STEPS = [0, 0.05, 0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10, 15, 20, 30, 50, 75, 100];
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  const MAX_TIME = 32000;
  const n = v => String(+v.toFixed(3));
  const times = (v, word) => v === 1 ? 'as shipped' : n(v) + '× ' + word;
  const clock = t => { const s = Math.round(t / 20); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min'; };

  // The builds a key is in, when not all: '22' is 2.2 on 26.3, 1.21.11 and 1.21.1, '262' is 2.1 on 26.2, and 'old'
  // is 2.1 on 26.1.2, 1.20.1, 1.18.2 and 1.16.5. help21 is a key's text on the 2.1 builds where it says less there;
  // rule is the game rule 2.2 puts beside a switch.
  const V22 = ['22'];
  const SECTIONS = [
    { id: 'effects', title: 'Effects', icon: 'indica_spliff', applies: '<code>/hempdustry reload</code> applies it at once.', keys: [
      { key: 'enabled', type: 'bool', def: true, rule: 'effects', name: 'Effects', help: 'The master switch. Off is hemp only: smoking and edibles give no effects, and nobody greens out.' },
      { key: 'greenOut', type: 'bool', def: true, rule: 'green_outs', name: 'Green-outs', help: 'Smoking too much can green you out.' },
      { key: 'greenOutChanceMultiplier', type: 'mult', def: 1, min: 0, max: 100, name: 'Green-out chance', help: 'How likely a green-out is. A single bud never greens you out.', say: v => v === 0 ? 'never' : times(v, 'as likely') },
      { key: 'nausea', type: 'bool', def: true, name: 'Nausea', help: 'Off: the mod never applies Nausea, not even in a green-out. An accessibility switch.' },
      { key: 'munchies', type: 'bool', def: true, name: 'Munchies', help: 'Off: the mod never applies Hunger.' },
      { key: 'debuffs', type: 'bool', def: true, name: 'Debuffs', help: 'Off: no harmful effect at all, Glowing included, and so no green-outs, which are made of nothing else.', help21: 'Off: no harmful effect at all, and so no green-outs, which are made of nothing else.' },
      { key: 'maxLevel', type: 'int', def: 4, min: 1, max: 10, name: 'Effect level cap', help: 'The highest level any effect can reach, the costs included. The PvP setting.', say: v => 'up to ' + ROMAN[v] },
      { key: 'maxBuffLevel', type: 'int', def: 2, min: 1, max: 10, name: 'Buff level cap', help: 'The highest level a helpful effect can reach. A bud with a concentrate goes one past it. Raise it for a kitchen-sink pack.', say: v => 'up to ' + ROMAN[v] },
      { key: 'durationMultiplier', type: 'mult', def: 1, min: 0.05, max: 10, name: 'Effect length', help: 'How long every effect lasts, smoking and edibles alike.', say: v => times(v, 'as long') },
      { key: 'cooldownMultiplier', type: 'mult', def: 1, min: 0, max: 10, name: 'Cooldowns', help: 'Every smokeable’s cooldown, and the minute a green-out locks you out of smoking.', say: v => v === 0 ? 'no cooldown' : times(v, 'as long') },
      { key: 'onsetMultiplier', type: 'mult', def: 1, min: 0.05, max: 10, name: 'Edible onset', help: 'How long an edible takes to kick in. At 0.5 a Perfect edible hits after about 45 seconds.', say: v => times(v, 'the wait') }
    ] },
    { id: 'world', title: 'World', icon: 'grow_pot', applies: '<code>/hempdustry reload</code> applies it at once.', keys: [
      { key: 'cropGrowthMultiplier', type: 'mult', def: 1, min: 0.05, max: 20, name: 'Crop growth', help: 'How fast hemp grows, in fields, Grow Pots and Hydro Trays.', say: v => times(v, 'as fast') },
      { key: 'machineSpeedMultiplier', type: 'mult', def: 1, min: 0.05, max: 20, name: 'Machine speed', help: 'The Decarboxylator (25 s a tray) and the Hemp Press (10 s an item). The Infuser has its own clocks.', say: v => times(v, 'as fast') },
      { key: 'creepersSeekHemp', type: 'bool', def: true, rule: 'mobs_drawn_to_hemp', name: 'Mobs drawn to hemp', help: 'Creepers lurk in grown hemp fields and come for an opened stash or loose buds. Endermen come to Ender Haze, drowned to ripe Maui Wowie.', help21: 'Creepers now and then lurk in grown, open-sky hemp fields.' },
      { key: 'mildew', type: 'bool', def: true, on: ['22', '262'], rule: 'mildew', name: 'Powdery mildew', help: 'Hemp can catch it: rarely in the open, more often under glass or a roof. Off, a plant that has it is clean again.', help21: 'Hemp under a roof can catch it.' },
      { key: 'plantStress', type: 'bool', def: true, on: V22, rule: 'plant_stress', name: 'Plant stress', help: 'Overfeeding, overwatering, a dry bed, a stagnant tray, a bone-dry field or a lost lamp can stress flowering hemp into seeding its own buds. Off, none of it does, and a stressed plant heals.' }
    ] },
    { id: 'infuser', title: 'Infuser', icon: 'infuser_front', applies: '<code>/hempdustry reload</code> applies it at once, to batches already simmering too.', keys: [
      { key: 'minTimeTicks', type: 'ticks', def: 6000, min: 20, max: MAX_TIME - 20, name: 'Earliest take-out', help: 'The earliest a batch can come out. Hemp dissolves into it until then, up to 24.', say: clock },
      { key: 'fullTimeTicks', type: 'ticks', def: 18000, min: 40, max: MAX_TIME, name: 'Full simmer', help: 'What Perfect cannabutter needs. Always at least a second past the earliest take-out.', say: clock }
    ] },
    { id: 'loot', title: 'Loot', icon: 'industrial_hemp_seeds', applies: '<code>/hempdustry reload</code>, then <code>/reload</code>. Opened chests keep what they had.', keys: [
      { key: 'enabled', type: 'bool', def: true, name: 'Loot', help: 'All of it at once: hemp seeds in grass and chests, Beldía in the desert, music discs in dungeons, hemp in shipwrecks.' },
      { key: 'chanceMultiplier', type: 'mult', def: 1, min: 0, max: 10, name: 'Loot chance', help: 'Scales every added chance, each still capped at 100%. 0 removes the chance-based ones.', say: v => v === 0 ? 'none by chance' : times(v, 'as likely') },
      { key: 'grassSeeds', type: 'bool', def: true, on: V22, name: 'Seeds from grass', help: 'Hemp seeds from broken tall grass and large ferns.' },
      { key: 'chestSeeds', type: 'bool', def: true, on: V22, name: 'Seeds in chests', help: 'Seed stashes in chests, from dungeons to end cities. Off, most strains that grow wild in one place are found only there.' },
      { key: 'chestBuds', type: 'bool', def: true, on: V22, name: 'Buds in treasure', help: 'Buds in Ancient City chests, buried treasure and bastion treasure, and schwag in shipwrecks.' },
      { key: 'archaeologySeeds', type: 'bool', def: true, on: V22, name: 'Seeds from digging', help: 'Seeds in brushed suspicious sand and gravel, and in a sniffer’s dig.' },
      { key: 'barterSeeds', type: 'bool', def: true, on: V22, name: 'Piglin barters', help: 'Nether seeds among what a piglin gives for gold.' },
      { key: 'shipwreckFiber', type: 'bool', def: true, on: V22, name: 'Shipwreck fibre', help: 'Hemp fibre and canvas in shipwreck supply chests.' },
      { key: 'fisherBait', type: 'bool', def: true, on: V22, name: 'Fisher’s chest', help: 'Toasted hemp seeds in a village fisher’s chest.' },
      { key: 'fishingJunk', type: 'bool', def: true, on: V22, name: 'Fishing junk', help: 'Hemp fibre among the junk a fishing rod brings up.' },
      { key: 'discs', type: 'bool', def: true, on: V22, name: 'Music discs', help: 'The two discs in dungeon and mansion chests. Creepers still drop them.' }
    ] },
    { id: 'client', title: 'Client', icon: 'bell',
      applies: 'Each player’s own choices, which a server never reads. Since 2.2 every game keeps them in its own <code>config/hempdustry-client.json</code>, and this section only starts that file, once, in a game that has none. So this is where a modpack sets what its players start with.',
      applies21: 'Read from each player’s own copy of this file, so it belongs in a modpack’s config. A server ignores it.', keys: [
      { key: 'updateCheck', type: 'bool', def: true, name: 'Update notice', help: 'Says once in chat when a newer Hempdustry is out. Turn it off in a modpack, where the update can’t be taken.' },
      { key: 'biomeTintStrength', type: 'lin', def: 0.35, min: 0, max: 1, step: 0.05, name: 'Biome tint', help: 'How far the field strains take on the local grass colour.', help21: 'How far Purple Kush and Lemon Haze take on the local grass colour.', say: v => v === 0 ? 'as painted' : v === 1 ? 'full grass tint' : Math.round(v * 100) + '% of the grass tint' },
      { key: 'ripeAroma', type: 'bool', def: true, name: 'Ripe aroma', help: 'The faint wisps that curl off a ripe plant.' },
      { key: 'animations', type: 'choice', def: 'auto', on: V22, options: ['auto', 'vanilla', 'off'], name: 'Animations', help: 'A player drawing on a smokeable, coughing or sniffing a jar. Auto takes the style of Not Enough Animations or Fresh Animations’ player pack when one is installed.', say: v => v === 'auto' ? 'the style of the other mods' : v === 'vanilla' ? 'vanilla’s plain style' : 'none' },
      { key: 'fanPuffs', type: 'bool', def: true, on: V22, name: 'Fan puffs', help: 'The puffs of air a running Grow Fan lets off down its lane. The fan blows either way.' },
      { key: 'terpenePuffs', type: 'bool', def: true, on: V22, name: 'Jar puff', help: 'The puff of smell a Stash Jar lets off when a hand opens it. The smell gets out either way.' }
    ] }
  ];
  // The order the mod writes the sections in (keys inside each are alphabetical).
  const FILE_ORDER = ['client', 'effects', 'world', 'infuser', 'loot'];

  const PRESETS = [
    { name: 'Hemp only', icon: 'hemp_fiber', set: { 'effects.enabled': false, 'effects.greenOut': false } },
    { name: 'No green-outs', icon: 'indica_buds', set: { 'effects.greenOut': false } },
    { name: 'No nausea', icon: 'hemp_milk_bucket', set: { 'effects.nausea': false } },
    { name: 'Fast farming', icon: 'grow_lamp', set: { 'world.cropGrowthMultiplier': 2, 'world.machineSpeedMultiplier': 2, 'infuser.minTimeTicks': 3000, 'infuser.fullTimeTicks': 9000 } },
    { name: 'No creepers in fields', icon: 'hemp_bale', set: { 'world.creepersSeekHemp': false } },
    { name: 'No loot', icon: 'industrial_hemp_seeds', set: { 'loot.enabled': false } },
    { name: 'For a modpack', icon: 'knowledge_book', set: { 'client.updateCheck': false } }
  ];

  const KEYS = {};
  SECTIONS.forEach(s => s.keys.forEach(k => { k.id = s.id + '.' + k.key; k.section = s.id; KEYS[k.id] = k; }));
  const state = {};
  const reset = () => Object.values(KEYS).forEach(k => { state[k.id] = k.def; });
  reset();
  let ver = '22';

  const el = (tag, attrs, html) => {
    const e = document.createElement(tag);
    if (attrs) Object.entries(attrs).forEach(([a, v]) => { if (v !== undefined && v !== null && v !== false) e.setAttribute(a, v === true ? '' : v); });
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const slot = icon => '<span class="slot"><img src="assets/icons/' + icon + '.png" alt="" width="16" height="16"></span>';
  const numeric = k => k.type !== 'bool' && k.type !== 'choice';

  // Pulls a value into its range the way the mod does, the Infuser's full simmer after its earliest take-out.
  function clamp(k, v) {
    let min = k.min, max = k.max;
    if (k.id === 'infuser.fullTimeTicks') min = state['infuser.minTimeTicks'] + 20;
    v = Math.min(max, Math.max(min, v));
    return k.type === 'int' || k.type === 'ticks' ? Math.round(v) : +v.toFixed(3);
  }
  function setValue(id, v) {
    state[id] = numeric(KEYS[id]) ? clamp(KEYS[id], v) : v;
    if (id === 'infuser.minTimeTicks' && state['infuser.fullTimeTicks'] < state[id] + 20) state['infuser.fullTimeTicks'] = state[id] + 20;
  }
  const live = k => !k.on || k.on.includes(ver);
  const changed = k => live(k) && state[k.id] !== k.def;
  const is22 = () => ver === '22';

  // ---- the page ----
  const top = el('div', { class: 'cfg-top' });
  top.innerHTML =
    '<div class="cfg-presets"><p class="cfg-label" id="cfg-presets-label">Start from a preset <span>(they combine, press again to undo)</span></p>' +
    '<div class="cfg-preset-list" role="group" aria-labelledby="cfg-presets-label"></div></div>' +
    '<fieldset class="cfg-version"><legend class="cfg-label">Minecraft <span>(2.2 on the first three, 2.1 on the rest)</span></legend>' +
    '<label><input type="radio" name="cfg-mc" value="22" checked><span>26.3, 1.21.11, 1.21.1</span></label>' +
    '<label><input type="radio" name="cfg-mc" value="262"><span>26.2</span></label>' +
    '<label><input type="radio" name="cfg-mc" value="old"><span>Older</span></label></fieldset>';
  const presetList = top.querySelector('.cfg-preset-list');
  const presetButtons = PRESETS.map(p => {
    const b = el('button', { type: 'button', class: 'cfg-preset', 'aria-pressed': 'false' }, '<img src="assets/icons/' + p.icon + '.png" alt="" width="16" height="16">' + p.name);
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') === 'true';
      Object.entries(p.set).forEach(([id, v]) => setValue(id, on ? KEYS[id].def : v));
      unflashAll();
      render();
    });
    presetList.append(b);
    return b;
  });
  const resetAll = el('button', { type: 'button', class: 'cfg-preset cfg-reset-all' }, 'Defaults');
  resetAll.addEventListener('click', () => { reset(); unflashAll(); render(); });
  presetList.append(resetAll);
  const pickVersion = v => { ver = v; top.querySelector('[name="cfg-mc"][value="' + v + '"]').checked = true; };
  top.querySelectorAll('[name="cfg-mc"]').forEach(r => r.addEventListener('change', () => { ver = r.value; render(); }));

  const body = el('div', { class: 'cfg-body' });
  const form = el('div', { class: 'cfg-form' });
  const rows = {};
  const applies = {};

  SECTIONS.forEach(s => {
    const fs = el('fieldset', { class: 'cfg-section' });
    fs.innerHTML = '<legend>' + slot(s.icon) + '<span>' + s.title + '</span> <code>' + s.id + '</code></legend><p class="cfg-applies"></p>';
    applies[s.id] = fs.querySelector('.cfg-applies');
    s.keys.forEach(k => {
      const row = el('div', { class: 'cfg-row' + (k.type === 'bool' ? ' cfg-row-bool' : '') });
      const inputId = 'cfg-' + k.id.replace('.', '-');
      row.innerHTML = '<div class="cfg-text"><label for="' + inputId + '">' + k.name + ' <code>' + k.key + '</code></label>' +
        '<p class="cfg-help"></p>' + (k.rule ? '<p class="cfg-rule">One world only: <code>/gamerule hempdustry:' + k.rule + ' false</code></p>' : '') +
        '<p class="cfg-moot" hidden></p></div><div class="cfg-control"></div>' +
        '<button type="button" class="cfg-undo" aria-label="Back to the default for ' + k.name + '" title="Back to the default">↺</button>';
      const ctl = row.querySelector('.cfg-control');
      const ui = { row, moot: row.querySelector('.cfg-moot'), help: row.querySelector('.cfg-help'), rule: row.querySelector('.cfg-rule') };
      if (k.type === 'bool') {
        ui.box = el('input', { type: 'checkbox', id: inputId, class: 'cfg-switch', role: 'switch' });
        ui.box.addEventListener('change', () => { setValue(k.id, ui.box.checked); render(); });
        ui.say = el('span', { class: 'cfg-say', 'aria-hidden': 'true' });
        ctl.append(ui.box, ui.say);
      } else if (k.type === 'choice') {
        ui.pick = el('select', { id: inputId, class: 'cfg-select' }, k.options.map(o => '<option value="' + o + '">' + o + '</option>').join(''));
        ui.pick.addEventListener('change', () => { setValue(k.id, ui.pick.value); render(); });
        ui.say = el('span', { class: 'cfg-say', 'aria-live': 'polite' });
        ctl.append(ui.pick, ui.say);
      } else {
        const stepped = k.type === 'mult';
        const steps = stepped ? STEPS.filter(v => v >= k.min && v <= k.max) : null;
        if (stepped && steps[0] !== k.min) steps.unshift(k.min);
        ui.range = el('input', stepped
          ? { type: 'range', min: 0, max: steps.length - 1, step: 1, 'aria-label': k.name, tabindex: '-1' }
          : { type: 'range', min: k.min, max: k.max, step: k.step || (k.type === 'ticks' ? 20 : 1), 'aria-label': k.name, tabindex: '-1' });
        ui.num = el('input', { type: 'number', id: inputId, min: k.min, max: k.max, step: k.type === 'int' || k.type === 'ticks' ? 1 : 'any', inputmode: k.type === 'int' || k.type === 'ticks' ? 'numeric' : 'decimal' });
        ui.say = el('span', { class: 'cfg-say', 'aria-live': 'polite' });
        ui.fromRange = () => stepped ? steps[+ui.range.value] : +ui.range.value;
        ui.toRange = v => stepped ? steps.reduce((best, s, i) => Math.abs(s - v) < Math.abs(steps[best] - v) ? i : best, 0) : v;
        ui.range.addEventListener('input', () => { unflash(ui); setValue(k.id, ui.fromRange()); render(); });
        ui.num.addEventListener('input', () => {
          const v = parseFloat(ui.num.value);
          if (!isNaN(v) && v >= k.min && v <= k.max) { unflash(ui); setValue(k.id, v); render(ui.num); }
        });
        ui.num.addEventListener('change', () => {
          const v = parseFloat(ui.num.value);
          if (isNaN(v)) { render(); return; }
          setValue(k.id, v);
          render();
          if (state[k.id] !== v) flash(ui, 'Pulled into ' + n(k.id === 'infuser.fullTimeTicks' ? state['infuser.minTimeTicks'] + 20 : k.min) + '–' + n(k.max) + ', as the mod would' + '.');
        });
        const pair = el('div', { class: 'cfg-pair' });
        pair.append(ui.range, ui.num);
        ctl.append(pair, ui.say);
      }
      row.querySelector('.cfg-undo').addEventListener('click', () => { unflash(ui); setValue(k.id, k.def); render(); });
      rows[k.id] = ui;
      fs.append(row);
    });
    form.append(fs);
  });
  function unflash(ui) { clearTimeout(ui.t); if (ui.moot) ui.moot.classList.remove('cfg-flash'); }
  const unflashAll = () => Object.values(rows).forEach(unflash);
  function flash(ui, text) {
    ui.moot.textContent = text;
    ui.moot.hidden = false;
    ui.moot.classList.add('cfg-flash');
    clearTimeout(ui.t);
    ui.t = setTimeout(() => { ui.moot.classList.remove('cfg-flash'); render(); }, 3500);
  }

  // the file, next to the controls on a wide screen
  const out = el('figure', { class: 'config-card cfg-out' });
  out.innerHTML =
    '<figcaption><span class="config-dots" aria-hidden="true"></span><code>config/hempdustry.json</code><span class="cfg-count" aria-live="polite"></span></figcaption>' +
    '<pre><code data-cfg-json></code></pre>' +
    '<div class="cfg-actions"><button type="button" class="button button-primary" data-cfg-copy>Copy</button>' +
    '<button type="button" class="button cfg-dl" data-cfg-dl>Download</button></div>' +
    '<p class="config-note" data-cfg-note></p>' +
    '<details class="cfg-import"><summary>Start from your own file</summary>' +
    '<label for="cfg-paste" class="cfg-label">Paste your <code>hempdustry.json</code></label>' +
    '<textarea id="cfg-paste" rows="6" spellcheck="false" placeholder="{ &quot;effects&quot;: { … } }"></textarea>' +
    '<button type="button" class="button cfg-dl" data-cfg-load>Load it</button><p class="cfg-import-note" aria-live="polite"></p></details>';
  const jsonCode = out.querySelector('[data-cfg-json]');
  const note = out.querySelector('[data-cfg-note]');
  const count = out.querySelector('.cfg-count');

  function fileObject() {
    const o = {};
    FILE_ORDER.forEach(sid => {
      const keys = SECTIONS.find(s => s.id === sid).keys.filter(changed);
      // The Infuser's two clocks go together, so the file says what the grading will read.
      if (sid === 'infuser' && keys.length === 1) keys.splice(0, 1, ...SECTIONS.find(s => s.id === sid).keys);
      if (!keys.length) return;
      o[sid] = {};
      keys.slice().sort((a, b) => a.key < b.key ? -1 : 1).forEach(k => { o[sid][k.key] = state[k.id]; });
    });
    return o;
  }
  // JSON as the mod writes it: two spaces, decimals always with a point (1.0, not 1), a choice as a quoted word.
  function fileText(o) {
    const sids = Object.keys(o);
    if (!sids.length) return '{}';
    return '{\n' + sids.map(sid => '  "' + sid + '": {\n' + Object.entries(o[sid]).map(([key, v]) => {
      const k = KEYS[sid + '.' + key];
      const val = typeof v === 'boolean' ? String(v) : typeof v === 'string' ? JSON.stringify(v)
        : (k.type === 'mult' || k.type === 'lin') && Number.isInteger(v) ? v.toFixed(1) : String(v);
      return '    "' + key + '": ' + val;
    }).join(',\n') + '\n  }').join(',\n') + '\n}';
  }
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const paint = t => esc(t).replace(/"([^"]+)":/g, '<span class="k">"$1"</span>:').replace(/: ([^,\n{]+)/g, ': <span class="v">$1</span>');

  function render(typing) {
    Object.entries(applies).forEach(([sid, p]) => { const s = SECTIONS.find(x => x.id === sid); p.innerHTML = (!is22() && s.applies21) || s.applies; });
    Object.values(KEYS).forEach(k => {
      const ui = rows[k.id], v = state[k.id];
      ui.row.hidden = !live(k);
      ui.row.classList.toggle('is-changed', changed(k));
      ui.help.innerHTML = (!is22() && k.help21) || k.help;
      if (ui.rule) ui.rule.hidden = !is22();
      if (k.type === 'bool') {
        ui.box.checked = v;
        ui.say.textContent = v ? 'On' : 'Off';
      } else if (k.type === 'choice') {
        ui.pick.value = v;
        ui.say.textContent = k.say(v);
      } else {
        ui.range.value = ui.toRange(v);
        if (ui.num !== typing) ui.num.value = v;
        ui.say.textContent = k.say(v);
      }
      if (!ui.moot.classList.contains('cfg-flash')) { ui.moot.hidden = true; ui.moot.textContent = ''; }
    });
    const s = state;
    const moot = (id, why) => { const ui = rows[id]; if (ui.moot.classList.contains('cfg-flash') || !ui.moot.hidden) return; ui.moot.textContent = why; ui.moot.hidden = false; };
    // Effects off already stops green-outs, in every build: the green-out odds ask the master switch first.
    if (!s['effects.enabled']) {
      ['greenOut', 'greenOutChanceMultiplier'].forEach(k => moot('effects.' + k, 'No green-outs while Effects is off.'));
      ['maxLevel', 'maxBuffLevel', 'durationMultiplier', 'onsetMultiplier', 'nausea', 'munchies', 'debuffs'].forEach(k => moot('effects.' + k, 'No effect while Effects is off.'));
    }
    if (!s['effects.debuffs']) ['greenOut', 'greenOutChanceMultiplier', 'nausea', 'munchies'].forEach(k => moot('effects.' + k, 'Debuffs off already stops this.'));
    if (!s['effects.greenOut']) moot('effects.greenOutChanceMultiplier', 'No green-outs at all while Green-outs is off.');
    if (s['effects.maxBuffLevel'] > s['effects.maxLevel']) moot('effects.maxBuffLevel', 'Held at ' + ROMAN[s['effects.maxLevel']] + ' by the effect level cap.');
    if (!s['loot.enabled']) SECTIONS.find(x => x.id === 'loot').keys.slice(1).forEach(k => moot(k.id, k.type === 'bool' ? 'Loot off already takes this away.' : 'Nothing to scale while Loot is off.'));
    Object.values(KEYS).forEach(k => rows[k.id].row.classList.toggle('is-moot', !rows[k.id].moot.hidden && !rows[k.id].moot.classList.contains('cfg-flash')));

    PRESETS.forEach((p, i) => presetButtons[i].setAttribute('aria-pressed', String(Object.entries(p.set).every(([id, v]) => live(KEYS[id]) && state[id] === v))));

    const o = fileObject();
    const changes = Object.values(KEYS).filter(changed).length;
    count.textContent = changes ? changes + (changes === 1 ? ' change' : ' changes') : 'defaults';
    jump.hidden = !changes || outSeen || !formSeen;
    jump.textContent = 'Your file: ' + count.textContent + ' ↓';
    jsonCode.innerHTML = paint(fileText(o));
    const steps = [];
    if (!changes) steps.push('<b>All defaults.</b> No file needed: the mod writes the full one on its first start.');
    else {
      const server = Object.keys(o).some(sid => sid !== 'client');
      if (server) steps.push('<b>On the server</b>, save it as <code>config/hempdustry.json</code> and run <code>/hempdustry reload</code>' + (o.loot ? ', then <code>/reload</code> for the loot' : '') + '. The mod fills in every other key at its default.');
      if (o.client) steps.push(is22()
        ? '<b>The client part</b> only starts each player’s own <code>config/hempdustry-client.json</code>, the first time their game has none. Ship this file in the modpack’s <code>config</code> folder, not that one. After that, each player changes their own.'
        : '<b>The client part</b> works from each player’s own file: ship it in the modpack’s <code>config</code> folder.');
    }
    note.innerHTML = steps.join(' ');
    out.querySelectorAll('[data-cfg-copy], [data-cfg-dl]').forEach(b => { b.disabled = !changes; });
  }

  // copy and download
  const copyBtn = out.querySelector('[data-cfg-copy]');
  copyBtn.addEventListener('click', () => {
    const text = fileText(fileObject()) + '\n';
    const done = ok => { copyBtn.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
    else {
      const r = document.createRange(); r.selectNodeContents(jsonCode);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* the selection stays for a manual copy */ }
      done(ok);
    }
  });
  out.querySelector('[data-cfg-dl]').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([fileText(fileObject()) + '\n'], { type: 'application/json' }));
    const a = el('a', { href: url, download: 'hempdustry.json' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // load a file someone already has: known keys are taken (and pulled into range), the rest reported. A player's
  // hempdustry-client.json loads too, since its one section is the client section.
  out.querySelector('[data-cfg-load]').addEventListener('click', () => {
    const msg = out.querySelector('.cfg-import-note');
    let data;
    try { data = JSON.parse(out.querySelector('#cfg-paste').value); } catch (e) {
      msg.textContent = 'That isn’t valid JSON. The mod would leave a file like this alone and apply nothing in it.';
      return;
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) { msg.textContent = 'The file should be one { … } object with sections in it.'; return; }
    reset();
    unflashAll();
    let taken = 0;
    const unknown = [], wrong = [], fixed = [];
    // The Infuser's earliest take-out goes first, so the full simmer is checked against the new one.
    const entries = [];
    Object.entries(data).forEach(([sid, sec]) => {
      if (!sec || typeof sec !== 'object' || Array.isArray(sec)) { unknown.push(sid); return; }
      Object.entries(sec).forEach(([key, v]) => { if (key !== '_comment') entries.push([sid + '.' + key, v]); });
    });
    entries.sort((a, b) => (a[0] === 'infuser.fullTimeTicks') - (b[0] === 'infuser.fullTimeTicks'));
    let unseen = false;
    entries.forEach(([id, v]) => {
      const k = KEYS[id];
      if (!k) { unknown.push(id); return; }
      const ok = k.type === 'bool' ? typeof v === 'boolean' : k.type === 'choice' ? k.options.includes(v) : typeof v === 'number';
      if (!ok) { wrong.push(id); return; }
      setValue(id, v);
      if (state[id] !== v) fixed.push(id);
      if (!live(k)) unseen = true;
      taken++;
    });
    // A key the version picked lacks: the file is from a build that has it, and 2.2 has them all.
    if (unseen) pickVersion('22');
    render();
    msg.textContent = 'Loaded ' + taken + (taken === 1 ? ' setting' : ' settings') + '.' +
      (fixed.length ? ' Pulled into range: ' + fixed.join(', ') + '.' : '') +
      (unknown.length ? ' Not keys of the mod, which drops them too: ' + unknown.join(', ') + '.' : '') +
      (wrong.length ? ' The wrong type, left at the default: ' + wrong.join(', ') + '. The mod would not take them either, so use the file built here.' : '');
  });

  // On a narrow screen the file sits below every key: a bar at the bottom jumps to it while it's out of sight.
  const jump = el('a', { class: 'cfg-jump', href: '#cfg-file', hidden: true });
  out.id = 'cfg-file';
  out.setAttribute('tabindex', '-1');
  let outSeen = false, formSeen = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { outSeen = es[es.length - 1].isIntersecting; render(); }).observe(out);
    new IntersectionObserver(es => { formSeen = es[es.length - 1].isIntersecting; render(); }).observe(form);
  }
  form.append(jump);
  body.append(form, out);
  mount.append(top, body);
  mount.hidden = false;
  document.querySelectorAll('[data-cfg-static]').forEach(s => { s.hidden = true; });
  render();

  // A link to #config-builder (the wiki has them) arrives before the builder exists, so the browser's own jump
  // misses: aim again now, and once the page around it has finished loading.
  if (location.hash === '#' + mount.id) {
    const go = () => mount.scrollIntoView({ behavior: 'instant', block: 'start' });
    requestAnimationFrame(go);
    if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(go), { once: true });
  }
})();
