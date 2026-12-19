/* 彩虹谷 · 补上册：五个新玩法的出题、判定、提示（只管算，不碰页面；test/run5.js 全部检查）
 *   berries 分草莓装果盒：把一些物体平均分、求一个数的几分之几（分母到 9）
 *   boat    曹冲称南瓜：等量代换、总量等于各分量之和、千克
 *   pairs   做数字胸针 / 合影 / 比赛：搭配（不重复的两位数、每两个配一次）
 *   nets    折礼盒：从前面、上面、侧面看；正方体展开图
 *   lines   挂彩灯：线段、射线、直线；两点间线段最短；直角、锐角、钝角
 */
(function (root, f) {
  if (typeof module === 'object' && module.exports) module.exports = f();
  else root.Up = f();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fr = (n, d) => '<span class="frac"><b>' + n + '</b><b>' + d + '</b></span>';
  const frs = (n, d) => d + '分之' + n;

  const MAX = { berries: 4, boat: 4, pairs: 4, nets: 4, lines: 5 };
  const STEPS = { berries: [1, 1, 1, 2], boat: [1, 1, 2, 3], pairs: [1, 1, 1, 1], nets: [1, 1, 1, 1], lines: [1, 1, 1, 1, 1] };
  const steps = (a, lv) => STEPS[a][Math.max(1, Math.min(MAX[a], lv)) - 1];

  /* ───────── 分草莓 ───────── */
  function berries(lv, r) {
    if (lv === 4) {
      const d = pick(r, [3, 4, 5, 6]), per = int(r, 2, 4), a = int(r, 1, d - 2), T = d * per;
      return { T, d, n: d - a, a, rest: true };
    }
    const d = lv === 1 ? pick(r, [2, 3, 4]) : lv === 2 ? pick(r, [3, 4, 5, 6]) : pick(r, [7, 8, 9]);
    const per = lv === 3 ? int(r, 2, 3) : int(r, 2, 4), n = lv === 1 ? 1 : int(r, 2, d - 1);
    return { T: d * per, d, n };
  }
  /* plates：分成几盘；sel：选了几盘装进果盒 */
  function judgeBerries(o, plates, sel) {
    if (!plates) return { ok: false, why: 'empty' };
    if (o.T % plates) return { ok: false, why: 'uneven' };
    if (plates !== o.d) return { ok: false, why: 'parts' };
    if (!sel) return { ok: false, why: 'none' };
    if (sel !== o.n) return { ok: false, why: sel > o.n ? 'more' : 'less' };
    return { ok: true, got: o.T / o.d * o.n };
  }
  const berriesWant = o => o.rest
    ? '篮子里有 <b>' + o.T + '</b> 颗草莓<small>先送桃桃 ' + fr(o.a, o.d) + '<br>剩下的全装进果盒</small>'
    : '把 <b>' + o.T + '</b> 颗草莓的 ' + fr(o.n, o.d) + '<small>装进果盒</small>';
  const berriesSay = o => o.rest ? '篮子里有' + o.T + '颗草莓，先送给桃桃' + frs(o.a, o.d) + '，剩下的全装进果盒。' : '把' + o.T + '颗草莓的' + frs(o.n, o.d) + '装进果盒。';

  /* ───────── 曹冲称南瓜 ───────── */
  const STONE = [100, 50, 20];
  /* 选单位：三样东西，各配上合适的单位 */
  const UNIT_ROWS = {
    m: { opts: ['克', '千克', '吨'], rows: [['一颗草莓', 10, '克'], ['一个鸡蛋', 50, '克'], ['一本故事书', 300, '克'], ['一袋面粉', 5, '千克'], ['一只小狗', 8, '千克'], ['一个大西瓜', 6, '千克'], ['一辆卡车', 6, '吨'], ['一头大象', 5, '吨'], ['一车沙子', 3, '吨']] },
    l: { opts: ['毫米', '厘米', '分米', '米', '千米'], rows: [['一枚硬币厚', 2, '毫米'], ['一颗珠子', 8, '毫米'], ['一支铅笔长', 18, '厘米'], ['手掌宽', 6, '厘米'], ['课桌高', 7, '分米'], ['一块砖长', 2, '分米'], ['门高', 2, '米'], ['操场一圈', 400, '米'], ['小镇到城里', 12, '千米'], ['小火车 1 小时跑', 90, '千米']] }
  };
  function unitOrder(r) {
    const set = r() < 0.5 ? 'm' : 'l', U = UNIT_ROWS[set], units = shuffle(r, U.opts).slice(0, 3);
    const rows = shuffle(r, units.map(u => pick(r, U.rows.filter(x => x[2] === u))));
    return { kind: 'unit', set, opts: U.opts, rows, ans: rows.map(x => x[2]) };
  }
  function judgeUnit(o, a) {
    a = a || [];
    for (let i = 0; i < o.rows.length; i++) if (!a[i]) return { ok: false, why: 'empty', at: i };
    for (let i = 0; i < o.rows.length; i++) if (a[i] !== o.ans[i]) return { ok: false, why: 'unit', at: i };
    return { ok: true };
  }
  function boat(lv, r) {
    if (lv === 2 && r() < 0.3) return unitOrder(r);
    if (lv === 1) { const k = int(r, 3, 8); return { mode: 'boat', W: 100 * k, stones: [100], thing: 'elephant' }; }
    if (lv === 2) {
      for (;;) {
        const a = int(r, 1, 3), b = int(r, 0, 1), c = int(r, 1, 3), W = 100 * a + 50 * b + 20 * c;
        if (W % 100) return { mode: 'boat', W, stones: STONE, thing: 'elephant' };
      }
    }
    if (lv === 3) {
      const n = int(r, 2, 3), parts = [];
      for (let i = 0; i < n; i++) parts.push(int(r, 105, 290));
      return { mode: 'batch', parts, W: parts.reduce((a, b) => a + b, 0), thing: 'elephant' };
    }
    /* 等量代换：1 个南瓜 = a 个西瓜，1 个西瓜 = b 袋米，1 袋米 c 千克 */
    for (;;) {
      const a = int(r, 2, 4), b = int(r, 2, 4), c = pick(r, [1, 2, 3]), W = a * b * c;   // 西瓜不超过 12 千克
      if (W <= 160) return { mode: 'swap', a, b, c, W, thing: 'pumpkin' };
    }
  }
  /* load：船上石头一共几千克（batch：装上去的几批加起来）；v：孩子说南瓜多重 */
  function judgeBoat(o, load, v) {
    if (o.kind === 'unit') return judgeUnit(o, load);
    if (o.mode !== 'swap') {
      if (!load) return { ok: false, why: 'empty' };
      if (load < o.W) return { ok: false, why: 'low' };
      if (load > o.W) return { ok: false, why: 'high' };
    }
    if (v == null || v === '') return { ok: false, why: 'ask' };
    if (+v !== o.W) return { ok: false, why: +v < o.W ? 'vless' : 'vmore' };
    return { ok: true };
  }
  function canMake(W, stones) {          // 这些石头能不能凑出 W（石头不限个数）
    const ok = [true];
    for (let w = 1; w <= W; w++) ok[w] = stones.some(s => s <= w && ok[w - s]);
    return !!ok[W];
  }

  /* ───────── 搭配 ───────── */
  const FRIENDS = ['bear', 'fox', 'pig', 'sheep', 'otter'];
  function pairs(lv, r) {
    if (lv === 1) return { kind: 'photo', who: shuffle(r, FRIENDS).slice(0, 3), total: 3 };
    if (lv === 2) {
      const ds = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort((a, b) => a - b);
      return { kind: 'digits', ds, total: 6 };
    }
    if (lv === 3) return { kind: 'match', who: shuffle(r, FRIENDS).slice(0, 4), total: 6 };
    const ds = [0].concat(shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2)).sort((a, b) => a - b);
    return { kind: 'digits', ds, total: 4 };
  }
  /* 两张牌 i、j（下标）合成一件：数字讲顺序，合影和比赛不讲 */
  function pairKey(o, i, j) {
    if (i === j) return { bad: 'same' };
    if (o.kind === 'digits') { if (o.ds[i] === 0) return { bad: 'zero' }; return { key: '' + o.ds[i] + o.ds[j] }; }
    return { key: [i, j].sort().join('-') };
  }
  function allPairs(o) {
    const out = [], n = (o.ds || o.who).length;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = pairKey(o, i, j); if (k.key && out.indexOf(k.key) < 0) out.push(k.key); }
    return out;
  }
  function judgePairs(o, keys) {
    if (!keys.length) return { ok: false, why: 'empty' };
    const all = allPairs(o), miss = all.filter(k => keys.indexOf(k) < 0).length;
    if (miss) return { ok: false, why: 'miss', miss };
    return { ok: true };
  }

  /* ───────── 折礼盒 ───────── */
  /* 正方体滚动：在展开图上从第一格出发，每走一格就把盒子往那边滚一下，看这一格贴的是盒子的哪一面 */
  const ROLL = {
    E: f => ({ U: f.W, D: f.E, E: f.U, W: f.D, N: f.N, S: f.S }),
    W: f => ({ U: f.E, D: f.W, W: f.U, E: f.D, N: f.N, S: f.S }),
    N: f => ({ U: f.S, D: f.N, N: f.U, S: f.D, E: f.E, W: f.W }),
    S: f => ({ U: f.N, D: f.S, S: f.U, N: f.D, E: f.E, W: f.W })
  };
  const DIRS = [['E', 1, 0], ['W', -1, 0], ['N', 0, -1], ['S', 0, 1]];
  /* cells：[[x,y],…]（6 个格子连成一片）→ 每格贴盒子哪一面；能折成正方体就是 6 面各不相同 */
  function foldNet(cells) {
    const key = c => c[0] + ',' + c[1], has = {};
    cells.forEach(c => { has[key(c)] = true; });
    const face = {}, parent = {}, q = [cells[0]];
    const start = { U: 'U', D: 'D', N: 'N', S: 'S', E: 'E', W: 'W' };
    const st = {}; st[key(cells[0])] = start; face[key(cells[0])] = 'D';
    while (q.length) {
      const c = q.shift(), f = st[key(c)];
      DIRS.forEach(([d, dx, dy]) => {
        const n = [c[0] + dx, c[1] + dy], k = key(n);
        if (!has[k] || st[k]) return;
        st[k] = ROLL[d](f); face[k] = st[k].D; parent[k] = { from: key(c), dir: d }; q.push(n);
      });
    }
    const got = Object.keys(face).map(k => face[k]);
    const connected = got.length === cells.length;
    const ok = connected && cells.length === 6 && new Set(got).size === 6;
    return { ok, connected, face, parent };
  }
  const VALID = [];        // 11 种正方体展开图（用滚动自己找出来，不手抄）
  (function findNets() {
    const seen = {}, norm = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(c => [c[0] - mx, c[1] - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
    const sig = cs => norm(cs).map(c => c.join(',')).join(';');
    const variants = cs => { const out = []; let cur = cs; for (let k = 0; k < 4; k++) { cur = cur.map(c => [-c[1], c[0]]); out.push(sig(cur), sig(cur.map(c => [-c[0], c[1]]))); } return out; };
    function grow(cs) {
      if (cs.length === 6) { const s = sig(cs); if (seen[s]) return; variants(cs).forEach(v => { seen[v] = true; }); if (foldNet(norm(cs)).ok) VALID.push(norm(cs)); return; }
      const have = {}; cs.forEach(c => { have[c.join(',')] = 1; });
      cs.forEach(c => DIRS.forEach(([, dx, dy]) => { const n = [c[0] + dx, c[1] + dy]; if (!have[n.join(',')]) { const nx = cs.concat([n]), s = sig(nx); if (!seen['p' + s]) { seen['p' + s] = 1; grow(nx); } } }));
    }
    grow([[0, 0]]);
  })();
  const BAD = [            // 折不成的（都是 6 格连在一起的样子，孩子常见的错）
    [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [2, 1]], [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [3, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]],
    [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [3, 0]],
    [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 0]], [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1]]
  ];
  /* 一堆小正方体：cubes = [[x, z, 高]]（x 往右，z 往后）。三面看到的样子都画成方格：front/side 一行一层（从下往上），top 一行一排（从后往前） */
  function views(cubes) {
    const W = Math.max(...cubes.map(c => c[0])) + 1, Dp = Math.max(...cubes.map(c => c[1])) + 1, H = Math.max(...cubes.map(c => c[2]));
    const col = (f) => { const rows = []; for (let lv = 0; lv < H; lv++) rows.push(f(lv)); return rows; };
    const front = col(lv => { let s = ''; for (let x = 0; x < W; x++) s += cubes.some(c => c[0] === x && c[2] > lv) ? '1' : '0'; return s; });
    const side = col(lv => { let s = ''; for (let z = Dp - 1; z >= 0; z--) s += cubes.some(c => c[1] === z && c[2] > lv) ? '1' : '0'; return s; });     // 站在左边看：后面的在左
    const top = []; for (let z = Dp - 1; z >= 0; z--) { let s = ''; for (let x = 0; x < W; x++) s += cubes.some(c => c[0] === x && c[1] === z) ? '1' : '0'; top.push(s); }
    return { front, side, top };
  }
  const vkey = v => JSON.stringify(v);
  function nets(lv, r) {
    if (lv === 1 || lv === 4) {
      for (;;) {
        const n = lv === 1 ? int(r, 3, 4) : int(r, 4, 6), hgt = {};
        let tot = 0;
        while (tot < n) {
          const x = int(r, 0, 2), z = int(r, 0, 1), k = x + ',' + z, cur = hgt[k] || 0, keys = Object.keys(hgt);
          if (cur >= 2) continue;
          if (!cur && keys.length && !keys.some(q => { const [a, b] = q.split(',').map(Number); return Math.abs(a - x) + Math.abs(b - z) === 1; })) continue;
          hgt[k] = cur + 1; tot++;
        }
        const ks = Object.keys(hgt).map(q => q.split(',').map(Number)), mx = Math.min(...ks.map(c => c[0])), mz = Math.min(...ks.map(c => c[1]));
        const cubes = ks.map(c => [c[0] - mx, c[1] - mz, hgt[c[0] + ',' + c[1]]]);
        const v = views(cubes);
        if (vkey(v.front) === vkey(v.side) || vkey(v.front) === vkey(v.top) || vkey(v.side) === vkey(v.top)) continue;
        if (lv === 1 && Math.max(...cubes.map(c => c[1])) === 0) continue;
        const ask = pick(r, lv === 1 ? ['front', 'top'] : ['front', 'top', 'side']);
        return { kind: 'view', cubes, ask, v };
      }
    }
    if (lv === 2) {      // 三张里挑出能折成礼盒的那一张
      const good = pick(r, VALID), bad = shuffle(r, BAD).slice(0, 2), opts = shuffle(r, [good].concat(bad));
      return { kind: 'pick', opts, ans: opts.indexOf(good) };
    }
    if (lv === 3 && r() < 0.3) {   // 展开图里标一个 ★，折起来和它相对的是哪一面
      const OPP = { U: 'D', D: 'U', N: 'S', S: 'N', E: 'W', W: 'E' };
      const cells = pick(r, VALID).map(c => [c[0] + 1, c[1] + 1]), f = foldNet(cells).face, star = int(r, 0, 5);
      const ans = cells.findIndex(c => f[c.join(',')] === OPP[f[cells[star].join(',')]]);
      return { kind: 'opp', cells, star, ans, W: 6, H: 5 };
    }
    /* 第 3 级：少了一格，点哪里补上能折成礼盒 */
    const full = pick(r, VALID), drop = int(r, 0, 5);
    const cells = full.filter((c, i) => i !== drop).map(c => [c[0] + 1, c[1] + 1]);
    return { kind: 'fill', cells, W: 6, H: 5 };
  }
  function judgeNets(o, a) {
    if (o.kind === 'opp') { if (a == null) return { ok: false, why: 'empty' }; if (a === o.star) return { ok: false, why: 'star' }; return a === o.ans ? { ok: true } : { ok: false, why: 'opp' }; }
    if (o.kind === 'view') { if (!a) return { ok: false, why: 'empty' }; return a === o.ask ? { ok: true } : { ok: false, why: 'view' }; }
    if (o.kind === 'pick') { if (a == null) return { ok: false, why: 'empty' }; return a === o.ans ? { ok: true } : { ok: false, why: 'nofold', f: foldNet(o.opts[a]) }; }
    if (!a) return { ok: false, why: 'empty' };
    if (o.cells.some(c => c[0] === a[0] && c[1] === a[1])) return { ok: false, why: 'taken' };
    const cs = o.cells.concat([a]), f = foldNet(cs);
    if (!f.connected) return { ok: false, why: 'apart' };
    return f.ok ? { ok: true } : { ok: false, why: 'nofold' };
  }
  function fillAnswers(o) {
    const out = [];
    for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) if (judgeNets(o, [x, y]).ok) out.push([x, y]);
    return out;
  }

  /* ───────── 挂彩灯：线段、射线、直线 ───────── */
  const KIND = { seg: '线段', ray: '射线', line: '直线' };
  const PTS = { A: [140, 90], B: [420, 70], C: [600, 190], D: [250, 300], E: [520, 330] };
  function lines(lv, r) {
    if (lv === 1) return { kind: 'name', ask: pick(r, ['seg', 'ray', 'line']), order: shuffle(r, ['seg', 'ray', 'line']) };
    if (lv === 2) {
      const t = pick(r, ['seg', 'ray', 'line']), ps = shuffle(r, Object.keys(PTS)).slice(0, 2);
      return { kind: 'draw', t, p: ps[0], q: ps[1] };
    }
    if (lv === 3) { const n = int(r, 3, 4); return { kind: 'count', n, total: n * (n - 1) / 2 }; }
    if (lv === 4) return { kind: 'short', ans: int(r, 0, 2) };
    if (r() < 0.35) { const n = int(r, 3, 4); return { kind: 'cntang', n, total: n * (n - 1) / 2 }; }   // 从一点画出几条射线，数一数有几个角
    return { kind: 'angle', want: pick(r, ['right', 'acute', 'obtuse']), W: 7, H: 5 };
  }
  const ANG = { right: '直角', acute: '锐角', obtuse: '钝角' };
  function angleType(a) {
    if (!a || !a.v || !a.a || !a.b) return null;
    const ux = a.a[0] - a.v[0], uy = a.a[1] - a.v[1], vx = a.b[0] - a.v[0], vy = a.b[1] - a.v[1];
    if ((!ux && !uy) || (!vx && !vy) || ux * vy - uy * vx === 0) return 'flat';
    const d = ux * vx + uy * vy;
    return d === 0 ? 'right' : d > 0 ? 'acute' : 'obtuse';
  }
  const angleAnswer = w => w === 'right' ? { v: [3, 3], a: [3, 1], b: [6, 3] } : w === 'acute' ? { v: [1, 3], a: [5, 3], b: [4, 1] } : { v: [3, 3], a: [6, 3], b: [1, 1] };
  /* draw：tool 线段/射线/直线，a、b 依次点的两个点 */
  function judgeLines(o, a, b, tool) {
    if (o.kind === 'cntang') { if (a == null || a === '') return { ok: false, why: 'empty' }; return +a === o.total ? { ok: true } : { ok: false, why: +a < o.total ? 'few' : 'many' }; }
    if (o.kind === 'angle') { const t = angleType(a); return !t ? { ok: false, why: 'empty' } : t === o.want ? { ok: true } : { ok: false, why: t }; }
    if (o.kind === 'name' || o.kind === 'short') { if (a == null) return { ok: false, why: 'empty' }; return a === (o.kind === 'name' ? o.ask : o.ans) ? { ok: true } : { ok: false, why: o.kind === 'name' ? 'kind' : 'long' }; }
    if (o.kind === 'draw') {
      if (!a || !b) return { ok: false, why: 'empty' };
      if (tool !== o.t) return { ok: false, why: 'tool' };
      const same = (a === o.p && b === o.q) || (a === o.q && b === o.p);
      if (!same) return { ok: false, why: 'pts' };
      if (o.t === 'ray' && a !== o.p) return { ok: false, why: 'dir' };
      return { ok: true };
    }
    /* count：a 是已经拉好的彩带（["0-1",…]） */
    if (!a || !a.length) return { ok: false, why: 'empty' };
    if (a.length < o.total) return { ok: false, why: 'miss', miss: o.total - a.length };
    return { ok: true };
  }

  /* ───────── 出题、提示、小发现 ───────── */
  const GEN = { berries, boat, pairs, nets, lines };
  function gen(act, lv, r) { lv = Math.max(1, Math.min(MAX[act], lv)); const o = GEN[act](lv, r); o.lv = lv; return o; }
  const TH = { pumpkin: '大南瓜', elephant: '小象' };
  const SIDE = { front: '前面', top: '上面', side: '左面' };
  function tips(act, o) {
    if (act === 'berries') {
      const per = o.T / o.d;
      return o.rest
        ? ['送走 ' + fr(o.a, o.d) + '，剩下的是 <b>1 − ' + fr(o.a, o.d) + '</b>。', '先平均分成 <b>' + o.d + '</b> 盘，每盘 ' + per + ' 颗；送走 ' + o.a + ' 盘，剩下 <b>' + o.n + '</b> 盘装进果盒。']
        : [fr(o.n, o.d) + '：分母是几，就<b>平均分成几盘</b>。', '平均分成 <b>' + o.d + '</b> 盘，每盘 ' + per + ' 颗；拿 <b>' + o.n + '</b> 盘装进果盒。'];
    }
    if (act === 'boat' && o.kind === 'unit') return o.set === 'm' ? ['想一想拿在手里的感觉：很轻的用<b>克</b>，重一些的用<b>千克</b>，特别重的用<b>吨</b>。', '1 个鸡蛋大约 50 克，1 袋面粉 5 千克，1 头大象 5 吨。'] : ['先想一想它大概有多长，再挑单位：<b>毫米</b>很短，<b>千米</b>很长。', '1 枚硬币厚 2 毫米，手掌宽 6 厘米，门高 2 米，走路 1 小时大约 4 千米。'];
    if (act === 'boat') {
      if (o.mode === 'swap') return ['南瓜和 ' + o.a + ' 个西瓜一样重，<b>先算 1 个西瓜</b>多重。', '1 个西瓜 = ' + o.b + ' 袋米 = ' + o.b + ' × ' + o.c + ' = ' + (o.b * o.c) + ' 千克；南瓜 = ' + o.a + ' 个西瓜。'];
      if (o.mode === 'batch') return ['石头一次称不完，分了 ' + o.parts.length + ' 次。<b>每次的都装上船</b>。', '南瓜的重量 = 几次称的石头<b>加起来</b>：' + o.parts.join(' + ') + '。'];
      return ['船沉到画的线，说明石头和' + TH[o.thing] + '<b>一样重</b>。', '石头装到水面刚好到红线，再把船上的石头<b>加起来</b>。'];
    }
    if (act === 'pairs') {
      if (o.kind === 'digits') return ['<b>按顺序</b>想：先让十位是 ' + (o.ds[0] || o.ds[1]) + '，个位能放谁？', o.ds[0] === 0 ? '0 不能放在十位。十位只能是 ' + o.ds[1] + ' 或 ' + o.ds[2] + '，每个十位配 2 个个位。' : '每个数字当十位，都能配 2 个个位：3 × 2 = 6 个。'];
      const n = o.who.length;
      return ['<b>按顺序</b>找：先让第一个和后面的每个都配一次。', n === 3 ? '第一个配 2 次，第二个再配 1 次：2 + 1 = 3。' : '第一个配 3 次，第二个配 2 次，第三个配 1 次：3 + 2 + 1 = 6。'];
    }
    if (act === 'nets') {
      if (o.kind === 'view') return ['想一想：站在<b>' + SIDE[o.ask] + '</b>的小伙伴，眼睛看到的是哪几个面？', '从' + SIDE[o.ask] + '看，前后（或上下）叠着的只看得见<b>最外面</b>那一个。'];
      if (o.kind === 'opp') return ['相对的两个面，在展开图里<b>不会挨着</b>。', '同一行或同一列<b>隔一个</b>的两个面相对；不在一条线上时，找 <b>Z 字形两头</b>的两个面。'];
      if (o.kind === 'pick') return ['礼盒有 <b>6 个面</b>，折起来不能有两面叠在一起。', '一排<b>超过 4 格</b>、或者有<b>“田”字</b>的，都折不成。'];
      return ['在脑子里折一折：哪一面还空着？', '这一格要补在折起来正好<b>盖住空着那面</b>的地方。'];
    }
    if (o.kind === 'name') return ['线段有<b>两个</b>端点，射线<b>一个</b>，直线<b>没有</b>。', '彩带拴在两根柱子上是线段；灯光从灯里射出去、一直照下去是射线；两头都无限延长是直线。'];
    if (o.kind === 'draw') return ['先选对工具：' + KIND[o.t] + '。', o.t === 'ray' ? '射线 ' + o.p + o.q + '：从 <b>' + o.p + '</b> 出发，经过 ' + o.q + '，先点 ' + o.p + '。' : KIND[o.t] + ' ' + o.p + o.q + '：点 ' + o.p + ' 和 ' + o.q + '。'];
    if (o.kind === 'count') return ['按顺序：先把 A 和后面每一盏连起来。', o.n === 3 ? 'A 连 2 条，B 再连 1 条：2 + 1 = 3 条。' : 'A 连 3 条，B 连 2 条，C 连 1 条：3 + 2 + 1 = 6 条。'];
    if (o.kind === 'cntang') return ['相邻两条射线组成一个小角，<b>两个小角合起来</b>也是一个角。', o.n === 3 ? '小角 2 个，大角 1 个：2 + 1 = 3 个。' : '小角 3 个，两个合成的 2 个，三个合成的 1 个：3 + 2 + 1 = 6 个。'];
    if (o.kind === 'angle') return ['先点<b>角的顶点</b>，再点两条边各一个点。', ANG[o.want] + (o.want === 'right' ? '就像方格的角，正正的。' : o.want === 'acute' ? '比直角小，尖尖的。' : '比直角大，又没有拉成一条直线。')];
    return ['两点之间，哪一条路最直？', '两点间<b>线段最短</b>。'];
  }
  function learn(act, o) {
    if (act === 'berries') { const per = o.T / o.d; return o.T + ' 颗平均分成 ' + o.d + ' 份，每份 ' + per + ' 颗。<br>' + (o.rest ? '剩下 ' + fr(o.n, o.d) + '，是 ' + per + ' × ' + o.n + ' = ' + per * o.n + ' 颗。' : o.T + ' 的 ' + fr(o.n, o.d) + ' 是 ' + per + ' × ' + o.n + ' = ' + per * o.n + ' 颗。'); }
    if (act === 'boat' && o.kind === 'unit') return o.rows.map(x => x[0] + '约 ' + x[1] + ' <b>' + x[2] + '</b>').join('<br>');
    if (act === 'boat') {
      if (o.mode === 'swap') return '1 个西瓜：' + o.b + ' × ' + o.c + ' = ' + o.b * o.c + '（千克）<br>南瓜：' + o.b * o.c + ' × ' + o.a + ' = ' + o.W + '（千克）<br>等量的等量相等。';
      if (o.mode === 'batch') return o.parts.join(' + ') + ' = ' + o.W + '（千克）<br>总量等于各分量的和。';
      return '船沉到同一条线，' + TH[o.thing] + '和石头一样重：' + o.W + ' 千克。';
    }
    if (act === 'pairs') return o.kind === 'digits' ? (o.ds[0] === 0 ? '0 不能当十位：2 × 2 = 4 个。' : '每个十位配 2 个个位：3 × 2 = 6 个。') : (o.who.length === 3 ? '2 + 1 = 3。按顺序找，不重复也不漏。' : '3 + 2 + 1 = 6。按顺序找，不重复也不漏。');
    if (act === 'nets' && o.kind === 'opp') return '正方体有 3 对相对的面。<br>展开图里，同一行或同一列<b>隔一个</b>的两个面相对；<b>Z 字形两头</b>的两个面也相对。';
    if (act === 'nets') return o.kind === 'view' ? '从不同方向看，看到的形状常常不一样。' : '正方体有 6 个面，展开图也是 6 个正方形。';
    if (o.kind === 'cntang') return o.n + ' 条射线：' + (o.n === 3 ? '2 + 1 = 3' : '3 + 2 + 1 = 6') + ' 个角。<br>按顺序数，不重复也不漏。';
    if (o.kind === 'count') return o.n + ' 盏灯：' + (o.n === 3 ? '2 + 1 = 3' : '3 + 2 + 1 = 6') + ' 条线段。';
    if (o.kind === 'short') return '两点间所有连线中，<b>线段最短</b>。';
    if (o.kind === 'angle') return '比直角小的是<b>锐角</b>，和直角一样的是<b>直角</b>，比直角大的是<b>钝角</b>。这次画的是' + ANG[o.want] + '。';
    return '线段有 2 个端点，可以量长度；射线 1 个端点；直线没有端点。';
  }

  return { MAX, STEPS, steps, gen, judgeBerries, berriesWant, berriesSay, judgeBoat, canMake, STONE, pairKey, allPairs, judgePairs,
    judgeUnit, UNIT_ROWS, foldNet, VALID, BAD, views, judgeNets, fillAnswers, KIND, PTS, judgeLines, tips, learn, SIDE, TH, FRIENDS, ANG, angleType, angleAnswer };
});
