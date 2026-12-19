/* 集市进货：多位数乘一位数、混合运算（先乘后加减、括号）、估算
 * 没有“算式题”：猪大叔报价，孩子把正好的金币放到柜台上；10 个一样的币会自动换成 1 个大的（进位）。
 */
(function () {
  'use strict';
  const { h, sfx, toast } = App;
  const DENOMS = [1000, 100, 10, 1];
  const COIN = { 1000: ['#d7c5f7', '#8e6fd8'], 100: ['#ffe08a', '#e0a82e'], 10: ['#e8eef2', '#9aa9b5'], 1: ['#f6c9a0', '#c98a52'] };
  const coin = (d, style) => '<span class="coin" style="background:radial-gradient(circle at 34% 28%,#fff 0 10%,' + COIN[d][0] + ' 45%,' + COIN[d][1] + ' 100%);' + (style || '') + '">' + d + '</span>';
  const tag = n => '<span class="ptag">🪙 ' + n + '</span>';

  App.acts.pay = {
    shop: 'market', icon: '🧺', max: Logic.PAY_LEVELS, submit: '付钱 🪙',
    intro: [{ who: 'cat', t: '店里要进货啦。看清每样多少钱、要几件。' }, { who: 'cat', t: '点下面的金币，把正好的钱放到柜台上。' }],
    start(ctx) {
      const o = ctx.order(r => Logic.payOrder(ctx.level, r)), G = Logic.GOOD, g = G[o.good], x = o.extra;
      const counts = { 1000: 0, 100: 0, 10: 0, 1: 0 };
      let chosen = 0, showTotal = false;

      let small = '每' + g.unit + ' 🪙 ' + o.price, say = '你要' + o.count + g.unit + g.name + '，每' + g.unit + o.price + '个金币';
      const P = App.pic;
      let head = P(g.id, 32, g.e) + ' ' + g.name + ' × ' + o.count;
      if (o.kind === 'purse') { small += '<br>' + P('purse', 22, '👛') + ' 带哪个钱袋？'; say += '。带哪个钱袋去最合适？'; }
      else if (x && x.kind === 'plus') { small += '<br>再加 1 ' + G[x.good].unit + G[x.good].name + ' 🪙 ' + x.amount; say += '，再加一' + G[x.good].unit + G[x.good].name + x.amount + '个金币'; }
      else if (x && x.kind === 'coupon') { small += '<br>' + P('ticket', 24, '🎟️') + ' 优惠券减 ' + x.amount; say += '，用优惠券可以少付' + x.amount + '个金币'; }
      else if (x && x.kind === 'set') {
        head = '🎁 礼盒 × ' + o.count; small = '每盒 ' + g.name + ' ' + o.price + '＋' + G[x.good].name + ' ' + x.amount;
        say = '你要' + o.count + '个礼盒，每盒里有' + o.price + '个金币的' + g.name + '和' + x.amount + '个金币的' + G[x.good].name;
      }
      ctx.setWant(head + '<small>' + small + '</small>', { say });

      /* 货摊：每件货上都挂着价钱 */
      const stall = h('div', { class: 'stall' });
      if (o.stall) o.stall.forEach(it => {          // 小故事订单：货摊按故事里说的摆
        if (it.op) { stall.insertAdjacentHTML('beforeend', '<div class="op">' + it.op + '</div>'); return; }
        for (let i = 0; i < it.n; i++) stall.insertAdjacentHTML('beforeend', '<div class="crate' + (it.tags.length > 1 ? ' set' : '') + '"><div class="e">' + (it.ids ? it.ids.map(i => P(i, 46, '')).join('') || it.e : it.e) + '</div>' + (it.badge ? '<i class="bdg">' + it.badge + '</i>' : '') + it.tags.map(tag).join('') + '</div>');
      });
      else for (let i = 0; i < o.count; i++) {
        stall.insertAdjacentHTML('beforeend', x && x.kind === 'set'
          ? '<div class="crate set"><div class="e">' + P(g.id, 46, g.e) + P(x.good, 46, G[x.good].e) + '</div>' + tag(o.price) + tag(x.amount) + '</div>'
          : '<div class="crate"><div class="e">' + P(g.id, 46, g.e) + '</div>' + tag(o.price) + '</div>');
      }
      if (x && x.kind === 'plus') stall.insertAdjacentHTML('beforeend', '<div class="op">＋</div><div class="crate other"><div class="e">' + P(x.good, 46, G[x.good].e) + '</div>' + tag(x.amount) + '</div>');
      if (x && x.kind === 'coupon') stall.insertAdjacentHTML('beforeend', '<div class="op">－</div><div class="crate ticket"><div class="e">' + P('ticket', 46, '🎟️') + '</div>' + tag(x.amount) + '</div>');
      ctx.work.append(stall);

      const counter = h('div', {});
      ctx.work.append(counter);
      const paid = () => DENOMS.reduce((s, d) => s + d * counts[d], 0);
      function add(d) {
        if (d === 1000 && counts[1000] >= 9) return;
        counts[d]++; sfx.coin();
        while (d < 1000 && counts[d] >= 10) {
          counts[d] -= 10; counts[d * 10]++;
          toast('10 个 ' + d + ' 换成了 1 个 ' + (d * 10)); d *= 10;
        }
        if (counts[1000] > 9) counts[1000] = 9;
        draw();
      }
      function draw() {
        counter.innerHTML = '';
        if (o.kind === 'purse') {
          counter.append(h('div', { class: 'purses' }, o.purses.map(p =>
            h('button', { class: 'purse' + (chosen === p ? ' on' : ''), 'data-purse': p, onclick: () => { chosen = p; sfx.pop(); draw(); } }, h('div', { class: 'e', html: P('purse', 60, '👛') }), h('div', { class: 'v' }, '🪙 ' + p)))));
          return;
        }
        counter.append(h('div', { class: 'desk' }, h('span', {}, '柜台'), showTotal ? h('b', { id: 'paid' }, '已经放了 🪙 ' + paid()) : null));
        counter.append(h('div', { class: 'coins' }, DENOMS.map(d => {
          let pile = '';
          for (let i = 0; i < counts[d]; i++) pile += coin(d, 'position:absolute;left:50%;margin-left:-29px;bottom:' + (i * 9) + 'px');
          if (counts[d]) pile += '<b class="pcnt">×' + counts[d] + '</b>';
          return h('div', { class: 'coincol' },
            counts[d] ? h('button', { class: 'takecoin', 'data-minus': d, onclick: () => { counts[d]--; sfx.tap(); draw(); } }, '－ 拿回 1 个') : null,
            h('button', { class: 'pile', 'data-take': d, html: pile, onclick: () => { if (counts[d]) { counts[d]--; sfx.tap(); draw(); } } }),
            h('button', { class: 'addcoin', 'data-add': d, html: '＋ ' + coin(d, 'width:40px;height:40px;font-size:13px;vertical-align:middle'), onclick: () => add(d) }));
        })));
      }
      draw();

      const est = o.kind === 'purse' ? o.base * o.count : 0;
      const parts = String(o.price).split('').map((c, i, a) => +c * Math.pow(10, a.length - 1 - i)).filter(Boolean);
      return {
        order: o,
        check() {
          const r = Logic.judgePay(o, o.kind === 'purse' ? chosen : paid());
          if (!r.ok) return { ok: false, say: { empty: o.kind === 'purse' ? '先挑一个钱袋呀～' : '还没付钱呢～', more: '给多啦，我找不开～', less: '钱还不够哦～', small: '这个钱袋里的钱不够哦～', big: '够是够，可太沉啦，换个小点的～' }[r.why] };
          let learn;
          if (o.kind === 'purse') learn = o.price + ' × ' + o.count + ' ≈ ' + o.base + ' × ' + o.count + ' = ' + est + '<br>' + (o.price < o.base ? '真的价钱比 ' + est + ' 少，带 ' + o.best + ' 就够。' : '真的价钱比 ' + est + ' 多，要带 ' + o.best + '。');
          else if (!x) learn = o.price + ' × ' + o.count + ' = ' + o.total;
          else if (x.kind === 'plus') learn = o.price + ' × ' + o.count + ' + ' + x.amount + ' = ' + o.total + '<br>先算乘法，再算加法。';
          else if (x.kind === 'coupon') learn = o.price + ' × ' + o.count + ' − ' + x.amount + ' = ' + o.total + '<br>先算乘法，再算减法。';
          else learn = '(' + o.price + ' + ' + x.amount + ') × ' + o.count + ' = ' + o.total + '<br>有括号，先算括号里的。';
          return { ok: true, learn };
        },
        tip(i) {
          if (o.kind === 'purse') return i === 0 ? '不用细算。把 ' + o.price + ' 看成<b>整十、整百的数</b>，估一估。'
            : o.price + ' 接近 <b>' + o.base + '</b>，' + o.base + ' × ' + o.count + ' = <b>' + est + '</b>。真的价钱比 ' + est + (o.price < o.base ? ' 少一点。' : ' 多一点。');
          if (i === 1) { showTotal = true; draw(); }
          if (!x) return i === 0 ? '买 ' + o.count + ' ' + g.unit + '，就是 <b>' + o.count + ' 个 ' + o.price + '</b> 合起来。10 个一样的币会自动换成 1 个大的。'
            : o.price + ' × ' + o.count + '：' + parts.map(p => o.count + ' 个 ' + p).join('、') + '，合起来。';
          if (x.kind === 'plus') return i === 0 ? '先算 ' + o.count + ' ' + g.unit + g.name + '一共多少，<b>再加</b>另一样。' : '先算 ' + o.price + ' × ' + o.count + ' = <b>' + (o.price * o.count) + '</b>，再加 ' + x.amount + '。';
          if (x.kind === 'coupon') return i === 0 ? '先算一共多少钱，<b>再减</b>掉优惠券。' : '先算 ' + o.price + ' × ' + o.count + ' = <b>' + (o.price * o.count) + '</b>，再减 ' + x.amount + '。';
          return i === 0 ? '<b>先算 1 盒</b>多少钱，再算 ' + o.count + ' 盒。' : '1 盒：' + o.price + ' + ' + x.amount + ' = <b>' + (o.price + x.amount) + '</b>，再乘 ' + o.count + '。';
        },
        solve() {
          if (o.kind === 'purse') chosen = o.best;
          else { let t = o.total; DENOMS.forEach(d => { counts[d] = Math.floor(t / d); t %= d; }); }
          draw();
        },
        set(v) { if (o.kind === 'purse') chosen = v; else { let t = v; DENOMS.forEach(d => { counts[d] = Math.floor(t / d); t %= d; }); } draw(); },
        add
      };
    }
  };
})();
