/* 彩虹谷 · 补上册的五个新玩法（画面）。出题、判定、提示都在 up.js，这里只管画和点。
 * 和别的玩法一样：start(ctx) 返回 { order, check, tip, solve }。
 */
(function () {
  'use strict';
  const { h, sfx, toast } = App;
  const T = (a, o) => Up.tips(a, o);
  const say = (map, why, dflt) => map[why] || dflt || '好像不太对～';
  const berry = px => Art.item('berry', px);

  /* 数字键盘：孩子自己写出算出来的数 */
  function keypad(label, unit, onChange) {
    let v = '';
    const shown = h('b', { class: 'kp-v' }, '　');
    const set = s => { v = s; shown.textContent = v || '　'; if (onChange) onChange(v); };
    const keys = h('div', { class: 'kp-keys' });
    [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0].forEach(k => keys.append(h('button', { 'data-k': k, onclick: () => { sfx.tap(); if (k === '⌫') set(v.slice(0, -1)); else if (v.length < 4) set((v + k).replace(/^0+(?=\d)/, '')); } }, String(k))));
    const el = h('div', { class: 'kp' }, h('div', { class: 'kp-q' }, h('span', { html: label }), shown, h('span', {}, unit)), keys);
    return { el, get: () => v, set };
  }

  /* ───────── 分草莓装果盒 ───────── */
  App.acts.berries = {
    shop: 'bakery', icon: '🍓', max: Up.MAX.berries, submit: '装好了 ✓',
    intro: [{ who: 'cat', t: '先点数字，把草莓平均分到几个盘子里。' }, { who: 'cat', t: '再点盘子，选几盘装进果盒。' }],
    start(ctx) {
      const o = ctx.order(r => Up.gen('berries', ctx.level, r));
      ctx.setWant(Up.berriesWant(o), { say: Up.berriesSay(o) });
      let plates = 0, sel = [];
      const chips = h('div', { class: 'bx-chips' }, h('span', { class: 'lb' }, '平均分成'));
      for (let n = 2; n <= 9; n++) chips.append(h('button', { class: 'chip', 'data-plates': n, onclick: () => { plates = n; sel = []; sfx.pop(); draw(); } }, String(n)));
      chips.append(h('span', { class: 'lb' }, '盘'));
      const basket = h('div', { class: 'bx-basket' }), box = h('div', { class: 'bx-box' }), row = h('div', { class: 'bx-plates' });
      ctx.work.append(chips, h('div', { class: 'bx-top' }, basket, h('div', { class: 'bx-arrow' }, '➜'), box), row);
      function draw() {
        chips.querySelectorAll('[data-plates]').forEach(b => b.classList.toggle('on', +b.dataset.plates === plates));
        const per = plates ? Math.floor(o.T / plates) : 0, left = plates ? o.T - per * plates : o.T;
        basket.innerHTML = '<div class="bk">' + Array.from({ length: left }, () => berry(26)).join('') + '</div><span class="cap">' + (plates ? (left ? '还剩 <b>' + left + '</b> 颗分不平均' : '分完啦，每盘 <b>' + per + '</b> 颗') : '篮子 ' + o.T + ' 颗') + '</span>';
        const inBox = sel.length * per;
        box.innerHTML = '<div class="lid"></div><div class="in">' + Array.from({ length: Math.min(inBox, 27) }, () => berry(20)).join('') + '</div><span class="cap">果盒 <b>' + inBox + '</b> 颗</span>';
        row.innerHTML = '';
        for (let i = 0; i < plates; i++) {
          const on = sel.indexOf(i) >= 0;
          row.append(h('button', { class: 'bx-plate' + (on ? ' on' : ''), 'data-plate': i, style: 'animation-delay:' + (i * 0.05) + 's', onclick: () => { if (on) sel = sel.filter(x => x !== i); else sel.push(i); sfx.tap(); draw(); }, html: '<div class="dish">' + Array.from({ length: per }, () => berry(20)).join('') + '</div>' + (on ? '<span class="tagbox">装盒</span>' : '') }));
        }
        if (!plates) row.innerHTML = '<div class="bx-hint">先点上面的数字，把草莓分到盘子里</div>';
      }
      draw();
      const tips = T('berries', o);
      return {
        order: o,
        check() {
          const r = Up.judgeBerries(o, plates, sel.length);
          if (!r.ok) return { ok: false, say: say({ empty: '草莓还没分呢～', uneven: '还剩几颗分不平均哦～', parts: '分母是 ' + o.d + '，要平均分成 ' + o.d + ' 盘～', none: '还没选哪几盘装盒呢～', more: '装多啦～', less: '装少啦～' }, r.why) };
          return { ok: true, learn: Up.learn('berries', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { plates = o.d; sel = Array.from({ length: o.n }, (_, i) => i); draw(); }
      };
    }
  };

  /* ───────── 曹冲称小象 ───────── */
  const ELE = '<svg viewBox="0 0 120 100" width="120" height="100"><ellipse cx="60" cy="94" rx="44" ry="5" fill="#000" opacity=".12"/><path d="M22 52 Q22 26 52 24 Q86 22 94 46 L96 74 Q96 82 88 82 L84 82 L84 92 L74 92 L74 82 L46 82 L46 92 L36 92 L36 82 Q24 80 22 70z" fill="#b8b4d8"/><path d="M90 46 Q108 52 106 74 Q105 84 98 82 Q100 70 92 62z" fill="#a7a2cc"/><ellipse cx="38" cy="44" rx="18" ry="20" fill="#cfc9ef"/><ellipse cx="38" cy="44" rx="11" ry="13" fill="#f7b6cf"/><circle cx="80" cy="44" r="4" fill="#3d3550"/><circle cx="81.5" cy="42.5" r="1.4" fill="#fff"/><ellipse cx="84" cy="56" rx="5" ry="3" fill="#ffb3c7" opacity=".8"/><path d="M62 20 Q66 10 76 14" stroke="#ff8fab" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
  const PUMP = '<svg viewBox="0 0 80 70" width="80" height="70"><ellipse cx="40" cy="66" rx="30" ry="4" fill="#000" opacity=".12"/><ellipse cx="22" cy="40" rx="18" ry="24" fill="#f5a03c"/><ellipse cx="58" cy="40" rx="18" ry="24" fill="#f5a03c"/><ellipse cx="40" cy="40" rx="20" ry="26" fill="#ffb54d"/><path d="M38 14 Q38 6 46 4" stroke="#5aa864" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="30" rx="5" ry="9" fill="#fff" opacity=".35"/></svg>';
  const MELON = '<svg viewBox="0 0 60 50" width="60" height="50"><ellipse cx="30" cy="47" rx="22" ry="3" fill="#000" opacity=".12"/><ellipse cx="30" cy="26" rx="26" ry="20" fill="#4fb26a"/><path d="M10 22 Q30 6 50 22 M8 30 Q30 14 52 30 M12 38 Q30 24 48 38" stroke="#2f7d48" stroke-width="3" fill="none"/><ellipse cx="22" cy="18" rx="6" ry="4" fill="#fff" opacity=".3"/></svg>';
  const RICE = '<svg viewBox="0 0 46 50" width="46" height="50"><ellipse cx="23" cy="48" rx="18" ry="2.5" fill="#000" opacity=".12"/><path d="M8 14 Q6 46 10 46 H36 Q40 46 38 14z" fill="#f3e6cf"/><path d="M8 14 Q23 4 38 14 Q23 20 8 14z" fill="#e6d1ad"/><path d="M14 8 Q23 0 32 8" stroke="#c98a55" stroke-width="3" fill="none"/><text x="23" y="36" font-size="11" text-anchor="middle" fill="#b07d5c" font-weight="900">米</text></svg>';
  const stone = (w, px) => '<span class="bt-stone" style="width:' + px + 'px;height:' + Math.round(px * 0.72) + 'px"><b>' + w + '</b><i>千克</i></span>';
  App.acts.boat = {
    shop: 'market', icon: '🐘', max: Up.MAX.boat, submit: '就是它 ✓',
    intro: [{ who: 'cat', t: '小象太重，秤称不了。学曹冲：让船沉到同一条线。' }, { who: 'cat', t: '往船上放石头，水面到了红线，石头就和小象一样重。' }],
    start(ctx) {
      const o = ctx.order(r => Up.gen('boat', ctx.level, r));
      if (o.kind === 'unit') {
        ctx.setWant('选合适的单位<small>称象之前，先想一想</small>', { say: '给每样东西选一个合适的单位。' });
        const sel = [], box = h('div', { class: 'un-rows' });
        const ICON = { 一颗草莓: 'berry', 一个鸡蛋: 'egg', 一袋面粉: 'flour', 一颗珠子: 'bead', 一支铅笔长: 'ruler', 一辆卡车: 'truck', 一车沙子: 'truck' };
        const icon = n => n === '一头大象' ? ELE.replace('width="120" height="100"', 'width="46" height="40"') : ICON[n] ? (Art.pic(ICON[n], 40) || Art.item(ICON[n], 40) || '') : '';
        const paint = () => box.querySelectorAll('.un-row').forEach((el, i) => {
          el.classList.remove('bad'); el.querySelector('.un-slot').textContent = sel[i] || '？'; el.querySelector('.un-slot').classList.toggle('on', !!sel[i]);
          el.querySelectorAll('.un-chip').forEach(b => b.classList.toggle('on', b.dataset.unit === i + ':' + sel[i]));
        });
        o.rows.forEach((row, i) => {
          const chips = h('div', { class: 'un-chips' });
          o.opts.forEach(u => chips.append(h('button', { class: 'un-chip', 'data-unit': i + ':' + u, onclick: () => { sel[i] = u; sfx.tap(); paint(); } }, u)));
          box.append(h('div', { class: 'un-row', 'data-row': i }, o.rows.every(x => icon(x[0])) ? h('span', { class: 'un-ic', html: icon(row[0]) }) : null, h('span', { class: 'un-n' }, row[0] + '约'), h('b', { class: 'un-v' }, String(row[1])), h('span', { class: 'un-slot' }, '？'), chips));
        });
        ctx.work.append(h('div', { class: 'un-scene', html: '<div class="un-sea"></div><div class="un-ele">' + ELE + '<svg class="un-boat" width="170" height="46" viewBox="0 0 170 46"><path d="M4 6 H166 L146 42 H24 Z" fill="#b5835a"/><path d="M4 6 H166 L162 14 H8 Z" fill="#d9a77a"/><path d="M30 24 H140" stroke="#8a5a3a" stroke-width="3" opacity=".5"/></svg></div>' }, box));
        const tips = T('boat', o);
        return {
          order: o,
          check() {
            const r = Up.judgeBoat(o, sel);
            if (!r.ok) { paint(); box.querySelectorAll('.un-row')[r.at].classList.add('bad'); return { ok: false, say: r.why === 'empty' ? '每一样都要选一个单位～' : o.rows[r.at][0] + '约 ' + o.rows[r.at][1] + ' ' + sel[r.at] + '？好像不太对～' }; }
            return { ok: true, learn: Up.learn('boat', o) };
          },
          tip: i => tips[i] || tips[1],
          solve() { o.ans.forEach((u, i) => { sel[i] = u; }); paint(); }
        };
      }
      const kp = keypad(o.mode === 'swap' ? '南瓜重' : '小象重', '千克');
      if (o.mode === 'swap') {
        ctx.setWant('1 个南瓜有多重？<small>看看两架天平</small>', { say: '1个南瓜和' + o.a + '个西瓜一样重，1个西瓜和' + o.b + '袋米一样重，1袋米' + o.c + '千克。1个南瓜有多重？' });
        const pan = (L, R) => '<div class="bt-bal"><div class="beam"><div class="pan l">' + L + '</div><div class="pan r">' + R + '</div></div><div class="post"></div><div class="base"></div></div>';
        const many = (svg, n) => Array.from({ length: n }, () => svg).join('');
        ctx.work.append(h('div', { class: 'bt-bals', html: pan(PUMP, many(MELON.replace('width="60" height="50"', 'width="44" height="37"'), o.a)) + pan(MELON, many(RICE.replace('width="46" height="50"', 'width="34" height="37"'), o.b)) + '<div class="bt-note">' + RICE + '<b>1 袋米 ' + o.c + ' 千克</b></div>' }), kp.el);
        const tips = T('boat', o);
        return {
          order: o,
          check() { const r = Up.judgeBoat(o, 0, kp.get()); if (!r.ok) return { ok: false, say: say({ ask: '在键盘上写出南瓜有多重～', vless: '南瓜没这么轻哦～', vmore: '南瓜没这么重哦～' }, r.why) }; return { ok: true, learn: Up.learn('boat', o) }; },
          tip: i => tips[i] || tips[1],
          solve() { kp.set(String(o.W)); }
        };
      }
      ctx.setWant(o.mode === 'batch' ? '小象有多重？<small>石头分 ' + o.parts.length + ' 次称好了<br>全装上船看看</small>' : '小象有多重？<small>往船上放石头<br>让水面到红线</small>', { say: o.mode === 'batch' ? '石头太多，分' + o.parts.length + '次称好了。把它们装上船，水面到红线，小象有多重？' : '往船上放石头，让水面刚好到红线。小象有多重？' });
      const DEPTH = 30;
      let load = [], ready = false;
      const sc = h('div', { class: 'bt-scene' });
      sc.innerHTML = '<div class="sky"></div><div class="shore"></div><div class="ele">' + ELE + '</div>' +
        '<div class="boat"><div class="cargo"></div><div class="hull"><i class="mark"></i></div></div><div class="water"><i></i><i></i></div><div class="wfront"></div><div class="bt-msg">小象先上船…</div>';
      const boatEl = sc.querySelector('.boat'), eleEl = sc.querySelector('.ele'), cargo = sc.querySelector('.cargo'), mark = sc.querySelector('.mark'), msg = sc.querySelector('.bt-msg');
      const pal = h('div', { class: 'bt-pal' });
      ctx.work.append(sc, h('div', { class: 'bt-row' }, pal, kp.el));
      const sum = () => load.reduce((a, b) => a + b, 0);
      const sink = w => { boatEl.style.transform = 'translateY(' + Math.min(DEPTH * 1.35, DEPTH * w / o.W).toFixed(1) + 'px)'; };
      function draw() {
        const w = sum(); sink(w);
        cargo.innerHTML = load.map((x, i) => '<button class="ld" data-unload="' + i + '">' + stone(x, x >= 100 ? 54 : x >= 50 ? 44 : 36).replace('bt-stone', 'bt-stone sm') + '</button>').join('');
        cargo.querySelectorAll('[data-unload]').forEach(b => b.onclick = () => { load.splice(+b.dataset.unload, 1); sfx.tap(); draw(); });
        const at = w === o.W;
        sc.classList.toggle('ok', at);
        msg.innerHTML = !ready ? '小象先上船…' : at ? '水面到红线啦！石头和小象一样重' : w > o.W ? '沉过红线了，拿下一些' : load.length ? '水面还没到红线' : (o.mode === 'batch' ? '点下面的石头堆，装上船' : '点下面的石头，放上船');
        if (o.mode === 'batch') pal.querySelectorAll('[data-pile]').forEach(b => b.classList.toggle('used', load.indexOf(+b.dataset.w) >= 0 && b.dataset.on === '1'));
      }
      if (o.mode === 'batch') o.parts.forEach((w, i) => pal.append(h('button', { class: 'bt-pile', 'data-pile': i, 'data-w': w, onclick: e => {
        const b = e.currentTarget; if (!ready) return;
        if (b.dataset.on === '1') { b.dataset.on = '0'; const k = load.indexOf(w); if (k >= 0) load.splice(k, 1); } else { b.dataset.on = '1'; load.push(w); }
        sfx.pop(); draw();
      }, html: stone(w, 70) + '<small>第 ' + (i + 1) + ' 次称的</small>' })));
      else o.stones.forEach(w => pal.append(h('button', { class: 'bt-add', 'data-stone': w, onclick: () => { if (!ready) return; if (load.length >= 16) { toast('船上放不下啦'); return; } load.push(w); sfx.pop(); draw(); }, html: stone(w, w >= 100 ? 64 : w >= 50 ? 54 : 46) })));
      /* 开场：小象上船，船下沉，画线；小象下船，船浮起来 */
      eleEl.classList.add('on'); sink(o.W);
      setTimeout(() => { mark.classList.add('drawn'); sfx.pop(); msg.textContent = '沿着水面画一条红线'; }, 1300);
      setTimeout(() => { eleEl.classList.remove('on'); eleEl.classList.add('off'); sink(0); }, 2600);
      setTimeout(() => { ready = true; draw(); }, 3400);
      const tips = T('boat', o);
      return {
        order: o,
        check() {
          const r = Up.judgeBoat(o, sum(), kp.get());
          if (!r.ok) return { ok: false, say: say({ empty: '船上还没有石头呢～', low: '水面还没到红线哦～', high: '沉过红线啦，拿下几块～', ask: '水面到线了！在键盘上写出小象有多重～', vless: '石头加起来比这个重哦～', vmore: '石头加起来没这么重哦～' }, r.why) };
          return { ok: true, learn: Up.learn('boat', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() {
          ready = true;
          if (o.mode === 'batch') { load = o.parts.slice(); pal.querySelectorAll('[data-pile]').forEach(b => { b.dataset.on = '1'; }); }
          else { load = []; let left = o.W; o.stones.forEach(s => { while (left >= s && Up.canMake(left - s, o.stones)) { load.push(s); left -= s; } }); }
          kp.set(String(o.W)); draw();
        }
      };
    }
  };

  /* ───────── 搭配：数字胸针、合影、比赛 ───────── */
  App.acts.pairs = {
    shop: 'workshop', icon: '📸', max: Up.MAX.pairs, submit: '都找齐了 ✓',
    intro: [{ who: 'cat', t: '每次点两个，就做出一个。' }, { who: 'cat', t: '按顺序找，不重复、不漏掉。全部找到以后，点一下“都找齐了”这个按钮。' }],
    start(ctx) {
      const o = ctx.order(r => Up.gen('pairs', ctx.level, r));
      const isD = o.kind === 'digits', names = !isD ? o.who.map(id => (V.RES[id] || {}).n || id) : null;
      ctx.setWant(isD ? '用 ' + o.ds.map(d => '<b>' + d + '</b>').join('、') + ' 做两位数胸针<small>两个数字不能一样<br>能做几个，就做几个</small>'
        : o.kind === 'photo' ? '每两个好朋友<small>合拍一张照片<br>要拍几张？都拍出来</small>' : '<b>' + o.who.length + '</b> 支队踢球<small>每两队踢一场<br>要踢几场？都排出来</small>',
      { say: isD ? '用' + o.ds.join('、') + '做两位数胸针，两个数字不能一样，能做几个就做几个。' : o.kind === 'photo' ? '每两个好朋友合拍一张照片，要拍几张？' : o.who.length + '支队踢球，每两队踢一场，要踢几场？' });
      let first = null, got = [];
      const tokens = h('div', { class: 'pr-tokens' + (isD ? ' dg' : '') }), shelf = h('div', { class: 'pr-shelf' }), hint = h('div', { class: 'pr-hint' });
      ctx.work.append(tokens, hint, shelf);
      const tok = i => isD ? '<span class="pr-card">' + o.ds[i] + '</span>' : '<span class="pr-who">' + Art.res(o.who[i], 76) + (o.kind === 'match' ? '<i class="ball">⚽</i>' : '') + '</span><small>' + names[i] + (o.kind === 'match' ? '队' : '') + '</small>';
      (isD ? o.ds : o.who).forEach((_, i) => tokens.append(h('button', { class: 'pr-tok', 'data-tok': i, onclick: () => tap(i), html: tok(i) })));
      function item(k) {
        if (isD) return '<span class="pr-pin"><b>' + k + '</b></span>';
        const [a, b] = k.split('-').map(Number);
        return o.kind === 'photo' ? '<span class="pr-photo">' + Art.res(o.who[a], 46) + Art.res(o.who[b], 46) + '</span>' : '<span class="pr-match">' + Art.res(o.who[a], 40) + '<b>VS</b>' + Art.res(o.who[b], 40) + '</span>';
      }
      function tap(i) {
        sfx.tap();
        if (first === null) { first = i; draw(); return; }
        const k = Up.pairKey(o, first, i); first = null;
        if (k.bad === 'same') { draw(); return; }
        if (k.bad === 'zero') { toast('0 不能放在十位哦'); sfx.bad(); draw(); return; }
        if (got.indexOf(k.key) >= 0) { toast(isD ? '这个胸针已经做过啦' : o.kind === 'photo' ? '他们俩已经拍过啦' : '这两队已经踢过啦'); sfx.bad(); draw(); return; }
        got.push(k.key); sfx.pop(); draw();
      }
      function draw() {
        tokens.querySelectorAll('[data-tok]').forEach(b => b.classList.toggle('on', +b.dataset.tok === first));
        hint.innerHTML = first === null ? (isD ? '先点<b>十位</b>，再点<b>个位</b>' : '点两个，' + (o.kind === 'photo' ? '拍一张合影' : '排一场比赛')) : (isD ? '十位是 <b>' + o.ds[first] + '</b>，再点个位' : '再点一个');
        shelf.innerHTML = '';
        got.forEach((k, i) => shelf.append(h('button', { class: 'pr-item', 'data-item': k, title: '点一下拿掉', onclick: () => { got.splice(i, 1); sfx.tap(); draw(); }, html: item(k) })));
        shelf.append(h('div', { class: 'pr-count' }, (isD ? '做了 ' : o.kind === 'photo' ? '拍了 ' : '排了 ') + got.length + (isD ? ' 个' : o.kind === 'photo' ? ' 张' : ' 场')));
      }
      draw();
      const tips = T('pairs', o);
      return {
        order: o,
        check() {
          const r = Up.judgePairs(o, got);
          if (!r.ok) return { ok: false, say: r.why === 'empty' ? '一个都还没做呢～' : '好像还有没找到的～按顺序再想想' };
          return { ok: true, learn: Up.learn('pairs', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { got = Up.allPairs(o); first = null; draw(); }
      };
    }
  };

  /* ───────── 折礼盒：看积木、正方体展开图 ───────── */
  const S3 = 46;
  /* 斜着看的一堆小正方体（前面正对着，右边和上面斜着） */
  function cubesSvg(cubes) {
    const s = 52, dx = 26, dy = 20, W = Math.max(...cubes.map(c => c[0])) + 1, D = Math.max(...cubes.map(c => c[1])) + 1, Hh = 2;
    const all = []; cubes.forEach(c => { for (let l = 0; l < c[2]; l++) all.push([c[0], c[1], l]); });
    all.sort((a, b) => b[1] - a[1] || a[2] - b[2] || a[0] - b[0]);
    const ox = 20, oy = 20 + Hh * s + D * dy;
    let g = '';
    all.forEach(([x, z, l]) => {
      const X = ox + x * s + z * dx, Y = oy - l * s - z * dy;
      g += '<path d="M' + X + ' ' + Y + 'h' + s + 'v' + -s + 'h' + -s + 'z" fill="#ffc2d4" stroke="#c94473" stroke-width="2"/>' +
        '<path d="M' + X + ' ' + (Y - s) + 'l' + dx + ' ' + -dy + 'h' + s + 'l' + -dx + ' ' + dy + 'z" fill="#ffe3ec" stroke="#c94473" stroke-width="2"/>' +
        '<path d="M' + (X + s) + ' ' + Y + 'l' + dx + ' ' + -dy + 'v' + -s + 'l' + -dx + ' ' + dy + 'z" fill="#f08fb0" stroke="#c94473" stroke-width="2"/>';
    });
    const w = ox * 2 + W * s + D * dx, hh = oy + 16;
    return '<svg viewBox="0 0 ' + w + ' ' + hh + '" width="' + w + '" height="' + hh + '"><ellipse cx="' + w / 2 + '" cy="' + (oy + 6) + '" rx="' + w / 2.2 + '" ry="10" fill="#000" opacity=".08"/>' + g + '</svg>';
  }
  function viewSvg(rows, flip) {
    const r = flip ? rows.slice().reverse() : rows, s = 34, w = r[0].length * s, hh = r.length * s;
    let g = '';
    r.forEach((row, y) => row.split('').forEach((c, x) => { if (c === '1') g += '<rect x="' + (x * s + 2) + '" y="' + (y * s + 2) + '" width="' + (s - 2) + '" height="' + (s - 2) + '" rx="3" fill="#ffc2d4" stroke="#c94473" stroke-width="2"/>'; }));
    return '<svg viewBox="0 0 ' + (w + 4) + ' ' + (hh + 4) + '" width="' + (w + 4) + '" height="' + (hh + 4) + '">' + g + '</svg>';
  }
  function netSvg(cells, s, on) {
    s = s || 34;
    const W = Math.max(...cells.map(c => c[0])) + 1, H = Math.max(...cells.map(c => c[1])) + 1;
    let g = ''; cells.forEach(c => { g += '<rect x="' + (c[0] * s + 2) + '" y="' + (c[1] * s + 2) + '" width="' + (s - 2) + '" height="' + (s - 2) + '" rx="4" fill="' + (on ? '#ffd6e0' : '#fff3d6') + '" stroke="#c98a55" stroke-width="2.5"/>'; });
    return '<svg viewBox="0 0 ' + (W * s + 4) + ' ' + (H * s + 4) + '" width="' + (W * s + 4) + '" height="' + (H * s + 4) + '">' + g + '</svg>';
  }
  /* 把展开图真的折起来：每个格子挂在它的“父格”的边上，转 90 度 */
  function foldDemo(cells, host, marks) {
    const f = Up.foldNet(cells), key = c => c[0] + ',' + c[1], kids = {}, depth = {};
    Object.keys(f.parent).forEach(k => { const p = f.parent[k].from; (kids[p] = kids[p] || []).push(k); });
    const root = key(cells[0]);
    const wrap = h('div', { class: 'nt-3d' }), stageEl = h('div', { class: 'nt-rot' });
    function face(k, dir, d) {
      const el = h('div', { class: 'nt-face' + (k === root && !marks ? ' root' : '') + (marks && marks[k] ? ' ' + marks[k] : ''), 'data-dir': dir || '', html: marks && marks[k] === 'mk-star' ? '<b>★</b>' : '' });
      depth[k] = d;
      el.style.transitionDelay = (0.25 + d * 0.45) + 's';
      (kids[k] || []).forEach(c => el.append(face(c, f.parent[c].dir, d + 1)));
      return el;
    }
    stageEl.append(face(root, '', 0)); wrap.append(stageEl); host.innerHTML = ''; host.append(wrap);
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('fold')));
    return f.ok;
  }
  App.acts.nets = {
    shop: 'workshop', icon: '🎁', max: Up.MAX.nets, submit: '就是它 ✓',
    intro: [{ who: 'cat', t: '做礼盒之前，先想一想：从不同的方向看，样子不一样。' }, { who: 'cat', t: '一张纸要折成正方体礼盒，6 个面一个都不能叠。' }],
    start(ctx) {
      const o = ctx.order(r => Up.gen('nets', ctx.level, r));
      let pick = null;
      const demo = h('div', { class: 'nt-demo' });
      if (o.kind === 'view') {
        ctx.setWant('这张照片<small>是站在哪儿的小伙伴拍的？</small>', { say: '桃桃拍了一张积木的照片。是站在哪儿的小伙伴拍的？' });
        const who = { front: 'pig', top: 'owl', side: 'fox' }, where = { front: '前面', top: '上面', side: '左面' };
        const box = h('div', { class: 'nt-view' }, h('div', { class: 'nt-blocks', html: cubesSvg(o.cubes) }), h('div', { class: 'nt-photo', html: '<span>📷 照片</span>' + viewSvg(o.v[o.ask], o.ask !== 'top') }));
        const opts = h('div', { class: 'nt-opts' });
        ['front', 'top', 'side'].forEach(a => opts.append(h('button', { class: 'nt-who', 'data-view': a, onclick: () => { pick = a; sfx.tap(); opts.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === a)); }, html: '<span class="av">' + Art.res(who[a], 58) + '</span><b>站在' + where[a] + '</b>' })));
        ctx.work.append(box, opts);
        const tips = T('nets', o);
        return {
          order: o,
          check() { const r = Up.judgeNets(o, pick); if (!r.ok) return { ok: false, say: r.why === 'empty' ? '点一个小伙伴～' : '站在' + where[pick] + '看，不是这个样子哦～' }; return { ok: true, learn: Up.learn('nets', o) }; },
          tip: i => tips[i] || tips[1],
          solve() { pick = o.ask; opts.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === o.ask)); }
        };
      }
      if (o.kind === 'pick') {
        ctx.setWant('哪一张纸<small>能折成正方体礼盒？</small>', { say: '这三张纸，哪一张能折成正方体礼盒？' });
        const opts = h('div', { class: 'nt-nets' });
        o.opts.forEach((cs, i) => opts.append(h('button', { class: 'nt-net', 'data-net': i, onclick: () => { pick = i; sfx.tap(); opts.querySelectorAll('[data-net]').forEach(b => b.classList.toggle('on', +b.dataset.net === i)); }, html: netSvg(cs, 34) })));
        ctx.work.append(opts, demo);
        const tips = T('nets', o);
        return {
          order: o,
          check() {
            const r = Up.judgeNets(o, pick);
            if (pick != null) foldDemo(o.opts[pick], demo);
            if (!r.ok) return { ok: false, say: r.why === 'empty' ? '点一张纸～' : '折起来有两面叠在一起，盖不严～' };
            return { ok: true, learn: Up.learn('nets', o) };
          },
          tip: i => tips[i] || tips[1],
          solve() { pick = o.ans; opts.querySelectorAll('[data-net]').forEach(b => b.classList.toggle('on', +b.dataset.net === o.ans)); }
        };
      }
      if (o.kind === 'opp') {
        ctx.setWant('折成礼盒后<small>和 ★ 相对的是哪一面？</small>', { say: '这张纸折成正方体礼盒以后，和星星那一面相对的是哪一面？' });
        const grid = h('div', { class: 'nt-grid big', style: 'grid-template-columns:repeat(' + o.W + ',64px)' });
        const paint = () => grid.querySelectorAll('[data-face]').forEach(b => b.classList.toggle('on', +b.dataset.face === pick));
        for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) {
          const i = o.cells.findIndex(c => c[0] === x && c[1] === y);
          grid.append(i < 0 ? h('div', { class: 'nt-cell gap' }) : h('button', { class: 'nt-cell fix' + (i === o.star ? ' star' : ''), 'data-face': i, html: i === o.star ? '★' : '', onclick: () => { pick = i; sfx.tap(); paint(); } }));
        }
        ctx.work.append(h('div', { class: 'nt-fillrow opp' }, grid, demo));
        const tips = T('nets', o);
        return {
          order: o,
          check() {
            const r = Up.judgeNets(o, pick);
            if (pick != null) { const mk = {}; mk[o.cells[o.star].join(',')] = 'mk-star'; if (pick !== o.star) mk[o.cells[pick].join(',')] = 'mk-pick'; foldDemo(o.cells, demo, mk); }
            if (!r.ok) return { ok: false, say: say({ empty: '点一个面～', star: '这就是 ★ 那一面呀～', opp: '折起来，这一面和 ★ 是挨着的哦～' }, r.why) };
            return { ok: true, learn: Up.learn('nets', o) };
          },
          tip: i => tips[i] || tips[1],
          solve() { pick = o.ans; paint(); }
        };
      }
      ctx.setWant('还差 1 个面<small>补在哪儿，能折成礼盒？</small>', { say: '这张纸还差一个面。补在哪儿，能折成正方体礼盒？' });
      const grid = h('div', { class: 'nt-grid', style: 'grid-template-columns:repeat(' + o.W + ',' + S3 + 'px)' });
      for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) {
        const fixed = o.cells.some(c => c[0] === x && c[1] === y);
        grid.append(h('button', { class: 'nt-cell' + (fixed ? ' fix' : ''), 'data-cell': x + ',' + y, onclick: () => { if (fixed) return; pick = [x, y]; sfx.tap(); grid.querySelectorAll('.nt-cell').forEach(b => b.classList.toggle('on', b.dataset.cell === x + ',' + y)); } }));
      }
      ctx.work.append(h('div', { class: 'nt-fillrow' }, grid, demo));
      const tips = T('nets', o);
      return {
        order: o,
        check() {
          const r = Up.judgeNets(o, pick);
          if (pick && r.why !== 'apart' && r.why !== 'taken') foldDemo(o.cells.concat([pick]), demo);
          if (!r.ok) return { ok: false, say: say({ empty: '点一个空格子，补上一面～', apart: '这一格没和别的面连在一起～', nofold: '折起来有两面叠在一起，还有一面空着～' }, r.why) };
          return { ok: true, learn: Up.learn('nets', o) };
        },
        tip: i => tips[i] || tips[1],
        solve() { pick = Up.fillAnswers(o)[0]; grid.querySelectorAll('.nt-cell').forEach(b => b.classList.toggle('on', b.dataset.cell === pick.join(','))); }
      };
    }
  };

  /* ───────── 挂彩灯：线段、射线、直线 ───────── */
  const BW = 680, BH = 400;
  function ext(a, b, both) {          // 从 a 经过 b 一直延长到画板边上
    const [x1, y1] = a, [x2, y2] = b, dx = x2 - x1, dy = y2 - y1;
    const tmax = Math.min(...[dx > 0 ? (BW - 10 - x1) / dx : dx < 0 ? (10 - x1) / dx : Infinity, dy > 0 ? (BH - 10 - y1) / dy : dy < 0 ? (10 - y1) / dy : Infinity]);
    const tmin = both ? Math.max(...[dx > 0 ? (10 - x1) / dx : dx < 0 ? (BW - 10 - x1) / dx : -Infinity, dy > 0 ? (10 - y1) / dy : dy < 0 ? (BH - 10 - y1) / dy : -Infinity]) : 0;
    return [[x1 + dx * tmin, y1 + dy * tmin], [x1 + dx * tmax, y1 + dy * tmax]];
  }
  const arrow = (from, to, col) => { const a = Math.atan2(to[1] - from[1], to[0] - from[0]), L = 16; return '<path d="M' + to[0] + ' ' + to[1] + ' L' + (to[0] - L * Math.cos(a - 0.45)) + ' ' + (to[1] - L * Math.sin(a - 0.45)) + ' M' + to[0] + ' ' + to[1] + ' L' + (to[0] - L * Math.cos(a + 0.45)) + ' ' + (to[1] - L * Math.sin(a + 0.45)) + '" stroke="' + col + '" stroke-width="5" stroke-linecap="round" fill="none"/>'; };
  function figure(t, a, b, col) {
    col = col || '#e85d8a';
    if (t === 'seg') return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + col + '" stroke-width="6" stroke-linecap="round"/>';
    const [p, q] = ext(a, b, t === 'line');
    return '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + col + '" stroke-width="6" stroke-linecap="round"/>' + arrow(a, q, col) + (t === 'line' ? arrow(b, p, col) : '');
  }
  App.acts.lines = {
    shop: 'market', icon: '💡', max: Up.MAX.lines, submit: '好了 ✓',
    intro: [{ who: 'cat', t: '线段有两个端点，射线一个，直线一个也没有。' }, { who: 'cat', t: '射线和直线都可以无限延长，画的时候用箭头表示。' }],
    start(ctx) {
      const o = ctx.order(r => Up.gen('lines', ctx.level, r));
      const K = Up.KIND, board = h('div', { class: 'ln-board' });
      let pick = null;
      if (o.kind === 'cntang') {
        ctx.setWant('一共有几个角？<small>从一点画出 <b>' + o.n + '</b> 条射线</small>', { say: '从一个点画出' + o.n + '条射线，一共有几个角？' });
        const kp = keypad('一共', '个角'), deg = o.n === 3 ? [6, 48, 96] : [4, 36, 70, 112], L = 'ABCD', vx = 130, vy = 320;
        let s = '<svg class="ln-fan" width="420" height="350" viewBox="0 0 420 350"><defs><marker id="lnAr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#e85d8a"/></marker></defs>';
        deg.forEach((d, i) => { const a = d * Math.PI / 180, x = vx + 245 * Math.cos(a), y = vy - 245 * Math.sin(a);
          s += '<path d="M' + vx + ' ' + vy + ' L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" stroke="#e85d8a" stroke-width="5" stroke-linecap="round" marker-end="url(#lnAr)"/>' +
            '<text x="' + (vx + 275 * Math.cos(a)).toFixed(1) + '" y="' + (vy - 275 * Math.sin(a) + 8).toFixed(1) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#8a5a6a">' + L[i] + '</text>'; });
        /* 答对后在图上画出每个角的弧（静态） */
        const arcs = () => { let g = ''; const col = ['#ffb400', '#5f8bff', '#7bc86a', '#b983ff', '#ff9f43', '#48c6db'];
          let c = 0; for (let i = 0; i < deg.length; i++) for (let j = i + 1; j < deg.length; j++) { const R2 = 40 + c * 16, a1 = deg[i] * Math.PI / 180, a2 = deg[j] * Math.PI / 180;
            g += '<path d="M' + (vx + R2 * Math.cos(a1)).toFixed(1) + ' ' + (vy - R2 * Math.sin(a1)).toFixed(1) + ' A' + R2 + ' ' + R2 + ' 0 0 0 ' + (vx + R2 * Math.cos(a2)).toFixed(1) + ' ' + (vy - R2 * Math.sin(a2)).toFixed(1) + '" fill="none" stroke="' + col[c % 6] + '" stroke-width="4" stroke-linecap="round"/>'; c++; }
          return g; };
        s += '<g class="arcs"></g><circle cx="' + vx + '" cy="' + vy + '" r="8" fill="#fff" stroke="#e85d8a" stroke-width="4"/><text x="' + (vx - 30) + '" y="' + (vy + 8) + '" font-size="22" font-weight="900" fill="#8a5a6a">O</text></svg>';
        const fan = h('div', { class: 'ln-fanbox', html: s });
        ctx.work.append(h('div', { class: 'ln-cnt' }, fan, kp.el));
        const tips = T('lines', o);
        return {
          order: o,
          check() { const r = Up.judgeLines(o, kp.get()); if (!r.ok) return { ok: false, say: say({ empty: '在键盘上写出几个角～', few: '还有大一点的角没数到哦～', many: '数多了，有的角数了两次～' }, r.why) }; fan.querySelector('.arcs').innerHTML = arcs(); return { ok: true, learn: Up.learn('lines', o) }; },
          tip: i => tips[i] || tips[1],
          solve() { kp.set(String(o.total)); }
        };
      }
      if (o.kind === 'name') {
        ctx.setWant('哪一条是<b>' + K[o.ask] + '</b>？<small>点它，挂上彩灯</small>', { say: '舞台上有三条线，哪一条是' + K[o.ask] + '？' });
        const ys = [90, 210, 330];
        const draw = () => {
          let s = '<svg viewBox="0 0 ' + BW + ' ' + BH + '" width="' + BW + '" height="' + BH + '">';
          o.order.forEach((t, i) => {
            const y = ys[i], on = pick === t, a = [t === 'line' ? 160 : 90, y], b = [t === 'line' ? 420 : 470, y];
            s += '<g class="ln-row" data-kind="' + t + '"><rect x="6" y="' + (y - 48) + '" width="' + (BW - 12) + '" height="96" rx="20" fill="' + (on ? '#ffe3ec' : '#fff') + '" stroke="' + (on ? '#e85d8a' : '#f2d6e0') + '" stroke-width="3"/>';
            s += figure(t === 'seg' ? 'seg' : t, a, b, '#7a5cc9').replace(/stroke-width="6"/g, 'stroke-width="5"');
            if (t !== 'line') s += '<circle cx="' + a[0] + '" cy="' + y + '" r="8" fill="#7a5cc9"/>';
            if (t === 'seg') s += '<circle cx="' + b[0] + '" cy="' + y + '" r="8" fill="#7a5cc9"/>';
            if (t === 'ray') s += '<text x="' + (a[0] - 30) + '" y="' + (y + 12) + '" font-size="34">🔦</text>';
            s += '</g>';
          });
          board.innerHTML = s + '</svg>';
          board.querySelectorAll('[data-kind]').forEach(g => g.addEventListener('click', () => { pick = g.dataset.kind; sfx.tap(); draw(); }));
        };
        draw(); ctx.work.append(board);
        const tips = T('lines', o);
        return {
          order: o,
          check() { const r = Up.judgeLines(o, pick); if (!r.ok) return { ok: false, say: r.why === 'empty' ? '点一条线～' : '这条是' + K[pick] + '哦～' }; return { ok: true, learn: Up.learn('lines', o) }; },
          tip: i => tips[i] || tips[1],
          solve() { pick = o.ask; draw(); }
        };
      }
      if (o.kind === 'draw') {
        const name = K[o.t] + ' ' + o.p + o.q;
        ctx.setWant('画一条<b>' + name + '</b><small>先选工具，再点两个点</small>', { say: '画一条' + K[o.t] + o.p + o.q + '。先选工具，再点两个点。' });
        let tool = null, a = null, b = null;
        const tb = h('div', { class: 'ln-tools' });
        ['seg', 'ray', 'line'].forEach(t => tb.append(h('button', { class: 'chip', 'data-tool': t, onclick: () => { tool = t; sfx.tap(); draw(); }, html: '<svg width="56" height="20">' + (t === 'seg' ? '<line x1="8" y1="10" x2="48" y2="10" stroke="#7a5cc9" stroke-width="4"/><circle cx="8" cy="10" r="4" fill="#7a5cc9"/><circle cx="48" cy="10" r="4" fill="#7a5cc9"/>' : t === 'ray' ? '<line x1="8" y1="10" x2="50" y2="10" stroke="#7a5cc9" stroke-width="4"/><circle cx="8" cy="10" r="4" fill="#7a5cc9"/><path d="M42 4 L50 10 L42 16" stroke="#7a5cc9" stroke-width="4" fill="none"/>' : '<line x1="6" y1="10" x2="50" y2="10" stroke="#7a5cc9" stroke-width="4"/><path d="M14 4 L6 10 L14 16 M42 4 L50 10 L42 16" stroke="#7a5cc9" stroke-width="4" fill="none"/>') + '</svg>' + K[t] })));
        tb.append(h('button', { class: 'chip', onclick: () => { a = b = null; sfx.tap(); draw(); } }, '🗑️'));
        const draw = () => {
          tb.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x.dataset.tool === tool));
          let s = '<svg viewBox="0 0 ' + BW + ' ' + BH + '" width="' + BW + '" height="' + BH + '">';
          if (a && b && tool) s += figure(tool, Up.PTS[a], Up.PTS[b]);
          Object.keys(Up.PTS).forEach(k => { const [x, y] = Up.PTS[k], on = k === a || k === b; s += '<g class="ln-pt" data-pt="' + k + '"><circle cx="' + x + '" cy="' + y + '" r="26" fill="transparent"/><circle cx="' + x + '" cy="' + y + '" r="' + (on ? 11 : 8) + '" fill="' + (on ? '#e85d8a' : '#5a4350') + '"/><text x="' + (x + 14) + '" y="' + (y - 12) + '" font-size="26" font-weight="900" fill="#5a4350">' + k + '</text></g>'; });
          board.innerHTML = s + '</svg>';
          board.querySelectorAll('[data-pt]').forEach(g => g.addEventListener('click', () => {
            if (!tool) { toast('先选一个工具'); return; }
            const k = g.dataset.pt; sfx.pop();
            if (!a || b) { a = k; b = null; } else if (k !== a) b = k;
            draw();
          }));
        };
        draw(); ctx.work.append(tb, board);
        const tips = T('lines', o);
        return {
          order: o,
          check() {
            const r = Up.judgeLines(o, a, b, tool);
            if (!r.ok) return { ok: false, say: say({ empty: '点两个点画出来～', tool: '要画的是' + K[o.t] + '，换个工具～', pts: '要经过 ' + o.p + ' 和 ' + o.q + ' 两个点～', dir: '射线 ' + o.p + o.q + ' 从 ' + o.p + ' 出发哦～' }, r.why) };
            return { ok: true, learn: Up.learn('lines', o) };
          },
          tip: i => tips[i] || tips[1],
          solve() { tool = o.t; a = o.p; b = o.q; draw(); }
        };
      }
      if (o.kind === 'count') {
        ctx.setWant('<b>' + o.n + '</b> 盏灯<small>每两盏之间拉一条彩带<br>要几条？都拉上</small>', { say: o.n + '盏灯排成一排，每两盏之间拉一条彩带。要几条？都拉上。' });
        const L = 'ABCD'.slice(0, o.n).split(''), xs = L.map((_, i) => 90 + i * (500 / (o.n - 1)));
        let first = null, got = [];
        const cnt = h('div', { class: 'ln-cnt' });
        const draw = () => {
          let s = '<svg viewBox="0 0 ' + BW + ' ' + BH + '" width="' + BW + '" height="' + BH + '"><line x1="40" y1="300" x2="' + (BW - 40) + '" y2="300" stroke="#d9c6d2" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>';
          const cols = ['#ff8fab', '#ffb34d', '#5ccf9a', '#6fb8ff', '#b983ff', '#ff6b81'];
          got.forEach((k, i) => { const [p, q] = k.split('-').map(Number), x1 = xs[p], x2 = xs[q], hgt = 40 + (q - p) * 60; s += '<path d="M' + x1 + ' 300 Q' + (x1 + x2) / 2 + ' ' + (300 - hgt * 2) + ' ' + x2 + ' 300" stroke="' + cols[i % 6] + '" stroke-width="7" fill="none" stroke-linecap="round" class="ln-rib" data-rib="' + i + '"/>'; });
          L.forEach((k, i) => { const on = first === i; s += '<g class="ln-pt" data-lamp="' + i + '"><circle cx="' + xs[i] + '" cy="300" r="34" fill="transparent"/><circle cx="' + xs[i] + '" cy="300" r="' + (on ? 22 : 18) + '" fill="' + (on ? '#ffe066' : '#fff3b0') + '" stroke="#e0a82e" stroke-width="4"/><text x="' + xs[i] + '" y="358" font-size="28" font-weight="900" text-anchor="middle" fill="#5a4350">' + k + '</text></g>'; });
          board.innerHTML = s + '</svg>';
          cnt.innerHTML = '拉了 <b>' + got.length + '</b> 条' + (first !== null ? '　从 ' + L[first] + ' 拉到哪一盏？' : '　点两盏灯');
          board.querySelectorAll('[data-lamp]').forEach(g => g.addEventListener('click', () => {
            const i = +g.dataset.lamp; sfx.tap();
            if (first === null) { first = i; draw(); return; }
            if (first !== i) { const k = [first, i].sort().join('-'); if (got.indexOf(k) >= 0) { toast('这两盏之间已经有彩带啦'); sfx.bad(); } else { got.push(k); sfx.pop(); } }
            first = null; draw();
          }));
          board.querySelectorAll('[data-rib]').forEach(p => p.addEventListener('click', () => { got.splice(+p.dataset.rib, 1); sfx.tap(); draw(); }));
        };
        draw(); ctx.work.append(cnt, board);
        const tips = T('lines', o);
        return {
          order: o,
          check() { const r = Up.judgeLines(o, got); if (!r.ok) return { ok: false, say: r.why === 'empty' ? '还没拉彩带呢～' : '还有两盏灯之间没拉彩带～' }; return { ok: true, learn: Up.learn('lines', o) }; },
          tip: i => tips[i] || tips[1],
          solve() { got = []; for (let a = 0; a < o.n; a++) for (let b = a + 1; b < o.n; b++) got.push(a + '-' + b); first = null; draw(); }
        };
      }
      if (o.kind === 'angle') {
        const AN = Up.ANG, G = 74;
        ctx.setWant('画一个<b>' + AN[o.want] + '</b><small>点三个点</small>', { say: '彩灯的支架要做成' + AN[o.want] + '。在点子图上画一个' + AN[o.want] + '。' });
        let ang = [];
        const draw = () => {
          let s = '<svg viewBox="-30 -30 ' + (6 * G + 60) + ' ' + (4 * G + 60) + '" width="' + (6 * G + 60) + '" height="' + (4 * G + 60) + '">';
          if (ang.length >= 2) s += '<path d="M' + ang[0][0] * G + ' ' + ang[0][1] * G + ' L' + ang[1][0] * G + ' ' + ang[1][1] * G + '" stroke="#b983ff" stroke-width="7" stroke-linecap="round"/>';
          if (ang.length >= 3) s += '<path d="M' + ang[0][0] * G + ' ' + ang[0][1] * G + ' L' + ang[2][0] * G + ' ' + ang[2][1] * G + '" stroke="#b983ff" stroke-width="7" stroke-linecap="round"/>';
          for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) {
            const v = ang[0] && ang[0][0] === x && ang[0][1] === y, used = ang.some(p => p[0] === x && p[1] === y);
            s += '<circle cx="' + x * G + '" cy="' + y * G + '" r="' + (v ? 14 : used ? 11 : 8) + '" fill="' + (v ? '#e85d8a' : used ? '#b983ff' : '#d9cdee') + '"/><circle data-dot="' + x + ',' + y + '" cx="' + x * G + '" cy="' + y * G + '" r="30" fill="transparent" class="ln-pt"/>';
          }
          board.innerHTML = s + '</svg><div class="ln-cnt">' + (ang.length === 0 ? '先点角的<b>顶点</b>' : ang.length === 1 ? '再点一个点，画第一条边' : ang.length === 2 ? '再点一个点，画第二条边' : '画好了！不满意就再点一下重画') + '</div>';
          board.querySelectorAll('[data-dot]').forEach(c => c.addEventListener('click', () => { if (ang.length >= 3) ang = []; ang.push(c.dataset.dot.split(',').map(Number)); sfx.pop(); draw(); }));
        };
        draw(); ctx.work.append(board);
        const tips = T('lines', o), say = { empty: '点三个点，画一个角～', flat: '这是一条直线，不是角～', right: '这是直角哦～', acute: '这是锐角，尖尖的～', obtuse: '这是钝角，张得很开～' };
        return {
          order: o,
          check() { const r = Up.judgeLines(o, ang.length === 3 ? { v: ang[0], a: ang[1], b: ang[2] } : null); if (!r.ok) return { ok: false, say: say[r.why] || '再试试～' }; return { ok: true, learn: Up.learn('lines', o) }; },
          tip: i => tips[i] || tips[1],
          solve() { const a = Up.angleAnswer(o.want); ang = [a.v, a.a, a.b]; draw(); }
        };
      }
      /* 两点间线段最短：从小店到小屋，三条路选最近的 */
      ctx.setWant('送面包走哪条路<small>最近？</small>', { say: '要把面包送到小屋，走哪条路最近？' });
      const A = [80, 330], B = [600, 90], paths = [];
      const straight = 'M' + A + ' L' + B, bend1 = 'M' + A + ' Q 120 60 ' + B, bend2 = 'M' + A + ' L 330 360 L 470 230 L ' + B;
      const others = [bend1, bend2];
      for (let i = 0; i < 3; i++) paths.push(i === o.ans ? straight : others.shift());
      const cols = ['#ff8fab', '#5ccf9a', '#6fb8ff'];
      const draw = () => {
        let s = '<svg viewBox="0 0 ' + BW + ' ' + BH + '" width="' + BW + '" height="' + BH + '">';
        paths.forEach((d, i) => { s += '<path d="' + d + '" stroke="' + cols[i] + '" stroke-width="' + (pick === i ? 14 : 9) + '" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="' + (pick == null || pick === i ? 1 : 0.45) + '"/><path class="ln-path" data-path="' + i + '" d="' + d + '" stroke="transparent" stroke-width="34" fill="none"/>'; });
        s += '<text x="' + (A[0] - 34) + '" y="' + (A[1] + 20) + '" font-size="54">🏪</text><text x="' + (B[0] - 10) + '" y="' + (B[1] + 18) + '" font-size="54">🏡</text>';
        board.innerHTML = s + '</svg>';
        board.querySelectorAll('[data-path]').forEach(p => p.addEventListener('click', () => { pick = +p.dataset.path; sfx.tap(); draw(); }));
      };
      draw(); ctx.work.append(board);
      const tips = T('lines', o);
      return {
        order: o,
        check() { const r = Up.judgeLines(o, pick); if (!r.ok) return { ok: false, say: r.why === 'empty' ? '点一条路～' : '这条路弯弯绕绕，远了～' }; return { ok: true, learn: Up.learn('lines', o) }; },
        tip: i => tips[i] || tips[1],
        solve() { pick = o.ans; draw(); }
      };
    }
  };
})();
