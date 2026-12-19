/* 彩虹谷 · 难度阶梯：每个玩法先是直接动手的几级（沿用 Logic 里的订单），再往上是要先想一想的“小故事”。
 * 小故事最多三步；算出来的数，还是用原来的动手办法（倒面粉、串珠子、放金币…）交出来。
 * 每张小故事订单多带四样东西：story 画面上的话，say 朗读的话，hint 第一条提示，work 一步一步的算法（最多 3 步）。
 * 只管算，不碰页面；test/run2.js 会把每一级都检查一遍。
 */
(function (root, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('../js/logic.js'));
  else root.Quests = f(root.Logic);
})(typeof self !== 'undefined' ? self : this, function (Logic) {
  'use strict';
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fr = (n, d) => '<span class="frac"><b>' + n + '</b><b>' + d + '</b></span>';
  const frs = (n, d) => d + '分之' + n;
  /* 彩虹谷：蛋糕可以切 7 份、9 份（课本分母到 10）；几分之几就切几份，不认等值分数（那是五年级的） */
  if (Logic.CUTS.indexOf(7) < 0) { Logic.CUTS.push(7, 9); Logic.CUTS.sort((a, b) => a - b); }
  Logic.OPT.strictCake = true;
  const MAX = { scale: 7, cake: 7, bracelet: 7, outfit: 6, pay: 8, truck: 7 };
  const BASE = { scale: Logic.SCALE_LEVELS, cake: Logic.CAKE_LEVELS, bracelet: Logic.BRACELET_LEVELS, outfit: Logic.OUTFIT_LEVELS, pay: Logic.PAY_LEVELS, truck: Logic.TRUCK_LEVELS };
  /* 每一级要想几步（给画面上的小圆点和检查用） */
  const STEPS = { scale: [1, 1, 1, 1, 2, 2, 3], cake: [1, 1, 1, 1, 1, 2, 3], bracelet: [1, 1, 1, 1, 2, 3, 3], outfit: [1, 1, 1, 2, 3, 3], pay: [1, 1, 1, 1, 2, 2, 3, 3], truck: [1, 1, 1, 1, 1, 2, 3] };

  /* ── 烤面包：克、千克 ── */
  function scale(level, r) {
    let grams, story, say, hint, work, flour;
    for (;;) {
      flour = null;
      if (level === 5) {
        const n = int(r, 2, 4), a = pick(r, [100, 200, 300]), b = pick(r, [100, 200]);   // 排在前面：只出整百克、不到 1 千克
        grams = a * n + b;
        if (grams >= 1000) continue;
        story = '烤 <b>' + n + '</b> 个面包<small>每个用 <b>' + a + ' 克</b>面粉<br>再多称 <b>' + b + ' 克</b>撒案板<br>一共称多少？</small>'; say = '烤' + n + '个面包，每个用' + a + '克面粉，再多称' + b + '克撒在案板上。一共要称多少？';
        hint = '先算 ' + n + ' 个面包一共用多少，<b>再加上</b>撒案板的。';
        work = [a + ' × ' + n + ' = ' + (a * n) + '（克）', (a * n) + ' + ' + b + ' = ' + grams + '（克）'];
      } else if (level === 6) {
        const n = int(r, 2, 5), a = pick(r, [150, 200, 250]), b = pick(r, [50, 100]);
        grams = (a + b) * n; flour = a * n;   // 面粉和糖一起称：其中面粉只有 a×n
        story = '做 <b>' + n + '</b> 个蛋糕<small>每个要 <b>' + a + ' 克</b>面粉和 <b>' + b + ' 克</b>糖<br>面粉和糖一起称，一共多少？</small>'; say = '做' + n + '个蛋糕，每个要' + a + '克面粉和' + b + '克糖。面粉和糖一起称，一共多少？';
        hint = '<b>先算 1 个</b>蛋糕要多少，再算 ' + n + ' 个。';
        work = [a + ' + ' + b + ' = ' + (a + b) + '（克）', (a + b) + ' × ' + n + ' = ' + grams + '（克）'];
      } else {
        const n = int(r, 2, 4), a = pick(r, [200, 250, 300]), m = int(r, 2, 5), b = pick(r, [50, 100, 150]);
        grams = a * n + b * m;
        story = '大面包 <b>' + n + '</b> 个，每个 <b>' + a + ' 克</b><small>小面包 <b>' + m + '</b> 个，每个 <b>' + b + ' 克</b><br>面粉一共称多少？</small>'; say = '大面包' + n + '个，每个用' + a + '克面粉。小面包' + m + '个，每个用' + b + '克。面粉一共称多少？';
        hint = '大面包、小面包<b>分开算</b>，最后合起来。';
        work = [a + ' × ' + n + ' = ' + (a * n) + '（克）', b + ' × ' + m + ' = ' + (b * m) + '（克）', (a * n) + ' + ' + (b * m) + ' = ' + grams + '（克）'];
      }
      if (grams <= 2900) break;
    }
    if (grams >= 1000) work[work.length - 1] += '，也就是 ' + Logic.massLabel(grams, 'kg');
    return { item: '面粉', grams, flour: flour || grams, style: 'g', label: Logic.massLabel(grams, 'g'), story, say, hint, work };
  }

  /* ── 做蛋糕：分数 ── */
  function cake(level, r) {
    if (level === 6) {
      const d = pick(r, [6, 7, 8, 9, 10]), a = int(r, 1, d - 3), b = int(r, 1, d - 2 - a), n = d - a - b;
      return { type: 'exact', n, d,
        story: '上午卖掉 ' + fr(a, d) + '，下午卖掉 ' + fr(b, d) + '<small>剩下几分之几？<b>装盘</b>吧</small>', say: '这个蛋糕上午卖掉' + frs(a, d) + '，下午卖掉' + frs(b, d) + '。剩下几分之几？把剩下的装盘。',
        hint: '先算一共卖掉几分之几，再用<b>整个蛋糕 1</b> 去减。',
        work: [fr(a, d) + ' + ' + fr(b, d) + ' = ' + fr(a + b, d), '1 − ' + fr(a + b, d) + ' = ' + fr(n, d)] };
    }
    const d = pick(r, [7, 8, 9, 10]), a = int(r, 1, 3), b = int(r, 1, 3), c = int(r, 1, 3), n = d - a - b - c;
    if (n < 1) return cake(level, r);
    return { type: 'exact', n, d,
      story: '上午卖 ' + fr(a, d) + '，下午卖 ' + fr(b, d) + '<small>晚上又卖 ' + fr(c, d) + '<br>剩下几分之几？装盘吧</small>', say: '这个蛋糕上午卖掉' + frs(a, d) + '，下午卖掉' + frs(b, d) + '，晚上又卖掉' + frs(c, d) + '。剩下几分之几？把剩下的装盘。',
      hint: '先把三次卖掉的<b>加起来</b>，再用<b>整个蛋糕 1</b> 去减。',
      work: [fr(a, d) + ' + ' + fr(b, d) + ' = ' + fr(a + b, d), fr(a + b, d) + ' + ' + fr(c, d) + ' = ' + fr(a + b + c, d), '1 − ' + fr(a + b + c, d) + ' = ' + fr(n, d)] };
  }

  /* ── 串手链：毫米、厘米、分米 ── */
  function bracelet(level, r) {
    if (level === 5) {
      const c = int(r, 1, 5), b = int(r, 1, 2), wrist = (10 + c + b) * 10;
      return { wrist, rule: null, style: 'cm', label: Logic.lengthLabel(wrist, 'cm'),
        story: '手腕一圈 <b>1 分米 ' + c + ' 厘米</b><small>手链要比手腕<b>长 ' + b + ' 厘米</b>才舒服<br>手链做多长？</small>', say: '手腕一圈1分米' + c + '厘米。手链要比手腕长' + b + '厘米才舒服。手链做多长？',
        hint: '<b>1 分米 = 10 厘米</b>。先换成厘米，再加上要长出来的。',
        work: ['1 分米 ' + c + ' 厘米 = ' + (10 + c) + ' 厘米', (10 + c) + ' + ' + b + ' = ' + (10 + c + b) + '（厘米）= ' + wrist + ' 毫米'] };
    }
    let len, keepMm, wrist;
    for (;;) {
      len = 200 + 10 * int(r, 0, 5);                                   // 线长，毫米
      keepMm = level === 7 ? 5 * int(r, 4, 9) : 10 * int(r, 2, 5);     // 第 7 级两头留的会带毫米
      wrist = len - 2 * keepMm;
      if (wrist >= 120 && wrist <= 160) break;
    }
    const lenTx = Logic.lengthLabel(len, 'dm'), keepTx = Logic.lengthLabel(keepMm, 'cm');
    const o = { wrist, rule: level === 7 ? { kind: 'colors', min: 3 } : null, style: 'cm', label: Logic.lengthLabel(wrist, 'cm'),
      story: '一根线长 <b>' + lenTx + '</b><small>两头各留 <b>' + keepTx + '</b>打结<br>中间串的手链多长？' + (level === 7 ? '<br>🎨 要用 3 种以上的珠子' : '') + '</small>',
      say: '一根线长' + lenTx.replace(/ /g, '') + '。两头各留' + keepTx.replace(/ /g, '') + '打结，中间串满珠子。手链有多长？' + (level === 7 ? '要用三种以上的珠子。' : ''),
      hint: '<b>1 分米 = 10 厘米，1 厘米 = 10 毫米</b>。都换成毫米；两头都要留，先算一共留多少。',
      work: [lenTx + ' = ' + len + ' 毫米', keepMm + ' × 2 = ' + (2 * keepMm) + '（毫米，两头）', len + ' − ' + (2 * keepMm) + ' = ' + wrist + '（毫米）' + (wrist % 10 ? '' : '，就是 ' + (wrist / 10) + ' 厘米')] };
    return o;
  }

  /* ── 做花裙子：搭配 ── */
  function outfit(level, r) {
    let days, story, say, hint, work, slack = 0;
    const priceTop = pick(r, [3, 4]), priceSkirt = pick(r, [2, 3]);
    if (level === 4) {
      const a = int(r, 3, 6); days = 2 * a; slack = 1;
      story = '去海边 <b>' + a + '</b> 天<small>每天上午、下午<b>各换一套</b><br>每一套都不一样</small>'; say = '去海边' + a + '天，每天上午下午各换一套，每一套都不一样。';
      hint = '每天 2 套，先算 ' + a + ' 天一共要几套，再想几件上衣配几条裙子。';
      work = ['2 × ' + a + ' = ' + days + '（套）'];
    } else if (level === 5) {
      const a = int(r, 3, 7); days = 2 * a + 1; slack = 1;
      story = '去海边 <b>' + a + '</b> 天，每天换 <b>2</b> 套<small>最后的晚会<b>再多 1 套</b><br>每一套都不一样</small>'; say = '去海边' + a + '天，每天换两套，最后的晚会再多一套。每一套都不一样。';
      hint = '先算 ' + a + ' 天一共几套，再加上晚会那一套。';
      work = ['2 × ' + a + ' = ' + (2 * a) + '（套）', (2 * a) + ' + 1 = ' + days + '（套）'];
    } else {
      const b = int(r, 2, 5); days = 5 + 2 * b; slack = 1;
      story = '上学 <b>5</b> 天，每天 1 套<small>周末 <b>2</b> 天，每天换 <b>' + b + '</b> 套<br>每一套都不一样</small>'; say = '上学五天每天一套。周末两天，每天换' + b + '套。每一套都不一样。';
      hint = '周末两天分开算：先算周末要几套，再加上学的 5 套。';
      work = [b + ' × 2 = ' + (2 * b) + '（套，周末）', '5 + ' + (2 * b) + ' = ' + days + '（套）'];
    }
    const best = Logic.outfitBest(days, priceTop, priceSkirt);
    work.push('上衣 ' + best.tops + ' 件 × 裙子 ' + best.skirts + ' 条 = ' + (best.tops * best.skirts) + ' 套');
    const note = '已有 1 件上衣、1 条裙子，再添 ' + (best.tops - 1) + ' 件上衣、' + (best.skirts - 1) + ' 条裙子，花 🪙' + best.cost + '，最省钱';
    story += '<small>🪙 最多花 ' + (best.cost + slack) + '<br>已有 1 件上衣、1 条裙子，再添几件？</small>';
    return { days, priceTop, priceSkirt, coins: best.cost + slack, bestCost: best.cost, note, story, say: say + '最多花' + (best.cost + slack) + '个金币。已经有一件上衣、一条裙子，还要再添几件？', hint, work };
  }

  /* ── 点货款：多位数乘一位数、混合运算 ── */
  function pay(level, r) {
    const G = Logic.GOODS, g = pick(r, G), g2 = pick(r, G.filter(x => x.id !== g.id));
    if (level === 7 && r() < 0.5) {          // 倍：一样东西的价钱是另一样的几倍
      const q = int(r, 12, 30), k = int(r, 2, 4), p = q * k, a = int(r, 2, 3), total = p * a + q;
      return { kind: 'buy', good: g.id, price: p, count: a, extra: null, total,
        stall: [{ e: g.e, ids: [g.id], tags: ['？'], n: a }, { op: '＋' }, { e: g2.e, ids: [g2.id], tags: [q], n: 1 }],
        story: g2.name + ' 每' + g2.unit + ' 🪙<b>' + q + '</b><small>' + g.name + '的价钱是它的 <b>' + k + ' 倍</b><br>买 <b>' + a + '</b> ' + g.unit + g.name + '和 1 ' + g2.unit + g2.name + '<br>一共付多少？</small>',
        say: g2.name + '每' + g2.unit + q + '个金币。' + g.name + '的价钱是它的' + k + '倍。买' + a + g.unit + g.name + '和1' + g2.unit + g2.name + '，一共付多少？',
        hint: '<b>先算 1 ' + g.unit + g.name + '</b>多少钱：' + g2.name + '的 ' + k + ' 倍。',
        work: [q + ' × ' + k + ' = ' + p + '（个金币，1 ' + g.unit + g.name + '）', p + ' × ' + a + ' = ' + (p * a) + '（个金币）', (p * a) + ' + ' + q + ' = ' + total + '（个金币）'] };
    }
    if (level === 8 && r() < 0.5) {          // 同一级从左往右：一箱的总价 ÷ 个数 × 买几个
      const m = pick(r, [4, 5, 6, 8]), u = int(r, 6, 15), P = m * u, c = int(r, 2, m - 1), s = int(r, 11, 39), total = u * c + s;
      return { kind: 'buy', good: g.id, price: u, count: c, extra: null, total,
        stall: [{ e: g.e, ids: [g.id], tags: ['？'], n: c }, { op: '＋' }, { e: g2.e, ids: [g2.id], tags: [s], n: 1 }],
        story: g.name + '一大包 <b>' + m + '</b> ' + g.unit + '，一共 🪙<b>' + P + '</b><small>只买 <b>' + c + '</b> ' + g.unit + '，再买 1 ' + g2.unit + g2.name + ' 🪙<b>' + s + '</b><br>一共付多少？</small>',
        say: g.name + '一大包' + m + g.unit + '，一共' + P + '个金币。只买' + c + g.unit + '，再买1' + g2.unit + g2.name + '，' + s + '个金币。一共付多少？',
        hint: '<b>先算 1 ' + g.unit + '</b>多少钱：' + P + ' ÷ ' + m + '。',
        note: '列成一个算式：' + P + ' ÷ ' + m + ' × ' + c + ' + ' + s + '<br>先算除、乘（同一级<b>从左往右</b>），再算加。',
        work: [P + ' ÷ ' + m + ' = ' + u + '（个金币，1 ' + g.unit + '）', u + ' × ' + c + ' = ' + (u * c) + '（个金币）', (u * c) + ' + ' + s + ' = ' + total + '（个金币）'] };
    }
    if (level === 7) {
      const a = int(r, 2, 4), p = int(r, 102, 160), b = int(r, 2, 4), q = int(r, 21, 48), total = p * a + q * b;
      return { kind: 'buy', good: g.id, price: p, count: a, extra: null, total,
        stall: [{ e: g.e, ids: [g.id], tags: [p], n: a }, { op: '＋' }, { e: g2.e, ids: [g2.id], tags: [q], n: b }],
        story: g.name + ' <b>' + a + '</b> ' + g.unit + '，每' + g.unit + ' 🪙<b>' + p + '</b><small>' + g2.name + ' <b>' + b + '</b> ' + g2.unit + '，每' + g2.unit + ' 🪙<b>' + q + '</b><br>一共付多少？</small>',
        say: g.name + a + g.unit + '，每' + g.unit + p + '个金币。' + g2.name + b + g2.unit + '，每' + g2.unit + q + '个金币。一共付多少？',
        hint: '两样货<b>分开算</b>，最后合起来。',
        work: [p + ' × ' + a + ' = ' + (p * a) + '（个金币）', q + ' × ' + b + ' = ' + (q * b) + '（个金币）', (p * a) + ' + ' + (q * b) + ' = ' + total + '（个金币）'] };
    }
    if (r() < 0.35) {          // 怎样买最省钱：一盒比单买便宜，先买 1 盒，剩下的单买
      let m, u, B, s;
      do { m = pick(r, [4, 5, 6]); u = int(r, 12, 25); B = m * u - 5 * int(r, 1, 3); s = int(r, 1, m - 1); } while (s * u >= B);   // 剩下的单买要比再买一包便宜，否则买 2 包更省
      const N = m + s, total = B + s * u;
      return { kind: 'buy', cheap: true, good: g.id, price: u, count: s, extra: null, total,
        stall: [{ e: '📦', ids: [g.id], tags: [B], n: 1, badge: '×' + m }, { e: g.e, ids: [g.id], tags: [u], n: 1 }],   // 只摆出两种买法的价钱，不替孩子摆好方案
        story: '买 <b>' + N + '</b> ' + g.unit + g.name + '<small>单买每' + g.unit + ' 🪙<b>' + u + '</b><br>打包 <b>' + m + '</b> ' + g.unit + '一起买 🪙<b>' + B + '</b><br>怎样买最省钱？</small>',
        say: g.name + '单买每' + g.unit + u + '个金币，打包' + m + g.unit + '一起买' + B + '个金币。要买' + N + g.unit + '，怎样买最省钱？要付多少？',
        hint: '<b>比一比</b>：全部单买要多少？买 1 包、剩下的单买又要多少？',
        note: '全部单买要 ' + N + ' × ' + u + ' = ' + N * u + '，买 1 包再单买，省了 ' + (N * u - total) + ' 个金币。',
        work: [N + ' − ' + m + ' = ' + s + '（' + g.unit + '，买 1 包后还要单买）', u + ' × ' + s + ' = ' + s * u + '（个金币）', B + ' + ' + s * u + ' = ' + total + '（个金币）'] };
    }
    const a = int(r, 2, 4), p = int(r, 22, 48), q = int(r, 12, 32), c = 10 * int(r, 1, 4), total = (p + q) * a - c;
    const ex = r() < 0.5 ? shuffle(r, ['(' + p + ' + ' + q + ') × ' + a + ' − ' + c, p + ' + ' + q + ' × ' + a + ' − ' + c, p + ' × ' + a + ' + ' + q + ' − ' + c]) : null;
    return { kind: 'buy', exprs: ex || undefined, exprAns: ex ? ex.indexOf('(' + p + ' + ' + q + ') × ' + a + ' − ' + c) : undefined,
      exprWhy: '先算 1 盒是 ' + p + ' + ' + q + '，要先算的就加<b>括号</b>；没有括号就先乘后加哦。', good: g.id, price: p, count: a, extra: null, total,
      stall: [{ e: g.e + g2.e, ids: [g.id, g2.id], tags: [p, q], n: a }, { op: '－' }, { e: '🎟️', ids: ['ticket'], tags: [c], n: 1 }],
      story: '礼盒 <b>' + a + '</b> 个<small>每盒有' + g.name + ' 🪙<b>' + p + '</b>、' + g2.name + ' 🪙<b>' + q + '</b><br>优惠券减 <b>' + c + '</b><br>一共付多少？</small>',
      say: '要' + a + '个礼盒。每盒里有' + p + '个金币的' + g.name + '和' + q + '个金币的' + g2.name + '。用优惠券可以少付' + c + '个金币。一共付多少？',
      hint: '<b>先算 1 盒</b>多少钱，再算 ' + a + ' 盒，最后减掉优惠券。',
      work: [p + ' + ' + q + ' = ' + (p + q) + '（个金币，1 盒）', (p + q) + ' × ' + a + ' = ' + ((p + q) * a) + '（个金币）', ((p + q) * a) + ' − ' + c + ' = ' + total + '（个金币）'] };
  }

  /* ── 装车：吨、千克 ── */
  function truck(level, r) {
    let target, story, say, hint, work;
    for (;;) {
      if (level === 5) {
        const n = int(r, 2, 5), a = pick(r, [300, 400, 500, 600, 700]);
        target = a * n;
        story = '送 <b>' + n + '</b> 家店<small>每家 <b>' + a + ' 千克</b><br>一车装完，一共多少？</small>'; say = '要送' + n + '家店，每家' + a + '千克，一车装完。一共装多少？';
        hint = '每家一样多，先算 ' + n + ' 家一共多少<b>千克</b>；秤上写的是<b>吨</b>。';
        work = [a + ' × ' + n + ' = ' + target + '（千克）'];
      } else if (level === 6) {
        const n = int(r, 2, 5), a = pick(r, [300, 400, 500, 600]), c = pick(r, [100, 200, 300, 500]);
        target = a * n + c;
        story = '送 <b>' + n + '</b> 家店，每家 <b>' + a + ' 千克</b><small>再给对岸顺路带 <b>' + c + ' 千克</b><br>一车装完，一共多少？</small>'; say = '送' + n + '家店，每家' + a + '千克，再给对岸顺路带' + c + '千克。一车装完，一共装多少？';
        hint = '先算 ' + n + ' 家店一共多少，<b>再加上</b>顺路带给对岸的。';
        work = [a + ' × ' + n + ' = ' + (a * n) + '（千克）', (a * n) + ' + ' + c + ' = ' + target + '（千克）'];
      } else {
        const n = int(r, 2, 4), a = pick(r, [300, 400, 500]), m = int(r, 2, 4), b = pick(r, [200, 300, 400]);
        target = a * n + b * m;
        story = '面包房订 <b>' + n + '</b> 份，每份 <b>' + a + ' 千克</b><small>手作屋订 <b>' + m + '</b> 份，每份 <b>' + b + ' 千克</b><br>一车装完，一共多少？</small>'; say = '面包房订' + n + '份，每份' + a + '千克。手作屋订' + m + '份，每份' + b + '千克。一车装完，一共装多少？';
        hint = '两家<b>分开算</b>，最后合起来。';
        work = [a + ' × ' + n + ' = ' + (a * n) + '（千克）', b + ' × ' + m + ' = ' + (b * m) + '（千克）', (a * n) + ' + ' + (b * m) + ' = ' + target + '（千克）'];
      }
      if (target >= 1000 && target <= Logic.TRUCK_MAX) break;
    }
    work[work.length - 1] += '，也就是 ' + Logic.tonLabel(target, 't');
    return { target, style: 't', rule: null, label: Logic.tonLabel(target, 't'), story, say, hint, work };
  }

  const STORY = { scale, cake, bracelet, outfit, pay, truck };
  /* 动手切蛋糕：几分之几里也会出 7、9 当分母 */
  const cakeBase = (level, r) => {
    if (level === 3 && r() < 0.4) {
      /* 同分母分数比大小：两位客人要的分母一样，先给要得多的装盘 */
      const d = pick(r, [5, 6, 7, 8, 9]), a = int(r, 1, d - 2), b = int(r, a + 1, d - 1), big = r() < 0.5;
      const [p, q] = big ? [a, b] : [b, a];
      const bar = (who, k) => '<div class="fb-row"><span class="fb-n">' + who + '</span><svg width="' + (d * 40) + '" height="40" viewBox="0 0 ' + (d * 40) + ' 40">' +
        Array.from({ length: d }, (_, i) => '<rect x="' + (i * 40 + 2) + '" y="3" width="36" height="34" rx="6" fill="' + (i < k ? '#ff9fb8' : '#fff4f7') + '" stroke="#e85d8a" stroke-width="2"/>').join('') + '</svg><span class="fb-f">' + fr(k, d) + '</span></div>';
      return { type: 'exact', n: b, d, kind: 'samed', exprs: ['小熊要得多', '小鹿要得多'], exprPic: bar('小熊', p) + bar('小鹿', q), exprAns: big ? 1 : 0, exprQ: '先比一比：谁要得多？',
        exprWhy: '分母一样，都是切成 ' + d + ' 份，比一比<b>要几份</b>～',
        story: '小熊要 ' + fr(p, d) + '，小鹿要 ' + fr(q, d) + '<small>谁要得<b>多</b>？先给要得多的装盘</small>', say: '小熊要这个蛋糕的' + frs(p, d) + '，小鹿要' + frs(q, d) + '。谁要得多？先把多的那份装盘。',
        hint: '分母一样，都是切成 <b>' + d + '</b> 份。比一比要<b>几份</b>。',
        work: [fr(a, d) + ' < ' + fr(b, d) + '（分母一样，分子大的分数大）'] };
    }
    const o = Logic.cakeOrder(level, r); if ((o.type === 'exact' && o.n > 1 || o.type === 'rest') && r() < 0.35) { o.d = pick(r, [7, 9]); o.n = int(r, 2, o.d - 1); } return o; };
  const BASEGEN = { scale: Logic.scaleOrder, cake: cakeBase, bracelet: Logic.braceletOrder, outfit: Logic.outfitOrder, pay: Logic.payOrder, truck: Logic.truckOrder };
  function gen(act, level, r) {
    level = Math.max(1, Math.min(MAX[act], level));
    return level <= BASE[act] ? BASEGEN[act](level, r) : STORY[act](level, r);
  }
  /* 游戏里的第几级 → 上面第几级：动手题和应用题交替出现，两条线各自由易到难 */
  const ORDER = { scale: [1, 2, 5, 3, 6, 4, 7], cake: [1, 2, 3, 4, 5, 6, 7], bracelet: [1, 5, 2, 6, 3, 4, 7], outfit: [1, 4, 2, 5, 3, 6], pay: [1, 2, 5, 3, 6, 7, 4, 8], truck: [1, 5, 2, 6, 3, 4, 7] };
  const at = (act, lv) => ORDER[act][Math.max(1, Math.min(MAX[act], lv)) - 1];
  const genAt = (act, lv, r) => gen(act, at(act, lv), r);
  const stepsAt = (act, lv) => STEPS[act][at(act, lv) - 1];
  return { MAX, BASE, STEPS, ORDER, gen, genAt, stepsAt };
});
