/* 彩虹谷 · 其余居民分步制作的“备料”自动检查：每件事每一级抽 400 单。用法：node test/run7.js */
globalThis.window = globalThis;
require('../v2/workrules.js');
require('../v2/data.js');
const W = globalThis.WorkRules, V = globalThis.V;
const Logic = require('../js/logic.js');
let pass = 0; const fail = [];
const ok = (c, msg) => { if (c) pass++; else if (fail.length < 30) fail.push(msg); };
const bad = /undefined|NaN|null|\[object/;
/* 每件不是面包、蛋糕的事都要有分步流程 */
for (const k in V.JOBS) if (!V.JOBS[k].craft) ok(!!W.JOBS[k], k + ' 没有分步流程');
for (const k in W.JOBS) {
  const J = W.JOBS[k];
  ok(!!V.JOBS[k], k + ' 在任务表里没有');
  ok(J.mats.length === 2 && J.mats.every(m => W.M[m]), k + ' 材料不对');
  ok(J.before && J.after && J.before.n && J.after.n && J.before.say && J.after.say, k + ' 前后的动手步骤不全');
  for (let lv = 1; lv <= W.MAX; lv++) for (let i = 0; i < 400; i++) {
    const r = Logic.makeRng(9000 + i * 31 + lv * 7 + k.length);
    const o = W.prep(lv, r, k), tag = k + ' 第' + lv + '级 ' + JSON.stringify(o).slice(0, 150);
    ok(!bad.test(JSON.stringify(o)) && o.one, '有坏字：' + tag);
    ok(o.rows.length === (lv === 1 ? 1 : 2), '材料样数不对：' + tag);
    ok(o.steps === (lv === 4 ? 2 : 1), '步数不对：' + tag);
    o.rows.forEach(x => {
      ok(x.target === x.per * o.n - x.have && x.target > 0 && x.target <= 99, '要拿的数算错或太大：' + tag);
      ok(W.judgeRow(x, x.target) === 'ok' && W.judgeRow(x, x.target + 1) === 'more' && W.judgeRow(x, x.target - 1) === (x.target > 1 ? 'less' : 'empty') && W.judgeRow(x, 0) === 'empty', '判定不对：' + tag);
      const t = W.tips(o, x); ok(t.length === 2 && !bad.test(t.join('')) && t[1].indexOf(String(x.target)) >= 0, '提示不对：' + tag);
      if (lv <= 2) ok(x.per <= 9 && o.n <= 3, '前两级超出表内乘法：' + tag);
    });
    if (lv >= 3) ok(o.rows.some(x => x.per >= 10), '第 3 级以上没有两位数：' + tag);
    if (lv === 3) ok(o.rows.every(x => x.per < 10 || [10, 11, 12].includes(x.per)) && o.n <= 4, '第 3 级出了进位乘法：' + tag);
    ok(o.rows.every(x => x.per * o.n <= 99), '乘出来超过两位数：' + tag);
    if (lv === 4) ok(o.rows.filter(x => x.have > 0).length === 1, '第 4 级“已经有”不对：' + tag);
    ok(!bad.test(W.learn(o)), '小发现有坏字：' + tag);
  }
}
console.log('分步制作备料：通过 ' + pass + ' 项，失败 ' + fail.length + ' 项');
fail.forEach(f => console.log('  ✗ ' + f));
process.exit(fail.length ? 1 : 0);
