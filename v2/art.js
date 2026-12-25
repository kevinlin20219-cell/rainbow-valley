/* 彩虹谷 · 画：物品、居民、树、帐篷、小摊、摩天轮，全部用图形画（不用系统表情，在哪台设备上都是同一个样子） */
(function () {
  'use strict';
  const INKED = new Map();
  const svg = (px, vb, inner, cls) => { let s = INKED.get(inner); if (s == null) { s = window.VInk ? window.VInk(inner, vb[0] > 200 ? 2.6 : 2) : inner; INKED.set(inner, s); }
    return '<svg class="art' + (cls ? ' ' + cls : '') + '" width="' + px + '" height="' + Math.round(px * vb[1] / vb[0]) + '" viewBox="0 0 ' + vb[0] + ' ' + vb[1] + '">' + s + '</svg>'; };
  /* 描边：照拾字岛的画法，主要的块都加一圈深可可色细线。
     不描：半透明的（影子、高光、腮红）、不填色的线、很小的点、很深的颜色（眼睛）、标了 ni 的（耳朵里、嘴巴周围） */
  const LINE = '#6b4650';
  const lum = c => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c); if (!m) return 1; let x = m[1]; if (x.length === 3) x = x.replace(/./g, '$&$&');
    const n = parseInt(x, 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
  const num = (a, k) => { const m = new RegExp('\\b' + k + '="([\\d.]+)"').exec(a); return m ? +m[1] : null; };
  function ink(s, w) {
    w = w || 2;
    return s.replace(/<(path|ellipse|circle|rect|polygon)\b([^>]*?)(\/?)>/g, (m, tag, a, sl) => {
      if (/\b(opacity|fill-opacity)=|class="ni"|fill="none"|fill="rgba/.test(a)) return m;
      const f = (/\bfill="([^"]+)"/.exec(a) || [])[1];
      if (!f) return m;
      if (!/^url\(/.test(f) && lum(f) < 0.3) return m;
      const r = tag === 'circle' ? num(a, 'r') : tag === 'ellipse' ? Math.min(num(a, 'rx') || 0, num(a, 'ry') || 0) : tag === 'rect' ? Math.min(num(a, 'width') || 0, num(a, 'height') || 0) / 2 : 99;
      if (r !== null && r < 4.6) return m;
      const st = (/\bstroke="([^"]+)"/.exec(a) || [])[1];
      if (st) { if (/^#f{3,6}$/i.test(st) || /^rgba|^url/.test(st)) return m; return '<' + tag + a.replace(/\bstroke="[^"]+"/, 'stroke="' + LINE + '"').replace(/\bstroke-width="([\d.]+)"/, (q, v) => 'stroke-width="' + Math.min(+v, w + 0.6) + '"') + ' stroke-linejoin="round"' + sl + '>'; }
      return '<' + tag + a + ' stroke="' + LINE + '" stroke-width="' + w + '" stroke-linejoin="round"' + sl + '>';
    });
  }
  /* 几个圆拼成一团（树冠、灌木）：先画一层大一圈的深色，再画本色，只留外轮廓 */
  const union = (cs, w) => '<g fill="' + LINE + '">' + cs.map(c => '<circle class="ni" cx="' + c[0] + '" cy="' + c[1] + '" r="' + (c[2] + (w || 2)) + '"/>').join('') + '</g>' +
    cs.map(c => '<circle class="ni" cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + c[3] + '"/>').join('');
  window.VInk = ink; window.InkLine = LINE;

  /* 主角可以选：小兔（原来的）、小羊、小猫、小狗。坐标和小兔一样（宽 120，头在 52–124），衣服帽子配饰都通用 */
  const wool = cs => '<g fill="' + LINE + '">' + cs.map(c => '<circle class="ni" cx="' + c[0] + '" cy="' + c[1] + '" r="' + (c[2] + 2) + '"/>').join('') + '</g>' +
    cs.map(c => '<circle class="ni" cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#fffaf3"/>').join('') + '<ellipse cx="52" cy="50" rx="9" ry="4" fill="#fff" opacity=".8"/>';
  window.HERO_SP = {
    sheep: { n: '羊', fur: 'url(#hsSheep)', limb: '#efd6b8', arm: '#f6e4cc', nose: '#f08aa8',
      ears: '<g class="ear l"><ellipse cx="20" cy="84" rx="16" ry="8" fill="#efd6b8" transform="rotate(-22 20 84)"/><ellipse class="ni" cx="22" cy="84" rx="8" ry="4" fill="#ffc3d2" transform="rotate(-22 22 84)"/></g>' +
        '<g class="ear r"><ellipse cx="100" cy="84" rx="16" ry="8" fill="#efd6b8" transform="rotate(22 100 84)"/><ellipse class="ni" cx="98" cy="84" rx="8" ry="4" fill="#ffc3d2" transform="rotate(22 98 84)"/></g>',
      top: wool([[36, 62, 11], [46, 52, 12], [60, 48, 13], [74, 52, 12], [84, 62, 11], [60, 60, 11]]) },
    cat: { n: '猫', fur: 'url(#hsCat)', limb: '#f3a95c', arm: '#f9bd7c', nose: '#f07a98',
      ears: '<g class="ear l"><path d="M22 72 L28 30 L56 56z" fill="url(#hsCat)"/><path class="ni" d="M30 62 L33 42 L47 56z" fill="#ffb0c0"/></g>' +
        '<g class="ear r"><path d="M98 72 L92 30 L64 56z" fill="url(#hsCat)"/><path class="ni" d="M90 62 L87 42 L73 56z" fill="#ffb0c0"/></g>',
      top: '<path d="M52 56 l3 9 M60 54 v10 M68 56 l-3 9" stroke="#df8a3c" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M22 90 l-9 -2 M22 96 l-9 2 M98 90 l9 -2 M98 96 l9 2" stroke="' + LINE + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>' },
    dog: { n: '狗', fur: 'url(#hsDog)', limb: '#e9964a', arm: '#f3ad66', nose: '#5a3c2c',
      ears: '<g class="ear l"></g><g class="ear r"></g>',
      top: '<path d="M28 58 Q8 60 12 90 Q16 106 30 96 Q34 76 44 62z" fill="#d9843c"/><path d="M92 58 Q112 60 108 90 Q104 106 90 96 Q86 76 76 62z" fill="#d9843c"/>' +
        '<path class="ni" d="M60 54 Q54 70 56 84 L64 84 Q66 70 60 54z" fill="#fff6ea"/>',
      muzzle: '<ellipse class="ni" cx="60" cy="100" rx="16" ry="11" fill="#fff6ea"/>' }
  };
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    [['hsSheep', '#fffdf9', '#fff3e2', '#ecd3b2'], ['hsCat', '#fff1d6', '#ffc684', '#ef9a4c'], ['hsDog', '#ffe9c9', '#f8b46b', '#df8a3c']].map(g =>
      '<radialGradient id="' + g[0] + '" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="' + g[1] + '"/><stop offset=".55" stop-color="' + g[2] + '"/><stop offset="1" stop-color="' + g[3] + '"/></radialGradient>').join('') + '</defs></svg>');
  const hi = (x, y, rx, ry, rot) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity=".55" transform="rotate(' + (rot || -30) + ' ' + x + ' ' + y + ')"/>';

  const ITEM = {
    berry: '<path d="M50 92 C18 74 12 44 30 32 C40 26 50 32 50 32 C50 32 60 26 70 32 C88 44 82 74 50 92z" fill="#ff5c7a"/><path d="M50 92 C34 80 26 62 28 46 C40 70 60 78 76 60 C72 76 62 86 50 92z" fill="#e8405f" opacity=".5"/>' +
      [[38, 48], [52, 44], [64, 52], [44, 62], [58, 66], [50, 78]].map(p => '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2.6" ry="3.6" fill="#ffe9a8"/>').join('') +
      '<path d="M50 34 C40 20 26 22 22 28 C32 30 40 36 50 34 C60 36 68 30 78 28 C74 22 60 20 50 34z" fill="#4cc38a"/><path d="M50 34 Q50 20 56 12" fill="none" stroke="#3aa873" stroke-width="5" stroke-linecap="round"/>' + hi(36, 44, 7, 4),
    wheat: '<path d="M50 96 Q48 60 52 30" fill="none" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/>' +
      [[52, 14, 0], [40, 26, -28], [64, 28, 28], [38, 42, -28], [66, 44, 28], [38, 58, -28], [66, 60, 28]].map(p => '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="8" ry="13" fill="#ffd166" stroke="#e9b23f" stroke-width="2" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')"/>').join('') +
      '<path d="M50 80 Q34 78 26 66 M52 74 Q68 74 76 62" fill="none" stroke="#b9cf6a" stroke-width="5" stroke-linecap="round"/>',
    egg: '<ellipse cx="50" cy="90" rx="26" ry="5" fill="#000" opacity=".1"/><path d="M50 12 C72 12 84 44 84 62 C84 80 70 92 50 92 C30 92 16 80 16 62 C16 44 28 12 50 12z" fill="#fff4dc" stroke="#f0d7a8" stroke-width="3"/>' +
      '<path d="M50 92 C34 92 22 84 18 70 C34 82 62 84 82 68 C78 82 66 92 50 92z" fill="#f3dcb0" opacity=".7"/><circle cx="36" cy="66" r="6" fill="#ffb3c1" opacity=".7"/><circle cx="64" cy="66" r="6" fill="#ffb3c1" opacity=".7"/>' +
      '<circle cx="41" cy="56" r="3" fill="#5a4350"/><circle cx="59" cy="56" r="3" fill="#5a4350"/><path d="M46 64 Q50 68 54 64" fill="none" stroke="#5a4350" stroke-width="2.4" stroke-linecap="round"/>' + hi(36, 32, 9, 5),
    flower: '<path d="M50 96 Q52 60 44 38 M50 78 Q66 70 70 52" fill="none" stroke="#4cc38a" stroke-width="5" stroke-linecap="round"/><path d="M50 84 Q32 82 26 70 Q42 68 50 84z" fill="#6fd6a0"/>' +
      [[36, 30, -16], [72, 44, 18]].map(p => '<g transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')"><path d="M' + (p[0] - 18) + ' ' + (p[1] + 14) + ' Q' + (p[0] - 20) + ' ' + (p[1] - 18) + ' ' + p[0] + ' ' + (p[1] - 20) + ' Q' + (p[0] + 20) + ' ' + (p[1] - 18) + ' ' + (p[0] + 18) + ' ' + (p[1] + 14) +
        ' Q' + (p[0] + 9) + ' ' + (p[1] + 6) + ' ' + p[0] + ' ' + (p[1] + 14) + ' Q' + (p[0] - 9) + ' ' + (p[1] + 6) + ' ' + (p[0] - 18) + ' ' + (p[1] + 14) + 'z" fill="#b99bff" stroke="#9a78ee" stroke-width="2.5"/><circle cx="' + p[0] + '" cy="' + (p[1] + 12) + '" r="4" fill="#ffe08a"/>' + hi(p[0] - 7, p[1] - 6, 5, 3) + '</g>').join(''),
    shell: '<path d="M50 88 C20 88 8 62 14 42 C22 18 78 18 86 42 C92 62 80 88 50 88z" fill="#ffe3ee" stroke="#f3a9c4" stroke-width="3"/>' +
      [[50, 24], [32, 30], [68, 30], [20, 46], [80, 46]].map(p => '<path d="M50 86 L' + p[0] + ' ' + p[1] + '" stroke="#f3a9c4" stroke-width="2.5" stroke-linecap="round"/>').join('') +
      '<path d="M38 88 Q50 98 62 88z" fill="#f7bcd2" stroke="#f3a9c4" stroke-width="3"/><circle cx="50" cy="64" r="9" fill="#fff" stroke="#e9dff7" stroke-width="2"/>' + hi(47, 61, 3, 2) + hi(30, 44, 8, 4),
    bread: '<ellipse cx="50" cy="86" rx="38" ry="6" fill="#000" opacity=".1"/><path d="M12 62 C6 40 22 28 34 32 C38 18 62 18 66 32 C80 28 94 40 88 62 C88 78 76 84 50 84 C24 84 12 78 12 62z" fill="#f6c177" stroke="#d99a4e" stroke-width="3"/>' +
      '<path d="M16 66 C30 76 70 76 84 66 C84 78 72 84 50 84 C28 84 16 78 16 66z" fill="#e8a95c" opacity=".7"/><path d="M34 44 Q40 52 36 60 M50 40 Q56 50 52 60 M66 44 Q72 52 68 60" fill="none" stroke="#fff3d6" stroke-width="4" stroke-linecap="round"/>' + hi(30, 40, 9, 4),
    cake: '<ellipse cx="50" cy="90" rx="40" ry="6" fill="#000" opacity=".1"/><path d="M12 54 L84 40 L88 82 L14 86z" fill="#ffe9c9" stroke="#e9c48f" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M13 66 L86 56 L86.6 62 L13.4 72z" fill="#ff8fab"/><path d="M12 54 L84 40 L60 30 L10 44z" fill="#fff" stroke="#f5dce4" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M12 54 Q20 62 28 53 Q38 62 48 49 Q58 58 68 45 Q76 52 84 40" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M40 36 C30 30 30 18 40 16 C44 14 48 18 48 18 C48 18 52 14 56 16 C64 20 60 32 48 38z" fill="#ff5c7a"/><path d="M40 18 Q48 12 56 18" fill="none" stroke="#4cc38a" stroke-width="5" stroke-linecap="round"/>',
    bracelet: '<circle cx="50" cy="50" r="32" fill="none" stroke="#e7d9f7" stroke-width="3"/>' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => { const a = (i * 30 + 60) * Math.PI / 180, c = ['#ff9bb3', '#fff3e6', '#8fe0c2', '#ffd66b'][i % 4]; return '<circle cx="' + (50 + 32 * Math.cos(a)).toFixed(1) + '" cy="' + (50 + 32 * Math.sin(a)).toFixed(1) + '" r="8" fill="' + c + '" stroke="rgba(90,67,80,.18)" stroke-width="1.5"/><circle cx="' + (47.5 + 32 * Math.cos(a)).toFixed(1) + '" cy="' + (47.5 + 32 * Math.sin(a)).toFixed(1) + '" r="2.4" fill="#fff" opacity=".8"/>'; }).join('') +
      '<path d="M50 92 C34 92 28 78 32 68 C38 58 62 58 68 68 C72 78 66 92 50 92z" fill="#ffe3ee" stroke="#f3a9c4" stroke-width="2.5"/><path d="M50 90 L50 66 M50 90 L40 70 M50 90 L60 70" stroke="#f3a9c4" stroke-width="2"/>',
    dress: '<path d="M36 10 L44 10 Q50 18 56 10 L64 10 L68 34 Q60 40 50 40 Q40 40 32 34z" fill="#c9b3ff" stroke="#9a78ee" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M32 34 Q50 44 68 34 L90 84 Q70 96 50 92 Q30 96 10 84z" fill="#b99bff" stroke="#9a78ee" stroke-width="3" stroke-linejoin="round"/><path d="M30 38 Q50 48 70 38" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
      [[34, 66], [56, 60], [70, 76], [46, 80], [22, 80]].map(p => '<g>' + [0, 72, 144, 216, 288].map(a => '<circle cx="' + (p[0] + 5 * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (p[1] + 5 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="3.6" fill="#fff"/>').join('') + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="#ffd166"/></g>').join('')
  };

  /* 居民：和小兔一个画法——圆脑袋、小眼睛、红脸蛋 */
  function critter(o) {
    const ears = o.ear === 'none' ? '' : o.ear === 'round'
      ? '<circle cx="28" cy="24" r="16" fill="' + (o.earFur || o.fur) + '"/><circle cx="92" cy="24" r="16" fill="' + (o.earFur || o.fur) + '"/><circle class="ni" cx="28" cy="25" r="8" fill="' + o.inn + '"/><circle class="ni" cx="92" cy="25" r="8" fill="' + o.inn + '"/>'
      : o.ear === 'point'
        ? '<path d="M16 46 L22 2 L54 28z" fill="' + o.fur + '"/><path d="M104 46 L98 2 L66 28z" fill="' + o.fur + '"/><path class="ni" d="M24 36 L27 14 L42 28z" fill="' + o.inn + '"/><path class="ni" d="M96 36 L93 14 L78 28z" fill="' + o.inn + '"/>'
        : '<path d="M24 40 Q4 10 34 12 Q48 20 42 36z" fill="' + o.fur + '"/><path d="M96 40 Q116 10 86 12 Q72 20 78 36z" fill="' + o.fur + '"/><path class="ni" d="M26 34 Q16 18 32 18 Q40 24 38 32z" fill="' + o.inn + '"/><path class="ni" d="M94 34 Q104 18 88 18 Q80 24 82 32z" fill="' + o.inn + '"/>';
    return '<ellipse cx="60" cy="134" rx="34" ry="6" fill="#3c5a46" opacity=".2"/>' +
      '<ellipse cx="38" cy="130" rx="12" ry="7" fill="' + o.fur + '"/><ellipse cx="82" cy="130" rx="12" ry="7" fill="' + o.fur + '"/>' +
      '<path d="M30 126 Q26 92 60 90 Q94 92 90 126 Q60 138 30 126z" fill="' + o.fur + '"/>' + o.wear +
      '<ellipse cx="26" cy="108" rx="9" ry="13" fill="' + o.fur + '" transform="rotate(18 26 108)"/><ellipse cx="94" cy="108" rx="9" ry="13" fill="' + o.fur + '" transform="rotate(-18 94 108)"/>' +
      ears + '<ellipse cx="60" cy="56" rx="44" ry="40" fill="' + o.fur + '"/>' + (o.face || '').replace(/<(path|ellipse|circle)\b/g, '<$1 class="ni"') +
      '<ellipse cx="30" cy="68" rx="8" ry="5.5" fill="#ff9bb3" opacity=".75"/><ellipse cx="90" cy="68" rx="8" ry="5.5" fill="#ff9bb3" opacity=".75"/>' +
      '<g class="eyes"><circle cx="43" cy="54" r="5.5" fill="#4a3540"/><circle cx="77" cy="54" r="5.5" fill="#4a3540"/><circle cx="44.8" cy="52" r="2" fill="#fff"/><circle cx="78.8" cy="52" r="2" fill="#fff"/></g>' +
      o.nose + hi(40, 30, 13, 6, -24);
  }
  const RES = {
    bear: critter({ fur: '#c98f5f', inn: '#f3cfa6', ear: 'round',
      face: '<ellipse cx="60" cy="70" rx="19" ry="15" fill="#f6dcb8"/>',
      nose: '<ellipse cx="60" cy="63" rx="6.5" ry="4.8" fill="#5a3c2c"/><path d="M60 67 V72 M52 74 Q60 80 68 74" fill="none" stroke="#5a3c2c" stroke-width="2.6" stroke-linecap="round"/>',
      wear: '<path d="M38 98 Q60 106 82 98 L86 128 Q60 138 34 128z" fill="#fff" stroke="#f3dbe2" stroke-width="2"/><path d="M52 112 C48 106 54 102 60 108 C66 102 72 106 68 112 L60 120z" fill="#ff8fab"/>' +
        '<path d="M40 14 Q34 -6 50 0 Q60 -10 70 0 Q86 -6 80 14 Q60 22 40 14z" fill="#fff" stroke="#eadfe6" stroke-width="2"/>' }),
    fox: critter({ fur: '#ff9a4d', inn: '#5a3c2c', ear: 'point',
      face: '<path d="M18 62 Q36 96 60 96 Q84 96 102 62 Q88 74 76 60 Q60 78 44 60 Q32 74 18 62z" fill="#fff8ef"/>',
      nose: '<ellipse cx="60" cy="72" rx="5.5" ry="4.2" fill="#4a3540"/><path d="M53 80 Q60 86 67 80" fill="none" stroke="#4a3540" stroke-width="2.6" stroke-linecap="round"/>',
      wear: '<path d="M32 124 Q30 100 60 96 Q90 100 88 124 Q60 136 32 124z" fill="#b99bff"/><path d="M36 100 Q60 112 84 100 L84 108 Q60 120 36 108z" fill="#fff"/><circle cx="60" cy="112" r="5" fill="#ffd166"/>' }),
    pig: critter({ fur: '#ffb3c7', inn: '#ff8fab', ear: 'flop',
      face: '',
      nose: '<ellipse cx="60" cy="70" rx="15" ry="11" fill="#ff8fab"/><ellipse cx="54" cy="70" rx="3" ry="4.5" fill="#d95b82"/><ellipse cx="66" cy="70" rx="3" ry="4.5" fill="#d95b82"/><path d="M52 85 Q60 90 68 85" fill="none" stroke="#b9506f" stroke-width="2.6" stroke-linecap="round"/>',
      wear: '<path d="M32 124 Q30 100 60 96 Q90 100 88 124 Q60 136 32 124z" fill="#7cc6f5"/><path d="M52 98 L60 110 L68 98" fill="#fff"/><path d="M60 110 V130" stroke="#fff" stroke-width="3"/><circle cx="60" cy="118" r="2.6" fill="#ffd166"/>' +
        '<path d="M30 20 Q60 -4 90 20 L92 26 Q60 16 28 26z" fill="#f2c56b"/><path d="M40 16 Q60 -14 80 16z" fill="#f7d98a"/><path d="M40 15 Q60 9 80 15" fill="none" stroke="#e8705f" stroke-width="5"/>' })
  };

  /* 小客人：牛婶婶、小鸡、胖达（原来是表情图标） */
  RES.cow = critter({ fur: '#fffaf2', inn: '#ffc7d6', ear: 'flop',
    face: '<path d="M70 22 Q94 18 98 44 Q86 52 74 42 Q66 32 70 22z" fill="#8a6650"/><path d="M24 50 Q20 34 34 34 Q40 44 32 54z" fill="#8a6650"/>',
    nose: '<ellipse cx="60" cy="78" rx="24" ry="14" fill="#ffc7d6"/><ellipse cx="51" cy="77" rx="3.2" ry="4.2" fill="#c25a7a"/><ellipse cx="69" cy="77" rx="3.2" ry="4.2" fill="#c25a7a"/><path d="M53 87 Q60 91 67 87" fill="none" stroke="#b9506f" stroke-width="2.4" stroke-linecap="round"/>',
    wear: '<path d="M34 8 Q30 -4 40 0 L44 16z M86 8 Q90 -4 80 0 L76 16z" fill="#f3d9a6" stroke="#d9b77a" stroke-width="1.5"/><path d="M32 124 Q30 100 60 96 Q90 100 88 124 Q60 136 32 124z" fill="#9ad97a"/><path d="M44 102 Q60 110 76 102 L74 124 Q60 130 46 124z" fill="#fff"/><circle cx="60" cy="112" r="4" fill="#ff8fab"/>' });
  RES.chick = critter({ fur: '#ffe066', inn: '#ffd23a', ear: 'none',
    face: '<path d="M52 20 Q54 4 60 14 Q66 2 68 18 Q62 22 52 20z" fill="#ffc93a"/>',
    nose: '<path d="M51 64 Q60 58 69 64 L60 75z" fill="#ff9f43" stroke="#e07b25" stroke-width="1.5" stroke-linejoin="round"/>',
    wear: '<path d="M40 98 Q60 108 80 98 L80 104 Q60 114 40 104z" fill="#7cc6f5"/><path d="M60 106 L52 118 L60 114 L68 118z" fill="#7cc6f5"/>' });
  RES.panda = critter({ fur: '#ffffff', inn: '#4a4050', ear: 'round', earFur: '#4a4050',
    face: '<ellipse cx="42" cy="56" rx="12" ry="14" fill="#4a4050" transform="rotate(-24 42 56)"/><ellipse cx="78" cy="56" rx="12" ry="14" fill="#4a4050" transform="rotate(24 78 56)"/><circle cx="43" cy="54" r="7.5" fill="#fff"/><circle cx="77" cy="54" r="7.5" fill="#fff"/>',
    nose: '<ellipse cx="60" cy="68" rx="6" ry="4.5" fill="#4a4050"/><path d="M52 76 Q60 82 68 76" fill="none" stroke="#4a4050" stroke-width="2.6" stroke-linecap="round"/>',
    wear: '<path d="M32 124 Q30 100 60 96 Q90 100 88 124 Q60 136 32 124z" fill="#4a4050"/><path d="M38 100 Q60 112 82 100 L82 108 Q60 120 38 108z" fill="#ff8fab"/>' });
  RES.cat = critter({ fur: '#ffe2b0', inn: '#ffb3c1', ear: 'point',
    face: '<path d="M22 60 Q40 92 60 92 Q80 92 98 60 Q84 70 60 70 Q36 70 22 60z" fill="#fff8ef"/><path d="M46 20 L52 34 M60 16 V32 M74 20 L68 34" stroke="#f0b877" stroke-width="5" stroke-linecap="round"/>',
    nose: '<path d="M56 68 H64 L60 73z" fill="#ff8fab"/><path d="M60 73 Q54 80 48 76 M60 73 Q66 80 72 76" fill="none" stroke="#4a3540" stroke-width="2.4" stroke-linecap="round"/><path d="M14 66 H26 M14 74 H26 M94 66 H106 M94 74 H106" stroke="#e9c48f" stroke-width="2" stroke-linecap="round"/>',
    wear: '<path d="M40 96 Q60 106 80 96 L80 102 Q60 112 40 102z" fill="#ff6f96"/><circle cx="60" cy="108" r="6" fill="#ffd166" stroke="#e9b23f" stroke-width="1.5"/>' });
  const PASS = [['#d9d9e8', '#fff', 'round'], ['#bfe3c9', '#fff', 'flop'], ['#ffe08a', '#fff8ef', 'round'], ['#c9b3ff', '#fff', 'point'], ['#a9d8f5', '#fff', 'flop'], ['#f5c0a0', '#fff8ef', 'point']].map(p => critter({ fur: p[0], inn: p[1], ear: p[2], face: '',
    nose: '<ellipse cx="60" cy="68" rx="5" ry="3.8" fill="#4a3540"/><path d="M53 76 Q60 82 67 76" fill="none" stroke="#4a3540" stroke-width="2.6" stroke-linecap="round"/>', wear: '' }));
  const tree = (kind) => kind === 'pine'
    ? '<ellipse cx="50" cy="114" rx="26" ry="5" fill="#3c5a46" opacity=".22"/><rect x="44" y="92" width="12" height="22" rx="4" fill="#a9795a"/><path d="M50 6 L78 46 H22z" fill="#6fcf97"/><path d="M50 30 L84 74 H16z" fill="#5cc088"/><path d="M50 54 L90 100 H10z" fill="#4bb27a"/><path d="M50 6 L60 20 H40z M50 30 L62 46 H38z" fill="#9be0b6" opacity=".7"/>'
    : '<ellipse cx="50" cy="114" rx="30" ry="5" fill="#3c5a46" opacity=".22"/><path d="M44 112 Q46 84 42 70 H58 Q54 84 56 112z" fill="#b07d5c"/>' + union([[30, 58, 24, '#63c68c'], [70, 58, 24, '#63c68c'], [50, 38, 30, '#7bd69f'], [50, 66, 24, '#58bb81']]) +
      '<circle cx="38" cy="28" r="10" fill="#a8ecc0" opacity=".7"/><circle cx="32" cy="62" r="4" fill="#ff8fab"/><circle cx="64" cy="48" r="4" fill="#ff8fab"/><circle cx="56" cy="74" r="4" fill="#ffd166"/>';
  const bush = kind => kind === 'beet'
    ? '<ellipse cx="50" cy="84" rx="42" ry="10" fill="#b98a5e"/>' + [26, 50, 74].map((x, i) => '<path d="M' + x + ' 70 Q' + (x - 14) + ' 44 ' + (x - 4) + ' 34 Q' + (x + 2) + ' 52 ' + x + ' 70 Q' + (x + 14) + ' 42 ' + (x + 6) + ' 30 Q' + (x - 2) + ' 50 ' + x + ' 70" fill="#63c68c"/><circle cx="' + x + '" cy="' + (78 - (i % 2) * 2) + '" r="11" fill="#c9467a"/><circle cx="' + (x - 3) + '" cy="' + (74 - (i % 2) * 2) + '" r="3" fill="#f08ab0"/>').join('')
    : kind === 'pail'
    ? '<ellipse cx="50" cy="90" rx="36" ry="6" fill="#3c5a46" opacity=".2"/><path d="M30 44 Q30 36 38 34 H62 Q70 36 70 44 V84 Q70 90 64 90 H36 Q30 90 30 84z" fill="#e9eef5"/><path d="M30 50 H70 V60 H30z" fill="#7fc4f5"/><rect x="40" y="24" width="20" height="12" rx="4" fill="#cfd9e6"/><path d="M36 46 Q36 40 42 40" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : kind === 'nest'
    ? '<ellipse cx="50" cy="74" rx="40" ry="18" fill="#e0b46a"/><ellipse cx="50" cy="68" rx="32" ry="11" fill="#c9954a"/><path d="M14 72 Q30 86 50 82 M86 72 Q70 86 50 82 M22 64 Q40 60 50 66" fill="none" stroke="#f3d79a" stroke-width="3" stroke-linecap="round"/>'
    : kind === 'field'
      ? '<path d="M10 88 Q50 70 90 88z" fill="#e9c877"/>' + [22, 36, 50, 64, 78].map((x, i) => '<path d="M' + x + ' 86 Q' + (x + (i % 2 ? 4 : -4)) + ' 66 ' + x + ' 52" fill="none" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/>').join('')
      : kind === 'sand'
        ? '<ellipse cx="50" cy="80" rx="42" ry="12" fill="#ffeccb"/><ellipse cx="38" cy="78" rx="18" ry="5" fill="#fff6e3"/>'
        : '<ellipse cx="50" cy="90" rx="38" ry="6" fill="#3c5a46" opacity=".2"/>' + union([[30, 70, 20, '#63c68c'], [70, 70, 20, '#63c68c'], [50, 58, 24, '#7bd69f']]) + '<circle cx="42" cy="50" r="7" fill="#a8ecc0" opacity=".7"/>';
  const TENT = '<ellipse cx="80" cy="132" rx="70" ry="8" fill="#3c5a46" opacity=".2"/><path d="M14 70 L80 16 L146 70 V124 Q80 138 14 124z" fill="#fff"/>' +
    [0, 1, 2, 3, 4].map(i => '<path d="M80 16 L' + (14 + i * 26.4 + 13.2) + ' 70 H' + (14 + i * 26.4 + 26.4) + 'z" fill="#ff8a9d"/>').join('') +
    [0, 1, 2].map(i => '<rect x="' + (27 + i * 52.8) + '" y="70" width="26.4" height="56" fill="#ffb3c1"/>').join('') +
    '<path d="M14 70 Q27 82 40.4 70 Q53.6 82 66.8 70 Q80 82 93.2 70 Q106.4 82 119.6 70 Q132.8 82 146 70" fill="#ff6b81" stroke="#fff" stroke-width="2"/>' +
    '<path d="M62 126 Q62 88 80 86 Q98 88 98 126z" fill="#7a4a5a"/><path d="M80 16 V2" stroke="#b07d5c" stroke-width="3"/><path d="M80 2 L98 8 L80 14z" fill="#ffd166"/>';
  const STALL = '<ellipse cx="70" cy="118" rx="58" ry="7" fill="#3c5a46" opacity=".2"/><rect x="18" y="40" width="6" height="74" fill="#b07d5c"/><rect x="116" y="40" width="6" height="74" fill="#b07d5c"/>' +
    '<rect x="14" y="70" width="112" height="44" rx="8" fill="#fff3df" stroke="#e9c48f" stroke-width="3"/><rect x="14" y="70" width="112" height="12" rx="6" fill="#f6c177"/>' +
    '<path d="M6 44 L20 12 H120 L134 44z" fill="#fff"/>' + [0, 1, 2, 3].map(i => '<path d="M' + (20 + i * 28.6) + ' 12 H' + (34.3 + i * 28.6) + ' L' + (38 + i * 32) + ' 44 H' + (6 + i * 32) + 'z" fill="#ff8fab"/>').join('') +
    '<path d="M6 44 Q22 58 38 44 Q54 58 70 44 Q86 58 102 44 Q118 58 134 44" fill="#ff6f96" stroke="#fff" stroke-width="2"/>' +
    '<circle cx="44" cy="66" r="9" fill="#f6c177"/><circle cx="70" cy="64" r="10" fill="#ff8fab"/><circle cx="96" cy="66" r="9" fill="#b99bff"/>';
  const WHEEL = '<ellipse cx="70" cy="146" rx="46" ry="6" fill="#3c5a46" opacity=".2"/><path d="M70 70 L44 144 M70 70 L96 144" stroke="#c9a2d8" stroke-width="7" stroke-linecap="round"/>' +
    '<g class="spin"><circle cx="70" cy="70" r="56" fill="none" stroke="#ff8fab" stroke-width="6"/><circle cx="70" cy="70" r="40" fill="none" stroke="#ffd6e0" stroke-width="3"/>' +
    [0, 45, 90, 135].map(a => '<path d="M70 14 V126" stroke="#ffc2d4" stroke-width="3" transform="rotate(' + a + ' 70 70)"/>').join('') +
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4, c = ['#ff6b81', '#ff9f43', '#ffd32a', '#7bed9f', '#48dbfb', '#5f8bff', '#b983ff', '#ff9bb3'][i]; return '<circle cx="' + (70 + 56 * Math.cos(a)).toFixed(1) + '" cy="' + (70 + 56 * Math.sin(a)).toFixed(1) + '" r="10" fill="' + c + '" stroke="#fff" stroke-width="3"/>'; }).join('') +
    '</g><circle cx="70" cy="70" r="11" fill="#fff" stroke="#ff8fab" stroke-width="4"/>';

  const DECO = {
    tulip: '<path d="M50 96 V52" stroke="#4cc38a" stroke-width="6" stroke-linecap="round"/><path d="M50 84 Q30 80 26 62 Q44 64 50 84z M50 78 Q70 74 74 58 Q56 60 50 78z" fill="#6fd6a0"/><path d="M30 28 Q40 40 50 26 Q60 40 70 28 Q76 58 50 60 Q24 58 30 28z" fill="#ff7f9f"/><path d="M42 34 Q50 50 58 34 Q56 54 50 56 Q44 54 42 34z" fill="#ff5c7a"/>',
    mush: '<ellipse cx="50" cy="92" rx="26" ry="5" fill="#3c5a46" opacity=".2"/><path d="M38 90 Q34 62 42 54 H58 Q66 62 62 90z" fill="#fff4dc" stroke="#f0d7a8" stroke-width="2"/><path d="M10 56 Q14 16 50 14 Q86 16 90 56 Q50 68 10 56z" fill="#ff6b81"/><circle cx="34" cy="36" r="8" fill="#fff"/><circle cx="60" cy="28" r="6" fill="#fff"/><circle cx="70" cy="46" r="7" fill="#fff"/><circle cx="50" cy="50" r="12" fill="#ffe08a" opacity=".55"/>',
    tree: '<ellipse cx="50" cy="94" rx="24" ry="5" fill="#3c5a46" opacity=".2"/><path d="M45 92 Q47 72 44 62 H56 Q53 72 55 92z" fill="#b07d5c"/><circle cx="34" cy="50" r="20" fill="#63c68c"/><circle cx="66" cy="50" r="20" fill="#63c68c"/><circle cx="50" cy="34" r="24" fill="#7bd69f"/><circle cx="36" cy="46" r="6" fill="#ff9f43"/><circle cx="60" cy="34" r="6" fill="#ff9f43"/><circle cx="62" cy="58" r="6" fill="#ff9f43"/>',
    balloon: '<path d="M30 50 Q40 78 48 94 M50 44 V94 M72 50 Q60 78 52 94" fill="none" stroke="#c9a2d8" stroke-width="2"/><ellipse cx="28" cy="34" rx="15" ry="18" fill="#48dbfb"/><ellipse cx="72" cy="34" rx="15" ry="18" fill="#ffd32a"/><ellipse cx="50" cy="26" rx="16" ry="20" fill="#ff6b81"/><ellipse cx="44" cy="18" rx="5" ry="3" fill="#fff" opacity=".6" transform="rotate(-30 44 18)"/>',
    lamp: '<path d="M50 4 V16 M50 78 V96" stroke="#b07d5c" stroke-width="4" stroke-linecap="round"/><rect x="38" y="12" width="24" height="8" rx="3" fill="#b9506f"/><rect x="38" y="72" width="24" height="8" rx="3" fill="#b9506f"/><ellipse cx="50" cy="46" rx="28" ry="28" fill="#ff8a6b"/><path d="M50 18 V74 M36 22 Q26 46 36 70 M64 22 Q74 46 64 70" fill="none" stroke="#ffd166" stroke-width="2.5"/><ellipse cx="50" cy="46" rx="14" ry="18" fill="#ffe08a" opacity=".6"/>',
    bench: '<ellipse cx="50" cy="92" rx="40" ry="5" fill="#3c5a46" opacity=".2"/><rect x="12" y="30" width="76" height="10" rx="4" fill="#d9a06a"/><rect x="12" y="44" width="76" height="10" rx="4" fill="#d9a06a"/><rect x="8" y="60" width="84" height="12" rx="5" fill="#e8b47c"/><path d="M18 30 V90 M82 30 V90" stroke="#b07d5c" stroke-width="6" stroke-linecap="round"/><path d="M26 72 V90 M74 72 V90" stroke="#b07d5c" stroke-width="5" stroke-linecap="round"/>',
    flag: '<path d="M22 6 V96" stroke="#b07d5c" stroke-width="5" stroke-linecap="round"/><path d="M24 10 Q56 0 90 18 Q78 24 90 32 Q56 22 24 34z" fill="#48a9ff"/><circle cx="38" cy="20" r="4" fill="#fff"/><circle cx="38" cy="20" r="1.8" fill="#4a3540"/><path d="M24 42 Q52 34 80 48 Q70 54 80 60 Q52 52 24 64z" fill="#ff8fab"/><circle cx="36" cy="51" r="3.6" fill="#fff"/><circle cx="36" cy="51" r="1.6" fill="#4a3540"/>',
    fountain: '<ellipse cx="50" cy="90" rx="44" ry="7" fill="#3c5a46" opacity=".2"/><path d="M8 70 Q8 90 50 90 Q92 90 92 70z" fill="#e9dff7" stroke="#cdbdf0" stroke-width="2.5"/><ellipse cx="50" cy="70" rx="42" ry="9" fill="#9fdcf7"/><rect x="44" y="40" width="12" height="32" rx="4" fill="#e9dff7"/><ellipse cx="50" cy="42" rx="22" ry="6" fill="#e9dff7" stroke="#cdbdf0" stroke-width="2"/><path d="M50 40 V16 M50 18 Q34 16 30 40 M50 18 Q66 16 70 40" fill="none" stroke="#9fdcf7" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="12" r="4" fill="#cfefff"/>'
  };

  /* 玩法里的小图标（工具、货物、箱子……），100×100 画布 */
  const sh = (cx, cy, rx) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="5" fill="#5a4350" opacity=".14"/>';
  const PIC = {
    knife: sh(50, 92, 30) + '<path d="M20 70 L74 16 Q86 8 84 22 L40 82z" fill="#e8eef6" stroke="#b9c6d8" stroke-width="3" stroke-linejoin="round"/><path d="M30 74 L76 22" stroke="#fff" stroke-width="3" opacity=".8"/>' +
      '<rect x="8" y="70" width="30" height="16" rx="7" transform="rotate(-45 23 78)" fill="#ff8fab"/><circle cx="20" cy="80" r="2.5" fill="#fff"/>',
    plate: sh(50, 90, 40) + '<ellipse cx="50" cy="66" rx="44" ry="20" fill="#fff" stroke="#f3c6d4" stroke-width="3"/><ellipse cx="50" cy="64" rx="28" ry="11" fill="#fff6f9" stroke="#f7d8e2" stroke-width="2"/>' + hi(30, 58, 8, 3, -10),
    ticket: sh(50, 88, 38) + '<path d="M10 30 H90 V44 Q82 50 90 56 V70 H10 V56 Q18 50 10 44z" fill="#ffd166" stroke="#e9a82e" stroke-width="3" stroke-linejoin="round"/><path d="M66 32 V68" stroke="#e9a82e" stroke-width="3" stroke-dasharray="4 4"/>' +
      '<text x="38" y="58" font-size="20" font-weight="900" fill="#c0607a" text-anchor="middle">券</text><path d="M78 44 l2 5 5 .5 -4 3.5 1 5 -4 -3 -4 3 1 -5 -4 -3.5 5 -.5z" fill="#ff8fab"/>',
    purse: sh(50, 92, 32) + '<path d="M36 34 Q36 14 50 14 Q64 14 64 34" fill="none" stroke="#c0607a" stroke-width="5"/><path d="M18 40 Q18 30 30 30 H70 Q82 30 82 40 L86 80 Q86 90 74 90 H26 Q14 90 14 80z" fill="#ff9bb3"/>' +
      '<path d="M18 46 H82" stroke="#e0668a" stroke-width="4"/><circle cx="50" cy="46" r="7" fill="#ffd166" stroke="#e9a82e" stroke-width="2"/>' + hi(28, 60, 7, 12, 10),
    barrel: sh(50, 94, 34) + '<path d="M24 12 Q16 50 24 88 H76 Q84 50 76 12z" fill="#7aa7e8"/><path d="M24 12 Q16 50 24 88 H36 Q30 50 36 12z" fill="#fff" opacity=".18"/>' +
      '<path d="M20 30 H80 M18 70 H82" stroke="#4d78bd" stroke-width="6"/><ellipse cx="50" cy="12" rx="26" ry="5" fill="#a9c7f2"/>',
    box: sh(50, 92, 40) + '<path d="M12 36 L50 24 L88 36 L50 48z" fill="#f2c48d"/><path d="M12 36 V78 L50 90 V48z" fill="#d99a5b"/><path d="M88 36 V78 L50 90 V48z" fill="#e8ae6e"/>' +
      '<path d="M31 30 L69 42 V56" fill="none" stroke="#b97a3e" stroke-width="4"/><path d="M18 52 L44 60 M56 60 L82 52" stroke="#c48a4c" stroke-width="2" opacity=".6"/>',
    basket: sh(50, 92, 38) + '<path d="M22 44 Q22 10 50 10 Q78 10 78 44" fill="none" stroke="#c48a4c" stroke-width="6"/><path d="M10 42 H90 L80 86 Q78 90 72 90 H28 Q22 90 20 86z" fill="#e9b97a"/>' +
      [52, 64, 76].map(y => '<path d="M14 ' + y + ' H86" stroke="#c48a4c" stroke-width="3" opacity=".7"/>').join('') + [30, 50, 70].map(x => '<path d="M' + x + ' 44 V88" stroke="#c48a4c" stroke-width="3" opacity=".5"/>').join(''),
    sack: sh(50, 92, 30) + '<path d="M38 22 Q30 16 34 8 Q44 14 50 12 Q58 6 66 10 Q70 18 62 22 Q86 44 80 78 Q76 92 50 92 Q24 92 20 78 Q14 44 38 22z" fill="#d8c2a8"/>' +
      '<path d="M36 24 Q50 30 64 24" stroke="#a98463" stroke-width="5" fill="none" stroke-linecap="round"/>' + hi(34, 56, 7, 14, 10),
    flour: sh(50, 92, 32) + '<path d="M24 22 H76 L82 86 Q82 92 76 92 H24 Q18 92 18 86z" fill="#fff8ec" stroke="#ead8b8" stroke-width="3"/><path d="M24 22 Q50 30 76 22 L70 12 H30z" fill="#f2e3c6"/>' +
      '<path d="M50 72 Q48 56 51 44" fill="none" stroke="#d9a441" stroke-width="3"/>' + [[51, 42, 0], [44, 50, -30], [58, 52, 30], [44, 62, -30], [58, 64, 30]].map(q => '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="4" ry="7" fill="#ffd166" transform="rotate(' + q[2] + ' ' + q[0] + ' ' + q[1] + ')"/>').join(''),
    sugar: sh(50, 92, 30) + '<rect x="22" y="26" width="56" height="64" rx="10" fill="#f6f0ff" stroke="#d9cdf2" stroke-width="3"/><rect x="28" y="14" width="44" height="16" rx="6" fill="#b983ff"/>' +
      '<g fill="#fff" stroke="#cdbdf0" stroke-width="2"><rect x="32" y="52" width="14" height="14" rx="3"/><rect x="52" y="48" width="14" height="14" rx="3"/><rect x="42" y="68" width="14" height="14" rx="3"/></g>',
    milk: sh(50, 92, 28) + '<path d="M30 30 L40 14 H60 L70 30 V86 Q70 92 64 92 H36 Q30 92 30 86z" fill="#fff" stroke="#cfe2f5" stroke-width="3"/><rect x="40" y="8" width="20" height="8" rx="3" fill="#48a9ff"/>' +
      '<path d="M30 52 Q40 46 50 52 T70 52 V70 H30z" fill="#e4f2ff"/><text x="50" y="68" font-size="15" font-weight="900" fill="#48a9ff" text-anchor="middle">奶</text>',
    jam: sh(50, 92, 30) + '<rect x="24" y="30" width="52" height="60" rx="14" fill="#ff6b81"/><rect x="22" y="16" width="56" height="16" rx="5" fill="#fff" stroke="#ffc2d2" stroke-width="2"/>' +
      '<path d="M22 24 H78" stroke="#ff9bb3" stroke-width="5" stroke-dasharray="6 5"/>' + hi(34, 50, 5, 12, 0) + '<circle cx="54" cy="62" r="9" fill="#fff" opacity=".85"/><path d="M54 57 q-6 -4 -8 2 q2 6 8 10 q6 -4 8 -10 q-2 -6 -8 -2z" fill="#ff5c7a"/>',
    butter: sh(50, 90, 38) + '<path d="M14 56 L40 40 H86 L60 56z" fill="#fff3b0"/><path d="M14 56 H60 V80 H14z" fill="#ffd966"/><path d="M60 56 L86 40 V64 L60 80z" fill="#f7c948"/>' + hi(26, 64, 8, 3, 0),
    egg: ITEM.egg,
    berry: ITEM.berry,
    bead: sh(50, 92, 36) + '<rect x="12" y="40" width="76" height="46" rx="12" fill="#e6dafc" stroke="#c9b3ff" stroke-width="3"/>' +
      [[28, 58, '#fff3e6'], [44, 52, '#ff9bb3'], [58, 60, '#8fe0c2'], [72, 54, '#ffd66b'], [36, 72, '#ff9bb3'], [62, 74, '#fff3e6']].map(b => '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="7" fill="' + b[2] + '" stroke="#fff" stroke-width="2"/>').join(''),
    cloth: sh(50, 92, 38) + '<rect x="16" y="30" width="68" height="46" rx="6" fill="#ffb3c7"/><ellipse cx="16" cy="53" rx="9" ry="23" fill="#ff8fab"/><ellipse cx="16" cy="53" rx="4" ry="9" fill="#e0668a"/>' +
      [[34, 44], [54, 40], [72, 48], [42, 62], [64, 66]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#fff"/>').join('') + '<path d="M84 76 Q90 84 82 92 L72 84" fill="#ffb3c7"/>',
    hand: '<path d="M30 92 Q20 70 22 50 L22 30 Q22 22 29 22 Q35 22 35 30 V46 V18 Q35 10 42 10 Q49 10 49 18 V44 V14 Q49 6 56 6 Q63 6 63 14 V46 V22 Q63 14 70 14 Q77 14 77 22 V60 Q77 84 62 92z" fill="#ffd9c7" stroke="#f0b49a" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="22" y="60" width="56" height="10" rx="5" fill="#ff9bb3" opacity=".75"/>',
    ruler: '<rect x="6" y="34" width="88" height="32" rx="5" fill="#ffd166" stroke="#e9a82e" stroke-width="3"/>' + [14, 22, 30, 38, 46, 54, 62, 70, 78, 86].map((x, i) => '<path d="M' + x + ' 34 V' + (i % 2 ? 44 : 50) + '" stroke="#b07d2c" stroke-width="2.5"/>').join(''),
    top: '<path d="M30 16 L14 30 L24 44 L30 40 V88 H70 V40 L76 44 L86 30 L70 16 Q50 30 30 16z" fill="#ff9bb3" stroke="#e0668a" stroke-width="3" stroke-linejoin="round"/><path d="M42 18 Q50 26 58 18" fill="none" stroke="#fff" stroke-width="3"/>',
    skirt: '<path d="M32 18 H68 L90 86 Q50 96 10 86z" fill="#b983ff" stroke="#9a65e8" stroke-width="3" stroke-linejoin="round"/><rect x="30" y="14" width="40" height="10" rx="4" fill="#9a65e8"/><path d="M40 26 L30 88 M60 26 L70 88 M50 26 V90" stroke="#fff" stroke-width="2" opacity=".4"/>',
    gem: sh(50, 92, 32) + '<path d="M28 18 H72 L90 40 L50 88 L10 40z" fill="#7fd8ff"/><path d="M10 40 H90 M28 18 L40 40 L50 88 L60 40 L72 18 M40 40 L50 18 L60 40" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>' + hi(30, 30, 6, 3),
    trail: [[18, 76], [18, 50], [44, 50], [44, 24], [78, 24], [78, 76]].map((p, i, a) => i ? '<path d="M' + a[i - 1][0] + ' ' + a[i - 1][1] + ' L' + p[0] + ' ' + p[1] + '" stroke="#ff8fab" stroke-width="10" stroke-linecap="round"/>' : '').join('') +
      [[18, 76], [44, 50], [78, 24], [78, 76]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#fff" stroke="#ff8fab" stroke-width="4"/>').join('') + '<path d="M78 66 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#ffd166"/>',
    notes: '<path d="M38 74 V20 L82 10 V64" fill="none" stroke="#5f8bff" stroke-width="7" stroke-linejoin="round"/><path d="M38 20 L82 10 V24 L38 34z" fill="#5f8bff"/><ellipse cx="28" cy="76" rx="13" ry="10" fill="#ff8fab"/><ellipse cx="72" cy="66" rx="13" ry="10" fill="#ffd166"/>',
    bridge: sh(50, 88, 44) + '<path d="M4 64 Q50 26 96 64" fill="none" stroke="#c48a4c" stroke-width="10"/><path d="M4 64 H96 V74 H4z" fill="#d9a06a"/>' + [20, 36, 50, 64, 80].map(x => '<path d="M' + x + ' 64 V' + (x === 50 ? 46 : x === 36 || x === 64 ? 50 : 56) + '" stroke="#b07d5c" stroke-width="4"/>').join('') + '<path d="M0 84 Q25 78 50 84 T100 84" fill="none" stroke="#79c6ee" stroke-width="5"/>'
  };

  /* ───── 河对岸：四位居民 ───── */
  RES.sheep = critter({ fur: '#fffaf3', inn: '#ffd0dc', ear: 'flop',
    face: [[34, 22, 11], [48, 14, 12], [62, 12, 12], [76, 16, 11], [88, 26, 10], [26, 34, 9], [94, 38, 8]].map(c => '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#fff" stroke="#efe3dc" stroke-width="2"/>').join('') +
      '<ellipse cx="60" cy="70" rx="17" ry="13" fill="#ffe9ef"/>',
    nose: '<path d="M55 66 H65 L60 71z" fill="#e8869e"/><path d="M60 71 Q55 78 50 75 M60 71 Q65 78 70 75" fill="none" stroke="#8a6070" stroke-width="2.4" stroke-linecap="round"/>',
    wear: '<path d="M32 124 Q30 100 60 96 Q90 100 88 124 Q60 136 32 124z" fill="#7bd88f"/><path d="M42 100 H78 V128 Q60 134 42 128z" fill="#fff8e6"/><path d="M50 112 Q60 104 70 112 Q60 122 50 112z" fill="#ff8fab"/><circle cx="60" cy="112" r="3" fill="#ffd166"/>' +
      '<path d="M18 30 Q60 6 102 30 L98 38 Q60 22 22 38z" fill="#f5d482"/><path d="M38 24 Q60 -6 82 24z" fill="#f9e2a2"/><path d="M38 23 Q60 17 82 23" fill="none" stroke="#7bd88f" stroke-width="5"/><circle cx="84" cy="20" r="6" fill="#ff8fab"/>' });
  RES.otter = critter({ fur: '#b98a62', inn: '#e8c9a4', ear: 'round',
    face: '<ellipse cx="60" cy="72" rx="26" ry="19" fill="#f2dcc0"/>',
    nose: '<ellipse cx="60" cy="64" rx="7" ry="5" fill="#4a3540"/><path d="M60 69 V73 M52 75 Q60 81 68 75" fill="none" stroke="#4a3540" stroke-width="2.4" stroke-linecap="round"/><path d="M38 70 H24 M38 76 H26 M82 70 H96 M82 76 H94" stroke="#a37a56" stroke-width="2" stroke-linecap="round"/>',
    wear: '<path d="M32 124 Q30 100 60 96 Q90 100 88 124 Q60 136 32 124z" fill="#48b9e8"/><path d="M36 98 L84 126" stroke="#a97446" stroke-width="7" stroke-linecap="round"/><rect x="70" y="112" width="26" height="20" rx="5" fill="#d89a5c" stroke="#a97446" stroke-width="2"/><path d="M70 118 H96" stroke="#a97446" stroke-width="2"/>' +
      '<path d="M26 22 Q60 -2 94 22 L96 30 Q60 18 24 30z" fill="#2f8fc8"/><rect x="36" y="22" width="48" height="10" rx="4" fill="#1f6f9e"/><circle cx="60" cy="14" r="6" fill="#ffd166"/>' });
  RES.owl = critter({ fur: '#8fa8e0', inn: '#5f7fc8', ear: 'point',
    face: '<path d="M60 34 Q44 26 26 40 Q20 62 34 74 Q48 80 60 66 Q72 80 86 74 Q100 62 94 40 Q76 26 60 34z" fill="#eef2ff"/><circle cx="43" cy="54" r="13" fill="#fff" stroke="#c9d4f5" stroke-width="2"/><circle cx="77" cy="54" r="13" fill="#fff" stroke="#c9d4f5" stroke-width="2"/>' +
      '<circle cx="43" cy="54" r="15.5" fill="none" stroke="#e0a84a" stroke-width="2.5"/><circle cx="77" cy="54" r="15.5" fill="none" stroke="#e0a84a" stroke-width="2.5"/><path d="M58 54 H62" stroke="#e0a84a" stroke-width="2.5"/>',
    nose: '<path d="M54 64 L66 64 L60 76z" fill="#ffb347" stroke="#e48d2c" stroke-width="1.5" stroke-linejoin="round"/>',
    wear: '<path d="M32 124 Q30 100 60 96 Q90 100 88 124 Q60 136 32 124z" fill="#5f7fc8"/><path d="M40 106 Q60 132 80 106 Q60 116 40 106z" fill="#dbe4ff"/><path d="M50 98 L60 104 L70 98 L70 108 L60 104 L50 108z" fill="#ffd166"/>' });
  RES.deer = critter({ fur: '#e3a679', inn: '#ffd6e0', ear: 'point',
    face: '<ellipse cx="60" cy="74" rx="20" ry="15" fill="#fff4e8"/><circle cx="36" cy="38" r="4" fill="#fff4e8"/><circle cx="84" cy="38" r="4" fill="#fff4e8"/><circle cx="60" cy="26" r="4.5" fill="#fff4e8"/>',
    nose: '<ellipse cx="60" cy="68" rx="6" ry="4.5" fill="#5a3c2c"/><path d="M53 78 Q60 84 67 78" fill="none" stroke="#5a3c2c" stroke-width="2.4" stroke-linecap="round"/>',
    wear: '<path d="M40 22 Q34 6 26 2 M34 12 Q24 12 18 6 M80 22 Q86 6 94 2 M86 12 Q96 12 102 6" fill="none" stroke="#c98a55" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M32 124 Q30 100 60 96 Q90 100 88 124 Q60 136 32 124z" fill="#b983ff"/><path d="M38 100 Q60 112 82 100" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="110" r="6" fill="#ffd166" stroke="#e9a82e" stroke-width="2"/><path d="M57 113 H63" stroke="#e9a82e" stroke-width="1.5"/>' });

  /* ───── 河对岸：材料和做出来的东西 ───── */
  Object.assign(ITEM, {
    seed: '<ellipse cx="50" cy="92" rx="28" ry="5" fill="#000" opacity=".1"/><path d="M28 36 Q22 86 32 90 H68 Q78 86 72 36z" fill="#f1d9a8" stroke="#d5b072" stroke-width="3"/><path d="M28 36 Q50 26 72 36 L66 22 Q50 30 34 22z" fill="#e6c27e" stroke="#d5b072" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M50 74 V52" stroke="#4cc38a" stroke-width="4" stroke-linecap="round"/><path d="M50 58 Q38 50 36 40 Q48 42 50 58z M50 56 Q62 48 64 40 Q52 42 50 56z" fill="#6fd6a0"/><path d="M42 26 l3 -6 3 6 6 1 -5 4 1 6 -5 -3 -5 3 1 -6 -5 -4z" fill="#ffd166" transform="translate(6 -14)"/>' + hi(36, 50, 4, 10, 0),
    reed: '<ellipse cx="50" cy="90" rx="34" ry="5" fill="#000" opacity=".1"/><path d="M16 30 H76 Q86 30 86 42 V72 Q86 84 76 84 H16z" fill="#fbf3dc" stroke="#d8c495" stroke-width="3"/><ellipse cx="16" cy="57" rx="9" ry="27" fill="#efe1b8" stroke="#d8c495" stroke-width="3"/>' +
      '<path d="M30 44 H74 M30 54 H70 M30 64 H74 M30 74 H62" stroke="#e3d2a5" stroke-width="3" stroke-linecap="round"/><path d="M80 24 Q84 6 92 4 Q90 20 82 28" fill="#9cc96b"/>',
    dew: '<ellipse cx="50" cy="92" rx="22" ry="4" fill="#000" opacity=".1"/><circle cx="50" cy="58" r="40" fill="#bfe8ff" opacity=".35"/><path d="M50 10 Q76 46 76 64 Q76 88 50 88 Q24 88 24 64 Q24 46 50 10z" fill="#8fd6ff" stroke="#5fb8ee" stroke-width="3"/>' +
      '<path d="M50 40 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" fill="#fff8c9"/>' + hi(38, 56, 5, 11, 10),
    pot: '<ellipse cx="50" cy="94" rx="30" ry="5" fill="#000" opacity=".12"/><path d="M26 62 H74 L68 92 H32z" fill="#e88a5c" stroke="#c96a3e" stroke-width="3" stroke-linejoin="round"/><rect x="22" y="56" width="56" height="12" rx="4" fill="#f0a073" stroke="#c96a3e" stroke-width="3"/>' +
      '<path d="M50 56 V34 M50 46 Q36 40 34 30 M50 42 Q64 36 66 26" fill="none" stroke="#4cc38a" stroke-width="4" stroke-linecap="round"/>' +
      [[34, 26, '#ff8fab'], [50, 22, '#ffd166'], [66, 22, '#b99bff']].map(p => '<g>' + [0, 72, 144, 216, 288].map(a => '<circle cx="' + (p[0] + 7 * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (p[1] + 7 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="5" fill="' + p[2] + '"/>').join('') + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#fff"/></g>').join(''),
    bouquet: '<ellipse cx="50" cy="94" rx="22" ry="4" fill="#000" opacity=".1"/><path d="M40 60 L50 92 L60 60" fill="none" stroke="#4cc38a" stroke-width="4"/><path d="M30 56 L50 94 L70 56z" fill="#fff" stroke="#ffc2d4" stroke-width="3" stroke-linejoin="round"/><path d="M42 74 Q50 80 58 74 L56 82 Q50 86 44 82z" fill="#ff8fab"/>' +
      [[38, 40, '#ff6b81'], [52, 30, '#ffd32a'], [64, 42, '#7bed9f'], [46, 52, '#48dbfb'], [60, 56, '#b983ff']].map(p => '<g>' + [0, 72, 144, 216, 288].map(a => '<circle cx="' + (p[0] + 6 * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (p[1] + 6 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="5" fill="' + p[2] + '"/>').join('') + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#fff"/></g>').join(''),
    letter: '<ellipse cx="50" cy="90" rx="38" ry="5" fill="#000" opacity=".1"/><rect x="10" y="28" width="80" height="56" rx="8" fill="#fff" stroke="#c9d8f2" stroke-width="3"/><path d="M12 32 L50 60 L88 32" fill="none" stroke="#c9d8f2" stroke-width="3"/>' +
      ['#ff6b81', '#ff9f43', '#ffd32a', '#7bed9f', '#48dbfb', '#5f8bff', '#b983ff'].map((c, i) => '<rect x="' + (16 + i * 6) + '" y="70" width="6" height="8" fill="' + c + '"/>').join('') + '<circle cx="50" cy="58" r="8" fill="#ff6f96"/><path d="M46 57 l4 4 5 -6" stroke="#fff" stroke-width="2.5" fill="none"/>',
    ribbon: '<ellipse cx="50" cy="90" rx="36" ry="5" fill="#000" opacity=".1"/><path d="M50 50 Q26 26 14 36 Q8 50 22 62 Q36 66 50 50z M50 50 Q74 26 86 36 Q92 50 78 62 Q64 66 50 50z" fill="#5f8bff" stroke="#3f68d8" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M46 54 L34 88 L44 82 L48 90 L54 56z M54 54 L66 88 L56 82 L52 90" fill="#7fa0ff" stroke="#3f68d8" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="50" r="8" fill="#ffd166" stroke="#e9a82e" stroke-width="2"/>' +
      [[24, 44], [76, 44], [30, 56], [70, 56]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#fff"/>').join(''),
    banner: '<path d="M8 22 Q50 34 92 22" fill="none" stroke="#b07d5c" stroke-width="4"/>' +
      ['#ff6b81', '#ffd32a', '#48dbfb', '#b983ff'].map((c, i) => { const x = 12 + i * 20, y = 24 + (i === 1 || i === 2 ? 4 : 1); return '<path d="M' + x + ' ' + y + ' H' + (x + 18) + ' L' + (x + 9) + ' ' + (y + 34) + 'z" fill="' + c + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="' + (x + 9) + '" cy="' + (y + 10) + '" r="3" fill="#fff"/>'; }).join('') +
      '<path d="M8 62 Q50 74 92 62" fill="none" stroke="#b07d5c" stroke-width="4"/>' + ['#7bed9f', '#ff9f43', '#5f8bff', '#ff8fab'].map((c, i) => { const x = 12 + i * 20, y = 64 + (i === 1 || i === 2 ? 4 : 1); return '<path d="M' + x + ' ' + y + ' H' + (x + 18) + ' L' + (x + 9) + ' ' + (y + 26) + 'z" fill="' + c + '" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>'; }).join('')
  });

  /* 选节目用的四个小图标 */
  Object.assign(PIC, {
    mic: sh(50, 92, 20) + '<rect x="44" y="50" width="12" height="38" rx="5" fill="#5a4350"/><circle cx="50" cy="32" r="22" fill="#ff8fab"/><path d="M34 26 H66 M32 36 H68" stroke="#fff" stroke-width="3" opacity=".7"/><circle cx="50" cy="32" r="22" fill="none" stroke="#e0668a" stroke-width="3"/>' + hi(42, 22, 6, 4),
    shoe: sh(50, 90, 36) + '<path d="M14 70 Q14 50 34 50 Q46 40 58 50 L84 60 Q92 66 86 74 Q60 84 22 80 Q14 78 14 70z" fill="#ffb3c7" stroke="#e0668a" stroke-width="3"/><path d="M40 48 Q54 20 74 14 M46 48 Q66 30 84 30" fill="none" stroke="#ff8fab" stroke-width="4" stroke-linecap="round"/><path d="M22 66 Q50 72 80 66" stroke="#fff" stroke-width="3" fill="none"/>',
    magic: sh(50, 92, 36) + '<rect x="28" y="20" width="44" height="54" rx="4" fill="#5a4350"/><ellipse cx="50" cy="76" rx="38" ry="9" fill="#5a4350"/><rect x="28" y="56" width="44" height="10" fill="#b983ff"/>' +
      '<path d="M68 30 L90 8" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/><path d="M90 8 l3 -7 2 7 7 2 -7 2 -2 7 -3 -7 -7 -2z" fill="#ffd166"/>' + hi(36, 34, 3, 9, 0),
    book: sh(50, 90, 40) + '<path d="M50 30 Q30 18 10 24 V80 Q30 74 50 84z" fill="#fff" stroke="#9fd8bd" stroke-width="3"/><path d="M50 30 Q70 18 90 24 V80 Q70 74 50 84z" fill="#f2fff8" stroke="#9fd8bd" stroke-width="3"/>' +
      '<path d="M18 38 Q32 34 42 40 M18 50 Q32 46 42 52 M58 40 Q68 34 82 38 M58 52 Q68 46 82 50" stroke="#c9e9da" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M50 30 V84" stroke="#7cc9a6" stroke-width="3"/>'
  });

  /* ───── 河对岸的地方：花园、邮局、钟楼、舞台 ───── */
  const FLW = (x, y, c, r) => [0, 72, 144, 216, 288].map(a => '<circle cx="' + (x + r * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (y + r * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="' + (r * 0.75).toFixed(1) + '" fill="' + c + '"/>').join('') + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.55).toFixed(1) + '" fill="#fff4b0"/>';
  const GARDEN = '<ellipse cx="130" cy="140" rx="126" ry="14" fill="#3c5a46" opacity=".18"/><path d="M14 64 L246 64 L236 132 L24 132z" fill="#9edb8a"/><path d="M24 132 L236 132" stroke="#86c873" stroke-width="4"/>' +
    [0, 1, 2, 3].map(row => [0, 1, 2, 3, 4, 5, 6, 7].map(c => FLW(36 + c * 27 + row * 3, 78 + row * 15, ['#ff8fab', '#ffd166', '#b99bff', '#ff9f43', '#7fd8ff'][(c + row) % 5], 5)).join('')).join('') +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => '<rect x="' + (14 + i * 22.8) + '" y="54" width="7" height="30" rx="3" fill="#fff6e4" stroke="#d9b98a" stroke-width="1.5"/>').join('') + '<path d="M14 62 H246 M14 74 H246" stroke="#e8cfa4" stroke-width="4"/>' +
    '<path d="M110 54 Q130 18 150 54" fill="none" stroke="#7bd88f" stroke-width="8"/>' + FLW(116, 34, '#ff8fab', 5) + FLW(144, 34, '#ffd166', 5) + FLW(130, 24, '#b99bff', 5);
  const TOWER = '<ellipse cx="70" cy="236" rx="60" ry="9" fill="#3c5a46" opacity=".2"/><rect x="30" y="80" width="80" height="154" rx="6" fill="#e9eeff" stroke="#c4cff2" stroke-width="3"/><rect x="30" y="200" width="80" height="34" fill="#d7defa"/>' +
    '<path d="M20 86 L70 18 L120 86z" fill="#5f7fc8"/><path d="M34 82 L70 30 L80 44 L48 86z" fill="#fff" opacity=".2"/><path d="M70 18 V2" stroke="#c4cff2" stroke-width="4"/><path d="M70 2 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#ffd166"/>' +
    '<circle cx="70" cy="122" r="28" fill="#fff" stroke="#5f7fc8" stroke-width="5"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const a = i * Math.PI / 6; return '<circle cx="' + (70 + 22 * Math.sin(a)).toFixed(1) + '" cy="' + (122 - 22 * Math.cos(a)).toFixed(1) + '" r="' + (i % 3 ? 1.6 : 2.6) + '" fill="#5f7fc8"/>'; }).join('') +
    '<g class="hand1"><path d="M70 122 V102" stroke="#5a4350" stroke-width="4" stroke-linecap="round"/></g><path d="M70 122 L84 128" stroke="#5a4350" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="122" r="3.5" fill="#ff6f96"/>' +
    '<path d="M56 234 V196 Q70 182 84 196 V234z" fill="#8e6fd8"/><rect x="40" y="164" width="20" height="22" rx="4" fill="#fff3b0" stroke="#fff" stroke-width="3"/><rect x="80" y="164" width="20" height="22" rx="4" fill="#fff3b0" stroke="#fff" stroke-width="3"/>';
  const STAGE = '<ellipse cx="150" cy="168" rx="146" ry="12" fill="#3c5a46" opacity=".2"/><path d="M8 120 H292 L280 160 H20z" fill="#e8c9a8"/><path d="M8 120 H292 V132 H8z" fill="#d6a97e"/>' +
    '<path d="M20 120 V40 Q150 -6 280 40 V120" fill="#fff6fb"/><path d="M20 40 Q150 -6 280 40 V58 Q150 14 20 58z" fill="#b983ff"/>' +
    '<path d="M20 40 V120 H64 Q44 80 60 46z" fill="#d6b6ff"/><path d="M280 40 V120 H236 Q256 80 240 46z" fill="#d6b6ff"/>' +
    '<path d="M138 6 Q150 -4 162 6 Q160 20 150 18 Q140 20 138 6z" fill="#ffe08a"/>' + [70, 110, 150, 190, 230].map((x, i) => '<circle cx="' + x + '" cy="' + (36 - (i === 2 ? 10 : i % 2 ? 6 : 0)) + '" r="5" fill="' + ['#ff6b81', '#ffd32a', '#7bed9f', '#48dbfb', '#ff9f43'][i] + '"/>').join('') +
    '<path d="M100 120 Q150 88 200 120" fill="#fff" opacity=".7"/><circle cx="150" cy="84" r="16" fill="#fff8c9" opacity=".9"/>';

  /* 小屋里的家具和点心（原来是系统表情，换成同一套可可色描边的手画） */
  Object.assign(PIC, {
    rm_plant: sh(50, 93, 26) + '<path d="M50 56 Q28 52 20 30 Q40 30 50 50z" fill="#7fd49a"/><path d="M50 56 Q72 52 80 30 Q60 30 50 50z" fill="#69c98a"/><path d="M50 58 Q44 34 52 10 Q64 32 50 58z" fill="#8fe0a8"/>' +
      '<path d="M50 52 V60" stroke="#4e9f6a" stroke-width="3"/><path d="M28 58 H72 L66 90 Q65 93 61 93 H39 Q35 93 34 90z" fill="#e8916a"/><rect x="24" y="54" width="52" height="11" rx="5" fill="#f2a37c"/>' + hi(36, 72, 4, 9, 0) + hi(40, 30, 6, 3, -40),
    rm_basket: sh(50, 92, 38) + '<path d="M22 46 Q22 12 50 12 Q78 12 78 46" fill="none" stroke="#6b4650" stroke-width="9"/><path d="M22 46 Q22 12 50 12 Q78 12 78 46" fill="none" stroke="#e0a86a" stroke-width="5"/>' +
      '<circle cx="36" cy="42" r="10" fill="#ff6f8f"/><circle cx="52" cy="38" r="11" fill="#ffd166"/><circle cx="66" cy="43" r="9" fill="#ff8fab"/>' +
      '<path d="M10 44 H90 L80 86 Q78 90 72 90 H28 Q22 90 20 86z" fill="#e9b97a"/>' + [56, 68, 80].map(y => '<path d="M14 ' + y + ' H86" stroke="#c48a4c" stroke-width="3" opacity=".7"/>').join('') +
      '<path d="M10 44 H90 L88 52 H12z" fill="#fff1f5"/><path d="M14 52 L20 58 L26 52 L32 58 L38 52 L44 58 L50 52 L56 58 L62 52 L68 58 L74 52 L80 58 L86 52" fill="none" stroke="#ff8fab" stroke-width="2.5"/>',
    rm_teddy: sh(50, 94, 30) + '<circle cx="30" cy="22" r="10" fill="#c98b5a"/><circle cx="70" cy="22" r="10" fill="#c98b5a"/><ellipse cx="50" cy="74" rx="26" ry="20" fill="#d9995f"/>' +
      '<ellipse cx="28" cy="88" rx="11" ry="8" fill="#c98b5a"/><ellipse cx="72" cy="88" rx="11" ry="8" fill="#c98b5a"/><ellipse cx="25" cy="68" rx="8" ry="12" fill="#c98b5a" transform="rotate(25 25 68)"/><ellipse cx="75" cy="68" rx="8" ry="12" fill="#c98b5a" transform="rotate(-25 75 68)"/>' +
      '<circle cx="50" cy="38" r="22" fill="#e0a56c"/><circle class="ni" cx="30" cy="22" r="5" fill="#f2c9a2"/><circle class="ni" cx="70" cy="22" r="5" fill="#f2c9a2"/><ellipse class="ni" cx="50" cy="46" rx="10" ry="7.5" fill="#f6dcc0"/>' +
      '<circle cx="42" cy="36" r="3" fill="#5a4350"/><circle cx="58" cy="36" r="3" fill="#5a4350"/><ellipse cx="50" cy="43" rx="3.4" ry="2.4" fill="#5a4350"/><path d="M46 49 q4 3 8 0" stroke="#5a4350" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 80 C42 72 40 64 46 62 C49 61 50 64 50 64 C50 64 51 61 54 62 C60 64 58 72 50 80z" fill="#ff8fab"/><path d="M36 54 Q50 62 64 54 L62 60 Q50 66 38 60z" fill="#ff8fab"/>' + hi(42, 26, 6, 3),
    rm_lantern: '<path d="M50 2 V12" stroke="#6b4650" stroke-width="3"/><rect x="36" y="10" width="28" height="9" rx="3" fill="#f2c14e"/><ellipse cx="50" cy="48" rx="34" ry="30" fill="#ff6b6b"/>' +
      '<path d="M50 18 Q30 48 50 78 M50 18 Q70 48 50 78 M50 18 Q16 48 50 78 M50 18 Q84 48 50 78" fill="none" stroke="#e0474f" stroke-width="2.5"/><rect x="36" y="76" width="28" height="9" rx="3" fill="#f2c14e"/>' +
      '<path d="M44 85 V98 M50 85 V100 M56 85 V98" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="48" rx="18" ry="15" fill="#fff3b0" opacity=".35"/>' + hi(32, 36, 6, 10, 20),
    rm_sofa: sh(50, 92, 44) + '<rect x="14" y="26" width="72" height="40" rx="16" fill="#ff9fb8"/><rect x="18" y="52" width="64" height="22" rx="9" fill="#ffc0d0"/>' +
      '<rect x="4" y="42" width="20" height="38" rx="10" fill="#ff8fab"/><rect x="76" y="42" width="20" height="38" rx="10" fill="#ff8fab"/><rect x="12" y="74" width="76" height="10" rx="5" fill="#ff8fab"/>' +
      '<rect x="16" y="83" width="7" height="9" rx="2" fill="#b97a4e"/><rect x="77" y="83" width="7" height="9" rx="2" fill="#b97a4e"/><path d="M50 30 V52" stroke="#f07aa0" stroke-width="2.5"/>' +
      '<circle cx="32" cy="40" r="2.4" fill="#f07aa0"/><circle cx="68" cy="40" r="2.4" fill="#f07aa0"/>' + hi(30, 34, 8, 3, -8),
    rm_clock: sh(50, 94, 28) + '<path d="M22 92 V44 Q22 12 50 12 Q78 12 78 44 V92z" fill="#c98b5a"/><path d="M28 92 V46 Q28 20 50 20 Q72 20 72 46 V92z" fill="#e0a56c"/>' +
      '<circle cx="50" cy="46" r="18" fill="#fffaf0"/>' + [0, 1, 2, 3].map(i => '<circle cx="' + (50 + 13 * Math.cos(i * Math.PI / 2)).toFixed(1) + '" cy="' + (46 + 13 * Math.sin(i * Math.PI / 2)).toFixed(1) + '" r="1.8" fill="#6b4650"/>').join('') +
      '<path d="M50 46 V36 M50 46 L58 50" stroke="#6b4650" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="46" r="2.5" fill="#ff6f8f"/>' +
      '<path d="M50 66 V80" stroke="#b97a4e" stroke-width="2"/><circle cx="50" cy="82" r="5" fill="#f2c14e"/><circle cx="50" cy="8" r="5" fill="#f2c14e"/>' + hi(36, 28, 4, 8, 20),
    rm_mirror: sh(50, 95, 24) + '<path d="M40 94 L44 72 H56 L60 94z" fill="#e0a56c"/><ellipse cx="50" cy="40" rx="30" ry="36" fill="#f2c14e"/><ellipse cx="50" cy="40" rx="23" ry="29" fill="#cdeefc"/>' +
      '<path d="M34 30 L46 18 M36 42 L56 22" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><circle cx="50" cy="6" r="5" fill="#ff8fab"/><circle cx="22" cy="40" r="3.5" fill="#ff8fab"/><circle cx="78" cy="40" r="3.5" fill="#ff8fab"/>',
    rm_piano: sh(50, 94, 42) + '<path d="M10 90 V30 Q10 16 24 16 H76 Q90 16 90 30 V90z" fill="#ffb3c6"/><rect x="10" y="50" width="80" height="12" rx="3" fill="#fff"/>' +
      [17, 27, 37, 47, 57, 67, 77].map(x => '<path d="M' + (x + 5) + ' 50 V62" stroke="#e8d5dc" stroke-width="1.5"/>').join('') +
      [20, 30, 50, 60, 70].map(x => '<rect class="ni" x="' + (x + 1.5) + '" y="50" width="5" height="7" rx="1" fill="#5a4350"/>').join('') +
      '<rect x="22" y="24" width="56" height="20" rx="6" fill="#ffd6e1"/><path d="M34 40 V30 l8 -2 V38" fill="none" stroke="#c0607a" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="40" r="3" fill="#c0607a"/><circle cx="40" cy="38" r="3" fill="#c0607a"/>' +
      '<rect x="14" y="82" width="8" height="10" rx="2" fill="#e07a9a"/><rect x="78" y="82" width="8" height="10" rx="2" fill="#e07a9a"/>' + hi(22, 22, 8, 3, -5),
    rm_sun: '<g>' + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return '<path d="M' + (40 + 22 * Math.cos(a)).toFixed(1) + ' ' + (40 + 22 * Math.sin(a)).toFixed(1) + ' L' + (40 + 31 * Math.cos(a)).toFixed(1) + ' ' + (40 + 31 * Math.sin(a)).toFixed(1) + '" stroke="#ffc94d" stroke-width="5" stroke-linecap="round"/>'; }).join('') + '</g>' +
      '<circle cx="40" cy="40" r="17" fill="#ffd966"/><path d="M34 86 Q20 86 22 74 Q24 64 36 66 Q40 54 54 56 Q66 58 66 68 Q80 66 82 76 Q84 86 70 86z" fill="#fff"/>' + hi(34, 34, 5, 3),
    rm_cupcake: sh(50, 94, 28) + '<path d="M26 56 H74 L66 92 H34z" fill="#ff9fb8"/>' + [36, 44, 52, 60].map(x => '<path d="M' + x + ' 58 L' + (x - 2) + ' 90" stroke="#ffd0dc" stroke-width="3"/>').join('') +
      '<path d="M22 58 Q14 48 26 42 Q24 30 38 30 Q44 18 56 24 Q70 22 70 34 Q84 38 78 50 Q82 60 70 60 H30 Q20 62 22 58z" fill="#fff4f8"/>' +
      '<path d="M30 48 Q50 40 70 48" fill="none" stroke="#f7d4df" stroke-width="3" stroke-linecap="round"/><circle cx="54" cy="18" r="8" fill="#ff5c7a"/><path d="M54 10 Q58 2 64 4" fill="none" stroke="#4cc38a" stroke-width="2.5"/>' +
      '<rect class="ni" x="36" y="38" width="5" height="2.4" rx="1" fill="#8fd6a6" transform="rotate(30 38 39)"/><rect class="ni" x="60" y="40" width="5" height="2.4" rx="1" fill="#9cc9ff" transform="rotate(-30 62 41)"/><rect class="ni" x="48" y="32" width="5" height="2.4" rx="1" fill="#ffd166"/>' + hi(52, 15, 3, 2),
    rm_donut: sh(50, 88, 38) + '<ellipse cx="50" cy="58" rx="40" ry="28" fill="#e9b97a"/><path d="M14 52 Q14 30 50 30 Q86 30 86 52 Q84 64 74 58 Q66 66 58 60 Q50 68 42 60 Q32 66 26 58 Q16 64 14 52z" fill="#ff8fab"/>' +
      '<ellipse cx="50" cy="50" rx="13" ry="7" fill="#c98b5a"/>' +
      [[28, 42, 20, '#fff'], [40, 36, -30, '#ffd166'], [64, 38, 40, '#8fd6a6'], [72, 48, -20, '#9cc9ff'], [30, 52, 60, '#c9b3f5'], [60, 54, 10, '#fff']].map(q => '<rect class="ni" x="' + q[0] + '" y="' + q[1] + '" width="7" height="2.6" rx="1.2" fill="' + q[3] + '" transform="rotate(' + q[2] + ' ' + (q[0] + 3) + ' ' + (q[1] + 1) + ')"/>').join('') + hi(30, 36, 7, 3, -15),
    rm_teapot: sh(50, 92, 34) + '<path d="M78 50 Q96 44 92 28 Q88 22 84 30 Q86 40 76 44z" fill="#9cc9ff"/><path d="M20 46 Q4 46 8 62 Q12 74 24 70" fill="none" stroke="#6b4650" stroke-width="10" stroke-linecap="round"/><path d="M20 46 Q4 46 8 62 Q12 74 24 70" fill="none" stroke="#b8d9ff" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="62" rx="32" ry="28" fill="#b8d9ff"/><ellipse cx="50" cy="36" rx="20" ry="7" fill="#9cc9ff"/><circle cx="50" cy="26" r="6" fill="#ff8fab"/>' +
      '<path d="M26 66 Q50 78 74 66" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><circle cx="40" cy="58" r="4" fill="#ff8fab"/><circle cx="50" cy="62" r="4" fill="#ffd166"/><circle cx="60" cy="58" r="4" fill="#ff8fab"/>' + hi(34, 48, 8, 4),
    rm_bday: sh(50, 94, 40) + '<rect x="12" y="58" width="76" height="32" rx="8" fill="#ffe9c9"/><rect x="24" y="32" width="52" height="28" rx="7" fill="#fff4f8"/>' +
      '<path d="M12 64 Q20 72 28 64 Q36 72 44 64 Q52 72 60 64 Q68 72 76 64 Q84 72 88 64 V60 H12z" fill="#ff8fab"/><path d="M24 38 Q31 45 38 38 Q45 45 52 38 Q59 45 66 38 Q71 43 76 38 V34 H24z" fill="#c9b3f5"/>' +
      [36, 50, 64].map(x => '<rect x="' + (x - 3) + '" y="16" width="6" height="17" rx="2" fill="' + (x === 50 ? '#9cc9ff' : '#ffd166') + '"/><path d="M' + x + ' 6 Q' + (x + 5) + ' 12 ' + x + ' 15 Q' + (x - 5) + ' 12 ' + x + ' 6z" fill="#ffb84d"/>').join('') +
      '<circle cx="26" cy="80" r="3.5" fill="#ff5c7a"/><circle cx="50" cy="82" r="3.5" fill="#ff5c7a"/><circle cx="74" cy="80" r="3.5" fill="#ff5c7a"/>' + hi(30, 40, 5, 3),
    rm_lolli: '<rect x="47" y="52" width="6" height="44" rx="3" fill="#fff4f8"/><circle cx="50" cy="34" r="28" fill="#ffd0dc"/>' +
      '<path d="M50 34 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 -8 a12 12 0 1 1 -12 12 a16 16 0 1 1 16 -16 a20 20 0 1 1 -20 20" fill="none" stroke="#ff6f8f" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M44 58 Q50 64 56 58 L58 66 Q50 62 42 66z" fill="#9cc9ff"/>' + hi(38, 20, 7, 4)
  });
  PIC.rm_slice = ITEM.cake;
  ITEM.sugar = ITEM.sugar || PIC.sugar; ITEM.milk = ITEM.milk || PIC.milk;
  window.Art = {
    item: (id, px) => svg(px || 48, [100, 100], ITEM[id] || ''),
    res: (id, px) => svg(px || 96, [120, 140], RES[id] || '', 'crit'),
    tree: (kind, px) => svg(px || 76, [100, 120], tree(kind)),
    bush: (kind, px) => svg(px || 76, [100, 100], bush(kind)),
    tent: px => svg(px || 160, [160, 140], TENT),
    stall: px => svg(px || 130, [140, 126], STALL),
    wheel: px => svg(px || 130, [140, 152], WHEEL),
    passer: (i, px) => svg(px || 80, [120, 140], PASS[i % PASS.length], 'crit'),
    decor: (id, px) => svg(px || 56, [100, 100], DECO[id] || ''),
    pic: (id, px) => PIC[id] || ITEM[id] ? svg(px || 40, [100, 100], PIC[id] || ITEM[id], 'pic') : '',
    garden: px => svg(px || 260, [260, 156], GARDEN),
    tower: px => svg(px || 140, [140, 246], TOWER),
    stage: px => svg(px || 300, [300, 182], STAGE),
    has: id => !!ITEM[id]
  };
})();
