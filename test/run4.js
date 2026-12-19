/* 多材料制作：出数和判定的自动校验 */
require('../v2/craftrules.js');
const C = globalThis.Craft;
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; if (fail < 30) console.log('✗', msg); } };
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

for (let lv = 1; lv <= C.MAX.mill; lv++) for (let i = 0; i < 2000; i++) {
  const o = C.mill(lv, rng(lv * 9973 + i)), tag = 'mill L' + lv + ' ' + JSON.stringify(o);
  ok(o.per % 50 === 0 && o.need % 50 === 0 && o.need >= 100, '数不是 50 的整倍数：' + tag);
  ok(o.ans >= 2 && o.ans <= 4 && (lv >= 3 || o.ans <= 3), '要磨的束数不在 2～4：' + tag);
  ok(o.per * (o.ans - 1) < o.need && o.per * o.ans >= o.need, '磨的束数不是“至少”：' + tag);
  ok(C.learn.mill(o).indexOf(o.ans + ' 束 ' + o.per * o.ans + ' 克') >= 0 && C.tips.mill(o)[1].indexOf(String(o.per * o.ans)) >= 0, '磨面的小发现或提示没说对束数（评审第二轮）：' + tag);
  ok(o.per * o.ans >= o.need && o.per * (o.ans - 1) < o.need, '答案不是“至少”：' + tag);
  ok(C.judgeMill(o, o.ans) === 'ok' && C.judgeMill(o, o.ans - 1) === 'less' && C.judgeMill(o, o.ans + 1) === 'more', '判定不对：' + tag);
  if (lv === 1) ok(o.need === o.per * o.ans, '第 1 级应该刚好磨完：' + tag);
  if (lv === 2) ok(o.need < o.per * o.ans, '第 2 级应该磨完有剩：' + tag);
  const t = C.tips.mill(o); ok(t.length === 2 && t.every(x => x.length > 8), '提示缺了：' + tag);
}
['bread', 'cake'].forEach(kind => {
  for (let lv = 1; lv <= C.MAX.weigh; lv++) for (let i = 0; i < 2000; i++) {
    const o = C.weigh(kind, lv, rng(lv * 7919 + i + kind.length)), tag = 'weigh ' + kind + ' L' + lv + ' ' + JSON.stringify(o);
    ok(o.rows.length === (lv >= 2 ? 2 : 1), '称几样不对：' + tag);
    ok(o.n >= 2 && o.n <= 4, '份数不对：' + tag);
    o.rows.forEach(x => {
      ok(x.target === x.per * o.n, '目标不是 1 个的量 × 份数：' + tag);
      ok(x.target <= 1000 && x.target % 50 === 0 && x.target > 0, '超出 1 千克的秤或不在刻度上：' + tag);
      ok(C.judgeWeigh(x, x.target) === 'ok' && C.judgeWeigh(x, x.target - 10) === 'less' && C.judgeWeigh(x, x.target + 10) === 'more', '判定不对：' + tag);
      const t = C.tips.weigh(o, x); ok(t.length === 2 && t[1].indexOf(String(x.per)) >= 0, '提示缺了：' + tag);
    });
    if (lv <= 2) ok(o.n === 2, '前两级应该只做 2 个：' + tag);
  }
});
for (let lv = 1; lv <= C.MAX.bake; lv++) for (let i = 0; i < 2000; i++) {
  const o = C.bake(lv, rng(lv * 104729 + i)), tag = 'bake L' + lv + ' ' + JSON.stringify(o);
  ok(o.h >= 1 && o.h <= 5 && o.m % 5 === 0 && o.m < 60 && o.dur % 5 === 0, '开始时间不对：' + tag);
  ok(o.eh * 60 + o.em === o.h * 60 + o.m + o.dur && o.em < 60, '出炉时间算错：' + tag);
  ok(o.eh <= 6, '出炉超过下午 6 点：' + tag);
  if (lv <= 2) ok(!o.cross && o.eh === o.h, '前两级不该跨整点：' + tag); else ok(o.cross, '第 3 级起应该跨整点：' + tag);
  ok(C.judgeBake(o, o.eh, o.em) === 'ok', '对的答案判错：' + tag);
  ok(C.judgeBake(o, o.eh, (o.em + 5) % 60) !== 'ok', '错的答案判对：' + tag);
  ok(o.steps <= 2, '步数超过 2：' + tag);
}
console.log('多材料制作：通过 ' + pass + ' 项，失败 ' + fail + ' 项');
process.exit(fail ? 1 : 0);
