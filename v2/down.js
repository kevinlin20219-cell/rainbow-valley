/* 彩虹谷 · 下册新加的四个玩法：出题、判定、提示、示范答案。只管算，不碰页面；test/run6.js 每一级都检查。
 *   parcel 打包信件（波波的邮局）  除数是一位数的除法：按每份几个求份数、有余数、商末尾有 0、估算、倍，连乘、连除、先求一份、先求总数
 *   tiles  铺地砖（波波的邮局）    图形的面积：面积单位、比较面积、进率 100、换算、比大小、面积的实际问题
 *   shapes 拼花坛（绵绵的花园）    多边形，长方形和正方形的特点，不规则图形周长，周长最短，一面靠墙，剩余部分的周长和面积
 *   bamboo 搭竹竿舞台（铃铃的舞台） 小数和分数，一位、两位小数加减，钱够不够，重叠问题
 *   打包信件第 4、5 级：商是几位数、0 除以几；余数找规律
 * 每一级：gen 出一张订单；judge(o, 答案) → { ok, why }；answer(o) 是团子示范的答案；tips(o) 两条提示；learn(o) 做对后的“小发现”。
 * 小故事订单带 story / say / hint / work，work 是一步一步的算法，最多 3 步。
 */
(function (root, f) {
  if (typeof module === 'object' && module.exports) module.exports = f();
  else root.Down = f();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const MAX = { parcel: 10, tiles: 7, shapes: 6, bamboo: 6 };
  const STEPS = { parcel: [1, 1, 1, 1, 1, 1, 2, 2, 2, 3], tiles: [1, 1, 1, 1, 2, 2, 3], shapes: [1, 1, 1, 1, 2, 3], bamboo: [1, 1, 2, 2, 1, 2] };
  const steps = (act, lv) => STEPS[act][Math.max(1, Math.min(MAX[act], lv)) - 1];

  /* ───────── 打包信件 ───────── */
  /* 第 4、5 级是新加的；原来的 4–8 级挪到 6–10 级 */
  const FLAG_C = [['红', '#ff6b81'], ['黄', '#ffd166'], ['蓝', '#6fa8ff'], ['绿', '#7bd3a8'], ['紫', '#c79bff']];
  const WEI = ['商是 0', '一位数', '两位数', '三位数'];

  /* ───────── 对照课本补上的小知识点：插进合适的级里，偶尔出现 ───────── */
  /* 四连方：cells 是 [x,y]，周长 = 4 × 4 − 2 × 相邻的边 */
  const TETRO = { O: [[0, 0], [1, 0], [0, 1], [1, 1]], I: [[0, 0], [1, 0], [2, 0], [3, 0]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]] };
  const tetroPerim = c => 16 - 2 * c.reduce((n, p) => n + c.filter(q => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1).length, 0) / 2;
  function extra(act, lv, r) {
    if (act === 'parcel' && lv === 1 && r() < 0.3) {
      /* 整千数除以一位数：6000 ÷ 3 */
      let k, q; do { k = int(r, 2, 4); q = int(r, 1, 4); } while (k * q > 9);
      const N = k * q * 1000;
      return { mode: 'num', kind: 'kth', k, q, N, ans: [q], fields: [{ unit: '000 张', max: 9 }],
        want: '<b>' + N + '</b> 张邮票<small>平均分给 <b>' + k + '</b> 个邮局<br>每个邮局几张？</small>', say: N + '张邮票，平均分给' + k + '个邮局，每个邮局分到几张？' };
    }
    if (act === 'parcel' && lv === 3 && r() < 0.3) {
      /* □ ÷ k = q ……□：余数最大是几，被除数最大是几 */
      const k = int(r, 3, 9), q = int(r, 4, 9), R = k - 1, N = k * q + R;
      return { mode: 'num', kind: 'maxrem', k, q, ans: [R, N], fields: [{ label: '余数最大', max: 9 }, { label: '被除数最大', max: 99 }],
        want: '□ ÷ <b>' + k + '</b> = <b>' + q + '</b> …… □<small>余数最大是几？<br>这时被除数是几？</small>', say: '一个数除以' + k + '，商是' + q + '，还有余数。余数最大是几？这时被除数是几？' };
    }
    if (act === 'parcel' && lv === 8 && r() < 0.3) {
      /* 和倍：大邮袋是小邮袋的 k 倍，一共 N 封 */
      const k = int(r, 2, 4), s = int(r, 12, Math.floor(300 / (k + 1))), N = s * (k + 1);
      return { mode: 'num', kind: 'sumk', k, s, N, ans: [s], fields: [{ unit: '封', max: 200 }],
        story: '大邮袋和小邮袋一共 <b>' + N + '</b> 封信<small>大邮袋是小邮袋的 <b>' + k + '</b> 倍<br>小邮袋有几封？</small>', say: '大邮袋和小邮袋一共装了' + N + '封信，大邮袋里的信是小邮袋的' + k + '倍。小邮袋有几封信？',
        hint: '把小邮袋看成 <b>1 份</b>，大邮袋就是 ' + k + ' 份，一共几份？', work: ['1 + ' + k + ' = ' + (k + 1) + '（份）', N + ' ÷ ' + (k + 1) + ' = ' + s + '（封）'] };
    }
    if (act === 'tiles' && lv === 2 && r() < 0.35) {
      /* 估计面积：满格算 1，半格算 1/2 */
      for (;;) {
        const F = int(r, 8, 13), A = blob(r, F, 7, 5), S = new Set(A), half = [];
        for (const c of A) { const [x, y] = c.split(',').map(Number); [[1, 0, 0], [-1, 0, 1], [0, 1, 2], [0, -1, 3]].forEach(([dx, dy, k]) => { const nx = x + dx, ny = y + dy, key = nx + ',' + ny; if (nx >= 0 && ny >= 0 && nx < 7 && ny < 5 && !S.has(key) && !half.some(h => h.c === key)) half.push({ c: key, k }); }); }
        const H = half.length - half.length % 2;
        if (H < 4) continue;
        const Hs = shuffle(r, half).slice(0, Math.min(H, 8 - (Math.min(H, 8) % 2))), est = F + Hs.length / 2;
        const opts = shuffle(r, [est, F, F + Hs.length]);
        return { mode: 'est', A, half: Hs, F, est, opts, ans: opts.indexOf(est), want: '叶子形状的<b>花坛</b><small>大约有几平方米？1 格是 1 平方米</small>', say: '叶子形状的花坛大约有几平方米？满格的算 1 格，不满一格的按半格算。' };
      }
    }
    if (act === 'tiles' && lv === 6 && r() < 0.35) {
      /* 两个一样的长方形拼成大长方形，求周长 */
      const a = int(r, 5, 9), b = int(r, 2, a - 2), side = pick(r, ['long', 'short']), L = side === 'long' ? a : 2 * a, W = side === 'long' ? 2 * b : b, P = 2 * (L + W);
      return { mode: 'num', kind: 'join', a, b, side, ans: [P, L * W], fields: [{ label: '周长', unit: '厘米', max: 99 }, { label: '面积', unit: '平方厘米', max: 200 }],
        story: '两张长 <b>' + a + '</b> 厘米、宽 <b>' + b + '</b> 厘米的邮票纸<small>沿着<b>' + (side === 'long' ? '长' : '宽') + '边</b>拼成一个大长方形<br>大长方形的周长、面积各是多少？</small>',
        say: '两张一样的邮票纸，长' + a + '厘米，宽' + b + '厘米，沿着' + (side === 'long' ? '长' : '宽') + '边拼成一个大长方形。大长方形的周长是多少厘米？面积是多少平方厘米？',
        hint: '先想拼好后的<b>长和宽</b>各是多少。', work: [side === 'long' ? '长 ' + a + ' 厘米，宽 ' + b + ' × 2 = ' + W + '（厘米）' : '长 ' + a + ' × 2 = ' + L + '（厘米），宽 ' + b + ' 厘米', '周长 (' + L + ' + ' + W + ') × 2 = ' + P + '（厘米），面积 ' + L + ' × ' + W + ' = ' + L * W + '（平方厘米）'] };
    }
    if (act === 'tiles' && lv === 7 && r() < 0.35) {
      /* 两张卡片叠在一起，盖住的面积 */
      for (;;) {
        const a = int(r, 4, 8), b = int(r, 3, 6), c = int(r, 4, 8), d = int(r, 3, 6), s = int(r, 1, Math.min(b, d) - 1), T = a * b + c * d - s * s;
        if (T > 99 || s >= Math.min(a, c)) continue;
        return { mode: 'num', kind: 'stack', a, b, c, d, s, ans: [T], fields: [{ unit: '平方厘米', max: 99 }],
          story: '两张卡片叠在一起<small>重叠的地方是 <b>' + s * s + '</b> 平方厘米<br>一共盖住多少平方厘米？</small>',
          say: '一张卡片长' + a + '厘米、宽' + b + '厘米，另一张长' + c + '厘米、宽' + d + '厘米。两张叠在一起，重叠的地方有' + s * s + '平方厘米。它们一共盖住桌面多少平方厘米？',
          hint: '两张的面积加起来，重叠的那块<b>算了两次</b>，要减掉一次。', work: [a + ' × ' + b + ' = ' + a * b + '（平方厘米）', c + ' × ' + d + ' = ' + c * d + '（平方厘米）', a * b + ' + ' + c * d + ' − ' + s * s + ' = ' + T + '（平方厘米）'] };
      }
    }
    if (act === 'shapes' && lv === 2 && r() < 0.3) {
      /* 两块一样的三角尺（等腰直角三角形）能拼出哪些图形 */
      const can = shuffle(r, ['square', 'bigtri', 'para']).slice(0, 2), cant = shuffle(r, ['longrect', 'penta', 'circle']).slice(0, 2), list = shuffle(r, can.concat(cant));
      return { mode: 'pair', list, ans: list.map((t, i) => can.indexOf(t) >= 0 ? i : -1).filter(i => i >= 0), want: '两块一样的<b>三角尺</b><small>能拼出哪些图形？都点出来</small>', say: '用两块一模一样的三角尺拼一拼，能拼出哪些图形？都点出来。' };
    }
    if (act === 'shapes' && lv === 3 && r() < 0.3) {
      /* 四连方的周长 */
      const t = pick(r, Object.keys(TETRO)), P = tetroPerim(TETRO[t]);
      return { mode: 'num', kind: 'tetro', t, cells: TETRO[t], ans: [P], fields: [{ unit: '厘米', max: 20 }],
        want: '<b>4</b> 个小正方形拼成的花砖<small>每个边长 1 厘米，周长是几厘米？</small>', say: '4个边长1厘米的小正方形拼成一块花砖。这块花砖的周长是几厘米？' };
    }
    if (act === 'shapes' && lv === 4 && r() < 0.3) {
      /* 周长一定，有几种围法 */
      const P = pick(r, [12, 14, 16, 18, 20]), n = Math.floor(P / 4);
      return { mode: 'num', kind: 'ways', P, ans: [n], fields: [{ unit: '种', max: 9 }],
        want: '<b>' + P + '</b> 米篱笆<small>围成长方形或正方形，长、宽都是整米数<br>有几种围法？</small>', say: '用' + P + '米长的篱笆围一个长方形或正方形花坛，长和宽都是整米数。一共有几种围法？' };
    }
    if (act === 'shapes' && lv === 5 && r() < 0.3) {
      /* 长是宽的几倍，求周长（2 步） */
      const b = int(r, 2, 6), k = int(r, 2, 4), a = b * k, P = 2 * (a + b);
      return { mode: 'num', kind: 'ktimes', a, b, k, ans: [P], fields: [{ unit: '米', max: 99 }],
        story: '花坛宽 <b>' + b + '</b> 米<small>长是宽的 <b>' + k + '</b> 倍<br>围一圈篱笆要几米？</small>', say: '长方形花坛宽' + b + '米，长是宽的' + k + '倍。围一圈篱笆要多少米？',
        hint: '先算<b>长</b>是多少：宽的 ' + k + ' 倍。', work: [b + ' × ' + k + ' = ' + a + '（米，长）', '(' + a + ' + ' + b + ') × 2 = ' + P + '（米）'] };
    }
    if (act === 'shapes' && lv === 5 && r() < 0.35) {
      /* 长方形纸折出最大的正方形 */
      const b = int(r, 4, 9), a = b + int(r, 2, 6), x = a - b, P = 2 * (x + b);
      return { mode: 'num', kind: 'fold', a, b, ans: [b, P], fields: [{ label: '正方形边长', unit: '厘米', max: 20 }, { label: '剩下的周长', unit: '厘米', max: 60 }],
        story: '长 <b>' + a + '</b> 厘米、宽 <b>' + b + '</b> 厘米的彩纸<small>折出一个<b>最大</b>的正方形剪下来<br>正方形边长几厘米？剩下的长方形周长几厘米？</small>',
        say: '一张长' + a + '厘米、宽' + b + '厘米的长方形彩纸，折出一个最大的正方形剪下来。正方形的边长是几厘米？剩下的长方形周长是几厘米？',
        hint: '最大正方形的边长，和长方形的<b>宽</b>一样长。', work: ['正方形边长 = 宽 = ' + b + '（厘米）', '剩下的长 ' + a + ' − ' + b + ' = ' + x + '，(' + x + ' + ' + b + ') × 2 = ' + P + '（厘米）'] };
    }
    if (act === 'bamboo' && lv === 1 && r() < 0.3) {
      /* 小数按规律写 */
      const s = int(r, 1, 4), a = int(r, 1, 6), seq = [0, 1, 2, 3].map(i => a + i * s), n = a + 4 * s;
      return { mode: 'num', kind: 'seq', seq, s, dec: 1, ans: [Math.floor(n / 10), n % 10], fields: [{ unit: '米', max: 9 }, { max: 9 }],
        want: '<b>' + seq.slice(0, 2).map(d1).join('　') + '</b><br><b>' + seq.slice(2).map(d1).join('　') + '　？</b><small>竹竿一根比一根长，下一根是几米？</small>', say: '竹竿按规律一根比一根长：' + seq.map(d1).join('米，') + '米。下一根是几米？' };
    }
    if (act === 'bamboo' && lv === 1 && r() < 0.3) {
      /* 尺子上的小数：箭头指着几米 */
      const S = r() < 0.5 ? 0 : int(r, 1, 2), k = int(r, 1, 9);
      return { mode: 'num', kind: 'nline', S, k, dec: 1, ans: [S, k], fields: [{ unit: '米', max: 9 }, { max: 9 }],
        want: '箭头指着几米？<small>' + S + ' 米到 ' + (S + 1) + ' 米，平均分成 10 份</small>', say: '尺子上，从' + S + '米到' + (S + 1) + '米平均分成10份。箭头指着几米？' };
    }
    if (act === 'bamboo' && lv === 2 && r() < 0.3) {
      /* 卡片摆小数 */
      let ds; do { ds = [int(r, 1, 9), int(r, 1, 9), int(r, 1, 9)]; } while (new Set(ds).size < 3);
      const big = r() < 0.5, o2 = ds.slice().sort((x, y) => big ? y - x : x - y), ip = o2[0] * 10 + o2[1];
      return { mode: 'num', kind: 'cards', ds, big, dec: 1, ans: [ip, o2[2]], fields: [{ unit: '', max: 99 }, { max: 9 }],
        want: '用 <b>' + ds.join('　') + '</b> 和小数点<small>摆出<b>' + (big ? '最大' : '最小') + '</b>的一位小数</small>', say: '用数字卡片' + ds.join('、') + '和一个小数点，摆出' + (big ? '最大' : '最小') + '的一位小数。三张数字卡片都要用上。' };
    }
    if (act === 'bamboo' && lv === 4 && r() < 0.3) {
      /* 竹竿测水深 */
      /* 照课本：两根竹竿接起来（中间重叠一段），竖直插到河底，再减去露出水面的 */
      for (;;) {
        const a = int(r, 15, 35), b = int(r, 15, 35), c = int(r, 3, 9), L = a + b - c, e = int(r, 4, 12), D = L - e;
        if (L > 60 || D < 10 || D % 10 === 0 || L % 10 === 0) continue;
        return { mode: 'num', kind: 'depth', a, b, c, L, e, dec: 1, ans: [Math.floor(D / 10), D % 10], fields: [{ unit: '米', max: 9 }, { max: 9 }],
          story: '<b>' + d1(a) + '</b> 米和 <b>' + d1(b) + '</b> 米的竹竿接起来<small>中间重叠 <b>' + d1(c) + '</b> 米，插到河底，露出水面 <b>' + d1(e) + '</b> 米<br>河水深几米？</small>',
          say: '把' + d1(a) + '米和' + d1(b) + '米的两根竹竿接在一起，中间重叠' + d1(c) + '米。用它竖直插到河底，露出水面' + d1(e) + '米。这里河水深几米？',
          hint: '先算接好的竹竿有多长：重叠的那段<b>只算一次</b>。', work: [d1(a) + ' + ' + d1(b) + ' − ' + d1(c) + ' = ' + d1(L) + '（米）', d1(L) + ' − ' + d1(e) + ' = ' + d1(D) + '（米）'] };
      }
    }
    return null;
  }
  function extraJudge(o, a) {
    if (o.mode === 'pair') { a = (a || []).slice().sort(); if (!a.length) return { ok: false, why: 'empty' }; if (a.some(i => o.ans.indexOf(i) < 0)) return { ok: false, why: 'pair' }; return a.length === o.ans.length ? { ok: true } : { ok: false, why: 'few' }; }
    if (o.mode === 'est') return a == null ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: 'est' };
    return null;
  }
  function extraTips(o) {
    if (o.kind === 'maxrem') return ['余数要比除数<b>小</b>。除数是 ' + o.k + '，余数最大是几？', '被除数 = 商 × 除数 + 余数：' + o.q + ' × ' + o.k + ' + 余数。'];
    if (o.kind === 'kth') return ['把 ' + o.N + ' 看成 <b>' + o.N / 1000 + ' 个千</b>。', o.N / 1000 + ' ÷ ' + o.k + ' = ' + o.q + '，就是 ' + o.q + ' 个千。'];
    if (o.mode === 'pair') return ['把两块三角尺的<b>一样长的边</b>对齐，试着转一转、翻一翻。', '一样长的边要<b>完全对齐</b>：长边对长边能拼成正方形；短边对短边，能拼成大三角形，也能拼成平行四边形。'];
    if (o.mode === 'est') return ['满一格的算 <b>1 平方米</b>，不满一格的（半格）按 <b>半个</b> 算。', '先数满格的，再数半格的：两个半格合成 1 格。'];
    if (o.kind === 'tetro') return ['周长就是<b>外面一圈</b>有几条小边，每条 1 厘米。', '沿着外边一条一条数，数到起点为止；里面挨着的边不算。'];
    if (o.kind === 'ways') return ['长 + 宽 = ' + o.P + ' ÷ 2 = <b>' + o.P / 2 + '</b> 米。', '长从大到小一种一种试：' + Array.from({ length: Math.floor(o.P / 4) }, (_, i) => (o.P / 2 - 1 - i) + ' 和 ' + (1 + i)).join('，') + '……'];
    if (o.kind === 'nline') return ['从 ' + o.S + ' 到 ' + (o.S + 1) + ' 平均分成 10 份，1 份是 <b>0.1</b> 米。', '箭头在 ' + o.S + ' 后面第 <b>' + o.k + '</b> 格：' + o.S + ' 米再加 ' + o.k + ' 个 0.1 米。'];
    if (o.kind === 'seq') return ['看相邻两根<b>差几</b>。', '每根比前一根长 ' + d1(o.s) + ' 米，再加一次。'];
    if (o.kind === 'cards') return [o.big ? '最大：大的数字放<b>前面</b>，最小的放小数点后面。' : '最小：小的数字放<b>前面</b>，最大的放小数点后面。', '整数部分是两位数，小数点后面放一张。'];
    return null;
  }
  function extraLearn(o) {
    if (o.kind === 'maxrem') return '余数比除数小：除以 ' + o.k + '，余数最大是 ' + (o.k - 1) + '。<br>被除数 = ' + o.q + ' × ' + o.k + ' + ' + (o.k - 1) + ' = ' + o.ans[1] + '。';
    if (o.kind === 'kth') return o.N + ' ÷ ' + o.k + ' = ' + o.q * 1000 + '<br>' + o.N / 1000 + ' 个千 ÷ ' + o.k + ' = ' + o.q + ' 个千。';
    if (o.mode === 'pair') return '两块一样的三角尺，能拼成<b>正方形</b>、<b>大三角形</b>和<b>平行四边形</b>。<br>圆有弯弯的边，用三角尺拼不出来。';
    if (o.mode === 'est') return '满格 ' + o.F + ' 个，半格 ' + o.half.length + ' 个，算 ' + o.half.length / 2 + ' 格。<br>' + o.F + ' + ' + o.half.length / 2 + ' = ' + o.est + '，大约 <b>' + o.est + '</b> 平方米。';
    if (o.kind === 'tetro') return '这块花砖的周长是 <b>' + o.ans[0] + '</b> 厘米。<br>4 个正方形拼成正方形时周长最短（8 厘米），别的拼法都是 10 厘米。';
    if (o.kind === 'ways') return Array.from({ length: o.ans[0] }, (_, i) => '长 ' + (o.P / 2 - 1 - i) + '，宽 ' + (1 + i)).join('；') + '<br>周长一样，围法可以有好几种，<b>面积不一样</b>。';
    if (o.kind === 'nline') return '箭头指着 <b>' + o.S + '.' + o.k + '</b> 米。<br>' + o.k + ' 个 0.1 是 0.' + o.k + (o.S ? '，' + o.S + ' 加 0.' + o.k + ' 是 ' + o.S + '.' + o.k : '') + '。';
    if (o.kind === 'seq') return o.seq.map(d1).join('，') + '，<b>' + d1(o.seq[3] + o.s) + '</b><br>每次多 ' + d1(o.s) + '。';
    if (o.kind === 'cards') return (o.big ? '最大' : '最小') + '是 <b>' + o.ans[0] + '.' + o.ans[1] + '</b>。<br>比小数，先比整数部分，再比小数部分。';
    return null;
  }
  function parcel(lv, r) {
    if (lv === 4) {
      const list = [];
      const used = new Set();
      const wants = [2, 3, r() < 0.3 ? 0 : 1];   // 有时出 0÷几：选“商是 0”或“一位数”都算对（0 也是一位数）
      while (list.length < 3) {
        const k = int(r, 2, 9), want = wants[list.length];
        let N;
        if (want === 0) N = 0;
        else if (want === 3) N = k * int(r, 100, Math.floor(999 / k)) + int(r, 0, k - 1);
        else if (want === 2) { const hi = int(r, 1, k - 1); N = hi * 100 + int(r, 0, 99); if (N < 10 * k) N = 10 * k + int(r, 0, 9); }
        else N = int(r, k, 9 * k + k - 1);
        if (N > 999 || used.has(N + '/' + k)) continue;
        const q = Math.floor(N / k), d = q === 0 ? 0 : String(q).length;
        if (d !== want) continue;
        used.add(N + '/' + k); list.push({ N, k, d });
      }
      const L = shuffle(r, list);
      return { mode: 'digits', list: L, ans: L.map(x => x.d), want: '<b>商是几位数</b>？<small>先看最高位够不够分</small>', say: '这几堆信平均分给几个邮差。先别算，看一看：每人分到的数是几位数？' };
    }
    if (lv === 5) {
      const p = int(r, 3, 5), cols = shuffle(r, FLAG_C.map((c, i) => i)).slice(0, p), N = int(r, 4 * p, 90);
      return { mode: 'cycle', p, cols, N, ans: (N - 1) % p, want: '第 <b>' + N + '</b> 面彩旗<small>是什么颜色？</small>', say: '邮局门口挂彩旗，' + cols.map(c => FLAG_C[c][0]).join('、') + '这样一组一组重复。第' + N + '面是什么颜色？' };
    }
    if (lv >= 6) lv -= 2;
    if (lv === 1) { const k = int(r, 2, 6), q = int(r, 3, 9); return { mode: 'bundle', N: k * q, k, q, rem: 0, ask: 1, want: '<b>' + k * q + '</b> 封信<small>每 <b>' + k + '</b> 封捆一捆<br>能捆几捆？</small>', say: '这里有' + k * q + '封信，每' + k + '封捆成一捆，能捆几捆？' }; }
    if (lv === 2) { for (;;) { const k = int(r, 3, 9), N = int(r, 20, 60), q = Math.floor(N / k), rem = N % k; if (rem && q >= 3) return { mode: 'bundle', N, k, q, rem, ask: 2, want: '<b>' + N + '</b> 封信<small>每 <b>' + k + '</b> 封捆一捆<br>能捆几捆？还剩几封？</small>', say: N + '封信，每' + k + '封捆成一捆。能捆几捆？还剩几封？' }; } }
    if (lv === 3) {
      for (;;) {
        const k = int(r, 3, 9), kind = pick(r, ['any', 'tail0', 'mid0']);
        const q = kind === 'tail0' ? pick(r, [20, 30, 40, 50, 60, 70, 80, 90]) : kind === 'mid0' ? pick(r, [101, 102, 103, 104, 105, 106, 107, 108, 109]) : int(r, 21, 99);
        const rem = int(r, 1, k - 1), N = k * q + rem;
        if (N < 100 || N > 999) continue;
        return { mode: 'bundle', N, k, q, rem, ask: 2, big: true, want: '<b>' + N + '</b> 封信<small>每 <b>' + k + '</b> 封捆一捆<br>能捆几捆？还剩几封？</small>', say: N + '封信，每' + k + '封捆成一捆。能捆几捆？还剩几封？' };
      }
    }
    if (lv === 4) {
      if (r() < 0.5) {
        for (;;) {
          const k = int(r, 2, 6), C = pick(r, [50, 100, 100, 200]), d = int(r, 3, 4 * k), N = k * C + (r() < 0.5 ? -d : d);
          if (N > 999 || N < 100 || N % k === 0) continue;
          return { mode: 'fit', N, k, C, ans: N <= k * C ? 'yes' : 'no', want: '<b>' + N + '</b> 封信<small>分装进 <b>' + k + '</b> 个邮袋<br>每袋最多装 <b>' + C + '</b> 封，装得下吗？</small>',
            say: N + '封信分装进' + k + '个邮袋，每个邮袋最多装' + C + '封。装得下吗？估一估。' };
        }
      }
      const k = int(r, 2, 6), s = pick(r, [20, 30, 40, 50, 60, 80, 120, 150]), B = s * k;
      return { mode: 'num', kind: 'times', k, s, ans: [s], fields: [{ unit: '克', max: 200 }], want: '大包裹 <b>' + B + '</b> 克<small>是小包裹的 <b>' + k + '</b> 倍<br>小包裹多少克？</small>', say: '大包裹重' + B + '克，是小包裹的' + k + '倍。小包裹重多少克？' };
    }
    if (lv === 5) {
      let a, b, c; do { a = int(r, 2, 3); b = int(r, 2, 4); c = pick(r, [10, 20, 25, 30, 50]); } while (a * b > 9 || a * b * c > 900);   // 先算的一步不超过 9，第二步是两位数乘一位数
      const ab = a * b, t = ab * c;
      return { mode: 'num', kind: 'mul2', ans: [t], fields: [{ unit: '张', max: 999 }],
        story: '进了 <b>' + a + '</b> 箱邮票<small>每箱 <b>' + b + '</b> 包，每包 <b>' + c + '</b> 张<br>一共多少张？</small>', say: '邮局进了' + a + '箱邮票，每箱' + b + '包，每包' + c + '张。一共有多少张邮票？',
        hint: '先算一共有<b>几包</b>，再算有几张。也可以先算一箱有几张。', work: [a + ' × ' + b + ' = ' + ab + '（包）', ab + ' × ' + c + ' = ' + t + '（张）'] };
    }
    if (lv === 6) {
      const a = int(r, 2, 4), b = int(r, 2, 5), c = int(r, 3, 12), N = a * b * c;
      return { mode: 'num', kind: 'div2', ans: [c], fields: [{ unit: '封', max: 60 }],
        story: '<b>' + N + '</b> 封信<small>平均分给 <b>' + a + '</b> 个邮差<br>每人再平均捆成 <b>' + b + '</b> 捆<br>每捆几封？</small>', say: N + '封信平均分给' + a + '个邮差，每人再平均捆成' + b + '捆。每捆有几封？',
        hint: '先算<b>每个邮差</b>分到几封，再捆。', work: [N + ' ÷ ' + a + ' = ' + N / a + '（封，每人）', N / a + ' ÷ ' + b + ' = ' + c + '（封）'] };
    }
    if (lv === 7) {
      if (r() < 0.5) {
        let a, b, u; do { a = int(r, 2, 6); b = int(r, 3, 9); u = int(r, 3, 12); } while (a === b);
        return { mode: 'num', kind: 'unit', ans: [u * b], fields: [{ unit: '元', max: 200 }],
          story: '寄 <b>' + a + '</b> 个包裹要 <b>' + a * u + '</b> 元<small>照这样算<br>寄 <b>' + b + '</b> 个要多少元？</small>', say: '寄' + a + '个包裹要' + a * u + '元。照这样算，寄' + b + '个要多少元？',
          hint: '先算寄 <b>1 个</b>要多少元。', work: [a * u + ' ÷ ' + a + ' = ' + u + '（元，1 个）', u + ' × ' + b + ' = ' + u * b + '（元）'] };
      }
      for (;;) {
        const x = int(r, 10, 30), d = int(r, 3, 8), e = int(r, 2, 6), T = x * d;
        if (e === d || T % e || T / e > 99) continue;
        return { mode: 'num', kind: 'total', ans: [T / e], fields: [{ unit: '封', max: 99 }],
          story: '每天送 <b>' + x + '</b> 封<small><b>' + d + '</b> 天正好送完<br>如果要 <b>' + e + '</b> 天送完，每天送几封？</small>', say: '波波每天送' + x + '封信，' + d + '天正好送完。如果要' + e + '天送完，每天要送几封？',
          hint: '先算这些信<b>一共</b>有几封。', work: [x + ' × ' + d + ' = ' + T + '（封）', T + ' ÷ ' + e + ' = ' + T / e + '（封）'] };
      }
    }
    for (;;) {
      const a = int(r, 2, 5), u = int(r, 3, 9), b = int(r, 3, 8), F = pick(r, [50, 100]), cost = u * b;
      if (a === b || F - cost < 2 || F - cost > 60) continue;
      return { mode: 'num', kind: 'change', ans: [F - cost], fields: [{ unit: '元', max: 100 }],
        story: '寄 <b>' + a + '</b> 个包裹要 <b>' + a * u + '</b> 元<small>照这样，寄 <b>' + b + '</b> 个<br>付 <b>' + F + '</b> 元，找回多少元？</small>', say: '寄' + a + '个包裹要' + a * u + '元。照这样，寄' + b + '个，付' + F + '元，应该找回多少元？',
        hint: '先算 1 个多少元，再算 ' + b + ' 个，最后算找回多少。', work: [a * u + ' ÷ ' + a + ' = ' + u + '（元，1 个）', u + ' × ' + b + ' = ' + cost + '（元）', F + ' − ' + cost + ' = ' + (F - cost) + '（元）'] };
    }
  }
  function judgeParcel(o, a) {
    const ej = extraJudge(o, a); if (ej) return ej;
    if (o.mode === 'digits') { a = a || []; if (a.every(v => v == null)) return { ok: false, why: 'empty' }; if (a.some(v => v == null)) return { ok: false, why: 'few' }; const bad = o.ans.findIndex((v, i) => !(a[i] === v || (v === 0 && a[i] === 1))); return bad < 0 ? { ok: true } : { ok: false, why: 'wei', at: bad }; }
    if (o.mode === 'cycle') return a == null ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: 'cyc' };
    if (o.mode === 'fit') return a == null ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: 'fit' };
    a = a || [];
    if (o.mode === 'bundle') {
      const q = a[0] || 0, rem = a[1] || 0;
      if (!q) return { ok: false, why: 'empty' };
      if (q * o.k > o.N) return { ok: false, why: 'over' };
      if (q < o.q) return { ok: false, why: 'more' };
      if (o.ask === 2 && rem !== o.rem) return { ok: false, why: 'left' };
      return { ok: true };
    }
    if (!a[0]) return { ok: false, why: 'empty' };
    for (let i = 0; i < o.ans.length; i++) if ((a[i] || 0) !== o.ans[i]) return { ok: false, why: (a[i] || 0) < o.ans[i] ? 'less' : 'more', at: i };   // 每一格都要对
    return { ok: true };
  }
  const parcelAnswer = o => o.mode === 'digits' ? o.ans.slice() : o.mode === 'cycle' ? o.ans : o.mode === 'fit' ? o.ans : o.mode === 'bundle' ? (o.ask === 2 ? [o.q, o.rem] : [o.q]) : o.ans.slice();
  function parcelTips(o) {
    const et = extraTips(o); if (et) return et;
    if (o.mode === 'digits') return ['看被除数的<b>最高位</b>：够除，商的位数和被除数一样多；不够除，商就少一位。', o.list.map(x => x.N + ' ÷ ' + x.k + '：' + (x.N ? (String(x.N)[0] >= x.k ? '最高位够除' : '最高位不够除') : '0 除以几') ).join('；')];
    if (o.mode === 'cycle') return ['每 <b>' + o.p + '</b> 面是一组。看 ' + o.N + ' 里面有几组，还剩几面。', o.N + ' ÷ ' + o.p + ' = ' + Math.floor(o.N / o.p) + '……' + o.N % o.p + (o.N % o.p ? '，余几就是一组里的第几面。' : '，没有剩，就是一组里的最后一面。')];
    if (o.mode === 'bundle') return ['看 ' + o.N + ' 里面有<b>几个 ' + o.k + '</b>，就能捆几捆。用除法：' + o.N + ' ÷ ' + o.k + '。', o.big ? '从<b>最高位</b>除起；哪一位不够除，就在那一位上商 0。' + (o.ask === 2 ? '剩下的要比 ' + o.k + ' 少。' : '') : o.k + ' × ' + o.q + ' = ' + o.k * o.q + (o.ask === 2 ? '，剩下的要比 ' + o.k + ' 少。' : '。')];
    if (o.mode === 'fit') return ['不用算得很准，<b>估一估</b>就行：' + o.k + ' 个邮袋最多装几封？', o.k + ' × ' + o.C + ' = ' + o.k * o.C + '，和 ' + o.N + ' 比一比。'];
    if (o.kind === 'times') return ['大包裹是小包裹的 ' + o.k + ' 倍，就是有 ' + o.k + ' 个小包裹那么重。', '求小包裹：' + o.s * o.k + ' ÷ ' + o.k + '。'];
    return ['', ''];
  }
  function parcelLearn(o) {
    const el = extraLearn(o); if (el) return el;
    if (o.mode === 'digits') return o.list.map(x => x.N + ' ÷ ' + x.k + ' = ' + Math.floor(x.N / x.k) + (x.N % x.k ? '……' + x.N % x.k : '') + '（' + WEI[x.d] + '）').join('<br>') + '<br>0 除以任何不是 0 的数都得 0；<b>0 不能作除数</b>。';
    if (o.mode === 'cycle') { const q = Math.floor(o.N / o.p), m = o.N % o.p; return o.N + ' ÷ ' + o.p + ' = ' + q + (m ? '……' + m : '') + '<br>' + (m ? '余 ' + m + '，就是一组里的第 ' + m + ' 面：' : '没有余数，就是一组里的最后一面：') + FLAG_C[o.cols[o.ans]][0] + '色。'; }
    if (o.mode === 'bundle') return o.N + ' ÷ ' + o.k + ' = ' + o.q + (o.rem ? '……' + o.rem : '') + '<br>' + (o.rem ? '验算：' + o.q + ' × ' + o.k + ' + ' + o.rem + ' = ' + o.N + '。剩下的比 ' + o.k + ' 少。' : '验算：' + o.q + ' × ' + o.k + ' = ' + o.N + '。');
    if (o.mode === 'fit') return o.k + ' × ' + o.C + ' = ' + o.k * o.C + '，' + o.N + (o.ans === 'yes' ? ' 比它少，每袋不到 ' + o.C + ' 封，<b>装得下</b>。' : ' 比它多，每袋要超过 ' + o.C + ' 封，<b>装不下</b>。') + '<br>估一估，就能很快做决定。';
    if (o.kind === 'times') return o.s * o.k + ' ÷ ' + o.k + ' = ' + o.s + '（克）<br>已知一个数的几倍是多少，求这个数，用除法。';
    return '';
  }

  /* ───────── 铺地砖：面积 ───────── */
  const U = ['平方厘米', '平方分米', '平方米'];
  const THINGS = [
    { n: '一张邮票', v: [4, 6, 9], u: 0, pic: 'stamp' }, { n: '指甲盖', v: [1], u: 0, pic: 'nail' }, { n: '一张贴纸', v: [8, 12], u: 0, pic: 'sticker' },
    { n: '一块手帕', v: [3, 4], u: 1, pic: 'hanky' }, { n: '书的封面', v: [5, 6], u: 1, pic: 'book' }, { n: '课桌面', v: [24, 40], u: 1, pic: 'desk' },
    { n: '邮局地面', v: [60, 80, 90], u: 2, pic: 'floor' }, { n: '黑板', v: [3, 4], u: 2, pic: 'board' }, { n: '一扇窗户', v: [2, 3], u: 2, pic: 'win' }
  ];
  /* 在 W × H 的格子里长出一块面积是 n 的图形（格子边边相连） */
  function blob(r, n, W, H) {
    for (;;) {
      const cells = new Set([int(r, 1, W - 2) + ',' + int(r, 1, H - 2)]);
      let guard = 0;
      while (cells.size < n && guard++ < 400) {
        const c = pick(r, Array.from(cells)).split(',').map(Number), d = pick(r, [[1, 0], [-1, 0], [0, 1], [0, -1]]), x = c[0] + d[0], y = c[1] + d[1];
        if (x >= 0 && y >= 0 && x < W && y < H) cells.add(x + ',' + y);
      }
      if (cells.size === n) return Array.from(cells).sort();
    }
  }
  const perim = cells => { const S = new Set(cells); let p = 0; cells.forEach(c => { const [x, y] = c.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { if (!S.has((x + d[0]) + ',' + (y + d[1]))) p++; }); }); return p; };
  function tiles(lv, r) {
    if (lv === 1) {
      const items = [0, 1, 2].map(u => pick(r, THINGS.filter(t => t.u === u))), list = shuffle(r, items).map(t => ({ n: t.n, v: pick(r, t.v), u: t.u, pic: t.pic }));
      return { mode: 'unit', list, ans: list.map(t => t.u), want: '填上<b>面积单位</b><small>每样东西配一个</small>', say: '这些东西的面积用什么单位合适？给每样东西配一个面积单位。' };
    }
    if (lv === 2) {
      for (;;) {
        const a = int(r, 6, 12), same = r() < 0.3, b = same ? a : int(r, 6, 12);
        if (!same && Math.abs(a - b) < 1) continue;
        const A = blob(r, a, 5, 4), B = blob(r, b, 5, 4);
        if (same && perim(A) === perim(B)) continue;             // 一样大的，最好周长不一样
        return { mode: 'cmp', A, B, a, b, ans: a > b ? 'A' : a < b ? 'B' : 'same', want: '哪块地毯<b>面积大</b>？<small>1 格是 1 平方分米</small>', say: '两块地毯，哪块的面积大？一格是1平方分米。' };
      }
    }
    if (lv === 3) {
      const x = int(r, 2, 9), kind = pick(r, ['m2dm', 'dm2cm', 'cm2dm', 'dm2m']);
      const big = kind === 'm2dm' || kind === 'dm2cm', from = { m2dm: 2, dm2cm: 1, cm2dm: 0, dm2m: 1 }[kind], to = { m2dm: 1, dm2cm: 0, cm2dm: 1, dm2m: 2 }[kind];
      const q = big ? x : 100 * x, ans = big ? 100 * x : x;
      return { mode: 'num', kind, x, ans: [ans], fields: [{ unit: U[to], max: big ? 900 : 9 }], from, to, q,
        want: '<b>' + q + '</b> ' + U[from] + '<small>= 几' + U[to] + '？</small>', say: q + U[from] + '，等于几' + U[to] + '？' };
    }
    if (lv === 4) {
      const ud = int(r, 0, 1), x = int(r, 2, 9), rel = pick(r, ['=', '>', '<']), small = 100 * x + (rel === '=' ? 0 : pick(r, [-10, 10, 20, -20, 50, -50]));
      const L = { q: x, u: ud + 1 }, R = { q: small, u: ud }, real = 100 * x === small ? '=' : 100 * x > small ? '>' : '<';
      const flip = r() < 0.5;
      return { mode: 'sign', L: flip ? R : L, R: flip ? L : R, ans: flip ? { '>': '<', '<': '>', '=': '=' }[real] : real, want: '比一比<small>填 &gt;、&lt; 或 =</small>', say: '比一比，哪个面积大？' };
    }
    if (lv === 5) {
      if (r() < 0.5) {
        for (;;) {
          const a = int(r, 3, 8), b = int(r, 3, 6), c = pick(r, [2, 3, 4, 6]), A = a * b;
          if (A % c) continue;
          return { mode: 'num', kind: 'robot', a, b, ans: [A / c], fields: [{ unit: '分钟', max: 30 }],
            story: '邮局大厅长 <b>' + a + '</b> 米、宽 <b>' + b + '</b> 米<small>扫地机器人每分钟扫 <b>' + c + '</b> 平方米<br>几分钟扫完？</small>', say: '邮局大厅长' + a + '米，宽' + b + '米。扫地机器人每分钟扫' + c + '平方米，几分钟能扫完？',
            hint: '先算大厅的<b>面积</b>。', work: [a + ' × ' + b + ' = ' + A + '（平方米）', A + ' ÷ ' + c + ' = ' + A / c + '（分钟）'] };
        }
      }
      const s = int(r, 3, 9), P = 4 * s;
      return { mode: 'num', kind: 'pond', a: s, b: s, ans: [s * s], fields: [{ unit: '平方米', max: 99 }],
        story: '正方形的花坛<small>四周围一圈篱笆，长 <b>' + P + '</b> 米<br>花坛的面积是多少？</small>', say: '一个正方形花坛，四周一圈篱笆长' + P + '米。花坛的面积是多少平方米？',
        hint: '先用周长求出<b>边长</b>，再算面积。', work: [P + ' ÷ 4 = ' + s + '（米）', s + ' × ' + s + ' = ' + s * s + '（平方米）'] };
    }
    if (lv === 6) {
      const a = int(r, 5, 9), b = int(r, 3, 4), w = int(r, 2, 4);
      return { mode: 'num', kind: 'wall', a, b, w, ans: [a * b - w], fields: [{ unit: '平方米', max: 99 }],
        story: '邮局的墙长 <b>' + a + '</b> 米、高 <b>' + b + '</b> 米<small>墙上的窗户 <b>' + w + '</b> 平方米不刷<br>要刷多少平方米？</small>', say: '邮局的一面墙长' + a + '米，高' + b + '米。墙上的窗户有' + w + '平方米，不用刷。要刷多少平方米？',
        hint: '先算整面墙的面积，再<b>减去</b>窗户。', work: [a + ' × ' + b + ' = ' + a * b + '（平方米）', a * b + ' − ' + w + ' = ' + (a * b - w) + '（平方米）'] };
    }
    if (r() < 0.4) {
      const s = int(r, 5, 8), p = int(r, 2, s - 2), q = int(r, 2, s - 2);
      return { mode: 'num', kind: 'cutout', a: s, b: s, p, q, ans: [s * s - p * q], fields: [{ unit: '平方厘米', max: 99 }],
        story: '边长 <b>' + s + '</b> 厘米的正方形卡纸<small>剪掉一个长 <b>' + p + '</b> 厘米、宽 <b>' + q + '</b> 厘米的长方形<br>还剩多少平方厘米？</small>',
        say: '一张边长' + s + '厘米的正方形卡纸，剪掉一个长' + p + '厘米、宽' + q + '厘米的长方形做邮票，还剩多少平方厘米？',
        hint: '大正方形的面积，<b>减去</b>剪掉的长方形。', work: [s + ' × ' + s + ' = ' + s * s + '（平方厘米）', p + ' × ' + q + ' = ' + p * q + '（平方厘米）', s * s + ' − ' + p * q + ' = ' + (s * s - p * q) + '（平方厘米）'] };
    }
    let a, b; do { a = int(r, 2, 4); b = int(r, 2, 4); } while (a * b > 9);
    const t = 2, A = a * b, n = 25 * A;   // 不出 ÷25、四位数除法：先算 1 平方米铺 25 块，再乘
    return { mode: 'num', kind: 'tile', a, b, t, ans: [n], fields: [{ unit: '块', max: 999 }],
      story: '邮局门口长 <b>' + a + '</b> 米、宽 <b>' + b + '</b> 米<small>铺边长 <b>' + t + '</b> 分米的方地砖<br>要多少块？</small>', say: '邮局门口的空地长' + a + '米，宽' + b + '米，要铺边长' + t + '分米的正方形地砖。要多少块？',
      hint: '先想：<b>1 平方米</b>（100 平方分米）能铺几块？', work: [a + ' × ' + b + ' = ' + A + '（平方米）', '1 平方米 = 100 平方分米，100 ÷ 4 = 25（块）', '25 × ' + A + ' = ' + n + '（块）'] };
  }
  function judgeTiles(o, a) {
    const ej = extraJudge(o, a); if (ej) return ej;
    if (o.mode === 'unit') { a = a || []; if (a.every(v => v == null)) return { ok: false, why: 'empty' }; if (a.some(v => v == null)) return { ok: false, why: 'few' }; return o.ans.every((v, i) => a[i] === v) ? { ok: true } : { ok: false, why: 'unit' }; }
    if (o.mode === 'cmp' || o.mode === 'sign') return a == null ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: 'wrong' };
    a = a || [];
    if (!a[0]) return { ok: false, why: 'empty' };
    for (let i = 0; i < o.ans.length; i++) if ((a[i] || 0) !== o.ans[i]) return { ok: false, why: (a[i] || 0) < o.ans[i] ? 'less' : 'more', at: i };   // 每一格都要对
    return { ok: true };
  }
  const tilesAnswer = o => Array.isArray(o.ans) ? o.ans.slice() : o.ans;
  function tilesTips(o) {
    const et = extraTips(o); if (et) return et;
    if (o.mode === 'unit') return ['边长 1 厘米的正方形是 <b>1 平方厘米</b>，像指甲盖；1 平方分米像手掌；1 平方米能站下好几个小朋友。', '小东西用平方厘米，书本、桌面用平方分米，地面、黑板用平方米。'];
    if (o.mode === 'cmp') return ['用同样大的格子量，<b>数一数</b>各占了几格。', '一块 ' + o.a + ' 格，一块 ' + o.b + ' 格？再数一遍。'];
    if (o.mode === 'num' && o.kind && o.kind.indexOf('2') > 0) return ['相邻两个面积单位之间的进率是 <b>100</b>：1 平方米 = 100 平方分米，1 平方分米 = 100 平方厘米。', o.ans[0] > o.q ? '大单位换小单位，<b>乘 100</b>。' : '小单位换大单位，看里面有<b>几个 100</b>。'];
    if (o.mode === 'sign') return ['先换成<b>同一个单位</b>再比。1 平方米 = 100 平方分米，1 平方分米 = 100 平方厘米。', '把大单位的那个数乘 100，再比一比。'];
    return ['', ''];
  }
  function tilesLearn(o) {
    const el = extraLearn(o); if (el) return el;
    if (o.mode === 'unit') return o.list.map(t => t.n + ' ' + t.v + ' ' + U[t.u]).join('，') + '<br>面积单位：平方厘米、平方分米、平方米。';
    if (o.mode === 'cmp') return 'A 占 ' + o.a + ' 格，B 占 ' + o.b + ' 格。' + (o.a === o.b ? '面积一样大，形状可以不一样。' : '格子多的面积大。') + '<br>比面积，要用<b>一样大的格子</b>量。';
    if (o.mode === 'sign') return '先换成同一个单位：相邻面积单位的进率是 100。<br>' + o.L.q + ' ' + U[o.L.u] + ' ' + o.ans + ' ' + o.R.q + ' ' + U[o.R.u];
    if (o.mode === 'num' && o.kind && o.kind.indexOf('2') > 0) return o.q + ' ' + U[o.from] + ' = ' + o.ans[0] + ' ' + U[o.to] + '<br>相邻两个面积单位的进率是 100（长度单位是 10）。';
    return '';
  }


  /* ───────── 拼花坛：多边形、长方形和正方形的特点、周长 ───────── */
  /* 多边形：100 × 100 的格子里画；n 是边数，0 表示不是多边形（有弯的边，或者没有围起来） */
  const POLY = {
    tri: { n: 3, d: 'M50 10 L90 86 L10 86Z' }, rtri: { n: 3, d: 'M16 14 L16 86 L86 86Z' }, ftri: { n: 3, d: 'M10 30 L92 18 L40 88Z' },
    sq: { n: 4, d: 'M18 18 H82 V82 H18Z' }, rect: { n: 4, d: 'M8 28 H92 V74 H8Z' }, para: { n: 4, d: 'M28 22 H92 L72 80 H8Z' }, trap: { n: 4, d: 'M32 22 H68 L92 80 H8Z' }, kite: { n: 4, d: 'M50 8 L84 42 L50 92 L16 42Z' },
    pent: { n: 5, d: 'M50 8 L92 40 L76 90 H24 L8 40Z' }, house: { n: 5, d: 'M50 8 L90 42 V90 H10 V42Z' },
    hex: { n: 6, d: 'M28 12 H72 L94 50 L72 88 H28 L6 50Z' }, lhex: { n: 6, d: 'M10 10 H58 V46 H90 V90 H10Z' }, step: { n: 6, d: 'M10 10 H46 V40 H90 V90 H10Z' },
    circ: { n: 0, d: 'M50 10 A40 40 0 1 1 49.9 10Z' }, half: { n: 0, d: 'M10 70 A40 40 0 0 1 90 70Z' }, open: { n: 0, d: 'M14 86 L30 14 L70 14 L86 86', open: true }
  };
  const PN = ['不是多边形', '', '', '三角形', '四边形', '五边形', '六边形'];
  function shapes(lv, r) {
    if (lv === 1) {
      for (;;) {
        const ids = shuffle(r, Object.keys(POLY)).slice(0, 5), ns = ids.map(i => POLY[i].n);
        if (new Set(ns).size < 3 || ns.filter(n => n === 0).length > 1) continue;
        return { mode: 'sides', list: ids, ans: ns, want: '给花坛砖<b>分一分</b><small>数一数有几条边</small>', say: '新烧好的花坛砖，形状各不一样。数一数每块有几条边，放进对的筐里。' };
      }
    }
    if (lv === 2) {
      for (;;) {
        const T = ['rect', 'square', 'para', 'trap', 'rect', 'square', 'para', 'kite'], list = shuffle(r, T).slice(0, 4).map(t => {
          const a = int(r, 4, 9), b = int(r, 2, a - 1);
          return t === 'square' ? { t, a, b: a } : t === 'trap' ? { t, a, b, c: a - int(r, 1, 2) } : t === 'kite' ? { t, a, b } : { t, a, b };
        });
        const ans = list.map((x, i) => x.t === 'rect' || x.t === 'square' ? i : -1).filter(i => i >= 0);
        if (ans.length < 1 || ans.length > 3) continue;
        return { mode: 'frames', list, ans, want: '哪些是<b>长方形</b>或<b>正方形</b>？<small>都点出来</small>', say: '绵绵要用长方形和正方形的木框围花坛。看看边的长度和角，哪些能用？都点出来。' };
      }
    }
    if (lv === 3) {
      const W = int(r, 7, 12), H = int(r, 5, 8), w = int(r, 2, W - 3), h = int(r, 2, H - 2), P = 2 * (W + H);
      return { mode: 'num', kind: 'lshape', W, H, w, h, ans: [P], fields: [{ unit: '米', max: 99 }], want: '这个花坛<b>一圈</b>有多长？<small>沿着边走一圈</small>', say: '这个花坛缺了一个角。沿着它的边走一圈，一共几米？' };
    }
    if (lv === 4) {
      const N = pick(r, [12, 16, 18, 24, 36]), opts = [];
      for (let a = 1; a * a <= N; a++) if (N % a === 0) opts.push([a, N / a]);
      const per = opts.map(([a, b]) => 2 * (a + b)), best = per.indexOf(Math.min.apply(null, per));
      return { mode: 'short', N, opts, ans: best, want: '<b>' + N + '</b> 块方砖拼成长方形或正方形<small>哪种拼法<b>围边最短</b>？</small>', say: N + '块一样的正方形花砖，拼成一个长方形或正方形，外面要围一圈花边。哪种拼法花边最短？' };
    }
    if (lv === 5) {
      for (;;) {
        const a = int(r, 6, 15), b = int(r, 3, a - 1), side = r() < 0.6 ? 'long' : 'short', F = side === 'long' ? a + 2 * b : 2 * a + b;
        return { mode: 'num', kind: 'wall', a, b, side, ans: [F], fields: [{ unit: '米', max: 60 }],
          story: '花坛长 <b>' + a + '</b> 米、宽 <b>' + b + '</b> 米<small>' + (side === 'long' ? '一条<b>长</b>边靠墙' : '一条<b>宽</b>边靠墙') + '<br>篱笆要几米？</small>', say: '绵绵的花坛长' + a + '米，宽' + b + '米，' + (side === 'long' ? '一条长边靠着墙' : '一条宽边靠着墙') + '，靠墙的地方不用围。篱笆要几米？',
          hint: '靠墙的那条边<b>不用围</b>，只围另外三条边。', work: side === 'long' ? [b + ' × 2 = ' + 2 * b + '（米，两条宽）', a + ' + ' + 2 * b + ' = ' + F + '（米）'] : [a + ' × 2 = ' + 2 * a + '（米，两条长）', 2 * a + ' + ' + b + ' = ' + F + '（米）'] };
      }
    }
    const a = int(r, 6, 11), b = int(r, 4, Math.min(a - 1, Math.floor(99 / a))), c = int(r, 2, b - 2), P = 2 * (a + b), A = a * b - c * c;
    return { mode: 'num', kind: 'cut', a, b, c, ans: [P, A], fields: [{ label: '周长', unit: '厘米', max: 99 }, { label: '面积', unit: '平方厘米', max: 99 }],
      story: '长 <b>' + a + '</b> 厘米、宽 <b>' + b + '</b> 厘米的卡纸<small>从一个角剪掉边长 <b>' + c + '</b> 厘米的正方形<br>剩下的周长和面积是多少？</small>', say: '一张长' + a + '厘米、宽' + b + '厘米的卡纸，从一个角上剪掉一个边长' + c + '厘米的正方形。剩下部分的周长和面积各是多少？',
      hint: '剪掉一个角，缺口的两条边正好<b>补上</b>剪掉的两条边，周长不变。面积要减掉剪下的那块。', work: ['(' + a + ' + ' + b + ') × 2 = ' + P + '（厘米，周长不变）', a + ' × ' + b + ' = ' + a * b + '（平方厘米）', a * b + ' − ' + c + ' × ' + c + ' = ' + A + '（平方厘米）'] };
  }
  function judgeShapes(o, a) {
    const ej = extraJudge(o, a); if (ej) return ej;
    if (o.mode === 'sides') { a = a || []; if (a.every(v => v == null)) return { ok: false, why: 'empty' }; if (a.some(v => v == null)) return { ok: false, why: 'few' }; return o.ans.every((v, i) => a[i] === v) ? { ok: true } : { ok: false, why: 'sides' }; }
    if (o.mode === 'frames') { a = (a || []).slice().sort(); if (!a.length) return { ok: false, why: 'empty' }; if (a.some(i => o.ans.indexOf(i) < 0)) return { ok: false, why: 'wrong' }; return a.length === o.ans.length ? { ok: true } : { ok: false, why: 'few' }; }
    if (o.mode === 'short') return a == null ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: 'long' };
    a = a || [];
    if (a.every(v => !v)) return { ok: false, why: 'empty' };
    for (let i = 0; i < o.ans.length; i++) if ((a[i] || 0) !== o.ans[i]) return { ok: false, why: (a[i] || 0) < o.ans[i] ? 'less' : 'more', at: i };
    return { ok: true };
  }
  const shapesAnswer = o => Array.isArray(o.ans) ? o.ans.slice() : o.ans;
  const FRN = { rect: '长方形', square: '正方形', para: '四边形', trap: '四边形', kite: '四边形' };   // 梯形、筝形还没学，统一叫四边形
  function shapesTips(o) {
    const et = extraTips(o); if (et) return et;
    if (o.mode === 'sides') return ['由几条<b>线段</b>围成，就是几边形。有弯的边、或者没围起来的，<b>不是多边形</b>。', '沿着边一条一条数，数完回到起点。'];
    if (o.mode === 'frames') return ['长方形：<b>对边相等</b>，<b>4 个角都是直角</b>。正方形：4 条边都相等，4 个角都是直角。', '看角上有没有直角的小方块，再看对边一样不一样长。'];
    if (o.mode === 'short') return ['把每种拼法的长和宽加起来，再乘 2，比一比。', '拼得越<b>接近正方形</b>，周长越短。'];
    if (o.kind === 'lshape') return ['缺的那个角，横着的两段加起来和上面一样长，竖着的两段加起来和左边一样长。', '所以一圈和一个长 ' + o.W + ' 米、宽 ' + o.H + ' 米的长方形一样：(' + o.W + ' + ' + o.H + ') × 2。'];
    return ['', ''];
  }
  function shapesLearn(o) {
    const el = extraLearn(o); if (el) return el;
    if (o.mode === 'sides') return '由线段围成的封闭图形叫<b>多边形</b>。<br>三角形 3 条边，四边形 4 条边，五边形 5 条，六边形 6 条。';
    if (o.mode === 'frames') return o.list.map(x => FRN[x.t]).join('、') + '<br>长方形对边相等，正方形 4 条边都相等，它们的 4 个角<b>都是直角</b>。';
    if (o.mode === 'short') return o.opts.map(([a, b]) => a + ' × ' + b + '：(' + a + ' + ' + b + ') × 2 = ' + 2 * (a + b)).join('<br>') + '<br>面积一样，拼得越接近正方形，周长越短。';
    if (o.kind === 'lshape') return '(' + o.W + ' + ' + o.H + ') × 2 = ' + 2 * (o.W + o.H) + '（米）<br>把缺口的边<b>平移</b>出去，就和长方形的周长一样。';
    return '';
  }

  /* ───────── 搭竹竿舞台：小数和分数、小数加减、够不够、重叠 ───────── */
  const d1 = t => t % 10 ? Math.floor(t / 10) + '.' + t % 10 : String(t / 10);   /* 37 → 3.7，10 → 1（课本不写 1.0） */                          /* 37 → 3.7（单位：0.1） */
  const d2 = c => Math.floor(c / 100) + '.' + (c % 100 < 10 ? '0' : '') + c % 100;   /* 235 → 2.35（单位：0.01） */
  const dig1 = t => [Math.floor(t / 10), t % 10], dig2 = c => [Math.floor(c / 100), Math.floor(c / 10) % 10, c % 10];
  function bamboo(lv, r) {
    lv = [0, 1, 2, 4, 5, 3, 6][Math.max(1, Math.min(6, lv))];   // 两位小数加减是课本选做题，挪到第 5 级（一位小数应用题之后）；下面按原来的编号写
    if (lv === 1) {
      const x = int(r, 1, 9);
      if (r() < 0.5) return { mode: 'num', kind: 'd2f', x, dec: 0, ans: [x], fields: [{ label: '十分之', unit: '米', max: 9 }], want: '<b>0.' + x + '</b> 米<small>是几分之几米？</small>', say: '竹竿上涂了 0.' + x + ' 米的彩漆。0.' + x + ' 米是十分之几米？' };
      return { mode: 'num', kind: 'f2d', x, dec: 1, ans: [0, x], fields: [{ unit: '米', max: 9 }, { max: 9 }], want: '<b>' + x + '/10</b> 米<small>写成小数是几米？</small>', say: '竹竿上涂了十分之' + x + '米的彩漆，写成小数是几米？' };
    }
    if (lv === 2) {
      for (;;) {
        if (r() < 0.55) { const a = int(r, 6, 45), b = int(r, 6, 45), s = a + b; if (s > 99 || (a % 10) + (b % 10) < 10 && r() < 0.5) continue;
          return { mode: 'num', kind: 'add1', a, b, dec: 1, ans: dig1(s), fields: [{ unit: '米', max: 9 }, { max: 9 }], want: '<b>' + d1(a) + '</b> 米 + <b>' + d1(b) + '</b> 米<small>接起来一共几米？</small>', say: '把' + d1(a) + '米和' + d1(b) + '米的两根竹竿接起来，不重叠，一共几米？' }; }
        const a = int(r, 25, 98), b = int(r, 5, a - 8);
        return { mode: 'num', kind: 'sub1', a, b, dec: 1, ans: dig1(a - b), fields: [{ unit: '米', max: 9 }, { max: 9 }], want: '<b>' + d1(a) + '</b> 米锯掉 <b>' + d1(b) + '</b> 米<small>还剩几米？</small>', say: '一根' + d1(a) + '米的竹竿，锯掉' + d1(b) + '米，还剩几米？' };
      }
    }
    if (lv === 3) {
      if (r() < 0.5) { const a = int(r, 105, 480), b = int(r, 105, 480), s = a + b; if (s <= 999)
        return { mode: 'num', kind: 'add2', a, b, dec: 2, ans: dig2(s), fields: [{ unit: '元', max: 9 }, { max: 9 }, { max: 9 }], want: '彩纸 <b>' + d2(a) + '</b> 元，胶带 <b>' + d2(b) + '</b> 元<small>一共多少元？</small>', say: '买彩纸' + d2(a) + '元，买胶带' + d2(b) + '元。一共多少元？' }; }
      const F = pick(r, [500, 1000]), c = int(r, 105, F - 40);
      return { mode: 'num', kind: 'sub2', F, c, dec: 2, ans: dig2(F - c), fields: [{ unit: '元', max: 9 }, { max: 9 }, { max: 9 }], want: '彩灯 <b>' + d2(c) + '</b> 元，付 <b>' + F / 100 + '</b> 元<small>找回多少元？</small>', say: '一串彩灯' + d2(c) + '元，付' + F / 100 + '元，应该找回多少元？' };
    }
    if (lv === 4) {
      for (;;) {
        const a = int(r, 18, 68), b = int(r, 18, 68), s = a + b, C = pick(r, [50, 80, 100, 120]), gap = C - s;
        if (Math.abs(gap) < 3 || Math.abs(gap) > 30) continue;
        if (r() < 0.35) {   /* 小数千米：小电车的电够不够 */
          return { mode: 'fit', kind: 'km', a, b, C, s, ans: s <= C ? 'yes' : 'no',
            story: '小电车充满电能跑 <b>' + C / 10 + '</b> 千米<small>先去花店 <b>' + d1(a) + '</b> 千米，再去舞台 <b>' + d1(b) + '</b> 千米<br>电够吗？</small>', say: '小电车充满电能跑' + C / 10 + '千米。先去花店' + d1(a) + '千米，再去舞台' + d1(b) + '千米。电够吗？',
            hint: '先算两段路<b>一共</b>多少千米，再和能跑的比。', work: [d1(a) + ' + ' + d1(b) + ' = ' + d1(s) + '（千米）', d1(s) + (s <= C ? ' < ' : ' > ') + C / 10 + '，' + (s <= C ? '够' : '不够')] };
        }
        return { mode: 'fit', a, b, C, s, ans: s <= C ? 'yes' : 'no',
          story: '带了 <b>' + C / 10 + '</b> 元<small>买 <b>' + d1(a) + '</b> 元的花和 <b>' + d1(b) + '</b> 元的丝带<br>钱够吗？</small>', say: '铃铃带了' + C / 10 + '元，想买' + d1(a) + '元的花和' + d1(b) + '元的丝带。钱够吗？',
          hint: '先算两样<b>一共</b>多少元，再和带的钱比。', work: [d1(a) + ' + ' + d1(b) + ' = ' + d1(s) + '（元）', d1(s) + (s <= C ? ' < ' : ' > ') + C / 10 + '，' + (s <= C ? '够' : '不够')] };
      }
    }
    if (lv === 5) {
      for (;;) {
        const a = int(r, 15, 48), b = int(r, 15, 48), c = int(r, 2, 9), L = a + b - c;
        if (L > 99) continue;
        return { mode: 'num', kind: 'overlap', a, b, c, dec: 1, ans: dig1(L), fields: [{ unit: '米', max: 9 }, { max: 9 }],
          story: '<b>' + d1(a) + '</b> 米和 <b>' + d1(b) + '</b> 米的竹竿<small>接起来，中间<b>重叠</b> <b>' + d1(c) + '</b> 米<br>接好后长几米？</small>', say: '把' + d1(a) + '米和' + d1(b) + '米的两根竹竿接起来，中间重叠了' + d1(c) + '米。接好后的竹竿长几米？',
          hint: '重叠的那一段<b>算了两次</b>，要减掉一次。', work: [d1(a) + ' + ' + d1(b) + ' = ' + d1(a + b) + '（米）', d1(a + b) + ' − ' + d1(c) + ' = ' + d1(L) + '（米）'] };
      }
    }
    for (;;) {
      const a = int(r, 6, 15), b = int(r, 5, 14), c = int(r, 2, Math.min(a, b) - 2), T = a + b - c;
      return { mode: 'num', kind: 'venn', a, b, c, dec: 0, ans: [T], fields: [{ unit: '人', max: 40 }],
        story: '唱歌 <b>' + a + '</b> 人，跳舞 <b>' + b + '</b> 人<small>两样都报的有 <b>' + c + '</b> 人<br>一共有几人报名？</small>', say: '星光会报名：唱歌的有' + a + '人，跳舞的有' + b + '人，两样都报的有' + c + '人。一共有几人报名？',
        hint: '两样都报的人，在唱歌里数了一次，在跳舞里又数了一次。', work: [a + ' + ' + b + ' = ' + (a + b) + '（人）', (a + b) + ' − ' + c + ' = ' + T + '（人）'] };
    }
  }
  const val = (o, a) => o.dec === 2 ? (a[0] || 0) * 100 + (a[1] || 0) * 10 + (a[2] || 0) : o.dec === 1 ? (a[0] || 0) * 10 + (a[1] || 0) : (a[0] || 0);
  function judgeBamboo(o, a) {
    if (o.mode === 'fit') return a == null ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: 'fit' };
    a = a || [];
    const v = val(o, a), w = val(o, o.ans);
    if (!v) return { ok: false, why: 'empty' };
    return v === w ? { ok: true } : { ok: false, why: v < w ? 'less' : 'more' };
  }
  const bambooAnswer = o => Array.isArray(o.ans) ? o.ans.slice() : o.ans;
  function bambooTips(o) {
    const et = extraTips(o); if (et) return et;
    if (o.kind === 'd2f') return ['把 1 米平均分成 <b>10</b> 份，1 份是 1/10 米，也就是 <b>0.1</b> 米。', '0.' + o.x + ' 米就是 ' + o.x + ' 个 0.1 米，是十分之 ' + o.x + ' 米。'];
    if (o.kind === 'f2d') return ['十分之几米，可以写成<b>零点几</b>米。', o.x + '/10 米 = 0.' + o.x + ' 米。'];
    if (o.kind === 'add1' || o.kind === 'sub1') return ['<b>小数点对齐</b>，也就是相同数位对齐，再算。', '先算点后面的几分米，满 10 个 0.1 就向个位进 1（不够减就从个位借 1）。'];
    if (o.kind === 'add2' || o.kind === 'sub2') return ['元对元、角对角、分对分，<b>小数点对齐</b>再算。', '也可以都换成分来算：1 元 = 100 分。'];
    return ['', ''];
  }
  function bambooLearn(o) {
    const el = extraLearn(o); if (el) return el;
    if (o.kind === 'd2f' || o.kind === 'f2d') return '0.' + o.x + ' 米 = ' + o.x + '/10 米<br>十分之几可以写成一位小数。';
    if (o.kind === 'add1') return d1(o.a) + ' + ' + d1(o.b) + ' = ' + d1(o.a + o.b) + '（米）<br>小数加法，小数点要对齐。';
    if (o.kind === 'sub1') return d1(o.a) + ' − ' + d1(o.b) + ' = ' + d1(o.a - o.b) + '（米）<br>小数减法，小数点要对齐。';
    if (o.kind === 'add2') return d2(o.a) + ' + ' + d2(o.b) + ' = ' + d2(o.a + o.b) + '（元）<br>两位小数也是小数点对齐再算。';
    if (o.kind === 'sub2') return o.F / 100 + ' − ' + d2(o.c) + ' = ' + d2(o.F - o.c) + '（元）<br>' + o.F / 100 + ' 元可以看成 ' + d2(o.F) + ' 元，再对齐了减。';
    return '';
  }

  const GEN = { parcel, tiles, shapes, bamboo }, JUDGE = { parcel: judgeParcel, tiles: judgeTiles, shapes: judgeShapes, bamboo: judgeBamboo }, ANSWER = { parcel: parcelAnswer, tiles: tilesAnswer, shapes: shapesAnswer, bamboo: bambooAnswer }, TIPS = { parcel: parcelTips, tiles: tilesTips, shapes: shapesTips, bamboo: bambooTips }, LEARN = { parcel: parcelLearn, tiles: tilesLearn, shapes: shapesLearn, bamboo: bambooLearn };
  function gen(act, lv, r) { lv = Math.max(1, Math.min(MAX[act], lv)); const o = extra(act, lv, r) || GEN[act](lv, r); o.lv = lv; return o; }
  return {
    MAX, STEPS, steps, gen, U, THINGS, perim, POLY, PN, FRN, FLAG_C, WEI, d1, d2, TETRO, tetroPerim,
    judge: (act, o, a) => JUDGE[act](o, a), answer: (act, o) => ANSWER[act](o), tips: (act, o) => TIPS[act](o), learn: (act, o) => LEARN[act](o)
  };
});
