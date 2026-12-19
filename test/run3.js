/* 彩虹谷 · 河对岸的数学自动检查：每个玩法每一级抽 400 张订单。用法：node test/run3.js */
const Far = require('../v2/far.js');
const Logic = require('../js/logic.js');
let pass = 0; const fail = [];
const ok = (c, msg) => { if (c) pass++; else if (fail.length < 30) fail.push(msg); };
const bad = /undefined|NaN|null|\[object/;
const sum = a => a.reduce((x, y) => x + y, 0);
for (const act in Far.MAX) for (let lv = 1; lv <= Far.MAX[act]; lv++) for (let k = 0; k < 400; k++) {
  const r = Logic.makeRng(9000 + k * 131 + lv * 7 + act.length);
  const o = Far.gen(act, lv, r), tag = act + ' 第' + lv + '级 ' + JSON.stringify(o).slice(0, 160);
  const ans = Far.answer(act, o);
  ok(Far.judge(act, o, ans).ok, '示范答案判错：' + tag);
  const empty = { garden: null, share: { per: 0, left: 0 }, code: '', route: null, calendar: o.mode === 'num' ? o.fields.map(() => 0) : null, decimal: o.mode === 'write' || o.mode === 'rank' ? [] : 0, mirror: ['which', 'axes', 'slide', 'kind'].indexOf(o.mode) >= 0 ? [] : null, vote: o.mode === 'count' || o.mode === 'band' ? [] : o.mode === 'top' ? null : 0 }[act];
  ok(!Far.judge(act, o, empty).ok, '空着也判对：' + tag);
  const tips = Far.tips(act, o), learn = Far.learn(act, o);
  if (o.story) {
    ok(/？/.test(o.story) && /？/.test(o.say), '小故事没有问句：' + tag);
    ok(o.work.length === Far.steps(act, lv) && o.work.length <= 3, '步数不对：' + tag);
    ok(o.hint && !bad.test(o.story + o.say + o.hint + o.work.join('')), '小故事文字有问题：' + tag);
  } else {
    ok(Far.steps(act, lv) === 1, '不是小故事却标了多步：' + tag);
    ok(tips[0] && tips[1] && !bad.test(tips.join('')) && learn && !bad.test(learn), '提示或小发现有问题：' + tag);
  }
  /* 各玩法自己的检查 */
  if (act === 'garden') {
    ok(Far.gardenFits(o.sol.w, o.sol.h), '花圃放不进格子：' + tag);
    if (o.need === 'both') { let n = 0; for (let w = 1; w <= Far.GW; w++) for (let h = 1; h <= Far.GH; h++) if (w * h === o.A && 2 * (w + h) === o.P) n++; ok(n >= 1 && n <= 2, '面积和周长对得上的不止一种：' + tag); }
    if (o.need === 'area') ok(!Far.judge(act, o, { w: o.sol.w + 1, h: o.sol.h }).ok, '面积多了也判对：' + tag);
  }
  if (act === 'share') {
    ok(o.q * o.k + o.rem === o.N && o.rem < o.k && o.q >= 1, '除法算错：' + tag);
    ok(!Far.judge(act, o, { per: o.q + 1, left: o.rem }).ok && !Far.judge(act, o, { per: o.q - 1, left: o.rem }).ok, '多一颗少一颗也判对：' + tag);
    if (o.askLeft) ok(o.rem > 0 && !Far.judge(act, o, { per: o.q, left: o.rem + 1 }).ok, '剩下的不对也判对：' + tag);
    ok(o.N <= 999, '超过三位数：' + tag);
  }
  if (act === 'code') {
    ok(/^\d+$/.test(o.code) && o.code.length === sum(o.groups), '编码长度和分段对不上：' + tag);
    if (o.parity) {
      const k = o.code.length - 2, w = o.code.slice(0, k) + ((+o.code[k] + 1) % 10) + o.code.slice(k + 1);
      ok(!Far.judge(act, o, w).ok, '第 17 位单双数错了也判对：' + tag);
      ok(o.code.length === 18, '身份码不是 18 位：' + tag);
      const w2 = o.code.slice(0, -1) + ((+o.code.slice(-1) + 1) % 10);
      ok(!Far.judge(act, o, w2).ok, '校验码写错也判对：' + tag);
      ok((o.parity === 'even') === (+o.code[k] % 2 === 0), '示范答案第 17 位单双数不对：' + tag);
    }
    if (o.lv === 3) ok(o.code.length === 6 && o.code.slice(0, 2) === '52', '邮编不是 6 位或省码不对：' + tag);
  }
  if (act === 'route') {
    const t = o.routes.map(x => sum(x.segs));
    ok(o.routes.every(x => x.segs.every(v => v >= 100 && v % 50 === 0)), '路段长度不合适：' + tag);
    const good = t.map((v, i) => o.mode === 'short' ? v === Math.min.apply(null, t) : o.mode === 'exact' ? v === o.target : 2 * v <= o.limit);
    ok(good.filter(Boolean).length === 1 && good[o.best], '对的路线不是正好一条：' + tag);
    if (lv === 1) ok(o.routes[1].segs.length === 1 && t[1] < t[0], '第 1 级直路不是最短：' + tag);
  }
  if (act === 'calendar') {
    if (o.mode === 'date') ok(o.ans >= 1 && o.ans <= Far.daysIn(o.y, o.m), '日子不在这个月里：' + tag);
    if (o.w != null) ok(Far.wday(o.y, o.m, o.ans) === o.w && o.ans <= 7, '星期算错：' + tag);
    if (o.w != null) ok(Far.WEEK[0] === '一' && new Date(o.y, o.m - 1, o.ans).getDay() === (o.w + 1) % 7, '星期一开头的换算错了：' + tag);
    if (o.mode === 'days') ok([28, 29, 30, 31].indexOf(o.ans) >= 0 && (o.m !== 2 || o.ans === (o.y % 4 ? 28 : 29)), '天数算错：' + tag);
    if (o.mode === 'num') ok(o.ans.every((v, i) => v >= 0 && v <= o.fields[i].max), '数超出范围：' + tag);
    if (o.kind === 'year') ok(o.ans[0] === (o.y % 4 ? 365 : 366), '一年的天数算错：' + tag);
    if (o.kind === 'to24') { ok(o.ans[0] === (o.word === '上午' ? o.clock[0] : o.clock[0] + 12) && o.ans[0] <= 23, '24 时算错：' + tag); ok(!(o.word === '晚上' && o.clock[0] <= 6) && !(o.word === '下午' && o.clock[0] > 6), '下午、晚上叫法不对：' + tag); }
    if (o.kind === 'from24') ok(o.ans[0] === o.H - 12 && o.ans[0] >= 1 && /下午|晚上/.test(o.fields[0].label), '24 时换回去算错：' + tag);
    if (o.kind === 'end') ok(o.ans[0] * 60 + o.ans[1] <= 20 * 60, '结束得太晚：' + tag);
    if (o.kind === 'dur') ok(o.ans[0] >= 1 && o.ans[1] % 10 === 0, '经过的时间不对：' + tag);
    if (o.kind === 'exp' || o.kind === 'cross') ok(o.ans[1] >= 1 && o.ans[1] <= Far.daysIn(2027, o.ans[0]), '跨月日期出界：' + tag);
  }
  if (act === 'decimal') {
    if (o.mode === 'cut') ok(o.ans >= 1 && o.ans <= 30 && Number.isInteger(o.ans), '长度超出尺子：' + tag);
    if (o.mode === 'coin') ok(o.ans >= 1 && Number.isInteger(o.ans) && (o.fen ? o.ans < 1000 : o.ans < 100), '钱数不对：' + tag);
    if (o.mode === 'write') { ok(o.ans[0] * 100 + o.ans[1] * 10 + o.ans[2] === o.v && o.ans.every(d => d >= 0 && d <= 9), '两位小数拆错：' + tag); ok(!Far.judge(act, o, [o.ans[0], o.ans[2], o.ans[1]]).ok || o.ans[1] === o.ans[2], '十分位、百分位对调也判对：' + tag); }
    if (o.mode === 'rank') { ok(o.ans.every((v, i) => i === 0 || o.v[o.ans[i - 1]] > o.v[v]), '名次排错：' + tag); ok(!Far.judge(act, o, o.ans.slice().reverse()).ok, '倒过来排也判对：' + tag); }
  }
  if (act === 'mirror') {
    if (o.mode === 'which') { ok(o.list.length === 6 && o.ans.length >= 3 && o.ans.length <= 4, '图形数量不对：' + tag); ok(!Far.judge(act, o, o.list).ok, '全点也判对：' + tag); }
    if (o.mode === 'axes') { ok(o.ans.length === { rect: 2, rect2: 2, square: 4, plus: 4 }[o.s] || (o.ans.length === 1 && o.ans[0] === 'v'), '对称轴条数不对：' + tag); if (/rect/.test(o.s)) ok(!Far.judge(act, o, ['v', 'h', 'd1', 'd2']).ok, '长方形斜线也判成对称轴：' + tag); }
    if (o.mode === 'kind') ok(o.ans.every((k, i) => Far.MOVES[o.list[i]].k === k) && o.ans.indexOf('move') >= 0 && o.ans.indexOf('turn') >= 0, '平移旋转分错：' + tag);
    if (o.mode === 'slide') ok(o.ans.length >= 1 && o.ans.every(i => o.opts[i] === 'same') && !Far.judge(act, o, [0, 1, 2, 3]).ok, '平移重合不对：' + tag);
    if (o.mode === 'turn') ok(!Far.judge(act, o, o.dir === 'cw' ? 'ccw' : 'cw').ok, '方向反了也判对：' + tag);
    if (o.mode === 'fold') ok(o.opts.length === 3 && o.opts[o.ans] === 'ok' && Far.HALF[o.s] && !Far.judge(act, o, (o.ans + 1) % 3).ok, '对折剪纸判错：' + tag);
    if (o.mode === 'next') { const nx = ((o.seq[2] + o.dir * o.k) % 12 + 12) % 12; ok(o.opts[o.ans] === nx && new Set(o.opts).size === 4, '钟面规律算错：' + tag); }
  }
  if (act === 'vote') {
    ok(o.data.every(row => row.length === o.K && row.every(v => v >= 1)), '票数不对：' + tag);
    if (o.mode === 'band') ok(o.hs.length === o.data[0].reduce((a, b) => a + b, 0) && o.hs.every(v => o.data[0][Far.band(v)] > 0), '分段数错：' + tag);
    if (o.mode === 'top') { const s = [0, 1, 2].map(i => o.data[0][i] + o.data[1][i]); ok(s[o.ans] === Math.max.apply(null, s) && s.filter(v => v === s[o.ans]).length === 1, '最多的节目不唯一：' + tag); }
    if (o.mode === 'ask') ok(o.ans > 0, '答案不是正数：' + tag);
    if (o.trend) { const v = o.data[0], s = v[1] - v[0]; ok(v.every((x, i) => !i || x - v[i - 1] === s) && o.ans === v[3] + s, '趋势推测错：' + tag); }
    if (o.rows) { const s = i => o.data[0][i] + o.data[1][i] + o.data[2][i]; ok(o.data.length === 3 && o.ans > 0 && o.ans <= 120 && o.work.length === 3 && [0, 1, 2].some(a => [0, 1, 2].some(b => s(a) - s(b) === o.ans)), '三天统计算错：' + tag); }
    if (o.hide) { const v = o.data[o.hide[0]], t = v[0] + v[1] + v[2]; ok(o.ans === v[o.hide[1]] && o.story.indexOf('<b>' + t + '</b>') >= 0, '缺票推理错：' + tag); }
  }
}
/* 难度要一级比一级难：应用题的步数不会往回掉太多 */
for (const act in Far.STEPS) ok(Far.STEPS[act].length === Far.MAX[act] && Far.STEPS[act][Far.MAX[act] - 1] === Math.max.apply(null, Far.STEPS[act]), act + ' 最高一级不是最难的');
console.log('通过 ' + pass + ' 项，失败 ' + fail.length + ' 项');
fail.forEach(f => console.log('  ✗ ' + f));
process.exit(fail.length ? 1 : 0);
