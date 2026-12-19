/* 彩虹谷 · 其余居民的分步制作：备料这一步的数学，和每件事的流程表（画面在 work.js）
 * 备料：小卡片写着“做 1 件要几样材料、各几个”，这一单要做 n 件，每样材料数够 n 份。
 *   第 1 级：一样材料 × 2            （表内乘法，1 步）
 *   第 2 级：两样材料 × 2 或 3       （表内乘法，每样 1 步）
 *   第 3 级：两样材料 × 3–4，有一样是 10、11、12（两位数乘一位数，不进位）
 *   第 4 级：有一样是两位数（会进位），篮子里已经有一些，还要再拿几个（先乘，再减：2 步）
 * 隔一单才动脑：不动脑的那一单，数已经写好，只要按一下装进篮子。动脑的那一单，后面的原玩法降一级（work.js）。
 */
(function (root) {
  'use strict';
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const MAX = 4;

  /* 材料：[图标, 名字, 量词, 小数目, 大数目] */
  const M = {
    berry: ['berry', '草莓', '颗', [3, 4, 5], [12, 14, 15]], mint: ['leaf', '薄荷叶', '片', [2, 3], [10, 12]],
    bulb: ['bulb', '小灯泡', '个', [4, 5, 6], [12, 15, 16]], hook: ['hook', '挂钩', '个', [2, 3], [10, 11]],
    shell: ['shell', '月光贝', '颗', [3, 4], [11, 12, 13]], bead: ['bead', '小珠子', '颗', [5, 6, 8], [15, 16, 18]],
    cloth: ['cloth', '花布', '块', [2, 3], [10, 12]], button: ['button', '纽扣', '颗', [4, 5, 6], [12, 14, 16]],
    card: ['card', '卡纸', '张', [2, 3], [10, 12]], sticker: ['sticker', '贴纸', '张', [4, 5, 6], [12, 15]],
    pin: ['pin', '别针', '个', [2, 3], [10, 12]], gem: ['gem', '小水钻', '颗', [3, 4, 5], [12, 13, 14]],
    tag: ['tag', '小吊牌', '张', [3, 4], [10, 12]], cord: ['cord', '彩绳', '根', [2, 3], [11, 12]],
    bread: ['bread', '面包', '个', [3, 4, 5], [12, 15, 16]], jam: ['jam', '果酱', '瓶', [2, 3], [10, 12]],
    apple: ['apple', '苹果', '个', [4, 5, 6], [12, 14, 15]], egg: ['egg', '鸡蛋', '个', [3, 4, 6], [10, 12]],
    crate: ['box', '货箱', '箱', [2, 3, 4], [10, 12]], pumpkin: ['pumpkin', '南瓜', '个', [2, 3], [11, 12]],
    stone: ['stone', '小石块', '块', [4, 5, 6], [12, 15, 16]], banana: ['banana', '香蕉', '根', [3, 4], [10, 12]],
    stake: ['stake', '木桩', '根', [4, 6], [12, 14, 16]], sprout: ['sprout', '花苗', '棵', [3, 4, 5], [10, 12, 15]],
    seed: ['seed', '花种', '颗', [5, 6, 8], [15, 16, 18]], ribbon: ['ribbon', '丝带', '根', [2, 3], [10, 12]],
    brick: ['brick', '花砖', '块', [4, 6], [12, 15, 16]], pebble: ['pebble', '小石子', '颗', [5, 6, 8], [14, 15, 18]],
    env: ['letter', '信封', '个', [3, 4, 5], [12, 15]], stamp: ['stamp', '邮票', '张', [2, 3, 4], [10, 12, 14]],
    tile: ['tile', '地砖', '块', [4, 6, 8], [12, 16, 18]], glue: ['glue', '胶水', '桶', [2, 3], [10, 11]],
    page: ['page', '日历纸', '张', [3, 4], [10, 12]], tack: ['tack', '图钉', '个', [2, 4], [12, 14, 16]],
    dew: ['dew', '星光露', '滴', [2, 3], [10, 12]], tape: ['ribbon', '缎带', '段', [3, 4], [11, 12, 15]],
    fab: ['cloth', '彩布', '块', [3, 4], [12, 15]], rope: ['cord', '绳子', '段', [2, 3], [10, 12]],
    ballot: ['ticket', '选票', '张', [4, 5, 6], [12, 15, 16]], pencil: ['pencil', '铅笔', '支', [2, 3], [10, 12]],
    pole: ['pole', '竹竿', '根', [3, 4], [10, 12]], twine: ['cord', '麻绳', '段', [2, 4], [12, 14]],
    cross: ['cross', '十字卡', '个', [4, 8], [12, 16]], fresh: ['flower', '鲜花', '朵', [3, 4, 5], [10, 12]], band: ['ribbon', '丝带', '根', [1], [1]],
    face: ['card', '卡纸', '张', [6], [6]], ring: ['ring', '装订圈', '个', [2, 3, 4], [10, 12]], fest: ['sticker', '节日贴纸', '张', [2, 3, 4], [10, 12]], clip: ['clip', '小夹子', '个', [3, 4], [10, 12]]
  };

  /* 每件事：在哪里做、做一件叫什么、要哪两样材料、前后两步动手做什么
   *   pieces：一下一下点，把东西一个个放上去      rub：在上面画圈（擦、搅、揉、卷）      hold：按住不放，慢慢满（浇水、染色、推车）
   *   before 在原来的玩法前，after 在后面 */
  const JOBS = {
    berries: { place: 'bakery', one: '盒', verb: '装', mats: ['berry', 'mint'], before: { t: 'hold', n: '洗草莓', art: 'basin', fill: '#9fd8ff', say: '按住水龙头，把草莓洗干净' }, after: { t: 'rub', n: '系蝴蝶结', art: 'gift', say: '在礼盒上画圈，系个蝴蝶结' } },
    lamps: { place: 'bakery', one: '串', mats: ['bulb', 'hook'], before: { t: 'pieces', n: '装灯泡', base: 'string', piece: 'bulb', k: 7, say: '点一下，装上一个灯泡' }, after: { t: 'hold', n: '通电点亮', art: 'switch', fill: '#ffd166', say: '按住开关，让彩灯亮起来' } },
    bracelet: { place: 'workshop', one: '条', mats: ['shell', 'bead'], before: { t: 'rub', n: '擦亮贝壳', art: 'shell', say: '在贝壳上画圈，把它擦得亮晶晶' }, after: { t: 'pieces', n: '装进礼盒', base: 'box', piece: 'gem', k: 6, say: '点一下，在礼盒里撒一颗小水钻' } },
    dress: { place: 'workshop', one: '条', mats: ['cloth', 'button'], before: { t: 'pieces', n: '缝扣子', base: 'shirt', piece: 'button', k: 5, say: '点一下，缝上一颗扣子' }, after: { t: 'rub', n: '熨一熨', art: 'iron', say: '画圈熨一熨，裙子就平平整整' } },
    nets: { place: 'workshop', one: '个', mats: ['face', 'sticker'], before: { t: 'rub', n: '压折痕', art: 'card', say: '沿着虚线画圈压一压，好折' }, after: { t: 'pieces', n: '贴贴纸', base: 'cube', piece: 'sticker', k: 5, say: '点一下，贴上一张贴纸' } },
    pins: { place: 'workshop', one: '盒', mats: ['pin', 'gem'], before: { t: 'hold', n: '涂颜色', art: 'paint', fill: '#ff8fab', say: '按住刷子，给胸针涂上颜色' }, after: { t: 'pieces', n: '装进小盒', base: 'tray', piece: 'pin', k: 6, say: '点一下，放好一枚胸针' } },
    tags: { place: 'workshop', one: '组', mats: ['tag', 'cord'], before: { t: 'pieces', n: '打孔', base: 'tags', piece: 'hole', k: 6, say: '点一下，打一个小孔' }, after: { t: 'rub', n: '系上彩绳', art: 'tag', say: '画圈把彩绳绕上去' } },
    post: { place: 'market', one: '筐', verb: '装', mats: ['bread', 'jam'], before: { t: 'pieces', n: '装竹筐', base: 'basket', piece: 'bread', k: 6, say: '点一下，把面包放进竹筐' }, after: { t: 'hold', n: '推车出发', art: 'cart', fill: '#ffb86b', say: '按住，推着小车往前走' } },
    count: { place: 'market', one: '份', mats: ['apple', 'egg'], before: { t: 'pieces', n: '摆货', base: 'shelf', piece: 'apple', k: 8, say: '点一下，把苹果摆上货架' }, after: { t: 'rub', n: '擦柜台', art: 'counter', say: '画圈把柜台擦干净' } },
    load: { place: 'market', one: '车', verb: '装', mats: ['crate', 'pumpkin'], before: { t: 'pieces', n: '搬箱子', base: 'truck', piece: 'box', k: 6, say: '点一下，搬一箱上车' }, after: { t: 'hold', n: '开车送货', art: 'truck', fill: '#7fd0f5', say: '按住油门，小卡车开起来' } },
    weigh: { place: 'market', one: '次', verb: '称', mats: ['stone', 'banana'], before: { t: 'hold', n: '放水进池', art: 'pool', fill: '#7fc4ff', say: '按住，往池子里放水' }, after: { t: 'pieces', n: '喂小象', base: 'trough', piece: 'banana', k: 5, say: '点一下，给小象一根香蕉' } },
    fence: { place: 'garden', one: '圃', mats: ['stake', 'sprout'], before: { t: 'rub', n: '翻土', art: 'soil', say: '在土上画圈，把土翻松' }, after: { t: 'hold', n: '浇水', art: 'can', fill: '#7fc4ff', say: '按住水壶，给花苗浇水' } },
    split: { place: 'garden', one: '束', mats: ['fresh', 'band'], before: { t: 'pieces', n: '摆花盆', base: 'bench', piece: 'pot', k: 6, say: '点一下，摆好一个花盆' }, after: { t: 'rub', n: '扎花束', art: 'bouquet', say: '画圈把丝带绕在花束上' } },
    bed: { place: 'garden', one: '个', mats: ['brick', 'pebble'], before: { t: 'rub', n: '铲平土地', art: 'soil', say: '画圈把土铲平' }, after: { t: 'pieces', n: '种花', base: 'bed', piece: 'flower', k: 7, say: '点一下，种上一朵花' } },
    stamp: { place: 'post', one: '捆', verb: '扎', mats: ['env', 'stamp'], before: { t: 'pieces', n: '分信', base: 'slots', piece: 'letter', k: 8, say: '点一下，把一封信放进格子' }, after: { t: 'pieces', n: '盖邮戳', base: 'letters', piece: 'mark', k: 5, say: '点一下，盖一个邮戳' } },
    floor: { place: 'post', one: '片', verb: '铺', mats: ['tile', 'cross'], before: { t: 'rub', n: '扫地', art: 'broom', say: '画圈把地扫干净' }, after: { t: 'pieces', n: '铺地砖', base: 'floor', piece: 'tile', k: 8, say: '点一下，铺上一块地砖' } },
    days: { place: 'tower', one: '本', mats: ['ring', 'fest'], before: { t: 'rub', n: '擦钟面', art: 'clock', say: '画圈把大钟擦亮' }, after: { t: 'hold', n: '敲钟', art: 'bell', fill: '#ffd166', say: '按住拉绳，当——当——' } },
    tape: { place: 'tower', one: '卷', mats: ['dew', 'tape'], before: { t: 'hold', n: '染缎带', art: 'dye', fill: '#c79bff', say: '按住，把缎带泡进星光露里' }, after: { t: 'rub', n: '卷缎带', art: 'roll', say: '画圈把缎带卷起来' } },
    flags: { place: 'stage', one: '串', mats: ['fab', 'clip'], before: { t: 'pieces', n: '挂三角旗', base: 'line', piece: 'flag', k: 7, say: '点一下，挂上一面小旗' }, after: { t: 'hold', n: '升起彩旗', art: 'pulley', fill: '#ff8fab', say: '按住，把彩旗升上去' } },
    poll: { place: 'stage', one: '组', mats: ['ballot', 'pencil'], before: { t: 'pieces', n: '发选票', base: 'seats', piece: 'ticket', k: 7, say: '点一下，发一张选票' }, after: { t: 'hold', n: '拉开幕布', art: 'curtain', fill: '#ff6b81', say: '按住，拉开舞台的幕布' } },
    poles: { place: 'stage', one: '架', mats: ['pole', 'twine'], before: { t: 'rub', n: '磨光竹竿', art: 'pole', say: '画圈把竹竿磨光滑' }, after: { t: 'pieces', n: '挂小灯', base: 'frame', piece: 'bulb', k: 6, say: '点一下，在架子上挂一盏小灯' } }
  };

  function prep(lv, r, jobId) {
    const J = JOBS[jobId], mats = J.mats.map(k => M[k]);
    lv = Math.max(1, Math.min(MAX, lv));
    const o = prep0(lv, r, J, mats);
    o.one = J.one; o.verb = J.verb || '做';
    return o;
  }
  function prep0(lv, r, J, mats) {
    if (lv === 1) { const m = mats[0], per = pick(r, m[3]), n = 2; return { lv, n, rows: [{ id: J.mats[0], ic: m[0], name: m[1], u: m[2], per, have: 0, target: per * n }], steps: 1 }; }
    if (lv === 2) { const n = pick(r, [2, 3]); return { lv, n, rows: J.mats.map((k, i) => ({ id: k, ic: mats[i][0], name: mats[i][1], u: mats[i][2], per: pick(r, mats[i][3]), have: 0 })).map(x => Object.assign(x, { target: x.per * n })), steps: 1 }; }
    const n = int(r, 3, 4), can = mats.map((m, i) => Math.max.apply(null, m[4]) >= 10 ? i : -1).filter(i => i >= 0), big = pick(r, can);
    const rows = J.mats.map((k, i) => { const m = mats[i], per = i === big && lv === 3 ? pick(r, [10, 11, 12]) : pick(r, i === big ? m[4] : m[3]); return { id: k, ic: m[0], name: m[1], u: m[2], per, have: 0, target: per * n }; });
    if (lv === 4) { const x = rows[big]; x.have = int(r, 2, Math.min(9, x.per * n - 5)); x.target = x.per * n - x.have; }
    return { lv, n, rows, steps: lv === 4 ? 2 : 1 };
  }
  const judgeRow = (row, v) => !v ? 'empty' : v === row.target ? 'ok' : v < row.target ? 'less' : 'more';
  function tips(o, row) {
    return [row.name + '：' + o.verb + ' 1 ' + o.one + '要 ' + row.per + ' ' + row.u + '，' + o.verb + ' ' + o.n + ' ' + o.one + '就要 ' + o.n + ' 个 ' + row.per + '。' + (row.have ? '<br>篮子里已经有 ' + row.have + ' ' + row.u + '，先算一共要几' + row.u + '，再减掉。' : ''),
      row.per + ' × ' + o.n + ' = ' + row.per * o.n + (row.have ? '，' + row.per * o.n + ' − ' + row.have + ' = ' + row.target : '') + '，要拿 <b>' + row.target + '</b> ' + row.u + '。'];
  }
  const learn = o => o.rows.map(x => x.name + ' ' + x.per + ' × ' + o.n + ' = ' + x.per * o.n + (x.have ? '，再拿 ' + x.per * o.n + ' − ' + x.have + ' = ' + x.target : '') + '（' + x.u + '）').join('<br>');

  root.WorkRules = { MAX, M, JOBS, prep, judgeRow, tips, learn };
})(typeof window !== 'undefined' ? window : globalThis);
