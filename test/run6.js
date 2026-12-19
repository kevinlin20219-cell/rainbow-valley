/* 彩虹谷 · 下册新玩法（打包信件、铺地砖、拼花坛、搭竹竿舞台）的自动检查：每一级抽 600 张订单。用法：node test/run6.js */
const Down = require('../v2/down.js');
const Logic = require('../js/logic.js');
let pass = 0; const fail = [];
const ok = (c, msg) => { if (c) pass++; else if (fail.length < 30) fail.push(msg); };
const bad = /undefined|NaN|null|\[object/;
for (const act in Down.MAX) for (let lv = 1; lv <= Down.MAX[act]; lv++) for (let k = 0; k < 600; k++) {
  const r = Logic.makeRng(7000 + k * 97 + lv * 13 + act.length);
  const o = Down.gen(act, lv, r), tag = act + ' 第' + lv + '级 ' + JSON.stringify(o).slice(0, 170);
  const ans = Down.answer(act, o);
  ok(Down.judge(act, o, ans).ok, '示范答案判错：' + tag);
  const empty = ['fit', 'cmp', 'sign', 'cycle', 'short'].indexOf(o.mode) >= 0 ? null : ['unit', 'digits', 'sides'].indexOf(o.mode) >= 0 ? o.list.map(() => null) : o.mode === 'frames' ? [] : [0, 0, 0];
  ok(!Down.judge(act, o, empty).ok, '空着也判对：' + tag);
  const tips = Down.tips(act, o), learn = Down.learn(act, o);
  ok(!bad.test(JSON.stringify(o)), '订单里有坏字：' + tag);
  if (o.story) {
    ok(/？/.test(o.story) && /？/.test(o.say), '小故事没有问句：' + tag);
    ok(o.work.length === Down.steps(act, lv) && o.work.length <= 3 && o.work.every(Boolean), '步数不对：' + tag);
    ok(o.hint && !bad.test(o.story + o.say + o.hint + o.work.join('')), '小故事文字有问题：' + tag);
  } else {
    ok(Down.steps(act, lv) === 1, '不是小故事却标了多步：' + tag);
    ok(tips[0] && tips[1] && !bad.test(tips.join('')) && learn && !bad.test(learn), '提示或小发现有问题：' + tag);
  }
  if (o.fields && o.fields.length > 1 && Array.isArray(ans)) for (let i = 0; i < o.fields.length; i++) {   // 回归：两格以上的题，每一格单独改错都要判错（第三轮评审查出只判第一格）
    const w = ans.slice(); w[i] = (w[i] || 0) + 1; ok(!Down.judge(act, o, w).ok, '第 ' + (i + 1) + ' 格填错也判对：' + tag);
  }
  if (o.fields) ok(o.ans.every((v, i) => Number.isInteger(v) && v >= 0 && v <= o.fields[i].max) && o.ans.some(v => v > 0), '答案超出数字框：' + tag);
  if (act === 'parcel') {
    if (o.mode === 'bundle') {
      ok(o.q * o.k + o.rem === o.N && o.rem < o.k && o.q >= 1, '除法算错：' + tag);
      ok(!Down.judge(act, o, o.ask === 2 ? [o.q + 1, o.rem] : [o.q + 1]).ok && !Down.judge(act, o, o.ask === 2 ? [o.q - 1, o.rem] : [o.q - 1]).ok, '多捆少捆也判对：' + tag);
      if (o.ask === 2) ok(o.rem > 0 && !Down.judge(act, o, [o.q, o.rem + 1]).ok && !Down.judge(act, o, [o.q, 0]).ok, '剩下的不对也判对：' + tag);
      if (lv === 3) ok(o.N >= 100 && o.N <= 999, '不是三位数：' + tag);
    }
    if (o.mode === 'fit') { ok((o.N / o.k <= o.C) === (o.ans === 'yes') && Math.abs(o.N - o.k * o.C) >= 3, '装得下装不下判断错：' + tag); ok(!Down.judge(act, o, o.ans === 'yes' ? 'no' : 'yes').ok, '反着选也判对：' + tag); }
    if (o.kind === 'mul2') ok(o.ans[0] === o.story.match(/<b>(\d+)<\/b>/g).map(x => +x.replace(/\D/g, '')).reduce((a, b) => a * b, 1), '连乘算错：' + tag);
    if (o.kind === 'times') ok(o.ans[0] * o.k === o.s * o.k && o.ans[0] === o.s, '倍算错：' + tag);
    if (o.kind === 'change') ok(o.ans[0] >= 2, '找零不对：' + tag);
  }
  if (act === 'tiles') {
    if (o.mode === 'unit') { ok(new Set(o.ans).size === 3, '三样东西的单位重复：' + tag); ok(!Down.judge(act, o, o.ans.map(u => (u + 1) % 3)).ok, '单位全配错也判对：' + tag); }
    if (o.mode === 'cmp') { ok(o.A.length === o.a && o.B.length === o.b && o.ans === (o.a > o.b ? 'A' : o.a < o.b ? 'B' : 'same'), '面积比较错：' + tag); if (o.a === o.b) ok(Down.perim(o.A) !== Down.perim(o.B), '一样大的两块周长也一样：' + tag); }
    if (o.mode === 'sign') { const v = x => x.q * Math.pow(100, x.u); const L = v(o.L), R = v(o.R); ok(o.ans === (L > R ? '>' : L < R ? '<' : '='), '比大小错：' + tag); ok(o.L.u !== o.R.u, '单位一样，没有换算：' + tag); }
    if (o.kind && /2/.test(o.kind)) ok(o.ans[0] === (o.to < o.from ? 100 * o.q : o.q / 100), '面积单位换算错：' + tag);
    if (o.kind === 'tile') ok(o.ans[0] * o.t * o.t === 100 * o.a * o.b, '地砖块数算错：' + tag);
  }

  /* 对照课本补上的 12 个小知识点：独立再算一遍 */
  const seen = (global.__seen = global.__seen || {}); seen[o.kind || o.mode] = 1;
  if (o.mode === 'pair') { ok(o.list.length === 4 && o.ans.length === 2 && o.ans.every(i => ['square', 'bigtri', 'para'].indexOf(o.list[i]) >= 0), '三角尺拼图判错：' + tag); ok(!Down.judge(act, o, [0, 1, 2, 3]).ok, '全点也判对：' + tag); }
  if (o.kind === 'join') ok(o.ans[1] === 2 * o.a * o.b, '拼长方形面积错：' + tag);
  if (o.kind === 'maxrem') ok(o.ans[0] === o.k - 1 && o.ans[1] === o.q * o.k + o.k - 1 && o.ans[1] <= 99, '余数最大题算错：' + tag);
  if (o.kind === 'ktimes') ok(o.ans[0] === 2 * (o.b * o.k + o.b) && o.work.length === 2, '长是宽几倍求周长算错：' + tag);
  if (o.kind === 'kth') ok(o.N % 1000 === 0 && o.N / o.k === o.ans[0] * 1000 && o.k <= 9, '整千数除法错：' + tag);
  if (o.kind === 'sumk') ok(o.ans[0] * (o.k + 1) === o.N && o.k + 1 <= 9, '和倍算错：' + tag);
  if (o.mode === 'est') { const v = o.F + o.half.length / 2; ok(o.A.length === o.F && o.half.length % 2 === 0 && o.half.length >= 4 && o.opts[o.ans] === v && new Set(o.opts).size === 3 && o.half.every(x => o.A.indexOf(x.c) < 0), '估计面积错：' + tag); ok(!Down.judge(act, o, (o.ans + 1) % 3).ok, '估错也判对：' + tag); }
  if (o.kind === 'join') { const L = o.side === 'long' ? o.a : 2 * o.a, W = o.side === 'long' ? 2 * o.b : o.b; ok(o.ans[0] === 2 * (L + W) && o.ans[0] < 2 * 2 * (o.a + o.b), '拼长方形周长错：' + tag); ok(!Down.judge(act, o, [4 * (o.a + o.b)]).ok, '两个周长直接相加也判对：' + tag); }
  if (o.kind === 'stack') { ok(o.ans[0] === o.a * o.b + o.c * o.d - o.s * o.s && o.s < Math.min(o.b, o.d), '重叠面积错：' + tag); ok(!Down.judge(act, o, [o.a * o.b + o.c * o.d]).ok, '重叠没减也判对：' + tag); }
  if (o.kind === 'tetro') { const c = o.cells; let n = 0; c.forEach(p => [[1,0],[-1,0],[0,1],[0,-1]].forEach(d => { if (!c.some(q => q[0] === p[0] + d[0] && q[1] === p[1] + d[1])) n++; })); ok(o.ans[0] === n && c.length === 4, '四连方周长错：' + tag); }
  if (o.kind === 'ways') { let n = 0; for (let w = 1; w <= o.P / 2 - w; w++) n++; ok(o.ans[0] === n, '围法种数错：' + tag); }
  if (o.kind === 'fold') ok(o.ans[0] === o.b && o.ans[1] === 2 * (o.a - o.b + o.b) && o.a > o.b, '折最大正方形错：' + tag);
  if (o.kind === 'seq') ok(o.ans[0] * 10 + o.ans[1] === o.seq[3] + (o.seq[3] - o.seq[2]) && o.seq[1] - o.seq[0] === o.seq[3] - o.seq[2], '小数规律错：' + tag);
  if (o.kind === 'cards') { const all = []; const d = o.ds; [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].forEach(p => all.push(d[p[0]] * 100 + d[p[1]] * 10 + d[p[2]])); const want = o.big ? Math.max.apply(null, all) : Math.min.apply(null, all); ok(o.ans[0] * 10 + o.ans[1] === want, '卡片摆小数错：' + tag); }
  if (o.kind === 'depth') ok(o.L === o.a + o.b - o.c && o.ans[0] * 10 + o.ans[1] === o.L - o.e && o.ans[0] * 10 + o.ans[1] > 0 && !Down.judge(act, o, [Math.floor((o.a + o.b - o.e) / 10), (o.a + o.b - o.e) % 10]).ok, '测水深错（重叠没减也判对）：' + tag);
  if (act === 'parcel' && o.mode === 'digits') {
    ok(o.list.length === 3 && o.list.every(x => x.N <= 999 && x.d === (Math.floor(x.N / x.k) ? String(Math.floor(x.N / x.k)).length : 0)), '商的位数算错：' + tag);
    ok(new Set(o.list.map(x => x.d)).size >= 2 || o.list.length < 3, '三堆信商的位数都一样：' + tag);
    ok(!Down.judge(act, o, o.ans.map(d => (d + 1) % 4)).ok, '位数全选错也判对：' + tag);
    ok(Down.judge(act, o, o.ans.slice()).ok && Down.judge(act, o, o.ans.map(d => d || 1)).ok, '商是 0 那堆选“一位数”判错了：' + tag);
    o.list.forEach((x, i) => { if (x.d) { const a = o.ans.slice(); a[i] = 0; ok(!Down.judge(act, o, a).ok, '不是 0 的商选“商是 0”也判对：' + tag); } });
    if (o.list.some(x => !x.N)) { seenZero = (typeof seenZero === 'number' ? seenZero : 0) + 1; ok(o.list.find(x => !x.N).d === 0, '0÷几的位数不是 0：' + tag); }
  }
  if (act === 'parcel' && o.mode === 'cycle') {
    ok(o.cols.length === o.p && new Set(o.cols).size === o.p && o.N > o.p, '彩旗一组不对：' + tag);
    ok(o.ans === (o.N - 1) % o.p && !Down.judge(act, o, (o.ans + 1) % o.p).ok, '第几面彩旗算错：' + tag);
  }
  if (act === 'shapes') {
    if (o.mode === 'sides') { ok(o.list.every((id, i) => Down.POLY[id].n === o.ans[i]) && new Set(o.list).size === 5, '边数对不上：' + tag); ok(!Down.judge(act, o, o.ans.map(n => n === 3 ? 4 : 3)).ok, '边数全错也判对：' + tag); }
    if (o.mode === 'frames') { ok(o.ans.every(i => /rect|square/.test(o.list[i].t)) && o.list.every((x, i) => /rect|square/.test(x.t) === (o.ans.indexOf(i) >= 0)), '长方形挑错：' + tag);
      const wrong = o.list.findIndex(x => !/rect|square/.test(x.t)); ok(!Down.judge(act, o, o.ans.concat([wrong])).ok, '多点了一个也判对：' + tag);
      if (o.ans.length > 1) ok(!Down.judge(act, o, o.ans.slice(1)).ok, '少点了也判对：' + tag); }
    if (o.mode === 'short') { const p = o.opts.map(([a, b]) => 2 * (a + b)); ok(o.opts.every(([a, b]) => a * b === o.N) && p[o.ans] === Math.min.apply(null, p) && p.filter(x => x === p[o.ans]).length === 1, '最短拼法不对：' + tag); }
    if (o.kind === 'lshape') ok(o.ans[0] === o.W + (o.H - o.h) + o.w + o.h + (o.W - o.w) + o.H && o.w < o.W && o.h < o.H, '缺角花坛周长算错：' + tag);
    if (o.kind === 'wall') ok(o.ans[0] === (o.side === 'long' ? o.a + 2 * o.b : 2 * o.a + o.b) && o.ans[0] !== 2 * (o.a + o.b), '靠墙篱笆算错：' + tag);
    if (o.kind === 'cut') { ok(o.ans[0] === 2 * (o.a + o.b) && o.ans[1] === o.a * o.b - o.c * o.c && o.c < o.b, '剪角后的周长面积算错：' + tag); ok(!Down.judge(act, o, [o.ans[0] - 2 * o.c, o.ans[1]]).ok, '周长减掉缺口也判对：' + tag); }
  }
  if (act === 'bamboo') {
    const v = a => o.dec === 2 ? a[0] * 100 + a[1] * 10 + a[2] : o.dec === 1 ? a[0] * 10 + a[1] : a[0];
    if (o.fields) ok(o.fields.length === (o.dec === 2 ? 3 : o.dec === 1 ? 2 : 1), '数字框个数和小数位数不对：' + tag);
    if (o.kind === 'add1') ok(v(o.ans) === o.a + o.b, '小数加法错：' + tag);
    if (o.kind === 'sub1') ok(v(o.ans) === o.a - o.b && o.a > o.b, '小数减法错：' + tag);
    if (o.kind === 'add2') ok(v(o.ans) === o.a + o.b, '两位小数加法错：' + tag);
    if (o.kind === 'sub2') ok(v(o.ans) === o.F - o.c && o.F > o.c, '找零错：' + tag);
    if (o.kind === 'overlap') ok(v(o.ans) === o.a + o.b - o.c && !Down.judge(act, o, [Math.floor((o.a + o.b) / 10), (o.a + o.b) % 10]).ok, '重叠没减也判对：' + tag);
    if (o.kind === 'venn') ok(o.ans[0] === o.a + o.b - o.c && o.c < Math.min(o.a, o.b) && !Down.judge(act, o, [o.a + o.b]).ok, '重叠问题算错：' + tag);
    if (o.kind === 'd2f' || o.kind === 'f2d') ok(v(o.ans) === o.x, '小数和分数对不上：' + tag);
    if (o.mode === 'fit') ok((o.s <= o.C) === (o.ans === 'yes') && !Down.judge(act, o, o.ans === 'yes' ? 'no' : 'yes').ok, '够不够判断错：' + tag);
    if (o.fields && o.dec) ok(!Down.judge(act, o, o.ans.map((d, i) => i === 0 ? d + 1 : d)).ok, '整数部分错了也判对：' + tag);
  }
}
['maxrem', 'ktimes', 'pair', 'kth', 'sumk', 'est', 'join', 'stack', 'tetro', 'ways', 'fold', 'seq', 'cards', 'depth'].forEach(k => ok(global.__seen[k], '新知识点没出现过：' + k));
for (const act in Down.STEPS) ok(Down.STEPS[act].length === Down.MAX[act] && Down.STEPS[act][Down.MAX[act] - 1] === Math.max.apply(null, Down.STEPS[act]), act + ' 最高一级不是最难的');
console.log('下册新玩法：通过 ' + pass + ' 项，失败 ' + fail.length + ' 项');
fail.forEach(f => console.log('  ✗ ' + f));
process.exit(fail.length ? 1 : 0);
