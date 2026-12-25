/* 彩虹谷配音检查：node test/run9.js
 * 1 录音目录和包文件对得上；2 清单里每一段都录了；3 收集到的每一句订单、每一句对话都能拼出来，拼出来的字和原句一字不差；
 * 4 数字读法（两个 / 二月 / 二零二六年 / 三点零五）。 */
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), V = require('../v2/voice.js');
let pass = 0; const fail = []; const ok = (c, m) => { if (c) pass++; else fail.push(m); };
const I = JSON.parse(fs.readFileSync(path.join(R, 'voice/index.json'), 'utf8')).clips, has = k => Object.prototype.hasOwnProperty.call(I, k);
const size = {};
for (const k in I) { const [p, at, len] = I[k]; if (!(p in size)) { const f = path.join(R, 'voice', p + '.mp3'); size[p] = fs.existsSync(f) ? fs.statSync(f).size : -1; } ok(len > 900 && at + len <= size[p], '录音包对不上：' + k); }
/* 把拼法还原成文字，应当和原句（去掉标点）一样 */
const back = k => /^n第?\d/.test(k) ? k.slice(1) : /^d\d/.test(k) ? '.' + k.slice(1) : /^z\d/.test(k) ? k.slice(1).padStart(3, '0') : /^t[^a-z]/.test(k) ? k.slice(1) : k;
const strip = t => V.norm(t).replace(/[，。？！；：～、…]/g, '');
const same = t => { const pl = V.plan(t, has); if (!pl) return false; const s = pl.map(([k]) => strip(back(k))).join(''); return s === strip(t) || s.replace(/(\d)000(?=\d{3})/g, '$1') === strip(t); };
const tools = path.join(R, 'tools/valley-says.json');
if (fs.existsSync(tools)) {
  const files = [tools, path.join(R, 'tools/valley-says2.json')].filter(f => fs.existsSync(f));
  for (const f of files) { const S = JSON.parse(fs.readFileSync(f, 'utf8'));
    S.dialogs.forEach(t => ok(same(t), '对话没有配音：' + t));
    for (const id in S.orders) S.orders[id].forEach(t => ok(same(t), '订单拼不出（' + id + '）：' + t)); }
  const plan = JSON.parse(fs.readFileSync(path.join(R, 'tools/valley-voice.json'), 'utf8'));
  for (const k in plan) ok(has(k), '还没录：' + k);
  const { spoken } = require('../tools/valley-voice-plan.js');
  [['2个', '两个'], ['12个', '十二个'], ['2月2日', '二月二日'], ['2026年', '二零二六年'], ['3.05元', '三点零五元'], ['4分之1', '四分之一'], ['第2排', '第二排'], ['105封', '一百零五封'],
    ['110颗', '一百一十颗'], ['2.5米', '二点五米'], ['2千克', '两千克'], ['1米=100厘米', '一米等于一百厘米'], ['2000千米', '两千千米'], ['200克', '二百克'], ['1030', '一千零三十'], ['要送2家店', '要送两家店'], ['进了2箱邮票', '进了两箱邮票'], ['第2家', '第二家'], ['涂了十分之2米的', '涂了十分之二米的'], ['2分之1', '二分之一'], ['校验码是2', '叫验码是二'], ['0.8米再长', '零点八米再常'], ['露出水面0.2米', '路出水面零点二米']]
    .forEach(([a, b]) => ok(spoken(a) === b, '读法不对：' + a + ' → ' + spoken(a)));
}
/* 从没见过的数也要能念 */
for (let i = 0; i < 1000; i += 7) ok(V.numParts(String(i), has), '数字念不出：' + i);
[1000, 1005, 1015, 2350, 9999].forEach(i => ok(V.numParts(String(i), has), '数字念不出：' + i));
['0.1', '9.99', '72.4', '12.05', '第37', '第100'].forEach(n => ok(V.numParts(n, has), '数字念不出：' + n));
console.log(fail.slice(0, 12).join('\n')); console.log('配音：通过 ' + pass + ' 项，失败 ' + fail.length + ' 项');
process.exit(fail.length ? 1 : 0);
