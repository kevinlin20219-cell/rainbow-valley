/* 配衣橱：搭配问题（上衣件数 × 裙子条数 = 穿法），还要算钱够不够 */
(function () {
  'use strict';
  const { h, sfx } = App;
  const TOP = ['#ff8fab', '#ffd97d', '#8fe0c2', '#b79df0', '#8fd0f5'];
  const SKIRT = ['#e85d8a', '#f0a030', '#4fb894', '#8e6fd8', '#4a9fd8'];
  const top = (c, w) => '<svg width="' + w + '" height="' + w + '" viewBox="0 0 40 40"><path d="M12 6 q8 6 16 0 l9 6 -5 8 -4 -3 v17 h-16 v-17 l-4 3 -5 -8z" fill="' + c + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  const skirt = (c, w) => '<svg width="' + w + '" height="' + w + '" viewBox="0 0 40 40"><path d="M13 6 h14 l9 28 h-32z" fill="' + c + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><rect x="13" y="5" width="14" height="5" rx="2" fill="#fff"/></svg>';
  const look = (t, s) => '<svg width="46" height="70" viewBox="0 0 40 62"><path d="M13 30 h14 l9 28 h-32z" fill="' + SKIRT[s] + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M12 4 q8 6 16 0 l9 6 -5 8 -4 -3 v17 h-16 v-17 l-4 3 -5 -8z" fill="' + TOP[t] + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';

  App.acts.outfit = {
    shop: 'workshop', icon: '👗', max: Logic.OUTFIT_LEVELS, submit: '搭好了 ✨',
    intro: [{ who: 'cat', t: '客人已经有 1 件上衣、1 条裙子。' }, { who: 'cat', t: '再添几件，让她每天穿得都不一样。小心别超出金币！' }],
    start(ctx) {
      const o = ctx.order(r => Logic.outfitOrder(ctx.level, r)), MAX = Logic.OUTFIT_MAX;
      let tops = 1, skirts = 1;
      ctx.setWant('👗 ' + o.days + ' 天<small>每天穿得不一样<br>🪙 最多花 ' + o.coins + '</small>', { big: false, say: '我要出门' + o.days + '天，每天穿得不一样，最多花' + o.coins + '个金币' });

      const ward = h('div', { class: 'ward' }), tickets = h('div', { class: 'tickets' }), runway = h('div', { class: 'runway' });
      ctx.work.append(ward, tickets, runway);
      function rack(kind) {
        const isTop = kind === 'top', n = isTop ? tops : skirts, price = isTop ? o.priceTop : o.priceSkirt;
        const set = v => { if (isTop) tops = v; else skirts = v; sfx.pop(); draw(); };
        let items = '';
        for (let i = 0; i < n; i++) items += isTop ? top(TOP[i], 56) : skirt(SKIRT[i], 56);
        return h('div', { class: 'rack' },
          h('div', { class: 'hd' }, h('span', { html: isTop ? App.pic('top', 26, '👚') + ' 上衣' : App.pic('skirt', 26, '👗') + ' 裙子' }),
            h('div', { class: 'ops' },
              h('button', { 'data-op': kind + '-', disabled: n <= 1 ? '' : null, onclick: () => set(n - 1) }, '－'),
              h('button', { 'data-op': kind + '+', disabled: n >= MAX ? '' : null, onclick: () => set(n + 1) }, '＋ 🪙' + price))),
          h('div', { class: 'items', html: items }));
      }
      function draw() {
        ward.innerHTML = ''; ward.append(rack('top'), rack('skirt'));
        const cost = Logic.outfitCost(o, tops, skirts);
        tickets.innerHTML = '花了 🪙 <span style="color:' + (cost > o.coins ? '#e0465f' : 'var(--rose)') + '">' + cost + '</span> / ' + o.coins;
        runway.innerHTML = '';
        const combos = [];
        for (let t = 0; t < tops; t++) for (let s = 0; s < skirts; s++) combos.push([t, s]);
        const slots = o.story ? Math.max(1, combos.length) : o.days;      // 小故事：只摆已经搭出来的，不先告诉孩子要几套
        for (let d = 0; d < slots; d++) {
          const c = combos[d];
          runway.append(h('div', { class: 'day', html: '第 ' + (d + 1) + (o.story ? ' 套' : ' 天') + (c ? look(c[0], c[1]) : '<div style="font-size:34px;margin-top:10px;opacity:.35">？</div>') }));
        }
      }
      draw();

      return {
        order: o,
        check() {
          const r = Logic.judgeOutfit(o, tops, skirts);
          if (!r.ok) {
            if (r.why === 'few') runway.querySelectorAll('.day').forEach((d, i) => { if (i >= r.combos) d.classList.add('bad'); });
            return { ok: false, say: r.why === 'coins' ? '金币不够啦～' : (o.story ? '套数还不够哦～' : '还有 ' + (o.days - r.combos) + ' 天没衣服穿呢～') };
          }
          return {
            ok: true, bonus: r.thrifty ? 2 : 0,
            learn: tops + ' 件上衣 × ' + skirts + ' 条裙子 = ' + r.combos + ' 种穿法' + (r.thrifty ? '<br>而且是最省钱的办法！🪙+2' : '')
          };
        },
        tip(i) {
          return i === 0 ? '每 <b>1 件上衣</b>，都可以配<b>每一条裙子</b>。' : '<b>上衣件数 × 裙子条数 = 穿法</b>。要凑够 ' + o.days + ' 种，又不能超过 ' + o.coins + ' 个金币。';
        },
        solve() { const b = Logic.outfitBest(o.days, o.priceTop, o.priceSkirt); tops = b.tops; skirts = b.skirts; draw(); },
        set(t, s) { tops = t; skirts = s; draw(); }
      };
    }
  };
})();
