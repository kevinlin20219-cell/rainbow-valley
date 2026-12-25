/* 彩虹谷配音 · 第二步：node tools/valley-voice-plan.js
 * 读 tools/valley-says.json，决定哪些整句录、哪些拆开录，写成 tools/valley-voice.json：
 *   { 编号: [要念的文字, 分组, 方式] }   方式：s 整句  h 数字前面的那一截（要从整句里剪出来）  n 数字  t 数字后面的那一截 */
const fs = require('fs'), path = require('path');
const V = require('../v2/voice.js');
const says = JSON.parse(fs.readFileSync(path.join(__dirname, 'valley-says.json'), 'utf8'));

/* ───── 数字自己转成汉字再送去念，免得读错：两个 / 二月 / 二零二六年 / 三点零五 / 四分之一 ───── */
const D = '零一二三四五六七八九';
const int = n => {
  n = +n; if (n < 10) return D[n];
  if (n < 20) return '十' + (n % 10 ? D[n % 10] : '');
  if (n < 100) return D[n / 10 | 0] + '十' + (n % 10 ? D[n % 10] : '');
  if (n < 1000) { const r = n % 100; return D[n / 100 | 0] + '百' + (!r ? '' : r < 10 ? '零' + D[r] : r < 20 ? '一' + int(r) : int(r)); }
  if (n < 10000) { const r = n % 1000; return (n < 3000 && n >= 2000 ? '两' : D[n / 1000 | 0]) + '千' + (!r ? '' : r < 100 ? '零' + (r < 20 && r >= 10 ? '一' : '') + int(r) : int(r)); }
  const r = n % 10000; return int(n / 10000 | 0) + '万' + (!r ? '' : (r < 1000 ? '零' : '') + int(r));
};
const digits = s => [...s].map(c => D[c]).join('');
/* 单独一个 2 后面跟这些量词时念“两” */
const LIANG = /^(个|颗|千克|克|吨|米|千米|分米|厘米|毫米|平方|元|角|块|束|瓶|袋|朵|条|盆|包|张|滴|面|盒|桶|筐|篮|卷|件|支|队|排灯|盏|小时|天|次|倍|封|位|种|套|人|只|棵|根|段|边|头|步|堆|盘|份|捆|家|箱|层|组|户|名|杯|碗|片|本|枝|串|圈|格|座|双|幅|年是|年有|百|千)/;
const spokenNum = (n, tail, before) => {
  if (n[0] === '第') return '第' + int(n.slice(1));
  let m = n.match(/^(\d+(?:\.\d+)?)分之(\d+)$/); if (m) return spokenNum(m[1], '', '') + '分之' + int(m[2]);
  m = n.match(/^(\d+)\.(\d+)$/); if (m) return int(m[1]) + '点' + digits(m[2]);
  if (/^年/.test(tail) && n.length === 4) return digits(n);
  if (n.length > 4 || /^0\d/.test(n)) return digits(n);
  if (n === '2' && !/(第|分之)$/.test(before || '') && LIANG.test(tail)) return '两';
  return int(n);
};
/* 多音字：画面上的字不变，只是送去录音时换成读音一样的字，保证不念错 */
const SOUND = [['按住倒', '按住到'], ['一种一种数', '一种一种属'], ['一排往后数', '一排往后属'], ['把数调好', '把数条好'], ['米再长', '米再常'], ['空地长', '控地常'], ['校验码', '叫验码'],
  ['磨面、称料', '末面、撑料'], ['秤称不了', '秤撑不了'], ['露出水面', '路出水面'], ['会转的', '会赚的'], ['地扎好', '地匝好'], ['教你扎', '教你匝']];
const spoken = t => SOUND.reduce((s, [a, b]) => s.split(a).join(b), toHan(t));
const toHan = t => {
  let out = '', last = 0;
  for (const m of t.matchAll(/\d+(?:\.\d+)?(?:分之\d+)?/g)) {
    out += t.slice(last, m.index); last = m.index + m[0].length;
    out += spokenNum(m[0], t.slice(last), t.slice(0, m.index));
  }
  return (out + t.slice(last)).replace(/×/g, '乘').replace(/÷/g, '除以').replace(/[=＝]/g, '等于').replace(/[+＋]/g, '加').replace(/[−]/g, '减').replace(/⌫/g, '删除键').replace(/[（）()「」“”《》]/g, '');
};
module.exports = { int, spokenNum, spoken };
if (require.main !== module) return;

const clips = {};
const put = (k, text, group, how) => { if (!clips[k]) clips[k] = [text, group, how]; };
says.dialogs.forEach(t => put(V.key(t), spoken(t), 'talk', 's'));

