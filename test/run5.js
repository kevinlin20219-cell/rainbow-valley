/* 彩虹谷 · 补上册五个新玩法：每级出 3000 张题，逐张检查出得对、判得对 */
const U = require('../v2/up.js'), { makeRng } = require('../js/logic.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; if (fail < 30) console.log('✗', m); } };
const r = makeRng(20261219);
const N = 3000;
for (let lv = 1; lv <= U.MAX.berries; lv++) for (let i = 0; i < N; i++) {
  const o = U.gen('berries', lv, r), t = JSON.stringify(o);
  ok(o.d >= 2 && o.d <= 9 && o.T % o.d === 0 && o.n >= 1 && o.n < o.d + (lv === 1 ? 0 : 0) && o.T <= 27, '分草莓数不对 ' + t);
  ok(U.judgeBerries(o, o.d, o.n).ok && U.judgeBerries(o, o.d, o.n).got === o.T / o.d * o.n, '正确答案判错 ' + t);
  ok(!U.judgeBerries(o, o.d, o.n + 1).ok && !U.judgeBerries(o, o.d, o.n - 1).ok, '多拿少拿没判错 ' + t);
  for (let p = 2; p <= 9; p++) if (p !== o.d) ok(!U.judgeBerries(o, p, Math.round(o.n * p / o.d)).ok, '没平均分成 ' + o.d + ' 份也算对 ' + t);
  if (o.rest) ok(o.n === o.d - o.a && o.a >= 1, '剩下的份数不对 ' + t);
  ok(lv !== 3 || [7, 8, 9].indexOf(o.d) >= 0, '第 3 级分母不是 7、8、9 ' + t);
}
for (let lv = 1; lv <= U.MAX.boat; lv++) for (let i = 0; i < N; i++) {
  const o = U.gen('boat', lv, r), t = JSON.stringify(o);
  if (o.kind === 'unit') continue;   // 选单位另在 run8 里查
  ok(o.W > 0 && o.W <= 900, '重量太大 ' + t);
  if (o.mode === 'boat') { ok(U.canMake(o.W, o.stones), '石头凑不出 ' + t); ok(U.judgeBoat(o, o.W, o.W).ok, '对的判错 ' + t); ok(U.judgeBoat(o, o.W - 10, o.W).why === 'low', '水面没到线 ' + t); ok(U.judgeBoat(o, o.W, o.W + 1).why === 'vmore', '说多了 ' + t); }
  if (o.mode === 'batch') { ok(o.parts.reduce((a, b) => a + b, 0) === o.W && o.parts.length <= 3, '几批加起来不对 ' + t); ok(U.judgeBoat(o, o.W, o.W).ok, '对的判错 ' + t); }
  if (o.mode === 'swap') { ok(o.W === o.a * o.b * o.c && o.W <= 160, '等量代换算错 ' + t); ok(U.judgeBoat(o, 0, o.W).ok && !U.judgeBoat(o, 0, o.b * o.c).ok, '判错 ' + t); }
  ok(U.STEPS.boat[lv - 1] <= 3, '超过三步');
}
for (let lv = 1; lv <= U.MAX.pairs; lv++) for (let i = 0; i < N; i++) {
  const o = U.gen('pairs', lv, r), t = JSON.stringify(o), all = U.allPairs(o);
  ok(all.length === o.total, '一共几种不对 ' + t + ' ' + all);
  ok(U.judgePairs(o, all).ok, '全找到却判错 ' + t);
  ok(U.judgePairs(o, all.slice(1)).why === 'miss' && U.judgePairs(o, all.slice(1)).miss === 1, '漏了没发现 ' + t);
  if (o.kind === 'digits') { ok(all.every(k => k[0] !== '0' && k[0] !== k[1]), '有 0 开头或重复数字 ' + t); ok(new Set(o.ds).size === 3, '数字卡重复 ' + t); }
  else ok(new Set(o.who).size === o.who.length, '小伙伴重复 ' + t);
}
ok(U.VALID.length === 11, '正方体展开图应该有 11 种，找到 ' + U.VALID.length);
U.VALID.forEach(v => ok(U.foldNet(v).ok, '展开图折不成 ' + JSON.stringify(v)));
U.BAD.forEach(v => ok(!U.foldNet(v).ok && U.foldNet(v).connected && v.length === 6, '“折不成”的那张其实能折 ' + JSON.stringify(v)));
ok(!U.foldNet([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]).ok, '一长条居然能折');
ok(!U.foldNet([[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [2, 2]]).ok, '田字格居然能折');
for (let lv = 1; lv <= U.MAX.nets; lv++) for (let i = 0; i < N; i++) {
  const o = U.gen('nets', lv, r), t = JSON.stringify(o).slice(0, 200);
  if (o.kind === 'view') {
    const k = x => JSON.stringify(x);
    ok(k(o.v.front) !== k(o.v.side) && k(o.v.front) !== k(o.v.top) && k(o.v.side) !== k(o.v.top), '三面看到的有一样的 ' + t);
    ok(JSON.stringify(U.views(o.cubes)) === JSON.stringify(o.v), '看到的样子没算对 ' + t);
    ok(U.judgeNets(o, o.ask).ok && ['front', 'top', 'side'].filter(a => a !== o.ask).every(a => !U.judgeNets(o, a).ok), '判错 ' + t);
    ok(o.cubes.every(c => c[2] >= 1 && c[2] <= 2), '叠太高 ' + t);
  }
  if (o.kind === 'pick') { const fold = o.opts.map(x => U.foldNet(x).ok); ok(fold.filter(Boolean).length === 1 && fold[o.ans], '三张里能折的不止一张或答案不对 ' + t); ok(U.judgeNets(o, o.ans).ok, '判错 ' + t); }
  if (o.kind === 'fill') { const a = U.fillAnswers(o); ok(a.length >= 1, '补哪儿都折不成 ' + t); ok(o.cells.length === 5 && o.cells.every(c => c[0] >= 0 && c[0] < o.W && c[1] >= 0 && c[1] < o.H), '格子出界 ' + t); a.forEach(p => ok(U.judgeNets(o, p).ok, '答案判错 ' + t)); }
}
for (let lv = 1; lv <= U.MAX.lines; lv++) for (let i = 0; i < N; i++) {
  const o = U.gen('lines', lv, r), t = JSON.stringify(o);
  if (o.kind === 'name') { ok(U.judgeLines(o, o.ask).ok && o.order.filter(x => x !== o.ask).every(x => !U.judgeLines(o, x).ok), '认线判错 ' + t); }
  if (o.kind === 'draw') {
    ok(o.p !== o.q && U.PTS[o.p] && U.PTS[o.q], '点不对 ' + t);
    ok(U.judgeLines(o, o.p, o.q, o.t).ok, '画对判错 ' + t);
    ok(U.judgeLines(o, o.q, o.p, o.t).ok === (o.t !== 'ray'), '射线方向判断不对 ' + t);
    ['seg', 'ray', 'line'].filter(x => x !== o.t).forEach(x => ok(!U.judgeLines(o, o.p, o.q, x).ok, '工具选错也算对 ' + t));
  }
  if (o.kind === 'count') { ok(o.total === o.n * (o.n - 1) / 2, '彩带条数不对 ' + t); const all = []; for (let a = 0; a < o.n; a++) for (let b = a + 1; b < o.n; b++) all.push(a + '-' + b); ok(U.judgeLines(o, all).ok && !U.judgeLines(o, all.slice(1)).ok, '判错 ' + t); }
  if (o.kind === 'short') ok(U.judgeLines(o, o.ans).ok && !U.judgeLines(o, (o.ans + 1) % 3).ok, '最短路判错 ' + t);
  if (o.kind === 'angle') {
    ok(U.angleType(U.angleAnswer(o.want)) === o.want && U.judgeLines(o, U.angleAnswer(o.want)).ok, '示范的角不对 ' + t);
    ['right', 'acute', 'obtuse'].filter(x => x !== o.want).forEach(x => ok(!U.judgeLines(o, U.angleAnswer(x)).ok, '别的角也判对 ' + t));
    ok(!U.judgeLines(o, { v: [1, 1], a: [3, 1], b: [5, 1] }).ok && !U.judgeLines(o, null).ok, '直线或空着判成角 ' + t);
  }
}
['berries', 'boat', 'pairs', 'nets', 'lines'].forEach(a => { for (let lv = 1; lv <= U.MAX[a]; lv++) { const o = U.gen(a, lv, r), tp = U.tips(a, o); ok(tp.length === 2 && tp.every(x => x && x.length > 4), a + ' 提示缺 ' + lv); ok(U.learn(a, o).length > 4, a + ' 小发现缺 ' + lv); } });
console.log('补上册五个新玩法：通过 ' + pass + ' 项，失败 ' + fail + ' 项');
process.exitCode = fail ? 1 : 0;
