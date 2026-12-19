/* 彩虹谷 · 评审补的五个小知识点：选单位、展开图相对的面、数角、尺子上的小数、最省钱 */
const U = require('../v2/up.js'), D = require('../v2/down.js'), Q = require('../v2/quests.js'), { makeRng } = require('../js/logic.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; if (fail < 30) console.log('✗', m); } };
const r = makeRng(20261219), N = 4000, seen = {};
/* 1 选单位：三行单位各不相同、答案就是那一行的单位；任何一行换成别的单位都判错 */
const SANE = { 克: [1, 999], 千克: [1, 99], 吨: [1, 50], 毫米: [1, 9], 厘米: [1, 99], 分米: [1, 9], 米: [1, 999], 千米: [1, 999] };
for (let i = 0; i < N; i++) {
  const o = U.gen('boat', 2, r); if (o.kind !== 'unit') continue; seen.unit = (seen.unit || 0) + 1;
  const t = JSON.stringify(o);
  ok(new Set(o.ans).size === 3 && o.rows.every((x, k) => x[2] === o.ans[k] && o.opts.indexOf(x[2]) >= 0), '选单位答案不对 ' + t);
  ok(o.rows.every(x => x[1] >= SANE[x[2]][0] && x[1] <= SANE[x[2]][1]), '数值不合常理 ' + t);
  ok(U.judgeBoat(o, o.ans.slice()).ok, '全对却判错 ' + t);
  ok(U.judgeBoat(o, [o.ans[0], o.ans[1]]).why === 'empty', '少选一行没发现 ' + t);
  o.ans.forEach((u, k) => o.opts.filter(x => x !== u).forEach(w => { const a = o.ans.slice(); a[k] = w; ok(!U.judgeBoat(o, a).ok && U.judgeBoat(o, a).at === k, '第 ' + (k + 1) + ' 行选错没判出 ' + t); }));
}
/* 2 相对的面：用折叠自己再算一遍；只有那一面对，★ 自己和其余四面都错 */
const OPP = { U: 'D', D: 'U', N: 'S', S: 'N', E: 'W', W: 'E' };
for (let i = 0; i < N; i++) {
  const o = U.gen('nets', 3, r); if (o.kind !== 'opp') continue; seen.opp = (seen.opp || 0) + 1;
  const t = JSON.stringify(o), f = U.foldNet(o.cells);
  ok(f.ok && o.cells.length === 6, '展开图折不成 ' + t);
  ok(f.face[o.cells[o.ans].join(',')] === OPP[f.face[o.cells[o.star].join(',')]], '相对的面算错 ' + t);
  ok(Math.abs(o.cells[o.ans][0] - o.cells[o.star][0]) + Math.abs(o.cells[o.ans][1] - o.cells[o.star][1]) > 1, '相对的两面居然挨着 ' + t);
  ok(o.cells.every(c => c[0] >= 0 && c[0] < o.W && c[1] >= 0 && c[1] < o.H), '超出格子 ' + t);
  for (let k = 0; k < 6; k++) ok(U.judgeNets(o, k).ok === (k === o.ans), '第 ' + k + ' 面判错 ' + t);
}
/* 3 数角：n 条射线 → n(n−1)/2 个角，多一少一都错 */
for (let i = 0; i < N; i++) {
  const o = U.gen('lines', 5, r); if (o.kind !== 'cntang') continue; seen.cntang = (seen.cntang || 0) + 1;
  let c = 0; for (let a = 0; a < o.n; a++) for (let b = a + 1; b < o.n; b++) c++;
  ok(o.total === c && (o.n === 3 || o.n === 4), '角的个数不对 ' + JSON.stringify(o));
  ok(U.judgeLines(o, String(c)).ok && !U.judgeLines(o, String(c - 1)).ok && !U.judgeLines(o, String(c + 1)).ok && !U.judgeLines(o, '').ok, '数角判错');
}
/* 4 尺子上的小数：答案 = 起点 + 第 k 格 × 0.1，别的数都错 */
for (let i = 0; i < N; i++) {
  const o = D.gen('bamboo', 1, r); if (o.kind !== 'nline') continue; seen.nline = (seen.nline || 0) + 1;
  const t = JSON.stringify(o);
  ok(o.S >= 0 && o.S <= 2 && o.k >= 1 && o.k <= 9 && o.ans[0] === o.S && o.ans[1] === o.k, '小数答案不对 ' + t);
  ok(D.judge('bamboo', o, [o.S, o.k]).ok, '对的判错 ' + t);
  ok(!D.judge('bamboo', o, [o.S, o.k + 1]).ok && !D.judge('bamboo', o, [o.S + 1, o.k]).ok && !D.judge('bamboo', o, [o.S, o.k - 1]).ok, '错的判对 ' + t);
  ok(D.tips('bamboo', o).length === 2 && /0\.1/.test(D.tips('bamboo', o)[0]), '提示不对 ' + t);
}
/* 5 最省钱：一盒确实比单买便宜；答案 = 1 盒 + 剩下单买；三步以内，每步算式自己再算一遍 */
for (let lv = 1; lv <= Q.MAX.pay; lv++) for (let i = 0; i < N; i++) {
  const o = Q.gen('pay', lv, r); if (!o.cheap) continue; seen.cheap = (seen.cheap || 0) + 1;
  const t = JSON.stringify(o).slice(0, 220), m = +o.story.match(/打包 <b>(\d+)<\/b>/)[1], B = o.stall[0].tags[0], u = o.price, n = +o.story.match(/^买 <b>(\d+)<\/b>/)[1];
  ok(B < m * u, '一盒不比单买便宜 ' + t);
  let best = Infinity; for (let b = 0; b <= Math.ceil(n / m); b++) best = Math.min(best, b * B + Math.max(0, n - b * m) * u);   // 回归：多买一包反而更便宜也要算进去（第五轮评审发现）
  ok(!/一盒 <b>\d+<\/b> (盒|桶|卷)/.test(o.story), '量词说不通 ' + t);
  ok(o.total === best, '不是最省的买法 ' + t);
  ok(o.work.length <= 3, '超过三步 ' + t);
  o.work.forEach(w => { const mm = w.replace(/（.*$/, '').match(/^(\d+) ([+−×]) (\d+) = (\d+)$/); ok(mm && ({ '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b })[mm[2]](+mm[1], +mm[3]) === +mm[4], '算式算错 ' + w); });
  ok(+o.work[o.work.length - 1].match(/= (\d+)/)[1] === o.total, '最后一步不是答案 ' + t);
}
['unit', 'opp', 'cntang', 'nline', 'cheap'].forEach(k => ok((seen[k] || 0) > 200, k + ' 几乎没出现：' + (seen[k] || 0)));
console.log('评审补的五个小知识点：通过 ' + pass + ' 项，失败 ' + fail + ' 项', JSON.stringify(seen));
process.exit(fail ? 1 : 0);
