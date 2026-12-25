/* 切蛋糕：分数的初步认识（几分之一、几分之几、比大小、同分母加减） */
(function () {
  'use strict';
  const { h, sfx, frac, CAST } = App;

  function sector(cx, cy, r, i, k) {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / k, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / k;
    const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const s = p(a0), e = p(a1);
    return { d: 'M' + cx + ' ' + cy + ' L' + s[0] + ' ' + s[1] + ' A' + r + ' ' + r + ' 0 0 1 ' + e[0] + ' ' + e[1] + ' Z', mid: (a0 + a1) / 2 };
  }
  /* 彩虹谷：可可色外轮廓、手画草莓（星糖小镇没有 Ink，保持原样） */
  const INK = !!window.VInk, LN = '#6b4650';
  const berry = (x, y, px) => INK && window.Art ? Art.item('berry', px).replace('<svg ', '<svg x="' + (x - px / 2).toFixed(1) + '" y="' + (y - px * 0.62).toFixed(1) + '" style="pointer-events:none" ') : '<text x="' + x + '" y="' + y + '" font-size="' + Math.round(px * 0.82) + '" text-anchor="middle" style="pointer-events:none">🍓</text>';
  const PLATE = '<circle cx="165" cy="165" r="160" fill="url(#plateG)" stroke="#ecdccc" stroke-width="3"/><circle cx="165" cy="165" r="140" fill="none" stroke="#f3e6d8" stroke-width="2"/>';
  function slice(i, k, ghost) {
    const cx = 165, cy = 165, big = sector(cx, cy, 132, i, k), top = sector(cx, cy, 112, i, k);
    const mx = cx + 74 * Math.cos(big.mid), my = cy + 74 * Math.sin(big.mid), dx = cx + 122 * Math.cos(big.mid), dy = cy + 122 * Math.sin(big.mid);
    return '<g class="slice" data-i="' + i + '" opacity="' + (ghost ? .14 : 1) + '">' + (INK ? '<path class="ni" d="' + sector(cx, cy, 137.5, i, k).d + '" fill="' + LN + '"/>' : '') +
      '<path d="' + big.d + '" fill="url(#cakeSide)" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="' + top.d + '" fill="url(#cakeTop)" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle class="ni" cx="' + dx + '" cy="' + dy + '" r="9" fill="#fff"/>' +
      berry(mx, my + 12, k > 6 ? 30 : 38) + '</g>';
  }
  const WHOLE = (INK ? '<circle class="ni" cx="165" cy="165" r="137.5" fill="' + LN + '"/>' : '') + '<circle cx="165" cy="165" r="132" fill="url(#cakeSide)" stroke="#fff" stroke-width="5"/><circle cx="165" cy="165" r="112" fill="url(#cakeTop)" stroke="#fff" stroke-width="5"/>' +
    [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return berry(165 + 70 * Math.cos(a), 177 + 70 * Math.sin(a), 36); }).join('') +
    berry(165, 180, 48);
  const SHEEN = '<ellipse cx="112" cy="104" rx="62" ry="30" fill="#fff" opacity=".28" transform="rotate(-32 112 104)" style="pointer-events:none"/>';
  const SHADOW = '<ellipse cx="155" cy="315" rx="150" ry="20" fill="#a0627a" opacity=".28" filter="url(#soft)"/>';

  App.acts.cake = {
    shop: 'bakery', icon: '🍰', max: Logic.CAKE_LEVELS, submit: '上菜 🍽',
    intro: [{ who: 'cat', t: '先点上面的数字，把蛋糕平均切开。' }, { who: 'cat', t: '再点蛋糕，一块一块放进盘子。' }],
    start(ctx) {
      const o = ctx.order(r => Logic.cakeOrder(ctx.level, r));
      const plates = o.type === 'share' ? 2 : 1;
      const friend = window.Art ? (ctx.custId === 'bear' ? 'fox' : 'bear') : ctx.custId === 'panda' ? 'bear' : 'panda';     // 彩虹谷里朋友也用手画的居民
      let cuts = 0, where = [], active = 1;

      if (o.type === 'exact') ctx.setWant(App.pic('cake', 34, '🍰') + ' ' + frac(o.n, o.d), { big: true, say: '我想要这个蛋糕的' + o.d + '分之' + o.n });
      else if (o.type === 'bigger') ctx.setWant(App.pic('cake', 34, '🍰') + ' 只要 1 块<small>要比 ' + frac(1, o.d) + ' 大</small>', { say: '我只要一块，要比' + o.d + '分之一大' });
      else if (o.type === 'share') ctx.setWant(App.pic('cake', 34, '🍰') + ' 我要 ' + frac(o.parts[0], o.d) + '<small>' + (window.Art ? CAST[friend].n + ' 要 ' : CAST[friend].e + ' 朋友要 ') + frac(o.parts[1], o.d) + '</small>',
        { say: '我要' + o.d + '分之' + o.parts[0] + '，我的朋友要' + o.d + '分之' + o.parts[1] });
      else ctx.setWant(App.pic('cake', 34, '🍰') + ' 留下 ' + frac(o.n, o.d) + '<small>其余的都给我</small>', { say: '给奶奶留下' + o.d + '分之' + o.n + '，其余的都给我' });

      const chips = h('div', { class: 'chips' }, h('span', { class: 'ico', html: App.pic('knife', 34, '🔪') }));
      Logic.CUTS.forEach(n => chips.append(h('button', { class: 'chip', 'data-cut': n, onclick: () => setCuts(n) }, String(n))));
      const cake = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      cake.setAttribute('viewBox', '0 0 330 346'); cake.setAttribute('width', 330); cake.setAttribute('height', 346); cake.id = 'cake';
      const dishBox = h('div', { style: 'display:flex;flex-direction:column;gap:8px' });
      const dishes = [];
      for (let p = 1; p <= plates; p++) {
        const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), size = plates === 2 ? 168 : 230;
        sv.setAttribute('viewBox', '0 0 330 346'); sv.setAttribute('width', size); sv.setAttribute('height', size * 346 / 330);
        const who = CAST[p === 1 ? ctx.custId : friend], own = h('div', { class: 'own', style: plates === 2 ? 'font-size:36px' : '', html: window.Art && who.art ? Art.res(p === 1 ? ctx.custId : friend, plates === 2 ? 44 : 54) : who.e });
        const box = h('div', { class: 'dish', 'data-plate': p }, sv, own);
        sv.addEventListener('click', e => {
          const g = e.target.closest('[data-i]');
          if (g) { where[+g.dataset.i] = 0; sfx.tap(); } else { active = p; }
          draw();
        });
        dishes.push(sv); dishBox.append(box);
      }
      cake.addEventListener('click', e => {
        const g = e.target.closest('[data-i]');
        if (!cuts) { chips.querySelectorAll('.chip').forEach(c => { c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }); return; }
        if (!g) return;
        const i = +g.dataset.i;
        if (where[i] === 0) { where[i] = active; sfx.pop(); draw(); }
      });
      ctx.work.append(chips, h('div', { class: 'cakerow' }, cake, h('div', { class: 'arrow' }, '➜'), dishBox));

      function setCuts(n) { cuts = n; where = new Array(n).fill(0); draw(); }
      function draw() {
        chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', +c.dataset.cut === cuts));
        let s = SHADOW + PLATE;
        if (!cuts) s += WHOLE; else for (let i = 0; i < cuts; i++) s += slice(i, cuts, where[i] !== 0);
        cake.innerHTML = INK ? VInk(s) + SHEEN : s + SHEEN;
        dishes.forEach((sv, k) => {
          let t = SHADOW + PLATE + (plates === 2 && active === k + 1 ? '<circle cx="165" cy="165" r="156" fill="none" stroke="#ff8fab" stroke-width="8" stroke-dasharray="14 12"/>' : '');
          for (let i = 0; i < cuts; i++) if (where[i] === k + 1) t += slice(i, cuts, false);
          sv.innerHTML = INK ? VInk(t) : t;
        });
      }
      draw();

      const count = p => where.filter(w => w === p).length;
      const SAY = {
        empty: '盘子还是空的呀～', more: '太多啦，吃不完～', less: '不够呀，还想要～', onepiece: '我只要 1 块哦～',
        same: '这块和 ' + frac(1, o.d) + ' 一样大～', form: '分母是 ' + o.d + '，要平均切成 ' + o.d + ' 份哦～', smaller: '这块比 ' + frac(1, o.d) + ' 还小呢～'
      };
      return {
        order: o,
        check() {
          if (!cuts) return { ok: false, say: '蛋糕还没切呢～' };
          if (o.type === 'share') {
            const a = Logic.judgeCake(o, cuts, count(1), 0), b = Logic.judgeCake(o, cuts, count(2), 1);
            if (!a.ok) return { ok: false, say: '我这盘：' + SAY[a.why] };
            if (!b.ok) return { ok: false, say: (window.Art ? CAST[friend].n : CAST[friend].e) + ' 那盘：' + SAY[b.why] };
            return { ok: true, learn: frac(o.parts[0], o.d) + ' + ' + frac(o.parts[1], o.d) + ' = ' + frac(o.parts[0] + o.parts[1], o.d) + '<br>分母不变，分子相加。' };
          }
          const taken = count(1), r = Logic.judgeCake(o, cuts, taken, 0);
          if (!r.ok) {
            if (o.type === 'rest' && r.why !== 'empty') return { ok: false, say: r.why === 'more' ? '给我太多啦，留下的不够了～' : '留下的太多啦～' };
            return { ok: false, say: SAY[r.why] };
          }
          if (o.type === 'bigger') return { ok: true, learn: frac(1, cuts) + ' 比 ' + frac(1, o.d) + ' 大。<br>切的份数越少，每块越大。' };
          if (o.type === 'rest') return { ok: true, learn: '1 − ' + frac(o.n, o.d) + ' = ' + frac(o.d - o.n, o.d) + '<br>整个蛋糕是 1。' };
          if (!r.sameForm) return { ok: true, learn: '新发现：' + frac(taken, cuts) + ' 和 ' + frac(o.n, o.d) + ' 一样多！' };
          return { ok: true, learn: '平均分成 ' + o.d + ' 份，拿 ' + o.n + ' 份，就是 ' + frac(o.n, o.d) + '。' };
        },
        tip(i) {
          if (o.type === 'exact') return i === 0 ? '下面的数是几，就把蛋糕<b>平均切成几份</b>。' : frac(o.n, o.d) + '：切成 <b>' + o.d + '</b> 份，拿 <b>' + o.n + '</b> 份。';
          if (o.type === 'bigger') return i === 0 ? '切的份数<b>越少</b>，每一块<b>越大</b>。' : '切得比 ' + o.d + ' 份少，每块就比 ' + frac(1, o.d) + ' 大。';
          if (o.type === 'share') return i === 0 ? '两位客人下面的数一样，切一次就够。点盘子可以换着装。' : '切成 <b>' + o.d + '</b> 份：一盘 ' + o.parts[0] + ' 份，一盘 ' + o.parts[1] + ' 份。';
          return i === 0 ? '整个蛋糕是 1。留下一部分，剩下的才给客人。' : '切成 <b>' + o.d + '</b> 份，留 ' + o.n + ' 份，给客人 <b>' + (o.d - o.n) + '</b> 份。';
        },
        solve() {
          if (o.type === 'bigger') { setCuts(Logic.CUTS.filter(c => c < o.d).pop()); where[0] = 1; }
          else if (o.type === 'share') { setCuts(o.d); for (let i = 0; i < o.parts[0]; i++) where[i] = 1; for (let i = 0; i < o.parts[1]; i++) where[o.parts[0] + i] = 2; }
          else { const t = Logic.cakeTarget(o, 0); setCuts(o.d); for (let i = 0; i < t.n; i++) where[i] = 1; }
          draw();
        },
        /* 给自动试玩检查用：直接摆成某个样子 */
        set(c, a, b) { setCuts(c); for (let i = 0; i < a; i++) where[i] = 1; for (let i = 0; i < (b || 0); i++) where[a + i] = 2; draw(); }
      };
    }
  };
})();
