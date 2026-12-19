/* 星糖小镇 · 玩法规则（纯计算，不碰页面）
 * 浏览器里挂在 window.Logic，Node 里可以 require，供 test/run.js 自动校验。
 * 所有“客人要什么”“做得对不对”都在这里判定，页面只负责画和点。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ───────── 切蛋糕：分数的初步认识 ───────── */
  const CUTS = [2, 3, 4, 5, 6, 8, 10];          // 分母不超过 10，与课本一致
  const OPT = { strictCake: false };            // 彩虹谷打开：几分之几就要切成几份（课本只学到这一步，不认等值分数）
  const CAKE_LEVELS = 5;

  function cakeOrder(level, r) {
    level = clamp(level, 1, CAKE_LEVELS);
    if (level === 1) return { type: 'exact', n: 1, d: pick(r, [2, 3, 4]) };            // 几分之一
    if (level === 2) {                                                                  // 几分之几
      const d = pick(r, [3, 4, 5, 6, 8, 10]);
      return { type: 'exact', n: int(r, 2, d - 1), d };
    }
    if (level === 3) return { type: 'bigger', d: pick(r, [3, 4, 5, 6, 8]) };            // 分子是 1 的分数比大小
    if (level === 4) {                                                                  // 同分母相加
      const d = pick(r, [4, 5, 6, 8, 10]);
      const n1 = int(r, 1, d - 2);
      const n2 = int(r, 1, d - 1 - n1);
      return { type: 'share', d, parts: [n1, n2] };
    }
    const d = pick(r, [3, 4, 5, 6, 8, 10]);                                             // 1 减几分之几
    return { type: 'rest', d, n: int(r, 1, d - 1) };
  }

  /* 这一步客人实际要拿走的分量 */
  function cakeTarget(order, step) {
    if (order.type === 'exact') return { n: order.n, d: order.d };
    if (order.type === 'rest') return { n: order.d - order.n, d: order.d };
    if (order.type === 'share') return { n: order.parts[step || 0], d: order.d };
    return null;
  }

  /* cuts：把整个蛋糕平均切成几份；taken：放进盘子几份 */
  function judgeCake(order, cuts, taken, step) {
    if (!taken) return { ok: false, why: 'empty' };
    if (order.type === 'bigger') {
      if (taken !== 1) return { ok: false, why: 'onepiece' };
      if (cuts < order.d) return { ok: true };
      return { ok: false, why: cuts === order.d ? 'same' : 'smaller' };
    }
    const t = cakeTarget(order, step);
    const lhs = taken * t.d, rhs = t.n * cuts;          // 交叉相乘比较 taken/cuts 与 n/d
    if (lhs === rhs) { if (OPT.strictCake && cuts !== t.d) return { ok: false, why: 'form' }; return { ok: true, sameForm: cuts === t.d }; }
    return { ok: false, why: lhs > rhs ? 'more' : 'less' };
  }

  /* ───────── 称配料：克、千克，读秤 ───────── */
  const SCALE_MAX = 3000, SCALE_TOL = 20, SCALE_LEVELS = 4;
  const INGREDIENTS = ['面粉', '白糖', '牛奶', '草莓酱', '黄油'];

  function massLabel(g, style) {
    if (style === 'g') return g + ' 克';
    const k = Math.floor(g / 1000), rest = g % 1000;
    return [k ? k + ' 千克' : '', rest ? rest + ' 克' : ''].filter(Boolean).join(' ');
  }
  function parseMass(label) {
    let g = 0;
    const k = /(\d+)\s*千克/.exec(label); if (k) g += 1000 * +k[1];
    const m = /(?:^|[^千\d])\s*(\d+)\s*克/.exec(' ' + label.replace(/\d+\s*千克/, '')); if (m) g += +m[1];
    return g;
  }
  function scaleOrder(level, r) {
    level = clamp(level, 1, SCALE_LEVELS);
    let grams, style;
    if (level === 1) { grams = 100 * int(r, 1, 9); style = 'g'; }                        // 不到 1 千克
    else if (level === 2) { grams = 1000 * int(r, 1, 2) + 100 * int(r, 1, 9); style = 'kg'; }  // 几千克几百克
    else if (level === 3) { grams = 100 * int(r, 11, 29); style = 'g'; }                 // 只说克，秤上是千克
    else { grams = 50 * (2 * int(r, 1, 28) + 1); style = pick(r, ['g', 'kg']); }         // 半格
    return { item: pick(r, INGREDIENTS), grams, style, label: massLabel(grams, style) };
  }
  function judgeScale(order, poured) {
    const diff = poured - order.grams;
    if (Math.abs(diff) <= SCALE_TOL) return { ok: true };
    return { ok: false, why: diff > 0 ? 'more' : 'less' };
  }

  /* ───────── 串手链：毫米、厘米、分米，乘法，倍 ───────── */
  const BEADS = [
    { id: 'pearl', name: '珍珠', mm: 10, color: '#fff3e6', edge: '#e6c9a8' },
    { id: 'rose', name: '玫瑰珠', mm: 8, color: '#ff9bb3', edge: '#e0668a' },
    { id: 'mint', name: '薄荷珠', mm: 6, color: '#8fe0c2', edge: '#4fb894' },
    { id: 'star', name: '小星珠', mm: 5, color: '#ffd66b', edge: '#e0a82e' }
  ];
  const BEAD = Object.fromEntries(BEADS.map(b => [b.id, b]));
  const BRACELET_TOL = 2, BRACELET_LEVELS = 4, BRACELET_MAX_MM = 180;

  function lengthLabel(mm, style) {
    if (style === 'dm') {
      const dm = Math.floor(mm / 100), cm = Math.floor((mm % 100) / 10), r = mm % 10;
      return [dm ? dm + ' 分米' : '', cm ? cm + ' 厘米' : '', r ? r + ' 毫米' : ''].filter(Boolean).join(' ');
    }
    const cm = Math.floor(mm / 10), r = mm % 10;
    return [cm ? cm + ' 厘米' : '', r ? r + ' 毫米' : ''].filter(Boolean).join(' ');
  }
  function parseLength(label) {
    let mm = 0;
    const a = /(\d+)\s*分米/.exec(label); if (a) mm += 100 * +a[1];
    const b = /(\d+)\s*厘米/.exec(label); if (b) mm += 10 * +b[1];
    const c = /(\d+)\s*毫米/.exec(label); if (c) mm += +c[1];
    return mm;
  }
  function braceletOrder(level, r) {
    level = clamp(level, 1, BRACELET_LEVELS);
    let wrist, rule = null, style = 'cm';
    if (level === 1) wrist = 10 * int(r, 12, 16);
    else if (level === 2) {
      const b = pick(r, BEADS);
      wrist = b.mm * int(r, Math.ceil(120 / b.mm), Math.floor(165 / b.mm));
      rule = { kind: 'only', bead: b.id };
    } else if (level === 3) {
      wrist = 10 * int(r, 12, 16); style = 'dm';
      rule = { kind: 'colors', min: 3 };
    } else {
      const a = pick(r, BEADS), b = pick(r, BEADS.filter(x => x.id !== a.id));
      const unit = 2 * a.mm + b.mm;
      wrist = unit * int(r, Math.ceil(115 / unit), Math.floor(170 / unit));
      rule = { kind: 'double', a: a.id, b: b.id };
    }
    return { wrist, rule, style, label: lengthLabel(wrist, style) };
  }
  function braceletTotal(counts) {
    return BEADS.reduce((s, b) => s + b.mm * (counts[b.id] || 0), 0);
  }
  function judgeBracelet(order, counts) {
    const total = braceletTotal(counts);
    const diff = total - order.wrist;
    const lenOk = Math.abs(diff) <= BRACELET_TOL;
    const used = BEADS.filter(b => (counts[b.id] || 0) > 0).map(b => b.id);
    let ruleOk = true;
    const rule = order.rule;
    if (rule) {
      if (rule.kind === 'only') ruleOk = used.length === 1 && used[0] === rule.bead;
      else if (rule.kind === 'colors') ruleOk = used.length >= rule.min;
      else if (rule.kind === 'double') {
        const ca = counts[rule.a] || 0, cb = counts[rule.b] || 0;
        ruleOk = cb > 0 && ca === 2 * cb && used.every(id => id === rule.a || id === rule.b);
      }
    }
    const why = !total ? 'empty' : !lenOk ? (diff < 0 ? 'short' : 'long') : !ruleOk ? 'rule' : null;
    return { ok: !why, why, total, diff, lenOk, ruleOk };
  }
  /* 给测试用：每张订单至少有这一种做法能成功 */
  function braceletSolution(order) {
    const rule = order.rule;
    if (!rule) return { pearl: order.wrist / 10 };
    if (rule.kind === 'only') return { [rule.bead]: order.wrist / BEAD[rule.bead].mm };
    if (rule.kind === 'colors') return { rose: 1, mint: 2, pearl: (order.wrist - 20) / 10 };
    const unit = 2 * BEAD[rule.a].mm + BEAD[rule.b].mm, k = order.wrist / unit;
    return { [rule.a]: 2 * k, [rule.b]: k };
  }

  /* ───────── 配衣橱：搭配问题，乘法 ───────── */
  const OUTFIT_MAX = 5, OUTFIT_LEVELS = 3;

  function outfitCost(order, tops, skirts) {
    return (tops - 1) * order.priceTop + (skirts - 1) * order.priceSkirt;   // 各自带 1 件
  }
  function outfitBest(days, priceTop, priceSkirt) {
    let best = null;
    for (let t = 1; t <= OUTFIT_MAX; t++) for (let s = 1; s <= OUTFIT_MAX; s++) {
      if (t * s < days) continue;
      const cost = (t - 1) * priceTop + (s - 1) * priceSkirt;
      if (!best || cost < best.cost) best = { cost, tops: t, skirts: s };
    }
    return best;
  }
  function outfitOrder(level, r) {
    level = clamp(level, 1, OUTFIT_LEVELS);
    let days, priceTop, priceSkirt, slack;
    if (level === 1) { days = pick(r, [4, 6]); priceTop = 2; priceSkirt = 2; slack = 4; }
    else if (level === 2) { days = pick(r, [6, 8, 9]); priceTop = 3; priceSkirt = 2; slack = 1; }
    else { days = pick(r, [10, 12, 15, 16]); priceTop = pick(r, [3, 4]); priceSkirt = pick(r, [2, 3]); slack = 0; }
    const best = outfitBest(days, priceTop, priceSkirt);
    return { days, priceTop, priceSkirt, coins: best.cost + slack, bestCost: best.cost };
  }
  function judgeOutfit(order, tops, skirts) {
    const cost = outfitCost(order, tops, skirts), combos = tops * skirts;
    if (cost > order.coins) return { ok: false, why: 'coins', combos, cost };
    if (combos < order.days) return { ok: false, why: 'few', combos, cost };
    return { ok: true, combos, cost, thrifty: cost === order.bestCost };
  }

  /* ───────── 集市进货：多位数乘一位数、混合运算、估算 ───────── */
  const PAY_LEVELS = 6;
  const GOODS = [
    { id: 'berry', name: '草莓', unit: '筐', e: '🍓' }, { id: 'flour', name: '面粉', unit: '袋', e: '🌾' },
    { id: 'milk', name: '牛奶', unit: '桶', e: '🥛' }, { id: 'egg', name: '鸡蛋', unit: '篮', e: '🥚' },
    { id: 'bead', name: '珠子', unit: '盒', e: '📿' }, { id: 'cloth', name: '花布', unit: '卷', e: '🧵' }
  ];
  const GOOD = Object.fromEntries(GOODS.map(g => [g.id, g]));

  function payTotal(o) {
    if (!o.extra) return o.price * o.count;
    if (o.extra.kind === 'plus') return o.price * o.count + o.extra.amount;       // 先乘后加
    if (o.extra.kind === 'coupon') return o.price * o.count - o.extra.amount;     // 先乘后减
    return (o.price + o.extra.amount) * o.count;                                  // 有括号：先算一盒
  }
  function payOrder(level, r) {
    level = clamp(level, 1, PAY_LEVELS);
    const g = pick(r, GOODS), other = () => pick(r, GOODS.filter(x => x.id !== g.id)).id;
    const o = { kind: 'buy', good: g.id, price: 0, count: 0, extra: null };
    if (level === 1) {                                         // 两位数乘一位数，不进位
      o.count = int(r, 2, 3);
      const top = Math.floor(9 / o.count);
      o.price = 10 * int(r, 1, top) + int(r, 1, top);
    } else if (level === 2) {                                  // 要进位
      o.count = int(r, 3, 6);
      do { o.price = int(r, 13, 49); } while ((o.price % 10) * o.count < 10);
    } else if (level === 3) {                                  // 三位数乘一位数，有的中间或末尾是 0
      o.count = int(r, 2, 5);
      const k = int(r, 0, 2);
      o.price = k === 0 ? int(r, 112, 189) : k === 1 ? 100 * int(r, 1, 2) + int(r, 2, 9) : 10 * int(r, 12, 24);
    } else if (level === 4) {                                  // 估一估：带哪个钱袋
      const base = pick(r, [20, 30, 40, 50, 60, 70, 80, 90, 100, 200]);
      o.kind = 'purse';
      o.price = base + pick(r, [-3, -2, -1, 1, 2, 3]);
      o.count = base >= 100 ? int(r, 2, 4) : int(r, 3, 7);
      o.base = base;
      const est = base * o.count, step = est >= 300 ? 100 : 50, off = int(r, -1, 0);
      o.purses = [0, 1, 2].map(i => est + (off + i) * step);
    } else if (level === 5) {                                  // 乘加
      o.count = int(r, 2, 5); o.price = int(r, 24, 68);
      o.extra = { kind: 'plus', good: other(), amount: int(r, 15, 95) };
    } else if (int(r, 0, 1)) {                                 // 乘减：优惠券
      o.count = int(r, 2, 4); o.price = int(r, 105, 160);
      o.extra = { kind: 'coupon', amount: 10 * int(r, 2, 6) };
    } else {                                                   // 括号：礼盒里有两样
      o.count = int(r, 2, 4); o.price = int(r, 22, 58);
      o.extra = { kind: 'set', good: other(), amount: int(r, 12, 38) };
    }
    o.total = payTotal(o);
    if (o.kind === 'purse') o.best = Math.min.apply(null, o.purses.filter(p => p >= o.total));
    return o;
  }
  /* paid：柜台上放的金币总数；估算关里是选中的钱袋 */
  function judgePay(o, paid) {
    if (!paid) return { ok: false, why: 'empty' };
    if (o.kind === 'purse') {
      if (paid < o.total) return { ok: false, why: 'small' };
      if (paid > o.best) return { ok: false, why: 'big' };
      return { ok: true };
    }
    if (paid === o.total) return { ok: true };
    return { ok: false, why: paid > o.total ? 'more' : 'less' };
  }

  /* ───────── 装车送货：吨和千克 ───────── */
  const CRATES = [
    { id: 'barrel', name: '大桶', kg: 500, e: '🛢️' }, { id: 'box', name: '木箱', kg: 200, e: '📦' },
    { id: 'basket', name: '竹筐', kg: 100, e: '🧺' }, { id: 'bag', name: '小布袋', kg: 50, e: '👝' }
  ];
  const CRATE = Object.fromEntries(CRATES.map(c => [c.id, c]));
  const TRUCK_LEVELS = 4, TRUCK_MAX = 4000;

  function tonLabel(kg, style) {
    if (style === 'kg') return kg + ' 千克';
    const t = Math.floor(kg / 1000), rest = kg % 1000;
    return [t ? t + ' 吨' : '', rest ? rest + ' 千克' : ''].filter(Boolean).join(' ');
  }
  function parseTon(label) {
    let kg = 0;
    const t = /(\d+)\s*吨/.exec(label); if (t) kg += 1000 * +t[1];
    const k = /(\d+)\s*千克/.exec(label); if (k) kg += +k[1];
    return kg;
  }
  function truckOrder(level, r) {
    level = clamp(level, 1, TRUCK_LEVELS);
    let target, style = 't', rule = null;
    if (level === 1) target = 1000;                                              // 1 吨 = 1000 千克
    else if (level === 2) target = pick(r, [1500, 2000, 2500, 3000]);            // 几吨几百千克
    else if (level === 3) {                                                      // 只说千克，而且只装一种
      const c = pick(r, CRATES.filter(x => x.kg >= 200));
      target = c.kg === 500 ? 500 * int(r, 3, 8) : 1000 * int(r, 1, 2);
      style = 'kg'; rule = { kind: 'only', crate: c.id };
    } else {                                                                     // 带零头，还要装 3 种以上
      target = 1000 * int(r, 1, 2) + 50 * (2 * int(r, 1, 9) + 1);
      rule = { kind: 'kinds', min: 3 };
    }
    return { target, style, rule, label: tonLabel(target, style) };
  }
  function truckTotal(counts) { return CRATES.reduce((s, c) => s + c.kg * (counts[c.id] || 0), 0); }
  function judgeTruck(o, counts) {
    const total = truckTotal(counts), diff = total - o.target;
    const used = CRATES.filter(c => (counts[c.id] || 0) > 0).map(c => c.id);
    let ruleOk = true;
    if (o.rule && o.rule.kind === 'only') ruleOk = used.length === 1 && used[0] === o.rule.crate;
    if (o.rule && o.rule.kind === 'kinds') ruleOk = used.length >= o.rule.min;
    const why = !total ? 'empty' : diff < 0 ? 'light' : diff > 0 ? 'heavy' : !ruleOk ? 'rule' : null;
    return { ok: !why, why, total, diff, ruleOk };
  }
  function truckSolution(o) {
    if (o.rule && o.rule.kind === 'only') return { [o.rule.crate]: o.target / CRATE[o.rule.crate].kg };
    if (o.rule && o.rule.kind === 'kinds') {                 // 先放 1 小袋、1 筐、1 箱，剩下的用筐和桶凑
      const sol = { bag: 1, basket: 1, box: 1 }; let left = o.target - 350;
      sol.barrel = Math.floor(left / 500); left -= sol.barrel * 500;
      sol.basket += Math.floor(left / 100);
      if (!sol.barrel) delete sol.barrel;
      return sol;
    }
    const sol = { barrel: Math.floor(o.target / 500) }, left = o.target % 500;
    if (left) sol.basket = left / 100;
    return sol;
  }

  return {
    makeRng, clamp,
    CUTS, OPT, CAKE_LEVELS, cakeOrder, cakeTarget, judgeCake,
    SCALE_MAX, SCALE_TOL, SCALE_LEVELS, INGREDIENTS, massLabel, parseMass, scaleOrder, judgeScale,
    BEADS, BEAD, BRACELET_TOL, BRACELET_LEVELS, BRACELET_MAX_MM, lengthLabel, parseLength,
    braceletOrder, braceletTotal, judgeBracelet, braceletSolution,
    OUTFIT_MAX, OUTFIT_LEVELS, outfitCost, outfitBest, outfitOrder, judgeOutfit,
    PAY_LEVELS, GOODS, GOOD, payTotal, payOrder, judgePay,
    CRATES, CRATE, TRUCK_LEVELS, TRUCK_MAX, tonLabel, parseTon, truckOrder, truckTotal, judgeTruck, truckSolution
  };
});
