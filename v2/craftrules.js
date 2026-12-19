/* 彩虹谷 · 多材料制作里藏着的数学（只管出数和判对错，画面在 craft.js）
 *   mill  磨面：1 束磨出 per 克，要 need 克，至少磨几束（上册：克、多位数乘一位数）
 *   weigh 称料：配方是 1 个的量，做 n 个，每样要 n 份，倒到指针停在对的刻度（上册：克、读秤、乘法）
 *   bake  烘烤：下午 h:mm 开始烤，烤 dur 分钟，几点出炉（上册：时、分，经过时间；先不跨整点，再跨整点）
 * 每个都不超过 2 步；数都是 50 的整倍数（秤每小格 50 克），秤最大 1 千克。
 */
(function (root) {
  'use strict';
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const MAX = { mill: 4, weigh: 4, bake: 4 };

  /* 两样东西：面包和蛋糕各自的配方（1 个的量） */
  const RECIPES = {
    bread: { n: '云朵面包', unit: '个', weigh: [['flour', '面粉', [100, 150, 200]], ['butter', '黄油', [50, 100]]] },
    cake: { n: '草莓奶油蛋糕', unit: '个', weigh: [['flour', '面粉', [200, 250]], ['sugar', '白糖', [50, 100, 150]]] }
  };

  function mill(lv, r) {
    const per = pick(r, lv <= 2 ? [200, 250, 300] : [150, 200, 250, 300, 350, 400]);
    const k = per / 50;
    let need;
    const n = lv <= 2 ? pick(r, [2, 3]) : pick(r, [2, 3, 4]);                 // 答案 2～4 束，不能靠猜
    if (lv <= 1) need = per * n;                                              // 刚好 n 束
    else if (lv === 2) need = per * (n - 1) + 50 * (1 + Math.floor(r() * (k - 1)));   // n−1 束不够、n 束有剩
    else need = per * (n - 1) + 50 * (1 + Math.floor(r() * k));               // n 束（可能刚好）
    return { per, need, ans: Math.ceil(need / per), steps: 2 };
  }
  const judgeMill = (o, n) => n === o.ans ? 'ok' : n < o.ans ? 'less' : 'more';

  function weigh(kind, lv, r) {
    const R = RECIPES[kind], two = lv >= 2;
    const ns = lv <= 2 ? [2] : lv === 3 ? [2, 3] : [2, 3, 4];
    for (let t = 0; t < 50; t++) {
      const n = pick(r, ns);
      const rows = R.weigh.slice(0, two ? 2 : 1).map(w => ({ id: w[0], n: w[1], per: pick(r, w[2]) }));
      if (rows.every(x => x.per * n <= 1000)) { rows.forEach(x => { x.target = x.per * n; }); return { n, rows, steps: rows.length }; }
    }
    return { n: 2, rows: [{ id: R.weigh[0][0], n: R.weigh[0][1], per: R.weigh[0][2][0], target: R.weigh[0][2][0] * 2 }], steps: 1 };
  }
  const judgeWeigh = (row, g) => g === row.target ? 'ok' : g < row.target ? 'less' : 'more';

  function bake(lv, r) {
    for (let t = 0; t < 100; t++) {
      const h = 1 + Math.floor(r() * 5), m = 5 * Math.floor(r() * 12);
      const dur = pick(r, lv <= 1 ? [15, 20, 25, 30] : lv === 2 ? [30, 35, 40, 45] : lv === 3 ? [25, 30, 35, 40, 45] : [40, 45, 50, 55]);
      const end = h * 60 + m + dur, eh = Math.floor(end / 60), em = end % 60;
      const cross = eh > h;
      if (lv <= 2 && cross) continue;
      if (lv >= 3 && !cross) continue;
      if (eh > 6) continue;
      return { h, m, dur, eh, em, cross, steps: cross ? 2 : 1 };
    }
    return { h: 3, m: 20, dur: 30, eh: 3, em: 50, cross: false, steps: 1 };
  }
  const judgeBake = (o, h, m) => h === o.eh && m === o.em ? 'ok' : h * 60 + m < o.eh * 60 + o.em ? 'early' : 'late';

  const hm = (h, m) => h + ':' + (m < 10 ? '0' : '') + m;

  /* 团子的两句提示（第三次就做给她看） */
  const tips = {
    mill: o => ['1 束磨出 ' + o.per + ' 克。一束一束加，看到第几束才够 ' + o.need + ' 克。',
      '一束一束加：' + [1, 2, 3, 4].map(k => o.per * k).join('、') + '……哪一个<b>够</b> ' + o.need + ' 克、又不多磨？'],
    weigh: (o, row) => ['配方写的是 1 个的量。要做 ' + o.n + ' 个，每样就要 ' + o.n + ' 份。',
      row.n + '：1 个要 ' + row.per + ' 克，' + o.n + ' 个就是 ' + row.per + ' × ' + o.n + '。秤上每一小格是 50 克。'],
    bake: o => ['从 ' + hm(o.h, o.m) + ' 往后数 ' + o.dur + ' 分钟。',
      o.cross ? '先数到 ' + (o.h + 1) + ':00，用了 ' + (60 - o.m) + ' 分钟，还要再烤 ' + (o.dur - 60 + o.m) + ' 分钟。' : '时针不动，只要算分钟：' + o.m + ' + ' + o.dur + ' = ?']
  };
  const learn = {
    mill: o => '1 束 ' + o.per + ' 克，要 ' + o.need + ' 克：' + (o.ans > 1 ? (o.ans - 1) + ' 束 ' + o.per * (o.ans - 1) + ' 克，不够；' : '') + o.ans + ' 束 ' + o.per * o.ans + ' 克，' + (o.per * o.ans === o.need ? '刚好' : '够了') + '。',
    weigh: o => o.rows.map(x => x.n + ' ' + x.per + ' × ' + o.n + ' = ' + x.target + ' 克').join('，') + '。',
    bake: o => hm(o.h, o.m) + ' 开始，烤 ' + o.dur + ' 分钟，' + hm(o.eh, o.em) + ' 出炉。'
  };

  root.Craft = { MAX, RECIPES, mill, weigh, bake, judgeMill, judgeWeigh, judgeBake, tips, learn, hm };
})(typeof window !== 'undefined' ? window : globalThis);
