/* 彩虹谷 · 八个数学玩法的画面（河对岸是下册；编码、送货在彩虹谷，是上册）。出题、判定、提示都在 far.js，这里只管画和点。
 * 每个玩法和 js/acts/ 里的一样：start(ctx) 返回 { order, check, tip, solve }。
 */
(function () {
  'use strict';
  const { h, sfx, toast } = App;
  const NS = 'http://www.w3.org/2000/svg';
  const pic = (id, px) => Art.pic(id, px) || Art.item(id, px);
  const KIND_PIC = ['mic', 'shoe', 'magic', 'book'];

  /* 一个数字框：－10 － 数 ＋ ＋10 */
  function field(o) {
    let v = o.val || 0;
    const num = h('b', { class: 'fv' }, String(v));
    const set = n => { v = Math.max(o.min || 0, Math.min(o.max, n)); num.textContent = v; sfx.tap(); if (o.on) o.on(v); };
    const b = (d, t) => h('button', { class: 'fb' + (Math.abs(d) > 1 ? ' big' : ''), 'data-f': (o.id || '') + (d > 0 ? '+' : '') + d, onclick: () => set(v + d) }, t);
    const big = o.max >= 200 ? 100 : o.max >= 20 ? 10 : 0;
    const el = h('div', { class: 'fld' }, o.label ? h('span', { class: 'fl', html: o.label }) : null,
      h('div', { class: 'fbox' }, big ? b(-big, '−' + big) : null, b(-1, '−'), num, b(1, '＋'), big ? b(big, '＋' + big) : null), o.unit ? h('span', { class: 'fu' }, o.unit) : null);
    return { el, get: () => v, set: n => { v = n; num.textContent = v; if (o.on) o.on(v); } };
  }
  const SAYS = (map, why) => map[why] || '好像不太对～';

  /* ───────── 围花圃 ───────── */
  App.acts.garden = {
    shop: 'workshop', icon: '🌷', max: Far.MAX.garden, submit: '围好了 ✓',
    intro: [{ who: 'cat', t: '一个小方格是 1 米 × 1 米，就是 1 平方米。' }, { who: 'cat', t: '点一个格子当一角，再点对面的一角，篱笆就围好了。' }],
    start(ctx) {
      const o = ctx.order(r => Far.gen('garden', ctx.level, r)), C = 44, W = Far.GW, H = Far.GH;
      ctx.setWant(Far.gardenWant(o), { say: o.need === 'area' ? '围一块面积是' + o.A + '平方米的花圃。' : o.need === 'per' ? '篱笆一共' + o.P + '米，全部用完，围一块花圃。' : '围一块面积' + o.A + '平方米的花圃，篱笆正好用' + o.P + '米。' });
      let anchor = null, rect = null;
      const box = h('div', { class: 'gd-wrap' }), info = h('div', { class: 'gd-info' });
      ctx.work.append(box, info);
      ctx.tools.append(h('button', { class: 'round soft', onclick: () => { anchor = null; rect = null; draw(); } }, '🗑️'));
      function draw() {
        let s = '<svg class="gd" width="' + (W * C + 40) + '" height="' + (H * C + 40) + '" viewBox="-30 -30 ' + (W * C + 40) + ' ' + (H * C + 40) + '">';
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const inR = rect && x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
          s += '<rect data-x="' + x + '" data-y="' + y + '" x="' + x * C + '" y="' + y * C + '" width="' + C + '" height="' + C + '" fill="' + (inR ? ((x + y) % 2 ? '#c9f0c0' : '#bdeab3') : (x + y) % 2 ? '#e6f6dc' : '#dcf1d0') + '" stroke="#fff" stroke-width="2"/>';
          if (inR) s += '<g pointer-events="none" transform="translate(' + (x * C + C / 2) + ' ' + (y * C + C / 2) + ')">' + [0, 72, 144, 216, 288].map(a => '<circle cx="' + (7 * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (7 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="5" fill="' + ['#ff8fab', '#ffd166', '#b99bff', '#ff9f43'][(x * 3 + y) % 4] + '"/>').join('') + '<circle r="3.5" fill="#fff"/></g>';
        }
        if (anchor && !rect) s += '<rect x="' + anchor.x * C + '" y="' + anchor.y * C + '" width="' + C + '" height="' + C + '" fill="#ffd6e0" stroke="#e85d8a" stroke-width="4" rx="6" pointer-events="none"/>';
        if (rect) {
          const X = rect.x * C, Y = rect.y * C, RW = rect.w * C, RH = rect.h * C;
          s += '<rect x="' + X + '" y="' + Y + '" width="' + RW + '" height="' + RH + '" fill="none" stroke="#c98a55" stroke-width="7" rx="3" pointer-events="none"/><rect x="' + X + '" y="' + Y + '" width="' + RW + '" height="' + RH + '" fill="none" stroke="#fff3df" stroke-width="3" stroke-dasharray="8 6" pointer-events="none"/>';
          s += '<text x="' + (X + RW / 2) + '" y="' + (Y - 9) + '" class="gdl" text-anchor="middle">' + rect.w + ' 米</text><text x="' + (X - 9) + '" y="' + (Y + RH / 2 + 6) + '" class="gdl" text-anchor="end">' + rect.h + ' 米</text>';
        }
        box.innerHTML = s + '</svg>';
        info.innerHTML = rect ? '长 <b>' + rect.w + '</b> 米　宽 <b>' + rect.h + '</b> 米' : anchor ? '再点<b>对面的一角</b>' : '点一个格子，当花圃的一角　<span class="lg"><i></i> 1 格 = 1 平方米</span>';
      }
      box.addEventListener('click', e => {
        const t = e.target.closest('[data-x]'); if (!t) return;
        const x = +t.dataset.x, y = +t.dataset.y; sfx.pop();
        if (!anchor || rect) { anchor = { x, y }; rect = null; }
        else { rect = { x: Math.min(anchor.x, x), y: Math.min(anchor.y, y), w: Math.abs(anchor.x - x) + 1, h: Math.abs(anchor.y - y) + 1 }; }
        draw();
      });
      draw();
      const tips = Far.tips('garden', o);
      return {
        order: o,
        check() {
          const r = Far.judge('garden', o, rect);
          if (!r.ok) return { ok: false, say: SAYS({ empty: '还没围呢～先点两个角', small: '花圃小了，种不下呀～', big: '花圃大了，花种不够～', short: '篱笆还剩下好多～', long: '篱笆不够长呀～', dims: '长和宽再想一想～' }, r.why) };
          return { ok: true, learn: Far.learn('garden', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { anchor = { x: 0, y: 0 }; rect = { x: 0, y: 0, w: o.sol.w, h: o.sol.h }; draw(); }
      };
    }
  };

  /* ───────── 分花种 ───────── */
  App.acts.share = {
    shop: 'workshop', icon: '🌱', max: Far.MAX.share, submit: '种好了 ✓',
    intro: [{ who: 'cat', t: '花种要平均分，每个花盆一样多。' }, { who: 'cat', t: '定好每盆种几颗；分不完的，就是剩下的。' }],
    start(ctx) {
      const o = ctx.order(r => Far.gen('share', ctx.level, r));
      ctx.setWant(Far.shareWant(o), { say: o.N + '颗花种，平均种到' + o.k + '个花盆里。每盆种几颗？' + (o.askLeft ? '还剩几颗？' : '') });
      const bag = h('div', { class: 'sh-bag', html: Art.item('seed', 86) + '<b>' + o.N + ' 颗</b>' });
      const pots = h('div', { class: 'sh-pots' });
      const per = field({ id: 'per', label: '每盆', unit: '颗', max: o.N, on: draw });
      const left = o.askLeft ? field({ id: 'left', label: '还剩', unit: '颗', max: 9 }) : null;
      ctx.work.append(h('div', { class: 'sh-top' }, bag, h('div', { class: 'sh-arrow' }, '÷ ' + o.k + ' 盆')), pots, h('div', { class: 'sh-flds' }, per.el, left ? left.el : null));
      function draw() {
        pots.innerHTML = '';
        for (let i = 0; i < o.k; i++) {
          const v = per.get(), dots = v && v <= 12 ? '<div class="dots">' + '<i></i>'.repeat(v) + '</div>' : v ? '<div class="num">' + v + '</div>' : '';
          pots.insertAdjacentHTML('beforeend', '<div class="sh-pot">' + dots + Art.item('pot', o.k > 6 ? 58 : 72).replace('class="art"', 'class="art potimg"') + '</div>');
        }
      }
      draw();
      const tips = Far.tips('share', o);
      return {
        order: o,
        check() {
          const r = Far.judge('share', o, { per: per.get(), left: left ? left.get() : 0 });
          if (!r.ok) return { ok: false, say: SAYS({ more: '花种不够分这么多呀～', less: '袋子里还能再分呢～', left: '剩下的数一数～' }, r.why) };
          return { ok: true, learn: Far.learn('share', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { per.set(o.q); if (left) left.set(o.rem); draw(); }
      };
    }
  };

  /* ───────── 写编码 ───────── */
  App.acts.code = {
    shop: 'market', icon: '✉️', max: Far.MAX.code, submit: '贴好了 ✓',
    intro: [{ who: 'cat', t: '编码是一串有意思的数字：哪一段代表什么，看规则卡。' }, { who: 'cat', t: '点下面的数字键写上去，写错了点 ⌫。' }],
    start(ctx) {
      const o = ctx.order(r => Far.gen('code', ctx.level, r)), len = o.code.length;
      ctx.setWant(o.want || '', { say: o.say });
      let val = '';
      const env = h('div', { class: 'cd-env' }), legend = h('div', { class: 'cd-rule', html: '<b>规则卡</b>' + o.legend });
      const pad = h('div', { class: 'cd-pad' }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => h('button', { class: 'cd-k', 'data-key': d, onclick: () => { if (val.length < len) { val += d; sfx.tap(); draw(); } } }, String(d))),
        h('button', { class: 'cd-k back', onclick: () => { val = val.slice(0, -1); sfx.pop(); draw(); } }, '⌫'));
      ctx.work.append(h('div', { class: 'cd-row' }, legend, env), pad);
      function draw() {
        let i = 0, html = '';
        o.groups.forEach((g, gi) => {
          html += '<span class="cd-g">';
          for (let k = 0; k < g; k++, i++) html += '<i class="' + (i === val.length ? 'cur' : '') + '">' + (val[i] || '') + '</i>';
          html += '</span>' + (gi < o.groups.length - 1 ? '<span class="cd-sep">·</span>' : '');
        });
        env.innerHTML = Art.item('letter', 70) + '<div class="cd-slots' + (len > 12 ? ' long' : '') + '">' + html + '</div>';
      }
      draw();
      const tips = Far.tips('code', o);
      return {
        order: o,
        check() {
          const r = Far.judge('code', o, val);
          if (!r.ok) return { ok: false, say: SAYS({ empty: '还没写编码呢～', short: '还有空格没写完～', wrong: '有一段写得不对，对照规则卡看看～', parity: '第 17 位：女生双数、男生单数哦～' }, r.why) };
          return { ok: true, learn: Far.learn('code', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { val = Far.answer('code', o); draw(); }
      };
    }
  };

  /* ───────── 送货 ───────── */
  const START = [70, 200], END = [630, 200];
  const MIDS = [{ 2: [[350, 46]], 3: [[200, 64], [500, 64]] }, { 1: [], 2: [[350, 236]], 3: [[220, 150], [480, 244]] }, { 2: [[350, 356]], 3: [[200, 336], [500, 336]] }];
  App.acts.route = {
    shop: 'market', icon: '🗺️', max: Far.MAX.route, submit: '出发 ▸',
    intro: [{ who: 'cat', t: '从集市到要送货的地方，有好几条路。' }, { who: 'cat', t: '每一段路都写着有多长，点一条路，就走那条。' }],
    start(ctx) {
      const o = ctx.order(r => Far.gen('route', ctx.level, r));
      ctx.setWant(o.mode === 'exact' ? '正好走 <b>' + Far.lenTx(o.target) + '</b>' : '走<b>最短</b>的路', { say: o.mode === 'exact' ? '送这车货，要正好走' + Far.lenTx(o.target).replace(/ /g, '') + '。走哪条路？' : '这车货很急，走最短的路。' });
      let pickI = null;
      const map = h('div', { class: 'rt-map' }), note = h('div', { class: 'rt-note' });
      ctx.work.append(map, note);
      const pts = (i, n) => [START].concat(MIDS[i][n] || MIDS[1][n] || [], [END]);
      function draw() {
        let s = '<svg width="700" height="400" viewBox="0 0 700 400"><rect x="0" y="0" width="700" height="400" rx="24" fill="#e3f4dc"/>' +
          '<path d="M0 300 Q180 260 350 320 T700 290 V400 H0z" fill="#d4efcb"/><circle cx="560" cy="70" r="26" fill="#fff6c9" opacity=".8"/>';
        o.routes.forEach((rt, i) => {
          const p = pts(i, rt.segs.length), d = 'M' + p.map(q => q.join(' ')).join(' L'), on = pickI === i;
          s += '<g class="rt" data-route="' + i + '"><path d="' + d + '" fill="none" stroke="transparent" stroke-width="44" stroke-linejoin="round"/>' +
            '<path d="' + d + '" fill="none" stroke="' + (on ? '#ff8fab' : '#f1e2c4') + '" stroke-width="' + (on ? 22 : 18) + '" stroke-linejoin="round" stroke-linecap="round"/>' +
            '<path d="' + d + '" fill="none" stroke="' + (on ? '#fff' : '#fff6e4') + '" stroke-width="' + (on ? 6 : 10) + '" stroke-linejoin="round" stroke-linecap="round"' + (on ? ' stroke-dasharray="10 10"' : '') + '/>';
          p.slice(1, -1).forEach(q => { s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="9" fill="#fff" stroke="#e0c08e" stroke-width="3"/>'; });
          rt.segs.forEach((m, k) => {
            const a = p[k], b = p[k + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + (i === 1 && rt.segs.length === 1 ? -22 : 0), t = Far.lenTx(m), w = t.length * 15 + 18;
            s += '<rect x="' + (mx - w / 2) + '" y="' + (my - 16) + '" width="' + w + '" height="30" rx="15" fill="#fff" stroke="' + (on ? '#ff8fab' : '#ead7b5') + '" stroke-width="2.5"/><text x="' + mx + '" y="' + (my + 6) + '" text-anchor="middle" class="rtl">' + t + '</text>';
          });
          s += '</g>';
        });
        s += '<g transform="translate(' + (START[0] - 46) + ' ' + (START[1] - 70) + ')">' + Art.res('pig', 76).replace('<svg', '<svg x="0" y="0"') + '</g>';
        s += '<g transform="translate(' + (END[0] - 36) + ' ' + (END[1] - 56) + ')">' + Art.item('bread', 72).replace('<svg', '<svg x="0" y="0"') + '</g></svg>';
        map.innerHTML = s;
        note.innerHTML = pickI == null ? '点一条路' : '走第 ' + (pickI + 1) + ' 条路（' + ['上面', '中间', '下面'][pickI] + '）';
      }
      map.addEventListener('click', e => { const g = e.target.closest('[data-route]'); if (!g) return; pickI = +g.dataset.route; sfx.pop(); draw(); });
      draw();
      const tips = Far.tips('route', o);
      return {
        order: o,
        check() {
          const r = Far.judge('route', o, pickI);
          if (!r.ok) return { ok: false, say: SAYS({ empty: '先点一条路～', short: '这条路绕远了～', exact: '这条路不是正好这么长～', round: '来回走太远啦，走不动～' }, r.why) };
          return { ok: true, learn: Far.learn('route', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { pickI = o.best; draw(); }
      };
    }
  };

  /* ───────── 排日历 ───────── */
  App.acts.calendar = {
    shop: 'workshop', icon: '📅', max: Far.MAX.calendar, submit: '定好了 ✓',
    intro: [{ who: 'cat', t: '钟楼的日历乱了，我们一起把日子排好。' }, { who: 'cat', t: '有时点日历上的日子，有时把数调好。' }],
    start(ctx) {
      const o = ctx.order(r => Far.gen('calendar', ctx.level, r));
      ctx.setWant(o.want || '', { say: o.say });
      let day = null;
      const flds = o.mode === 'num' ? o.fields.map((f, i) => field({ id: 'n' + i, unit: f.unit, max: f.max, label: f.label })) : [];
      const area = h('div', { class: 'cal-area' });
      ctx.work.append(area);
      function grid(y, m, mark, tap) {
        const first = Far.wday(y, m, 1), D = Far.daysIn(y, m);
        let s = '<div class="cal"><div class="cal-hd">' + y + ' 年 ' + m + ' 月</div><div class="cal-wk">' + Far.WEEK.map((w, i) => '<i class="' + (i >= 5 ? 'we' : '') + '">' + w + '</i>').join('') + '</div><div class="cal-g">';
        for (let i = 0; i < first; i++) s += '<span></span>';
        for (let d = 1; d <= D; d++) {
          const cls = (day === d ? ' on' : '') + (mark && mark.indexOf(d) >= 0 ? ' mk' : '') + (mark && mark.length === 2 && d > mark[0] && d < mark[1] ? ' in' : '');
          s += tap ? '<button class="cd' + cls + '" data-day="' + d + '">' + d + '</button>' : '<span class="cd' + cls + '">' + d + '</span>';
        }
        return s + '</div></div>';
      }
      function draw() {
        area.innerHTML = '';
        if (o.mode === 'date') { area.innerHTML = grid(o.y, o.m, o.d ? [o.d] : null, true); return; }
        if (o.mode === 'days') {
          area.innerHTML = '<div class="cal torn"><div class="cal-hd">' + o.y + ' 年 ' + o.m + ' 月</div><div class="cal-q">这个月有几天？</div></div>';
          area.append(h('div', { class: 'cal-pick' }, [28, 29, 30, 31].map(n => h('button', { class: 'btn' + (day === n ? ' primary' : ''), 'data-days': n, onclick: () => { day = n; sfx.pop(); draw(); } }, n + ' 天'))));
          return;
        }
        const left = o.clock ? '<div class="cal-clock">' + clock(o.clock[0], o.clock[1]) + '<b>' + o.word + '</b></div>'
          : o.clocks ? '<div class="cal-2clk">' + o.clocks.map((c, i) => '<div class="cal-clock sm">' + clock(c[0], c[1]) + '<b>' + (i ? '下来 ' : '上去 ') + c[0] + ':' + (c[1] < 10 ? '0' : '') + c[1] + '</b></div>').join('<i>→</i>') + '</div>'
          : o.card ? '<div class="cal-tag">' + Art.item('cake', 90) + '<div>' + o.card + '</div></div>'
          : o.mark ? grid(o.y, o.m, o.mark, false) : '<div class="cal-tower">' + Art.tower(120) + '</div>';
        area.innerHTML = left;
        area.append(h('div', { class: 'cal-flds' }, flds.map(f => f.el)));
      }
      area.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (!b) return; day = +b.dataset.day; sfx.pop(); draw(); });
      draw();
      const tips = Far.tips('calendar', o);
      return {
        order: o,
        check() {
          const a = o.mode === 'num' ? flds.map(f => f.get()) : day;
          const r = Far.judge('calendar', o, a);
          if (!r.ok) return { ok: false, say: SAYS({ empty: o.mode === 'days' ? '先选一个～' : '先点一个日子～', early: o.mode === 'days' ? '这个月没这么少～' : '早了一点～', late: o.mode === 'days' ? '这个月没这么多天～' : '晚了一点～', num: '好像不太对，再算一算～' }, r.why) };
          return { ok: true, learn: Far.learn('calendar', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { const a = Far.answer('calendar', o); if (o.mode === 'num') flds.forEach((f, i) => f.set(a[i])); else day = a; draw(); }
      };
    }
  };
  function clock(hh, mm) {
    let s = '<svg width="170" height="170" viewBox="-60 -60 120 120"><circle r="56" fill="#fff" stroke="#5f7fc8" stroke-width="6"/>';
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; s += '<text x="' + (43 * Math.sin(a)).toFixed(1) + '" y="' + (-43 * Math.cos(a) + 5).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#5a4350">' + i + '</text>'; }
    const ha = ((hh % 12) + mm / 60) * Math.PI / 6, ma = mm * Math.PI / 30;
    return s + '<path d="M0 0 L' + (26 * Math.sin(ha)).toFixed(1) + ' ' + (-26 * Math.cos(ha)).toFixed(1) + '" stroke="#5a4350" stroke-width="6" stroke-linecap="round"/><path d="M0 0 L' + (38 * Math.sin(ma)).toFixed(1) + ' ' + (-38 * Math.cos(ma)).toFixed(1) + '" stroke="#e85d8a" stroke-width="4" stroke-linecap="round"/><circle r="4" fill="#ffd166"/></svg>';
  }

  /* ───────── 量缎带、付钱、写小数、排名次 ───────── */
  App.acts.decimal = {
    shop: 'workshop', icon: '🎀', max: Far.MAX.decimal, submit: '好了 ✓',
    intro: [{ who: 'cat', t: '尺子上 1 米分成 10 小格，1 小格是 1 分米，也就是 0.1 米。' }, { who: 'cat', t: '1 米 = 100 厘米，1 厘米就是 0.01 米；1 元 = 100 分，1 分就是 0.01 元。' }],
    start(ctx) {
      const o = ctx.order(r => Far.gen('decimal', ctx.level, r));
      ctx.setWant(o.want || '', { say: o.say });
      let cut = 0, yuan = 0, jiao = 0, fen = 0, order = [];
      const area = h('div', { class: 'dc-area' });
      ctx.work.append(area);
      const digs = o.mode === 'write' ? [0, 1, 2].map(i => field({ id: 'd' + i, max: 9 })) : null;
      const PX = 21, X0 = 30;
      function draw() {
        area.innerHTML = '';
        if (o.mode === 'cut') {
          let s = '<svg class="dc-rule" width="700" height="250" viewBox="0 0 700 250">';
          s += '<rect x="' + X0 + '" y="60" width="' + 30 * PX + '" height="44" rx="8" fill="#dfe6ff"/>' + (cut ? '<rect x="' + X0 + '" y="60" width="' + cut * PX + '" height="44" rx="8" fill="#7fa0ff"/>' : '');
          for (let i = 0; i < 30; i++) s += '<circle cx="' + (X0 + i * PX + PX / 2) + '" cy="82" r="2.4" fill="#fff" opacity=".8"/>';
          s += '<rect x="' + X0 + '" y="124" width="' + 30 * PX + '" height="62" rx="8" fill="#ffd97a" stroke="#e9a82e" stroke-width="3"/>';
          for (let t = 0; t <= 30; t++) {
            const x = X0 + t * PX, m = t % 10 === 0, half = t % 5 === 0;
            s += '<line x1="' + x + '" y1="124" x2="' + x + '" y2="' + (124 + (m ? 34 : half ? 24 : 15)) + '" stroke="#a8761c" stroke-width="' + (m ? 3 : 1.6) + '"/>';
            if (m) s += '<text x="' + x + '" y="180" text-anchor="middle" font-size="17" font-weight="900" fill="#8a5a10">' + t / 10 + ' 米</text>';
          }
          for (let t = 1; t <= 30; t++) s += '<rect data-cut="' + t + '" x="' + (X0 + t * PX - PX / 2) + '" y="40" width="' + PX + '" height="160" fill="transparent"/>';
          if (cut) s += '<g transform="translate(' + (X0 + cut * PX) + ' 0)" pointer-events="none"><path d="M0 50 V112" stroke="#e85d8a" stroke-width="4" stroke-dasharray="6 4"/><text x="0" y="40" text-anchor="middle" font-size="30">✂️</text></g>';
          area.innerHTML = s + '</svg><div class="dc-note">' + (cut ? '从这里剪开' : '点尺子，选从哪里剪') + '</div>';
          return;
        }
        if (o.mode === 'write') {
          area.insertAdjacentHTML('beforeend', o.unit === '米'
            ? '<div class="dc-wnote"><div class="dc-mini">' + miniRule() + '</div><span>1 米 = 100 厘米　1 厘米 = <b>0.01</b> 米</span></div>'
            : '<div class="dc-wnote"><div class="dc-trio"><i class="dcn y sm">1元</i><i class="dcn j sm">1角</i><i class="dcn f sm">1分</i></div><span>1 元 = 10 角 = 100 分　1 分 = <b>0.01</b> 元</span></div>');
          area.append(h('div', { class: 'dc-write' }, digs[0].el, h('b', { class: 'dc-dot' }, '.'), digs[1].el, digs[2].el, h('span', { class: 'dc-u' }, o.unit)),
            h('div', { class: 'dc-pv' }, h('i', null, o.unit === '米' ? '米' : '元'), h('i', null, ''), h('i', null, o.unit === '米' ? '分米' : '角'), h('i', null, o.unit === '米' ? '厘米' : '分')));
          return;
        }
        if (o.mode === 'rank') {
          const box = h('div', { class: 'dc-rank' });
          o.v.forEach((v, i) => {
            const k = order.indexOf(i), hgt = 40 + (v - 70) * 2.2;
            box.append(h('button', { class: 'dc-jump' + (k >= 0 ? ' on' : ''), 'data-rank': i, onclick: () => { const at = order.indexOf(i); if (at >= 0) order = order.slice(0, at); else order.push(i); sfx.pop(); draw(); } },
              h('div', { class: 'jbar', style: 'height:' + hgt + 'px' }, h('i', { class: 'pole' }), h('i', { class: 'pole r' }), h('i', { class: 'rod' })),
              h('span', { class: 'av', html: Art.res(o.names[i], 64) }), h('b', null, Far.dec2(v) + ' 米'), k >= 0 ? h('em', null, '第 ' + (k + 1)) : null));
          });
          area.append(box, h('div', { class: 'dc-note' }, order.length < 4 ? '按从高到低，一个一个点' : '排好了！点一个可以重排'));
          return;
        }
        const coins = (n, cls, label) => { let p = ''; for (let i = 0; i < n; i++) p += '<i class="dcn ' + cls + '" style="bottom:' + i * 8 + 'px">' + label + '</i>'; return p; };
        const col = (n, cls, label, set, nm) => h('div', { class: 'dc-col' },
          n ? h('button', { class: 'takecoin', 'data-minus': nm, onclick: () => { set(-1); } }, '－ 拿回 1 个') : null,
          h('div', { class: 'dc-pile', html: coins(n, cls, label) + (n ? '<b class="pcnt">×' + n + '</b>' : '') }),
          h('button', { class: 'addcoin', 'data-add': nm, onclick: () => set(1) }, '＋ ', h('i', { class: 'dcn ' + cls + ' sm' }, label)));
        area.append(h('div', { class: 'dc-coins' + (o.fen ? ' three' : '') }, col(yuan, 'y', '1元', d => { yuan = Math.max(0, Math.min(20, yuan + d)); sfx.coin(); draw(); }, 'yuan'), col(jiao, 'j', '1角', d => { jiao = Math.max(0, Math.min(30, jiao + d)); sfx.coin(); draw(); }, 'jiao'),
          o.fen ? col(fen, 'f', '1分', d => { fen = Math.max(0, Math.min(30, fen + d)); sfx.coin(); draw(); }, 'fen') : null),
          h('div', { class: 'dc-note' }, o.fen ? '1 元 = 10 角，1 角 = 10 分' : '1 元 = 10 角'));
      }
      function miniRule() {
        let s = '<svg width="300" height="54" viewBox="0 0 300 54"><rect x="10" y="6" width="280" height="30" rx="6" fill="#ffd97a" stroke="#e9a82e" stroke-width="2"/>';
        for (let t = 0; t <= 100; t++) { const x = 10 + t * 2.8; s += '<line x1="' + x + '" y1="6" x2="' + x + '" y2="' + (6 + (t % 10 ? 7 : 16)) + '" stroke="#a8761c" stroke-width="' + (t % 10 ? 0.8 : 1.6) + '"/>'; }
        return s + '<text x="10" y="50" font-size="12" font-weight="900" fill="#8a5a10">0</text><text x="290" y="50" text-anchor="end" font-size="12" font-weight="900" fill="#8a5a10">1 米（100 厘米）</text></svg>';
      }
      area.addEventListener('click', e => { const t = e.target.closest('[data-cut]'); if (!t) return; cut = +t.dataset.cut; sfx.pop(); draw(); });
      draw();
      const tips = Far.tips('decimal', o);
      return {
        order: o,
        check() {
          const a = o.mode === 'cut' ? cut : o.mode === 'write' ? digs.map(f => f.get()) : o.mode === 'rank' ? order : o.fen ? yuan * 100 + jiao * 10 + fen : yuan * 10 + jiao, r = Far.judge('decimal', o, a);
          if (!r.ok) return { ok: false, say: o.mode === 'cut' ? SAYS({ empty: '还没剪呢～', less: '剪短了～', more: '剪长了～' }, r.why)
            : o.mode === 'write' ? SAYS({ empty: '还没写呢～', num: o.unit === '米' ? '小数点右边两位是厘米哦～' : '小数点右边第一位是角，第二位是分～' }, r.why)
            : o.mode === 'rank' ? SAYS({ empty: '先点跳得最高的～', few: '还有人没排呢～', order: '有两个人的名次反了，再比一比～' }, r.why)
            : SAYS({ empty: '还没摆钱呢～', less: '钱不够哦～', more: '钱多啦～' }, r.why) };
          return { ok: true, learn: Far.learn('decimal', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() {
          const a = Far.answer('decimal', o);
          if (o.mode === 'cut') cut = a; else if (o.mode === 'write') digs.forEach((f, i) => f.set(a[i])); else if (o.mode === 'rank') order = a.slice();
          else if (o.fen) { yuan = Math.floor(a / 100); jiao = Math.floor(a / 10) % 10; fen = a % 10; } else { yuan = Math.floor(a / 10); jiao = a % 10; }
          draw();
        }
      };
    }
  };

  /* ───────── 布置舞台：轴对称、平移、旋转 ───────── */
  const SHC = ['#ff8fab', '#ffb86b', '#7bd3a8', '#7fb3ff', '#c79bff', '#ffd166'];
  const shapeSvg = (id, px, col, tf) => '<svg width="' + px + '" height="' + px + '" viewBox="0 0 100 100"><g' + (tf ? ' transform="' + tf + '"' : '') + '><path d="' + Far.SH[id].d + '" fill="' + col + '" stroke="#5a4350" stroke-width="3" stroke-linejoin="round" fill-rule="evenodd"/><path d="' + Far.SH[id].d + '" fill="#fff" opacity=".22" transform="translate(-3 -3)"/></g></svg>';
  /* 生活里会动的东西：小图 */
  const MV = {
    lift: '<rect x="20" y="6" width="40" height="68" rx="4" fill="#dfe6ff" stroke="#5f7fc8" stroke-width="3"/><rect x="26" y="30" width="28" height="26" rx="3" fill="#ffd166" stroke="#c98a1c" stroke-width="2.5"/><path d="M40 6 V30" stroke="#5f7fc8" stroke-width="2"/><circle cx="34" cy="40" r="4" fill="#ff8fab"/><circle cx="46" cy="40" r="4" fill="#7fb3ff"/>',
    slide: '<path d="M16 74 V20 M28 74 V20 M16 30 H28 M16 42 H28 M16 54 H28 M16 66 H28" stroke="#c98a55" stroke-width="3"/><path d="M28 20 Q40 22 52 50 T74 72" stroke="#ff8fab" stroke-width="9" fill="none" stroke-linecap="round"/>',
    window: '<rect x="8" y="14" width="64" height="52" rx="4" fill="#fff" stroke="#c98a55" stroke-width="4"/><rect x="12" y="18" width="30" height="44" fill="#cdeeff"/><rect x="34" y="18" width="34" height="44" fill="#bfe4ff" stroke="#9cc6e8" stroke-width="2"/><rect x="38" y="36" width="3" height="10" rx="1.5" fill="#c98a55"/>',
    flagup: '<path d="M22 76 V6" stroke="#8a6a50" stroke-width="4"/><path d="M24 24 L66 32 L24 42Z" fill="#ff5d73"/><rect x="12" y="74" width="22" height="5" rx="2" fill="#8a6a50"/>',
    cable: '<path d="M2 14 L78 48" stroke="#5a4350" stroke-width="2.5"/><path d="M42 32 V40" stroke="#5a4350" stroke-width="2.5"/><rect x="28" y="40" width="28" height="24" rx="6" fill="#ff8fab" stroke="#c94473" stroke-width="2.5"/><rect x="33" y="45" width="8" height="8" fill="#fff"/><rect x="44" y="45" width="8" height="8" fill="#fff"/>',
    drawer: '<rect x="10" y="20" width="56" height="54" rx="5" fill="#f1d3ad" stroke="#c98a55" stroke-width="3"/><rect x="20" y="34" width="56" height="18" rx="3" fill="#ffe7c6" stroke="#c98a55" stroke-width="3"/><circle cx="48" cy="43" r="3" fill="#c98a55"/>',
    windmill: '<path d="M40 40 V78" stroke="#8a6a50" stroke-width="4"/><g fill="#7fb3ff" stroke="#3f6fb0" stroke-width="2"><path d="M40 40 L40 8 L52 18Z"/><path d="M40 40 L72 40 L62 52Z"/><path d="M40 40 L40 72 L28 62Z"/><path d="M40 40 L8 40 L18 28Z"/></g><circle cx="40" cy="40" r="4" fill="#ffd166"/>',
    carousel: '<path d="M10 28 L40 8 L70 28Z" fill="#ff8fab" stroke="#c94473" stroke-width="2.5"/><path d="M18 28 V66 M40 28 V66 M62 28 V66" stroke="#c98a55" stroke-width="3"/><ellipse cx="40" cy="68" rx="32" ry="7" fill="#ffd166" stroke="#c98a1c" stroke-width="2.5"/><circle cx="18" cy="48" r="6" fill="#fff" stroke="#5a4350" stroke-width="2"/><circle cx="40" cy="44" r="6" fill="#fff" stroke="#5a4350" stroke-width="2"/><circle cx="62" cy="50" r="6" fill="#fff" stroke="#5a4350" stroke-width="2"/>',
    fan: '<circle cx="40" cy="34" r="26" fill="#eaf6ff" stroke="#7fb3ff" stroke-width="3"/><g fill="#7fb3ff"><ellipse cx="40" cy="22" rx="6" ry="11"/><ellipse cx="51" cy="40" rx="11" ry="6" transform="rotate(30 51 40)"/><ellipse cx="29" cy="40" rx="11" ry="6" transform="rotate(-30 29 40)"/></g><circle cx="40" cy="34" r="4" fill="#3f6fb0"/><path d="M40 60 V72 M28 74 H52" stroke="#7fb3ff" stroke-width="4" stroke-linecap="round"/>',
    wheel: '<circle cx="40" cy="40" r="28" fill="none" stroke="#5a4350" stroke-width="7"/><circle cx="40" cy="40" r="8" fill="#5a4350"/><path d="M40 40 L14 50 M40 40 L66 50 M40 40 V68" stroke="#5a4350" stroke-width="6"/>',
    hands: '<circle cx="40" cy="40" r="30" fill="#fff" stroke="#5f7fc8" stroke-width="4"/><path d="M40 40 V20 M40 40 L54 48" stroke="#5a4350" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="40" r="3" fill="#ffd166"/>',
    top: '<path d="M40 12 V22" stroke="#8a6a50" stroke-width="4" stroke-linecap="round"/><path d="M14 34 Q40 18 66 34 L40 72Z" fill="#c79bff" stroke="#7a5cc9" stroke-width="2.5"/><path d="M18 36 Q40 28 62 36" stroke="#ffd166" stroke-width="4" fill="none"/>'
  };
  const mvSvg = (id, px) => '<svg width="' + px + '" height="' + px + '" viewBox="0 0 80 80">' + MV[id] + '</svg>';
  function clockP(pos, px, ghost) {
    const a = pos * Math.PI / 6;
    let s = '<svg width="' + px + '" height="' + px + '" viewBox="-50 -50 100 100"><circle r="46" fill="#fff" stroke="#5f7fc8" stroke-width="5"/>';
    for (let i = 1; i <= 12; i++) { const b = i * Math.PI / 6; s += '<text x="' + (35 * Math.sin(b)).toFixed(1) + '" y="' + (-35 * Math.cos(b) + 4).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#9a7d8c">' + i + '</text>'; }
    return s + (ghost ? '<text y="10" text-anchor="middle" font-size="34" font-weight="900" fill="#e85d8a">?</text>' : '<path d="M0 0 L' + (28 * Math.sin(a)).toFixed(1) + ' ' + (-28 * Math.cos(a)).toFixed(1) + '" stroke="#e85d8a" stroke-width="6" stroke-linecap="round"/><circle r="4" fill="#ffd166"/>') + '</svg>';
  }
  const SLIDE_TF = { same: '', rot90: 'rotate(90 50 50)', rot180: 'rotate(180 50 50)', rot270: 'rotate(270 50 50)', flip: 'translate(100 0) scale(-1 1)', big: '' };

  function foldOpt(s, t) {
    const d = Far.HALF[s], body = t === 'ok' ? '<path d="' + d + '"/><path d="' + d + '" transform="translate(100 0) scale(-1 1)"/>' : t === 'shift' ? '<path d="' + d + '"/><path d="' + d + '" transform="translate(38 0)"/>' : '<path d="' + d + '"/><path d="' + d + '" transform="translate(24 0) scale(-1 1)"/>';
    return '<svg width="150" height="120" viewBox="-40 0 180 100"><g fill="#ffb3c7" stroke="#c94473" stroke-width="2.5" stroke-linejoin="round">' + body + '</g></svg>';
  }
  function foldPaper(s) {
    return '<svg width="170" height="150" viewBox="0 0 110 100"><rect x="6" y="4" width="46" height="92" fill="#fff3c4" stroke="#c98a1c" stroke-width="2"/><path d="M52 4 V96" stroke="#e85d8a" stroke-width="3" stroke-dasharray="5 4"/><path d="' + Far.HALF[s] + '" transform="translate(2 0)" fill="#fff" stroke="#c94473" stroke-width="2" stroke-dasharray="3 3"/><text x="66" y="56" font-size="18">✂️</text><text x="80" y="92" font-size="9" font-weight="900" fill="#e85d8a">折痕</text></svg>';
  }
  App.acts.mirror = {
    shop: 'workshop', icon: '🎭', max: Far.MAX.mirror, submit: '好了 ✓',
    intro: [{ who: 'cat', t: '铃铃的舞台上，有会转的、会平平移动的，还有左右对称的。' }, { who: 'cat', t: '对折后两边能完全重合，就是轴对称图形。' }],
    start(ctx) {
      const o = ctx.order(r => Far.gen('mirror', ctx.level, r));
      const SAY = { which: '舞台要挂对称的彩旗。哪些图形是轴对称图形？都点出来。', axes: '这个' + (Far.SH[o.s] || {}).n + '沿哪几条线对折，两边能完全重合？都点出来。', kind: '舞台上这些东西是怎么动的？是平移，还是旋转？',
        slide: '哪些图形平移以后，能和左边的完全重合？', fold: '把纸对折，剪出半个图形。打开以后是哪一个？', turn: '看它转动的方向，是顺时针还是逆时针？', next: '钟面上的指针按规律转，下一个指向哪里？' };
      ctx.setWant(Far.mirrorWant(o), { say: SAY[o.mode] });
      let sel = [], kinds = (o.list || []).map(() => null), one = null;
      const area = h('div', { class: 'mr-area' });
      ctx.work.append(area);
      const toggle = v => { const i = sel.indexOf(v); if (i >= 0) sel.splice(i, 1); else sel.push(v); sfx.pop(); draw(); };
      function draw() {
        area.innerHTML = '';
        if (o.mode === 'fold') {
          area.append(h('div', { class: 'mr-fold' }, h('div', { class: 'mr-orig', html: foldPaper(o.s) + '<b>对折后剪</b>' }),
            h('div', { class: 'mr-cards' }, o.opts.map((t, i) => h('button', { class: 'mr-card' + (one === i ? ' on' : ''), 'data-opt': i, onclick: () => { one = i; sfx.pop(); draw(); }, html: foldOpt(o.s, t) })))));
          return;
        }
        if (o.mode === 'which') {
          area.append(h('div', { class: 'mr-cards' }, o.list.map((id, i) => h('button', { class: 'mr-card' + (sel.indexOf(id) >= 0 ? ' on' : ''), 'data-shape': id, onclick: () => toggle(id), html: shapeSvg(id, 110, SHC[i % 6]) }))));
          return;
        }
        if (o.mode === 'axes') {
          let s = '<svg class="mr-axes" width="330" height="330" viewBox="-6 -6 112 112">' + '<path d="' + Far.SH[o.s].d + '" fill="#ffd6e0" stroke="#c94473" stroke-width="2.5" stroke-linejoin="round"/>';
          ['v', 'h', 'd1', 'd2'].forEach(k => { const on = sel.indexOf(k) >= 0; s += '<path d="' + Far.AXL[k] + '" stroke="' + (on ? '#e85d8a' : '#b9a6c9') + '" stroke-width="' + (on ? 3 : 1.6) + '" stroke-dasharray="' + (on ? '0' : '4 3') + '"/><path class="mr-ax" data-ax="' + k + '" d="' + Far.AXL[k] + '" stroke="transparent" stroke-width="12"/>'; });
          area.insertAdjacentHTML('beforeend', s + '</svg><div class="mr-dir">点虚线：沿它对折，两边能完全重合吗？　已选 <b>' + sel.length + '</b> 条</div>');
          area.querySelectorAll('[data-ax]').forEach(p => p.addEventListener('click', () => toggle(p.dataset.ax)));
          return;
        }
        if (o.mode === 'kind') {
          area.append(h('div', { class: 'mr-kinds' }, o.list.map((id, i) => h('div', { class: 'mr-kc' + (kinds[i] ? ' ' + kinds[i] : '') },
            h('span', { class: 'ic', html: mvSvg(id, 74) }), h('b', null, Far.MOVES[id].n),
            h('div', { class: 'two' }, ['move', 'turn'].map(k => h('button', { class: 'chip' + (kinds[i] === k ? ' on' : ''), 'data-kind': i + ':' + k, onclick: () => { kinds[i] = k; sfx.pop(); draw(); } }, k === 'move' ? '平移' : '旋转')))))));
          return;
        }
        if (o.mode === 'slide') {
          area.append(h('div', { class: 'mr-slide' }, h('div', { class: 'mr-orig', html: shapeSvg(o.s, 140, '#ff8fab') + '<b>原来的</b>' }),
            h('div', { class: 'mr-cards four' }, o.opts.map((t, i) => h('button', { class: 'mr-card' + (sel.indexOf(i) >= 0 ? ' on' : ''), 'data-opt': i, onclick: () => toggle(i), html: '<span style="display:inline-block;transform:translate(' + ((i * 37) % 30 - 15) + 'px,' + ((i * 53) % 24 - 12) + 'px)">' + shapeSvg(o.s, t === 'big' ? 130 : 90, '#ffb3c7', SLIDE_TF[t]) + '</span>' })))));
          return;
        }
        if (o.mode === 'turn') {
          const pic = o.obj === 'hand' ? '<svg width="220" height="220" viewBox="-50 -50 100 100"><circle r="46" fill="#fff" stroke="#5f7fc8" stroke-width="5"/><g class="spin"><path d="M0 0 V-32" stroke="#e85d8a" stroke-width="6" stroke-linecap="round"/></g><circle r="4" fill="#ffd166"/></svg>'
            : '<svg width="230" height="230" viewBox="0 0 80 80"><g class="spin" style="transform-origin:40px 40px">' + (o.obj === 'windmill' ? MV.windmill.replace('<path d="M40 40 V78" stroke="#8a6a50" stroke-width="4"/>', '') : MV.carousel.replace(/<path d="M10 28[^>]*>/, '')) + '</g>' + (o.obj === 'windmill' ? '' : '<path d="M10 28 L40 8 L70 28Z" fill="#ff8fab" stroke="#c94473" stroke-width="2.5"/>') + '</svg>';
          area.append(h('div', { class: 'mr-turn ' + o.dir, html: pic }),
            h('div', { class: 'mr-two' }, ['cw', 'ccw'].map(d => h('button', { class: 'btn' + (one === d ? ' primary' : ''), 'data-dir': d, onclick: () => { one = d; sfx.pop(); draw(); } }, d === 'cw' ? '↻ 顺时针' : '↺ 逆时针'))));
          return;
        }
        area.append(h('div', { class: 'mr-seq' }, o.seq.map(p => h('span', { html: clockP(p, 120) })).concat([h('span', { class: 'q', html: clockP(0, 120, true) })])),
          h('div', { class: 'mr-cards four' }, o.opts.map((p, i) => h('button', { class: 'mr-card' + (one === i ? ' on' : ''), 'data-opt': i, onclick: () => { one = i; sfx.pop(); draw(); }, html: clockP(p, 96) }))));
      }
      draw();
      const tips = Far.tips('mirror', o);
      return {
        order: o,
        check() {
          const a = o.mode === 'kind' ? kinds : o.mode === 'turn' || o.mode === 'next' || o.mode === 'fold' ? one : sel;
          const r = Far.judge('mirror', o, a);
          if (!r.ok) return { ok: false, say: SAYS({ empty: o.mode === 'kind' ? '给卡片分一分～' : '先点一点～', few: o.mode === 'kind' ? '还有卡片没分呢～' : '还少了哦～', wrong: o.mode === 'which' ? '有一个对折后两边对不上～' : o.mode === 'axes' ? '有一条线对折后两边对不上～' : o.mode === 'slide' ? '有一个转过、翻过或者变大了～' : o.mode === 'kind' ? '有一张分错了～' : '再看一看～' }, r.why) };
          if (o.mode === 'kind') setTimeout(() => area.querySelectorAll('.mr-kc').forEach((c, i) => c.classList.add('go-' + o.ans[i])), 50);
          return { ok: true, learn: Far.learn('mirror', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { const a = Far.answer('mirror', o); if (o.mode === 'kind') kinds = a.slice(); else if (o.mode === 'turn' || o.mode === 'next' || o.mode === 'fold') one = a; else sel = a.slice(); draw(); }
      };
    }
  };

  /* ───────── 选节目：数票、填表、看表 ───────── */
  App.acts.vote = {
    shop: 'workshop', icon: '🗳️', max: Far.MAX.vote, submit: '填好了 ✓',
    intro: [{ who: 'cat', t: '大家把喜欢的节目投进了票箱。' }, { who: 'cat', t: '一种一种数，填进统计表里。' }],
    start(ctx) {
      const o = ctx.order(r => Far.gen('vote', ctx.level, r)), K = o.mode === 'band' ? Far.BANDS : Far.KINDS.slice(0, o.K), band = o.mode === 'band';
      ctx.setWant(band ? '量身高做演出服<small>每一段有几人？</small>' : o.data.length > 1 ? '数一数两天的票<small>填进复式统计表</small>' : '数一数票<small>填进统计表</small>', { say: band ? '要给大家做演出服。看看每个人的身高，每一段各有几人？填进表里。' : '数一数每个节目有几票，填进统计表。' });
      const area = h('div', { class: 'vt-area' });
      ctx.work.append(area);
      const cells = o.mode === 'count' || band ? o.data.map((row, d) => row.map((_, i) => field({ id: 'v' + d + i, max: 19 }))) : null;
      const ask = o.mode === 'ask' ? field({ id: 'ask', unit: o.field, max: 120 }) : null;
      let top = null;
      const marked = new Set();
      function pile(row, d) {
        if (band) return '<div class="vt-pile hs">' + o.hs.map((v, j) => '<button class="vt-card hc' + (marked.has(d + ':' + j) ? ' done' : '') + '" data-card="' + d + ':' + j + '"><i>🧒</i><b>' + v + '</b></button>').join('') + '</div><small class="vt-u">单位：厘米</small>';
        if (o.tally) return '<div class="vt-tally">' + row.map((n, i) => '<div class="tl">' + pic(KIND_PIC[i], 34) + '<span>' + '正'.repeat(Math.floor(n / 5)) + ['', '一', '丅', '下', '止'][n % 5] + '</span></div>').join('') + '</div>';
        const cards = [];
        row.forEach((n, i) => { for (let k = 0; k < n; k++) cards.push(i); });
        const seed = cards.length * 7 + d * 13;
        cards.sort((a, b) => ((a * 37 + seed) % 11) - ((b * 37 + seed) % 11));
        return '<div class="vt-pile">' + cards.map((c, j) => '<button class="vt-card' + (marked.has(d + ':' + j) ? ' done' : '') + '" data-card="' + d + ':' + j + '">' + pic(KIND_PIC[c], 34) + '</button>').join('') + '</div>';
      }
      function table(fill) {
        const wet = (d, i) => o.hide && o.hide[0] === d && o.hide[1] === i;
        const rows = o.data.map((row, d) => '<tr><th>' + (o.data.length > 1 ? (o.rows || Far.DAYS)[d] : band ? '人数' : '票数') + '</th>' + row.map((v, i) => '<td' + (fill ? (wet(d, i) ? ' class="wet"' : '') : ' data-slot="' + d + ':' + i + '"') + '>' + (fill ? (wet(d, i) ? '💧？' : v) : '') + '</td>').join('') + '</tr>').join('');
        return '<table class="vt-tab' + (band ? ' band' : '') + '"><tr><th>' + (band ? '身高' : '') + '</th>' + K.map((k, i) => '<th>' + (band ? '' : pic(KIND_PIC[i], 30) + '<br>') + k + '</th>').join('') + '</tr>' + rows + '</table>';
      }
      function draw() {
        area.innerHTML = '';
        if (o.mode === 'count' || band) {
          area.insertAdjacentHTML('beforeend', '<div class="vt-piles">' + o.data.map((row, d) => '<div class="vt-box">' + (o.data.length > 1 ? '<b>' + Far.DAYS[d] + '</b>' : '') + pile(row, d) + '</div>').join('') + '</div>');
          const tb = h('div', { class: 'vt-fill', html: table(false) });
          area.append(tb);
          tb.querySelectorAll('[data-slot]').forEach(td => { const [d, i] = td.dataset.slot.split(':').map(Number); td.append(cells[d][i].el); });
          return;
        }
        if (o.trend) {
          const v = o.data[0], mx = v[3] + (v[1] - v[0]);
          let s = '<svg width="460" height="250" viewBox="0 0 460 250"><path d="M40 210 H440 M40 20 V210" stroke="#9a7d8c" stroke-width="3"/>';
          v.concat([null]).forEach((n, i) => { const x = 70 + i * 76, hh = (n == null ? mx : n) / mx * 170; s += n == null ? '<rect x="' + x + '" y="' + (210 - hh) + '" width="44" height="' + hh + '" rx="6" fill="none" stroke="#e85d8a" stroke-width="3" stroke-dasharray="6 5"/><text x="' + (x + 22) + '" y="' + (200 - hh) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#e85d8a">?</text>' : '<rect x="' + x + '" y="' + (210 - hh) + '" width="44" height="' + hh + '" rx="6" fill="#9fd0ff" stroke="#3f6fb0" stroke-width="2"/><text x="' + (x + 22) + '" y="' + (202 - hh) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#3f6fb0">' + n + '</text>'; s += '<text x="' + (x + 22) + '" y="234" text-anchor="middle" font-size="15" font-weight="800" fill="#9a7d8c">第 ' + (i + 1) + ' 天</text>'; });
          area.insertAdjacentHTML('beforeend', '<div class="vt-show trend">' + s + '</svg></div>');
        } else area.insertAdjacentHTML('beforeend', '<div class="vt-show">' + table(true) + '</div>');
        if (ask) area.append(h('div', { class: 'vt-ask' }, ask.el));
        if (o.mode === 'top') area.append(h('div', { class: 'vt-top' }, K.map((k, i) => h('button', { class: 'btn' + (top === i ? ' primary' : ''), 'data-top': i, onclick: () => { top = i; sfx.pop(); draw(); } }, (top === i ? '👑 ' : '') + k))));
      }
      area.addEventListener('click', e => { const c = e.target.closest('[data-card]'); if (!c) return; const k = c.dataset.card; if (marked.has(k)) marked.delete(k); else marked.add(k); c.classList.toggle('done'); sfx.tap(); });
      draw();
      const tips = Far.tips('vote', o);
      return {
        order: o,
        check() {
          const a = o.mode === 'count' || band ? [].concat.apply([], cells.map(r => r.map(f => f.get()))) : o.mode === 'top' ? top : ask.get();
          const r = Far.judge('vote', o, a);
          if (!r.ok) return { ok: false, say: SAYS({ empty: '还没填呢～', count: '有的数没数对，再数一遍～', top: '再把两天加起来比一比～', less: '少了一点～', more: '多了一点～' }, r.why) };
          return { ok: true, learn: Far.learn('vote', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { const a = Far.answer('vote', o); if (o.mode === 'count' || band) { let n = 0; cells.forEach(r => r.forEach(f => f.set(a[n++]))); } else if (o.mode === 'top') top = a; else ask.set(a); draw(); }
      };
    }
  };
})();
