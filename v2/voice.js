/* 彩虹谷 · 朗读配音（和拾字岛同一个声音：微软“晓晓”，提前录好）
 * 录音在 voice/ 文件夹：几十个 mp3 包 + index.json（每一小段在哪个包、从第几个字节开始、多长）。
 * 订单里的数字每次不同，所以：先找整句录音；没有就按句号拆；再没有按逗号拆；还没有就在数字前面断开，一段一段接起来。
 * 实在拼不出来、或者没有网络时，退回设备自带的声音。
 * 这里的拆句规则，录音脚本（tools/valley-voice.js）和自动检查（test/run9.js）也在用，改了要三处一起跑。 */
(function (root) {
  'use strict';
  const V = {};
  /* 画面文字 → 要念的文字：去掉标签、表情和空格 */
  V.norm = t => String(t).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, '').replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F\u200D]/gu, '').replace(/[\s\u00a0]+/g, '');
  const END = /[，。？！；：～、…]+$/;
  V.key = t => t.replace(END, '');
  const cut = (t, re) => t.split(re).filter(x => V.key(x));
  V.sentences = t => cut(t, /(?<=[。？！…])(?![。？！…])/);
  V.clauses = t => cut(t, /(?<=[，；：～、])/);
  /* 只在数字前面断开：把 | 3米和 | 4.5米的两根竹竿接起来。“4分之1”“第4”都算一个数 */
  const NUM = /第?\d+(?:\.\d+)?(?:分之\d+)?/g;
  V.pieces = c => {
    const out = []; let last = 0, m; NUM.lastIndex = 0;
    while ((m = NUM.exec(c))) { if (m.index > last) out.push(c.slice(last, m.index)); last = m.index; }
    out.push(c.slice(last));
    return out;
  };
  V.numTail = p => { const m = p.match(/^(第?\d+(?:\.\d+)?(?:分之\d+)?)(.*)$/); return m ? [m[1], m[2]] : null; };
  /* 一个数怎么拼：先整个找；小数找“整数 + 点几”；一千以上找“几千 + 后面” */
  V.numParts = (n, has) => {
    if (has('n' + n)) return ['n' + n];
    let m = n.match(/^(\d+)\.(\d+)$/);
    if (m) { const a = V.numParts(m[1], has), b = 'd' + m[2]; return a && has(b) ? a.concat(b) : null; }
    m = n.match(/^(\d)(\d{3})$/);
    if (m) { const r = +m[2], h = 'n' + m[1] + '000'; if (!has(h)) return null; if (!r) return [h]; return r < 100 ? (has('z' + r) ? [h, 'z' + r] : null) : (has('n' + r) ? [h, 'n' + r] : null); }
    return null;
  };
  /* 一句话 → [[录音编号, 念完停多久（秒）], …]；拼不出来返回 null */
  const pause = t => /[。？！…]$/.test(t) ? .32 : /[，；：～]$/.test(t) ? .16 : /、$/.test(t) ? .1 : .02;
  V.plan = (text, has) => {
    const t = V.norm(text), out = [];
    if (!V.key(t)) return null;
    if (has(V.key(t))) return [[V.key(t), 0]];
    for (const s of V.sentences(t)) {
      if (has(V.key(s))) { out.push([V.key(s), pause(s)]); continue; }
      for (const c of V.clauses(s)) {
        const k = V.key(c), gap = pause(c);
        if (has(k)) { out.push([k, gap]); continue; }
        for (const p of V.pieces(k)) {
          if (has(p)) { out.push([p, 0]); continue; }
          const nt = V.numTail(p); if (!nt) return null;
          const ns = V.numParts(nt[0], has); if (!ns) return null;
          ns.forEach(n => out.push([n, 0]));
          if (nt[1]) { if (!has('t' + nt[1])) return null; out.push(['t' + nt[1], 0]); }
        }
        out[out.length - 1][1] = gap;
      }
    }
    return out;
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = V; return; }

  /* ───────── 播放 ───────── */
  const BASE = (/\/v2\//.test(location.pathname) ? '../' : '') + 'voice/';
  const checking = /[?&]check\b/.test(location.search);
  let idx = null, seq = 0, live = [], warmT = 0;
  const whole = {}, clips = {};
  const get = (url, hdr) => fetch(url, hdr ? { headers: hdr } : {}).then(r => { if (!r.ok) throw new Error(r.status); return r; });
  const index = () => idx || (idx = get(BASE + 'index.json').then(r => r.json()).catch(e => { idx = null; throw e; }));
  /* 只下这一小段；服务器不认“只要一段”时会给整包，那就留着整包切 */
  const bytes = ([p, at, len]) => whole[p] ? whole[p].then(b => b.slice(at, at + len))
    : get(BASE + p + '.mp3', { Range: 'bytes=' + at + '-' + (at + len - 1) }).then(r => r.arrayBuffer().then(b => {
      if (r.status === 206 && b.byteLength === len) return b;
      if (b.byteLength >= at + len) { whole[p] = Promise.resolve(b); return b.slice(at, at + len); }
      throw new Error('range');
    }));
  const raw = (I, k) => clips[k] || (clips[k] = bytes(I.clips[k]).catch(e => { delete clips[k]; throw e; }));
  const has = I => k => Object.prototype.hasOwnProperty.call(I.clips, k);
  /* mp3 前后会带一点点空白，接起来会一顿一顿的：找到真正有声音的那一段 */
  const span = buf => {
    if (buf._sp) return buf._sp;
    const d = buf.getChannelData(0), sr = buf.sampleRate, th = .008;
    let a = 0, b = d.length - 1;
    while (a < b && Math.abs(d[a]) < th) a++;
    while (b > a && Math.abs(d[b]) < th) b--;
    a = Math.max(0, a - sr * .012); b = Math.min(d.length, b + sr * .03);
    return (buf._sp = [a / sr, (b - a) / sr]);
  };
  const decoded = {};
  const clip = (I, k, ac) => decoded[k] || (decoded[k] = raw(I, k).then(b => new Promise((ok, no) => ac.decodeAudioData(b.slice(0), ok, no))).catch(e => { delete decoded[k]; throw e; }));
  V.stop = () => { seq++; live.forEach(s => { try { s.onended = null; s.stop(); } catch (e) { /* 已经停了 */ } }); if (live.length) App.music.duck(false); live = []; };
  /* 念一句；念不了就调用 fallback（设备自带的声音） */
  V.speak = (text, ac, fallback) => {
    V.stop(); const my = seq;
    return index().then(I => {
      const pl = V.plan(text, has(I)); if (!pl) throw new Error('没有录音');
      return Promise.all(pl.map(([k]) => clip(I, k, ac))).then(bufs => {
        if (my !== seq) return;
        let t = ac.currentTime + .05; App.music.duck(true);
        live = bufs.map((b, i) => {
          const s = ac.createBufferSource(), [from, dur] = span(b);
          s.buffer = b; s.connect(ac.destination); s.start(t, from, dur); t += dur + pl[i][1]; return s;
        });
        live[live.length - 1].onended = () => { if (my === seq) { live = []; App.music.duck(false); } };
        V.last = { plan: pl, end: t };
      });
    }).catch(() => { if (my === seq) fallback(); });
  };
  /* 订单、对话一出现，悄悄先下好这一句，点喇叭马上就能念 */
  V.warm = text => {
    if (checking) return;
    clearTimeout(warmT);
    warmT = setTimeout(() => index().then(I => { const pl = V.plan(text, has(I)); if (pl) pl.forEach(([k]) => raw(I, k).catch(() => { })); }).catch(() => { }), 700);
  };
  root.Voice = V;
})(typeof window !== 'undefined' ? window : globalThis);
