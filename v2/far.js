/* 彩虹谷 · 河对岸四位居民的数学：出题、判定、提示、示范答案。只管算，不碰页面；test/run3.js 会把每一级都检查一遍。
 *   garden  围花圃      长方形和正方形的周长、面积（下册）
 *   share   分花种      除数是一位数的除法、有余数（下册）
 *   code    写编码      数字编码（上册；在彩虹谷，桃桃的手作屋）
 *   route   送货        千米、两点之间线段最短（上册；在彩虹谷，猪大叔的集市）
 *   calendar 排日历     年、月、日，24 时计时法，经过时间（下册；月历从星期一排起）
 *   decimal 量缎带      小数的初步认识：一位、两位小数，元角分，比大小（下册）
 *   mirror  布置舞台    轴对称、对称轴、平移、旋转（下册：生活中的运动现象）
 *   vote    选节目      数据的收集与整理、分段整理、复式统计表（下册）
 * 每一级：gen 出一张订单；judge(o, 答案) → { ok, why }；answer(o) 是团子示范的答案；tips(o) 两条提示；learn(o) 做对后的“小发现”。
 * 小故事订单（应用题）多带 story / say / hint / work，work 就是一步一步的算法，最多 3 步。
 */
(function (root, f) {
  if (typeof module === 'object' && module.exports) module.exports = f();
  else root.Far = f();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const pad = n => (n < 10 ? '0' : '') + n;
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const MAX = { garden: 7, share: 7, code: 6, route: 6, calendar: 9, decimal: 9, mirror: 6, vote: 7 };
  const STEPS = {
    garden: [1, 1, 2, 1, 2, 2, 3], share: [1, 1, 2, 1, 1, 1, 3], code: [1, 1, 1, 2, 1, 3], route: [1, 1, 1, 2, 2, 3],
    calendar: [1, 1, 1, 1, 1, 2, 2, 3, 3], decimal: [1, 1, 1, 1, 1, 1, 1, 2, 3], mirror: [1, 1, 1, 1, 1, 1], vote: [1, 1, 1, 1, 2, 2, 3]
  };
  const steps = (act, lv) => STEPS[act][Math.max(1, Math.min(MAX[act], lv)) - 1];

  /* ───────── 围花圃：一格是 1 米 × 1 米 ───────── */
  const GW = 12, GH = 7;
  function garden(lv, r) {
    if (lv === 1) { const w = int(r, 3, 8), h = int(r, 2, 5); return { need: 'area', A: w * h, sol: { w, h } }; }
    if (lv === 2) { const w = int(r, 3, 10), h = int(r, 2, 6); return { need: 'per', P: 2 * (w + h), sol: { w, h } }; }
    if (lv === 3) {
      const s = int(r, 2, 6), P = 4 * s;
      return { need: 'dims', a: s, b: s, sol: { w: s, h: s },
        story: '围一个<b>正方形</b>花圃<small>篱笆一共 <b>' + P + '</b> 米，正好用完<br>每条边几米？围出来吧</small>', say: '围一个正方形花圃，篱笆一共' + P + '米，正好用完。每条边几米？',
        hint: '正方形的 <b>4 条边一样长</b>。', work: ['正方形有 4 条一样长的边', P + ' ÷ 4 = ' + s + '（米）'] };
    }
    if (lv === 4) { let w, h; do { w = int(r, 3, 9); h = int(r, 2, 6); } while (w === h); return { need: 'both', A: w * h, P: 2 * (w + h), sol: { w, h } }; }
    if (lv === 5) {
      const a = int(r, 4, 10), h = int(r, 2, Math.min(6, a - 1)), P = 2 * (a + h);
      return { need: 'dims', a, b: h, sol: { w: a, h },
        story: '篱笆 <b>' + P + '</b> 米，花圃长 <b>' + a + '</b> 米<small>篱笆正好用完<br>宽是几米？围出来吧</small>', say: '篱笆一共' + P + '米，花圃长' + a + '米，篱笆正好用完。宽是几米？',
        hint: '周长 = (长 + 宽) × 2。先算<b>一条长加一条宽</b>是多少。', work: [P + ' ÷ 2 = ' + (a + h) + '（米，一条长加一条宽）', (a + h) + ' − ' + a + ' = ' + h + '（米）'] };
    }
    if (lv === 6) {
      const k = int(r, 2, 4), h = int(r, 2, 5), w = int(r, h + 1, 9), A = w * h, N = k * A;
      return { need: 'dims', a: w, b: h, sol: { w, h },
        story: '种 <b>' + N + '</b> 棵花，每平方米种 <b>' + k + '</b> 棵<small>花圃宽 <b>' + h + '</b> 米<br>长是几米？围出来吧</small>', say: '要种' + N + '棵花，每平方米种' + k + '棵。花圃宽' + h + '米，长是几米？',
        hint: '先算花圃要<b>多少平方米</b>，再想：宽 ' + h + ' 米，长几米才有这么大？', work: [N + ' ÷ ' + k + ' = ' + A + '（平方米）', A + ' ÷ ' + h + ' = ' + w + '（米）'] };
    }
    const s = int(r, 2, 4), t = int(r, 2, 6), P = 4 * (s + t);
    return { need: 'dims', a: t, b: t, sol: { w: t, h: t },
      story: '篱笆一共 <b>' + P + '</b> 米<small>先围边长 <b>' + s + '</b> 米的正方形菜园<br>剩下的围一个<b>正方形</b>花圃<br>花圃每条边几米？</small>',
      say: '篱笆一共' + P + '米。先围一个边长' + s + '米的正方形菜园，剩下的篱笆再围一个正方形花圃。花圃每条边几米？',
      hint: '先算菜园用了多少篱笆，再算<b>还剩多少</b>。', work: [s + ' × 4 = ' + 4 * s + '（米，菜园）', P + ' − ' + 4 * s + ' = ' + 4 * t + '（米，剩下的）', 4 * t + ' ÷ 4 = ' + t + '（米）'] };
  }
  const gardenFits = (w, h) => w >= 1 && h >= 1 && w <= GW && h <= GH;
  function judgeGarden(o, a) {
    if (!a || !a.w) return { ok: false, why: 'empty' };
    const A = a.w * a.h, P = 2 * (a.w + a.h);
    if (o.need === 'area') return A === o.A ? { ok: true } : { ok: false, why: A < o.A ? 'small' : 'big' };
    if (o.need === 'per') return P === o.P ? { ok: true } : { ok: false, why: P < o.P ? 'short' : 'long' };
    if (o.need === 'both') return A !== o.A ? { ok: false, why: A < o.A ? 'small' : 'big' } : P !== o.P ? { ok: false, why: P < o.P ? 'short' : 'long' } : { ok: true };
    return (a.w === o.a && a.h === o.b) || (a.w === o.b && a.h === o.a) ? { ok: true } : { ok: false, why: 'dims' };
  }
  const gardenWant = o => o.need === 'area' ? '面积 <b>' + o.A + '</b> 平方米' : o.need === 'per' ? '篱笆 <b>' + o.P + '</b> 米<small>正好用完</small>' : '面积 <b>' + o.A + '</b> 平方米<small>篱笆 <b>' + o.P + '</b> 米，正好用完</small>';
  function gardenTips(o) {
    const s = o.sol;
    if (o.need === 'area') return ['<b>面积</b>就是花圃里有几个 1 平方米的小方格。<br>长 × 宽 = 面积。', '想一想：几 × 几 = ' + o.A + '？比如长 ' + s.w + ' 米、宽 ' + s.h + ' 米。'];
    if (o.need === 'per') return ['<b>周长</b>就是围一圈的篱笆有多长：(长 + 宽) × 2。', o.P + ' ÷ 2 = ' + o.P / 2 + '，长 + 宽要等于 ' + o.P / 2 + '。比如 ' + s.w + ' 和 ' + s.h + '。'];
    if (o.need === 'both') return ['面积看小方格，周长看一圈篱笆。两样都要对上。', '长 + 宽 = ' + o.P / 2 + '，长 × 宽 = ' + o.A + '。试试 ' + s.w + ' 和 ' + s.h + '。'];
    return ['', '长 <b>' + s.w + '</b> 米，宽 <b>' + s.h + '</b> 米。'];
  }
  const gardenLearn = o => '长 ' + o.sol.w + ' 米，宽 ' + o.sol.h + ' 米<br>面积：' + o.sol.w + ' × ' + o.sol.h + ' = ' + o.sol.w * o.sol.h + '（平方米）<br>周长：(' + o.sol.w + ' + ' + o.sol.h + ') × 2 = ' + 2 * (o.sol.w + o.sol.h) + '（米）';

  /* ───────── 分花种：平均分，有时会剩下几颗 ───────── */
  function share(lv, r) {
    let N, k, q, story, say, hint, work, askLeft = false;
    if (lv === 1) { for (;;) { k = int(r, 2, 9); q = 10 * int(r, 1, 9); if (r() < 0.35 && k <= 4) q = 100 * int(r, 1, 2); N = k * q; if (N <= 900) break; } }
    else if (lv === 2) { k = int(r, 2, 4); q = int(r, 11, Math.floor(99 / k)); N = k * q; }
    else if (lv === 3) {
      let a, b;
      for (;;) { k = int(r, 2, 6); q = int(r, 8, 40); N = k * q; a = int(r, 2, 4); b = N / a; if (b === Math.floor(b) && b >= 10 && b <= 40 && N <= 99) break; }
      story = '<b>' + a + '</b> 袋花种，每袋 <b>' + b + '</b> 颗<small>平均种到 <b>' + k + '</b> 个花盆<br>每盆种几颗？</small>'; say = a + '袋花种，每袋' + b + '颗，平均种到' + k + '个花盆里。每盆种几颗？';
      hint = '先算<b>一共</b>有多少颗，再平均分。'; work = [b + ' × ' + a + ' = ' + N + '（颗）', N + ' ÷ ' + k + ' = ' + q + '（颗）'];
    } else if (lv === 4) { for (;;) { k = int(r, 2, 6); q = int(r, 20, 160); N = k * q; if (N >= 100 && N <= 999) break; } }
    else if (lv === 5) { for (;;) { k = int(r, 3, 8); q = int(r, 12, 60); N = k * q + int(r, 1, k - 1); if (N <= 500) break; } askLeft = true; }
    else if (lv === 6) { for (;;) { k = int(r, 2, 4); q = r() < 0.5 ? 100 * int(r, 1, 3) + int(r, 1, 9) : 10 * int(r, 11, 30); N = k * q; if (N <= 999 && q % 100 !== 0) break; } }
    else {
      let a, b, c;
      for (;;) { a = int(r, 2, 4); b = int(r, 12, 40); c = int(r, 3, 15); k = int(r, 3, 6); N = a * b + c; if (N % k) break; }
      q = Math.floor(N / k); askLeft = true;
      story = '<b>' + a + '</b> 袋花种，每袋 <b>' + b + '</b> 颗<small>又捡到 <b>' + c + '</b> 颗<br>平均种到 <b>' + k + '</b> 个花盆<br>每盆几颗？还剩几颗？</small>';
      say = a + '袋花种，每袋' + b + '颗，又捡到' + c + '颗。平均种到' + k + '个花盆里，每盆几颗？还剩几颗？';
      hint = '先算一共有多少颗，再平均分，分不完的就<b>剩下</b>。';
      work = [b + ' × ' + a + ' = ' + a * b + '（颗）', a * b + ' + ' + c + ' = ' + N + '（颗）', N + ' ÷ ' + k + ' = ' + q + '（颗）……' + N % k + '（颗）'];
    }
    q = Math.floor(N / k);
    const o = { N, k, q, rem: N % k, askLeft };
    if (story) Object.assign(o, { story, say, hint, work });
    return o;
  }
  function judgeShare(o, a) {
    const per = a ? a.per : 0;
    if (per * o.k > o.N) return { ok: false, why: 'more' };
    if (per < o.q) return { ok: false, why: 'less' };
    if (o.askLeft && (a.left || 0) !== o.rem) return { ok: false, why: 'left' };
    return { ok: true };
  }
  const shareWant = o => '<b>' + o.N + '</b> 颗花种<small>平均种到 <b>' + o.k + '</b> 个花盆' + (o.askLeft ? '<br>每盆几颗？还剩几颗？' : '<br>每盆几颗？') + '</small>';
  /* 整十、整百的口算：按"几个十、几个百"想 */
  function oral(o) {
    if (o.rem) return '';
    if (o.N % 100 === 0 && (o.N / 100) % o.k === 0) return o.N / 100 + ' 个百 ÷ ' + o.k + ' = ' + o.N / 100 / o.k + ' 个百。';
    if (o.N % 10 === 0 && (o.N / 10) % o.k === 0 && o.N / 10 <= 81) return o.N / 10 + ' 个十 ÷ ' + o.k + ' = ' + o.N / 10 / o.k + ' 个十。';
    return '';
  }
  function shareTips(o) {
    const big = o.N >= 100;
    return ['平均分，就是每盆<b>一样多</b>：' + o.N + ' ÷ ' + o.k + '。' + (o.askLeft ? '<br>分不完的，就是剩下的。' : ''),
      oral(o) || (big ? '从最高位分起：先看百位 ' + Math.floor(o.N / 100) + ' 个百，够不够分给 ' + o.k + ' 盆；不够就连十位一起分。<br>先算出<b>最高位</b>上商几。'
        : '先分十位：' + Math.floor(o.N / 10) + ' 个十平均分给 ' + o.k + ' 盆，每盆 ' + Math.floor(Math.floor(o.N / 10) / o.k) + ' 个十，剩下的十和个位合起来再分。')];
  }
  const shareLearn = o => o.N + ' ÷ ' + o.k + ' = ' + o.q + (o.rem ? '（颗）……' + o.rem + '（颗）<br>验算：' + o.q + ' × ' + o.k + ' + ' + o.rem + ' = ' + o.N + '。剩下的比花盆数少。' : '（颗）<br>验算：' + o.q + ' × ' + o.k + ' = ' + o.N);

  /* ───────── 写编码：门牌、学号、邮编、生日码、信箱号 ───────── */
  const NAMES = [['铃铃', '女'], ['绵绵', '女'], ['派派', '女'], ['桃桃', '女'], ['波波', '男'], ['咕咕', '男'], ['阿栗', '男']];
  /* 邮编按课本：前 2 位省、第 3 位邮区、第 4 位县（市）、最后 2 位投递局 */
  const AREA = [['彩虹谷', '31'], ['河对岸', '32']];
  const STREET = [['花园街邮局', '07'], ['钟楼街邮局', '12'], ['邮局路邮局', '03'], ['舞台路邮局', '21']];
  /* 身份码按课本的身份证号：地址码 6 位 + 出生日期 8 位 + 顺序码 3 位（第 17 位单数男、双数女）+ 校验码 1 位 */
  const ADDR = [['彩虹谷', '520331'], ['河对岸', '520332']];
  function code(lv, r) {
    if (lv === 1) {
      const a = int(r, 1, 9), b = int(r, 1, 20);
      return { code: a + pad(b), groups: [1, 2], legend: '门牌 = 第几排 + 两位的第几家<br><i>第 2 排第 7 家 → 2 07</i>', want: '第 <b>' + a + '</b> 排 第 <b>' + b + '</b> 家', say: '给第' + a + '排第' + b + '家写门牌号。' };
    }
    if (lv === 2) {
      const y = int(r, 2020, 2026), c = int(r, 1, 9), n = int(r, 1, 40), who = pick(r, NAMES)[0];
      return { code: '' + y + pad(c) + pad(n), groups: [4, 2, 2], legend: '学号 = 入学年份 + 两位班级 + 两位号数<br><i>2025 年入学 2 班 8 号 → 2025 02 08</i>',
        want: who + '：<b>' + y + '</b> 年入学<small><b>' + c + '</b> 班 <b>' + n + '</b> 号</small>', say: '给' + who + '写学号：' + y + '年入学，' + c + '班' + n + '号。' };
    }
    if (lv === 3) {
      const ar = pick(r, AREA), st = pick(r, STREET), n = int(r, 1, 30);
      return { code: '52' + ar[1] + st[1], groups: [2, 1, 1, 2], legend: '邮编 6 位：<br>省 <b>52</b> · 邮区 <b>3</b> · 县 · 投递局<br>' + AREA.map(x => x[0] + ' 县 ' + x[1][1]).join('　') + '<br>' + STREET.map(x => x[0].replace('邮局', '') + ' ' + x[1]).join('　'),
        want: ar[0] + '<small>' + st[0] + '　' + n + ' 号</small>', say: '这封信寄到' + ar[0] + '，由' + st[0] + '送。写出邮编。' };
    }
    if (lv === 4) {
      const age = int(r, 7, 10), y = 2026 - age, m = int(r, 1, 12), d = int(r, 1, 28), who = pick(r, NAMES)[0];
      return { code: '' + y + pad(m) + pad(d), groups: [4, 2, 2], legend: '生日码 = 出生年份 + 两位月 + 两位日',
        story: '现在是 <b>2026</b> 年<small>' + who + '今年过完生日就 <b>' + age + '</b> 岁<br>生日是 <b>' + m + '</b> 月 <b>' + d + '</b> 日<br>生日码是多少？</small>',
        say: '现在是2026年。' + who + '今年过完生日就' + age + '岁，生日是' + m + '月' + d + '日。生日码是多少？',
        hint: '先算出<b>哪一年出生</b>，再把年、月、日接起来；月和日都写两位。', work: ['2026 − ' + age + ' = ' + y + '（年）', y + ' 年 ' + m + ' 月 ' + d + ' 日 → ' + y + pad(m) + pad(d)] };
    }
    if (lv === 5) {
      const who = pick(r, NAMES), ar = pick(r, AREA), y = int(r, 2016, 2019), m = int(r, 1, 12), d = int(r, 1, 28), girl = who[1] === '女';
      const ad = pick(r, ADDR), seq = '0' + int(r, 1, 9), chk = int(r, 0, 9);
      const g17 = girl ? pick(r, [2, 4, 6, 8]) : pick(r, [1, 3, 5, 7, 9]);
      return { code: ad[1] + y + pad(m) + pad(d) + seq + g17 + chk, groups: [6, 8, 3, 1], parity: girl ? 'even' : 'odd',
        legend: '身份码 18 位：<br>地址 6 位 · 生日 8 位 · 顺序码 3 位 · 校验码 1 位<br><b>第 17 位：女生双数，男生单数</b><br>' + ADDR.map(x => x[0] + ' ' + x[1]).join('　'),
        want: who[0] + '（' + who[1] + '）<small>住' + ad[0] + '　' + y + ' 年 ' + m + ' 月 ' + d + ' 日出生<br>顺序码前两位 <b>' + seq + '</b>，校验码 <b>' + chk + '</b></small>',
        say: '给' + who[0] + '编身份码。' + who[0] + '是' + who[1] + '生，住' + ad[0] + '，' + y + '年' + m + '月' + d + '日出生。顺序码前两位是' + seq + '，校验码是' + chk + '。' };
    }
    const s = pick(r, [101, 201, 301]), n = pick(r, [8, 10, 12]), a = int(r, 2, 5), b = int(r, 2, n), before = (a - 1) * n;
    const c = s + before + b - 1;
    return { code: '' + c, groups: [3], legend: '信箱从 ' + s + ' 号开始，一排一排往后编',
      story: '信箱从 <b>' + s + '</b> 号开始编<small>每排 <b>' + n + '</b> 个，一排排往后数<br>第 <b>' + a + '</b> 排第 <b>' + b + '</b> 个是几号？</small>',
      say: '信箱从' + s + '号开始编，每排' + n + '个，一排一排往后数。第' + a + '排第' + b + '个是几号？',
      hint: '先算<b>前面几排</b>一共有几个信箱，再往后数。', work: ['前面 ' + (a - 1) + ' 排：' + n + ' × ' + (a - 1) + ' = ' + before + '（个）', before + ' + ' + (b - 1) + ' = ' + (before + b - 1) + '（个，在它前面）', s + ' + ' + (before + b - 1) + ' = ' + c + '（号）'] };
  }
  function judgeCode(o, a) {
    a = a || '';
    if (a.length < o.code.length) return { ok: false, why: a.length ? 'short' : 'empty' };
    if (o.parity) {
      const k = o.code.length - 2;
      if (a.slice(0, k) !== o.code.slice(0, k) || a.slice(k + 1) !== o.code.slice(k + 1)) return { ok: false, why: 'wrong' };
      const l = +a[k];
      return (o.parity === 'even' ? l % 2 === 0 : l % 2 === 1) ? { ok: true } : { ok: false, why: 'parity' };
    }
    return a === o.code ? { ok: true } : { ok: false, why: 'wrong' };
  }
  const codeTips = o => [o.legend.replace(/<i>.*<\/i>/, '') + '<br>一位一位写，不够两位的前面补 <b>0</b>。', '前面几位是 <b>' + o.code.slice(0, o.groups[0]) + '</b>，接着往后写。'];
  const codeLearn = o => { let i = 0; return o.groups.map(g => { const s = o.code.slice(i, i + g); i += g; return '<b>' + s + '</b>'; }).join(' · ') + '<br>编码里每一段都有自己的意思，看到它就能知道是谁、在哪。' + (o.parity ? '<br>第 17 位' + (o.parity === 'even' ? '双数' : '单数') + '都可以，它表示' + (o.parity === 'even' ? '女' : '男') + '生。' : ''); };

  /* ───────── 送货：千米和米，路线怎么走 ───────── */
  const lenTx = m => m >= 1000 ? (m % 1000 ? Math.floor(m / 1000) + ' 千米 ' + m % 1000 + ' 米' : m / 1000 + ' 千米') : m + ' 米';
  function split(r, total, n, min) {
    for (;;) {
      const a = []; let left = total;
      for (let i = 0; i < n - 1; i++) { const v = 50 * int(r, min / 50, Math.max(min / 50, Math.floor((left - min * (n - 1 - i)) / 50))); a.push(v); left -= v; }
      a.push(left);
      if (a.every(v => v >= min) && left % 50 === 0) return shuffle(r, a);
    }
  }
  const sum = a => a.reduce((x, y) => x + y, 0);
  function route(lv, r) {
    if (lv === 1) {
      const a = 100 * int(r, 3, 8), b = a / 2 + 50 * int(r, 1, 4), c = a / 2 + 50 * int(r, 1, 4);
      return { mode: 'short', routes: [{ segs: [b, c] }, { segs: [a] }], best: 1 };
    }
    if (lv === 2 || lv === 6) {
      for (;;) {
        const tot = [0, 1, 2].map(() => 50 * int(r, lv === 6 ? 30 : 12, lv === 6 ? 50 : 26)), m = Math.min.apply(null, tot);
        if (tot.filter(t => t === m).length > 1 || tot.filter(t => t - m < (lv === 6 ? 100 : 50)).length > 1) continue;
        const routes = tot.map((t, i) => ({ segs: lv === 6 && i !== 1 ? [1000 + 100 * int(r, 0, Math.min(5, Math.floor((t - 1300) / 100)))] : split(r, t, i === 1 ? 2 : 3, 100) }));      // 第 6 级：有的路带“千米”
        if (lv === 6) routes.forEach((rt, i) => { if (i !== 1) { const first = rt.segs[0]; rt.segs = [first].concat(split(r, tot[i] - first, 2, 100)); } });
        const best = tot.indexOf(m), o = { mode: 'short', routes, best };
        if (lv === 6) {
          const bs = routes[best].segs, big = bs.filter(v => v >= 1000);
          o.story = '给面包房送一车<b>急货</b><small>三条路，哪条<b>最短</b>？<br>走最短的那条</small>'; o.say = '给面包房送一车急货。三条路，哪条最短？走最短的那条。';
          o.hint = '先把<b>千米</b>都换成<b>米</b>，再把每条路加起来比一比。<br>1 千米 = 1000 米';
          o.work = [big.length ? big.map(v => lenTx(v) + ' = ' + v + ' 米').join('，') : '这条路的每一段都是米', bs.join(' + ') + ' = ' + m + '（米）', '另外两条是 ' + tot.filter((t, i) => i !== best).map(lenTx).join('、') + '，都比它长'];
        }
        return o;
      }
    }
    if (lv === 3 || lv === 4) {
      const T = lv === 3 ? 1000 : 2000, d = lv === 3 ? 50 : 100;
      const others = shuffle(r, [-2, -1, 1, 2]).slice(0, 2).map(k => T + k * d), tot = shuffle(r, [T].concat(others));
      const routes = tot.map(t => ({ segs: lv === 4 ? (() => { const f = 1000 + 100 * int(r, 0, Math.floor((t - 1300) / 100)); return [f].concat(split(r, t - f, 1 + int(r, 0, 1), 100)); })() : split(r, t, 2 + int(r, 0, 1), 100) }));
      const best = tot.indexOf(T), o = { mode: 'exact', target: T, routes, best };
      if (lv === 4) {
        const bs = routes[best].segs;
        o.story = '猪大叔今天想散步<small>正好走 <b>2 千米</b><br>走哪条路？</small>'; o.say = '猪大叔今天想正好走2千米。走哪条路？';
        o.hint = '1 千米 = <b>1000 米</b>，2 千米就是 2000 米。把每条路加起来。';
        o.work = [lenTx(bs[0]) + ' = ' + bs[0] + ' 米', bs.join(' + ') + ' = ' + T + '（米），正好 2 千米'];
      }
      return o;
    }
    /* 第 5 级：要原路回来 */
    const L = pick(r, [2, 3]), half = L * 500;
    const good = 50 * int(r, (half - 300) / 50, half / 50), bad = [half + 50 * int(r, 1, 3), half + 50 * int(r, 4, 8)];
    const tot = shuffle(r, [good].concat(bad)), routes = tot.map(t => ({ segs: split(r, t, 2, 100) })), best = tot.indexOf(good);
    return { mode: 'round', limit: L * 1000, routes, best,
      story: '送完货要<b>原路走回来</b><small>来回一共不超过 <b>' + L + ' 千米</b><br>走哪条路？</small>', say: '送完货还要原路走回来，来回一共不超过' + L + '千米。走哪条路？',
      hint: '一条路要走<b>两遍</b>：去一遍，回一遍。' + L + ' 千米 = ' + L * 1000 + ' 米。',
      work: [routes[best].segs.join(' + ') + ' = ' + good + '（米，单程）', good + ' × 2 = ' + good * 2 + '（米），不超过 ' + L * 1000 + ' 米'] };
  }
  const judgeRoute = (o, a) => a == null ? { ok: false, why: 'empty' } : a === o.best ? { ok: true } : { ok: false, why: o.mode };
  function routeTips(o) {
    const t = o.routes.map(rt => sum(rt.segs));
    if (o.mode === 'short' && o.routes.length === 2) return ['看看哪条路更<b>直</b>？', '<b>两点之间，线段最短</b>：直直走过去的那条最近。'];
    if (o.mode === 'short') return ['把每条路上的数<b>加起来</b>，比一比。', '三条路分别是 ' + t.map(lenTx).join('、') + '。'];
    if (o.mode === 'exact') return ['<b>1 千米 = 1000 米</b>。把每条路加起来，找正好 ' + lenTx(o.target) + ' 的。', '三条路分别是 ' + t.map(lenTx).join('、') + '。'];
    return ['', '三条路单程分别是 ' + t.map(lenTx).join('、') + '。'];
  }
  function routeLearn(o) {
    const s = o.routes[o.best].segs, t = sum(s);
    if (o.mode === 'short' && o.routes.length === 2) return '直的路 ' + lenTx(t) + '，拐弯的路 ' + lenTx(sum(o.routes[0].segs)) + '。<br><b>两点之间，线段最短。</b>';
    return s.join(' + ') + ' = ' + t + '（米）' + (t >= 1000 ? ' = ' + lenTx(t) : '') + '<br>1 千米 = 1000 米';
  }

  /* ───────── 排日历：年、月、日，24 时计时法 ───────── */
  const WEEK = ['一', '二', '三', '四', '五', '六', '日'];                 // 课本的月历从星期一排起
  const daysIn = (y, m) => new Date(y, m, 0).getDate();
  const wday = (y, m, d) => (new Date(y, m - 1, d).getDay() + 6) % 7;    // 0 = 星期一
  const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const tm = (hh, mm) => hh + ':' + pad(mm);
  const word12 = H => H < 12 ? '上午' : H <= 18 ? '下午' : '晚上';
  const hm = m => (m >= 60 ? Math.floor(m / 60) + ' 小时' : '') + (m % 60 ? (m >= 60 ? ' ' : '') + m % 60 + ' 分' : '');
  const ymd = (y, m, d) => y + '.' + pad(m) + '.' + pad(d);
  function calendar(lv, r) {
    const y = int(r, 2026, 2027), m = int(r, 1, 12);
    if (lv === 1) { const w = int(r, 0, 6), d = 1 + (w - wday(y, m, 1) + 7) % 7; return { mode: 'date', y, m, ans: d, want: '这个月<b>第一个星期' + WEEK[w] + '</b>', w, say: '星光会定在这个月第一个星期' + WEEK[w] + '，圈出那一天。' }; }
    if (lv === 2) { const d = int(r, 1, 14), n = int(r, 5, 14); return { mode: 'date', y, m, ans: d + n, d, n, want: '从 <b>' + d + '</b> 日起<small>再过 <b>' + n + '</b> 天是几号？</small>', say: '从' + d + '日起，再过' + n + '天，是几号？圈出来。' }; }
    if (lv === 3) { const yy = int(r, 2023, 2028), mm = r() < 0.35 ? 2 : int(r, 1, 12); return { mode: 'days', y: yy, m: mm, ans: daysIn(yy, mm), want: '<b>' + yy + '</b> 年 <b>' + mm + '</b> 月<small>有几天？</small>', say: yy + '年' + mm + '月有几天？' }; }
    if (lv === 4) {
      if (r() < 0.5) { const yy = int(r, 2024, 2031); return { mode: 'num', kind: 'year', y: yy, ans: [isLeap(yy) ? 366 : 365], fields: [{ unit: '天', max: 400 }], want: '<b>' + yy + '</b> 年<small>一共有几天？</small>', say: yy + '年一共有几天？' }; }
      const n = int(r, 2, 5);
      return r() < 0.5 ? { mode: 'num', kind: 'ym', n, ans: [12 * n], fields: [{ unit: '个月', max: 72 }], want: '<b>' + n + '</b> 年<small>是几个月？</small>', say: n + '年是几个月？' }
        : { mode: 'num', kind: 'my', n, ans: [n], fields: [{ unit: '年', max: 9 }], want: '<b>' + 12 * n + '</b> 个月<small>是几年？</small>', say: 12 * n + '个月是几年？' };
    }
    if (lv === 5) {
      const mi = pick(r, [0, 0, 10, 15, 20, 30, 45]);
      if (r() < 0.2) {      // 中午 12 时、夜里 12 时（0 时）
        const noon = true;      // 夜里 12 时（0 时）的答案是 0:00，和空着一样，只放进小发现里讲
        return { mode: 'num', kind: 'noon', ans: [noon ? 12 : 0, 0], fields: [{ unit: '时', max: 23 }, { unit: '分', max: 59 }], clock: [12, 0], word: noon ? '中午' : '夜里',
          want: (noon ? '中午' : '夜里') + ' <b>12</b> 时<small>用 24 时计时法写</small>', say: (noon ? '中午' : '夜里') + '12时，用24时计时法怎么写？' };
      }
      if (r() < 0.6) {
        const word = pick(r, ['上午', '下午', '下午', '晚上']), hh = word === '上午' ? int(r, 6, 11) : word === '下午' ? int(r, 1, 6) : int(r, 7, 11), H = word === '上午' ? hh : hh + 12;
        return { mode: 'num', kind: 'to24', ans: [H, mi], fields: [{ unit: '时', max: 23 }, { unit: '分', max: 59 }], clock: [hh, mi], word,
          want: word + ' <b>' + hh + '</b> 时' + (mi ? ' <b>' + mi + '</b> 分' : '') + '<small>用 24 时计时法写</small>', say: '钟楼在' + word + hh + '时' + (mi ? mi + '分' : '') + '敲钟。用24时计时法怎么写？' };
      }
      const H = int(r, 13, 23), word = word12(H);
      return { mode: 'num', kind: 'from24', ans: [H - 12, mi], fields: [{ label: word, unit: '时', max: 12 }, { unit: '分', max: 59 }], clock: [H, mi], word: tm(H, mi), H,
        want: '<b>' + tm(H, mi) + '</b><small>是' + word + '几时' + (mi ? '几分' : '') + '？</small>', say: H + '时' + (mi ? mi + '分' : '') + '，是' + word + '几时' + (mi ? '几分' : '') + '？' };
    }
    if (lv === 6) {
      for (;;) {
        const sh = int(r, 13, 16), sm = pick(r, [0, 15, 30]), dh = int(r, 1, 2), dm = pick(r, [15, 30, 45]);
        let eh = sh + dh, em = sm + dm; if (em >= 60) { em -= 60; eh++; }
        if (eh > 19) continue;
        const mid = (sh + dh) + ':' + pad(sm);
        return { mode: 'num', kind: 'end', ans: [eh, em], fields: [{ unit: '时', max: 23 }, { unit: '分', max: 59 }],
          story: '音乐会 <b>' + sh + ':' + pad(sm) + '</b> 开始<small>要演 <b>' + dh + '</b> 小时 <b>' + dm + '</b> 分<br>几时几分结束？</small>', say: '音乐会' + sh + '时' + (sm ? sm + '分' : '') + '开始，要演' + dh + '小时' + dm + '分。几时几分结束？',
          hint: '先加<b>小时</b>，再加<b>分</b>；分满 60 就进 1 小时。', work: [sh + ':' + pad(sm) + ' 过 ' + dh + ' 小时是 ' + mid, mid + ' 再过 ' + dm + ' 分是 ' + eh + ':' + pad(em)] };
      }
    }
    if (lv === 7) {
      const a = int(r, 1, 12), b = Math.min(daysIn(y, m), a + int(r, 5, 16)), n = b - a + 1;
      return { mode: 'num', kind: 'span', y, m, ans: [n], fields: [{ unit: '天', max: 31 }], mark: [a, b],
        story: '星光展从 <b>' + a + '</b> 日到 <b>' + b + '</b> 日<small>两头都算<br>一共展几天？</small>', say: '星光展从' + a + '日到' + b + '日，两头都算，一共展几天？',
        hint: b + ' − ' + a + ' 算的是<b>中间隔了几天</b>，两头都算还要<b>再加 1</b>。', work: [b + ' − ' + a + ' = ' + (b - a) + '（天）', (b - a) + ' + 1 = ' + n + '（天，两头都算）'] };
    }
    if (lv === 8) {
      if (r() < 0.5) {      // 一段时间：从几时几分到几时
        const sh = int(r, 7, 9), sm = pick(r, [10, 20, 30, 40, 50]), eh = int(r, 11, 12), D = eh * 60 - (sh * 60 + sm);
        return { mode: 'num', kind: 'dur', ans: [Math.floor(D / 60), D % 60], fields: [{ unit: '小时', max: 12 }, { unit: '分', max: 59 }], clocks: [[sh, sm], [eh, 0]],
          story: '咕咕 <b>' + tm(sh, sm) + '</b> 上钟楼擦钟<small><b>' + tm(eh, 0) + '</b> 下来吃午饭<br>在钟楼上待了多长时间？</small>', say: '咕咕' + sh + '时' + sm + '分上钟楼擦钟，' + eh + '时下来吃午饭。在钟楼上待了多长时间？',
          hint: '先算到<b>下一个整点</b>要几分钟，再数整小时。',
          work: [tm(sh, sm) + ' 到 ' + tm(sh + 1, 0) + ' 是 ' + (60 - sm) + ' 分', tm(sh + 1, 0) + ' 到 ' + tm(eh, 0) + ' 是 ' + (eh - sh - 1) + ' 小时', '合起来是 ' + hm(D)] };
      }
      const a = int(r, 9, 11), b = a + int(r, 2, 3), c = b + int(r, 1, 2), d = c + int(r, 3, 4), s1 = (b - a) * 60 + 30, s2 = (d - c) * 60 - 30;
      return { mode: 'num', kind: 'dur', ans: [(s1 + s2) / 60, 0], fields: [{ unit: '小时', max: 12 }, { unit: '分', max: 59 }],
        story: '面包房分两段开门<small><b>' + tm(a, 0) + '—' + tm(b, 30) + '</b><br><b>' + tm(c, 30) + '—' + tm(d, 0) + '</b><br>一天一共开门多长时间？</small>',
        say: '面包房一天分两段开门：' + a + '时到' + b + '时30分，' + c + '时30分到' + d + '时。一天一共开门多长时间？',
        hint: '两段<b>分开</b>算，最后合起来；30 分 + 30 分 = 1 小时。',
        work: [tm(a, 0) + '—' + tm(b, 30) + ' 是 ' + hm(s1), tm(c, 30) + '—' + tm(d, 0) + ' 是 ' + hm(s2), hm(s1) + ' + ' + hm(s2) + ' = ' + hm(s1 + s2)] };
    }
    const m2 = int(r, 1, 11), D = daysIn(y, m2);
    if (r() < 0.3) {        // 跨月求一共几天（课本：暑假从 7 月几日到 8 月 31 日）
      const s = int(r, 1, 15), first = 31 - s + 1, n = first + 31;
      return { mode: 'num', kind: 'holiday', ans: [n], fields: [{ unit: '天', max: 99 }],
        story: '暑假从 <b>7 月 ' + s + ' 日</b>到 <b>8 月 31 日</b><small>两头都算<br>一共几天？</small>', say: '暑假从7月' + s + '日到8月31日，两头都算，一共几天？',
        hint: '7 月是<b>大月</b>，有 31 天；先算 7 月里放几天，再加上整个 8 月。', work: ['31 − ' + s + ' + 1 = ' + first + '（天，7 月）', '8 月是大月，有 31 天', first + ' + 31 = ' + n + '（天）'] };
    }
    if (r() < 0.5) {        // 保质期：从生产那天起再过 n 天到期
      const d = int(r, D - 12, D - 3), n = int(r, D - d + 2, D - d + 15), j = n - (D - d);
      return { mode: 'num', kind: 'exp', ans: [m2 + 1, j], fields: [{ unit: '月', max: 12 }, { unit: '日', max: 31 }], card: '生产日期<br><b>' + ymd(y, m2, d) + '</b><br>保质期 <b>' + n + '</b> 天',
        story: '曲奇盒上写着<small>生产日期 <b>' + ymd(y, m2, d) + '</b><br>从这天起再过 <b>' + n + '</b> 天到期<br>几月几日到期？</small>',
        say: '曲奇的生产日期是' + y + '年' + m2 + '月' + d + '日，从这天起再过' + n + '天到期。几月几日到期？',
        hint: '先想 ' + m2 + ' 月有<b>几天</b>，这个月里还能过几天，剩下的到下个月。',
        work: [y + ' 年 ' + m2 + ' 月有 ' + D + ' 天', D + ' − ' + d + ' = ' + (D - d) + '（天，' + m2 + ' 月里还能过的）', n + ' − ' + (D - d) + ' = ' + j + '，是 ' + (m2 + 1) + ' 月 ' + j + ' 日'] };
    }
    const k = int(r, 0, 2), start = D - k, n = int(r, k + 2, k + 6), j = n - (k + 1);
    return { mode: 'num', kind: 'cross', ans: [m2 + 1, j], fields: [{ unit: '月', max: 12 }, { unit: '日', max: 31 }],
      story: '星光节从 <b>' + m2 + '</b> 月 <b>' + start + '</b> 日开始<small>一连过 <b>' + n + '</b> 天（第一天也算）<br>最后一天是几月几日？</small>',
      say: '星光节从' + m2 + '月' + start + '日开始，一连过' + n + '天，第一天也算。最后一天是几月几日？',
      hint: '先想 ' + m2 + ' 月有<b>几天</b>，这个月里能过几天，剩下的到下个月过。',
      work: [y + ' 年 ' + m2 + ' 月有 ' + D + ' 天', m2 + ' 月里过 ' + (k + 1) + ' 天（' + start + ' 日到 ' + D + ' 日）', n + ' − ' + (k + 1) + ' = ' + j + '，是 ' + (m2 + 1) + ' 月 ' + j + ' 日'] };
  }
  function judgeCal(o, a) {
    if (o.mode !== 'num') return a == null ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: a < o.ans ? 'early' : 'late' };
    a = a || [];
    if (a.every(v => !v)) return { ok: false, why: 'empty' };
    return o.ans.every((v, i) => a[i] === v) ? { ok: true } : { ok: false, why: 'num' };
  }
  const BIG = '大月 31 天：1、3、5、7、8、10、12 月<br>小月 30 天：4、6、9、11 月<br>2 月：平年 28 天，闰年 29 天';
  function calTips(o) {
    if (o.mode === 'date' && o.w != null) return ['日历最上面一行是<b>星期</b>，从星期一排到星期日，往下找。', '1 日是星期' + WEEK[wday(o.y, o.m, 1)] + '，往后数到星期' + WEEK[o.w] + '。'];
    if (o.mode === 'date') return ['从 ' + o.d + ' 日往后数 ' + o.n + ' 天，也可以算加法。', o.d + ' + ' + o.n + ' = ' + o.ans + '。'];
    if (o.mode === 'days') return [BIG, o.m === 2 ? o.y + ' 年' + (isLeap(o.y) ? '是闰年（年份是 4 的倍数）' : '不是 4 的倍数，是平年') + '。' : o.m + ' 月是' + (o.ans === 31 ? '大月' : '小月') + '。'];
    if (o.kind === 'year') return ['平年 2 月 28 天，一年 <b>365</b> 天；闰年 2 月 29 天，一年 <b>366</b> 天。', o.y + (isLeap(o.y) ? ' 是 4 的倍数，是闰年。' : ' 不是 4 的倍数，是平年。')];
    if (o.kind === 'ym') return ['1 年有 <b>12</b> 个月。', o.n + ' 年就是 ' + o.n + ' 个 12：12 × ' + o.n + '。'];
    if (o.kind === 'my') return ['1 年有 <b>12</b> 个月。', '看 ' + 12 * o.n + ' 里有几个 12：' + 12 * o.n + ' ÷ 12。'];
    if (o.kind === 'to24') return o.word === '上午' ? ['上午的时间，24 时计时法里<b>数不变</b>。', '上午 ' + o.clock[0] + ' 时就是 ' + o.clock[0] + ' 时。'] : ['下午和晚上的时间，<b>加上 12</b> 就是 24 时计时法。', o.clock[0] + ' + 12 = ' + (o.clock[0] + 12) + '。'];
    if (o.kind === 'noon') return ['中午 12 时还是 <b>12 时</b>；夜里 12 时是一天的结束，也是新的一天的开始，记作 <b>0 时</b>（也叫 24 时）。', o.word + ' 12 时写作 <b>' + o.ans[0] + ':00</b>。'];
    if (o.kind === 'holiday') return [o.hint, o.work[0]];
    if (o.kind === 'from24') return ['比 12 大的时刻，<b>减去 12</b> 就是普通计时法。', o.H + ' − 12 = ' + (o.H - 12) + '，是' + word12(o.H) + ' ' + (o.H - 12) + ' 时。'];
    return ['', ''];
  }
  function calLearn(o) {
    if (o.mode === 'date' && o.w != null) return o.m + ' 月 1 日是星期' + WEEK[wday(o.y, o.m, 1)] + '，第一个星期' + WEEK[o.w] + '是 ' + o.ans + ' 日。<br>一个星期有 7 天，再往后每隔 7 天又是星期' + WEEK[o.w] + '。';
    if (o.mode === 'date') return o.d + ' + ' + o.n + ' = ' + o.ans + '（日）';
    if (o.mode === 'days') return o.y + ' 年 ' + o.m + ' 月有 ' + o.ans + ' 天。<br>' + BIG;
    if (o.kind === 'year') return o.y + ' 年是' + (isLeap(o.y) ? '闰年，有 366 天' : '平年，有 365 天') + '。<br>每 4 年里一般有 1 个闰年。';
    if (o.kind === 'ym' || o.kind === 'my') return o.n + ' 年 = ' + 12 * o.n + ' 个月<br>1 年有 12 个月。';
    if (o.kind === 'to24') return o.word + ' ' + o.clock[0] + ' 时' + (o.clock[1] ? ' ' + o.clock[1] + ' 分' : '') + ' = ' + tm(o.ans[0], o.ans[1]) + '<br>一天有 24 小时，时针一天转 2 圈。';
    if (o.kind === 'noon') return '中午 12 时 = 12:00，夜里 12 时 = 0:00。<br>一天从 0 时开始，到 24 时结束。';
    if (o.kind === 'holiday') return '7、8 两个月都是大月，各有 31 天。<br>两头都算的天数 = 末 − 始 + 1。';
    if (o.kind === 'from24') return tm(o.H, o.clock[1]) + ' 是' + word12(o.H) + ' ' + (o.H - 12) + ' 时' + (o.clock[1] ? ' ' + o.clock[1] + ' 分' : '') + '<br>比 12 大，就减去 12。';
    return '';
  }

  /* ───────── 量缎带、付钱：一位小数、两位小数（米、元） ───────── */
  const dec = t => t % 10 ? Math.floor(t / 10) + '.' + t % 10 : '' + t / 10;
  const dec2 = f => Math.floor(f / 100) + '.' + pad(f % 100);
  function decimal(lv, r) {
    if (lv === 1) { const t = int(r, 1, 9); return { mode: 'cut', ans: t, want: '剪 <b>' + dec(t) + '</b> 米', say: '剪' + dec(t) + '米的缎带。' }; }
    if (lv === 2) { let t; do t = int(r, 11, 29); while (t % 10 === 0); return { mode: 'cut', ans: t, want: '剪 <b>' + dec(t) + '</b> 米', say: '剪' + dec(t) + '米的缎带。' }; }
    if (lv === 3) { const a = int(r, 1, 6), b = int(r, 1, 9); return { mode: 'coin', ans: 10 * a + b, want: '亮片 <b>' + dec(10 * a + b) + '</b> 元<small>付正好的钱</small>', say: '一包亮片' + dec(10 * a + b) + '元，付正好的钱。' }; }
    if (lv === 4) {
      const kind = pick(r, ['mcm', 'cm', 'yjf', 'fen']);
      let v, want, say;
      if (kind === 'mcm') { const a = int(r, 1, 3), c = int(r, 1, 99); v = a * 100 + c; want = '<b>' + a + '</b> 米 <b>' + c + '</b> 厘米'; say = a + '米' + c + '厘米，写成小数是几米？'; }
      else if (kind === 'cm') { const c = int(r, 3, 99); v = c; want = '<b>' + c + '</b> 厘米'; say = c + '厘米，写成小数是几米？'; }
      else if (kind === 'yjf') { const a = int(r, 1, 9), j = int(r, 1, 9), f = int(r, 1, 9); v = a * 100 + j * 10 + f; want = '<b>' + a + '</b> 元 <b>' + j + '</b> 角 <b>' + f + '</b> 分'; say = a + '元' + j + '角' + f + '分，写成小数是几元？'; }
      else { const f = int(r, 1, 9); v = f; want = '<b>' + f + '</b> 分'; say = f + '分，写成小数是几元？'; }
      const unit = kind === 'mcm' || kind === 'cm' ? '米' : '元';
      return { mode: 'write', kind, v, unit, ans: [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10], want: want + '<small>写成几' + unit + '？</small>', say };
    }
    if (lv === 5) { const a = int(r, 1, 5), j = int(r, 0, 9), f = int(r, 1, 9), v = a * 100 + j * 10 + f; return { mode: 'coin', fen: true, ans: v, want: '邮票 <b>' + dec2(v) + '</b> 元<small>付正好的钱</small>', say: '一版邮票' + dec2(v) + '元，付正好的钱。' }; }
    if (lv === 6) {
      const vals = new Set();
      while (vals.size < 4) vals.add(int(r, 80, 135));
      const v = Array.from(vals), names = ['sheep', 'otter', 'owl', 'deer'], order = v.map((_, i) => i).sort((a, b) => v[b] - v[a]);
      if (Math.floor(v[order[0]] / 10) !== Math.floor(v[order[1]] / 10) && Math.floor(v[order[1]] / 10) !== Math.floor(v[order[2]] / 10) && Math.floor(v[order[2]] / 10) !== Math.floor(v[order[3]] / 10)) return decimal(6, r);   // 至少有两个要比到百分位
      return { mode: 'rank', v, names, ans: order, want: '跳高成绩<small>从<b>高</b>到<b>低</b>排一排</small>', say: '大家跳高的成绩出来了。从高到低，排一排名次。' };
    }
    if (lv === 7) { let x, z; do { x = int(r, 5, 19); z = int(r, 2, 9); } while (x % 10 === 0 || x + z > 29); return { mode: 'cut', ans: x + z, x, z, want: '比 <b>' + dec(x) + '</b> 米<small>再长 <b>' + dec(z) + '</b> 米</small>', say: '剪一根比' + dec(x) + '米再长' + dec(z) + '米的缎带。' }; }
    if (lv === 8) {
      let a, b; do { a = int(r, 4, 12); b = int(r, 3, 10); } while (a % 10 === 0 || b % 10 === 0 || 30 - a - b < 5);
      const t = 30 - a - b;
      return { mode: 'cut', ans: t, story: '一卷缎带长 <b>3</b> 米<small>做花用掉 <b>' + dec(a) + '</b> 米，做灯用掉 <b>' + dec(b) + '</b> 米<br>还剩多长？剪出来</small>',
        say: '一卷缎带长3米。做花用掉' + dec(a) + '米，做灯用掉' + dec(b) + '米。还剩多长？剪出来。', hint: '从 3 米里<b>一次一次减掉</b>用掉的。', work: ['3 − ' + dec(a) + ' = ' + dec(30 - a) + '（米）', dec(30 - a) + ' − ' + dec(b) + ' = ' + dec(t) + '（米）'] };
    }
    for (;;) {
      const p = int(r, 12, 29), q = int(r, 3, 9), f = pick(r, [50, 100]), tot = 2 * p + q, ch = f - tot;
      if (p % 10 === 0 || ch < 3 || ch > 30 || tot % 10 === 0) continue;
      return { mode: 'coin', ans: ch, story: '缎带 <b>' + dec(p) + '</b> 元<small>亮片比缎带贵 <b>' + dec(q) + '</b> 元<br>各买一份，付 <b>' + f / 10 + '</b> 元<br>找回多少？摆出来</small>',
        say: '缎带' + dec(p) + '元，亮片比缎带贵' + dec(q) + '元。各买一份，付' + f / 10 + '元，应该找回多少？', hint: '先算<b>亮片</b>多少钱，再算一共花多少，最后从 ' + f / 10 + ' 元里减。',
        work: [dec(p) + ' + ' + dec(q) + ' = ' + dec(p + q) + '（元，亮片）', dec(p) + ' + ' + dec(p + q) + ' = ' + dec(tot) + '（元）', f / 10 + ' − ' + dec(tot) + ' = ' + dec(ch) + '（元）'] };
    }
  }
  function judgeDec(o, a) {
    if (o.mode === 'write') { a = a || []; if (a.every(v => !v)) return { ok: false, why: 'empty' }; return o.ans.every((v, i) => a[i] === v) ? { ok: true } : { ok: false, why: 'num' }; }
    if (o.mode === 'rank') { a = a || []; if (!a.length) return { ok: false, why: 'empty' }; if (a.length < o.ans.length) return { ok: false, why: 'few' }; return a.join() === o.ans.join() ? { ok: true } : { ok: false, why: 'order' }; }
    return !a ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: a < o.ans ? 'less' : 'more' };
  }
  const WRITE = { mcm: o => Math.floor(o.v / 100) + ' 米 ' + o.v % 100 + ' 厘米', cm: o => o.v + ' 厘米', yjf: o => Math.floor(o.v / 100) + ' 元 ' + Math.floor(o.v / 10) % 10 + ' 角 ' + o.v % 10 + ' 分', fen: o => o.v + ' 分' };
  function decTips(o) {
    if (o.mode === 'write') return o.unit === '米' ? ['1 米 = 100 厘米。1 厘米是 1/100 米，写成 <b>0.01 米</b>。', WRITE[o.kind](o) + '：小数点左边是<b>米</b>，右边两位是<b>厘米</b>。'] : ['1 元 = 10 角 = 100 分。1 角是 0.1 元，1 分是 <b>0.01 元</b>。', '小数点左边是<b>元</b>，右边第一位是<b>角</b>，第二位是<b>分</b>。'];
    if (o.mode === 'rank') return ['都化成<b>厘米</b>比一比：1.20 米 = 120 厘米，0.88 米 = 88 厘米。', '先比小数点左边，一样就比第一位，再比第二位。'];
    if (o.mode === 'coin' && o.fen) return ['1 元 = 10 角，1 角 = 10 分。' + dec2(o.ans) + ' 元就是 ' + Math.floor(o.ans / 100) + ' 元 ' + Math.floor(o.ans / 10) % 10 + ' 角 ' + o.ans % 10 + ' 分。', '摆 <b>' + Math.floor(o.ans / 100) + '</b> 个 1 元，<b>' + Math.floor(o.ans / 10) % 10 + '</b> 个 1 角，<b>' + o.ans % 10 + '</b> 个 1 分。'];
    if (o.mode === 'coin') return ['1 元 = 10 角。' + dec(o.ans) + ' 元就是 ' + Math.floor(o.ans / 10) + ' 元 ' + o.ans % 10 + ' 角。', '摆 <b>' + Math.floor(o.ans / 10) + '</b> 个 1 元，<b>' + o.ans % 10 + '</b> 个 1 角。'];
    const base = ['1 米平均分成 10 份，1 份是 <b>1 分米</b>，也就是 <b>0.1 米</b>。'];
    if (o.x != null) return [base[0], dec(o.x) + ' + ' + dec(o.z) + ' = ' + dec(o.ans) + '，剪在 ' + dec(o.ans) + ' 米那里。'];
    return [base[0], dec(o.ans) + ' 米 = ' + (o.ans >= 10 ? Math.floor(o.ans / 10) + ' 米 ' : '') + o.ans % 10 + ' 分米，数一数小格。'];
  }
  function decLearn(o) {
    if (o.mode === 'write') return WRITE[o.kind](o) + ' = ' + dec2(o.v) + ' ' + o.unit + '<br>' + (o.unit === '米' ? '小数点右边第二位是几个 0.01 米（几厘米）。' : '小数点右边第一位是角，第二位是分。');
    if (o.mode === 'rank') return '从高到低：' + o.ans.map(i => dec2(o.v[i]) + ' 米').join(' > ') + '<br>比小数：从左边一位一位比。';
    if (o.mode === 'coin' && o.fen) return dec2(o.ans) + ' 元 = ' + Math.floor(o.ans / 100) + ' 元 ' + Math.floor(o.ans / 10) % 10 + ' 角 ' + o.ans % 10 + ' 分<br>1 分 = 0.01 元。';
    return o.mode === 'coin' ? dec(o.ans) + ' 元 = ' + Math.floor(o.ans / 10) + ' 元 ' + o.ans % 10 + ' 角<br>小数点左边是元，右边是角。'
      : dec(o.ans) + ' 米 = ' + (o.ans >= 10 ? Math.floor(o.ans / 10) + ' 米 ' : '') + o.ans % 10 + ' 分米<br>小数点右边的一位，就是几个 0.1 米（几分米）。';
  }

  /* ───────── 布置舞台：生活中的运动现象（轴对称、平移、旋转） ───────── */
  /* 图形都画在 100 × 100 的框里；ax 是它的对称轴（v 竖、h 横、d1 d2 两条斜线） */
  const SH = {
    heart: { n: '爱心', ax: ['v'], d: 'M50 84 C20 62 10 46 14 32 C18 18 38 14 50 30 C62 14 82 18 86 32 C90 46 80 62 50 84Z' },
    house: { n: '小房子', ax: ['v'], d: 'M18 52 L50 18 L82 52 L74 52 L74 84 L26 84 L26 52Z' },
    tri: { n: '等腰三角形', ax: ['v'], d: 'M50 14 L86 84 L14 84Z' },
    kite: { n: '风筝', ax: ['v'], d: 'M50 10 L78 40 L50 90 L22 40Z' },
    butterfly: { n: '蝴蝶', ax: ['v'], d: 'M50 30 C40 10 10 12 14 38 C16 52 34 54 46 50 C30 58 24 80 40 84 C48 86 50 70 50 60 C50 70 52 86 60 84 C76 80 70 58 54 50 C66 54 84 52 86 38 C90 12 60 10 50 30Z' },
    tree: { n: '小树', ax: ['v'], d: 'M50 10 L80 50 L62 50 L84 74 L56 74 L56 90 L44 90 L44 74 L16 74 L38 50 L20 50Z' },
    rect: { n: '长方形', ax: ['v', 'h'], d: 'M12 30 H88 V70 H12Z' },
    rect2: { n: '长方形', ax: ['v', 'h'], d: 'M30 10 H70 V90 H30Z' },
    square: { n: '正方形', ax: ['v', 'h', 'd1', 'd2'], d: 'M22 22 H78 V78 H22Z' },
    plus: { n: '十字', ax: ['v', 'h', 'd1', 'd2'], d: 'M38 14 H62 V38 H86 V62 H62 V86 H38 V62 H14 V38 H38Z' },
    flag: { n: '小旗', ax: [], d: 'M22 10 H30 V90 H22Z M30 14 L80 30 L30 46Z' },
    lshape: { n: 'L 形', ax: [], d: 'M24 14 H44 V66 H82 V86 H24Z' },
    para: { n: '斜斜的四边形', ax: [], d: 'M32 26 H90 L68 74 H10Z' },
    bolt: { n: '闪电', ax: [], d: 'M58 8 L22 56 L46 56 L36 92 L78 40 L54 40 L66 8Z' },
    rtri: { n: '直角三角形', ax: [], d: 'M20 14 V86 H74Z' }
  };
  const SYM = ['heart', 'house', 'tri', 'kite', 'butterfly', 'tree', 'rect', 'square', 'plus'], ASYM = ['flag', 'lshape', 'para', 'bolt', 'rtri'];
  const AXES = ['rect', 'rect2', 'square', 'plus', 'kite', 'house', 'heart', 'tri'];
  const AXL = { v: 'M50 2 V98', h: 'M2 50 H98', d1: 'M6 6 L94 94', d2: 'M94 6 L6 94' };
  const AXN = { v: '竖着对折', h: '横着对折', d1: '斜着对折', d2: '斜着对折' };
  /* 生活里的运动：平移 move，旋转 turn */
  const MOVES = {
    lift: { n: '电梯上下', k: 'move' }, slide: { n: '滑滑梯', k: 'move' }, window: { n: '推拉窗', k: 'move' }, flagup: { n: '升旗', k: 'move' }, cable: { n: '缆车', k: 'move' }, drawer: { n: '拉抽屉', k: 'move' },
    windmill: { n: '风车转', k: 'turn' }, carousel: { n: '旋转木马', k: 'turn' }, fan: { n: '电风扇', k: 'turn' }, wheel: { n: '方向盘', k: 'turn' }, hands: { n: '钟表指针', k: 'turn' }, top: { n: '陀螺', k: 'turn' }
  };
  const SLIDES = ['flag', 'lshape', 'bolt', 'rtri'];
  const sameSet = (a, b) => a.length === b.length && a.slice().sort().join() === b.slice().sort().join();

  /* 对折剪纸：半边图形（对折线在 x = 50） */
  const HALF = {
    tree: 'M50 8 L24 38 H36 L16 62 H32 L12 86 H44 V96 H50Z',
    heart: 'M50 30 C44 14 18 12 16 34 C14 54 38 70 50 88Z',
    fly: 'M50 26 C36 6 8 10 12 34 C14 48 30 50 40 50 C22 56 14 76 30 86 C40 92 48 80 50 70Z',
    vase: 'M50 10 H36 V22 C20 30 14 50 22 70 C28 84 40 90 50 90Z'
  };
  const HALFN = { tree: '小树', heart: '爱心', fly: '蝴蝶', vase: '花瓶' };
  function mirror(lv, r) {
    if (lv === 1 && r() < 0.35) {
      const s = pick(r, Object.keys(HALF)), opts = shuffle(r, ['ok', 'shift', 'outer']);
      return { mode: 'fold', s, opts, ans: opts.indexOf('ok') };
    }
    if (lv === 1) {
      const ns = int(r, 3, 4), pickS = shuffle(r, SYM).slice(0, ns), pickA = shuffle(r, ASYM).slice(0, 6 - ns), list = shuffle(r, pickS.concat(pickA));
      return { mode: 'which', list, ans: list.filter(s => SH[s].ax.length) };
    }
    if (lv === 2) { const s = pick(r, AXES); return { mode: 'axes', s, ans: SH[s].ax.slice() }; }
    if (lv === 3) {
      const mv = shuffle(r, Object.keys(MOVES).filter(k => MOVES[k].k === 'move')), tn = shuffle(r, Object.keys(MOVES).filter(k => MOVES[k].k === 'turn')), a = int(r, 2, 4);
      const list = shuffle(r, mv.slice(0, a).concat(tn.slice(0, 6 - a)));
      return { mode: 'kind', list, ans: list.map(k => MOVES[k].k) };
    }
    if (lv === 4) {
      const s = pick(r, SLIDES), nSame = int(r, 1, 2), others = shuffle(r, ['rot90', 'rot180', 'flip', 'big', 'rot270']).slice(0, 4 - nSame);
      const opts = shuffle(r, Array(nSame).fill('same').concat(others));
      return { mode: 'slide', s, opts, ans: opts.map((t, i) => t === 'same' ? i : -1).filter(i => i >= 0) };
    }
    if (lv === 5) { const obj = pick(r, ['windmill', 'hand', 'carousel']), dir = pick(r, ['cw', 'ccw']); return { mode: 'turn', obj, dir, ans: dir }; }
    for (;;) {
      const p = int(r, 0, 11), k = pick(r, [2, 3]), dir = pick(r, [1, -1]), at = i => ((p + dir * k * i) % 12 + 12) % 12;
      const right = at(3), opts = [right, at(2), ((p - dir * k * 3) % 12 + 12) % 12, (right + dir + 12) % 12];
      if (new Set(opts).size < 4) continue;
      const sh = shuffle(r, opts);
      return { mode: 'next', seq: [at(0), at(1), at(2)], k, dir, opts: sh, ans: sh.indexOf(right) };
    }
  }
  function judgeMirror(o, a) {
    if (o.mode === 'which' || o.mode === 'axes' || o.mode === 'slide') {
      a = a || [];
      if (!a.length) return { ok: o.ans.length === 0, why: 'empty' };
      if (a.some(x => o.ans.indexOf(x) < 0)) return { ok: false, why: 'wrong' };
      return a.length === o.ans.length && sameSet(a, o.ans) ? { ok: true } : { ok: false, why: 'few' };
    }
    if (o.mode === 'kind') { a = a || []; if (a.filter(Boolean).length < o.ans.length) return { ok: false, why: a.some(Boolean) ? 'few' : 'empty' }; return o.ans.every((v, i) => a[i] === v) ? { ok: true } : { ok: false, why: 'wrong' }; }
    return a == null ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: 'wrong' };
  }
  const mirrorAnswer = o => Array.isArray(o.ans) ? o.ans.slice() : o.ans;
  const DIRN = { cw: '顺时针', ccw: '逆时针' };
  function mirrorTips(o) {
    if (o.mode === 'fold') return ['剪的是<b>对折</b>的纸，打开后两边一模一样，像照镜子。', '虚线是<b>折痕</b>，打开后图形要连在折痕上，两边对称。'];
    if (o.mode === 'which') return ['想一想：沿一条线<b>对折</b>，两边能<b>完全重合</b>吗？', '对折后能完全重合的，叫<b>轴对称图形</b>。有的竖着折，有的横着折、斜着折。'];
    if (o.mode === 'axes') return ['点一条虚线，就是沿它对折。两边能完全重合，它才是<b>对称轴</b>。', o.s === 'rect' || o.s === 'rect2' ? '长方形斜着对折，两边<b>对不上</b>哦。' : o.s === 'square' ? '正方形横着、竖着、斜着都试一试。' : '一条一条试：横着、竖着、斜着。'];
    if (o.mode === 'kind') return ['<b>平移</b>：沿着一个方向直直地移动，方向不变。<b>旋转</b>：绕着一个点转圈。', '电梯、滑梯是平移；风车、钟表的指针是旋转。'];
    if (o.mode === 'slide') return ['平移只是<b>挪位置</b>，样子、大小、方向都<b>不变</b>。', '转过的、翻过来的、变大的，都不能只靠平移和它重合。'];
    if (o.mode === 'turn') return ['钟表的指针 1、2、3…这样走，是<b>顺时针</b>；反过来是<b>逆时针</b>。', '盯着一片叶子（一个木马）看，它往哪边转？'];
    return ['看指针每次<b>转了几格</b>，往哪边转。', '每次转 ' + o.k + ' 个数字，' + (o.dir > 0 ? '顺时针' : '逆时针') + '，再转一次。'];
  }
  function mirrorLearn(o) {
    if (o.mode === 'fold') return '对折剪出的' + HALFN[o.s] + '，打开后是<b>轴对称图形</b>，折痕就是对称轴。';
    if (o.mode === 'which') return '轴对称图形：' + o.ans.map(s => SH[s].n).join('、') + '。<br>沿对称轴对折，两边能完全重合。';
    if (o.mode === 'axes') return SH[o.s].n + '有 <b>' + o.ans.length + '</b> 条对称轴。<br>长方形有 2 条，正方形有 4 条；不是所有三角形都有对称轴。';
    if (o.mode === 'kind') return '平移：方向不变，直直地移动。<br>旋转：绕着一个点转动。';
    if (o.mode === 'slide') return '平移后，图形的<b>形状、大小、方向</b>都不变，只是位置变了。';
    if (o.mode === 'turn') return '和钟表指针走的方向一样，是<b>顺时针</b>；相反，是<b>逆时针</b>。这次是' + DIRN[o.dir] + '。';
    return '指针每次' + (o.dir > 0 ? '顺时针' : '逆时针') + '转 ' + o.k + ' 个数字，下一个指着 ' + (o.opts[o.ans] || 12) + '。';
  }
  const mirrorWant = o => o.mode === 'fold' ? '对折剪一个' + HALFN[o.s] + '<small>打开后是哪一个？</small>' : o.mode === 'which' ? '哪些是<b>轴对称</b>图形？<small>都点出来</small>' : o.mode === 'axes' ? '这个' + SH[o.s].n + '<small>有几条<b>对称轴</b>？都点出来</small>' : o.mode === 'kind' ? '是<b>平移</b>还是<b>旋转</b>？<small>给每张卡片分一分</small>'
    : o.mode === 'slide' ? '哪些能<b>平移</b>后<small>和它完全重合？</small>' : o.mode === 'turn' ? '它是<b>顺时针</b><small>还是<b>逆时针</b>转？</small>' : '指针接下来<small>指向哪里？</small>';

  /* ───────── 选节目：收集、整理数据 ───────── */
  const KINDS = ['唱歌', '跳舞', '魔术', '朗诵'], DAYS = ['星期六', '星期日'], BANDS = ['119 及以下', '120—129', '130—139', '140 及以上'];
  const band = cm => cm <= 119 ? 0 : cm <= 129 ? 1 : cm <= 139 ? 2 : 3;
  const uniqMax = a => { const m = Math.max.apply(null, a); return a.filter(v => v === m).length === 1; };
  function vote(lv, r) {
    if (lv === 1) return { mode: 'count', K: 3, data: [[0, 1, 2].map(() => int(r, 2, 7))] };
    if (lv === 2) return { mode: 'count', K: 4, tally: true, data: [[0, 1, 2, 3].map(() => int(r, 3, 12))] };
    if (lv === 3) {
      for (;;) {
        const n = int(r, 12, 16), hs = [];
        for (let i = 0; i < n; i++) hs.push(int(r, 113, 146));
        const c = [0, 0, 0, 0]; hs.forEach(v => c[band(v)]++);
        if (c.every(v => v >= 1)) return { mode: 'band', K: 4, hs, data: [c] };
      }
    }
    if (lv === 4) return { mode: 'count', K: 3, data: [[0, 1, 2].map(() => int(r, 1, 6)), [0, 1, 2].map(() => int(r, 1, 6))] };
    if (lv === 5 && r() < 0.35) {
      const s = int(r, 2, 6), a = int(r, 8, 20), v = [0, 1, 2, 3].map(i => a + i * s), n = a + 4 * s;
      return { mode: 'ask', trend: true, K: 4, data: [v], ans: n, field: '人',
        story: '彩排四天，每天来看的人<small>照这样，<b>第 5 天</b>会有几人？</small>', say: '彩排四天，每天来看的人越来越多。照这样下去，第5天会有几人来看？',
        hint: '看看每天比前一天<b>多几人</b>。', work: ['每天比前一天多 ' + s + ' 人', v[3] + ' + ' + s + ' = ' + n + '（人）'] };
    }
    if (lv === 5) {
      for (;;) {
        const d = [[0, 1, 2].map(() => int(r, 2, 9)), [0, 1, 2].map(() => int(r, 2, 9))], s = [0, 1, 2].map(i => d[0][i] + d[1][i]);
        if (!uniqMax(s) || uniqMax(d[0]) && d[0].indexOf(Math.max.apply(null, d[0])) === s.indexOf(Math.max.apply(null, s))) continue;      // 只看星期六会选错，要两天合起来
        const b = s.indexOf(Math.max.apply(null, s));
        return { mode: 'top', K: 3, data: d, ans: b,
          story: '两天的投票都在表里<small>两天<b>合起来</b>，哪个节目票最多？<br>点它，让它压轴</small>', say: '两天的投票都在表里。两天合起来，哪个节目票最多？点它，让它最后一个演。',
          hint: '每个节目把<b>星期六和星期日</b>加起来，再比一比。', work: [s.map((v, i) => KINDS[i] + ' ' + d[0][i] + '+' + d[1][i] + '=' + v).join('，'), '最多的是' + KINDS[b] + '，' + s[b] + ' 票'] };
      }
    }
    if (lv === 6 && r() < 0.35) {
      const d = [[0, 1, 2].map(() => int(r, 2, 12)), [0, 1, 2].map(() => int(r, 2, 12))], day = int(r, 0, 1), i = int(r, 0, 2), v = d[day], t = v[0] + v[1] + v[2], o2 = [0, 1, 2].filter(j => j !== i), s = v[o2[0]] + v[o2[1]];
      return { mode: 'ask', hide: [day, i], K: 3, data: d, ans: v[i], field: '票',
        story: '<b>' + DAYS[day] + '</b>一共 <b>' + t + '</b> 人投票<small>表里有一格被雨淋湿了<br>' + KINDS[i] + '那一格是几票？</small>', say: DAYS[day] + '一共有' + t + '人投票，可表里' + KINDS[i] + '那一格被雨淋湿了，看不清。它是几票？',
        hint: '一共的票数，减去<b>看得清</b>的两格。', work: [v[o2[0]] + ' + ' + v[o2[1]] + ' = ' + s + '（票）', t + ' − ' + s + ' = ' + v[i] + '（票）'] };
    }
    if (lv === 6) {
      const d = [[0, 1, 2].map(() => int(r, 2, 12)), [0, 1, 2].map(() => int(r, 2, 12))], day = int(r, 0, 1), v = d[day], t = v[0] + v[1] + v[2];
      return { mode: 'ask', K: 3, data: d, ans: t, field: '人',
        story: '看复式统计表<small><b>' + DAYS[day] + '</b>一共有几人投票？</small>', say: '看统计表。' + DAYS[day] + '一共有几人投票？',
        hint: '只看' + DAYS[day] + '那一行，把三个节目<b>加起来</b>。', work: [v[0] + ' + ' + v[1] + ' = ' + (v[0] + v[1]) + '（人）', (v[0] + v[1]) + ' + ' + v[2] + ' = ' + t + '（人）'] };
    }
    if (r() < 0.4) {
      /* 三天的复式统计表，数大一点 */
      for (;;) {
        const d = [0, 1, 2].map(() => [0, 1, 2].map(() => int(r, 8, 35))), a = int(r, 0, 2), b = (a + 1 + int(r, 0, 1)) % 3;
        const sa = d[0][a] + d[1][a] + d[2][a], sb = d[0][b] + d[1][b] + d[2][b];
        if (sa <= sb) continue;
        return { mode: 'ask', rows: ['星期五', '星期六', '星期日'], K: 3, data: d, ans: sa - sb, field: '票',
          story: '三天的投票<small>三天合起来，<b>' + KINDS[a] + '</b>比<b>' + KINDS[b] + '</b>多几票？</small>', say: '星期五到星期日三天都投了票。三天合起来，' + KINDS[a] + '比' + KINDS[b] + '多几票？',
          hint: '先竖着把一个节目<b>三天加起来</b>，另一个也一样，再相减。', work: [d[0][a] + ' + ' + d[1][a] + ' + ' + d[2][a] + ' = ' + sa + '（票，' + KINDS[a] + '）', d[0][b] + ' + ' + d[1][b] + ' + ' + d[2][b] + ' = ' + sb + '（票，' + KINDS[b] + '）', sa + ' − ' + sb + ' = ' + (sa - sb) + '（票）'] };
      }
    }
    for (;;) {
      const d = [[0, 1, 2].map(() => int(r, 2, 15)), [0, 1, 2].map(() => int(r, 2, 15))], a = int(r, 0, 2), b = (a + 1 + int(r, 0, 1)) % 3;
      const sa = d[0][a] + d[1][a], sb = d[0][b] + d[1][b];
      if (sa <= sb) continue;
      return { mode: 'ask', K: 3, data: d, ans: sa - sb, field: '票',
        story: '两天合起来<small><b>' + KINDS[a] + '</b>比<b>' + KINDS[b] + '</b>多几票？</small>', say: '两天合起来，' + KINDS[a] + '比' + KINDS[b] + '多几票？',
        hint: '先分别算两个节目<b>两天一共</b>几票，再相减。', work: [d[0][a] + ' + ' + d[1][a] + ' = ' + sa + '（票，' + KINDS[a] + '）', d[0][b] + ' + ' + d[1][b] + ' = ' + sb + '（票，' + KINDS[b] + '）', sa + ' − ' + sb + ' = ' + (sa - sb) + '（票）'] };
    }
  }
  function judgeVote(o, a) {
    if (o.mode === 'count' || o.mode === 'band') { const flat = [].concat.apply([], o.data); a = a || []; return flat.every((v, i) => a[i] === v) ? { ok: true } : { ok: false, why: flat.some((v, i) => (a[i] || 0) > 0) ? 'count' : 'empty' }; }
    if (o.mode === 'top') return a == null ? { ok: false, why: 'empty' } : a === o.ans ? { ok: true } : { ok: false, why: 'top' };
    return a === o.ans ? { ok: true } : { ok: false, why: !a ? 'empty' : a < o.ans ? 'less' : 'more' };
  }
  const voteAnswer = o => o.mode === 'count' || o.mode === 'band' ? [].concat.apply([], o.data) : o.ans;
  const voteTips = o => o.mode === 'band' ? ['先看身高在<b>哪一段</b>：119 及以下、120—129、130—139、140 及以上。', '一张一张看，看过的点一下做记号，再数每一段有几人。'] : o.mode === 'count' ? (o.tally ? ['一个「<b>正</b>」字是 <b>5</b> 票，再数零散的笔画。', '先数完整的「正」字，几个 5，再加剩下的。'] : ['一种一种数，数过的可以点一下做记号。', o.data.length > 1 ? '星期六和星期日<b>分开</b>数，各填一行。' : '数完一种，就填进表里。'])
    : ['', ''];
  const voteLearn = o => o.mode === 'band' ? '先把数据<b>分成几段</b>，再数每段有几个，就能看出大多数人在哪一段。' : o.mode === 'count' ? (o.data.length > 1 ? '两天的数据放在一张表里，就是<b>复式统计表</b>，比一比更方便。' : o.tally ? '画「正」字记票，一个正字 5 票，数得又快又准。' : '把票一种一种数好填进表里，就是<b>整理数据</b>。') : '';

  /* ───────── 汇总 ───────── */
  const GEN = { garden, share, code, route, calendar, decimal, mirror, vote };
  const JUDGE = { garden: judgeGarden, share: judgeShare, code: judgeCode, route: judgeRoute, calendar: judgeCal, decimal: judgeDec, mirror: judgeMirror, vote: judgeVote };
  const ANSWER = { garden: o => o.sol, share: o => ({ per: o.q, left: o.rem }), code: o => o.code, route: o => o.best, calendar: o => o.ans, decimal: o => o.ans, mirror: mirrorAnswer, vote: voteAnswer };
  const TIPS = { garden: gardenTips, share: shareTips, code: codeTips, route: routeTips, calendar: calTips, decimal: decTips, mirror: mirrorTips, vote: voteTips };
  const LEARN = { garden: gardenLearn, share: shareLearn, code: codeLearn, route: routeLearn, calendar: calLearn, decimal: decLearn, mirror: mirrorLearn, vote: voteLearn };
  function gen(act, lv, r) { lv = Math.max(1, Math.min(MAX[act], lv)); const o = GEN[act](lv, r); o.lv = lv; return o; }
  return {
    MAX, STEPS, steps, gen, HALF, HALFN, KINDS, DAYS, BANDS, band, WEEK, GW, GH, daysIn, wday, isLeap, lenTx, dec, dec2, tm, gardenFits, gardenWant, shareWant, mirrorWant, SH, AXL, AXN, MOVES, DIRN,
    judge: (act, o, a) => JUDGE[act](o, a), answer: (act, o) => ANSWER[act](o), tips: (act, o) => TIPS[act](o), learn: (act, o) => LEARN[act](o)
  };
});
