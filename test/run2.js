/* 彩虹谷 · 规则自动校验：node test/run2.js */
const R = require('../v2/rules.js'), L = require('../js/logic.js');
let pass = 0; const fail = [];
const ok = (c, m) => { if (c) pass++; else if (fail.length < 20) fail.push(m); };

// 好感
ok(R.heartsOf(0) === 0 && R.heartsOf(2) === 0 && R.heartsOf(3) === 1 && R.heartsOf(13) === 2 && R.heartsOf(14) === 3 && R.heartsOf(999) === 5, '心的颗数');
for (let p = 0; p < 40; p++) { const n = R.nextAt(p); ok(n === null ? R.heartsOf(p) === 5 : n > p && R.heartsOf(n) === R.heartsOf(p) + 1, '下一颗心 ' + p); }
const bear = { love: ['cake'], like: ['berry', 'bread'] };
ok(R.taste(bear, 'cake') === 'love' && R.taste(bear, 'berry') === 'like' && R.taste(bear, 'shell') === 'ok', '喜好');

// 摆摊
for (let seed = 1; seed <= 4000; seed++) {
  const rng = L.makeRng(seed), g = L.makeRng(seed * 31 + 7);
  const ids = ['bread', 'cake', 'bracelet', 'dress'].slice(0, 1 + Math.floor(g() * 4));
  const stock = ids.map(id => { const base = 5 + Math.floor(g() * 25); return { id, base, n: Math.floor(g() * 6), price: 1 + Math.floor(g() * R.priceMax(base)) }; });
  const visitors = R.visitorsFor(Math.floor(g() * 30));
  const d = R.stallDay(rng, stock, visitors), tag = '摆摊 ' + seed;
  ok(d.visits.length === visitors && visitors >= 6 && visitors <= 10, tag + ' 客人数');
  let rev = 0;
  stock.forEach(s => {
    ok(d.sold[s.id] >= 0 && d.sold[s.id] <= s.n, tag + ' 卖的不超过摆的');
    ok(d.sold[s.id] === d.visits.filter(v => v.id === s.id && v.bought).length, tag + ' 卖出数对得上');
    rev += d.sold[s.id] * s.price;
  });
  ok(d.revenue === rev, tag + ' 收入 = 个数 × 价钱 的和');
  ok(d.lines.every(l => l.sum === l.n * l.price && l.n > 0), tag + ' 每行算式');
  d.visits.forEach(v => { if (v.id) ok(v.bought === (v.price <= v.wtp), tag + ' 标价不超过心里价才买'); });
  // 同一批客人：标价全都改成 1，卖出的总数不会变少
  const cheap = R.stallDay(L.makeRng(seed), stock.map(s => Object.assign({}, s, { price: 1 })), visitors);
  const tot = o => Object.keys(o).reduce((a, k) => a + o[k], 0);
  const all = stock.reduce((a, s) => a + s.n, 0);
  ok(tot(cheap.sold) === Math.min(visitors, all) && tot(d.sold) <= tot(cheap.sold), tag + ' 标价 1 时来一位卖一个，而且不比原来卖得少');
}
const eq = (a, b, m) => ok(a === b, m + '（得到 ' + a + '，应该是 ' + b + '）');
/* ───── 难度阶梯和小故事（v2/quests.js） ───── */
{
  const Logic = require('../js/logic.js'), Q = require('../v2/quests.js');
  const strip = t => t.replace(/<[^>]+>/g, '');
  const OPS = { '×': (a, b) => a * b, '+': (a, b) => a + b, '−': (a, b) => a - b, '÷': (a, b) => a / b };
  const solveOk = {
    scale: o => Logic.judgeScale(o, o.grams).ok && !Logic.judgeScale(o, 0).ok && o.grams % 50 === 0 && o.grams <= 2900,
    cake: o => o.type !== 'exact' || (Logic.judgeCake(o, o.d, o.n, 0).ok && !Logic.judgeCake(o, o.d, 0, 0).ok && o.n >= 1 && o.n < o.d && o.d <= 10),
    bracelet: o => Logic.judgeBracelet(o, Logic.braceletSolution(o)).ok && !Logic.judgeBracelet(o, {}).ok && o.wrist >= 110 && o.wrist <= 175,
    outfit: o => { const b = Logic.outfitBest(o.days, o.priceTop, o.priceSkirt); return Logic.judgeOutfit(o, b.tops, b.skirts).ok && !Logic.judgeOutfit(o, 1, 1).ok && o.days <= 25; },
    pay: o => Logic.judgePay(o, o.kind === 'purse' ? o.best : o.total).ok && !Logic.judgePay(o, 0).ok && o.total > 0 && o.total < 10000,
    truck: o => Logic.judgeTruck(o, Logic.truckSolution(o)).ok && !Logic.judgeTruck(o, {}).ok && o.target <= Logic.TRUCK_MAX
  };
  const answer = { scale: o => o.grams, pay: o => o.total, truck: o => o.target, bracelet: o => /（毫米）/.test(o.work[o.work.length - 1]) ? o.wrist : o.wrist / 10, outfit: o => o.days };
  Object.keys(Q.MAX).forEach(act => {
    eq(Q.STEPS[act].length, Q.MAX[act], act + ' 每一级都写了步数');
    for (let lv = 1; lv <= Q.MAX[act]; lv++) for (let k = 0; k < 400; k++) {
      const o = Q.gen(act, lv, Logic.makeRng(9000 + k * 131 + lv * 7)), tag = act + ' 第' + lv + '级 ' + JSON.stringify(o).slice(0, 160);
      ok(solveOk[act](o), '示范做法能过、空着不能过：' + tag);
      if (lv <= Q.BASE[act]) { ok(!o.story || (o.kind === 'samed' && o.work.length === 1), '前几级是直接动手（同分母比大小这种一步小题除外）：' + tag); continue; }
      ok(o.story && o.say && o.hint && o.work.length >= 1 && o.work.length <= 3, '小故事最多三步：' + tag);
      eq(o.work.length, Q.STEPS[act][lv - 1], '步数和写的一样：' + tag);
      ok(!/undefined|NaN|null/.test(o.story + o.say + o.hint + o.work.join('')), '没有坏字：' + tag);
      ok(/？/.test(o.say) && /？/.test(o.story), '题目里有问句，孩子知道要交什么（评审发现过没问句的题）：' + tag);
      /* 每一步的算式都要算得对 */
      let last = null;
      o.work.forEach(w => {
        if (/frac/.test(w)) return;
        const m = /(\d+) ([×+−÷]) (\d+) = (\d+)/.exec(strip(w));
        if (!m) return;
        eq(OPS[m[2]](+m[1], +m[3]), +m[4], '算式对：' + strip(w));
        last = +m[4];
      });
      if (act === 'cake') {
        ok(/frac/.test(o.work[o.work.length - 1]) && o.work[o.work.length - 1].indexOf('<b>' + o.n + '</b><b>' + o.d + '</b>') >= 0, '最后一步就是要装盘的分数：' + tag);
      } else if (act === 'outfit') {
        const m = /= (\d+)（套）/.exec(o.work[o.work.length - 2]);
        eq(m && +m[1], o.days, '算出来的套数就是要配的套数：' + tag);
      } else eq(last, answer[act](o), '最后一步算出来的就是要交的数：' + tag);
    }
  });
}

