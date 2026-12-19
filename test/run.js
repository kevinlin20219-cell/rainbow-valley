/* 自动校验：每种玩法随机出几千张订单，检查
 *   1) 订单不超纲（分母、数的范围）
 *   2) 订单一定做得出来
 *   3) 正确做法会被判对，错误做法会被判错
 * 运行：node test/run.js
 */
const L = require('../js/logic.js');

let pass = 0, fail = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) pass++;
  else { fail++; if (failures.length < 20) failures.push(name + (detail ? '  →  ' + JSON.stringify(detail) : '')); }
}
const N = 1500;

/* ── 切蛋糕 ── */
for (let level = 1; level <= L.CAKE_LEVELS; level++) for (let i = 0; i < N; i++) {
  const o = L.cakeOrder(level, L.makeRng(level * 100000 + i));
  check('蛋糕：分母在课本范围内', L.CUTS.includes(o.d) && o.d <= 10, o);
  if (o.type === 'exact' || o.type === 'rest') {
    check('蛋糕：分子合法', o.n >= 1 && o.n < o.d, o);
    const t = L.cakeTarget(o, 0);
    check('蛋糕：目标是真分数', t.n >= 1 && t.n < t.d, o);
    check('蛋糕：标准做法判对', L.judgeCake(o, t.d, t.n, 0).ok === true, o);
    check('蛋糕：多拿一份判多', L.judgeCake(o, t.d, t.n + 1, 0).why === 'more', o);
    if (t.n > 1) check('蛋糕：少拿一份判少', L.judgeCake(o, t.d, t.n - 1, 0).why === 'less', o);
    check('蛋糕：空盘不算', L.judgeCake(o, t.d, 0, 0).why === 'empty', o);
    // 分量相同的另一种切法也应判对（例如 1/2 = 2/4）
    for (const c of L.CUTS) if ((t.n * c) % t.d === 0 && c !== t.d) {
      check('蛋糕：等量切法判对', L.judgeCake(o, c, (t.n * c) / t.d, 0).ok === true, { o, c });
    }
  } else if (o.type === 'bigger') {
    const smaller = L.CUTS.filter(c => c < o.d);
    check('蛋糕：比大小有解', smaller.length > 0, o);
    for (const c of smaller) check('蛋糕：切得少一块更大', L.judgeCake(o, c, 1).ok === true, { o, c });
    check('蛋糕：一样大判错', L.judgeCake(o, o.d, 1).why === 'same', o);
    for (const c of L.CUTS.filter(c => c > o.d)) check('蛋糕：更小判错', L.judgeCake(o, c, 1).why === 'smaller', { o, c });
    check('蛋糕：只能一块', L.judgeCake(o, 2, 2).why === 'onepiece', o);
  } else {
    const [a, b] = o.parts;
    check('蛋糕：两位客人拿完还有剩', a >= 1 && b >= 1 && a + b < o.d, o);
    check('蛋糕：第一位判对', L.judgeCake(o, o.d, a, 0).ok === true, o);
    check('蛋糕：第二位判对', L.judgeCake(o, o.d, b, 1).ok === true, o);
  }
}

/* ── 称配料 ── */
for (let level = 1; level <= L.SCALE_LEVELS; level++) for (let i = 0; i < N; i++) {
  const o = L.scaleOrder(level, L.makeRng(level * 100000 + i));
  check('称重：在秤的量程内', o.grams > 0 && o.grams < L.SCALE_MAX, o);
  check('称重：是 50 克的整数倍', o.grams % 50 === 0, o);
  check('称重：文字和克数一致', L.parseMass(o.label) === o.grams, o);
  check('称重：正好判对', L.judgeScale(o, o.grams).ok === true, o);
  check('称重：差 10 克算对', L.judgeScale(o, o.grams + 10).ok === true, o);
  check('称重：多 50 克判多', L.judgeScale(o, o.grams + 50).why === 'more', o);
  check('称重：少 50 克判少', L.judgeScale(o, o.grams - 50).why === 'less', o);
}

