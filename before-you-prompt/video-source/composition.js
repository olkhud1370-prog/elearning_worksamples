/* Before You Prompt: video composition.
   renderAt(t) draws the frame for t seconds on the edited timeline. It keeps
   no state between calls, so any frame can be rendered in any order. Cue times
   come from cues.js (generated from the word alignment by tools/build_cues.py). */
(function () {
  'use strict';

  var C = window.CUE;
  var DURATION = window.TIMELINE.duration;
  var LH = 98;            // prompt line height (px)

  /* ---------- Easing and timing helpers ---------- */
  function clamp(x, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a || 0, x)); }
  function easeOut(p) { return 1 - Math.pow(1 - p, 3); }
  function easeInOut(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function prog(t, s, d) { return d <= 0 ? (t >= s ? 1 : 0) : clamp((t - s) / d); }
  function inP(t, s, d) { return easeOut(prog(t, s, d === undefined ? 0.4 : d)); }
  function outP(t, s, d) { return s == null ? 1 : 1 - easeOut(prog(t, s, d === undefined ? 0.25 : d)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function $(id) { return document.getElementById(id); }

  /* Text entrance: opacity plus a short rise. Exit: fade with a slight lift. */
  function show(el, t, start, end, opts) {
    opts = opts || {};
    var pin = inP(t, start, opts.inDur), pout = outP(t, end, opts.outDur);
    var o = pin * pout;
    var y = (1 - pin) * (opts.rise === undefined ? 18 : opts.rise) - (1 - pout) * 8;
    el.style.opacity = o.toFixed(4);
    el.style.transform = 'translateY(' + y.toFixed(2) + 'px)' + (opts.extra || '');
    el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
    return o;
  }
  function fade(el, o, transform) {
    el.style.opacity = o.toFixed(4);
    el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
    if (transform !== undefined) el.style.transform = transform;
  }

  /* ---------- Prompt tokens and editing states ---------- */
  var ORIGINAL = [
    ['w1', 'Write'], ['a1', 'a'], ['pro', 'professional'], ['email', 'email'], ['to', 'to'],
    ['sarah', 'Sarah'], ['mitchell', 'Mitchell,'], ['acc', 'account'], ['num', 'number'], ['n78', '78421,'],
    ['inf', 'informing'], ['her1', 'her'], ['that', 'that'], ['her2', 'her'], ['order', 'order'],
    ['will', 'will'], ['be', 'be'], ['delayed', 'delayed'], ['by', 'by'], ['three', 'three'],
    ['business', 'business'], ['days', 'days'], ['due', 'due'], ['to2', 'to'], ['a2', 'a'],
    ['conf', 'confidential'], ['supp', 'supplier'], ['contr', 'contract'], ['disp', 'dispute.'],
    ['this', 'This'], ['is', 'is'], ['her3', 'her'], ['third', 'third'], ['deliv', 'delivery'], ['delay', 'delay.'],
    ['ack', 'Acknowledge'], ['her4', 'her'], ['frus', 'frustration'], ['and', 'and'], ['maint', 'maintain'],
    ['an', 'an'], ['emp', 'empathetic,'], ['reas', 'reassuring'], ['tone', 'tone.']
  ];
  var NEW = {
    ca: 'a', cust1: 'customer,', cust2: 'customer',
    u1: 'Use', u2: 'a', u3: 'placeholder', u4: 'for', u5: 'the', u6: 'customer\u2019s', u7: 'name.',
    sup1: 'supply', sup2: 'delays.', any: 'any', inc: 'inconvenience', or: 'or', pot: 'potential',
    draft: 'Draft', them: 'them', their: 'their', use: 'use'
  };
  var TEXT = {};
  ORIGINAL.forEach(function (p) { TEXT[p[0]] = p[1]; });
  Object.keys(NEW).forEach(function (k) { TEXT[k] = NEW[k]; });

  function replace(list, oldIds, newIds) {
    var i = list.indexOf(oldIds[0]);
    var out = list.slice();
    out.splice(i, oldIds.length, ...newIds);
    return out;
  }
  var S = {};
  S.orig = ORIGINAL.map(function (p) { return p[0]; });
  S.noAccount = replace(S.orig, ['acc', 'num', 'n78'], []);
  S.placeholder = replace(S.noAccount, ['sarah', 'mitchell'], ['ca', 'cust1']).concat(['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7']);
  S.generalized = replace(S.placeholder, ['a2', 'conf', 'supp', 'contr', 'disp'], ['sup1', 'sup2']);
  S.noHistory = replace(S.generalized, ['this', 'is', 'her3', 'third', 'deliv', 'delay'], []);
  S.tone = replace(S.noHistory, ['her4'], ['any', 'inc', 'or', 'pot']);
  S.final = S.tone.map(function (id) {
    return { w1: 'draft', cust1: 'cust2', her1: 'them', her2: 'their', maint: 'use' }[id] || id;
  });

  var TR = 1.1; // reflow transition length (s)
  var EDITOR_A_END = C.s4_start_review - 0.55;  // editor gives way to the two-question model
  var EDITOR_B_END = C.s9_review - 0.6;         // revised prompt holds until the next scene is ready
  var TRANSITIONS = [
    [C.s5_remove_end + 0.1, 'noAccount'],
    [C.s5_placeholder - 0.25, 'placeholder'],
    [C.s6_general, 'generalized'],
    [C.s7_cannot_end + 0.15, 'noHistory'],
    [C.s7_acknowledge - 0.1, 'tone'],
    [C.s8_keep_end + 0.25, 'final']
  ];

  var layouts = {};   // state -> {pos: {id: [x, y, w]}, lines}
  var tokenEls = {}, ghostEls = {};

  function measure() {
    var m = $('measure');
    Object.keys(S).forEach(function (name) {
      m.innerHTML = '';
      S[name].forEach(function (id, i) {
        var s = document.createElement('span');
        s.textContent = TEXT[id];
        s.dataset.id = id;
        m.appendChild(s);
        if (i < S[name].length - 1) m.appendChild(document.createTextNode(' '));
      });
      var pos = {}, maxTop = 0;
      Array.prototype.forEach.call(m.children, function (s) {
        pos[s.dataset.id] = [s.offsetLeft, s.offsetTop, s.offsetWidth];
        maxTop = Math.max(maxTop, s.offsetTop);
      });
      layouts[name] = { pos: pos, lines: Math.round(maxTop / LH) + 1 };
    });
    m.innerHTML = '';
    var layer = $('tokenLayer');
    Object.keys(TEXT).forEach(function (id) {
      var s = document.createElement('span');
      s.className = 'tok';
      s.textContent = TEXT[id];
      layer.appendChild(s);
      tokenEls[id] = s;
      var g = s.cloneNode(true);
      layer.appendChild(g);
      ghostEls[id] = g;
    });
  }

  /* Token geometry and opacity at time t: [{id: {x, y, w, o}}, lines] */
  function promptAt(t) {
    var cur = 'orig', prev = null, start = -1;
    TRANSITIONS.forEach(function (tr) { if (t >= tr[0]) { prev = cur; cur = tr[1]; start = tr[0]; } });
    var L = layouts[cur], out = {}, lines = L.lines;
    if (!prev || t >= start + TR) {
      S[cur].forEach(function (id) { var p = L.pos[id]; out[id] = { x: p[0], y: p[1], w: p[2], o: 1, fresh: 0 }; });
      return { tok: out, lines: lines, state: cur, since: start };
    }
    var A = layouts[prev], p = (t - start) / TR;
    // Sequence: removed words fade (0 to 0.25), remaining words slide
    // (0.25 to 0.68), then new words fade in (0.62 to 1). Nothing overlaps.
    var pm = easeInOut(clamp((p - 0.25) / 0.43));
    var po = easeOut(clamp(p / 0.25)), pi = easeOut(clamp((p - 0.62) / 0.38));
    // Words that stay on their line slide sideways; words that change line
    // fade out in place and fade in at their new position (no crossing paths).
    var gOut = 1 - easeOut(clamp(p / 0.25)), gIn = pi;
    S[prev].forEach(function (id) {
      var a = A.pos[id], b = L.pos[id];
      if (b && Math.abs(a[1] - b[1]) < 4) out[id] = { x: lerp(a[0], b[0], pm), y: b[1], w: b[2], o: 1, fresh: 0 };
      else if (b) out[id] = { x: b[0], y: b[1] + 6 * (1 - gIn), w: b[2], o: gIn, fresh: 0, ghost: { x: a[0], y: a[1] - 6 * (1 - gOut), o: gOut } };
      else out[id] = { x: a[0], y: a[1] - 6 * po, w: a[2], o: 1 - po, fresh: 0 };
    });
    S[cur].forEach(function (id) {
      if (!A.pos[id]) { var b = L.pos[id]; out[id] = { x: b[0], y: b[1] + 6 * (1 - pi), w: b[2], o: pi, fresh: 1 }; }
    });
    lines = lerp(A.lines, L.lines, pm);
    return { tok: out, lines: lines, state: cur, since: start };
  }

  /* ---------- Highlights ---------- */
  // kind: info | mark | restricted | permitted | changed. labels: [[time, text], ...]
  var ID = function (s) { return s.split(' '); };
  var HIGHLIGHTS = [
    // Scene 2: what makes the prompt work
    { ids: ID('inf her1 that her2 order will be delayed by three business days'), kind: 'info', labels: [[0, 'Context']], from: C.s2_context, to: C.s2_but_also },
    { ids: ID('w1 a1 pro email'), kind: 'info', labels: [[0, 'Task']], from: C.s2_task, to: C.s2_but_also },
    { ids: ID('maint an emp reas tone'), kind: 'info', labels: [[0, 'Tone']], from: C.s2_tone, to: C.s2_but_also },
    // Scene 2: sensitive markers, not fixed yet
    { ids: ID('sarah mitchell acc num n78'), kind: 'mark', labels: [[0, 'Customer identity']], from: C.s2_sensitive, to: EDITOR_A_END },
    { ids: ID('a2 conf supp contr disp'), kind: 'mark', labels: [[0, 'Confidential detail']], from: C.s2_sensitive + 0.25, to: EDITOR_A_END },
    { ids: ID('this is her3 third deliv delay'), kind: 'mark', labels: [[0, 'Customer history']], from: C.s2_sensitive + 0.5, to: EDITOR_A_END },
    // Scene 5: customer identity
    { ids: ID('sarah mitchell'), kind: 'restricted', labels: [[0, 'Restricted'], [C.s5_replace, 'Replace']], from: C.s5_name, to: C.s5_placeholder - 0.05 },
    { ids: ID('acc num n78'), kind: 'restricted', labels: [[0, 'Restricted'], [C.s5_remove, 'Remove']], from: C.s5_account, to: C.s5_remove_end + 0.25 },
    { ids: ID('ca cust1 u1 u2 u3 u4 u5 u6 u7'), kind: 'changed', labels: [[0, 'Placeholder']], from: C.s5_placeholder - 0.25 + TR + 0.05, to: C.s6_next },
    // Scene 6: confidential cause
    { ids: ID('a2 conf supp contr disp'), kind: 'restricted', labels: [[0, 'Restricted']], from: C.s6_dispute, to: C.s6_general + 0.1 },
    { ids: ID('sup1 sup2'), kind: 'permitted', labels: [[0, 'Generalize (when permitted)']], from: Math.max(C.s6_supply, C.s6_general + TR + 0.05), to: C.s7_now },
    // Scene 7: individual history
    { ids: ID('this is her3 third deliv delay'), kind: 'restricted', labels: [[0, 'Individual history'], [C.s7_cannot, 'Remove']], from: C.s7_previous, to: C.s7_cannot_end + 0.2 },
    { ids: ID('ack any inc or pot frus'), kind: 'changed', labels: [[0, 'Replace personal history with tone guidance']], from: C.s7_acknowledge - 0.1 + TR + 0.05, to: C.s8_finally },
    // Scene 8: keep what is useful
    { ids: ID('three business days'), kind: 'permitted', labels: [[0, 'Keep']], from: C.s8_three_day, to: C.s8_keep_end + 0.25 },
    { ids: ID('pro'), kind: 'permitted', labels: [[0, 'Keep']], from: C.s8_requested_tone, to: C.s8_keep_end + 0.25 },
    { ids: ID('emp reas tone'), kind: 'permitted', labels: [[0, 'Keep']], from: C.s8_requested_tone + 0.2, to: C.s8_keep_end + 0.25 },
    // Scene 9: what was kept
    { ids: ID('draft a1 pro email'), kind: 'permitted', labels: [[0, 'Kept']], from: C.s9_kept, to: EDITOR_B_END },
    { ids: ID('three business days'), kind: 'permitted', labels: [[0, 'Kept']], from: C.s9_kept + 0.2, to: EDITOR_B_END },
    { ids: ID('emp reas tone'), kind: 'permitted', labels: [[0, 'Kept']], from: C.s9_kept + 0.4, to: EDITOR_B_END }
  ];
  var hlEls = [], lblEls = [];

  function buildHighlights() {
    HIGHLIGHTS.forEach(function (h) {
      var segs = [];
      for (var i = 0; i < 4; i++) {
        var d = document.createElement('div');
        d.className = 'hl ' + h.kind;
        $('hlLayer').appendChild(d);
        segs.push(d);
      }
      hlEls.push(segs);
      var l = document.createElement('div');
      l.className = 'lbl ' + h.kind;
      $('labelLayer').appendChild(l);
      lblEls.push(l);
    });
  }

  function drawHighlights(t, P) {
    HIGHLIGHTS.forEach(function (h, hi) {
      var o = inP(t, h.from, 0.35) * outP(t, h.to, 0.25);
      var segs = hlEls[hi], lbl = lblEls[hi];
      var toks = h.ids.map(function (id) { return P.tok[id] ? { id: id, g: P.tok[id] } : null; })
        .filter(function (x) { return x && x.g.o > 0.02; });
      if (o <= 0.001 || !toks.length) {
        segs.forEach(function (s) { s.style.visibility = 'hidden'; });
        lbl.style.visibility = 'hidden';
        return;
      }
      // group tokens on the same line into one rectangle
      var lines = [];
      toks.forEach(function (k) {
        var last = lines[lines.length - 1];
        if (last && Math.abs(last.y - k.g.y) < 4) { last.x2 = k.g.x + k.g.w; last.o = Math.min(last.o, k.g.o); }
        else lines.push({ x: k.g.x, x2: k.g.x + k.g.w, y: k.g.y, o: k.g.o });
      });
      segs.forEach(function (s, i) {
        var ln = lines[i];
        if (!ln) { s.style.visibility = 'hidden'; return; }
        s.style.visibility = 'visible';
        s.style.left = (ln.x - 8) + 'px';
        s.style.top = (ln.y + 22) + 'px';
        s.style.width = (ln.x2 - ln.x + 16) + 'px';
        s.style.height = '58px';
        s.style.opacity = (o * ln.o).toFixed(4);
        s.style.transform = 'scaleX(' + (0.96 + 0.04 * inP(t, h.from, 0.35)).toFixed(4) + ')';
        s.style.transformOrigin = '0 50%';
      });
      // label: switch text with a short dip
      var text = h.labels[0][1], sw = null;
      h.labels.forEach(function (l) { if (t >= l[0]) { text = l[1]; if (l[0] > 0) sw = l[0]; } });
      var dip = 1;
      h.labels.forEach(function (l) { if (l[0] > 0) dip = Math.min(dip, clamp(Math.abs(t - l[0]) / 0.18)); });
      if (lbl.textContent !== text) lbl.textContent = text;
      var first = lines[0];
      lbl.style.visibility = 'visible';
      lbl.style.left = (first.x - 8) + 'px';
      lbl.style.top = (first.y - 14 + (1 - inP(t, h.from, 0.35)) * 6) + 'px';
      lbl.style.opacity = (o * first.o * dip).toFixed(4);
    });
  }

  /* ---------- Laptop screen homography (scene 1) ---------- */
  function homography(w, h, q) {
    // maps (0,0),(w,0),(w,h),(0,h) to quad q[0..3]; returns CSS matrix3d
    var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = q[i][0], v = q[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    for (var c = 0; c < 8; c++) {           // Gaussian elimination
      var piv = c;
      for (var r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
      var tmp = A[c]; A[c] = A[piv]; A[piv] = tmp; tmp = b[c]; b[c] = b[piv]; b[piv] = tmp;
      for (r = 0; r < 8; r++) if (r !== c) {
        var f = A[r][c] / A[c][c];
        for (var k = c; k < 8; k++) A[r][k] -= f * A[c][k];
        b[r] -= f * b[c];
      }
    }
    var H = b.map(function (v, i2) { return v / A[i2][i2]; });
    return 'matrix3d(' + [H[0], H[3], 0, H[6], H[1], H[4], 0, H[7], 0, 0, 1, 0, H[2], H[5], 0, 1].join(',') + ')';
  }
  // measured from the lit screen in the photograph, plus the 1 px clear border
  var SCREEN_QUAD = [[993, 180.2], [1784.8, 213.8], [1720.6, 765], [928, 678.6]];

  /* ---------- Static setup ---------- */
  function setup() {
    $('screen').style.transform = homography(1000, 614, SCREEN_QUAD);
    var bars = $('skeleton').children;
    [1.0, 0.94, 0.98, 0.9, 0.56].forEach(function (w, i) {
      bars[i].style.width = (w * 100) + '%';
      bars[i].style.top = (i * LH + 37) + 'px';
    });
    measure();
    buildHighlights();
    HEADINGS.forEach(function (h) {
      var d = document.createElement('div');
      d.className = 'ehead' + (h.icon ? '' : ' plain');
      d.innerHTML = (h.icon ? '<span class="etile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[h.icon] + '</svg></span>' : '') +
        '<div><p class="etitle">' + h.text + '</p>' + (h.act ? '<p class="eact">' + h.act + '</p>' : '') + '</div>';
      $('heading').appendChild(d);
      h.el = d;
    });
    buildChips();
  }

  var ICONS = {
    identity: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6.5 16a3 3 0 0 1 5 0M14 10h4M14 14h3"/>',
    reason: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/><path d="M12 8v4l3 2"/>',
    keep: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'
  };
  var HEADINGS = [
    { text: 'Your draft prompt', from: C.s2_before_submit + 0.5, to: C.s2_lets_look - 0.1 },
    { text: 'Original prompt', from: C.s2_lets_look, to: EDITOR_A_END },
    { icon: 'identity', text: 'Customer identity', act: 'Remove / Replace', from: C.s5_first - 0.3, to: C.s6_next - 0.1 },
    { icon: 'reason', text: 'Reason for the delay', act: 'Generalize', from: C.s6_next, to: C.s7_now - 0.1 },
    { icon: 'history', text: 'Customer history', act: 'Replace with tone guidance', from: C.s7_now, to: C.s8_finally - 0.1 },
    { icon: 'keep', text: 'Useful details to keep', act: 'Keep', from: C.s8_finally, to: C.s9_take_look - 0.1 },
    { text: 'Revised prompt', from: C.s9_take_look, to: EDITOR_B_END }
  ];

  /* ---------- Two-question filter model (scene 4, deep navy) ---------- */
  // Abstract pieces of information. They never name worked-example details.
  // pass: 0 = not permitted (stops at the permission boundary),
  //       1 = permitted but not needed, 2 = permitted and relevant.
  var CHIPS = [
    { w: 150, pass: 2 }, { w: 118, pass: 0 }, { w: 166, pass: 2 },
    { w: 132, pass: 1 }, { w: 142, pass: 0 }, { w: 124, pass: 2 }
  ];
  // [left, width] of each lane in stage pixels; lanes share one row
  var BOX = { draft: [80, 210], perm: [380, 480], rel: [990, 480], out: [1560, 290] };
  var BOX_TOP = 570, CHIP_STEP = 40, CHIP_TOP = 20, LANE_MID = 570 + 135;
  var chipEls = [];
  function buildChips() {
    CHIPS.forEach(function (c) {
      var d = document.createElement('div');
      d.className = 'chip';
      d.style.width = c.w + 'px';
      $('chips').appendChild(d);
      chipEls.push(d);
    });
    // connectors join the panel edges at the centre of the information path
    [[290, 340], [900, 950], [1510, 1560]].forEach(function (g, i) {
      var el = $('fa' + (i + 1));
      el.style.left = Math.round((g[0] + g[1]) / 2 - 22) + 'px';
      el.style.top = (LANE_MID - 12) + 'px';
    });
  }
  function slotXY(box, i, w) {
    var b = BOX[box];
    return [b[0] + Math.round((b[1] - w) / 2), BOX_TOP + CHIP_TOP + i * CHIP_STEP];
  }
  var F = {
    start: C.s4_start_review - 0.35,
    boxes: C.s4_start_review - 0.2,   // whole framework enters with the scene
    // Items follow the voice: they enter on "share", stop on "AI tool", and
    // move to Relevance only once the second question has begun.
    q1: C.s4_q1, enter: C.s4_q1 + 0.8, block: C.s4_q1 + 2.4, move1: C.s4_q2 + 0.45,
    // Unneeded item drops on "need"; the rest reach the outcome after "task".
    q2: C.s4_q2, drop: C.s4_q2 + 2.75,
    out: C.s4_q2_end + 0.05, move3: C.s4_q2_end + 0.05
  };
  function rgba(c, a) { return 'rgba(' + c.join(',') + ',' + a.toFixed(3) + ')'; }
  var MIST = [223, 236, 244], CORAL = [240, 167, 153], CORAL_FILL = [243, 196, 187],
      MINT = [142, 215, 182], MINT_FILL = [191, 232, 212], SKY = [169, 198, 242];
  function mix(a, b, p) { return [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)].map(Math.round); }
  function drawFilter(t) {
    show($('fcDraft'), t, F.start, null, { rise: 14 });
    ['fcPerm', 'fcRel', 'fcOut'].forEach(function (id, i) {
      var col = $(id), pin = inP(t, F.boxes + i * 0.12, 0.45);
      fade(col, pin, 'translateY(' + ((1 - pin) * 16).toFixed(2) + 'px)');
      var at = [F.q1, F.q2, F.out][i];
      var label = col.querySelector('.flabel'), q = col.querySelector('.fq'), card = col.querySelector('.fcard');
      if (i < 2) {
        // stage label is visible with the panel; the question is revealed as it is spoken
        // and turns bold, on "permitted" and on "what information", until it has been asked
        show(q, t, at - 0.05, null, { rise: 16, inDur: 0.55 });
        var bold = inP(t, at + [0.2, 0.6][i], 0.4) * outP(t, i === 0 ? F.q2 : F.out, 0.5);
        q.style.fontWeight = Math.round(600 + 200 * bold);
        var active = i === 0 ? inP(t, F.q1, 0.4) * outP(t, F.q2, 0.5) : inP(t, F.q2, 0.4) * outP(t, F.out, 0.5);
        card.style.borderColor = rgba(SKY, 0.12 + 0.6 * active);
        card.style.background = 'rgba(255,255,255,' + (0.055 + 0.04 * active).toFixed(3) + ')';
        label.style.opacity = (0.75 + 0.25 * Math.max(active, inP(t, at, 0.3))).toFixed(3);
      } else {
        label.style.opacity = 1;
        col.querySelector('.lane').style.borderColor = rgba(MINT, 0.14 + 0.66 * inP(t, F.move3 + 0.3, 0.5));
      }
    });
    ['fa1', 'fa2', 'fa3'].forEach(function (id, i) { fade($(id), inP(t, F.boxes + 0.2 + i * 0.12, 0.4)); });
    var gate = $('fcPerm').querySelector('.fgate'), g = inP(t, F.block, 0.35);
    gate.style.opacity = g.toFixed(3);
    gate.style.transform = 'scaleY(' + (0.3 + 0.7 * g).toFixed(4) + ')';
    // Every item enters the permission check; only permitted items continue;
    // only permitted, relevant items reach the outcome.
    var relIdx = 0, outIdx = 0;
    CHIPS.forEach(function (c, i) {
      var el = chipEls[i];
      var vis = inP(t, F.start + 0.25 + i * 0.08, 0.35);
      var k0 = easeInOut(prog(t, F.enter + i * 0.08, 0.7));
      var a0 = slotXY('draft', i, c.w), a1 = slotXY('perm', i, c.w);
      var pos = [lerp(a0[0], a1[0], k0), lerp(a0[1], a1[1], k0)];
      var bg = MIST, bga = 0.9, bd = null, alpha = 1, nudge = 0;
      if (c.pass === 0) {
        var r = inP(t, F.block + i * 0.05, 0.35);
        bg = mix(MIST, CORAL_FILL, r); bga = 0.9 + 0.1 * r;
        bd = r > 0 ? rgba(CORAL, r) : null;
        var kb = prog(t, F.move1, 0.8);
        nudge = Math.sin(Math.PI * kb) * 34 * (1 - kb * 0.4);
      } else {
        var ri = relIdx++;
        var k1 = easeInOut(prog(t, F.move1 + ri * 0.1, 0.75));
        var b1 = slotXY('rel', ri, c.w);
        pos = [lerp(pos[0], b1[0], k1), lerp(pos[1], b1[1], k1)];
        if (c.pass === 1) {
          alpha = 1 - 0.62 * inP(t, F.drop, 0.5);
          bd = alpha < 0.999 ? rgba(MIST, (1 - alpha) * 1.4) : null;
        } else {
          var oi = outIdx++;
          var k3 = easeInOut(prog(t, F.move3 + oi * 0.1, 0.75));
          var b3 = slotXY('out', oi, c.w);
          pos = [lerp(pos[0], b3[0], k3), lerp(pos[1], b3[1], k3)];
          var gr = inP(t, F.move3 + oi * 0.1 + 0.4, 0.4);
          bg = mix(MIST, MINT_FILL, gr);
          bd = gr > 0 ? rgba(MINT, gr) : null;
        }
      }
      el.style.opacity = (vis * alpha).toFixed(4);
      el.style.visibility = vis > 0.001 ? 'visible' : 'hidden';
      el.style.transform = 'translate(' + (pos[0] + nudge).toFixed(2) + 'px,' + (pos[1] + (1 - vis) * 12).toFixed(2) + 'px)';
      el.style.background = rgba(bg, bga);
      el.style.borderColor = bd || 'transparent';
      el.style.borderStyle = c.pass === 1 ? 'dashed' : 'solid';
    });
    show($('tagBlocked'), t, F.block + 0.3, null, { rise: 8 });
    show($('tagUnneeded'), t, F.drop + 0.3, null, { rise: 8 });
  }

  // Boxed items on navy: all arrive dimmed from `start`; each lights up at its
  // mark and hands the emphasis on at the next one (marks has one extra, the end).
  function drawBoxes(t, ids, start, marks) {
    ids.forEach(function (id, i) {
      var box = $(id), pin = inP(t, start + i * 0.12, 0.45);
      fade(box, pin, 'translateY(' + ((1 - pin) * 16).toFixed(2) + 'px)');
      var lit = inP(t, marks[i] - 0.1, 0.4);
      var em = lit * outP(t, marks[i + 1] - 0.1, 0.45);
      box.style.borderColor = rgba(SKY, 0.12 + 0.6 * em);
      box.style.background = 'rgba(255,255,255,' + (0.055 + 0.04 * em).toFixed(3) + ')';
      box.firstElementChild.style.opacity = (0.5 + 0.5 * lit).toFixed(3);
      var p = box.querySelector('p');
      p.style.opacity = (0.6 + 0.4 * lit).toFixed(3);
      p.style.fontWeight = Math.round(600 + 200 * em);
    });
  }

  /* ---------- Scene backgrounds ---------- */
  // Each scene change crossfades content and background together (0.5 s),
  // so no frame shows an empty intermediate background.
  var COLORS = { white: [245, 248, 252], mist: [223, 236, 244], navy: [25, 53, 77] };
  function bgAt(t, keys) {
    var c = COLORS.white;
    keys.forEach(function (k) { c = mix(c, COLORS[k[1]], easeInOut(prog(t, k[0] - 0.05, 0.5))); });
    return 'rgb(' + c.join(',') + ')';
  }

  /* ---------- Scene windows ---------- */
  // Version 3: each scene holds until the next composition is ready, then
  // they crossfade. Order: editor (original prompt) > two-question model >
  // scenario policy > editor (revisions) > steps > tasks > closing > end card.
  var EDITOR_A = [C.s2_before_submit + 0.38, EDITOR_A_END];
  var QUESTIONS = [EDITOR_A_END + 0.05, C.s4_apply_end + 0.3];
  var POLICY = [QUESTIONS[1] + 0.05, C.s5_first - 0.6];
  var EDITOR_B = [POLICY[1] + 0.05, EDITOR_B_END];
  var STEPS = [EDITOR_B_END + 0.05, C.s9_same - 0.1];
  var TASKS = [STEPS[1] + 0.05, C.s10_before - 0.8];
  var CLOSING = TASKS[1] + 0.05;
  var END = C.end_card;
  var BG_KEYS = [[QUESTIONS[0], 'navy'], [POLICY[0], 'mist'], [EDITOR_B[0], 'white'], [STEPS[0], 'navy']];

  function renderAt(t) {
    /* Scene 1: opening photo and title */
    // title slide: music, then the first lines of narration. The title never
    // fades; the whole slide cuts to the laptop shot at "You gather".
    var COVER_CUT = C.s1_gather - 0.1;
    var coverOn = t < COVER_CUT;
    fade($('photo1'), coverOn ? 1 : 0);
    $('photo1').firstElementChild.style.transform = 'scale(' + (1.06 - 0.06 * easeOut(prog(t, 0, COVER_CUT + 0.5))).toFixed(5) + ')';
    $('stage').style.background = bgAt(t, BG_KEYS);
    fade($('cover'), coverOn ? 1 : 0);
    show($('title'), t, 0.05, coverOn ? null : 0, { inDur: 0.35, rise: 14 });
    show($('subtitle'), t, 0.2, coverOn ? null : 0, { inDur: 0.35, rise: 14 });

    /* Scene 1: laptop bridge and zoom into the editor */
    var z0 = C.s2_before_submit - 0.05;
    var p2 = (coverOn ? 0 : 1) * outP(t, z0 + 0.42, 0.3);
    fade($('photo2'), p2);
    var zoom = easeInOut(prog(t, z0, 0.72));
    var drift = 1 + 0.025 * prog(t, COVER_CUT, z0 - COVER_CUT);
    $('photo2Inner').style.transform = 'scale(' + (drift * lerp(1, 2.35, zoom)).toFixed(5) + ')';
    var scr = $('screen');
    scr.style.opacity = inP(t, C.s1_put_together, 0.45).toFixed(4);
    Array.prototype.forEach.call(scr.querySelectorAll('.mini-lines i, .mini-head span, .mini-btn'), function (el, i) {
      var q = inP(t, C.s1_put_together + 0.1 + i * 0.09, 0.35);
      el.style.opacity = q.toFixed(4);
      el.style.transform = 'translateY(' + ((1 - q) * 10).toFixed(2) + 'px)';
    });

    /* Prompt editor */
    var inA = t >= EDITOR_A[0] - 0.01 && t <= EDITOR_A[1] + 0.4;
    var inB = t >= EDITOR_B[0] - 0.01 && t <= EDITOR_B[1] + 0.4;
    var scene = $('editorScene');
    if (inA || inB) {
      var w = inA ? EDITOR_A : EDITOR_B;
      var eo = inP(t, w[0], inA ? 0.35 : 0.5) * outP(t, w[1], 0.45);
      fade(scene, eo);
      var sc = inA ? lerp(0.92, 1, easeOut(prog(t, w[0], 0.6))) * lerp(0.985, 1, easeOut(prog(t, C.s2_closer_look, 0.8)))
                   : lerp(0.97, 1, easeOut(prog(t, w[0], 0.5)));
      var P = promptAt(t);
      var textH = Math.round(P.lines * LH);
      $('textArea').style.height = textH + 'px';
      var cardH = $('card').offsetHeight;
      var top = Math.round((1080 - cardH) / 2) + 58;
      if (inB && t > C.s9_removing - 0.5) top = Math.round(lerp(top, top - 46, easeInOut(prog(t, C.s9_removing - 0.5, 0.6))));
      $('card').style.top = top + 'px';
      $('card').style.transform = 'scale(' + sc.toFixed(5) + ')';
      $('heading').style.top = (top - 84 - 34) + 'px';
      // skeleton before the text is revealed
      var sk = inA ? outP(t, C.s2_lets_look, 0.3) : 0;
      fade($('skeleton'), sk);
      // text: staggered line reveal in scene 2, whole card in phase B
      Object.keys(tokenEls).forEach(function (id) {
        var el = tokenEls[id], g = P.tok[id];
        if (!g) { el.style.visibility = 'hidden'; ghostEls[id].style.visibility = 'hidden'; return; }
        var line = Math.round(g.y / LH);
        var rv = inA ? inP(t, C.s2_lets_look + 0.15 + line * 0.12, 0.45) : 1;
        var o = g.o * rv;
        el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
        el.style.opacity = o.toFixed(4);
        el.style.transform = 'translate(' + g.x.toFixed(2) + 'px,' + (g.y + (1 - rv) * 14).toFixed(2) + 'px)';
        // newly resolved final wording is tinted briefly
        var tint = (P.state === 'final' && g.fresh === 0 && t > P.since && ['draft', 'cust2', 'them', 'their', 'use'].indexOf(id) >= 0)
          ? 1 - prog(t, P.since + TR + 0.6, 1.0) : 0;
        if (P.state === 'final' && t < P.since + TR && ['draft', 'cust2', 'them', 'their', 'use'].indexOf(id) >= 0) tint = 1;
        var gh = ghostEls[id];
        if (g.ghost && g.ghost.o > 0.001) {
          gh.style.visibility = 'visible';
          gh.style.opacity = g.ghost.o.toFixed(4);
          gh.style.transform = 'translate(' + g.ghost.x.toFixed(2) + 'px,' + g.ghost.y.toFixed(2) + 'px)';
        } else gh.style.visibility = 'hidden';
        el.style.color = tint > 0 ? 'rgb(' + [lerp(25, 49, tint), lerp(53, 87, tint), lerp(77, 183, tint)].map(Math.round).join(',') + ')' : '';
      });
      drawHighlights(t, P);
      HEADINGS.forEach(function (h) { show(h.el, t, h.from, h.to, { inDur: 0.4, outDur: 0.22, rise: 10 }); });
      // removed or replaced strip
      var strip = $('summaryStrip');
      strip.style.top = (top + cardH + 24) + 'px';
      if (inB) {
        strip.style.visibility = 'visible';
        strip.style.opacity = 1;
        show(strip.querySelector('.strip-title'), t, C.s9_removing, EDITOR_B_END, { rise: 10 });
        ['sum1', 'sum2', 'sum3'].forEach(function (id, i) { show($(id), t, C.s9_removing + 0.25 + i * 0.35, EDITOR_B_END, { rise: 10 }); });
      } else strip.style.visibility = 'hidden';
    } else {
      fade(scene, 0);
    }

    /* Scene 3: scenario policy (mist blue) */
    if (t > POLICY[0] - 0.1 && t < POLICY[1] + 0.6) {
      fade($('policyScene'), inP(t, POLICY[0], 0.5) * outP(t, POLICY[1], 0.45));
      show($('polTitle'), t, POLICY[0] + 0.15, null);
      show($('panelOk'), t, C.s3_approved - 0.35, null, { rise: 14 });
      show($('ok1'), t, C.s3_approved, null);
      show($('panelNo'), t, C.s3_however, null, { rise: 14 });
      show($('no1'), t, C.s3_records, null);
      show($('no2'), t, C.s3_histories, null);
      show($('no3'), t, C.s3_contract, null);
      show($('ok2'), t, C.s3_generalized, null);
      var focus = inP(t, C.s3_generalized + 0.2, 0.45);
      ['ok1', 'no1', 'no2', 'no3'].forEach(function (id) { $(id).style.color = 'rgba(25,53,77,' + (1 - 0.42 * focus).toFixed(3) + ')'; });
      $('ok2').style.background = 'rgba(227,241,234,' + focus.toFixed(3) + ')';
      $('ok2').style.boxShadow = 'inset 4px 0 0 rgba(40,120,94,' + focus.toFixed(3) + ')';
      show($('polNote'), t, C.s3_generalized_end + 0.45, null, { rise: 10, inDur: 0.5 });
    } else fade($('policyScene'), 0);

    /* Scene 4: two guiding questions (deep navy) */
    if (t > QUESTIONS[0] - 0.1 && t < QUESTIONS[1] + 0.6) {
      fade($('questionScene'), inP(t, QUESTIONS[0], 0.4) * outP(t, QUESTIONS[1], 0.45));
      drawFilter(t);
    } else fade($('questionScene'), 0);

    /* Scene 9: after the draft (deep navy). Both boxes arrive together; each
       one lights up as it is named, with the arrow drawn between them. */
    if (t > STEPS[0] - 0.1 && t < STEPS[1] + 0.6) {
      fade($('stepsScene'), outP(t, STEPS[1], 0.28));  // clear before the next boxes arrive
      drawBoxes(t, ['st1', 'st2'], STEPS[0] + 0.24, [C.s9_review, C.s9_add, C.s9_add_end + 0.6]);
      var lk = easeInOut(prog(t, C.s9_add - 0.55, 0.5));
      $('stLink').style.visibility = lk > 0 ? 'visible' : 'hidden';
      $('stLink').querySelector('i').style.transform = 'scaleX(' + lk.toFixed(4) + ')';
      $('stLink').querySelector('svg').style.opacity = clamp((lk - 0.7) / 0.3).toFixed(3);
    } else fade($('stepsScene'), 0);

    /* Scene 9: everyday tasks (deep navy), from "The same approach applies" */
    if (t > TASKS[0] - 0.1 && t < TASKS[1] + 0.6) {
      fade($('tasksScene'), outP(t, TASKS[1], 0.45));
      drawBoxes(t, ['tk1', 'tk2', 'tk3'], TASKS[0] + 0.24,
        [C.s9_drafting, C.s9_summarizing, C.s9_preparing, C.s9_preparing_end + 0.35]);
    } else fade($('tasksScene'), 0);

    /* Scene 10: closing split screen (deep navy panel, photograph right) */
    var cin = inP(t, CLOSING, 0.55);
    fade($('closing'), cin);
    if (cin > 0) {
      $('closePhoto').style.opacity = outP(t, END + 0.1, 0.6).toFixed(4);
      $('closePhoto').firstElementChild.style.transform = 'scale(' + (1.04 - 0.04 * easeOut(prog(t, CLOSING, END - CLOSING))).toFixed(5) + ')';
      $('closeText').style.opacity = outP(t, END - 0.1, 0.4).toFixed(4);
      // the checklist holds until the takeaway is ready, then they crossfade
      var listOut = C.s10_right_info_word - 0.55;
      show($('clKicker'), t, C.s10_before - 0.1, listOut, { outDur: 0.35 });
      show($('cl1'), t, C.s10_check, listOut, { outDur: 0.35 });
      show($('cl2'), t, C.s10_retain, listOut, { outDur: 0.35 });
      show($('cl3'), t, C.s10_remove, listOut, { outDur: 0.35 });
      show($('cl4'), t, C.s10_generalize, listOut, { outDur: 0.35 });
      show($('cr1'), t, listOut + 0.18, null, { inDur: 0.5, rise: 22 });
      show($('cr2'), t, Math.max(C.s10_within, listOut + 0.6), null, { inDur: 0.5, rise: 22 });
    }

    /* End card (deep navy) with the music cue */
    var ec = inP(t, END + 0.1, 0.6);
    fade($('endCard'), ec);
    show($('endTitle'), t, END + 0.45, null, { inDur: 0.6, rise: 20 });
    show($('endText'), t, END + 0.75, null, { inDur: 0.6, rise: 20 });
    show($('endIcon'), t, END + 0.75, null, { inDur: 0.6, rise: 20 });
  }

  /* ---------- Boot ---------- */
  var params = new URLSearchParams(location.search);
  window.compositionReady = document.fonts.load('500 40px Manrope').then(function () {
    return Promise.all(Array.prototype.map.call(document.images, function (img) {
      return img.complete ? null : new Promise(function (r) { img.onload = img.onerror = r; });
    }));
  }).then(function () {
    setup();
    window.renderAt = renderAt;
    window.DURATION = DURATION;
    if (params.has('render')) { document.body.classList.add('render'); renderAt(0); return; }
    fit();
    window.addEventListener('resize', fit);
    var t0 = parseFloat(params.get('t') || '0');
    renderAt(t0);
    if (params.has('preview')) preview(t0);
  });

  function fit() {
    var s = Math.min(innerWidth / 1920, innerHeight / 1080);
    $('stage').style.transform = 'scale(' + s + ')';
    $('stage').style.margin = '0';
    $('viewport').style.placeItems = 'start';
    $('stage').style.position = 'absolute';
    $('stage').style.left = ((innerWidth - 1920 * s) / 2) + 'px';
    $('stage').style.top = ((innerHeight - 1080 * s) / 2) + 'px';
  }

  function preview(t0) {
    var audio = $('audio'), ctl = $('controls'), scrub = $('scrub');
    ctl.hidden = false;
    scrub.max = DURATION;
    audio.currentTime = t0;
    $('play').onclick = function () { if (audio.paused) audio.play(); else audio.pause(); };
    scrub.oninput = function () { audio.currentTime = +scrub.value; renderAt(+scrub.value); };
    (function loop() {
      var t = audio.currentTime;
      if (!audio.paused) { renderAt(t); scrub.value = t; }
      $('clock').textContent = t.toFixed(2);
      $('play').textContent = audio.paused ? 'Play' : 'Pause';
      requestAnimationFrame(loop);
    })();
  }
})();