/* 同一种说法（数字换成 #）有几种变化：少就整段录，多就往下拆 */
const by = (items, lim, how) => {
  const T = new Map(); items.forEach(([t, g]) => { const k = V.key(t).replace(/\d+(\.\d+)?/g, '#'); (T.get(k) || T.set(k, new Map()).get(k)).set(V.key(t), [t, g]); });
  const rest = [];
  for (const m of T.values()) for (const [k, [t, g]] of m) { if (clips[k]) continue; if (m.size <= lim) put(k, spoken(t), g, how); else rest.push([t, g]); }
  return rest;
};
const all = []; for (const k in says.orders) says.orders[k].forEach(t => all.push([t, k.split(':')[0]]));
/* 彩旗的颜色顺序有几百种排法，整句录不全：直接拆到一个颜色一个颜色 */
const mix = t => /彩旗/.test(t) && /[红黄蓝绿紫]、/.test(t);
const flags = all.filter(([t]) => mix(t));
let rest = by(all.filter(([t]) => !mix(t)), 4, 's');
rest = by(rest.concat(flags).flatMap(([t, g]) => V.sentences(t).map(x => [x, g])).filter(([t]) => !mix(t)), 6, 's')
  .concat(flags.flatMap(([t, g]) => V.sentences(t).filter(mix).map(x => [x, g])));
for (const c of '红黄蓝绿紫') { put(c, c + '、', 'parcel', 's'); put(c + '这样一组一组重复', c + '，这样一组一组重复。', 'parcel', 's'); }
rest = by(rest.flatMap(([t, g]) => V.clauses(t).map(x => [x, g])), 12, 's');

/* 数字前面断开 */
const tails = new Map(), heads = new Map();
for (const [t, g] of rest) {
  const k = V.key(t), ps = V.pieces(k);
  ps.forEach((p, i) => {
    const nt = V.numTail(p);
    if (!nt) { if (!heads.has(p)) heads.set(p, [k, g]); return; }
    if (!tails.has(nt[1])) tails.set(nt[1], { set: new Set(), g, before: ps[i - 1] || '' }); tails.get(nt[1]).set.add(nt[0]);
  });
}
for (const [p, [k, g]] of heads) put(p, [spoken(p), spoken(k).slice(spoken(p).length)], g, 'h');
let wholeTail = 0;
for (const [tl, { set, g, before }] of tails) {
  const di = [...set].every(n => n[0] === '第') ? '第' : '', ints = [...set].map(n => n.slice(di.length)).filter(n => /^\d+$/.test(n)).map(Number);
  /* 变化不多的“数 + 后半句”连着录；100 以内把中间没抽到的数也补齐 */
  if (set.size <= 100) { const mx = Math.max(0, ...ints.filter(n => n <= 100)), mn = Math.min(...ints); if (ints.length && mx <= 100) for (let i = mn; i <= mx; i++) set.add(di + i); }
  const keep = [...set].filter(n => set.size <= 160 || (/^第?\d+$/.test(n) && +n.replace('第', '') <= 100));
  if (!tl) continue;
  keep.forEach(n => { put(n + tl, spokenNum(n, tl, before) + spoken(tl), g + '-n', 's'); wholeTail++; });
  put('t' + tl, spoken(tl), g, 't');
}
/* 兜底用的数字：0～999，整千，小数点后面，零几 */
for (let i = 0; i < 1000; i++) put('n' + i, int(i), 'num', 'n');
for (let i = 1; i <= 100; i++) put('n第' + i, '第' + int(i), 'num', 'n');
for (let i = 1; i < 10; i++) put('n' + i + '000', int(i * 1000), 'num', 'n');
for (let i = 0; i < 10; i++) put('d' + i, '点' + D[i], 'num', 'n');
for (let i = 0; i < 100; i++) { const s = String(i).padStart(2, '0'); put('d' + s, '点' + digits(s), 'num', 'n'); }
for (let i = 1; i < 100; i++) put('z' + String(i).padStart(3, '0').slice(-3) * 1, '零' + (i >= 10 && i < 20 ? '一' : '') + int(i), 'num', 'n');
for (const n of new Set([...tails.values()].flatMap(t => [...t.set]).filter(n => /分之/.test(n)))) put('n' + n, spokenNum(n, '', ''), 'num', 'n');
fs.writeFileSync(path.join(__dirname, 'valley-voice.json'), JSON.stringify(clips, null, 0).replace(/\],"/g, '],\n"'));
const c = Object.values(clips), cnt = {}; c.forEach(x => cnt[x[2]] = (cnt[x[2]] || 0) + 1);
const has = k => k in clips; let miss = 0; all.forEach(([t]) => { if (!V.plan(t, has)) { miss++; if (miss < 6) console.log('拼不出：', t); } });
console.log('共', c.length, '段', cnt, '数字连后半句', wholeTail, '；抽到的订单', all.length, '句，拼不出', miss, '；字数', c.reduce((a, x) => a + [].concat(x[0]).join('').length, 0));