/* ── 串手链 ── */
for (let level = 1; level <= L.BRACELET_LEVELS; level++) for (let i = 0; i < N; i++) {
  const o = L.braceletOrder(level, L.makeRng(level * 100000 + i));
  check('手链：手腕长度合理', o.wrist >= 110 && o.wrist <= 172, o);
  check('手链：串得下', o.wrist + L.BRACELET_TOL <= L.BRACELET_MAX_MM, o);
  check('手链：文字和毫米数一致', L.parseLength(o.label) === o.wrist, o);
  const sol = L.braceletSolution(o);
  check('手链：解法里颗数是整数', Object.values(sol).every(v => Number.isInteger(v) && v > 0), { o, sol });
  check('手链：有解且判对', L.judgeBracelet(o, sol).ok === true, { o, sol });
  check('手链：空线不算', L.judgeBracelet(o, {}).why === 'empty', o);
  const longer = Object.assign({}, sol); const k = Object.keys(sol)[0]; longer[k] += 2;
  check('手链：多两颗判错', L.judgeBracelet(o, longer).ok === false, { o, longer });
  const shorter = Object.assign({}, sol); shorter[k] -= 1;
  check('手链：少一颗判错', L.judgeBracelet(o, shorter).ok === false, { o, shorter });
  if (o.rule && o.rule.kind === 'only') {
    const other = L.BEADS.find(b => b.id !== o.rule.bead && o.wrist % b.mm === 0);
    if (other) check('手链：用错珠子判错', L.judgeBracelet(o, { [other.id]: o.wrist / other.mm }).why === 'rule', o);
  }
  if (o.rule && o.rule.kind === 'colors') {
    check('手链：只用一种颜色判错', L.judgeBracelet(o, { pearl: o.wrist / 10 }).why === 'rule', o);
  }
}

/* ── 配衣橱 ── */
for (let level = 1; level <= L.OUTFIT_LEVELS; level++) for (let i = 0; i < N; i++) {
  const o = L.outfitOrder(level, L.makeRng(level * 100000 + i));
  const best = L.outfitBest(o.days, o.priceTop, o.priceSkirt);
  check('衣橱：天数配得出来', best && best.tops <= L.OUTFIT_MAX && best.skirts <= L.OUTFIT_MAX, o);
  check('衣橱：金币够用', o.coins >= best.cost, o);
  const j = L.judgeOutfit(o, best.tops, best.skirts);
  check('衣橱：最省做法判对且最省', j.ok === true && j.thrifty === true, o);
  check('衣橱：只有 1 件配 1 条判不够', L.judgeOutfit(o, 1, 1).why === 'few', o);
  // 穷举所有买法，和判定逐一对照
  for (let t = 1; t <= L.OUTFIT_MAX; t++) for (let s = 1; s <= L.OUTFIT_MAX; s++) {
    const jj = L.judgeOutfit(o, t, s);
    const cost = (t - 1) * o.priceTop + (s - 1) * o.priceSkirt;
    const expect = cost <= o.coins && t * s >= o.days;
    if (jj.ok !== expect) check('衣橱：穷举对照', false, { o, t, s });
    if (jj.ok && cost < o.bestCost) check('衣橱：没有比“最省”更省的', false, { o, t, s });
  }
  pass++;
}