/* ───── 游乐场出题（v2/games2.js） ───── */
{
  const P = require('../v2/games2.js'), Logic = require('../js/logic.js');
  for (let k = 0; k < 60; k++) [[4, 2, 2, 6], [4, 2, 2, 8], [6, 3, 2, 14], [6, 3, 2, 20]].forEach(c => {
    const s = P.sudoku(Logic.makeRng(500 + k * 17 + c[3]), c[0], c[1], c[2], c[3]), tag = '数独 ' + c.join('×') + ' #' + k;
    ok(s.puzzle.every((v, i) => v === 0 || v === s.sol[i]), tag + ' 给出的格子和答案一致');
    ok(s.puzzle.some(v => v === 0), tag + ' 有空格');
    ok(s.count(s.puzzle.slice()) === 1, tag + ' 只有一种填法');
    ok(s.sol.every((v, i) => { const g = s.sol.slice(); g[i] = 0; return s.fits(g, i, v); }), tag + ' 答案每行每列每框不重样');
  });
  for (let k = 0; k < 300; k++) [[4, 4], [5, 5], [6, 5]].forEach(c => {
    const need = Math.floor(c[0] * c[1] * 0.72), p = P.path(Logic.makeRng(700 + k * 13 + c[0]), c[0], c[1], need), tag = '一笔画 ' + c.join('×') + ' #' + k;
    ok(p.cells.length >= need, tag + ' 够长（' + p.cells.length + '）');
    ok(new Set(p.cells).size === p.cells.length, tag + ' 不重复');
    ok(p.cells.every((c2, i) => i === 0 || p.near(p.cells[i - 1], c2)), tag + ' 每一步都相邻，所以一定走得通');
  });
}

