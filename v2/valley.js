/* 彩虹谷 · 画面：开场、山谷地图、居民、背包、一起做、摆摊、布置、睡觉
 * 一圈玩法：采集 → 和居民一起做（数学在这里）→ 送礼 / 完成心愿 / 摆摊卖 → 好感和金币 → 找回彩虹、布置山谷
 */
(function () {
  'use strict';
  const { h, sfx, bunny, dialog, toast, flyup, CAST } = App;
  const { ITEMS, JOBS, RES, ORDER, SPOTS, DECOR, COLORS, COLOR_NAMES } = V;
  const icon = (k, px) => Art.item(k, px || 44);
  const named = k => '<span class="it">' + icon(k, 30) + '</span>' + ITEMS[k].n;
  const tx = s => s.replace(/\{(\w+)\}/g, (_, k) => named(k));             // 对话里写 {berry}，画面上就是小图加名字
  /* 主角：自己选小动物、自己起名字（不填就叫派派） */
  const me = App.me = () => (App.S && App.S.heroName) || '派派';
  const spName = () => (window.HERO_SP[App.S.hero] || { n: '兔' }).n;
  CAST.bun.n = '派派';
  const syncName = () => { CAST.bun.n = me(); };
  ['sheep', 'otter', 'owl', 'deer'].forEach(id => { CAST[id] = CAST[id] || { n: RES[id].n, e: RES[id].e }; });
  ['bear', 'fox', 'pig', 'cat', 'sheep', 'otter', 'owl', 'deer', 'cow', 'chick', 'panda'].forEach(id => { CAST[id].art = Art.res(id, 84); if (RES[id]) CAST[id].n = RES[id].n; });
  ORDER.forEach(id => { const r = RES[id]; Object.keys(r.story).forEach(k => r.story[k].forEach(l => { l.t = tx(l.t); })); r.wish.after.forEach(l => { l.t = tx(l.t); });
    if (r.boat) [...Object.values(r.boat.story || {}), r.boat.after || [], r.boat.afterAll || []].forEach(ls => ls.forEach(l => { l.t = tx(l.t); })); });

  /* 数学玩法在这款游戏里的出题办法和升级节奏：做好 2 次就难一级 */
  /* 河对岸的玩法（far.js）和第一幕的玩法（quests.js）用同一套：做好 1 次就难一级 */
  const QX = {
    MAX: Object.assign({}, Quests.MAX, Far.MAX, Up.MAX, Down.MAX),
    gen: (a, lv, r) => Far.MAX[a] ? Far.gen(a, lv, r) : Up.MAX[a] ? Up.gen(a, lv, r) : Down.MAX[a] ? Down.gen(a, lv, r) : Quests.genAt(a, lv, r),
    stepsAt: (a, lv) => Far.MAX[a] ? Far.steps(a, lv) : Up.MAX[a] ? Up.steps(a, lv) : Down.MAX[a] ? Down.steps(a, lv) : Quests.stepsAt(a, lv)
  };
  App.playOpt = actId => ({ gen: r => {
    const p = App.preOrder; if (p && p.act === actId) { App.preOrder = null; return p.o; }   // 分步制作里事先定好的订单（面包：磨多少面粉就称多少）
    return QX.gen(actId, App.S.lv[actId], r);
  }, max: QX.MAX[actId], per: 1 });
  Object.defineProperty(App, 'roomTitle', { configurable: true, get: () => '🏠 ' + me() + '的小屋' });
  App.actMax = QX.MAX;
  /* 老存档里没有对岸的朋友：补上 */
  function fix() { const S = App.S; ORDER.forEach(id => { S.fr[id] = S.fr[id] || { p: 0, told: 0, chat: 0, wish: 0 }; }); S.area = S.area || 'near'; Object.keys(QX.MAX).forEach(a => { S.lv[a] = S.lv[a] || 1; S.prog[a] = S.prog[a] || 0; }); }
  const areaOf = id => RES[id].area || 'near';

  /* ── 背包、好感 ── */
  const have = id => App.S.bag[id] || 0;
  const add = (id, n) => { App.S.bag[id] = have(id) + n; if (App.S.bag[id] <= 0) delete App.S.bag[id]; };
  const enough = need => Object.keys(need).every(k => have(k) >= need[k]);
  const needHtml = (need, px) => Object.keys(need).map(k => '<span class="chip2 ' + (have(k) >= need[k] ? 'ok' : 'no') + '" title="' + ITEMS[k].n + '">' + icon(k, px || 26) + '<b>' + Math.min(have(k), need[k]) + '/' + need[k] + '</b></span>').join('');
  /* 数和单位不拆开（左卡、小发现）：“<b>20</b> 平方米”整体包起来 */
  const WORDS = /(草莓酱|草莓|两位数|三位数|四位数|有多重|有多长|几个角|几封|几个|一条|射线|线段|直线|长方形|正方形|平行四边形|三角形|多少钱|几分之几)(?![^<]*>)/g;
  App.nwrap = html => String(html).replace(/^((?:[^<]|<b>[^<]*<\/b>)+)<small>/, '<span class="st">$1</span><small>').replace(/(🪙\s?<b>\d+<\/b>)/g, '<span class="nw">$1</span>').replace(WORDS, '<span class="nw">$1</span>').replace(/((?:<b>)?\d+(?:\.\d+)?(?:<\/b>)?\s?)(平方分米|平方厘米|平方米|千克|千米|厘米|毫米|分米|小时|分钟|米|克|吨|元|束|封|票|天|个|人|块|颗|盒)/g, '<span class="nw">$1$2</span>');
  const hearts = id => Rules.heartsOf(App.S.fr[id].p);
  /* S.boat：桥还没修好就坐小船去了对岸（开头直接选下册，或中途坐船）。这时颜色不再按顺序回来：
   * 彩虹谷这边按这边实现了几个心愿算，对岸那边从 3 算起，两边互不耽误 */
  const has = i => App.S.boat ? !!App.S.fr[ORDER[i]].wish : i < App.S.colors;                 // 第 i 种颜色回来了没有
  const countIn = (a, b) => { let n = 0; for (let i = a; i < b; i++) if (has(i)) n++; return n; };
  const nearN = () => countIn(0, 3), farN = () => countIn(3, 7), total = () => countIn(0, 7);
  const lvOf = area => App.S.boat && area !== 'far' ? nearN() : App.S.colors;
  const here = id => lvOf(areaOf(id)) >= RES[id].from;
  const spotOpen = sp => lvOf(sp.area || 'near') >= sp.from;
  const bridgeOk = () => has(2);                                                              // 猪大叔的心愿就是修桥
  const farOpen = () => bridgeOk() || !!App.S.boat;
  /* 坐船先到对岸时，有几句话要换个说法 */
  const alt = id => (App.S.boat && RES[id].boat) || {};
  const storyOf = (id, lv) => (alt(id).story || {})[lv] || RES[id].story[lv];
  const afterOf = id => (total() < 7 ? alt(id).after : alt(id).afterAll) || RES[id].wish.after;
  const opensOf = id => (total() < 7 ? alt(id).opens : alt(id).opensAll) || RES[id].wish.opens || [];
  const pretty = () => App.S.decor.reduce((a, d) => a + (DECOR.find(x => x.id === d.id) || { p: 0 }).p, 0);
  const heartRow = (n, max) => { let s = ''; for (let i = 0; i < (max || 5); i++) s += '<span class="hrt v-hrt' + (i < n ? ' on' : '') + '">♥</span>'; return s; };
  const veilOff = () => App.stage.querySelectorAll('.veil').forEach(v => v.remove());
  /* 自己的弹窗：标题、内容、几个按钮（不会多出一个“好的”） */
  function modal(title, content, btns, cls) {
    const veil = h('div', { class: 'veil' + (cls ? ' ' + cls : '') },
      h('div', { class: 'sheet' }, title ? h('h2', { html: title }) : null, content,
        h('div', { class: 'mbtns' }, (btns || [['好的', null, 1]]).map(b => h('button', { class: 'btn' + (b[2] ? ' primary' : ''), 'data-ok': b[2] ? '1' : null, onclick: () => { veil.remove(); if (b[1]) b[1](); } }, b[0])))));
    veil.addEventListener('click', e => { if (e.target === veil && !cls) veil.remove(); });
    App.stage.append(veil);
    return veil;
  }

  /* ───── 开场 ───── */
  App.screens.intro = function () {
    const S = App.S;
    syncName();
    if (!S.heroOk) { App.go('pick', { next: 'intro' }); return; }
    const el = h('div', { class: 'screen' });
    const bits = COLORS.map((c, i) => '<div class="em v-bit" style="left:' + (30 + (i * 41) % 250) + 'px;top:' + (170 + (i * 67) % 210) + 'px;background:' + c + ';animation-delay:' + (-i * 0.4) + 's"></div>').join('');
    el.innerHTML = '<div class="comic">' +
      '<div class="panel p1"><div class="rain"></div><div class="em" style="left:92px;top:40px;font-size:120px;filter:grayscale(1) opacity(.7)">🌈</div>' + bits +
      '<div class="em" style="left:40px;top:60px;font-size:60px;animation:flash 3s infinite">⚡</div><div class="txt">一场大风暴<br>把彩虹吹成了七块</div></div>' +
      '<div class="panel p2"><div class="em v-grey" style="left:30px;top:150px">' + Art.tent(130) + '</div><div class="em v-grey" style="left:170px;top:210px">' + Art.tree('round', 110) + '</div>' +
      '<div class="em v-grey" style="left:70px;top:270px">' + Art.res('bear', 92) + '</div><div class="em" style="left:210px;top:160px;font-size:44px">💤</div>' +
      '<div class="txt">山谷没了颜色<br>大家都躲在家里</div></div>' +
      '<div class="panel p3"><div class="raysm"></div><div class="em" style="left:226px;top:26px;font-size:70px;filter:drop-shadow(0 0 24px rgba(255,217,125,1))">☀️</div>' +
      '<div class="bunwrap" style="left:44px;top:250px">' + bunny({ w: 140, cls: 'jumper' }) + '</div>' +
      '<div class="em" style="left:196px;top:330px;animation:bob 2.2s ease-in-out infinite .5s">' + Art.res('cat', 80) + '</div>' +
      '<div class="em" style="left:20px;top:130px;font-size:34px;animation:twinkle 2s infinite">✨</div>' +
      '<div class="txt">小' + spName() + me() + '来了！<br>交朋友，找回七种颜色</div></div></div>';
    el.append(h('div', { class: 'comicbar' },
      h('button', { class: 'btn primary', style: 'font-size:26px;padding:16px 44px', 'data-start': '1', onclick: () => App.go('where') }, '出发 ▸')));
    App.stage.append(el);
  };


  /* ───── 返回按钮：原来是圆圈里一个小三角，换成拾字岛那样的胶囊按钮（箭头 + "返回"） ───── */
  const BACK_SVG = '<span class="bk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" fill="none" stroke="#6b4650" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.5 5 L7.5 12 L14.5 19" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  const prettyBack = root => root.querySelectorAll('button.round:not([data-pretty])').forEach(b => {
    if (b.textContent.trim() !== '◂') return;
    b.dataset.pretty = '1'; b.classList.add('v-back'); b.setAttribute('aria-label', '返回'); b.innerHTML = BACK_SVG + '<span>返回</span>';
  });
  const stageEl = document.getElementById('stage');
  if (stageEl) new MutationObserver(() => { prettyBack(stageEl); requestAnimationFrame(() => prettyBack(stageEl)); }).observe(stageEl, { childList: true });

  /* ───── 选小伙伴、起名字 ───── */
  App.screens.pick = function (arg) {
    const S = App.S, next = (arg && arg.next) || 'map';
    let sp = S.hero || 'bun';
    const el = h('div', { class: 'screen v-pick' });
    const KINDS = [['bun', '小兔'], ['sheep', '小羊'], ['cat', '小猫'], ['dog', '小狗']];
    const clean = s => (s || '').replace(/[<>&"'`\\\s]/g, '').slice(0, 6);
    const inp = h('input', { class: 'hp-name', maxlength: '6', placeholder: '派派', value: S.heroName && S.heroName !== '派派' ? S.heroName : '', 'aria-label': '给它起个名字' });
    const row = h('div', { class: 'hp-row' });
    const paint = () => {
      row.innerHTML = '';
      KINDS.forEach(([k, n]) => row.append(h('button', { class: 'hp-one' + (k === sp ? ' on' : ''), 'data-hero': k, onclick: () => { sp = k; sfx.pop(); paint(); } },
        h('div', { class: 'hp-ch', html: bunny({ w: 180, sp: k, cls: k === sp ? 'jumper' : '' }) }), h('div', { class: 'hp-cake' }), h('div', { class: 'hp-tag' }, n))));
    };
    const go = () => {
      S.hero = sp; S.heroName = clean(inp.value) || '派派'; S.heroOk = true; syncName(); App.save(); sfx.good(); App.go(next);
    };
    const NAMES = ['派派', '糖糖', '豆豆', '团团', '星星', '果果'];
    const chips = h('div', { class: 'hp-chips' }, ...NAMES.map(n => h('button', { class: 'hp-chip', 'data-name': n, onclick: () => { inp.value = n === '派派' ? '' : n; inp.placeholder = '派派'; sfx.pop(); mark(); } }, n)));
    const mark = () => chips.querySelectorAll('.hp-chip').forEach(c => c.classList.toggle('on', (clean(inp.value) || '派派') === c.dataset.name));
    inp.addEventListener('input', mark);
    const FLAGS = ['#ff8fab', '#ffd97d', '#8fd6a6', '#9cc9ff', '#c9b3f5'];
    const flags = '<svg class="hp-flags" width="784" height="70" viewBox="0 0 784 70" aria-hidden="true"><path d="M0 8 Q392 46 784 8" fill="none" stroke="#c9a0b0" stroke-width="2"/>' +
      Array.from({ length: 17 }, (_, i) => { const x = 22 + i * 46, y = 8 + 38 * (1 - Math.pow((x - 392) / 392, 2)) * 0.97; return '<path d="M' + (x - 14) + ' ' + y.toFixed(1) + ' L' + (x + 14) + ' ' + y.toFixed(1) + ' L' + x + ' ' + (y + 30).toFixed(1) + 'z" fill="' + FLAGS[i % 5] + '" stroke="#6b4650" stroke-width="2" stroke-linejoin="round"/>'; }).join('') + '</svg>';
    el.append(h('div', { class: 'hp-curtain l' }), h('div', { class: 'hp-curtain r' }), h('div', { class: 'hp-lights' }), h('div', { class: 'hp-flagwrap', html: flags }),
      h('div', { class: 'hp-top' }, h('div', { class: 'hp-q' }, '选一个小伙伴，陪你去彩虹谷'),
        h('div', { class: 'hp-in' }, h('span', {}, '给它起个名字'), inp, h('button', { class: 'btn primary hp-go', 'data-pick-go': '1', onclick: go }, '出发 ▸')), chips),
      row);
    if (S.heroOk && next === 'map') el.append(h('button', { class: 'round hp-back', onclick: () => App.go('map') }, '◂'));
    mark();
    paint();
    App.stage.append(el);
  };

  /* ───── 从哪里开始：彩虹谷（上册），或直接去河对岸（下册）───── */
  App.screens.where = function () {
    const S = App.S, el = h('div', { class: 'screen v-pick v-where' });
    const start = area => { S.step = 1; if (area === 'far') { S.boat = 1; S.focus = 'far'; S.colors = 3; S.area = 'far'; S.at = 'bridge'; } App.save(); sfx.good(); App.go('map'); };
    const card = (area, name, book, art, who, topics) => h('button', { class: 'wh-card ' + area, 'data-where': area, onclick: () => start(area) },
      h('div', { class: 'wh-pic', html: art }), h('div', { class: 'wh-n' }, name), h('div', { class: 'wh-b' }, book),
      h('div', { class: 'wh-who', html: who.map(k => Art.res(k, 62)).join('') }), h('div', { class: 'wh-t' }, topics), h('div', { class: 'btn primary wh-go' }, '从这里出发 ▸'));
    el.append(h('div', { class: 'hp-curtain l' }), h('div', { class: 'hp-curtain r' }),
      h('div', { class: 'wh-top' }, h('div', { class: 'hp-q' }, '想先去哪边找颜色？'), h('div', { class: 'wh-s' }, '另一边以后随时可以坐船过去')),
      h('div', { class: 'wh-row' }, card('near', '彩虹谷', '三年级上册', Art.tent(150), ['bear', 'fox', 'pig'], '分数 · 重量 · 长度 · 乘法'),
        card('far', '河对岸', '三年级下册', Art.garden(200), ['sheep', 'otter', 'owl', 'deer'], '除法 · 面积 · 小数 · 年月日')));
    App.stage.append(el);
  };

  /* ───── 山谷地图 ───── */
  const BOAT = w => '<svg width="' + w + '" height="' + Math.round(w * 0.8) + '" viewBox="0 0 100 80"><ellipse cx="50" cy="70" rx="44" ry="7" fill="#4f9fc8" opacity=".35"/><path d="M50 50 V8" stroke="#6b4650" stroke-width="4" stroke-linecap="round"/><path d="M54 10 Q84 24 80 44 H54z" fill="#fff" stroke="#6b4650" stroke-width="3" stroke-linejoin="round"/><path d="M46 18 Q28 28 28 44 H46z" fill="#ffd1de" stroke="#6b4650" stroke-width="3" stroke-linejoin="round"/><path d="M10 50 H90 Q86 70 70 72 H30 Q14 70 10 50z" fill="#e8b88a" stroke="#6b4650" stroke-width="3" stroke-linejoin="round"/><path d="M16 58 H84" stroke="#b9794c" stroke-width="3" stroke-linecap="round"/></svg>';
  /* 过河：她自己点按钮过去的，任务卡就先指那一边的事；要是任务卡正叫她过去拿东西，就不改 */
  function cross(to) {
    const S = App.S;
    if (S.boat) { const g = goal(); if (!((g.spot && (g.spot.area || 'near') === to) || (g.id && areaOf(g.id) === to))) S.focus = to; else S.focus = S.focus || to; }
    S.area = to; S.at = to === 'far' ? 'bridge' : 'home'; App.save(); sfx.pop(); App.go('map');
  }
  const HERO = { bridge: [812, 500], home: [486, 392], bear: [172, 368], fox: [672, 380], pig: [204, 604], stall: [548, 650], park: [716, 622] };
  let decorOn = false, decorPick = 'tulip', fresh = null;      // fresh：刚回来的那段彩虹，要播一次动画

  function house(x, y, o) { return houseRaw(x, y, o).replace(/(<svg[^>]*>)([\s\S]*)(<\/svg>)/, (m, a, b, c) => a + (window.VInk ? VInk(b, 2.2) : b) + c); }
  /* 三种不同的房子：面包房（条纹雨棚 + 橱窗 + 烟囱）、自己的家（圆顶花边屋）、手作屋（小塔楼 + 彩旗） */
  function houseKind(o) {
    const win = o.lit ? '#fff3b0' : '#cfe6f5', sh = '<ellipse cx="92" cy="152" rx="86" ry="8" fill="rgba(60,90,70,.22)"/>';
    const smoke = o.lit ? '<g class="smoke"><circle cx="136" cy="6" r="7" fill="#fff" opacity=".8"/><circle cx="144" cy="-4" r="5" fill="#fff" opacity=".6"/></g>' : '';
    const signAt = (dx, dy) => '<g transform="translate(' + dx + ' ' + dy + ')"><circle cx="90" cy="54" r="16" fill="#fff"/>' + o.sign + '</g>';
    if (o.kind === 'bake') {
      const awd = [[], []];      // 雨棚条纹合成两条路径（粉、白），少占元素
      for (let i = 0; i < 8; i++) { const x = 14 + i * 19; awd[i % 2].push('M' + x + ' 70 h19 v15 a9.5 9.5 0 0 1 -19 0z'); }
      const aw = '<path d="' + awd[0].join('') + '" fill="#ff8fab" class="ni"/><path d="' + awd[1].join('') + '" fill="#fff" stroke="#ffb3c6" stroke-width="1.6" class="ni"/>';
      return sh + '<path d="M126 54 V18 H122 a2 2 0 0 1 -2 -2 v-5 a2 2 0 0 1 2 -2 h24 a2 2 0 0 1 2 2 v5 a2 2 0 0 1 -2 2 H142 V54z" fill="#d98a6a"/>' + smoke +
        '<rect x="16" y="58" width="148" height="92" rx="8" fill="' + o.wall + '"/>' +
        '<path d="M6 62 L28 24 H152 L174 62 Q174 68 168 68 H12 Q6 68 6 62z" fill="#c58457"/><path d="M20 46 H160 M28 34 H152" stroke="#a8693f" stroke-width="2.4" class="ni"/><path d="M34 30 H96" stroke="#fff" stroke-width="3" opacity=".3" class="ni"/>' +
        aw +
        '<rect x="24" y="100" width="66" height="40" rx="6" fill="' + win + '" stroke="#fff" stroke-width="4"/>' +
        '<path d="M32 132 Q32 120 42 120 Q52 120 52 132z M58 132 Q58 116 72 116 Q86 116 82 132z" fill="#f6c177"/><path d="M38 124 l4 -2 M44 124 l4 -2" stroke="#d99a4e" stroke-width="1.6" class="ni"/><rect x="60" y="130" width="24" height="4" rx="2" fill="#e8d3bd" class="ni"/>' +
        '<path d="M106 150 V106 a8 8 0 0 1 8 -8 h22 a8 8 0 0 1 8 8 V150z" fill="' + o.door + '"/><rect x="114" y="106" width="22" height="16" rx="5" fill="' + win + '"/><circle cx="138" cy="130" r="3" fill="#fff"/>' +
        '<rect x="100" y="146" width="50" height="6" rx="3" fill="#e8d3bd"/><path d="M152 150 l2 -12 h12 l2 12z" fill="#e8946a"/><circle cx="160" cy="134" r="5" fill="#7fd08f"/><circle cx="160" cy="130" r="3" fill="#ff8fab" class="ni"/>' +
        signAt(0, -12);
    }
    if (o.kind === 'home') {
      let scd = '';
      for (let x = 22; x <= 158; x += 17) scd += 'M' + (x - 8.5) + ' 80 a8.5 8.5 0 1 0 17 0 a8.5 8.5 0 1 0 -17 0z';
      const sc = '<path d="' + scd + '" fill="' + o.roof2 + '"/>';
      return sh + '<rect x="30" y="70" width="120" height="80" rx="16" fill="' + o.wall + '"/>' +
        '<path d="M12 82 Q16 28 90 12 Q164 28 168 82z" fill="' + o.roof2 + '"/>' + sc + '<path d="M26 76 Q32 36 90 22 Q148 36 154 76z" fill="' + o.roof + '"/><path d="M40 62 Q48 38 84 28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35" class="ni"/>' +
        signAt(0, -2) +
        [52, 128].map(cx => '<circle cx="' + cx + '" cy="110" r="14" fill="' + win + '" stroke="#fff" stroke-width="4"/><path d="M' + cx + ' 97 V123 M' + (cx - 13) + ' 110 H' + (cx + 13) + '" stroke="#fff" stroke-width="3" class="ni"/>' +
          '<rect x="' + (cx - 16) + '" y="126" width="32" height="7" rx="3" fill="' + o.roof2 + '"/>').join('') +
        '<path d="' + [52, 128].map(cx => 'M' + (cx - 12) + ' 125 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0z M' + (cx + 4) + ' 125 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0z').join('') + '" fill="#ff8fab" class="ni"/>' +
        '<path d="' + [52, 128].map(cx => 'M' + (cx - 4) + ' 124 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0z').join('') + '" fill="#ffd166" class="ni"/>' +
        '<path d="M74 150 V118 a16 16 0 0 1 32 0 V150z" fill="' + o.door + '"/><path d="M96 130 c-2.6 -1.8 -3 -3 -3 -3.8 a1.5 1.5 0 0 1 3 -.5 a1.5 1.5 0 0 1 3 .5 c0 .8 -.4 2 -3 3.8z" fill="#fff" class="ni"/>' +
        '<path d="' + [4, 152].map(fx => 'M' + fx + ' 135 h24 v3 h-24z' + [0, 8, 16].map(k => 'M' + (fx + 3 + k) + ' 150 V130 l3 -4 l3 4 V150z').join('')).join('') + '" fill="#fff"/>';
    }
    if (o.kind === 'craft') {
      const cols = ['#ff8fab', '#ffd166', '#7fd08f', '#7ab6ff', '#c9a0f0', '#ff9f6b'];
      let bun = '<path d="M26 92 Q72 106 118 92" stroke="#6b4650" stroke-width="1.4" fill="none" class="ni"/>';
      const bd = ['', '', ''];      // 彩旗三色轮流，合成三条路径
      for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, x = 26 + 92 * t, y = 92 + 14 * 4 * t * (1 - t) * .5 + 2; bd[i % 3] += 'M' + (x - 6).toFixed(1) + ' ' + y.toFixed(1) + ' L' + (x + 6).toFixed(1) + ' ' + y.toFixed(1) + ' L' + x.toFixed(1) + ' ' + (y + 11).toFixed(1) + 'z'; }
      bun += bd.map((d, i) => '<path d="' + d + '" fill="' + ['#ff8fab', '#ffd166', '#7ab6ff'][i] + '"/>').join('');
      return sh + '<rect x="116" y="42" width="44" height="108" rx="8" fill="#e8dcff"/><circle cx="138" cy="74" r="10" fill="' + win + '" stroke="#fff" stroke-width="3.5"/>' +
        '<rect x="128" y="100" width="20" height="26" rx="10" fill="' + win + '" stroke="#fff" stroke-width="3.5"/>' +
        '<path d="M110 48 L138 6 L166 48 Q138 56 110 48z" fill="' + o.roof2 + '"/><path d="M138 6 V-4" stroke="#6b4650" stroke-width="2" class="ni"/><path d="M138 -4 L152 0 L138 5z" fill="#ffd166"/>' +
        '<rect x="20" y="74" width="104" height="76" rx="8" fill="' + o.wall + '"/>' +
        '<path d="M8 82 L72 26 L136 82 Q134 90 124 86 L72 42 L20 86 Q10 90 8 82z" fill="' + o.roof2 + '"/><path d="M22 80 L72 36 L122 80z" fill="' + o.roof + '"/><path d="M36 70 L72 38 L82 46 L48 76z" fill="#fff" opacity=".22" class="ni"/>' +
        signAt(-18, 6) + bun +
        '<path d="M30 146 V118 a16 16 0 0 1 32 0 V146z" fill="' + win + '" stroke="#fff" stroke-width="4"/><path d="M46 104 V146 M30 124 H62" stroke="#fff" stroke-width="3" class="ni"/>' +
        '<rect x="78" y="106" width="32" height="44" rx="8" fill="' + o.door + '"/><circle cx="102" cy="128" r="3" fill="#fff"/><path d="M84 116 h20" stroke="#fff" stroke-width="2" opacity=".6" class="ni"/>' +
        '<circle cx="18" cy="140" r="9" fill="#ff8fab"/><path d="M11 136 q7 -4 14 2 M10 142 q8 -3 15 3" stroke="#fff" stroke-width="1.6" fill="none" class="ni"/>';
    }
    return null;
  }
  function houseRaw(x, y, o) {
    const k = o.kind && houseKind(o);
    if (k) return '<div class="v-house' + (o.grey ? ' grey' : '') + '" style="left:' + (x - 90) + 'px;top:' + (y - 156) + 'px"><svg width="180" height="160" viewBox="0 0 180 160" style="overflow:visible">' + k + '</svg></div>';
    return '<div class="v-house' + (o.grey ? ' grey' : '') + '" style="left:' + (x - 90) + 'px;top:' + (y - 156) + 'px"><svg width="180" height="160" viewBox="0 0 180 160">' +
      '<ellipse cx="96" cy="152" rx="84" ry="8" fill="rgba(60,90,70,.22)"/>' +
      (o.chimney ? '<rect x="124" y="22" width="18" height="34" rx="4" fill="' + o.roof2 + '"/>' + (o.lit ? '<g class="smoke"><circle cx="133" cy="12" r="7" fill="#fff" opacity=".8"/><circle cx="140" cy="0" r="5" fill="#fff" opacity=".6"/></g>' : '') : '') +
      '<rect x="24" y="66" width="132" height="84" rx="12" fill="' + o.wall + '"/><rect x="24" y="128" width="132" height="22" rx="10" fill="rgba(0,0,0,.06)"/>' +
      '<path d="M6 78 L90 8 L174 78 Q170 88 158 82 L90 28 L22 82 Q10 88 6 78z" fill="' + o.roof2 + '"/><path d="M22 76 L90 20 L158 76z" fill="' + o.roof + '"/>' +
      '<path d="M40 62 L90 22 L104 33 L58 70z" fill="#fff" opacity=".22"/>' +
      '<rect x="74" y="100" width="32" height="50" rx="16" fill="' + o.door + '"/><circle cx="98" cy="126" r="3" fill="#fff"/>' +
      [36, 116].map(wx => '<rect x="' + wx + '" y="92" width="28" height="28" rx="7" fill="' + (o.lit ? '#fff3b0' : '#cfe6f5') + '" stroke="#fff" stroke-width="4"/><path d="M' + (wx + 14) + ' 94 V118 M' + (wx + 2) + ' 106 H' + (wx + 26) + '" stroke="#fff" stroke-width="3"/>' +
        '<rect x="' + (wx - 2) + '" y="120" width="32" height="7" rx="3" fill="' + o.roof2 + '"/><circle cx="' + (wx + 6) + '" cy="119" r="4" fill="#ff8fab"/><circle cx="' + (wx + 15) + '" cy="118" r="4" fill="#ffd166"/><circle cx="' + (wx + 23) + '" cy="119" r="4" fill="#ff8fab"/>').join('') +
      '<circle cx="90" cy="54" r="17" fill="#fff"/>' + o.sign + '</svg></div>';
  }
  const SIGN = {
    bread: '<path d="M78 56 Q76 46 84 46 Q88 40 96 46 Q104 46 102 56 Q102 62 90 62 Q78 62 78 56z" fill="#f6c177" stroke="#d99a4e" stroke-width="2"/>',
    home: '<path d="M90 64 C76 54 78 44 84 43 C88 42 90 46 90 46 C90 46 92 42 96 43 C102 44 104 54 90 64z" fill="#ff8fab"/>',
    craft: '<path d="M90 54 L78 46 V62z M90 54 L102 46 V62z" fill="#b99bff"/><circle cx="90" cy="54" r="4" fill="#9a78ee"/>'
  };
  function rainbow(n, w) {      // n 传 null：按现在找回了哪几种来画
    let s = '<svg class="v-rainbow" width="' + (w || 1024) + '" height="' + Math.round((w || 1024) * 330 / 1024) + '" viewBox="0 0 1024 330">';
    for (let i = 0; i < 7; i++) {
      const r = 300 - i * 16, on = n === null ? has(i) : i < n;
      s += '<path d="M' + (512 - r) + ' 330 A' + r + ' ' + r + ' 0 0 1 ' + (512 + r) + ' 330" fill="none" stroke="' + (on ? COLORS[i] : '#d9d3e6') + '" stroke-width="16" opacity="' + (on ? 0.95 : 0.55) + '"' +
        (fresh === i ? ' class="new" pathLength="100"' : '') + '/>';
    }
    return s + '</svg>';
  }
  /* 现在最该做的一件事：给左下角的任务卡用 */
  /* 缺的材料里，哪些今天还能去采（只算缺的那几样） */
  const rawLack = need => Object.keys(need || {}).filter(k => SPOTS.some(sp => sp.item === k) && have(k) < need[k]);
  const spotFor = need => { const lack = rawLack(need); return SPOTS.find(sp => lack.indexOf(sp.item) >= 0 && spotOpen(sp) && App.S.got[sp.id] !== App.S.day); };
  function goal() {
    const g = goal0(), S = App.S;
    /* 缺的是要“做”出来的东西：指到会做它的朋友那里 */
    if (g.need && !enough(g.need)) {
      const made = Object.keys(g.need).find(k => have(k) < g.need[k] && !SPOTS.some(sp => sp.item === k));
      const jk = made && Object.keys(JOBS).find(k => JOBS[k].out === made && S.fr[JOBS[k].res] && S.fr[JOBS[k].res].told >= JOBS[k].at);
      if (jk && JOBS[jk].res !== g.id) {
        const j = JOBS[jk];
        g.id = j.res; g.need = j.need; g.job = j; g.cost = 0;
        g.s = '缺' + ITEMS[made].n + '：去找' + RES[j.res].n + j.n + (areaOf(j.res) !== S.area ? (areaOf(j.res) === 'far' ? '（在河对岸）' : '（在彩虹谷）') : '');
      } else if (jk) g.raw = JOBS[jk].need;
      else if (made) {
        const jl = Object.keys(JOBS).find(k => JOBS[k].out === made), j = jl && JOBS[jl];      // 会做的朋友还不熟：先去和他交朋友
        if (j && j.res !== g.id && here(j.res)) return { id: j.res, t: '缺' + ITEMS[made].n, s: '先和' + RES[j.res].n + '交朋友，学会做' + (areaOf(j.res) !== S.area ? (areaOf(j.res) === 'far' ? '（在河对岸）' : '（在彩虹谷）') : '') };
      }
    }
    const want = Object.assign({}, g.raw, g.need);
    if (g.need && !enough(want) && rawLack(want).length) {
      const sp = spotFor(want);
      if (!sp) { g.s = '😴 回家睡觉，明天再来采'; g.sleep = 1; }
      else { g.spot = sp; g.s = '先去采' + ITEMS[sp.item].n + ((sp.area || 'near') !== App.S.area ? (sp.area === 'far' ? '（在河对岸）' : '（在彩虹谷）') : '') + '，再找' + RES[g.id].n; }
    }
    if (g.id && areaOf(g.id) !== S.area && !/（在(彩虹谷|河对岸)）/.test(g.s || '')) {
      const where = areaOf(g.id) === 'far' ? '河对岸' : '彩虹谷';
      g.s = '去' + where + '找' + RES[g.id].n;
    }
    return g;
  }
  function goSpot(sp) {
    const S = App.S, area = sp.area || 'near';
    const mark = () => { const b = App.stage.querySelector('[data-spot="' + sp.id + '"]'); if (b) { b.classList.add('hint'); setTimeout(() => b.classList.remove('hint'), 4000); } };
    if (area !== S.area) { S.area = area; S.at = area === 'far' ? 'bridge' : 'home'; App.save(); App.go('map'); setTimeout(mark, 300); } else mark();
  }
  function goal0() {
    const S = App.S, f = S.fr;
    const order = S.boat ? ORDER.slice().sort((a, b) => (areaOf(b) === S.focus) - (areaOf(a) === S.focus)) : ORDER;      // 坐船来的：先做她选的那一边
    for (const id of order) {
      if (!here(id) || f[id].wish) continue;
      const r = RES[id], hv = hearts(id), jobs = Object.keys(JOBS).filter(k => JOBS[k].res === id && f[id].told >= JOBS[k].at);
      if (f[id].told < hv) return { id, t: r.n + '有话对你说', s: '点一下' + r.n };
      if (hv === 0) return { id, t: '敲开' + r.place + '的门', s: Object.keys(S.bag).length ? '点' + r.n + '，送一件礼物' : '先在山谷里采点东西，再送给' + r.n };
      if (hv >= 3) return { id, t: r.n + '的心愿：' + r.wish.n, need: r.wish.need, cost: r.wish.cost };
      const next = Rules.nextAt(f[id].p), withNeed = jobs.filter(k => Object.keys(JOBS[k].need).length), j = withNeed.length ? JOBS[withNeed[0]] : jobs.length ? JOBS[jobs[jobs.length - 1]] : null;   // 先指要带材料的那单：居民刚说过要带什么
      const jn = j && Object.keys(j.need).length ? j.need : null;      // 任务卡直接写下一步：带齐材料 → 点他开工
      return { id, t: j ? '和' + r.n + '一起' + j.n.replace(/^(和.+一起)/, '') : '和' + r.n + '更要好', s: jn ? (enough(jn) ? '材料齐了 → 点' + r.n + '开工' : '') : j ? '点' + r.n + '开工' : '再得 ' + (next - f[id].p) + ' 点好感 → ' + (hv + 1) + ' 颗心', need: jn, job: j };
    }
    return total() >= 7 ? { t: '彩虹完整啦', s: '继续和朋友们一起做东西、摆摊、布置山谷' } : { t: '第一幕完成啦', s: '继续做点心、摆摊、把山谷布置得更漂亮' };
  }

  App.screens.map = function () {
    syncName();
    fix();
    const S = App.S, stage = App.stage, far = S.area === 'far' && farOpen();
    if (!far) S.area = 'near'; else decorOn = false;
    const HP = far ? HERO_FAR : HERO;
    const el = h('div', { class: 'screen v-map' + (decorOn ? ' decor' : '') + (far ? ' v-farbank' : '') });
    const dull = (3 - nearN()) / 3 * 0.5;
    const trees = [[30, 318, 'round'], [380, 268, 'pine'], [556, 290, 'round'], [10, 548, 'pine'], [346, 548, 'round'], [716, 548, 'round'], [596, 240, 'pine'], [876, 288, 'pine'], [954, 408, 'round'], [896, 590, 'pine']];
    const blooms = [[120, 430], [250, 470], [420, 470], [590, 440], [700, 520], [300, 600], [150, 690], [610, 690], [420, 640], [50, 620], [760, 400], [960, 520]];
    el.innerHTML = far ? farScene(S) :
      '<div class="v-sky"></div><div class="v-sun"></div>' + rainbow(null) +
      '<div class="v-cloud" style="top:60px;animation-duration:70s"></div><div class="v-cloud s" style="top:130px;animation-duration:95s;animation-delay:-40s"></div><div class="v-cloud s" style="top:30px;animation-duration:120s;animation-delay:-80s"></div>' +
      '<div class="v-land" style="filter:grayscale(' + dull.toFixed(2) + ')"><div class="v-gext"></div><svg width="1024" height="720" viewBox="0 0 1024 720">' +
      '<defs><linearGradient id="vg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4f2cf"/><stop offset="1" stop-color="#b3e3b8"/></linearGradient>' +
      '<linearGradient id="vg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c5ecc6"/><stop offset="1" stop-color="#a4dcb0"/></linearGradient>' +
      '<linearGradient id="vriver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8e0fb"/><stop offset="1" stop-color="#79c6ee"/></linearGradient></defs>' +
      '<ellipse cx="180" cy="300" rx="300" ry="90" fill="#cfe9e0"/><ellipse cx="840" cy="292" rx="330" ry="96" fill="#d6eee4"/>' +
      '<ellipse cx="220" cy="336" rx="420" ry="120" fill="#c4eac6"/><ellipse cx="800" cy="326" rx="380" ry="110" fill="#d0efcb"/>' +
      '<rect x="0" y="300" width="1024" height="420" fill="url(#vg1)"/><ellipse cx="420" cy="720" rx="640" ry="180" fill="url(#vg2)"/>' +
      '<path d="M150 350 Q300 420 486 400 T700 380" fill="none" stroke="#f1e2c4" stroke-width="36" stroke-linecap="round"/><path d="M486 400 Q470 540 240 620 M470 520 Q560 600 640 620 M640 500 Q740 470 820 470" fill="none" stroke="#f1e2c4" stroke-width="32" stroke-linecap="round"/>' +
      '<path d="M150 350 Q300 420 486 400 T700 380" fill="none" stroke="#fff6e4" stroke-width="28" stroke-linecap="round"/><path d="M486 400 Q470 540 240 620 M470 520 Q560 600 640 620 M640 500 Q740 470 820 470" fill="none" stroke="#fff6e4" stroke-width="24" stroke-linecap="round"/>' +
      '<path d="M900 250 Q820 380 860 480 T790 730" fill="none" stroke="#6b4650" stroke-width="89" stroke-linecap="round"/>' +
      '<path d="M900 250 Q820 380 860 480 T790 730" fill="none" stroke="#fdf3d8" stroke-width="84" stroke-linecap="round"/>' +
      '<path d="M900 250 Q820 380 860 480 T790 730" fill="none" stroke="#6b4650" stroke-width="67" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M900 250 Q820 380 860 480 T790 730" fill="none" stroke="url(#vriver)" stroke-width="64" stroke-linecap="round"/>' +
      '<path class="v-flow" d="M900 250 Q820 380 860 480 T790 730" fill="none" stroke="#e8f8ff" stroke-width="6" stroke-linecap="round" stroke-dasharray="16 46"/>' +
      '<path class="v-flow" d="M886 262 Q808 380 846 480 T776 730" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 70" opacity=".7"/>' +
      blooms.map((b, i) => '<g opacity=".9">' + [0, 72, 144, 216, 288].map(a => '<circle cx="' + (b[0] + 5 * Math.cos(a * Math.PI / 180)).toFixed(1) + '" cy="' + (b[1] + 5 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" r="3.6" fill="' + ['#fff', '#ffd6e0', '#fff3b0'][i % 3] + '"/>').join('') + '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="2.6" fill="#ffd166"/></g>').join('') +
      '</svg>' + trees.map(t => '<div class="v-tree" style="left:' + t[0] + 'px;top:' + t[1] + 'px;z-index:' + (10 + Math.floor((t[1] + 84) / 20)) + ';animation-delay:' + (-(t[0] % 7) * 0.5) + 's">' + Art.tree(t[2], 74) + '</div>').join('') + '</div>' +
      '<div class="v-far' + (farOpen() ? ' open' : '') + '">' + (farOpen() ? '' : '<div class="tag lock" style="left:950px;top:540px">🔒 花园</div><div class="tag lock" style="left:946px;top:650px">🔒 舞台</div>') + '</div>' +
      (bridgeOk() ? '<svg class="v-bridge ok" width="170" height="70" viewBox="0 0 170 70"><path d="M8 56 Q85 14 162 56" fill="none" stroke="#b9794c" stroke-width="22" stroke-linecap="round"/><path d="M8 56 Q85 14 162 56" fill="none" stroke="#e8b88a" stroke-width="12" stroke-linecap="round" stroke-dasharray="10 6"/><path d="M8 40 Q85 -2 162 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>'
        : '<svg class="v-bridge" width="120" height="60" viewBox="0 0 120 60"><path d="M6 44 Q30 22 46 30 M114 44 Q92 22 78 32" fill="none" stroke="#b9794c" stroke-width="14" stroke-linecap="round"/><path d="M14 20 L30 52 M30 20 L14 52" stroke="#ff8a6b" stroke-width="6" stroke-linecap="round"/></svg><div class="v-boat">' + BOAT(64) + '</div>') +
      house(150, 334, { wall: '#fff1dc', roof: '#ff8fab', roof2: '#f06a8f', door: '#c98a5a', sign: SIGN.bread, kind: 'bake', chimney: 1, grey: hearts('bear') < 1, lit: hearts('bear') >= 1 }) +
      house(430, 356, { wall: '#fff', roof: '#ffc2d4', roof2: '#ff9dba', door: '#ff8fab', sign: SIGN.home, kind: 'home', lit: 1 }) +
      house(662, 344, { wall: '#f3ecff', roof: '#c8a8ff', roof2: '#a783ee', door: '#8e6fd8', sign: SIGN.craft, kind: 'craft', grey: !here('fox') || hearts('fox') < 1, lit: here('fox') && hearts('fox') >= 1 }) +
      '<div class="v-market' + (here('pig') ? '' : ' grey') + '" style="left:44px;top:500px">' + Art.tent(150) + '</div>';
    el.append(h('div', { class: 'rays' }));
    [0, 1, 2].forEach(i => el.append(h('div', { class: 'v-fly2', style: 'left:' + (180 + i * 270) + 'px;top:' + (430 + (i * 83) % 150) + 'px;animation-delay:' + (-i * 3.1) + 's' }, h('i'), h('i'))));

    const land = h('div', { class: 'v-things' });
    el.append(land);
    const z = y => 'z-index:' + (10 + Math.floor(y / 20));
    /* 布置的东西 */
    if (!far) S.decor.forEach((d, i) => {
      const it = DECOR.find(x => x.id === d.id);
      if (!it) return;
      land.append(h(decorOn ? 'button' : 'div', { class: 'v-dec', style: 'left:' + d.x + 'px;top:' + d.y + 'px;' + z(d.y), 'data-dec': i, html: Art.decor(it.id, 58),
        onclick: decorOn ? e => { e.stopPropagation(); S.decor.splice(i, 1); S.dinv[d.id] = (S.dinv[d.id] || 0) + 1; App.save(); sfx.pop(); rerender(); } : null }));
    });

    /* 小兔 */
    const at = HP[S.at] || (far ? HP.bridge : HP.home);
    const hero = h('div', { class: 'bunwrap hero', style: 'left:0;top:0;transform:translate(' + (at[0] - 43) + 'px,' + (at[1] - 118) + 'px);' + z(at[1]), html: bunny({ w: 86, cls: 'bobber2' }) });
    land.append(hero);
    function walk(key, then) {
      const p = HP[key];
      if (!p || S.at === key) { then(); return; }
      hero.classList.add('walking');
      hero.style.transform = 'translate(' + (p[0] - 43) + 'px,' + (p[1] - 118) + 'px)'; S.at = key; App.save();
      setTimeout(() => { hero.classList.remove('walking'); then(); }, 620);
    }

    /* 采集点 */
    if (!decorOn) SPOTS.forEach(sp => {
      if (!spotOpen(sp) || (sp.area || 'near') !== S.area) return;
      const done = S.got[sp.id] === S.day, it = ITEMS[sp.item];
      const b = h('button', { class: 'v-spot' + (done ? ' done' : ''), 'data-spot': sp.id, title: it.n, style: 'left:' + sp.x + 'px;top:' + sp.y + 'px;' + z(sp.y) },
        h('span', { class: 'bush', html: Art.bush(sp.bush, 78) }), done ? null : h('span', { class: 'fruit', html: icon(sp.item, 42) }), done ? null : h('span', { class: 'n' }, '×' + sp.n));
      b.onclick = () => {
        if (done || b.classList.contains('done')) { toast('明天早上会再长出来'); return; }
        S.got[sp.id] = S.day; add(sp.item, sp.n); App.save(); sfx.star();
        b.classList.add('done'); b.querySelectorAll('.fruit,.n').forEach(x => x.remove());
        const fly = h('div', { class: 'v-fly', style: 'left:' + (sp.x - 22) + 'px;top:' + (sp.y - 70) + 'px', html: icon(sp.item, 44) });
        land.append(fly);
        requestAnimationFrame(() => { fly.style.transform = 'translate(' + (970 - sp.x) + 'px,' + (150 - sp.y) + 'px) scale(.5)'; fly.style.opacity = '.3'; });
        flyup(it.n + ' +' + sp.n, sp.x - 50, sp.y - 96); rerender(620);
      };
      land.append(b);
    });

    /* 居民 */
    if (!decorOn) ORDER.forEach(id => {
      if (!here(id) || areaOf(id) !== S.area) return;
      const r = RES[id], f = S.fr[id], hv = hearts(id);
      const mark = f.told < hv ? '❗' : hv >= 3 && !f.wish ? '✨' : f.chat !== S.day ? '💬' : '';
      land.append(h('button', { class: 'v-res' + (hv < 1 ? ' shy' : '') + (S.gave === id ? ' gave' : ''), 'data-res': id, style: 'left:' + r.x + 'px;top:' + r.y + 'px;' + z(r.y), onclick: () => walk(id, () => openRes(id)) },
        h('span', { class: 'face', html: Art.res(id, 84) }), mark ? h('span', { class: 'mark' }, mark) : null,
        h('span', { class: 'plate' }, h('b', {}, r.n), h('span', { class: 'hv', html: heartRow(Math.min(hv, 5), 5) })), S.gave === id ? h('span', { class: 'luv', html: '<i>💗</i><i>💗</i><i>💗</i>' }) : null));
    });
    if (S.gave) setTimeout(() => { S.gave = null; }, 0);    // 交完单只庆祝一次
    if (far) farTags(land, walk);
    else land.append(h('div', { class: 'tag', style: 'left:122px;top:162px' }, RES.bear.place), h('div', { class: 'tag', style: 'left:430px;top:192px' }, me() + '的家'),
      h('div', { class: 'tag' + (here('fox') ? '' : ' lock'), style: 'left:626px;top:180px' }, here('fox') ? RES.fox.place : '🔒 手作屋'),
      h('div', { class: 'tag' + (here('pig') ? '' : ' lock'), style: 'left:120px;top:486px' }, here('pig') ? RES.pig.place : '🔒 集市'));

    /* 家、摊位、游乐场 */
    if (!decorOn && !far) {
      land.append(h('button', { class: 'v-cross' + (bridgeOk() ? '' : ' ferry'), 'data-cross': 'far', style: 'left:' + (bridgeOk() ? 880 : 812) + 'px;top:' + (bridgeOk() ? 470 : 574) + 'px', onclick: () => {
        const go = () => walk('bridge', () => cross('far'));
        if (farOpen()) { go(); return; }
        modal('坐小船去对岸？', h('div', { class: 'v-ferry' }, h('div', { class: 'pic', html: BOAT(120) }), h('div', {}, '桥还没修好，可以先坐小船过去。'), h('small', {}, '对岸是三年级下册的内容。这边的朋友会等你回来。')), [['先不去', null, 0], ['坐船去 ▸', () => { S.boat = 1; S.colors = Math.max(3, S.colors); go(); }, 1]]);
      } }, bridgeOk() ? '去对岸 ▸' : '坐船过河 ▸'));
      land.append(h('button', { class: 'v-hit', 'data-home': '1', style: 'left:350px;top:230px;width:160px;height:130px', onclick: () => walk('home', openHome) }));
      const stallOpen = S.fr.pig.told >= 1;
      land.append(h('button', { class: 'v-stall' + (stallOpen ? '' : ' grey'), 'data-stall': '1', style: 'left:430px;top:540px', html: Art.stall(124), onclick: () => {
        if (!stallOpen) { toast('🔒 和猪大叔交上朋友，就会有自己的小摊'); return; }
        walk('stall', () => App.go('stall'));
      } }, stallOpen && S.stallDay !== S.day ? h('span', { class: 'mark' }, '🪙') : null));
      land.append(h('div', { class: 'tag v-stalltag' + (stallOpen ? '' : ' lock'), style: 'left:492px;top:664px' }, stallOpen ? me() + '的小摊' : '🔒 小摊'));
      land.append(h('button', { class: 'v-park', 'data-park': '1', style: 'left:626px;top:520px', html: Art.wheel(120), onclick: () => walk('park', openPark) }));
      land.append(h('div', { class: 'tag', style: 'left:686px;top:664px' }, '星星游乐场'));
    }

    /* 顶栏和按钮 */
    const fn = farN(), nn = nearN(), act1 = S.boat ? fn >= 4 || S.focus !== 'far' && nn < 3 : nn < 3, dots = COLORS.map((c, i) => '<i class="' + ((S.boat ? (i >= 3) === act1 : i >= 3 && act1) && !has(i) && fn + nn < 7 ? 'later' : '') + '" style="background:' + (has(i) ? c : '#e6e0ea') + '"></i>').join('');
    el.append(h('div', { class: 'hud' },
      h('div', { class: 'me', 'data-me': '1', title: '换小伙伴、改名字', onclick: () => App.go('pick', { next: 'map' }) }, h('div', { class: 'av', html: bunny({ w: 46, body: false }) }, h('i', { class: 'me-swap' }, '换')), h('div', {}, h('div', { class: 'nm' }, far ? '河对岸' : '彩虹谷'), h('div', { class: 'v-day' }, '☀️ 第 ' + S.day + ' 天'))),
      h('div', { style: 'display:flex;gap:10px' }, h('div', { class: 'pill', 'data-coins': '1', title: '金币' }, '🪙 ' + S.coins), h('div', { class: 'pill v-bow', title: '找回的颜色', html: dots + '<b>' + (fn + nn >= 7 ? '彩虹 7/7' : S.boat ? (act1 ? '彩虹谷 ' + nn + '/3' : '河对岸 ' + fn + '/4') : act1 ? '第一幕 ' + nn + '/3' : '第二幕 ' + fn + '/4') + '</b>' }),
        h('div', { class: 'pill', title: '山谷的漂亮值：越高，小摊来的客人越多' }, '🌷 ' + pretty()))));
    if (!decorOn) {
      const sb = (ic, label, attr, fn, off) => h('button', { class: 'v-sb' + (off ? ' soft' : ''), [attr]: '1', onclick: fn }, h('span', { class: 'i' }, ic), h('span', { class: 't' }, label));
      const bagN = Object.keys(S.bag).reduce((a, k) => a + S.bag[k], 0);
      const bagBtn = sb('🎒', '背包', 'data-bag', openBag);
      if (bagN) bagBtn.append(h('span', { class: 'badge' }, bagN));
      el.append(h('div', { class: 'v-side' }, bagBtn, sb('📒', '朋友', 'data-friends', openFriends), far ? null : sb('🔨', '布置', 'data-decor', () => { decorOn = true; rerender(); }),
        sb(S.music ? '🎵' : '🔇', '音乐', 'data-music', () => { S.music = !S.music; App.save(); if (S.music) App.music.start(); else App.music.stop(); rerender(); }, !S.music),
        sb(S.sound ? '🔔' : '🔕', '音效', 'data-sound', () => { S.sound = !S.sound; App.save(); rerender(); }, !S.sound)));
      /* 任务卡：现在最该做的一件事，点一下就走过去 */
      const g = goal();
      el.append(h('button', { class: 'v-quest', 'data-quest': '1', onclick: () => { if (g.sleep) goHome(); else if (g.spot) goSpot(g.spot); else if (g.id) goRes(g.id); } },
        h('span', { class: 'cat', html: Art.res('cat', 62) }),
        h('span', { class: 'qb' }, h('span', { class: 'k' }, '现在的目标'), h('span', { class: 't' }, g.t),
          g.need || g.cost ? h('span', { class: 'need', html: (g.job && g.t.indexOf(g.job.n) < 0 ? '<em>' + g.job.n + '</em>' : '') + (g.need ? needHtml(g.need, 24) : '') + (g.cost ? '<span class="chip2 ' + (S.coins >= g.cost ? 'ok' : 'no') + '">🪙<b>' + Math.min(S.coins, g.cost) + '/' + g.cost + '</b></span>' : '') }) : null,
          g.s ? h('span', { class: 's' }, g.s) : null),
        g.id ? h('span', { class: 'go' }, '▸') : null));
    } else decorBar(el);

    stage.append(el);
    fresh = null;
    function rerender(ms) { if (ms) setTimeout(() => { if (el.isConnected) App.go('map'); }, ms); else App.go('map'); }

    /* 故事：谁的心多了一颗，先告诉她得到了什么，再把那段话讲给她听 */
    const timer = setTimeout(() => {
      if (decorOn || stage.querySelector('.veil,.dlgwrap,.v-cele')) return;
      if (!S.seen.hello && far) {
        S.seen.hello = 1; App.save();
        dialog([{ who: 'cat', t: '这里是河对岸。彩虹碎成了七块，这边也没了颜色。' }, { who: 'cat', t: '小桥断了，我们是坐小船过来的。' }, { who: 'bun', t: '我们去敲敲门吧！' },
          { who: 'cat', t: tx('花园里住着绵绵。先捡点{seed}，再点它，送给它。') }, { who: 'cat', t: '左下角的卡片会告诉你现在该做什么。' }]);
        return;
      }
      if (!S.seen.hello) {
        S.seen.hello = 1; App.save();
        dialog([{ who: 'cat', t: '这里就是彩虹谷。彩虹碎成了七块。' }, { who: 'cat', t: '大家没了精神，都躲在家里。' }, { who: 'bun', t: '我们去敲敲门吧！' },
          { who: 'cat', t: tx('面包房里住着阿栗。先摘点{berry}，再点他，送给他。') }, { who: 'cat', t: '左下角的卡片会告诉你现在该做什么。' }]);
        return;
      }
      for (const id of ORDER) {
        if (!here(id) || areaOf(id) !== S.area) continue;
        const f = S.fr[id], hv = hearts(id), r = RES[id];
        if (f.told < hv && storyOf(id, f.told + 1)) {
          const lv = f.told + 1;
          heartUp(id, lv, () => dialog(storyOf(id, lv), () => { f.told = lv; App.save(); sfx.page && sfx.page(); rerender(); }));
          return;
        }
        if (f.told < hv) { f.told = hv; App.save(); }
      }
    }, 550);
    App.onLeave(() => clearTimeout(timer));
  };

  /* ── 多了一颗心：说清楚得到了什么 ── */
  function heartUp(id, lv, then) {
    const r = RES[id], rows = h('div', { class: 'v-gifts' });
    Object.keys(JOBS).filter(k => JOBS[k].res === id && JOBS[k].at === lv).forEach(k => {
      const j = JOBS[k];
      rows.append(h('div', { class: 'gf' }, h('span', { class: 'ic', html: j.out ? icon(j.out, 40) : '🪙' }), h('span', {}, h('b', {}, '新做法：' + j.n), h('small', { html: Object.keys(j.need).length ? '要带 ' + needHtml(j.need, 22) : '不用带材料，帮忙就有金币' }))));
    });
    if (id === 'pig' && lv === 1) rows.append(h('div', { class: 'gf' }, h('span', { class: 'ic', html: Art.stall(44) }), h('span', {}, h('b', {}, '得到「' + me() + '的小摊」'), h('small', {}, '做好的东西可以自己定价卖'))));
    if (lv === 3) rows.append(h('div', { class: 'gf' }, h('span', { class: 'ic' }, '✨'), h('span', {}, h('b', {}, '心愿出现了：' + r.wish.n), h('small', {}, '帮' + r.n + '实现它，' + COLOR_NAMES[r.color] + '色就会回来'))));
    sfx.star();
    modal('', h('div', { class: 'v-hup' }, h('div', { class: 'big', html: Art.res(id, 120) }), h('div', { class: 'hrow big', html: heartRow(lv) }),
      h('div', { class: 'ttl' }, '和' + r.n + '更要好了！'), rows.children.length ? rows : null), [['听' + r.n + '说 ▸', then, 1]], 'lockv');
  }

  /* ── 心愿实现：彩虹补上一段，把奖励一样一样说清楚 ── */
  function celebrate(id, then) {
    const S = App.S, r = RES[id], w = r.wish, c = COLORS[r.color], name = COLOR_NAMES[r.color];
    const gifts = [{ ic: '<i class="cdot" style="background:' + c + '"></i>', t: name + '色回到了彩虹上', s: S.boat ? (total() < 7 ? '七种颜色，已经找回 ' + total() + ' 种' : '七种颜色全部回来了') : S.colors <= 3 ? '第一幕要找回 3 种颜色，已经找回 ' + S.colors + ' 种' : S.colors < 7 ? '第二幕要找回 4 种颜色，已经找回 ' + (S.colors - 3) + ' 种' : '七种颜色全部回来了' }];
    if (w.coins) gifts.push({ ic: '🪙', t: '金币 +' + w.coins, s: '已经放进钱袋，现在有 ' + S.coins });
    if (w.hat) gifts.push({ ic: bunny({ w: 40, body: false, hat: w.hat }), t: '新装扮：' + w.hatName, s: '回家点「换装」就能戴上' });
    if (w.dress) gifts.push({ ic: bunny({ w: 30, dress: w.dress }), t: '新装扮：' + w.dressName, s: '回家点「换装」就能穿上' });
    if (w.acc) gifts.push({ ic: bunny({ w: 40, body: w.acc !== 'glasses', acc: w.acc }), t: '新装扮：' + w.accName, s: '回家点「换装」就能戴上' });
    opensOf(id).forEach(o => { const p = o.split('　'), who = ORDER.find(k => o.indexOf(RES[k].n) >= 0 && k !== id) || ''; gifts.push({ ic: who ? Art.res(who, 42) : /月光贝/.test(o) ? icon('shell', 36) : /芦苇纸/.test(o) ? icon('reed', 36) : /星光露/.test(o) ? icon('dew', 36) : /桥/.test(o) ? Art.pic('bridge', 42) : '✨', t: p[0], s: p[1] || '' }); });
    const el = h('div', { class: 'v-cele' }, h('div', { class: 'burst' }),
      h('div', { class: 'bow', html: rainbow(null, 560) }),
      h('div', { class: 'box' },
        h('div', { class: 'who', html: Art.res(id, 92) + bunny({ w: 84, cls: 'jumper' }) }),
        h('div', { class: 'ttl', style: 'color:' + c }, name + '色回来了！'),
        h('div', { class: 'sub' }, r.n + '的心愿「' + w.n + '」实现了'),
        h('div', { class: 'v-gifts' }, gifts.map((g, i) => h('div', { class: 'gf', style: 'animation-delay:' + (0.5 + i * 0.35) + 's' }, h('span', { class: 'ic', html: g.ic }), h('span', {}, h('b', {}, g.t), g.s ? h('small', {}, g.s) : null)))),
        h('button', { class: 'btn primary', 'data-ok': '1', onclick: () => { el.remove(); then(); } }, '收下 ▸')));
    ['#ff6b81', '#ffd32a', '#7bed9f', '#48dbfb', '#b983ff', '#ff9f43'].forEach((col, i) => { for (let k = 0; k < 4; k++) el.append(h('i', { class: 'cf', style: 'left:' + (40 + ((i * 4 + k) * 43) % 960) + 'px;background:' + col + ';animation-delay:' + (-(i + k * 1.7)) + 's;animation-duration:' + (4 + (i + k) % 4) + 's' })); });
    App.stage.append(el); sfx.page ? sfx.page() : sfx.star();
  }

  /* ── 居民卡片：聊天、送礼、一起做、心愿 ── */
  function openRes(id) {
    const S = App.S, r = RES[id], f = S.fr[id];
    /* 还有话没说：先讲故事，不管是地图自动弹出的，还是她自己点的 */
    if (f.told < hearts(id) && storyOf(id, f.told + 1)) {
      const lv = f.told + 1;
      heartUp(id, lv, () => dialog(storyOf(id, lv), () => { f.told = lv; App.save(); sfx.page && sfx.page(); App.go('map'); }));
      return;
    }
    const box = h('div', { class: 'v-card' });
    let line = hearts(id) < 1 ? '……（门只开了一条缝）' : f.wish ? '谢谢你，彩虹谷又热闹起来了。' : r.chat[(S.day + f.p) % r.chat.length];
    function draw() {
      const hv = hearts(id), next = Rules.nextAt(f.p), known = S.known[id] || {}, base = hv ? Rules.HEART_AT[hv - 1] : 0;
      box.innerHTML = '';
      const likes = r.love.concat(r.like).map(k => known[k] ? '<span class="lk" title="' + ITEMS[k].n + '">' + icon(k, 30) + (r.love.indexOf(k) >= 0 ? '<i>最爱</i>' : '') + '</span>' : '<span class="lk q">？</span>').join('');
      box.append(h('div', { class: 'top' }, h('div', { class: 'face', html: Art.res(id, 116) }),
        h('div', { class: 'info' }, h('div', { class: 'nm' }, r.n, h('small', {}, r.role)), h('div', { class: 'hrow', html: heartRow(hv) }),
          h('div', { class: 'bar' }, h('i', { style: 'width:' + (next ? Math.round((f.p - base) / (next - base) * 100) : 100) + '%' })),
          h('div', { class: 'nx' }, next ? '再得 ' + (next - f.p) + ' 点好感，就多一颗心' : '已经是最好的朋友'),
          h('div', { class: 'likes', html: '<span>喜欢的东西</span>' + likes }))));
      box.append(h('div', { class: 'say', 'data-say': '1', html: line }));
      const acts = h('div', { class: 'acts' });
      acts.append(h('button', { class: 'btn', 'data-chat': '1', onclick: chat }, '💬 聊天', f.chat !== S.day ? h('small', {}, '今天第一次 💗+1') : null), h('button', { class: 'btn', 'data-gift': '1', onclick: gift }, '🎁 送礼', h('small', {}, '送对了 💗 更多')));
      box.append(acts);
      /* 一起做 */
      const jobs = Object.keys(JOBS).filter(k => JOBS[k].res === id);
      const jl = h('div', { class: 'jobs' });
      jobs.forEach(k => {
        const j = JOBS[k], open = f.told >= j.at, ok = open && enough(j.need), lv = S.lv[j.act], mx = QX.MAX[j.act];
        jl.append(h('button', { class: 'job' + (open ? '' : ' lock') + (ok ? ' ok' : ''), 'data-job': k, onclick: () => {
          if (!open) { toast('和' + r.n + '到 ' + j.at + ' 颗心，就能一起做'); return; }
          if (!ok) { const sp = spotFor(j.need); toast(sp ? '材料还不够，先去采' + ITEMS[sp.item].n + ((sp.area || 'near') === 'far' ? '（在河对岸）' : '（在彩虹谷）') : rawLack(j.need).length ? '今天采完啦，回家睡一觉，明天会再长出来' : '先和别的朋友一起把材料做出来'); return; }
          veilOff(); App.go('make', k);
        } }, h('div', { class: 'jn' }, h('span', { class: 'ji', html: open ? (j.out ? icon(j.out, 34) : '🪙') : '🔒' }), j.n),
          open ? h('div', { class: 'need', html: (Object.keys(j.need).length ? needHtml(j.need) : '<span class="chip2 ok">不用材料</span>') + '<span class="arrow">→</span>' + (j.out ? icon(j.out, 26) + '<b class="x3">最多 ×3</b>' : '<b class="x3">🪙 最多 ' + j.coins * 3 + '</b>') }) : h('div', { class: 'need' }, j.at + ' 颗心解锁'),
          null));
      });
      box.append(jl);
      /* 心愿 */
      if (hv >= 3 && f.told >= 3 && !f.wish) {
        const w = r.wish, ok = enough(w.need) && (!w.cost || S.coins >= w.cost);
        box.append(h('button', { class: 'wish' + (ok ? ' ok' : ''), 'data-wish': '1', onclick: () => {
          if (!ok) { toast('东西还没凑齐'); return; }
          Object.keys(w.need).forEach(k => add(k, -w.need[k]));
          if (w.cost) S.coins -= w.cost;
          S.coins += w.coins || 0; f.wish = 1; S.colors = Math.max(S.colors, r.color + 1); fresh = r.color;
          S.newWear = S.newWear || [];
          if (w.hat && S.hats.indexOf(w.hat) < 0) { S.hats.push(w.hat); S.newWear.push('hats:' + w.hat); }
          if (w.dress && S.dresses.indexOf(w.dress) < 0) { S.dresses.push(w.dress); S.newWear.push('dress:' + w.dress); }
          if (w.acc && S.accs.indexOf(w.acc) < 0) { S.accs.push(w.acc); S.newWear.push('acc:' + w.acc); }
          App.save(); veilOff(); sfx.star(); App.go('map');
          const block = h('div', { class: 'v-block' }); App.stage.append(block);
          setTimeout(() => block.remove(), 1950);
          setTimeout(() => celebrate(id, () => dialog(afterOf(id), () => {
            if (total() >= 7 && S.ended < 2) { S.ended = 2; App.save(); ending2(); }
            else if (S.boat ? farN() >= 4 && !S.ended : S.colors >= 3 && !S.ended) { S.ended = 1; if (S.boat) S.focus = 'near'; App.save(); if (S.boat) endingFar(); else ending(); } else App.go('map');
          })), 1900);
        } }, h('div', { class: 'wt' }, '✨ 心愿：' + w.n, h('small', {}, ok ? '都凑齐了，点这里实现它' : '凑齐下面的东西')), h('div', { class: 'need', html: needHtml(w.need) + (w.cost ? '<span class="chip2 ' + (S.coins >= w.cost ? 'ok' : 'no') + '">🪙<b>' + Math.min(S.coins, w.cost) + '/' + w.cost + '</b></span>' : '') }),
          h('div', { class: 'rw', html: '实现后：<i class="cdot" style="background:' + COLORS[r.color] + '"></i>' + COLOR_NAMES[r.color] + '色回来' + (w.coins ? '　🪙+' + w.coins : '') + (w.hatName ? '　🎩' + w.hatName : '') + (w.dressName ? '　👗' + w.dressName : '') + (w.accName ? '　👜' + w.accName : '') })));
      } else if (f.wish) box.append(h('div', { class: 'wish done', html: '<i class="cdot" style="background:' + COLORS[r.color] + '"></i>' + COLOR_NAMES[r.color] + '色已经回来了' }));
    }
    function bump(pts) {
      const before = hearts(id);
      f.p += pts; App.save();
      flyup('💗 +' + pts, 250, 300);
      if (hearts(id) > before) { sfx.star(); draw(); setTimeout(() => { veilOff(); App.go('map'); }, 1100); return true; }
      return false;
    }
    function chat() {
      const first = f.chat !== S.day;
      line = r.chat[(S.day + f.p + (first ? 0 : 1 + Math.floor(Math.random() * 3))) % r.chat.length];
      f.chat = S.day; sfx.pop();
      if (first) { if (!bump(1)) draw(); } else { App.save(); draw(); }
    }
    function gift() {
      const ids = Object.keys(S.bag);
      if (!ids.length) { toast('背包是空的，先去山谷里采点东西'); return; }
      const grid = h('div', { class: 'v-grid' });
      ids.forEach(k => grid.append(h('button', { class: 'cell', 'data-give': k, onclick: () => {
        const t = Rules.taste(r, k), pts = Rules.GIFT[t];
        add(k, -1);
        if (t !== 'ok') (S.known[id] = S.known[id] || {})[k] = 1;
        pick.remove(); sfx.good();
        line = (t === 'love' ? '哇！' + ITEMS[k].n + '！我最喜欢这个了！' : t === 'like' ? '谢谢，我喜欢' + ITEMS[k].n + '。' : '谢谢你～') + '<em>' + (t === 'love' ? '最爱 ' : t === 'like' ? '喜欢 ' : '') + '💗+' + pts + '</em>';
        if (!bump(pts)) draw();
      } }, h('span', { class: 'e', html: icon(k, 46) }), h('span', { class: 'c' }, '×' + have(k)), h('span', { class: 'nm' }, ITEMS[k].n))));
      const pick = h('div', { class: 'veil v-pick', onclick: e => { if (e.target === pick) pick.remove(); } }, h('div', { class: 'sheet' }, h('h2', {}, '送什么给' + r.n + '？'), grid,
        h('div', { class: 'mbtns' }, h('button', { class: 'btn', onclick: () => pick.remove() }, '先不送'))));
      App.stage.append(pick);
    }
    draw();
    modal('', box, [['回山谷', null, 0]]);
  }

  /* ── 一起做：进到数学玩法里，做完按星星给东西 ── */
  App.screens.make = function (jobId) {
    fix();
    if (JOBS[jobId].craft && App.screens.craft) { App.screens.craft(jobId); return; }      // 多材料制作：分几步做，最后一步是原来的玩法
    if (window.WorkRules && WorkRules.JOBS[jobId] && App.screens.work) { App.screens.work(jobId); return; }   // 其余居民：动手 → 备料 → 玩法 → 收尾
    App.playJob(jobId);
  };
  App.playJob = function (jobId, after) {
    const S = App.S, j = JOBS[jobId];
    App.music.tune('shop');
    const lv = S.lv[j.act], steps = QX.stepsAt(j.act, lv);
    App.screens.play(j.act, {
      cust: j.res,
      prize: '<div class="pz"><span>' + '⭐⭐⭐' + '</span>' + (j.out ? icon(j.out, 34) + '<b>×3</b>' : '<b>🪙 +' + j.coins * 3 + '</b>') + '</div>' + (steps > 1 ? '<div class="pzl">🧠 想 ' + steps + ' 步</div>' : ''),
      done(stars, res) { if (after) after(stars, res); else App.finishJob(jobId, stars, res); }
    });
  };
  App.finishJob = function (jobId, stars, res, used) {
    const S = App.S, j = JOBS[jobId], r = RES[j.res], need = used || j.need;
    {
      {
        Object.keys(need).forEach(k => add(k, -need[k]));
        const coins = j.out ? 0 : j.coins * stars + (res.bonus || 0);
        if (j.out) add(j.out, stars);
        S.coins += coins; S.fr[j.res].p += 2; S.at = j.res; S.gave = j.res; App.save();
        const win = h('div', { class: 'screen win' }, h('div', { class: 'burst' }));
        ['#ff6b81', '#ffd32a', '#7bed9f', '#48dbfb', '#b983ff', '#ff9f43'].forEach((col, i) => { for (let k = 0; k < 3; k++) win.append(h('i', { class: 'cf', style: 'left:' + (40 + ((i * 3 + k) * 57) % 960) + 'px;background:' + col + ';animation-delay:' + (-(i + k * 1.7)) + 's;animation-duration:' + (4 + (i + k) % 4) + 's' })); });
        win.append(h('div', { class: 'winbox v-win' },
          h('div', { class: 'hello', html: bunny({ w: 92, cls: 'jumper' }) + Art.res(j.res, 96) }),
          h('div', { class: 'stars', html: [0, 1, 2].map(i => '<span class="' + (i < stars ? '' : 'off') + '">⭐</span>').join('') }),
          h('div', { class: 'v-gifts' },
            j.out ? h('div', { class: 'gf' }, h('span', { class: 'ic', html: icon(j.out, 40) }), h('span', {}, h('b', {}, ITEMS[j.out].n + ' ×' + stars), h('small', {}, '放进背包了')))
              : h('div', { class: 'gf' }, h('span', { class: 'ic' }, '🪙'), h('span', {}, h('b', {}, '金币 +' + coins), null)),
            h('div', { class: 'gf' }, h('span', { class: 'ic' }, '💗'), h('span', {}, h('b', {}, '和' + r.n + '的好感 +2'), null)),
            res.levelUp ? h('div', { class: 'gf up' }, h('span', { class: 'ic' }, '🌟'), h('span', {}, h('b', {}, '下次难一点 ⬆'), null)) : null),
          res.learn ? h('button', { class: 'learn fold', onclick: e => e.currentTarget.classList.toggle('open') }, h('span', { class: 'c', html: Art.res('cat', 50) }), h('span', { class: 'lk' }, '💡 团子的小发现'), h('div', { class: 'lt', html: App.nwrap(res.learn) })) : null,
          h('div', { class: 'btns' }, h('button', { class: 'btn primary', 'data-home': '1', onclick: () => App.go('map') }, '回山谷 ▸'))));
        App.stage.append(win); sfx.star();
      }
    }
  };

  /* ── 背包、朋友、家、游乐场 ── */
  function openBag() {
    const S = App.S, ids = Object.keys(S.bag), grid = h('div', { class: 'v-grid' }), info = h('div', { class: 'v-info' }, '点一样东西，看看它是什么');
    const who = k => ORDER.filter(id => (S.known[id] || {})[k]).map(id => RES[id].n);
    ids.forEach(k => grid.append(h('button', { class: 'cell', 'data-item': k, onclick: e => {
      grid.querySelectorAll('.cell').forEach(c => c.classList.remove('on')); e.currentTarget.classList.add('on'); sfx.tap();
      info.innerHTML = '<b>' + ITEMS[k].n + '</b>' + ITEMS[k].d + (who(k).length ? '<i>💗 ' + who(k).join('、') + '喜欢</i>' : '') + (ITEMS[k].base ? '<i>🛍️ 小摊上平常卖 🪙' + ITEMS[k].base + '</i>' : '');
    } }, h('span', { class: 'e', html: icon(k, 46) }), h('span', { class: 'c' }, '×' + have(k)), h('span', { class: 'nm' }, ITEMS[k].n))));
    modal('🎒 背包', ids.length ? h('div', {}, grid, info) : h('div', { class: 'v-empty' }, '空空的。去山谷里采点东西吧'));
  }
  function openFriends() {
    const S = App.S, list = h('div', { class: 'v-friends' });
    for (let i = 0; i < 7; i++) {
      const id = ORDER[i], r = id && RES[id], on = r && here(id), known = on ? Object.keys(S.known[id] || {}) : [];
      list.append(h('div', { class: 'fr' + (on ? '' : ' q') }, h('i', { style: 'background:' + (has(i) ? COLORS[i] : '#e9e4ea') }),
        h('span', { class: 'e', html: on ? Art.res(id, 50) : '？' }),
        h('span', { class: 'mid' }, h('span', { class: 'nm' }, on ? r.n : COLOR_NAMES[i] + '色的朋友'), h('span', { class: 'ro' }, on ? (S.fr[id].wish ? '心愿已实现' : hearts(id) >= 3 ? '心愿：' + r.wish.n : r.role) + (areaOf(id) === 'far' ? ' · 河对岸' : '') : i < 3 ? '还没回到山谷' : '在河对岸，还没出来')),
        on ? h('span', { class: 'rt' }, h('span', { class: 'hrow', html: heartRow(hearts(id)) }), h('span', { class: 'kn', html: known.length ? known.map(k => icon(k, 22)).join('') : '<small>还不知道喜欢什么</small>' })) : null));
    }
    modal('📒 朋友和彩虹', list);
  }
  function openHome() {
    modal('🏡 ' + me() + '的家', h('div', { class: 'v-home' },
      h('button', { class: 'btn primary', 'data-sleep': '1', onclick: () => { veilOff(); askSleep(); } }, h('span', { class: 'bi' }, '😴'), '睡到明天', h('small', {}, '东西重新长出来')),
      h('button', { class: 'btn', 'data-room': '1', onclick: () => { veilOff(); App.go('room'); } }, h('span', { class: 'bi' }, '🪑'), '布置小屋', h('small', {}, '买家具、换墙纸')),
      h('button', { class: 'btn', 'data-dressup': '1', onclick: () => { veilOff(); App.go('closet'); } }, h('span', { class: 'bi' }, '👗'), '换装' + ((App.S.newWear || []).length ? ' 🆕' : ''), h('small', {}, '帽子、衣服、配饰'))), [['回山谷', null, 0]]);
  }
  function openPark() { App.go('park'); }
  /* ── 星星游乐场：一个场景，三个小摊各是一个游戏 ── */
  App.screens.park = function () {
    const S = App.S, el = h('div', { class: 'screen pk' });
    const TENT = [['#ff8fab', '#fff'], ['#7cc6f5', '#fff'], ['#ffd166', '#fff']];
    const flags = (() => { let g = '<svg class="pk-flags" width="1024" height="90" viewBox="0 0 1024 90"><path d="M0 18 Q256 70 512 22 Q768 70 1024 18" fill="none" stroke="#c9a3e8" stroke-width="3"/>'; const C = ['#ff8fab', '#ffd166', '#7cc6f5', '#9ad97a', '#c9a3e8']; for (let i = 0; i < 20; i++) { const t = (i + 0.5) / 20, x = t * 1024, half = t < 0.5 ? t * 2 : (t - 0.5) * 2, y = 18 + Math.sin(half * Math.PI) * 26 + (t < 0.5 ? 0 : 0); g += '<path d="M' + (x - 13) + ' ' + y + ' L' + (x + 13) + ' ' + y + ' L' + x + ' ' + (y + 30) + 'z" fill="' + C[i % 5] + '"/>'; } return g + '</svg>'; })();
    const balloons = '<svg class="pk-ball" width="120" height="200" viewBox="0 0 120 200"><path d="M60 196 Q50 160 30 120 M60 196 Q62 150 62 104 M60 196 Q72 160 92 124" stroke="#b9a3c8" stroke-width="1.5" fill="none"/>' +
      [[30, 96, '#ff8fab'], [62, 76, '#ffd166'], [92, 100, '#7cc6f5']].map(b => '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="24" ry="29" fill="' + b[2] + '"/><ellipse cx="' + (b[0] - 8) + '" cy="' + (b[1] - 11) + '" rx="6" ry="9" fill="#fff" opacity=".55"/><path d="M' + (b[0] - 4) + ' ' + (b[1] + 28) + ' h8 l-4 6z" fill="' + b[2] + '"/>').join('') + '</svg>';
    el.append(h('div', { class: 'pk-bg', html: '<div class="pk-sun"></div>' + flags + '<div class="pk-hill"></div><div class="pk-ground"></div><div class="pk-wheel">' + Art.wheel(330) + '</div>' + balloons }),
      h('div', { class: 'topbar' }, h('button', { class: 'round', onclick: () => App.go('map') }, '◂'), h('div', { class: 'pill', style: 'font-size:22px' }, '🎡 星星游乐场'), h('div', { class: 'pill' }, '🪙 ' + S.coins)),
      h('div', { class: 'pk-row' }, Object.keys(App.GAMES).map((id, i) => {
        const G = App.GAMES[id], left = gameCoins(id);
        return h('button', { class: 'pk-tent', 'data-game': id, style: '--a:' + TENT[i % 3][0] + ';--b:' + TENT[i % 3][1], onclick: () => App.go('game', id) },
          h('div', { class: 'aw' }), h('div', { class: 'bd' }, h('div', { class: 'e', html: Art.pic(G.pic, 86) }), h('div', { class: 'n' }, G.n), h('div', { class: 'd' }, G.d), h('div', { class: 'cn' + (/领完/.test(left) ? ' off' : '') }, left)));
      })),
      h('div', { class: 'pk-bun', html: App.bunny({ w: 120, cls: 'jumper' }) }));
    App.stage.append(el);
    App.music.tune && App.music.tune('map');
  };
  function gameCoins(id) {
    const k = App.S.seen['gd_' + id], n = k && k.day === App.S.day ? k.n : 0;
    return n >= 2 ? '今天的金币领完了' : '🪙 今天还能领 ' + (2 - n) + ' 次';
  }
  function askSleep() {
    const S = App.S, left = SPOTS.filter(sp => spotOpen(sp) && S.got[sp.id] !== S.day).length;
    const canSell = S.fr.pig.told >= 1 && S.stallDay !== S.day && Object.keys(ITEMS).some(k => ITEMS[k].base && have(k) > 0);
    const notes = h('div', { class: 'v-sleepq' }, h('div', {}, '睡一觉，山谷里的东西会重新长出来。'),
      left ? h('div', { class: 'w' }, '🌱 今天还有 ' + left + ' 处没采') : null, canSell ? h('div', { class: 'w' }, '🛍️ 今天还没摆摊') : null);
    modal('😴 要睡到明天吗？', notes, [['再玩一会', null, 0], ['睡觉', sleep, 1]]);
  }
  function sleep() {
    const S = App.S;
    const night = h('div', { class: 'v-night' }, h('div', { class: 'moon' }), h('div', { class: 'zz' }, '晚安，' + me() + '…'),
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => h('div', { class: 'st', style: 'left:' + (60 + i * 96) + 'px;top:' + (60 + (i * 97) % 300) + 'px;animation-delay:' + (-i * 0.3) + 's' })));
    App.stage.append(night);
    setTimeout(() => {
      S.day++; S.got = {}; S.at = 'home'; App.save();
      App.go('map'); toast('☀️ 第 ' + S.day + ' 天　山谷里的东西又长出来啦');
    }, 2300);
  }
  function ending() {
    App.go('map');
    modal('🌈 第一幕完成', h('div', { class: 'v-end' }, h('div', { class: 'bow', html: rainbow(null, 420) }),
      h('div', {}, '红、橙、黄三种颜色回来了！'), h('div', {}, '小桥修好了，对岸还有四位朋友在等你。'), h('small', {}, '点地图上的「去对岸」，或者左下角的卡片，就能过桥。')), [['好的 ▸', null, 1]], 'lockv');
  }
  function endingFar() {
    App.go('map');
    modal('🌈 对岸又热闹起来了', h('div', { class: 'v-end' }, h('div', { class: 'bow', html: rainbow(null, 420) }),
      h('div', {}, '绿、青、蓝、紫四种颜色回来了！'), h('div', {}, '彩虹谷那边还有朋友在等你，去把彩虹补完整吧。'), h('small', {}, '点「坐船去彩虹谷」，或者左下角的卡片，就能过河。')), [['好的 ▸', null, 1]], 'lockv');
  }
  function ending2() {
    App.go('map');
    modal('🌈 彩虹完整了', h('div', { class: 'v-end' }, h('div', { class: 'bow', html: rainbow(7, 420) }),
      h('div', {}, '七种颜色全都回来了！'), h('div', {}, '七位朋友都实现了心愿，彩虹谷又热闹起来了。'),
      h('div', { class: 'v-endfr', html: ORDER.map(k => Art.res(k, 54)).join('') }),
      h('small', {}, '还可以继续和朋友们一起做东西，难度会越来越高；也可以摆摊、布置山谷、换装。')), [['好的 ▸', null, 1]], 'lockv');
  }

  /* ───── 河对岸：花园、邮局、钟楼、舞台 ───── */
  const HERO_FAR = { bridge: [130, 470], sheep: [520, 586], otter: [526, 396], owl: [836, 420], deer: [530, 676] };
  /* 河对岸的布景（静态，不加动画）：荷花池、小风车、花坛、路灯、路牌、蘑菇和石头 */
  const FARDECO = (() => {
    const lamp = (x, y) => '<g transform="translate(' + x + ' ' + y + ')"><ellipse cx="0" cy="46" rx="10" ry="3" fill="#3c5a46" opacity=".2"/><rect x="-2.5" y="4" width="5" height="42" rx="2" fill="#7a6a80"/><path d="M-9 4 H9 L6 -8 H-6z" fill="#fff6cf" stroke="#7a6a80" stroke-width="2"/><circle cx="0" cy="-2" r="16" fill="#ffe9a8" opacity=".35"/><path d="M-7 -8 L0 -14 L7 -8z" fill="#7a6a80"/></g>';
    const flowers = (x, y, cols) => { let g = '<g transform="translate(' + x + ' ' + y + ')"><ellipse cx="34" cy="20" rx="42" ry="14" fill="#9fd88e"/>'; for (let i = 0; i < 9; i++) { const fx = 6 + (i % 5) * 14 + (i > 4 ? 7 : 0), fy = i > 4 ? 22 : 12; g += '<path d="M' + fx + ' ' + (fy + 8) + ' V' + (fy + 2) + '" stroke="#5fae6a" stroke-width="2"/><circle cx="' + fx + '" cy="' + fy + '" r="5" fill="' + cols[i % cols.length] + '"/><circle cx="' + fx + '" cy="' + fy + '" r="1.8" fill="#fff6c2"/>'; } return g + '</g>'; };
    const shroom = (x, y, c) => '<g transform="translate(' + x + ' ' + y + ')"><ellipse cx="0" cy="12" rx="9" ry="2.5" fill="#3c5a46" opacity=".2"/><rect x="-3.5" y="0" width="7" height="12" rx="3" fill="#fff8ef"/><path d="M-11 2 Q-10 -11 0 -11 Q10 -11 11 2z" fill="' + c + '"/><circle cx="-4" cy="-5" r="2" fill="#fff"/><circle cx="4" cy="-2" r="1.6" fill="#fff"/></g>';
    const stone = (x, y, r) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + r * 0.62 + '" fill="#cfd5dc"/><ellipse cx="' + (x - r * 0.25) + '" cy="' + (y - r * 0.2) + '" rx="' + r * 0.45 + '" ry="' + r * 0.22 + '" fill="#eef1f4"/>';
    return '' +
      /* 远处小山上的风车 */
      '<g transform="translate(486 214)"><path d="M-8 60 L-4 0 H4 L8 60z" fill="#f4ead8" stroke="#d8c4a4" stroke-width="2"/><path d="M-10 4 L0 -8 L10 4z" fill="#ff8fab"/><g fill="#fff" stroke="#e0cfe6" stroke-width="1.5"><path d="M0 -2 L4 -34 L-3 -34z"/><path d="M0 -2 L32 2 L32 -5z"/><path d="M0 -2 L-4 30 L3 30z"/><path d="M0 -2 L-32 -6 L-32 1z"/></g><circle cx="0" cy="-2" r="3.5" fill="#c9a3e8"/><rect x="-3" y="40" width="6" height="12" rx="2" fill="#c98f5f"/></g>' +
      /* 荷花池 */
      '<ellipse cx="764" cy="372" rx="78" ry="26" fill="#e7d8b8"/><ellipse cx="764" cy="370" rx="70" ry="21" fill="#8fd3f2"/><ellipse cx="748" cy="364" rx="40" ry="8" fill="#c9eefc" opacity=".8"/>' +
      '<g fill="#6fc27e"><path d="M730 374 a10 5 0 1 1 1 0 l-9 -3z"/><path d="M790 366 a12 6 0 1 1 1 0 l-10 -3z"/><path d="M774 382 a8 4 0 1 1 1 0 l-7 -2z"/></g>' +
      '<g transform="translate(790 358)"><path d="M0 0 Q-6 -10 0 -14 Q6 -10 0 0z" fill="#ffb3c7"/><path d="M0 0 Q-10 -6 -8 -12 Q-2 -6 0 0z M0 0 Q10 -6 8 -12 Q2 -6 0 0z" fill="#ff8fab"/></g>' +
      '<path d="M700 362 Q696 340 702 330 M708 364 Q708 344 714 336 M826 364 Q830 344 824 334" stroke="#7fb86a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="702" cy="330" rx="3" ry="7" fill="#a8794c"/><ellipse cx="824" cy="334" rx="3" ry="7" fill="#a8794c"/>' +
      /* 花坛和小花丛 */
      flowers(880, 470, ['#7cc6f5', '#ff8fab', '#fff']) + flowers(250, 650, ['#ffd166', '#ff9f43', '#ff8fab']) +
      /* 路灯 */
      lamp(300, 418) + lamp(660, 380) +
      
      /* 蘑菇、石头 */
      shroom(160, 330, '#ff6b81') + shroom(176, 340, '#ffb3c7') + shroom(980, 640, '#ff6b81') + shroom(620, 650, '#c9a3e8') +
      stone(140, 560, 12) + stone(160, 572, 8) + stone(470, 350, 10) + stone(940, 420, 9);
  })();
  function farScene(S) {
    const lit = id => here(id) && hearts(id) >= 1, grey = id => !here(id);
    const trees = [[860, 262, 'pine'], [944, 300, 'round'], [196, 236, 'round'], [404, 236, 'pine'], [960, 560, 'pine'], [30, 600, 'round']];
    return '<div class="v-sky"></div><div class="v-sun"></div>' + rainbow(null) +
      '<div class="v-cloud" style="top:50px;animation-duration:80s"></div><div class="v-cloud s" style="top:120px;animation-duration:110s;animation-delay:-50s"></div>' +
      '<div class="v-land"><div class="v-gext far"></div><svg width="1024" height="720" viewBox="0 0 1024 720"><defs><linearGradient id="fg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f3d2"/><stop offset="1" stop-color="#b7e6bb"/></linearGradient>' +
      '<linearGradient id="friver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8e0fb"/><stop offset="1" stop-color="#79c6ee"/></linearGradient></defs>' +
      '<ellipse cx="760" cy="300" rx="380" ry="100" fill="#d3ecdf"/><ellipse cx="300" cy="320" rx="360" ry="100" fill="#cdeccb"/><rect x="0" y="300" width="1024" height="420" fill="url(#fg1)"/>' +
      '<path d="M40 250 Q90 400 50 520 T90 730" fill="none" stroke="#6b4650" stroke-width="109" stroke-linecap="round"/><path d="M40 250 Q90 400 50 520 T90 730" fill="none" stroke="#fdf3d8" stroke-width="104" stroke-linecap="round"/><path d="M40 250 Q90 400 50 520 T90 730" fill="none" stroke="url(#friver)" stroke-width="80" stroke-linecap="round"/>' +
      '<path class="v-flow" d="M40 250 Q90 400 50 520 T90 730" fill="none" stroke="#e8f8ff" stroke-width="6" stroke-linecap="round" stroke-dasharray="16 46"/>' +
      '<path d="M130 470 Q300 470 520 420 T860 430 M520 420 Q520 520 520 600 M520 600 Q520 650 560 690 M520 600 Q380 610 250 600" fill="none" stroke="#f1e2c4" stroke-width="34" stroke-linecap="round"/>' +
      '<path d="M130 470 Q300 470 520 420 T860 430 M520 420 Q520 520 520 600 M520 600 Q520 650 560 690 M520 600 Q380 610 250 600" fill="none" stroke="#fff6e4" stroke-width="24" stroke-linecap="round"/>' +
      (bridgeOk() ? '<g transform="translate(20 444)"><path d="M0 40 Q60 0 120 40" fill="none" stroke="#b9794c" stroke-width="20" stroke-linecap="round"/><path d="M0 40 Q60 0 120 40" fill="none" stroke="#e8b88a" stroke-width="10" stroke-linecap="round" stroke-dasharray="10 6"/></g>' : '<g transform="translate(20 444)"><path d="M0 40 Q18 24 40 20 M120 40 Q102 24 82 20" fill="none" stroke="#b9794c" stroke-width="16" stroke-linecap="round"/><path d="M0 40 Q18 24 40 20 M120 40 Q102 24 82 20" fill="none" stroke="#e8b88a" stroke-width="7" stroke-linecap="round" stroke-dasharray="8 6"/></g>') +
      FARDECO + '</svg>' + (bridgeOk() ? '' : '<div class="v-boat far">' + BOAT(70) + '</div>') + trees.map(t => '<div class="v-tree" style="left:' + t[0] + 'px;top:' + t[1] + 'px;z-index:' + (10 + Math.floor((t[1] + 84) / 20)) + '">' + Art.tree(t[2], 70) + '</div>').join('') + '</div>' +
      house(330, 330, { wall: '#eef8ff', roof: '#7fd0f5', roof2: '#48b9e8', door: '#2f8fc8', sign: '<rect x="80" y="46" width="20" height="14" rx="2" fill="#48b9e8"/><path d="M80 47 L90 55 L100 47" fill="none" stroke="#fff" stroke-width="2"/>', chimney: 1, grey: grey('otter'), lit: lit('otter') }) +
      '<div class="v-place2' + (grey('owl') ? ' grey' : '') + '" style="left:600px;top:126px">' + Art.tower(134) + '</div>' +
      '<div class="v-place2' + (grey('sheep') ? ' grey' : '') + '" style="left:180px;top:452px">' + Art.garden(250) + '</div>' +
      '<div class="v-place2' + (grey('deer') ? ' grey' : '') + '" style="left:640px;top:488px">' + Art.stage(290) + '</div>';
  }
  function farTags(land, walk) {
    const S = App.S;
    [['otter', 330, 168], ['owl', 667, 96], ['sheep', 305, 432], ['deer', 785, 470]].forEach(t => land.append(h('div', { class: 'tag' + (here(t[0]) ? '' : ' lock'), style: 'left:' + t[1] + 'px;top:' + t[2] + 'px' }, here(t[0]) ? RES[t[0]].place : '🔒 ' + RES[t[0]].place.slice(-2))));
    land.append(h('button', { class: 'v-cross back', 'data-cross': 'near', style: 'left:30px;top:540px', onclick: () => walk('bridge', () => cross('near')) }, bridgeOk() ? '◂ 回彩虹谷' : '◂ 坐船去彩虹谷'));
  }
  /* 任务卡：朋友在河的另一边，就先过桥再去找他 */
  function goRes(id) {
    const S = App.S;
    if (areaOf(id) !== S.area) {
      S.area = areaOf(id); S.at = id; App.save(); App.go('map');
      if (S.fr[id].told >= hearts(id)) setTimeout(() => { if (!App.stage.querySelector('.veil,.dlgwrap')) openRes(id); }, 500);
      return;
    }
    const b = App.stage.querySelector('[data-res="' + id + '"]');
    if (b) b.click(); else openRes(id);
  }
  function goHome() {
    const S = App.S;
    if (S.area !== 'near') { S.area = 'near'; S.at = 'home'; App.save(); App.go('map'); setTimeout(openHome, 500); return; }
    const b = App.stage.querySelector('[data-home]'); if (b) b.click(); else openHome();
  }

  /* ── 派派的衣橱：蝴蝶结、帽子、衣服、配饰 ── */
  const WARD = {
    bows: { t: '蝴蝶结', key: 'bow', list: 'bows', head: true, goods: [['gold', 0, '金色蝴蝶结'], ['pink', 10, '樱花粉'], ['mint', 10, '薄荷绿'], ['lav', 10, '薰衣草紫'], ['red', 10, '草莓红'], ['sky', 10, '晴空蓝']] },
    hats: { t: '帽子', key: 'hat', list: 'hats', head: true, goods: [['none', 0, '不戴'], ['flower', 15, '小花环'], ['beret', 20, '贝雷帽'], ['straw', 20, '遮阳草帽'], ['chef', 25, '厨师帽'], ['crown', 40, '星星皇冠']] },
    dress: { t: '衣服', key: 'dress', list: 'dresses', goods: [['apron', 0, '爱心围裙'], ['sweater', 20, '条纹毛衣'], ['overalls', 25, '背带裤'], ['sailor', 30, '水手服'], ['dress', 35, '公主裙'], ['tutu', 40, '芭蕾纱裙']] },
    acc: { t: '配饰', key: 'acc', list: 'accs', goods: [['none', 0, '不戴'], ['necklace', 15, '珍珠项链'], ['glasses', 15, '圆圆眼镜'], ['scarf', 20, '暖暖围巾'], ['bag', 20, '小挎包'], ['wand', 30, '魔法棒'], ['wings', 40, '小翅膀']] }
  };
  App.screens.closet = function () {
    const S = App.S, nw = S.newWear = S.newWear || [];
    let tab = nw.length ? nw[0].split(':')[0] : 'dress';
    const el = h('div', { class: 'screen v-closet' }), coins = h('div', { class: 'pill' });
    const show = h('div', { class: 'cl-show' }), side = h('div', { class: 'cl-side' });
    el.append(h('div', { class: 'topbar' }, h('button', { class: 'round', onclick: () => App.go('map') }, '◂'), h('div', { class: 'pill', style: 'font-size:22px' }, '👗 ' + me() + '的衣橱'), coins), show, side);
    App.stage.append(el);
    const nameOf = (k, id) => (WARD[k].goods.find(g => g[0] === id) || [])[2] || '';
    function draw() {
      coins.textContent = '🪙 ' + S.coins;
      show.innerHTML = '<div class="cl-light"></div><div class="cl-mirror"></div>' + bunny({ w: 230, cls: 'jumper' }) +
        '<div class="cl-now">' + [nameOf('dress', S.dress), S.hat && S.hat !== 'none' ? nameOf('hats', S.hat) : '', S.acc && S.acc !== 'none' ? nameOf('acc', S.acc) : '', nameOf('bows', S.bow)].filter(Boolean).join(' · ') + '</div>';
      side.innerHTML = '';
      side.append(h('div', { class: 'cl-tabs' }, Object.keys(WARD).map(k => h('button', { class: 'cl-tab' + (tab === k ? ' on' : ''), 'data-tab': k, onclick: () => { tab = k; sfx.tap(); draw(); } },
        WARD[k].t, nw.some(x => x.indexOf(k + ':') === 0) ? h('i', { class: 'cl-new' }, '新') : null))));
      const W = WARD[tab], grid = h('div', { class: 'cl-grid' });
      W.goods.forEach(g => {
        const own = g[1] === 0 || S[W.list].includes(g[0]), on = (S[W.key] || (W.key === 'hat' || W.key === 'acc' ? 'none' : '')) === g[0], fresh = nw.includes(tab + ':' + g[0]);
        const head = W.head || g[0] === 'glasses', look = { w: head ? 78 : 70, body: !head }; look[W.key] = g[0];
        grid.append(h('button', { class: 'cl-card' + (on ? ' on' : '') + (own ? '' : S.coins < g[1] ? ' poor' : ' buy'), 'data-wear': tab + ':' + g[0], onclick: () => {
          if (!own) {
            if (S.coins < g[1]) { toast('🪙 金币还不够，和朋友一起做点东西就能赚'); sfx.bad(); return; }
            S.coins -= g[1]; S[W.list].push(g[0]); sfx.coin(); toast('买到了「' + g[2] + '」');
          } else sfx.pop();
          S[W.key] = g[0]; const i = nw.indexOf(tab + ':' + g[0]); if (i >= 0) nw.splice(i, 1);
          App.save(); draw();
        } }, fresh ? h('i', { class: 'cl-new' }, '新') : null, h('div', { class: 'g', html: bunny(look) }), h('div', { class: 'n' }, g[2]),
          h('div', { class: 'p' }, on ? (g[0] === 'none' ? '✓ 不戴' : '✓ ' + (tab === 'dress' ? '穿着' : '戴着')) : own ? '换上' : '🪙 ' + g[1])));
      });
      side.append(grid);
    }
    draw();
  };

  /* ── 布置山谷 ── */
  function decorBar(el) {
    const S = App.S;
    const layer = h('div', { class: 'v-place', 'data-place': '1' });
    layer.addEventListener('click', e => {
      const it = DECOR.find(x => x.id === decorPick), x = Math.round(e.offsetX), y = Math.round(e.offsetY);
      if (y < 300 || y > 600) { toast('放在草地上吧'); return; }
      if ((S.dinv[it.id] || 0) > 0) S.dinv[it.id]--;
      else if (S.coins >= it.c) S.coins -= it.c;
      else { toast('🪙 不够，' + it.n + '要 ' + it.c); return; }
      S.decor.push({ id: it.id, x, y }); App.save(); sfx.pop(); flyup('🌷 +' + it.p, x - 20, y - 70); App.go('map');
    });
    el.append(layer);
    el.append(h('div', { class: 'v-tray' },
      DECOR.map(it => h('button', { class: 'ti' + (decorPick === it.id ? ' on' : ''), 'data-pick': it.id, onclick: () => { decorPick = it.id; App.go('map'); } },
        h('span', { class: 'e', html: Art.decor(it.id, 44) }), h('span', { class: 'nm' }, it.n), h('span', { class: 'c' }, (S.dinv[it.id] || 0) > 0 ? '有 ' + S.dinv[it.id] : '🪙' + it.c + '　🌷+' + it.p))),
      h('button', { class: 'btn primary', 'data-decor-done': '1', onclick: () => { decorOn = false; App.go('map'); } }, '✓ 好了')));
    el.append(h('div', { class: 'v-tip' }, '选一样，点草地摆上去；点已经摆好的可以收回来。🌷 越高，小摊的客人越多'));
  }

  /* ───── 摆摊：自己定价，看一天卖出多少 ───── */
  App.screens.stall = function () {
    const S = App.S, stage = App.stage;
    const goods = Object.keys(ITEMS).filter(k => ITEMS[k].base && have(k) > 0);
    const put = {}, price = {};
    goods.forEach(k => { put[k] = have(k); price[k] = (S.seen['price_' + k]) || ITEMS[k].base; });
    const el = h('div', { class: 'screen v-stallscr' });
    const shelf = h('div', { class: 'shelf' }), street = h('div', { class: 'street' }), foot = h('div', { class: 'foot' });
    el.append(h('div', { class: 'topbar' }, h('button', { class: 'round', onclick: () => App.go('map') }, '◂'), h('div', { class: 'pill', style: 'font-size:22px' }, '🛍️ ' + me() + '的小摊'),
      h('div', { class: 'pill', 'data-coins': '1' }, '🪙 ' + S.coins)), h('div', { class: 'body' }, shelf, street), foot);
    stage.append(el);
    const stepper = (get, set, min, max) => {
      const v = h('b', {}, get());
      const mk = (d, t) => h('button', { class: 'st', onclick: () => { set(Math.max(min, Math.min(max(), get() + d))); v.textContent = get(); sfx.tap(); } }, t);
      return h('span', { class: 'stepper' }, mk(-1, '−'), v, mk(1, '＋'));
    };
    function setup() {
      shelf.innerHTML = ''; foot.innerHTML = ''; street.innerHTML = '';
      const done = S.stallDay === S.day;
      street.append(h('div', { class: 'awn' }), h('div', { class: 'keeper', html: bunny({ w: 110, cls: 'bobber2' }) }),
        h('div', { class: 'note' }, done ? '今天收摊啦，睡一觉明天再来 🌙' : !goods.length ? '还没有可以卖的东西。先和朋友一起做点什么吧' : '今天大约来 ' + Rules.visitorsFor(pretty()) + ' 位客人'));
      if (done || !goods.length) return;
      goods.forEach(k => {
        const it = ITEMS[k];
        shelf.append(h('div', { class: 'row', 'data-row': k }, h('div', { class: 'e', html: icon(k, 56) }),
          h('div', { class: 'col' }, h('div', { class: 'lb' }, it.n + '　有 ' + have(k) + ' 个'), stepper(() => put[k], v => { put[k] = v; }, 0, () => have(k))),
          h('div', { class: 'col' }, h('div', { class: 'lb' }, '每个卖　平常 🪙' + it.base), stepper(() => price[k], v => { price[k] = v; }, 1, () => Rules.priceMax(it.base)))));
      });
      foot.append(h('button', { class: 'btn primary', 'data-open': '1', onclick: open }, '开张 🔔'));
    }
    function open() {
      const stock = goods.filter(k => put[k] > 0).map(k => ({ id: k, n: put[k], price: price[k], base: ITEMS[k].base }));
      if (!stock.length) { toast('至少摆一样东西'); return; }
      goods.forEach(k => { S.seen['price_' + k] = price[k]; });
      const rng = Logic.makeRng((S.seed * 131 + S.day * 7919) >>> 0);
      const day = Rules.stallDay(rng, stock, Rules.visitorsFor(pretty()));
      Object.keys(day.sold).forEach(k => add(k, -day.sold[k]));
      S.coins += day.revenue; S.stallDay = S.day; App.save();
      el._day = day;
      foot.innerHTML = ''; shelf.querySelectorAll('.st').forEach(b => { b.disabled = true; });
      let i = 0, got = 0;
      const next = () => {
        if (!el.isConnected) return;
        if (i >= day.visits.length) { setTimeout(summary, 500); return; }
        const v = day.visits[i], c = h('div', { class: 'cust' }, h('span', { class: 'f', html: Art.passer(i, 78) }),
          h('span', { class: 'say ' + (v.bought ? 'yes' : 'no'), html: !v.id ? '卖光啦…' : v.bought ? icon(v.id, 26) + ' 买！🪙+' + v.price : icon(v.id, 26) + ' 太贵啦' }));
        street.append(c);
        if (v.bought) { sfx.coin(); got += v.price; el.querySelector('[data-coins]').textContent = '🪙 ' + (S.coins - day.revenue + got); } else sfx.pop();
        setTimeout(() => c.remove(), 1050); i++;
        setTimeout(next, App.fastStall ? 60 : 1100);
      };
      next();
      function summary() {
        const box = h('div', { class: 'v-sum' });
        if (!day.lines.length) box.append(h('div', { class: 'ln' }, '今天一个也没卖出去…明天把价钱调低一点试试'));
        day.lines.forEach(l => box.append(h('div', { class: 'ln', html: icon(l.id, 30) + ' ' + l.n + ' 个 × 🪙' + l.price + ' = <b>🪙' + l.sum + '</b>' })));
        if (day.lines.length) box.append(h('div', { class: 'tot', html: (day.lines.length > 1 ? day.lines.map(l => l.sum).join(' + ') + ' = ' : '今天一共赚了 ') + '<b>🪙 ' + day.revenue + '</b>' }));
        const missed = day.visits.filter(v => v.id && !v.bought).length;
        if (missed) box.append(h('div', { class: 'hint' }, '有 ' + missed + ' 位客人嫌贵，没有买。明天可以便宜一点试试'));
        else if (day.lines.length) box.append(h('div', { class: 'hint' }, '来的客人都买了。明天可以贵一点点试试'));
        modal('🌙 收摊啦', box);
        el.querySelector('[data-coins]').textContent = '🪙 ' + S.coins;
        setup();
      }
    }
    setup();
    if (!S.seen.stall) { S.seen.stall = 1; App.save(); setTimeout(() => dialog([{ who: 'pig', t: '想摆几个、卖多少钱，都由你定。' }, { who: 'pig', t: '太贵没人买，太便宜赚得少。试试看！' }]), 300); }
  };
})();

/* ───── 手画小图标：把画面上的系统表情（金币、星星、按钮图标等）换成同一套可可色描边的手画图 ─────
   只在彩虹谷加载；新出现的文字才处理，平时没有任何开销 */
(function () {
  'use strict';
  const L = '#6b4650', S = ' stroke="' + L + '" stroke-width="2" stroke-linejoin="round"';
  const star = (cx, cy, R, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(2) + ' ' + (cy + q * Math.sin(a)).toFixed(2); } return d + 'Z'; };
  const spark = (x, y, R) => 'M' + x + ' ' + (y - R) + 'Q' + x + ' ' + y + ' ' + (x + R) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + R) + 'Q' + x + ' ' + y + ' ' + (x - R) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - R) + 'Z';
  const slash = '<path d="M6 6 L26 26" stroke="' + L + '" stroke-width="5.4" stroke-linecap="round"/><path d="M6 6 L26 26" stroke="#ff6f8f" stroke-width="2.6" stroke-linecap="round"/>';
  const note = f => '<ellipse cx="11" cy="23" rx="5" ry="4" transform="rotate(-20 11 23)" fill="' + f + '"' + S + '/><path d="M15.4 22 V6.5" stroke="' + L + '" stroke-width="2.4" stroke-linecap="round"/><path d="M15.4 6.5 q8 1.5 9 9.5 q-3.5 -4.5 -9 -4.5z" fill="' + f + '"' + S + '/>';
  const bell = f => '<circle cx="16" cy="25.4" r="2.8" fill="' + f + '"' + S + '/><path d="M16 5.5 c-5.6 0 -8.2 4 -8.2 9 v5 l-3 3.6 h22.4 l-3 -3.6 v-5 c0 -5 -2.6 -9 -8.2 -9z" fill="' + f + '"' + S + '/><circle cx="16" cy="4.6" r="1.7" fill="' + f + '"' + S + '/><path d="M11 12 q1 -3 3.5 -3.8" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".85"/>';
  const HEART = 'M16 27 C6 20 3.5 15 3.5 11 a6.2 6.2 0 0 1 12.5 -2.6 a6.2 6.2 0 0 1 12.5 2.6 C28.5 15 26 20 16 27z';
  const heart = f => '<path d="' + HEART + '" fill="' + f + '"' + S + '/><path d="M7.4 10.6 a3.4 3.4 0 0 1 3.4 -2.8" stroke="' + (f === '#fff' ? '#ffd0dc' : '#fff') + '" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/>';
  const I = {
    '🪙': '<circle cx="16" cy="16" r="12.6" fill="#ffc83d"' + S + '/><circle cx="16" cy="16" r="8.8" fill="#ffdb6e" stroke="#e8a52a" stroke-width="1.6"/><path d="' + star(16, 16.6, 5.4, 2.4) + '" fill="#f5b330"/><path d="M8.6 11.4 a9.6 9.6 0 0 1 6 -4.6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/>',
    '⭐': '<path d="' + star(16, 17, 13.6, 6.3) + '" fill="#ffd34d"' + S + '/><path d="M11.5 13.8 l2.2 -1" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>',
    '🌷': '<path d="M16 30.5 V18" stroke="#4fa86a" stroke-width="3.4" stroke-linecap="round"/><path d="M16 28 q-8.5 -.6 -10 -9 q7.4 .6 10 7z" fill="#7fd08f"' + S + '/><path d="M6.5 6.5 Q6 22 16 22 Q26 22 25.5 6.5 L20.6 10.8 L16 4 L11.4 10.8 Z" fill="#ff7aa2"' + S + '/><path d="M10.4 11.5 q.3 5 3 7.2" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".75"/>',
    '☀': [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return '<path d="M' + (16 + 10.5 * Math.cos(a)).toFixed(1) + ' ' + (16 + 10.5 * Math.sin(a)).toFixed(1) + ' L' + (16 + 14 * Math.cos(a)).toFixed(1) + ' ' + (16 + 14 * Math.sin(a)).toFixed(1) + '" stroke="#ffa62e" stroke-width="2.8" stroke-linecap="round"/>'; }).join('') + '<circle cx="16" cy="16" r="7.4" fill="#ffd34d"' + S + '/><circle cx="13.6" cy="13.8" r="1.8" fill="#fff" opacity=".8"/>',
    '🔒': '<path d="M10.5 15 V11 a5.5 5.5 0 0 1 11 0 V15" fill="none" stroke="' + L + '" stroke-width="5.4"/><path d="M10.5 15 V11 a5.5 5.5 0 0 1 11 0 V15" fill="none" stroke="#e7dce2" stroke-width="2.4"/><rect x="6.5" y="14" width="19" height="14.5" rx="3.6" fill="#ffcf4a"' + S + '/><circle cx="16" cy="20" r="2.2" fill="' + L + '"/><rect x="15.1" y="20" width="1.8" height="4.6" rx=".9" fill="' + L + '"/>',
    '💬': '<path d="M7 5 h18 a4.5 4.5 0 0 1 4.5 4.5 v9 a4.5 4.5 0 0 1 -4.5 4.5 h-10 l-6.5 5.5 v-5.5 h-1.5 a4.5 4.5 0 0 1 -4.5 -4.5 v-9 a4.5 4.5 0 0 1 4.5 -4.5z" fill="#fff"' + S + '/><circle cx="10.5" cy="14" r="2" fill="#ff8fab"/><circle cx="16" cy="14" r="2" fill="#ff8fab"/><circle cx="21.5" cy="14" r="2" fill="#ff8fab"/>',
    '🎒': '<path d="M12 9.5 a4 4 0 0 1 8 0" fill="none" stroke="' + L + '" stroke-width="2.2"/><rect x="6.5" y="9" width="19" height="20" rx="6.5" fill="#ff9fb8"' + S + '/><path d="M7 15 q9 4 18 0" fill="none" stroke="' + L + '" stroke-width="1.6"/><rect x="10.5" y="18.5" width="11" height="7.5" rx="3" fill="#ffd0dc" stroke="' + L + '" stroke-width="1.6"/><circle cx="16" cy="16.6" r="1.3" fill="#ffcf4a" stroke="' + L + '" stroke-width="1"/>',
    '📒': '<rect x="7" y="4" width="19" height="24.5" rx="3" fill="#8fd3a8"' + S + '/><path d="M11.4 4.5 V28" stroke="' + L + '" stroke-width="1.6"/><path d="M18.8 20 c-4.6 -3 -5.4 -5 -5.4 -6.4 a2.6 2.6 0 0 1 5.4 -.9 a2.6 2.6 0 0 1 5.4 .9 c0 1.4 -.8 3.4 -5.4 6.4z" fill="#ff8fab" stroke="' + L + '" stroke-width="1.4"/>',
    '🔨': '<path d="M9.5 27.5 L19 14" stroke="' + L + '" stroke-width="6.2" stroke-linecap="round"/><path d="M9.5 27.5 L19 14" stroke="#d9a86c" stroke-width="3.2" stroke-linecap="round"/><rect x="12.5" y="4.5" width="15" height="7.2" rx="2" transform="rotate(35 20 8.1)" fill="#c3cde0"' + S + '/>',
    '🎵': note('#b18cf0'),
    '🔇': note('#d8ccd3') + slash,
    '🔔': bell('#ffcf4a'),
    '🔕': bell('#e3d9df') + slash,
    '🔊': '<path d="M4.5 12 h5 l7.5 -6.5 v21 l-7.5 -6.5 h-5z" fill="#ff9fb8"' + S + '/><path d="M21 11 q3 5 0 10 M24.8 7.5 q5.4 8.5 0 17" fill="none" stroke="' + L + '" stroke-width="2.2" stroke-linecap="round"/>',
    '💡': '<rect x="11.5" y="22.5" width="9" height="6" rx="2" fill="#c9b8c0"' + S + '/><path d="M16 3.5 a8.6 8.6 0 0 0 -5 15.6 v3.9 h10 v-3.9 a8.6 8.6 0 0 0 -5 -15.6z" fill="#fff07a"' + S + '/><path d="M13.5 19 l1.4 -4.5 l1.1 2 l1.1 -2 l1.4 4.5" fill="none" stroke="#e0a020" stroke-width="1.4" stroke-linejoin="round"/><path d="M11.2 10 q.6 -3 3.4 -4" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    '🍽': '<path d="M5 22 a11 10 0 0 1 22 0z" fill="#fff1c9"' + S + '/><rect x="3" y="21.5" width="26" height="4" rx="2" fill="#fff"' + S + '/><circle cx="16" cy="10.6" r="2.2" fill="#ffcf4a" stroke="' + L + '" stroke-width="1.6"/><path d="M9.5 18 q1 -4 4.5 -5.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
    '⏬': '<path d="M9 6.5 l7 7 l7 -7 M9 15.5 l7 7 l7 -7" fill="none" stroke="' + L + '" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 6.5 l7 7 l7 -7 M9 15.5 l7 7 l7 -7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    '✨': '<path d="' + spark(13, 18, 10.5) + '" fill="#ffd34d" stroke="' + L + '" stroke-width="1.8" stroke-linejoin="round"/><path d="' + spark(24.5, 8, 5.6) + '" fill="#fff3a8" stroke="' + L + '" stroke-width="1.6" stroke-linejoin="round"/><path d="' + spark(25, 24, 3.6) + '" fill="#ffb3c6" stroke="' + L + '" stroke-width="1.4" stroke-linejoin="round"/>',
    '🚚': '<rect x="2.5" y="8.5" width="17" height="14" rx="2.2" fill="#f3d6b3"' + S + '/><path d="M19.5 12.5 h6 l4 5 v5 h-10z" fill="#ff9fb8"' + S + '/><path d="M21.5 14.5 h3.4 l2.4 3 h-5.8z" fill="#dff3ff" stroke="' + L + '" stroke-width="1.4"/><circle cx="8.5" cy="24" r="3.4" fill="#8c7482"' + S + '/><circle cx="23.5" cy="24" r="3.4" fill="#8c7482"' + S + '/>',
    '↩': '<path d="M7.5 13 h11.5 a6.5 6.5 0 0 1 0 13 h-6 M12.5 7.5 L7 13 L12.5 18.5" fill="none" stroke="' + L + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    '🗑': '<path d="M13 7 v-2.2 h6 V7" fill="none" stroke="' + L + '" stroke-width="2"/><path d="M8 11 h16 l-1.5 15.5 a2.2 2.2 0 0 1 -2.2 2 h-8.6 a2.2 2.2 0 0 1 -2.2 -2z" fill="#e3d9df"' + S + '/><rect x="5.5" y="7" width="21" height="4" rx="2" fill="#c9b8c0"' + S + '/><path d="M13 15 v9 M19 15 v9" stroke="' + L + '" stroke-width="1.6" stroke-linecap="round"/>',
    '🏠': '<rect x="7" y="13.5" width="18" height="15" rx="1.5" fill="#fff3e2"' + S + '/><path d="M3.5 15.5 L16 5 L28.5 15.5" fill="#ff8fab"' + S + ' stroke-linecap="round"/><rect x="13.5" y="19.5" width="5" height="9" rx="2.5" fill="#d9a86c" stroke="' + L + '" stroke-width="1.6"/>',
    '🪑': '<path d="M10 21 V29 M22 21 V29" stroke="' + L + '" stroke-width="2.6" stroke-linecap="round"/><rect x="9" y="4" width="14" height="13.5" rx="4.5" fill="#ffb3c6"' + S + '/><rect x="6.5" y="16" width="19" height="5.5" rx="2.75" fill="#ff8fab"' + S + '/>',
    '🎨': '<path d="M16 4 C8 4 4 10 4 16 c0 6.5 5 12 12 12 c2.5 0 3.2 -2 2 -3.6 c-1.4 -2 0 -4 2.6 -4 h3 c3 0 4.4 -2 4.4 -5 C28 8.6 22.5 4 16 4z" fill="#ffe7bd"' + S + '/><circle cx="10" cy="13" r="2.5" fill="#ff6f8f" stroke="' + L + '" stroke-width="1.2"/><circle cx="15.5" cy="8.6" r="2.5" fill="#ffcf4a" stroke="' + L + '" stroke-width="1.2"/><circle cx="22" cy="10" r="2.5" fill="#6ccf8e" stroke="' + L + '" stroke-width="1.2"/><circle cx="10.5" cy="20" r="2.5" fill="#7ab6ff" stroke="' + L + '" stroke-width="1.2"/>',
    '🎀': '<path d="M14.5 18 l-5 10 l3.8 -1.4 l1.8 2.6 l2.2 -10z M17.5 18 l5 10 l-3.8 -1.4 l-1.8 2.6 l-2.2 -10z" fill="#ff6f8f"' + S + '/><path d="M16 15 C10 6 3.5 8 4 15 C4.5 22 10.5 22 16 15z M16 15 C22 6 28.5 8 28 15 C27.5 22 21.5 22 16 15z" fill="#ff8fab"' + S + '/><rect x="13" y="11.5" width="6" height="7.5" rx="2.6" fill="#ff6f8f"' + S + '/>',
    '👑': '<path d="M5.5 24 L4 10.5 L10.6 16 L16 6 L21.4 16 L28 10.5 L26.5 24z" fill="#ffcf4a"' + S + '/><rect x="5" y="22.5" width="22" height="5" rx="1.6" fill="#ffb52e"' + S + '/><circle cx="16" cy="25" r="1.7" fill="#ff6f8f"/><circle cx="10" cy="25" r="1.4" fill="#7ab6ff"/><circle cx="22" cy="25" r="1.4" fill="#7ab6ff"/><circle cx="16" cy="6" r="1.8" fill="#fff" stroke="' + L + '" stroke-width="1.2"/>',
    '👗': '<path d="M12.2 3.5 v5.5 M19.8 3.5 v5.5" stroke="' + L + '" stroke-width="2" stroke-linecap="round"/><path d="M11.5 8.5 h9 l-1.6 5 l7 13 a1.8 1.8 0 0 1 -1.6 2.5 h-16.6 a1.8 1.8 0 0 1 -1.6 -2.5 l7 -13z" fill="#ff9fb8"' + S + '/><path d="M10.6 13.5 h10.8" stroke="' + L + '" stroke-width="1.6"/><circle cx="16" cy="13.5" r="1.8" fill="#ffcf4a" stroke="' + L + '" stroke-width="1.2"/>',
    '❤': heart('#ff6f8f'),
    '💗': heart('#ff8fab'),
    '🤍': heart('#fff'),
    '💕': '<path d="' + HEART.replace('M16 27', 'M12 27') + '" transform="translate(-2 2) scale(.8)" fill="#ff8fab"' + S + '/><path d="' + HEART + '" transform="translate(12 -1) scale(.6)" fill="#ff6f8f"' + S + '/>',
    '🔥': '<path d="M16 29 c-6.5 0 -10 -4.4 -10 -9.6 c0 -5.4 4.4 -8 5 -13.4 c3.2 2 4.6 4.8 4.6 7.4 c1.2 -1.4 1.8 -3.4 1.6 -5.4 c4.6 3.2 8.8 7.6 8.8 12.2 c0 5.2 -3.4 8.8 -10 8.8z" fill="#ff8a3d"' + S + '/><path d="M16 29 c-3 0 -5 -2 -5 -4.6 c0 -2.8 2.4 -4.2 3 -7 c3.4 2 7 4.6 7 7.6 c0 2.4 -2 4 -5 4z" fill="#ffd34d"/>',
    '📱': '<rect x="8.5" y="2.5" width="15" height="27" rx="3.5" fill="#ff9fb8"' + S + '/><rect x="11" y="6" width="10" height="17.5" rx="1.5" fill="#dff3ff" stroke="' + L + '" stroke-width="1.4"/><circle cx="16" cy="26.4" r="1.4" fill="#fff" stroke="' + L + '" stroke-width="1"/>',
    '↻': '<path d="M25 16 a9 9 0 1 1 -3 -6.7" fill="none" stroke="' + L + '" stroke-width="3.2" stroke-linecap="round"/><path d="M23.5 3.5 L23 10.2 L16.4 9.4" fill="none" stroke="' + L + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    '🏡': '<rect x="7" y="13.5" width="18" height="15" rx="1.5" fill="#fff3e2"' + S + '/><path d="M3.5 15.5 L16 5 L28.5 15.5" fill="#ff8fab"' + S + ' stroke-linecap="round"/><rect x="13.5" y="19.5" width="5" height="9" rx="2.5" fill="#d9a86c" stroke="' + L + '" stroke-width="1.6"/><circle cx="26" cy="25" r="3.6" fill="#7fd08f" stroke="' + L + '" stroke-width="1.6"/>',
    '😴': '<path d="M22 6 a10 10 0 1 0 6 16 a8 8 0 0 1 -6 -16z" fill="#ffe27a"' + S + '/><path d="M14 4 h5 l-5 5 h5 M21 12 h3.5 l-3.5 3.5 h3.5" fill="none" stroke="#9a7fd8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    '🛍': '<path d="M11.5 11 v-2.5 a4.5 4.5 0 0 1 9 0 V11" fill="none" stroke="' + L + '" stroke-width="2.2"/><path d="M6 10 h20 l-1.4 17.5 a2 2 0 0 1 -2 1.8 h-13.2 a2 2 0 0 1 -2 -1.8z" fill="#ff9fb8"' + S + '/><path d="M16 22.5 c-3.4 -2.2 -4 -3.7 -4 -4.7 a1.9 1.9 0 0 1 4 -.7 a1.9 1.9 0 0 1 4 .7 c0 1 -.6 2.5 -4 4.7z" fill="#fff" stroke="' + L + '" stroke-width="1.2"/>',
    '🎡': '<path d="M16 15 L9 29 M16 15 L23 29 M8 29 h16" stroke="' + L + '" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="14" r="10.5" fill="none" stroke="' + L + '" stroke-width="2"/>' + [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3, x = (16 + 10.5 * Math.cos(a)).toFixed(1), y = (14 + 10.5 * Math.sin(a)).toFixed(1); return '<path d="M16 14 L' + x + ' ' + y + '" stroke="' + L + '" stroke-width="1.2"/><circle cx="' + x + '" cy="' + y + '" r="2.6" fill="' + ['#ff8fab', '#ffcf4a', '#7fd08f', '#7ab6ff', '#c9a0f0', '#ff9f6b'][i] + '" stroke="' + L + '" stroke-width="1.2"/>'; }).join('') + '<circle cx="16" cy="14" r="2" fill="#fff" stroke="' + L + '" stroke-width="1.2"/>',
    '✔': '<path d="M6 16.5 l6.5 6.5 L26 9" fill="none" stroke="' + L + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 16.5 l6.5 6.5 L26 9" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
    '📷': '<path d="M11 8.5 l1.6 -3 h6.8 l1.6 3z" fill="#c9b8c0"' + S + '/><rect x="3.5" y="8.5" width="25" height="18" rx="3.5" fill="#ff9fb8"' + S + '/><circle cx="16" cy="17.5" r="5.5" fill="#dff3ff"' + S + '/><circle cx="14.5" cy="16" r="1.6" fill="#fff"/><circle cx="24.5" cy="12.2" r="1.3" fill="#ffcf4a"/>',
    '🏤': '<rect x="5" y="12" width="22" height="16.5" rx="1.5" fill="#fff3e2"' + S + '/><path d="M3 13 L16 4.5 L29 13z" fill="#7ab6ff"' + S + '/><rect x="10" y="16" width="12" height="7.5" rx="1" fill="#fff" stroke="' + L + '" stroke-width="1.4"/><path d="M10.5 16.5 L16 20.5 L21.5 16.5" fill="none" stroke="' + L + '" stroke-width="1.4"/>',
    '👜': '<path d="M11 13.5 a5 6.5 0 0 1 10 0" fill="none" stroke="' + L + '" stroke-width="2.4"/><path d="M5.5 13 h21 l-2 14 a2.2 2.2 0 0 1 -2.2 2 h-12.6 a2.2 2.2 0 0 1 -2.2 -2z" fill="#c9a0f0"' + S + '/><path d="M6.3 18 h19.4" stroke="' + L + '" stroke-width="1.6"/><rect x="14" y="16.4" width="4" height="3.6" rx="1" fill="#ffcf4a" stroke="' + L + '" stroke-width="1.2"/>'
  };
  const KEYS = Object.keys(I).sort((a, b) => b.length - a.length);
  const RE = new RegExp('(' + KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\uFE0F?', 'g');
  const TEST = new RegExp(RE.source);
  const proto = {};
  /* 每个图标只占一个 <img>（数据地址里的 svg），画面元素不增加 */
  const make = k => { if (!proto[k]) { const t = document.createElement('img'); t.className = 'vi'; t.alt = ''; t.draggable = false; t.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 34 34">' + I[k] + '</svg>'); proto[k] = t; } return proto[k].cloneNode(false); };
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, TITLE: 1 };
  function fix(tn) {
    const p = tn.parentNode;
    if (!p || p.namespaceURI !== 'http://www.w3.org/1999/xhtml' || SKIP[p.nodeName] || !TEST.test(tn.data)) return;
    const parts = tn.data.split(RE), frag = document.createDocumentFragment();
    for (let i = 0; i < parts.length; i++) { const s = parts[i]; if (!s) continue; if (i % 2) frag.append(make(s.replace(/\uFE0F/g, ''))); else frag.append(document.createTextNode(s)); }
    p.replaceChild(frag, tn);
  }
  function scan(node) {
    if (node.nodeType === 3) return fix(node);
    if (node.nodeType !== 1 || node.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
    if (!TEST.test(node.textContent)) return;
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), list = [];
    while (w.nextNode()) if (TEST.test(w.currentNode.data)) list.push(w.currentNode);
    list.forEach(fix);
  }
  App.icon = k => (I[k] ? make(k).outerHTML : k);
  scan(document.body);
  new MutationObserver(recs => {
    for (const r of recs) { if (r.type === 'characterData') fix(r.target); else for (const n of r.addedNodes) scan(n); }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