/* ── 集市进货 ── */
for (let level = 1; level <= L.PAY_LEVELS; level++) for (let i = 0; i < N; i++) {
  const o = L.payOrder(level, L.makeRng(level * 100000 + i));
  check('进货：一位数的件数', o.count >= 2 && o.count <= 9, o);
  check('进货：价钱是两位或三位数', o.price >= 10 && o.price <= 999, o);
  check('进货：总价在万以内', o.total > 0 && o.total < 10000, o);
  check('进货：总价和算式一致', o.total === L.payTotal(o), o);
  if (level === 1) check('进货：第 1 级不进位', (o.price % 10) * o.count < 10 && Math.floor(o.price / 10) * o.count < 10, o);
  if (level === 2) check('进货：第 2 级要进位', (o.price % 10) * o.count >= 10, o);
  if (level <= 3) check('进货：就是 价钱×件数', o.total === o.price * o.count && !o.extra, o);
  if (o.extra && o.extra.kind === 'plus') check('进货：先乘后加', o.total === o.price * o.count + o.extra.amount, o);
  if (o.extra && o.extra.kind === 'coupon') check('进货：先乘后减，减完还是正数', o.total === o.price * o.count - o.extra.amount && o.total > 0, o);
  if (o.extra && o.extra.kind === 'set') check('进货：括号先算', o.total === (o.price + o.extra.amount) * o.count, o);
  if (o.kind === 'purse') {
    check('估算：三个钱袋从小到大', o.purses.length === 3 && o.purses[0] < o.purses[1] && o.purses[1] < o.purses[2] && o.purses[0] > 0, o);
    check('估算：有一个正好合适的钱袋', o.purses.includes(o.best) && o.best >= o.total, o);
    check('估算：价钱不是整十数，离整十数不超过 3', o.price % 10 !== 0 && Math.abs(o.price - o.base) <= 3, o);
    check('估算：估出来的数就在钱袋里', o.purses.includes(o.base * o.count), o);
    for (const p of o.purses) {
      const j = L.judgePay(o, p), expect = p < o.total ? 'small' : p > o.best ? 'big' : null;
      check('估算：三个钱袋逐一对照', expect ? j.why === expect : j.ok === true, { o, p });
    }
  } else {
    check('进货：正好判对', L.judgePay(o, o.total).ok === true, o);
    check('进货：多 1 判多', L.judgePay(o, o.total + 1).why === 'more', o);
    check('进货：少 1 判少', L.judgePay(o, o.total - 1).why === 'less', o);
    check('进货：没付钱不算', L.judgePay(o, 0).why === 'empty', o);
    if (o.extra) check('进货：顺序算错的结果判错', L.judgePay(o, o.extra.kind === 'set' ? o.price + o.extra.amount * o.count : (o.price + (o.extra.kind === 'plus' ? o.extra.amount : -o.extra.amount)) * o.count).ok === false, o);
  }
}

/* ── 装车送货 ── */
for (let level = 1; level <= L.TRUCK_LEVELS; level++) for (let i = 0; i < N; i++) {
  const o = L.truckOrder(level, L.makeRng(level * 100000 + i));
  check('装车：不超过车的载重', o.target > 0 && o.target <= L.TRUCK_MAX, o);
  check('装车：是 50 千克的整数倍', o.target % 50 === 0, o);
  check('装车：文字和千克数一致', L.parseTon(o.label) === o.target, o);
  const sol = L.truckSolution(o);
  check('装车：解法里件数是正整数', Object.values(sol).every(v => Number.isInteger(v) && v > 0), { o, sol });
  check('装车：一种货最多点 12 下', Object.values(sol).every(v => v <= 12), { o, sol });
  check('装车：有解且判对', L.judgeTruck(o, sol).ok === true, { o, sol });
  check('装车：空车不算', L.judgeTruck(o, {}).why === 'empty', o);
  const k = Object.keys(sol)[0];
  const more = Object.assign({}, sol); more[k] += 1;
  check('装车：多装一件判超重', L.judgeTruck(o, more).why === 'heavy', { o, more });
  const less = Object.assign({}, sol); less[k] -= 1;
  check('装车：少装一件判错', L.judgeTruck(o, less).ok === false, { o, less });
  if (o.rule && o.rule.kind === 'only') check('装车：换一种货判错', L.judgeTruck(o, { basket: o.target / 100 }).why === 'rule', o);
  if (o.rule && o.rule.kind === 'kinds') check('装车：只装两种判错', L.judgeTruck(o, { bag: 1, basket: (o.target - 50) / 100 }).why === 'rule', o);
}

console.log(`通过 ${pass} 项，失败 ${fail} 项`);
if (fail) { console.log('失败示例：\n  ' + failures.join('\n  ')); process.exit(1); }
