/* 彩虹谷 · 下册新加的四个玩法（画面）：打包信件、铺地砖、拼花坛、搭竹竿舞台。出题、判定、提示都在 down.js，这里只管画和点。 */
(function () {
  'use strict';
  const { h, sfx } = App;
  const T = (act, o) => Down.tips(act, o);

  /* 一个数字框：－100 －10 － 数 ＋ ＋10 ＋100（和河对岸的一样） */
  function field(o) {
    let v = 0;
    const num = h('b', { class: 'fv' }, '0');
    const set = n => { v = Math.max(0, Math.min(o.max, n)); num.textContent = v; sfx.tap(); if (o.on) o.on(v); };
    const b = (d, t) => h('button', { class: 'fb' + (Math.abs(d) > 1 ? ' big' : ''), 'data-f': (o.id || '') + (d > 0 ? '+' : '') + d, onclick: () => set(v + d) }, t);
    const big = o.max >= 200 ? [100, 10] : o.max >= 20 ? [10] : [];
    const el = h('div', { class: 'fld' }, o.label ? h('span', { class: 'fl', html: o.label }) : null,
      h('div', { class: 'fbox' }, big.map(d => b(-d, '−' + d)), b(-1, '−'), num, b(1, '＋'), big.slice().reverse().map(d => b(d, '＋' + d))), o.unit ? h('span', { class: 'fu' }, o.unit) : null);
    return { el, get: () => v, set: n => { v = n; num.textContent = v; if (o.on) o.on(v); } };
  }


  /* ───────── 场景底图：邮局、舞台（放在 .work 最底下，不挡点击） ───────── */
  function sceneBg(kind) {
    let s = '<svg class="sc-svg" viewBox="0 0 700 560" preserveAspectRatio="xMidYMid slice">';
    if (kind === 'post') {
      s += '<defs><linearGradient id="scW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf4ff"/><stop offset="1" stop-color="#d8e9fb"/></linearGradient><linearGradient id="scF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dfc0"/><stop offset="1" stop-color="#e2c49a"/></linearGradient></defs>';
      s += '<rect width="700" height="420" fill="url(#scW)"/><rect y="420" width="700" height="140" fill="url(#scF)"/>';
      for (let i = 0; i < 8; i++) s += '<path d="M' + (i * 100 - 40) + ' 560 L' + (350 + (i * 100 - 390) * 0.45) + ' 420" stroke="#d2b183" stroke-width="2"/>';
      s += '<path d="M0 470 H700 M0 515 H700" stroke="#d2b183" stroke-width="2" opacity=".7"/>';
      for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const x = 40 + c * 48, y = 70 + r * 40; s += '<rect x="' + x + '" y="' + y + '" width="42" height="34" rx="4" fill="#fff" stroke="#b9cfe6" stroke-width="2"/>' + ((r * 6 + c) % 3 ? '<rect x="' + (x + 8) + '" y="' + (y + 10) + '" width="26" height="16" rx="2" fill="' + ['#ffe2ea', '#fff3d6', '#e2f1ff'][c % 3] + '" stroke="#e0c08e"/>' : ''); }
      s += '<rect x="480" y="66" width="170" height="110" rx="14" fill="#fff" stroke="#b9cfe6" stroke-width="4"/><rect x="490" y="76" width="150" height="90" rx="8" fill="#cfeaff"/><path d="M490 146 Q540 116 600 136 T640 128 V166 H490Z" fill="#a8dcae"/><circle cx="610" cy="102" r="14" fill="#ffe08a"/>';
      /* 邮筒不放进底图：会挡住右边的数字框 */
      s += '<ellipse cx="350" cy="430" rx="330" ry="26" fill="#fff" opacity=".35"/>';
    } else {
      s += '<defs><radialGradient id="scSpot" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff7cc" stop-opacity=".9"/><stop offset="1" stop-color="#fff7cc" stop-opacity="0"/></radialGradient><linearGradient id="scS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f2a52"/><stop offset="1" stop-color="#5e3f73"/></linearGradient><linearGradient id="scB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c08a"/><stop offset="1" stop-color="#c98a55"/></linearGradient></defs>';
      s += '<rect width="700" height="440" fill="url(#scS)"/>';
      for (let i = 0; i < 24; i++) s += '<circle cx="' + (30 + (i * 97) % 640) + '" cy="' + (20 + (i * 53) % 160) + '" r="' + (1 + i % 3) + '" fill="#fff" opacity=".6"/>';
      s += '<path class="sc-beam" d="M350 0 L180 440 H520Z" fill="url(#scSpot)"/>';
      s += '<rect y="430" width="700" height="130" fill="url(#scB)"/>' + Array.from({ length: 9 }, (_, i) => '<path d="M' + (i * 90) + ' 430 V560" stroke="#b07440" stroke-width="2" opacity=".5"/>').join('');
      s += '<path d="M0 0 H120 Q100 200 130 440 H0Z" fill="#e8577e"/><path d="M700 0 H580 Q600 200 570 440 H700Z" fill="#e8577e"/><path d="M30 0 Q40 220 20 440 M70 0 Q86 220 70 440 M630 0 Q614 220 630 440 M670 0 Q660 220 680 440" stroke="#c93d63" stroke-width="5" fill="none"/>';
      s += '<path d="M0 0 H700 V36 Q650 60 600 36 Q550 60 500 36 Q450 60 400 36 Q350 60 300 36 Q250 60 200 36 Q150 60 100 36 Q50 60 0 36Z" fill="#ff8fab"/>';
      s += '<g fill="#7ec46a" stroke="#4f8a3e" stroke-width="2"><rect x="150" y="80" width="14" height="350" rx="7"/><rect x="536" y="80" width="14" height="350" rx="7"/><rect x="150" y="80" width="400" height="14" rx="7"/></g>';
    }
    return s + '</svg>';
  }
  function addBg(ctx, kind) { const w = ctx.work; w.classList.add('sc-on', 'sc-' + kind); w.prepend(h('div', { class: 'sc-bg', html: sceneBg(kind) })); }

  /* ───────── 新知识点的小图 ───────── */
  const TX = (x, y, t, c, a, fs) => '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '" font-size="' + (fs || 16) + '" font-weight="900" fill="' + (c || '#8a5a10') + '">' + t + '</text>';
  function kthPic(o) {
    let s = '<div class="pc-kth"><div class="crates">';
    for (let i = 0; i < o.N / 1000; i++) s += '<span class="crate"><b>1000</b><i>张</i></span>';
    s += '</div><div class="arr">平均分给</div><div class="houses">';
    for (let i = 0; i < o.k; i++) s += '<span class="hs">🏤</span>';
    return s + '</div></div>';
  }
  function sumkPic(o) {
    /* 线段图：小邮袋 1 份，大邮袋 k 份 */
    const u = Math.min(90, 420 / (o.k + 1)), x0 = 110;
    let s = '<svg width="' + (x0 + u * o.k + 90) + '" height="150" viewBox="0 0 ' + (x0 + u * o.k + 90) + ' 150">';
    s += TX(x0 - 14, 44, '小邮袋', '#5a4350', 'end') + '<rect x="' + x0 + '" y="26" width="' + u + '" height="24" rx="5" fill="#9fd0ff" stroke="#3f6fb0" stroke-width="2"/>' + TX(x0 + u / 2, 20, '?', '#e85d8a');
    s += TX(x0 - 14, 104, '大邮袋', '#5a4350', 'end');
    for (let i = 0; i < o.k; i++) s += '<rect x="' + (x0 + i * u) + '" y="86" width="' + u + '" height="24" rx="5" fill="#ffb3c7" stroke="#c94473" stroke-width="2"/>';
    const R = x0 + u * o.k + 14;
    s += '<path d="M' + R + ' 26 Q' + (R + 18) + ' 26 ' + (R + 18) + ' 68 Q' + (R + 18) + ' 110 ' + R + ' 110" fill="none" stroke="#8a5a10" stroke-width="3"/>' + TX(R + 26, 74, o.N + ' 封', '#8a5a10', 'start');
    return s + '</svg>';
  }
  function estPic(o) {
    const C = 46, P = new Set(o.A);
    let s = '<svg width="' + (7 * C + 8) + '" height="' + (5 * C + 8) + '" viewBox="-4 -4 ' + (7 * C + 8) + ' ' + (5 * C + 8) + '">';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) s += '<rect x="' + x * C + '" y="' + y * C + '" width="' + C + '" height="' + C + '" fill="' + (P.has(x + ',' + y) ? '#8fd6a0' : '#fff') + '" stroke="#cfe3d2" stroke-width="2"/>';
    o.half.forEach(hc => { const [x, y] = hc.c.split(',').map(Number), X = x * C, Y = y * C, T = { 0: [[X, Y], [X, Y + C], [X + C * 0.5, Y + C * 0.5]], 1: [[X + C, Y], [X + C, Y + C], [X + C * 0.5, Y + C * 0.5]], 2: [[X, Y], [X + C, Y], [X + C * 0.5, Y + C * 0.5]], 3: [[X, Y + C], [X + C, Y + C], [X + C * 0.5, Y + C * 0.5]] }[hc.k];
      const pts = hc.k === 0 ? [[X, Y], [X, Y + C], [X + C, Y + C]] : hc.k === 1 ? [[X + C, Y], [X + C, Y + C], [X, Y]] : hc.k === 2 ? [[X, Y], [X + C, Y], [X + C, Y + C]] : [[X, Y + C], [X + C, Y + C], [X, Y]];
      void T; s += '<path d="M' + pts.map(p => p.join(' ')).join(' L') + 'Z" fill="#b9e8c2" stroke="#6fbf84" stroke-width="1.5"/>'; });
    return s + '<text x="' + (7 * C - 6) + '" y="' + (5 * C - 8) + '" text-anchor="end" font-size="22">🌿</text></svg>';
  }
  function joinPic(o) {
    const sc = Math.min(20, 150 / o.a), A = o.a * sc, B = o.b * sc, long = o.side === 'long';
    const W = long ? A : 2 * A, H = long ? 2 * B : B, x0 = 60, y0 = 20;
    let s = '<svg width="' + (W + 120) + '" height="' + (H + 70) + '" viewBox="0 0 ' + (W + 120) + ' ' + (H + 70) + '">';
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + A + '" height="' + B + '" fill="#ffe0ea" stroke="#c94473" stroke-width="3"/>';
    s += long ? '<rect x="' + x0 + '" y="' + (y0 + B) + '" width="' + A + '" height="' + B + '" fill="#e0f0ff" stroke="#3f6fb0" stroke-width="3"/>' : '<rect x="' + (x0 + A) + '" y="' + y0 + '" width="' + A + '" height="' + B + '" fill="#e0f0ff" stroke="#3f6fb0" stroke-width="3"/>';
    s += long ? '<path d="M' + x0 + ' ' + (y0 + B) + ' H' + (x0 + A) + '" stroke="#e85d8a" stroke-width="4" stroke-dasharray="6 4"/>' : '<path d="M' + (x0 + A) + ' ' + y0 + ' V' + (y0 + B) + '" stroke="#e85d8a" stroke-width="4" stroke-dasharray="6 4"/>';
    return s + TX(x0 + A / 2, y0 + H + 26, o.a + ' 厘米') + TX(x0 - 8, y0 + B / 2 + 6, o.b + ' 厘米', '#8a5a10', 'end') + '</svg>';
  }
  function stackPic(o) {
    const sc = 18, x0 = 40, y0 = 30, A = o.a * sc, B = o.b * sc, C2 = o.c * sc, D = o.d * sc, S = o.s * sc, x1 = x0 + A - S, y1 = y0 + B - S;
    let s = '<svg width="' + (x1 + C2 + 70) + '" height="' + (y1 + D + 50) + '" viewBox="0 0 ' + (x1 + C2 + 70) + ' ' + (y1 + D + 50) + '">';
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + A + '" height="' + B + '" fill="#ffe0ea" stroke="#c94473" stroke-width="3"/><rect x="' + x1 + '" y="' + y1 + '" width="' + C2 + '" height="' + D + '" fill="#e0f0ff" fill-opacity=".85" stroke="#3f6fb0" stroke-width="3"/>';
    s += '<rect x="' + x1 + '" y="' + y1 + '" width="' + S + '" height="' + S + '" fill="#c79bff" fill-opacity=".7" stroke="#7a5cc9" stroke-width="2"/>';
    return s + TX(x0 + A / 2, y0 - 8, o.a + ' 厘米') + TX(x0 - 6, y0 + B / 2, o.b, '#8a5a10', 'end') + TX(x1 + C2 / 2, y1 + D + 24, o.c + ' 厘米') + TX(x1 + C2 + 8, y1 + D / 2 + 10, o.d, '#8a5a10', 'start') + '</svg>';
  }
  function tetroPic(o) {
    const C = 60, xs = o.cells.map(p => p[0]), ys = o.cells.map(p => p[1]), W = (Math.max.apply(null, xs) + 1) * C, H = (Math.max.apply(null, ys) + 1) * C;
    let s = '<svg width="' + (W + 60) + '" height="' + (H + 60) + '" viewBox="-30 -30 ' + (W + 60) + ' ' + (H + 60) + '">';
    o.cells.forEach((p, i) => { s += '<rect x="' + p[0] * C + '" y="' + p[1] * C + '" width="' + C + '" height="' + C + '" fill="' + ['#ffb3c7', '#ffd97a', '#a9e2c6', '#9fd0ff'][i] + '" stroke="#5a4350" stroke-width="3"/>'; });
    const p = o.cells[0];
    return s + TX(p[0] * C + C / 2, p[1] * C - 8, '1 厘米', '#8a5a10', 'middle', 14) + '</svg>';
  }
  function waysPic(o) {
    return '<svg width="260" height="170" viewBox="0 0 260 170"><ellipse cx="80" cy="140" rx="60" ry="10" fill="#000" opacity=".08"/><circle cx="80" cy="90" r="48" fill="#d9a066" stroke="#8a5a2e" stroke-width="4"/><circle cx="80" cy="90" r="30" fill="none" stroke="#8a5a2e" stroke-width="3"/><circle cx="80" cy="90" r="12" fill="#8a5a2e"/>' +
      '<path d="M128 90 H240" stroke="#c98a55" stroke-width="6" stroke-dasharray="4 6"/>' + [140, 170, 200, 230].map(x => '<rect x="' + (x - 3) + '" y="70" width="6" height="40" rx="3" fill="#a96c3f"/>').join('') + TX(180, 140, o.P + ' 米', '#8a5a10', 'middle', 20) + '</svg>';
  }
  function foldPic(o) {
    const sc = Math.min(18, 240 / o.a), A = o.a * sc, B = o.b * sc, x0 = 50, y0 = 24;
    return '<svg width="' + (A + 100) + '" height="' + (B + 70) + '" viewBox="0 0 ' + (A + 100) + ' ' + (B + 70) + '"><rect x="' + x0 + '" y="' + y0 + '" width="' + A + '" height="' + B + '" fill="#fff3c4" stroke="#c98a1c" stroke-width="3"/>' +
      '<rect x="' + x0 + '" y="' + y0 + '" width="' + B + '" height="' + B + '" fill="#ffb3c7" fill-opacity=".6"/><path d="M' + x0 + ' ' + (y0 + B) + ' L' + (x0 + B) + ' ' + y0 + '" stroke="#e85d8a" stroke-width="3" stroke-dasharray="7 5"/><path d="M' + (x0 + B) + ' ' + y0 + ' V' + (y0 + B) + '" stroke="#5a4350" stroke-width="2.5" stroke-dasharray="4 4"/>' +
      TX(x0 + A / 2, y0 + B + 26, o.a + ' 厘米') + TX(x0 - 8, y0 + B / 2 + 6, o.b, '#8a5a10', 'end') + '<text x="' + (x0 + B + 12) + '" y="' + (y0 + B / 2 + 8) + '" font-size="22">✂️</text></svg>';
  }

  /* ───────── 打包信件 ───────── */
  const ENV = (x, y, rot, col) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><rect x="-13" y="-9" width="26" height="18" rx="2.5" fill="' + col + '" stroke="#c98a55" stroke-width="1.6"/><path d="M-13 -9 L0 2 L13 -9" fill="none" stroke="#c98a55" stroke-width="1.6"/></g>';
  const COLS = ['#fff', '#fff6e0', '#ffeef3', '#eef6ff'];
  function letters(N, k, q) {
    /* 小数目：一封一封画；捆好的 q 捆放左边，剩下的散在右边 */
    const tied = Math.min(q, Math.floor(N / k)), loose = N - tied * k, W = 640, H = 210, lx = tied ? 430 : 60, cols = tied ? 8 : 20;
    let s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><ellipse cx="' + W / 2 + '" cy="' + (H - 10) + '" rx="300" ry="10" fill="#000" opacity=".06"/>';
    const per = Math.max(1, Math.min(12, Math.floor(380 / Math.max(1, tied))));
    for (let b = 0; b < tied; b++) {
      const bx = 30 + (b % 10) * 40, by = 180 - Math.floor(b / 10) * 70;
      for (let i = 0; i < k; i++) s += ENV(bx, by - i * 4, 0, COLS[(b + i) % 4]);
      s += '<rect x="' + (bx - 2) + '" y="' + (by - k * 4 - 6) + '" width="4" height="' + (k * 4 + 14) + '" fill="#ff8fab"/><circle cx="' + bx + '" cy="' + (by - k * 4 - 8) + '" r="5" fill="#ff8fab"/>';
    }
    for (let i = 0; i < loose; i++) {
      const x = lx + (i % cols) * 27 + ((i * 7) % 5), y = 180 - Math.floor(i / cols) * 26 - ((i * 13) % 6);
      s += ENV(x, y, ((i * 37) % 30) - 15, COLS[i % 4]);
    }
    return s + '<text x="' + (tied ? 40 : 20) + '" y="22" font-size="16" font-weight="900" fill="#9a7d8c">' + (tied ? '捆好 ' + tied + ' 捆' : '') + '</text>' + '' + '</svg>';
  }
  function bigPile(N) {
    /* 大数目：100 封一箱，10 封一捆，零散的一封一封 */
    const c = Math.floor(N / 100), t = Math.floor(N / 10) % 10, u = N % 10;
    let s = '<div class="pc-big">';
    for (let i = 0; i < c; i++) s += '<span class="crate"><b>100</b><i>封</i></span>';
    s += '<span class="bund">';
    for (let i = 0; i < t; i++) s += '<i class="b10">10</i>';
    s += '</span><span class="ones">';
    for (let i = 0; i < u; i++) s += ENV ? '<i class="one"></i>' : '';
    return s + '</span></div><div class="pc-cap">' + (c ? c + ' 箱（每箱 100 封）　' : '') + (t ? t + ' 捆（每捆 10 封）　' : '') + (u ? u + ' 封' : '') + '</div>';
  }
  App.acts.parcel = {
    shop: 'market', icon: '📮', max: Down.MAX.parcel, submit: '好了 ✓',
    intro: [{ who: 'otter', t: '信太多了，我们一捆一捆地扎好。' }, { who: 'cat', t: '看看里面有几个“一捆”，就用除法。' }],
    start(ctx) {
      const o = ctx.order(r => Down.gen('parcel', ctx.level, r));
      ctx.setWant(o.story || o.want, { say: o.say });
      addBg(ctx, 'post');
      const area = h('div', { class: 'pc-area' });
      ctx.work.append(area);
      let flds = [], fit = null, wei = (o.list || []).map(() => null), flag = null;
      const scene = h('div', { class: 'pc-scene' });
      if (o.mode === 'digits' || o.mode === 'cycle') {
        area.append(scene);
      } else if (o.mode === 'bundle') {
        flds = [field({ id: 'q', unit: '捆', max: o.big ? 400 : 30, label: '能捆', on: () => paint() })];
        if (o.ask === 2) flds.push(field({ id: 'r', unit: '封', max: 9, label: '还剩', on: () => paint() }));
        area.append(scene, h('div', { class: 'pc-flds' }, flds.map(f => f.el)));
      } else if (o.mode === 'fit') {
        area.append(scene, h('div', { class: 'pc-two' }, ['yes', 'no'].map(v => h('button', { class: 'btn', 'data-fit': v, onclick: e => { fit = v; sfx.pop(); area.querySelectorAll('[data-fit]').forEach(b => b.classList.toggle('primary', b.dataset.fit === v)); } }, v === 'yes' ? '装得下 ✓' : '装不下 ✗'))));
      } else {
        flds = o.fields.map((f, i) => field({ id: 'n' + i, label: f.label, unit: f.unit, max: f.max }));
        area.append(scene, h('div', { class: 'pc-flds' }, flds.map(f => f.el)));
      }
      function paint() {
        if (o.mode === 'digits') {
          scene.innerHTML = '';
          scene.append(h('div', { class: 'pc-wei' }, o.list.map((x, i) => h('div', { class: 'row' + (wei[i] != null ? ' on' : '') },
            h('span', { class: 'heap', html: '<i class="env"></i><b>' + x.N + '</b> 封' }), h('span', { class: 'by' }, '÷ ' + x.k + ' 人'),
            h('div', { class: 'ch' }, Down.WEI.map((t, d) => h('button', { class: 'chip' + (wei[i] === d ? ' on' : ''), 'data-wei': i + ':' + d, onclick: () => { wei[i] = d; sfx.pop(); paint(); } }, d ? t : '商是 0')))))));
          return;
        }
        if (o.mode === 'cycle') {
          const show = Math.min(o.N - 1, o.p * 2 + 1);
          let s = '<svg width="640" height="120" viewBox="0 0 640 120"><path d="M10 26 Q320 60 630 26" fill="none" stroke="#9a7d8c" stroke-width="2.5"/>';
          for (let i = 0; i < show; i++) { const x = 30 + i * 46, y = 26 + 34 * Math.sin(Math.PI * (x - 10) / 620) * 0.9, c = Down.FLAG_C[o.cols[i % o.p]][1];
            s += '<path d="M' + (x - 14) + ' ' + y + ' L' + (x + 14) + ' ' + y + ' L' + x + ' ' + (y + 40) + 'Z" fill="' + c + '" stroke="#5a4350" stroke-width="1.5"/><text x="' + x + '" y="' + (y + 56) + '" text-anchor="middle" font-size="11" fill="#9a7d8c" font-weight="800">' + (i + 1) + '</text>'; }
          s += '<text x="' + (40 + show * 46) + '" y="70" font-size="24" fill="#9a7d8c" font-weight="900">……</text></svg>';
          scene.innerHTML = s + '<div class="pc-tip">一组 ' + o.p + ' 面，一直这样挂下去。第 <b>' + o.N + '</b> 面是？</div>';
          scene.append(h('div', { class: 'pc-flags' }, o.cols.map((c, i) => h('button', { class: 'flg' + (flag === i ? ' on' : ''), 'data-flag': i, onclick: () => { flag = i; sfx.pop(); paint(); },
            html: '<svg width="46" height="54" viewBox="0 0 46 54"><path d="M4 4 H42 L23 50Z" fill="' + Down.FLAG_C[c][1] + '" stroke="#5a4350" stroke-width="2"/></svg><b>' + Down.FLAG_C[c][0] + '</b>' }))));
          return;
        }
        if (o.mode === 'bundle') {
          const q = flds[0].get();
          scene.innerHTML = o.big ? bigPile(o.N) + '<div class="pc-tip">' + o.N + ' 封，每 ' + o.k + ' 封一捆' + (q ? '：' + q + ' 捆用掉 ' + q * o.k + ' 封' + (q * o.k > o.N ? '，<b class="bad">信不够啦</b>' : '，还剩 ' + (o.N - q * o.k) + ' 封') : '') + '</div>'
            : letters(o.N, o.k, q) + (q * o.k > o.N ? '<div class="pc-tip"><b class="bad">信不够捆 ' + q + ' 捆啦</b></div>' : '<div class="pc-tip">每 <b>' + o.k + '</b> 封一捆</div>');
          return;
        }
        if (o.mode === 'fit') {
          let bags = '';
          for (let i = 0; i < o.k; i++) bags += '<span class="bag"><i>最多</i><b>' + o.C + '</b><i>封</i></span>';
          scene.innerHTML = '<div class="pc-fit"><div class="pc-heap"><b>' + o.N + '</b> 封信</div><div class="pc-arrow">→</div><div class="pc-bags">' + bags + '</div></div>';
          return;
        }
        if (o.kind === 'kth') { scene.innerHTML = kthPic(o); return; }
        if (o.kind === 'sumk') { scene.innerHTML = '<div class="pc-line">' + sumkPic(o) + '</div>'; return; }
        scene.innerHTML = '<div class="pc-desk">' + Art.res('otter', 110) + '<div class="pc-counter"><i class="st"></i><i class="st b"></i><i class="st c"></i></div></div>';
      }
      paint();
      const tips = T('parcel', o);
      return {
        order: o,
        check() {
          const a = o.mode === 'digits' ? wei : o.mode === 'cycle' ? flag : o.mode === 'fit' ? fit : flds.map(f => f.get()), r = Down.judge('parcel', o, a);
          const say = { wei: '有一堆的位数不对，看看最高位够不够分～', few: '还有一堆没选呢～', cyc: '再数一数：几面一组？还剩几面？', empty: o.mode === 'fit' || o.mode === 'cycle' ? '选一个～' : o.mode === 'digits' ? '每堆都选一选～' : '先填一填～', over: '信不够捆这么多～', more: o.mode === 'bundle' ? '还能再捆几捆呢～' : '多了一点～', left: '剩下的不对，再数一数～', fit: '再估一估～', less: '少了一点～' };
          if (!r.ok) { if (o.mode === 'digits' && r.at != null) { const row = scene.querySelectorAll('.pc-wei .row')[r.at]; if (row) { row.classList.remove('bad'); void row.offsetWidth; row.classList.add('bad'); } } return { ok: false, say: say[r.why] || '再算一算～' }; }
          return { ok: true, learn: Down.learn('parcel', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { const a = Down.answer('parcel', o); if (o.mode === 'digits') { wei = a.slice(); paint(); return; } if (o.mode === 'cycle') { flag = a; paint(); return; } if (o.mode === 'fit') { fit = a; area.querySelectorAll('[data-fit]').forEach(b => b.classList.toggle('primary', b.dataset.fit === a)); } else flds.forEach((f, i) => f.set(a[i] || 0)); paint(); }
      };
    }
  };

  /* ───────── 铺地砖 ───────── */
  const THING = {
    stamp: '<rect x="14" y="10" width="52" height="60" fill="#fff" stroke="#e0c08e" stroke-width="3" stroke-dasharray="4 3"/><rect x="22" y="18" width="36" height="44" fill="#ffd6e0"/><circle cx="40" cy="36" r="9" fill="#ff8fab"/>',
    nail: '<path d="M26 70 V34 Q26 14 40 14 Q54 14 54 34 V70Z" fill="#ffe0c8" stroke="#c98a55" stroke-width="3"/><path d="M30 34 Q30 20 40 20 Q50 20 50 34 V44 H30Z" fill="#ffc2d4"/>',
    sticker: '<path d="M40 8 L49 30 L72 30 L54 44 L61 68 L40 54 L19 68 L26 44 L8 30 L31 30Z" fill="#ffd166" stroke="#c98a1c" stroke-width="3"/>',
    hanky: '<path d="M10 14 H70 V70 H10Z" fill="#c9e7ff" stroke="#5f7fc8" stroke-width="3"/><path d="M10 14 H70 V70 H10Z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3" transform="scale(.86) translate(6 6)"/>',
    book: '<rect x="14" y="8" width="52" height="64" rx="4" fill="#7bd3a8" stroke="#3f9c78" stroke-width="3"/><rect x="22" y="18" width="36" height="12" rx="3" fill="#fff"/>',
    desk: '<rect x="6" y="24" width="68" height="10" rx="3" fill="#e0b07a" stroke="#a8761c" stroke-width="3"/><path d="M14 34 V70 M66 34 V70" stroke="#a8761c" stroke-width="4"/>',
    floor: '<path d="M4 70 L20 30 H60 L76 70Z" fill="#f1e2c4" stroke="#c98a55" stroke-width="3"/><path d="M14 50 H66 M40 30 V70 M27 30 L20 70 M53 30 L60 70" stroke="#c98a55" stroke-width="1.6"/>',
    board: '<rect x="6" y="16" width="68" height="44" rx="3" fill="#3f6b56" stroke="#8a6a50" stroke-width="4"/><path d="M16 30 H40 M16 40 H52" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
    win: '<rect x="14" y="10" width="52" height="60" rx="3" fill="#cdeeff" stroke="#c98a55" stroke-width="4"/><path d="M40 10 V70 M14 40 H66" stroke="#c98a55" stroke-width="3"/>'
  };
  const thing = (id, px) => '<svg width="' + px + '" height="' + px + '" viewBox="0 0 80 80">' + THING[id] + '</svg>';
  function grid(cells, W, H, col) {
    const C = 40, S = new Set(cells);
    let s = '<svg width="' + (W * C + 8) + '" height="' + (H * C + 8) + '" viewBox="-4 -4 ' + (W * C + 8) + ' ' + (H * C + 8) + '">';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) s += '<rect x="' + x * C + '" y="' + y * C + '" width="' + C + '" height="' + C + '" fill="' + (S.has(x + ',' + y) ? col : '#fff') + '" stroke="#e6dcf5" stroke-width="2"/>';
    return s + '</svg>';
  }
  function rectPic(o) {
    /* 小故事的示意图：长方形标上长、宽 */
    const a = o.a || 6, b = o.b || 4, sc = Math.min(220 / a, 140 / b), W = a * sc, H = b * sc, x0 = 70, y0 = 20;
    const unit = o.kind === 'cutout' ? '厘米' : '米';
    let s = '<svg width="' + (W + 90) + '" height="' + (H + 60) + '" viewBox="0 0 ' + (W + 90) + ' ' + (H + 60) + '">';
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + W + '" height="' + H + '" rx="4" fill="' + (o.kind === 'wall' ? '#fff1d6' : o.kind === 'pond' ? '#c9f0d6' : '#f1e2c4') + '" stroke="#c98a55" stroke-width="3"/>';
    if (o.kind === 'tile') for (let i = 1; i < a * 2; i++) s += '<path d="M' + (x0 + i * W / (a * 2)) + ' ' + y0 + ' V' + (y0 + H) + '" stroke="#e3cba2" stroke-width="1"/>';
    if (o.kind === 'tile') for (let i = 1; i < b * 2; i++) s += '<path d="M' + x0 + ' ' + (y0 + i * H / (b * 2)) + ' H' + (x0 + W) + '" stroke="#e3cba2" stroke-width="1"/>';
    if (o.kind === 'wall') s += '<rect x="' + (x0 + W * 0.58) + '" y="' + (y0 + H * 0.22) + '" width="' + W * 0.24 + '" height="' + H * 0.42 + '" fill="#cdeeff" stroke="#c98a55" stroke-width="3"/><text x="' + (x0 + W * 0.7) + '" y="' + (y0 + H * 0.48) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#3f6fb0">' + o.w + ' 平方米</text>';
    if (o.kind === 'cutout') s += '<rect x="' + (x0 + W - o.p * sc) + '" y="' + y0 + '" width="' + o.p * sc + '" height="' + o.q * sc + '" fill="#fff" stroke="#e85d8a" stroke-width="3" stroke-dasharray="7 5"/><text x="' + (x0 + W - o.p * sc / 2) + '" y="' + (y0 + o.q * sc / 2 + 5) + '" text-anchor="middle" font-size="22">✂️</text>';
    if (o.kind === 'robot') s += '<g transform="translate(' + (x0 + 26) + ' ' + (y0 + H - 30) + ')"><circle r="18" fill="#dfe6ff" stroke="#5f7fc8" stroke-width="3"/><circle cx="-6" cy="-3" r="3" fill="#5a4350"/><circle cx="6" cy="-3" r="3" fill="#5a4350"/></g>';
    if (o.kind === 'pond') s += '<text x="' + (x0 + W / 2) + '" y="' + (y0 + H / 2 + 8) + '" text-anchor="middle" font-size="28">🌷</text><text x="' + (x0 + W / 2) + '" y="' + (y0 + H + 34) + '" text-anchor="middle" font-size="17" font-weight="900" fill="#8a5a10">一圈 ' + 4 * a + ' 米</text>';
    else {
      s += '<text x="' + (x0 + W / 2) + '" y="' + (y0 + H + 30) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#8a5a10">' + a + ' ' + unit + '</text>';
      s += '<text x="' + (x0 - 10) + '" y="' + (y0 + H / 2 + 6) + '" text-anchor="end" font-size="18" font-weight="900" fill="#8a5a10">' + b + ' ' + unit + '</text>';
    }
    return s + '</svg>';
  }
  function hundred(o) {
    const big = ['平方厘米', '平方分米', '平方米'][Math.max(o.from, o.to)], small = ['平方厘米', '平方分米', '平方米'][Math.min(o.from, o.to)];
    let s = '<svg width="210" height="210" viewBox="0 0 210 210"><rect x="5" y="5" width="200" height="200" fill="#fff6e0" stroke="#c98a1c" stroke-width="3"/>';
    for (let i = 1; i < 10; i++) s += '<path d="M' + (5 + i * 20) + ' 5 V205 M5 ' + (5 + i * 20) + ' H205" stroke="#e9c97a" stroke-width="1"/>';
    s += '<rect x="5" y="5" width="20" height="20" fill="#ff8fab"/></svg>';
    return '<div class="tl-hund">' + s + '<div>大正方形：1 ' + big + '<br>小格子：1 ' + small + '<br>10 × 10 = <b>100</b> 个</div></div>';
  }
  App.acts.tiles = {
    shop: 'market', icon: '🧱', max: Down.MAX.tiles, submit: '好了 ✓',
    intro: [{ who: 'otter', t: '邮局的地面坏了，要铺新地砖。' }, { who: 'cat', t: '面积单位有平方厘米、平方分米、平方米，相邻两个的进率是 100。' }],
    start(ctx) {
      const o = ctx.order(r => Down.gen('tiles', ctx.level, r)), U = Down.U;
      ctx.setWant(o.story || o.want, { say: o.say });
      addBg(ctx, 'post');
      const area = h('div', { class: 'tl-area' });
      ctx.work.append(area);
      let units = (o.list || []).map(() => null), one = null, flds = [];
      if (o.mode === 'num') flds = o.fields.map((f, i) => field({ id: 'n' + i, label: f.label, unit: f.unit, max: f.max }));
      function draw() {
        area.innerHTML = '';
        if (o.mode === 'unit') {
          /* 三样东西摆在柜台上，各挂一张价签，选单位贴上去 */
          area.append(h('div', { class: 'tl-shelf' }, o.list.map((t, i) => h('div', { class: 'tl-item' + (units[i] != null ? ' on' : '') },
            h('span', { class: 'ic', html: thing(t.pic, 92) }), h('b', null, t.n), h('em', { class: 'tag' }, t.v + ' ', h('i', null, units[i] != null ? U[units[i]] : '？')),
            h('div', { class: 'tl-us' }, U.map((u, k) => h('button', { class: 'chip' + (units[i] === k ? ' on' : ''), 'data-u': i + ':' + k, onclick: () => { units[i] = k; sfx.pop(); draw(); } }, u)))))));
          return;
        }
        if (o.mode === 'est') {
          area.append(h('div', { class: 'tl-est' }, h('div', { class: 'pic', html: estPic(o) }), h('div', { class: 'tl-ests' }, o.opts.map((v, i) => h('button', { class: 'btn' + (one === i ? ' primary' : ''), 'data-est': i, onclick: () => { one = i; sfx.pop(); draw(); } }, '大约 ' + v + ' 平方米')))));
          return;
        }
        if (o.mode === 'cmp') {
          area.append(h('div', { class: 'tl-cmp' }, h('div', { class: 'tl-rug', html: '<b>A</b>' + grid(o.A, 5, 4, '#ffb3c7') }), h('div', { class: 'tl-rug', html: '<b>B</b>' + grid(o.B, 5, 4, '#9fd8ff') })),
            h('div', { class: 'tl-three' }, [['A', 'A 大'], ['B', 'B 大'], ['same', '一样大']].map(([v, t]) => h('button', { class: 'btn' + (one === v ? ' primary' : ''), 'data-cmp': v, onclick: () => { one = v; sfx.pop(); draw(); } }, t))));
          return;
        }
        if (o.mode === 'sign') {
          area.append(h('div', { class: 'tl-sign' }, h('div', { class: 'card' }, h('b', null, String(o.L.q)), h('i', null, U[o.L.u])), h('div', { class: 'mid' }, one || '○'), h('div', { class: 'card' }, h('b', null, String(o.R.q)), h('i', null, U[o.R.u]))),
            h('div', { class: 'tl-three' }, ['>', '<', '='].map(v => h('button', { class: 'btn big' + (one === v ? ' primary' : ''), 'data-sign': v, onclick: () => { one = v; sfx.pop(); draw(); } }, v))));
          return;
        }
        const left = o.kind === 'join' ? joinPic(o) : o.kind === 'stack' ? stackPic(o) : o.story ? rectPic(o) : hundred(o);
        area.append(h('div', { class: 'tl-num' + (flds.length > 1 ? ' col' : '') }, h('div', { class: 'pic', html: left }), h('div', { class: 'tl-flds' }, flds.map(f => f.el))));
      }
      draw();
      const tips = T('tiles', o);
      return {
        order: o,
        check() {
          const a = o.mode === 'unit' ? units : o.mode === 'num' ? flds.map(f => f.get()) : one, r = Down.judge('tiles', o, a);
          const say = { est: '满格算 1，两个半格合成 1 格，再数一数～', empty: o.mode === 'unit' ? '给每样东西选一个单位～' : '先选一选～', few: '还有东西没配单位呢～', unit: '有一个单位不合适，想想它有多大～', wrong: o.mode === 'cmp' ? '再数一数格子～' : '先换成同一个单位再比～', less: '少了一点～', more: '多了一点～' };
          if (!r.ok) return { ok: false, say: say[r.why] || '再算一算～' };
          return { ok: true, learn: Down.learn('tiles', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { const a = Down.answer('tiles', o); if (o.mode === 'unit') units = a.slice(); else if (o.mode === 'num') flds.forEach((f, i) => f.set(a[i])); else one = a; draw(); }
      };
    }
  };

  /* ───────── 拼花坛（绵绵） ───────── */
  const polySvg = (id, px, col) => { const P = Down.POLY[id]; return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 100 100"><path d="' + P.d + '" fill="' + (P.open ? 'none' : col) + '" stroke="#5a4350" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>' + (P.open ? '' : '<path d="' + P.d + '" fill="#fff" opacity=".25" transform="translate(-2 -3)"/>') + '</svg>'; };
  const RA = (x, y, dx, dy) => '<path d="M' + (x + dx * 10) + ' ' + y + ' V' + (y + dy * 10) + ' H' + x + '" fill="none" stroke="#e85d8a" stroke-width="2"/>';
  function frameSvg(f) {
    const T = (x, y, t) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="14" font-weight="900" fill="#8a5a10">' + t + '</text>';
    let s = '<svg width="170" height="130" viewBox="0 0 170 130">', pts, lab = '', ra = '';
    if (f.t === 'rect' || f.t === 'square') {
      const W = f.t === 'square' ? 84 : 120, H = f.t === 'square' ? 84 : Math.max(44, Math.round(120 * f.b / f.a)), x0 = (170 - W) / 2, y0 = (124 - H) / 2;
      pts = [[x0, y0], [x0 + W, y0], [x0 + W, y0 + H], [x0, y0 + H]];
      lab = T(85, y0 - 5, f.a + ' cm') + T(85, y0 + H + 16, f.a + ' cm') + T(x0 - 16, y0 + H / 2 + 5, f.b) + T(x0 + W + 16, y0 + H / 2 + 5, f.b);
      ra = RA(x0, y0, 1, 1) + RA(x0 + W, y0, -1, 1) + RA(x0 + W, y0 + H, -1, -1) + RA(x0, y0 + H, 1, -1);
    } else if (f.t === 'para') {
      pts = [[45, 30], [155, 30], [125, 100], [15, 100]];
      lab = T(100, 24, f.a + ' cm') + T(70, 118, f.a + ' cm') + T(20, 62, f.b) + T(152, 72, f.b);
    } else if (f.t === 'trap') {
      pts = [[55, 30], [115, 30], [150, 100], [20, 100]];
      lab = T(85, 24, f.c + ' cm') + T(85, 118, f.a + ' cm') + T(27, 62, f.b) + T(146, 62, f.b + 1);
      ra = '';
    } else {
      pts = [[85, 12], [135, 50], [85, 118], [35, 50]];
      lab = T(122, 26, f.b) + T(48, 26, f.b) + T(124, 96, f.a) + T(46, 96, f.a);
    }
    s += '<path d="M' + pts.map(p => p.join(' ')).join(' L') + 'Z" fill="#fff6e0" stroke="#c98a55" stroke-width="7" stroke-linejoin="round"/><path d="M' + pts.map(p => p.join(' ')).join(' L') + 'Z" fill="none" stroke="#e9c08a" stroke-width="2"/>';
    return s + ra + lab + '</svg>';
  }
  function lshapeSvg(o) {
    const sc = Math.min(30, 260 / o.W, 180 / o.H), W = o.W * sc, H = o.H * sc, w = o.w * sc, hh = o.h * sc, x0 = 40, y0 = 24;
    const P = [[x0, y0], [x0 + W, y0], [x0 + W, y0 + H - hh], [x0 + W - w, y0 + H - hh], [x0 + W - w, y0 + H], [x0, y0 + H]];
    const T = (x, y, t, a) => '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '" font-size="16" font-weight="900" fill="#3f7d5c">' + t + ' 米</text>';
    let s = '<svg width="' + (W + 110) + '" height="' + (H + 60) + '" viewBox="0 0 ' + (W + 110) + ' ' + (H + 60) + '"><path d="M' + P.map(p => p.join(' ')).join(' L') + 'Z" fill="#c9f0d6" stroke="#3f9c78" stroke-width="4" stroke-linejoin="round"/>';
    for (let i = 0; i < 7; i++) s += '<circle cx="' + (x0 + 20 + (i * 37) % (W - 50)) + '" cy="' + (y0 + 18 + (i * 23) % Math.max(10, H - hh - 30)) + '" r="5" fill="' + ['#ff8fab', '#ffd166', '#c79bff'][i % 3] + '"/>';
    s += T(x0 + W / 2, y0 - 6, o.W) + T(x0 + W + 6, y0 + (H - hh) / 2 + 5, o.H - o.h, 'start') + T(x0 + W - w / 2, y0 + H - hh + 20, o.w) + T(x0 + W - w - 6, y0 + H - hh / 2 + 5, o.h, 'end') + T(x0 + (W - w) / 2, y0 + H + 20, o.W - o.w) + T(x0 - 6, y0 + H / 2 + 5, o.H, 'end');
    return s + '</svg>';
  }
  function tilesGrid(a, b, px) {
    const c = Math.min(px / b, 96 / a, 24);
    let s = '<svg width="' + (b * c + 8) + '" height="' + (a * c + 8) + '" viewBox="-4 -4 ' + (b * c + 8) + ' ' + (a * c + 8) + '">';
    for (let y = 0; y < a; y++) for (let x = 0; x < b; x++) s += '<rect x="' + x * c + '" y="' + y * c + '" width="' + c + '" height="' + c + '" fill="' + ((x + y) % 2 ? '#ffd6e0' : '#ffe9b8') + '" stroke="#c98a55" stroke-width="1"/>';
    return s + '<rect x="-2" y="-2" width="' + (b * c + 4) + '" height="' + (a * c + 4) + '" fill="none" stroke="#e85d8a" stroke-width="3" stroke-dasharray="5 3" rx="3"/></svg>';
  }
  function storyPic(o) {
    const T = (x, y, t, a) => '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '" font-size="16" font-weight="900" fill="#8a5a10">' + t + '</text>';
    if (o.kind === 'ktimes') {
      /* 长方形花坛：长分成 k 段，每段和宽一样长 */
      const u = Math.min(46, 260 / (o.b * o.k)) * o.b, W = u * o.k, H = u, x0 = 30, y0 = 40;
      let s = '<svg width="' + (W + 120) + '" height="' + (H + 90) + '" viewBox="0 0 ' + (W + 120) + ' ' + (H + 90) + '"><rect x="' + x0 + '" y="' + y0 + '" width="' + W + '" height="' + H + '" rx="6" fill="#c9f0d6" stroke="#6b4a2a" stroke-width="4" stroke-dasharray="10 5"/>';
      for (let i = 1; i < o.k; i++) s += '<path d="M' + (x0 + u * i) + ' ' + y0 + ' V' + (y0 + H) + '" stroke="#8fcf6a" stroke-width="2" stroke-dasharray="4 4"/>';
      for (let i = 0; i < o.k; i++) s += '<path d="M' + (x0 + u * i + 4) + ' ' + (y0 + H + 14) + ' H' + (x0 + u * (i + 1) - 4) + '" stroke="#e85d8a" stroke-width="3" stroke-linecap="round"/>';
      return s + T(x0 + W / 2, y0 + H + 40, '长是宽的 ' + o.k + ' 倍') + T(x0 + W + 12, y0 + H / 2 + 6, '宽 ' + o.b + ' 米', 'start') + T(x0 + W / 2, y0 - 12, '长 ? 米') + '</svg>';
    }
    if (o.kind === 'wall') {
      const sc = Math.min(220 / o.a, 120 / o.b), W = o.a * sc, H = o.b * sc, x0 = 60, y0 = 50, long = o.side === 'long';
      let s = '<svg width="' + (W + 130) + '" height="' + (H + 80) + '" viewBox="0 0 ' + (W + 130) + ' ' + (H + 80) + '">';
      s += long ? '<rect x="' + (x0 - 14) + '" y="' + (y0 - 22) + '" width="' + (W + 28) + '" height="18" fill="#c9b8a8" stroke="#8a6a50" stroke-width="2"/>' : '<rect x="' + (x0 - 22) + '" y="' + (y0 - 14) + '" width="18" height="' + (H + 28) + '" fill="#c9b8a8" stroke="#8a6a50" stroke-width="2"/>';
      s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + W + '" height="' + H + '" fill="#c9f0d6"/>';
      const F = (x1, y1, x2, y2) => '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#c98a55" stroke-width="5" stroke-dasharray="2 5" stroke-linecap="round"/>';
      s += (long ? '' : F(x0 + 0, y0, x0 + W, y0)) + F(x0 + W, y0, x0 + W, y0 + H) + F(x0 + W, y0 + H, x0, y0 + H) + (long ? F(x0, y0 + H, x0, y0) : '') + (long ? F(x0, y0, x0, y0 + H) : '');
      if (long) s = s.replace(F(x0, y0 + H, x0, y0), '');
      s += T(x0 + W / 2, y0 + H + 24, o.a + ' 米') + T(x0 + W + 10, y0 + H / 2 + 5, o.b + ' 米', 'start') + T(long ? x0 + W / 2 : x0 - 30, long ? y0 - 28 : y0 + H + 40, '墙');
      return s + '</svg>';
    }
    const sc = Math.min(190 / o.a, 120 / o.b), W = o.a * sc, H = o.b * sc, c = o.c * sc, x0 = 70, y0 = 20;
    return '<svg width="' + (W + 100) + '" height="' + (H + 60) + '" viewBox="0 0 ' + (W + 100) + ' ' + (H + 60) + '"><path d="M' + x0 + ' ' + y0 + ' H' + (x0 + W - c) + ' V' + (y0 + c) + ' H' + (x0 + W) + ' V' + (y0 + H) + ' H' + x0 + 'Z" fill="#ffe0ea" stroke="#c94473" stroke-width="3"/>' +
      '<rect x="' + (x0 + W - c) + '" y="' + y0 + '" width="' + c + '" height="' + c + '" fill="none" stroke="#c94473" stroke-width="2" stroke-dasharray="5 4"/>' +
      T(x0 + W / 2, y0 + H + 22, o.a + ' 厘米') + T(x0 - 8, y0 + H / 2 + 5, o.b + ' 厘米', 'end') + T(x0 + W - c / 2, y0 + c / 2 + 6, o.c) + '</svg>';
  }

  /* 两块三角尺拼出的图形（等腰直角三角形，腰长 40） */
  function pairPic(t) {
    const A = '#ffd97a', B = '#9fd0ff', tri = (d, c) => '<path d="' + d + '" fill="' + c + '" stroke="#5a4350" stroke-width="3" stroke-linejoin="round"/>';
    const P = {
      square: tri('M20 20 H80 V80Z', A) + tri('M20 20 V80 H80Z', B),
      bigtri: tri('M50 20 L50 80 L10 80Z', A) + tri('M50 20 L90 80 L50 80Z', B),
      para: tri('M10 80 L40 30 L70 80Z', A) + tri('M40 30 L100 30 L70 80Z', B).replace('M40 30 L100 30 L70 80Z', 'M40 30 H90 L70 80Z'),
      longrect: '<rect x="8" y="35" width="84" height="32" fill="#e7e1ec" stroke="#5a4350" stroke-width="3"/>',
      penta: '<path d="M50 14 L88 42 L74 86 H26 L12 42Z" fill="#e7e1ec" stroke="#5a4350" stroke-width="3"/>',
      circle: '<circle cx="50" cy="50" r="36" fill="#e7e1ec" stroke="#5a4350" stroke-width="3"/>'
    };
    return '<svg width="120" height="110" viewBox="0 0 100 100">' + P[t] + '</svg>';
  }
  App.acts.shapes = {
    shop: 'workshop', icon: '🌷', max: Down.MAX.shapes, submit: '好了 ✓',
    intro: [{ who: 'sheep', t: '花坛要用各种形状的砖拼起来。' }, { who: 'cat', t: '由线段围成的封闭图形，叫多边形。几条边，就是几边形。' }],
    start(ctx) {
      const o = ctx.order(r => Down.gen('shapes', ctx.level, r));
      ctx.setWant(o.story || o.want, { say: o.say });
      const area = h('div', { class: 'sp-area' });
      ctx.work.append(area);
      let pick = (o.list || []).map(() => null), sel = [], one = null, cur = 0;
      const flds = o.fields ? o.fields.map((f, i) => field({ id: 'n' + i, label: f.label, unit: f.unit, max: f.max })) : [];
      const COL = ['#ffb3c7', '#ffd97a', '#a9e2c6', '#9fd0ff', '#d8c2ff'];
      function draw() {
        area.innerHTML = '';
        if (o.mode === 'sides') {
          /* 一次看一块大砖，下面 5 个大按钮；选完自动跳到下一块（手机上也点得准） */
          if (cur == null || cur >= o.list.length) cur = 0;
          area.append(h('div', { class: 'sp-thumbs' }, o.list.map((id, i) => h('button', { class: 'sp-th' + (i === cur ? ' cur' : '') + (pick[i] != null ? ' on' : ''), 'data-th': i, onclick: () => { cur = i; sfx.tap(); draw(); } },
            h('span', { html: polySvg(id, 54, COL[i]) }), h('small', {}, pick[i] == null ? '？' : pick[i] ? pick[i] + ' 条边' : '不是')))));
          area.append(h('div', { class: 'sp-big', html: polySvg(o.list[cur], 200, COL[cur]) }));
          area.append(h('div', { class: 'sp-ch' }, [3, 4, 5, 6, 0].map(n => h('button', { class: 'sp-cb' + (pick[cur] === n ? ' on' : ''), 'data-side': cur + ':' + n, onclick: () => {
            pick[cur] = n; sfx.pop();
            const nx = pick.findIndex((v, k) => v == null && k > cur), nx2 = pick.findIndex(v => v == null);
            if (nx >= 0) cur = nx; else if (nx2 >= 0) cur = nx2;
            draw();
          } }, n ? h('span', {}, h('b', {}, String(n)), ' 条边') : h('span', {}, '不是', h('br'), '多边形')))));
          return;
        }
        if (o.mode === 'pair') {
          area.append(h('div', { class: 'sp-pair' }, h('div', { class: 'two', html: '<svg width="150" height="90" viewBox="0 0 150 90"><path d="M10 10 V80 H80Z" fill="#ffd97a" stroke="#5a4350" stroke-width="3"/><path d="M70 10 V80 H140Z" fill="#9fd0ff" stroke="#5a4350" stroke-width="3"/></svg><b>两块一样的三角尺</b>' }),
            h('div', { class: 'sp-frames' }, o.list.map((t, i) => h('button', { class: 'sp-fr' + (sel.indexOf(i) >= 0 ? ' on' : ''), 'data-frame': i, onclick: () => { const k = sel.indexOf(i); if (k >= 0) sel.splice(k, 1); else sel.push(i); sfx.pop(); draw(); }, html: pairPic(t) })))));
          return;
        }
        if (o.mode === 'frames') {
          area.append(h('div', { class: 'sp-frames' }, o.list.map((f, i) => h('button', { class: 'sp-fr' + (sel.indexOf(i) >= 0 ? ' on' : ''), 'data-frame': i, onclick: () => { const k = sel.indexOf(i); if (k >= 0) sel.splice(k, 1); else sel.push(i); sfx.pop(); draw(); }, html: frameSvg(f) }))));
          area.append(h('div', { class: 'sp-note', html: '<i class="ra"></i> 表示直角　已选 <b>' + sel.length + '</b> 个' }));
          return;
        }
        if (o.mode === 'short') {
          area.append(h('div', { class: 'sp-opts' }, o.opts.map(([a, b], i) => h('button', { class: 'sp-op' + (one === i ? ' on' : ''), 'data-opt': i, onclick: () => { one = i; sfx.pop(); draw(); }, html: tilesGrid(a, b, 200) + '<b>' + a + ' 行 × ' + b + ' 列</b>' }))));
          return;
        }
        const pic = o.kind === 'lshape' ? lshapeSvg(o) : o.kind === 'tetro' ? tetroPic(o) : o.kind === 'ways' ? waysPic(o) : o.kind === 'fold' ? foldPic(o) : storyPic(o);
        area.append(h('div', { class: 'sp-num' + (flds.length > 1 ? ' col' : '') }, h('div', { class: 'pic', html: pic }), h('div', { class: 'sp-flds' }, flds.map(f => f.el))));   // 两个数字框时上下排，不出画面
      }
      draw();
      const tips = Down.tips('shapes', o);
      return {
        order: o,
        check() {
          const a = o.mode === 'sides' ? pick : o.mode === 'frames' || o.mode === 'pair' ? sel : o.mode === 'short' ? one : flds.map(f => f.get()), r = Down.judge('shapes', o, a);
          const say = { empty: '先选一选～', few: o.mode === 'sides' ? '还有砖没分呢～' : '还有能用的没点呢～', sides: '有一块的边数不对，沿着边再数一数～', wrong: '有一个不是长方形或正方形，看看角和边～', pair: '有一个是拼不出来的，再拼一拼～', long: '这种拼法花边还不是最短的～', less: '少了一点～', more: '多了一点～' };
          if (!r.ok) return { ok: false, say: (r.at === 1 ? '周长对了，面积' : '') + (say[r.why] || '再算一算～') };
          return { ok: true, learn: Down.learn('shapes', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { const a = Down.answer('shapes', o); if (o.mode === 'sides') pick = a.slice(); else if (o.mode === 'frames' || o.mode === 'pair') sel = a.slice(); else if (o.mode === 'short') one = a; else flds.forEach((f, i) => f.set(a[i])); draw(); }
      };
    }
  };

  /* ───────── 搭竹竿舞台（铃铃） ───────── */
  function pole(x, y, len, col) { return '<rect x="' + x + '" y="' + y + '" width="' + len + '" height="16" rx="8" fill="' + (col || '#9fd38a') + '" stroke="#4f8a3e" stroke-width="2"/>' + Array.from({ length: Math.floor(len / 46) }, (_, i) => '<path d="M' + (x + 40 + i * 46) + ' ' + y + ' V' + (y + 16) + '" stroke="#4f8a3e" stroke-width="2"/>').join(''); }
  function bambooPic(o) {
    const T = (x, y, t) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="17" font-weight="900" fill="#3f7d2e">' + t + '</text>';
    if (o.kind === 'd2f' || o.kind === 'f2d') {
      /* 一根 1 米的竹竿，有 10 节，涂了几节彩漆；下面是尺子 */
      let s = '<svg width="540" height="130" viewBox="0 0 540 130"><defs><linearGradient id="bbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8eaa0"/><stop offset=".5" stop-color="#8fcf6a"/><stop offset="1" stop-color="#5fa848"/></linearGradient><linearGradient id="bbP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2d4"/><stop offset=".5" stop-color="#ff8fab"/><stop offset="1" stop-color="#e0567f"/></linearGradient></defs>';
      s += '<ellipse cx="270" cy="74" rx="260" ry="6" fill="#000" opacity=".12"/>';
      for (let i = 0; i < 10; i++) s += '<rect x="' + (20 + i * 50) + '" y="34" width="50" height="30" rx="6" fill="url(#' + (i < o.x ? 'bbP' : 'bbG') + ')"/><rect x="' + (66 + i * 50) + '" y="31" width="6" height="36" rx="3" fill="#4f8a3e"/>';
      s += '<rect x="20" y="38" width="500" height="6" rx="3" fill="#fff" opacity=".45"/><rect x="20" y="86" width="500" height="22" rx="4" fill="#fff6d6" stroke="#d6b45a" stroke-width="2"/>';
      for (let i = 0; i <= 10; i++) s += '<path d="M' + (20 + i * 50) + ' 86 V' + (i % 5 ? 96 : 104) + '" stroke="#a8761c" stroke-width="2"/>';
      return s + T(20, 126, '0') + T(520, 126, '1 米') + T(20 + o.x * 25, 24, '?') + '</svg>';
    }
    if (o.kind === 'nline') {
      let s = '<svg width="560" height="150" viewBox="0 0 560 150"><rect x="20" y="62" width="520" height="36" rx="6" fill="#fff6d6" stroke="#d6b45a" stroke-width="2"/>';
      for (let i = 0; i <= 10; i++) s += '<path d="M' + (30 + i * 50) + ' 62 V' + (i % 5 ? 78 : 90) + '" stroke="#a8761c" stroke-width="' + (i % 10 ? 2 : 3) + '"/>';
      const ax = 30 + o.k * 50;
      s += '<path d="M' + ax + ' 58 V24" stroke="#e85d8a" stroke-width="5" stroke-linecap="round"/><path d="M' + (ax - 11) + ' 40 L' + ax + ' 58 L' + (ax + 11) + ' 40 z" fill="#e85d8a"/>';
      return s + T(30, 122, o.S + ' 米') + T(530, 122, (o.S + 1) + ' 米') + '</svg>';
    }
    if (o.kind === 'seq') {
      let s = '<svg width="540" height="220" viewBox="0 0 540 220">';
      o.seq.concat([null]).forEach((v, i) => { const H = 20 + (v == null ? o.seq[3] + o.s : v) * 7, x = 40 + i * 110; s += v == null ? '<rect x="' + x + '" y="' + (200 - H) + '" width="30" height="' + H + '" rx="10" fill="none" stroke="#4f8a3e" stroke-width="3" stroke-dasharray="6 5"/>' + T(x + 15, 190 - H, '?') : '<rect x="' + x + '" y="' + (200 - H) + '" width="30" height="' + H + '" rx="10" fill="#8fcf6a" stroke="#4f8a3e" stroke-width="2"/>' + T(x + 15, 192 - H, Down.d1(v) + ' 米'); });
      return s + '<path d="M10 202 H530" stroke="#c98a55" stroke-width="4"/></svg>';
    }
    if (o.kind === 'cards') return '<div class="bb-cards">' + o.ds.map(d => '<span class="cd">' + d + '</span>').join('') + '<span class="cd pt">.</span></div>';
    if (o.kind === 'depth') {
      /* 两根竹竿接起来（重叠一段），竖直插在河里 */
      const H = 250, sc = (H - 20) / o.L, top = 10, eH = o.e * sc, wH = (o.L - o.e) * sc, aH = o.a * sc, bH = o.b * sc;
      return '<svg width="380" height="' + (H + 10) + '" viewBox="0 0 380 ' + (H + 10) + '"><rect x="20" y="' + (top + eH) + '" width="340" height="' + wH + '" fill="#9fd8ff"/><path d="M20 ' + (top + eH) + ' Q70 ' + (top + eH - 6) + ' 120 ' + (top + eH) + ' T220 ' + (top + eH) + ' T360 ' + (top + eH) + '" stroke="#fff" stroke-width="3" fill="none"/><rect x="20" y="' + (top + eH + wH) + '" width="340" height="16" fill="#a88466"/>' +
        '<rect x="166" y="' + top + '" width="16" height="' + aH + '" rx="7" fill="#8fcf6a" stroke="#4f8a3e" stroke-width="2"/><rect x="178" y="' + (top + aH - o.c * sc) + '" width="16" height="' + bH + '" rx="7" fill="#c8e6a0" stroke="#4f8a3e" stroke-width="2"/>' +
        '<rect x="160" y="' + (top + aH - o.c * sc) + '" width="40" height="' + o.c * sc + '" fill="none" stroke="#e85d8a" stroke-width="2.5" stroke-dasharray="5 3"/>' +
        T(260, top + eH / 2 + 6, '露出 ' + Down.d1(o.e) + ' 米') + T(320, top + eH + wH - 20, '水深 ?', '#1f5f9a') + T(90, top + aH / 2, Down.d1(o.a) + ' 米') + T(90, top + aH - o.c * sc + bH / 2 + 10, Down.d1(o.b) + ' 米') + T(250, top + aH - o.c * sc / 2 + 6, '重叠 ' + Down.d1(o.c) + ' 米', '#e85d8a') + '</svg>';
    }
    if (o.kind === 'add1' || o.kind === 'sub1' || o.kind === 'overlap') {
      const tot = o.kind === 'sub1' ? o.a : o.a + o.b, sc = 480 / Math.max(tot, 1);
      let s = '<svg width="540" height="140" viewBox="0 0 540 140">';
      if (o.kind === 'add1') s += pole(20, 40, o.a * sc) + pole(20 + o.a * sc, 40, o.b * sc, '#c8e6a0') + T(20 + o.a * sc / 2, 30, o.a / 10 + ' 米') + T(20 + o.a * sc + o.b * sc / 2, 30, o.b / 10 + ' 米');
      else if (o.kind === 'sub1') s += pole(20, 40, (o.a - o.b) * sc) + '<g opacity=".4">' + pole(20 + (o.a - o.b) * sc + 6, 40, o.b * sc - 6, '#c8e6a0') + '</g>' + '<text x="' + (20 + (o.a - o.b) * sc) + '" y="34" font-size="22" text-anchor="middle">🪚</text>' + T(20 + o.a * sc / 2, 90, '一共 ' + o.a / 10 + ' 米') + T(20 + (o.a - o.b) * sc + o.b * sc / 2, 30, '锯掉 ' + o.b / 10 + ' 米');
      else { const sc2 = 480 / (o.a + o.b - o.c); s += pole(20, 40, o.a * sc2) + pole(20 + (o.a - o.c) * sc2, 62, o.b * sc2, '#c8e6a0') + '<rect x="' + (20 + (o.a - o.c) * sc2) + '" y="36" width="' + o.c * sc2 + '" height="46" fill="none" stroke="#e85d8a" stroke-width="2.5" stroke-dasharray="5 3"/>' + T(20 + o.a * sc2 / 2, 30, o.a / 10 + ' 米') + T(20 + (o.a - o.c) * sc2 + o.b * sc2 / 2, 104, o.b / 10 + ' 米') + T(20 + (o.a - o.c / 2) * sc2, 128, '重叠 ' + o.c / 10 + ' 米'); }
      return s + '</svg>';
    }
    if (o.kind === 'add2' || o.kind === 'sub2') {
      const tag = (t, v) => '<div class="bb-tag"><i>' + t + '</i><b>' + v + ' 元</b></div>';
      return '<div class="bb-tags">' + (o.kind === 'add2' ? tag('彩纸', Down.d2(o.a)) + '<span>＋</span>' + tag('胶带', Down.d2(o.b)) : tag('彩灯', Down.d2(o.c)) + '<span>付</span><div class="bb-tag pay"><i>纸币</i><b>' + o.F / 100 + ' 元</b></div>') + '</div>';
    }
    if (o.kind === 'venn') return '<svg width="380" height="210" viewBox="0 0 380 210"><circle cx="140" cy="105" r="92" fill="#ffb3c7" opacity=".55" stroke="#e85d8a" stroke-width="3"/><circle cx="240" cy="105" r="92" fill="#9fd0ff" opacity=".55" stroke="#5f8bff" stroke-width="3"/>' + T(100, 30, '唱歌 ' + o.a + ' 人') + T(280, 30, '跳舞 ' + o.b + ' 人') + T(190, 112, '都报') + T(190, 134, o.c + ' 人') + '</svg>';
    const km = o.kind === 'km', u = km ? ' 千米' : ' 元';
    return '<div class="bb-tags"><div class="bb-tag"><i>' + (km ? '到花店' : '花') + '</i><b>' + Down.d1(o.a) + u + '</b></div><span>＋</span><div class="bb-tag"><i>' + (km ? '到舞台' : '丝带') + '</i><b>' + Down.d1(o.b) + u + '</b></div><span>？</span><div class="bb-tag pay"><i>' + (km ? '🔋 能跑' : '带了') + '</i><b>' + o.C / 10 + u + '</b></div></div>';
  }
  App.acts.bamboo = {
    shop: 'workshop', icon: '🎋', max: Down.MAX.bamboo, submit: '好了 ✓',
    intro: [{ who: 'deer', t: '舞台的架子要用竹竿搭起来。' }, { who: 'cat', t: '算小数的加减，记得把小数点对齐。' }],
    start(ctx) {
      const o = ctx.order(r => Down.gen('bamboo', ctx.level, r));
      ctx.setWant(o.story || o.want, { say: o.say });
      addBg(ctx, 'stage');
      const area = h('div', { class: 'bb-area' });
      ctx.work.append(area);
      let fit = null;
      const flds = o.fields ? o.fields.map((f, i) => field({ id: 'd' + i, label: f.label, max: f.max })) : [];
      area.append(h('div', { class: 'bb-pic', html: bambooPic(o) }));
      if (o.mode === 'fit') area.append(h('div', { class: 'pc-two' }, ['yes', 'no'].map(v => h('button', { class: 'btn', 'data-fit': v, onclick: () => { fit = v; sfx.pop(); area.querySelectorAll('[data-fit]').forEach(b => b.classList.toggle('primary', b.dataset.fit === v)); } }, v === 'yes' ? '够 ✓' : '不够 ✗'))));
      else if (o.kind === 'd2f') {
        /* 写成分数：上面填几份，下面是 10 */
        area.append(h('div', { class: 'dc-write frac' }, h('div', { class: 'fr' }, flds[0].el, h('i', { class: 'bar' }), h('b', { class: 'den' }, '10')), h('span', { class: 'dc-u' }, '米')));
      } else {
        const parts = [flds[0].el];
        if (o.dec) { parts.push(h('b', { class: 'dc-dot' }, '.')); flds.slice(1).forEach(f => parts.push(f.el)); }
        parts.push(h('span', { class: 'dc-u' }, o.fields[0].unit));
        area.append(h('div', { class: 'dc-write' + (o.dec ? '' : ' int') }, parts));
      }
      const tips = Down.tips('bamboo', o);
      return {
        order: o,
        check() {
          const r = Down.judge('bamboo', o, o.mode === 'fit' ? fit : flds.map(f => f.get()));
          if (!r.ok) return { ok: false, say: { empty: o.mode === 'fit' ? '选一个～' : '先填一填～', fit: o.kind === 'km' ? '先算两段路一共多少千米，再比一比～' : '先算一共多少元，再比一比～', less: '少了一点～', more: '多了一点～' }[r.why] || '再算一算～' };
          return { ok: true, learn: Down.learn('bamboo', o) || (o.work ? o.work.join('<br>') : '') };
        },
        tip: i => tips[i] || tips[1],
        solve() { const a = Down.answer('bamboo', o); if (o.mode === 'fit') { fit = a; area.querySelectorAll('[data-fit]').forEach(b => b.classList.toggle('primary', b.dataset.fit === a)); } else flds.forEach((f, i) => f.set(a[i])); }
      };
    }
  };
})();
