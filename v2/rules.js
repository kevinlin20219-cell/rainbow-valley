/* 彩虹谷 · 规则：好感、送礼、摆摊。只管算，不管画面；test/run2.js 会自动检查这里。 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.Rules = f(); })(this, function () {
  'use strict';
  const HEART_AT = [3, 8, 14, 22, 32];              // 好感分到这些数，就多一颗心
  const heartsOf = pts => HEART_AT.filter(t => pts >= t).length;
  const nextAt = pts => { const h = heartsOf(pts); return h >= HEART_AT.length ? null : HEART_AT[h]; };
  const GIFT = { love: 4, like: 2, ok: 1 };
  /* 这位居民收到这样东西，有多喜欢 */
  function taste(res, item) { return res.love.indexOf(item) >= 0 ? 'love' : res.like.indexOf(item) >= 0 ? 'like' : 'ok'; }

  /* 摆摊一天：来 visitors 位客人，每位看中一样还有货的东西，心里有个最多肯出的价钱；标价不超过它就买。
   * stock: [{ id, n, price, base }]   base 是大家平常肯出的价钱
   * 返回 { visits: [{ id, wtp, price, bought }], sold: { id: 个数 }, lines: [{ id, n, price, sum }], revenue } */
  function wtpOf(rng, base) { return Math.max(1, Math.round(base * (0.7 + rng() * 0.9))); }
  function stallDay(rng, stock, visitors) {
    const left = {}, sold = {}, visits = [];
    stock.forEach(s => { left[s.id] = s.n; sold[s.id] = 0; });
    for (let v = 0; v < visitors; v++) {
      const open = stock.filter(s => left[s.id] > 0);
      if (!open.length) { visits.push({ id: null }); continue; }
      const s = open[Math.floor(rng() * open.length)], wtp = wtpOf(rng, s.base), bought = s.price <= wtp;
      if (bought) { left[s.id]--; sold[s.id]++; }
      visits.push({ id: s.id, wtp, price: s.price, bought });
    }
    const lines = stock.filter(s => sold[s.id] > 0).map(s => ({ id: s.id, n: sold[s.id], price: s.price, sum: sold[s.id] * s.price }));
    return { visits, sold, lines, revenue: lines.reduce((a, l) => a + l.sum, 0) };
  }
  const visitorsFor = pretty => 6 + Math.min(4, Math.floor(pretty / 4));   // 山谷越漂亮，来的客人越多
  const priceMax = base => base * 3;
  return { HEART_AT, heartsOf, nextAt, GIFT, taste, stallDay, wtpOf, visitorsFor, priceMax };
});