/* ───── 动手题、应用题交替出现（试玩评审发现：原来应用题在第一幕几乎玩不到） ───── */
{
  const Q = require('../v2/quests.js');
  Object.keys(Q.MAX).forEach(act => {
    const O = Q.ORDER[act];
    eq(O.slice().sort((a, b) => a - b).join(), Array.from({ length: Q.MAX[act] }, (_, i) => i + 1).join(), act + ' 每一级都排到了、没有重复');
    const think = l => l > Q.BASE[act] || Q.STEPS[act][l - 1] > 1, story = O.filter(think), base = O.filter(l => !think(l));
    ok(base.every((l, i) => !i || l > base[i - 1]), act + ' 动手题由易到难');
    ok(story.every((l, i) => !i || Q.STEPS[act][l - 1] >= Q.STEPS[act][story[i - 1] - 1] && l > story[i - 1]), act + ' 应用题由易到难');
    /* 应用题要早点出现，但不能早于它要用到的知识（评审：分数应用题要先学加减，所以 cake 排在后面） */
    if (act !== 'cake') ok(O.slice(0, 3).some(l => l > Q.BASE[act] || Q.STEPS[act][l - 1] > 1), act + ' 第 3 级以内就有要想几步的题');
    else ok(O.indexOf(Q.BASE[act] + 1) > O.indexOf(Q.BASE[act]), 'cake 分数应用题排在加减法之后');
    ok(Q.stepsAt(act, Q.MAX[act]) === 3 || act === 'outfit' || act === 'pay', act + ' 最高级是 3 步题');
  });
}

/* 评审第二轮：称重排在第 3 级的应用题只出整百克、不到 1 千克 */
{ const L = require('../js/logic.js'); const Qx = require('../v2/quests.js'); const lv = Qx.ORDER.scale.indexOf(5) + 1;
  for (let k = 0; k < 2000; k++) { const o = Qx.genAt('scale', lv, L.makeRng(k * 17 + 3)); ok(o.grams < 1000 && o.grams % 100 === 0, '称重第 ' + lv + ' 级要读半格或超过 1 千克：' + o.grams); } }
/* 先选算式（运算顺序、括号）：正确的那个算出来要等于总价，另外两个不等于 */
{ const L = require('../js/logic.js'); const Qx = require('../v2/quests.js'); let seen = 0;
  { let seen = 0; for (let k = 0; k < 4000; k++) { const o = Qx.gen('cake', 3, L.makeRng(k * 17 + 3)); if (o.kind !== 'samed') continue; seen++; ok(o.exprs.length === 2 && o.exprs[o.exprAns] === (+o.story.match(/小鹿要[^0-9]*(\d+)/)[1] > +o.story.match(/小熊要[^0-9]*(\d+)/)[1] ? '小鹿要得多' : '小熊要得多'), '谁要得多答案不对 ' + o.story);
  const m = o.say.match(/(\d+)分之(\d+)，小鹿要(\d+)分之(\d+)/); ok(m && m[1] === m[3] && +m[1] === o.d && o.n === Math.max(+m[2], +m[4]) && m[2] !== m[4] && o.n < o.d, '同分母比大小算错：' + o.say); }
  ok(seen > 500, '同分母比大小出现太少：' + seen); }
for (let k = 0; k < 4000; k++) { for (let lv = 1; lv <= Qx.MAX.pay; lv++) { const o = Qx.genAt('pay', lv, L.makeRng(k * 131 + lv)); if (!o.exprs) continue; seen++;
    const val = t => Function('return ' + t.replace(/×/g, '*').replace(/−/g, '-'))();
    ok(o.exprs.length === 3 && val(o.exprs[o.exprAns]) === o.total && o.exprs.filter((t, i) => i !== o.exprAns).every(t => val(t) !== o.total), '选算式不对：' + JSON.stringify(o.exprs)); } }
  ok(seen > 100, '选算式的题没出现'); }
console.log('通过 ' + pass + ' 项，失败 ' + fail.length + ' 项'); fail.forEach(f => 
console.log('  ✗ ' + f));
process.exit(fail.length ? 1 : 0);
