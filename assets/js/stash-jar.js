/* A Stash Jar to fill. It keeps the game's own rules (2.2.0, StashContents, StashFill, StashPieces):
   room counted in slots of 64 per strain, four fill levels against the jar's size (empty, up to a third,
   up to two thirds, more), five bud pieces shared out by each strain's part, the bar under the item.
   The jar is drawn from the mod's item layers (assets/stash/jar-layers.png) and tinted as the game tints
   them: bud green bodies, pistils in the strain's colour. Remove this file and the .jar-play block in
   index.html to drop it; without JavaScript the block stays hidden. */
(function () {
  'use strict';

  var root = document.querySelector('[data-jar]');
  var canvas = root && root.querySelector('canvas');
  if (!canvas || !canvas.getContext) return;

  // the strip, 16 px a frame: back, piece 0-4, pistils 0-4, four fronts, the Christmas ribbon
  var FRAME = { back: 0, piece: 1, pistils: 6, front: 11, gift: 15 };
  var BUD_GREEN = 0x93AD4C;
  var SCHWAG = 0x715933;
  var SLOT = 64;

  var JARS = [
    { name: 'Stash Jar', icon: 'stash_jar', slots: 2 },
    { name: 'Gilded Stash Jar', icon: 'gilded_stash_jar', slots: 4 },
    { name: 'Diamond Stash Jar', icon: 'diamond_stash_jar', slots: 8 },
    { name: 'Netherite Stash Jar', icon: 'netherite_stash_jar', slots: 16 }
  ];

  // the strain files' colours, as in strains.js; key = the strain's id in the game, for the tie order
  var BUDS = [
    { key: 'strain:hempdustry:indica', name: 'Purple Kush', icon: 'indica_buds', color: 0xB57BFF },
    { key: 'strain:hempdustry:sativa', name: 'Lemon Haze', icon: 'sativa_buds', color: 0xC7D14A },
    { key: 'strain:hempdustry:beldia', name: 'Beldía', icon: 'beldia_buds', color: 0xD9A94E },
    { key: 'strain:hempdustry:ruderalis', name: 'Ruderalis', icon: 'ruderalis_buds', color: 0x8CCB5E },
    { key: 'strain:hempdustry:cherry_wine', name: 'Cherry Wine', icon: 'cherry_wine_buds', color: 0xF4799E },
    { key: 'strain:hempdustry:white_widow', name: 'White Widow', icon: 'white_widow_buds', color: 0xE9ECE4 },
    { key: 'strain:hempdustry:warped_kush', name: 'Warped Kush', icon: 'warped_kush_buds', color: 0x35D0B4 },
    { key: 'strain:hempdustry:crimson', name: 'Crimson Weed', icon: 'crimson_buds', color: 0xE8364F },
    { key: 'strain:hempdustry:ender_haze', name: 'Ender Haze', icon: 'ender_haze_buds', color: 0xE580FF },
    { key: 'strain:hempdustry:echo_og', name: 'Echo OG', icon: 'echo_og_buds', color: 0x29DFEB },
    { key: 'strain:hempdustry:maui_wowie', name: 'Maui Wowie', icon: 'maui_wowie_buds', color: 0xFF6F4F },
    { key: 'schwag', name: 'Schwag', icon: 'schwag', color: SCHWAG, body: SCHWAG }
  ];

  // Christmas by the reader's own clock, as the game's item does
  var now = new Date();
  var gift = now.getMonth() === 11 && now.getDate() >= 24 && now.getDate() <= 26;

  var state = { jar: 0, amount: 16, counts: {}, order: [], note: '', refused: false };

  // ---- the rules ----
  function slotsOf(n) { return Math.ceil(n / SLOT); }
  function capacity() { return JARS[state.jar].slots * SLOT; }
  function total() { return state.order.reduce(function (t, k) { return t + state.counts[k]; }, 0); }
  function usedSlots() { return state.order.reduce(function (t, k) { return t + slotsOf(state.counts[k]); }, 0); }

  function roomFor(key) {
    var free = (JARS[state.jar].slots - usedSlots()) * SLOT;
    var n = state.counts[key] || 0;
    return n ? slotsOf(n) * SLOT - n + free : free;
  }

  function put(bud) {
    var room = roomFor(bud.key);
    var fresh = !state.counts[bud.key];
    state.refused = room <= 0;
    if (state.refused) {
      state.note = fresh && total() < capacity() ? 'No slot left for another strain' : 'Stash Jar full';
      return;
    }
    var n = Math.min(state.amount, room);
    state.counts[bud.key] = (state.counts[bud.key] || 0) + n;
    // the strain put in last comes out first
    state.order = state.order.filter(function (k) { return k !== bud.key; });
    state.order.push(bud.key);
    state.note = n < state.amount ? 'Only ' + n + ' fit' : '';
  }

  function take() {
    var key = state.order[state.order.length - 1];
    if (!key) return;
    var n = Math.min(SLOT, state.counts[key]);
    state.counts[key] -= n;
    if (!state.counts[key]) {
      delete state.counts[key];
      state.order.pop();
    }
    state.note = 'Took out ' + n + ' ' + budOf(key).name;
    state.refused = false;
  }

  function budOf(key) { return BUDS.filter(function (b) { return b.key === key; })[0]; }

  // empty, up to a third, up to two thirds, more: 0, 1, 3 or 5 pieces
  function pieces() {
    var n = total(), cap = capacity();
    if (n <= 0) return 0;
    if (n * 3 <= cap) return 1;
    return n * 3 <= cap * 2 ? 3 : 5;
  }

  // the pieces by the largest remainder, largest share first
  function pieceColours() {
    var count = pieces();
    var groups = state.order.map(function (k) { return { key: k, n: state.counts[k] }; });
    groups.sort(function (a, b) { return b.n - a.n || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0); });
    var sum = total();
    var shares = groups.map(function (g) { return Math.floor(g.n * count / sum); });
    var rest = groups.map(function (g) { return (g.n * count) % sum; });
    var given = shares.reduce(function (t, x) { return t + x; }, 0);
    while (given < count) {
      var best = 0;
      for (var i = 1; i < rest.length; i++) if (rest[i] > rest[best]) best = i;
      shares[best]++;
      rest[best] = -1;
      given++;
    }
    var out = [];
    groups.forEach(function (g, i) {
      var bud = budOf(g.key);
      for (var j = 0; j < shares[i]; j++) out.push({ body: bud.body || BUD_GREEN, pistils: bud.color });
    });
    return out;
  }

  // ---- drawing ----
  var ctx = canvas.getContext('2d');
  var scratch = document.createElement('canvas');
  scratch.width = scratch.height = 16;
  var sctx = scratch.getContext('2d', { willReadFrequently: true });
  var strip = new Image();
  strip.src = 'assets/stash/jar-layers.png';
  strip.onload = draw;

  function layer(frame, tint) {
    sctx.clearRect(0, 0, 16, 16);
    sctx.drawImage(strip, frame * 16, 0, 16, 16, 0, 0, 16, 16);
    if (tint != null) {
      var img = sctx.getImageData(0, 0, 16, 16), d = img.data;
      var r = (tint >> 16) & 255, g = (tint >> 8) & 255, b = tint & 255;
      for (var i = 0; i < d.length; i += 4) {
        d[i] = d[i] * r / 255;
        d[i + 1] = d[i + 1] * g / 255;
        d[i + 2] = d[i + 2] * b / 255;
      }
      sctx.putImageData(img, 0, 0);
    }
    ctx.drawImage(scratch, 0, 0);
  }

  function draw() {
    if (!strip.complete || !strip.naturalWidth) return;
    ctx.clearRect(0, 0, 16, 16);
    layer(FRAME.back);
    pieceColours().forEach(function (c, i) {
      layer(FRAME.piece + i, c.body);
      layer(FRAME.pistils + i, c.pistils);
    });
    layer(FRAME.front + state.jar);
    if (gift) layer(FRAME.gift);
    // the bar under an item, as the game draws it: black 13 × 2, the fill 1 px tall
    var n = total();
    if (n > 0) {
      var w = Math.min(1 + Math.floor(Math.min(n / capacity(), 1) * 12), 13);
      ctx.fillStyle = '#000';
      ctx.fillRect(2, 13, 13, 2);
      ctx.fillStyle = n >= capacity() ? '#ff5555' : '#7087ff';
      ctx.fillRect(2, 13, w, 1);
    }
  }

  // ---- the controls ----
  var tiers = root.querySelector('.jar-tiers');
  var budBox = root.querySelector('.jar-buds');
  var tip = root.querySelector('.jar-tip');

  JARS.forEach(function (jar, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<img src="assets/icons/' + jar.icon + '.png" alt="" width="16" height="16"><span>' + (jar.slots * SLOT).toLocaleString('en') + '</span>';
    b.setAttribute('aria-label', jar.name + ', ' + (jar.slots * SLOT).toLocaleString('en') + ' buds');
    b.title = jar.name;
    b.addEventListener('click', function () { state.jar = i; state.note = ''; update(); });
    tiers.appendChild(b);
  });

  BUDS.forEach(function (bud) {
    var b = document.createElement('button');
    b.type = 'button';
    b.title = bud.name;
    b.setAttribute('aria-label', 'Put in ' + bud.name);
    b.innerHTML = '<span class="slot"><img src="assets/icons/' + bud.icon + '.png" alt="" width="16" height="16"></span>';
    b.addEventListener('click', function () { put(bud); update(); });
    budBox.appendChild(b);
  });

  root.querySelectorAll('[data-amount]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.amount = +b.dataset.amount;
      root.querySelectorAll('[data-amount]').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
    });
  });
  root.querySelector('[data-jar-take]').addEventListener('click', function () { take(); update(); });
  root.querySelector('[data-jar-empty]').addEventListener('click', function () {
    state.counts = {};
    state.order = [];
    state.note = '';
    update();
  });

  function fmt(n) { return n.toLocaleString('en'); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function update() {
    var jar = JARS[state.jar];
    var n = total();
    // a jar too small for what's inside can't be picked: every step up keeps the stash
    Array.prototype.forEach.call(tiers.children, function (b, i) {
      b.setAttribute('aria-pressed', i === state.jar ? 'true' : 'false');
      b.disabled = i !== state.jar && JARS[i].slots < usedSlots();
    });
    var lines = ['<b>' + jar.name + '</b>'];
    // newest first, as they would come out
    state.order.slice().reverse().forEach(function (k) {
      lines.push('<i>' + esc(budOf(k).name) + ' ×' + fmt(state.counts[k]) + '</i>');
    });
    if (!n) lines.push('<i>Empty</i>');
    lines.push('<i class="jar-tip-room">' + fmt(n) + ' / ' + fmt(capacity()) + ' · ' + usedSlots() + ' of ' + jar.slots + ' slots taken</i>');
    var full = n && usedSlots() >= jar.slots && n < capacity() ? 'No slot left for another strain' : '';
    if (full) lines.push('<i class="jar-tip-warn">' + full + '</i>');
    if (state.note && state.note !== full) lines.push('<i' + (state.refused ? ' class="jar-tip-warn"' : '') + '>' + esc(state.note) + '</i>');
    tip.innerHTML = lines.join('<br>');
    canvas.setAttribute('aria-label', jar.name + ', ' + (n ? n + ' of ' + capacity() + ' buds' : 'empty'));
    draw();
  }

  root.hidden = false;
  update();
})();
