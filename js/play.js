/* 星糖小镇 · 玩法外壳：客人、团子提示、判定后的反应、奖励
 * 每个玩法（js/acts/*.js）只管自己的操作区，并返回：
 *   check()  → { ok, say?, learn?, bonus? }   say 是客人的反应，learn 是做对后的小发现
 *   tip(i)   → 第 i 条提示的文字（i = 0 概念，1 具体）
 *   solve()  → 团子做给她看
 */
(function () {
  'use strict';
  const { h, sfx, bunny, dialog, speak, CAST, STICKERS } = App;
  const CUSTOMERS = { bakery: ['bear', 'panda', 'koala', 'ham'], workshop: ['fox', 'chick', 'ham', 'koala'], market: ['pig', 'cow', 'goat'] };

  App.screens.play = function (actId, opt) {
    /* v2 用：opt.cust 指定是谁，opt.done 接管做完之后的奖励，opt.gen 换一套出订单的办法（带小故事），opt.max / opt.per 换一套升级节奏 */
    opt = Object.assign({}, App.playOpt ? App.playOpt(actId) : null, opt);
    const MAXLV = opt.max || App.acts[actId].max, PER = opt.per || 3;
    const S = App.S, act = App.acts[actId], stage = App.stage;
    const level = S.lv[actId];
    const rng = Logic.makeRng((S.seed * 7919 + 104729 * (S.done[actId] + 1) + actId.length * 31) >>> 0);
    const list = CUSTOMERS[act.shop];
    const idx = App.orders() % list.length;
    const custId = opt.cust || list[idx], cust = CAST[custId];
    let fails = 0, hints = 0, tipIdx = 0, solved = false, busy = false, sayText = '', cur = null;

    const el = h('div', { class: 'screen play' + (act.shop === 'workshop' ? ' craft' : act.shop === 'market' ? ' market' : '') });
    const face = h('div', { class: 'face', html: cust.art || cust.e });
    const want = h('div', { class: 'want' });
    const hearts = h('div', { class: 'hearts' });
    const hv = S.hearts[custId] || 0;
    if (!opt.done) hearts.innerHTML = [0, 1, 2].map(i => '<span class="' + (i < hv ? 'on' : '') + '">' + (i < hv ? '❤️' : '🤍') + '</span>').join('');
    const card = h('div', { class: 'card' }, h('button', { class: 'spk', onclick: () => speak(sayText) }, '🔊'), face, h('div', { class: 'nm' }, cust.n), hearts, want);
    const helper = h('button', { class: 'helper', onclick: askHelp }, h('div', { class: 'cat', html: CAST.cat.art || '🐱' }), h('div', { class: 'q' }, '💡 问团子'));
    const side = h('div', { class: 'side' }, card, h('div', { class: 'card prize', html: opt.prize || '⭐⭐⭐  🪙+' + (10 + Math.min(S.combo + 1, 5)) }), helper);
    const work = h('div', { class: 'work' });
    const tools = h('div', { class: 'left' }, h('div', { style: 'margin-bottom:-6px', html: bunny({ w: 84, cls: 'bobber2' }) }));
    const submit = h('button', { class: 'btn primary', 'data-submit': '1', onclick: onSubmit }, act.submit);
    const main = h('div', { class: 'main' }, h('div', { class: 'cone' }), h('div', { class: 'pendant' }), work, h('div', { class: 'actions' }, tools, submit));
    const waiting = list.filter((_, i) => i !== idx).slice(0, 2);
    el.append(
      h('div', { class: 'topbar' },
        h('button', { class: 'round', onclick: () => App.go('map') }, '◂'),
        h('div', { class: 'queue' }, h('span', { class: 'q now' }, cust.e), waiting.map(w => h('span', { class: 'q' }, CAST[w].e)), h('span', { class: 'sep' }),
          h('span', { class: 'combo' + (S.combo >= 2 ? ' hot' : '') }, '🔥 ×' + S.combo)),
        h('div', { style: 'display:flex;gap:8px' }, h('div', { class: 'pill' }, '⭐ ' + S.stars), h('div', { class: 'pill' }, '🪙 ' + S.coins))),
      h('div', { class: 'body' }, side, main));
    App.motes(el, 6, 1000, 420);
    stage.append(el);

    const ctx = {
      level, rng, work, tools, cust, custId,
      order(gen) {
        if (opt.gen) gen = opt.gen;
        let o = gen(rng);
        for (let i = 0; i < 6 && JSON.stringify(o) === S.seen['last_' + actId]; i++) o = gen(rng);
        cur = o;
        S.seen['last_' + actId] = JSON.stringify(o);
        return o;
      },
      setWant(html, opt) {
        if (cur && cur.story) { html = cur.story.replace(/([\u4e00-\u9fa5，]) (?=\d|<b>)/g, '$1\u00a0').replace(/(\d|<\/b>) (?=[\u4e00-\u9fa5])/g, '$1\u00a0'); opt = { say: cur.say, story: true }; }      // 小故事订单：画面上说的是故事，不是直接的数
        if (App.nwrap) html = App.nwrap(html);   // 彩虹谷：数和单位不拆开
        want.innerHTML = html; want.className = 'want' + (opt && opt.big ? ' big' : '') + (opt && opt.story ? ' story' : ''); sayText = (opt && opt.say) || html; if (window.Voice) Voice.warm(sayText);
        if (cur && cur.exprs && !cur.exprDone) setTimeout(pickExpr, 700); }
    };
    const game = act.start(ctx);
    if (game.order && game.order.story) {            // 小故事订单：提示和“小发现”都按故事里的步骤来
      const o = game.order, check0 = game.check, steps = o.work.map((w, i) => '<div class="stepln"><i>' + (i + 1) + '</i><span>' + w + '</span></div>').join('') + (o.note ? '<div class="pzl">' + o.note + '</div>' : '');
      const tip0 = game.tip.bind(game), first = '<div class="stepln"><i>1</i><span>' + o.work[0] + '</span></div>' + (o.work.length > 1 ? '<div class="pzl">第一步是这样，后面你接着算～</div>' : '');
      game.tips = 3;
      game.tip = i => i === 0 ? o.hint : i === 1 ? first : steps + '<div class="pzl">' + tip0(1) + '</div>';
      game.check = () => { const r = check0(); if (r.ok) r.learn = steps; return r; };
    }
    el._game = game;                       // 给自动试玩检查用

    function bubble(cls, html, ms) {
      side.querySelectorAll('.' + cls).forEach(x => x.remove());
      const b = h('div', { class: cls, html });
      side.append(b);
      if (ms) setTimeout(() => b.remove(), ms);
      return b;
    }
    function showTip(html) {
      const b = bubble('tip', html);
      b.append(h('button', { class: 'x', onclick: () => b.remove() }, '✕'));
    }
    function askHelp(auto) {
      if (busy) return;
      if (tipIdx < (game.tips || 2)) { if (auto !== true) hints++; showTip(game.tip(tipIdx)); tipIdx++; }
      else { solved = true; game.solve(); showTip('我做给你看～看明白了就点「' + act.submit.replace(/\s.*$/, '') + '」。'); }
    }
    /* 先选算式：哪一个和故事对得上（运算顺序、括号） */
    function pickExpr() {
      if (!cur || cur.exprDone || el.querySelector('.ex-pick')) return;
      const q = h('div', { class: 'ex-q' }, cur.exprQ || '先想一想：哪个算式对？');
      const box = h('div', { class: 'ex-pick' + (cur.exprPic ? ' pic' : '') }, q, cur.exprPic ? h('div', { class: 'ex-pic', html: cur.exprPic }) : null,
        h('div', { class: 'ex-opts' }, cur.exprs.map((t, i) => h('button', { class: 'ex-b', 'data-expr': i, onclick: e => {
          if (i === cur.exprAns) { sfx.good(); e.currentTarget.classList.add('ok'); cur.exprDone = true; setTimeout(() => box.remove(), 700); }
          else { fails++; sfx.bad(); e.currentTarget.classList.add('no'); if (cur.exprPic) q.innerHTML = cur.exprWhy; else bubble('react', cur.exprWhy || '先算哪一步呢？再看看故事～', 2600); }
        } }, t))));
      el.append(box);
    }
    function onSubmit() {
      if (busy) return;
      if (cur && cur.exprs && !cur.exprDone) { pickExpr(); return; }
      const r = game.check();
      if (!r.ok) {
        fails++; sfx.bad();
        face.classList.remove('shake'); void face.offsetWidth; face.classList.add('shake');
        bubble('react', r.say || '好像不太对～', 2400);
        if (fails === 1 && tipIdx === 0) setTimeout(() => askHelp(true), 1200);      // 第一次没做对，团子就来帮忙
        return;
      }
      busy = true; sfx.good();
      face.classList.remove('shake'); face.classList.add('happy');
      bubble('react', '谢谢' + CAST.bun.n + '！💕', 1400);      // 星糖小镇里是糖糖，彩虹谷里是派派
      if (window.Art && App.stageOf) {          // 彩虹谷：做好的东西跳一下，三颗星飞向奖励卡（一次性动画）
        work.classList.add('yay');
        const pz = side.querySelector('.prize') || side, a = App.stageOf(work), b = App.stageOf(pz), e0 = App.stageOf(el); a.w = work.offsetWidth; a.h = work.offsetHeight; b.w = pz.offsetWidth; b.h = pz.offsetHeight;
        if (a && b && e0) for (let i = 0; i < 3; i++) {
          const sx = a.x + a.w / 2 - e0.x + (i - 1) * 50, sy = a.y + a.h / 2 - e0.y;
          const st = h('span', { class: 'okstar', style: 'left:' + sx + 'px;top:' + sy + 'px;animation-delay:' + i * 0.12 + 's;--tx:' + (b.x + b.w / 2 - e0.x - sx) + 'px;--ty:' + (b.y + b.h / 2 - e0.y - sy) + 'px' }, '⭐');
          el.append(st); setTimeout(() => st.remove(), 1300);
        }
      }
      setTimeout(() => reward(r), 1300);
    }

    function reward(r) {
      const stars = solved ? 1 : fails + hints <= 1 ? 3 : fails + hints <= 3 ? 2 : 1;
      if (opt.done) {
        S.done[actId]++; if (stars >= 2) S.prog[actId]++;
        const before = S.lv[actId];
        S.lv[actId] = Math.min(MAXLV, 1 + Math.floor(S.prog[actId] / PER));
        r.levelUp = S.lv[actId] > before ? S.lv[actId] : 0;
        App.save(); opt.done(stars, r); return;
      }
      S.combo = stars === 3 ? S.combo + 1 : 0;
      const coins = 4 + stars * 2 + Math.min(S.combo, 5) + (r.bonus || 0);
      S.coins += coins; S.stars += stars; S.xp += 10 + stars * 5;
      S.done[actId]++; if (stars >= 2) S.prog[actId]++;
      S.lv[actId] = Math.min(act.max, 1 + Math.floor(S.prog[actId] / 3));      // 做好 3 张才难一点
      const heartUp = (S.hearts[custId] || 0) < 3;
      if (heartUp) S.hearts[custId] = (S.hearts[custId] || 0) + 1;
      let sticker = null;
      if (stars === 3 && S.stickers.length < STICKERS.length) { sticker = STICKERS[S.stickers.length]; S.stickers.push(sticker); }
      S.rested = false; S.fun = 0; S.gs = 0; S.watered = false; S.at = act.shop;
      S.tspot = (S.tspot + 1 + Math.floor(rng() * 3)) % 6; S.chatter = (S.chatter + 1) % 3;
      App.save();

      const win = h('div', { class: 'screen win' }, h('div', { class: 'burst' }));
      ['🎀', '⭐', '🍓', '💗', '✨', '🌸', '🍬', '⭐', '💗', '🎀', '✨', '🌸'].forEach((e, i) =>
        win.append(h('div', { class: 'confetti', style: 'left:' + (30 + i * 84) + 'px;animation-delay:' + (-i * 0.55) + 's;animation-duration:' + (5 + (i % 4)) + 's' }, e)));
      win.append(h('div', { class: 'winbox' },
        h('div', { class: 'hello' }, h('div', { html: bunny({ w: 92, cls: 'jumper' }) }), h('span', {}, '💕'), h('span', { style: 'animation:hop 1s ease-in-out infinite;display:inline-block' }, cust.e)),
        h('div', { class: 'stars', html: [0, 1, 2].map(i => '<span class="' + (i < stars ? '' : 'off') + '">⭐</span>').join('') }),
        h('div', { class: 'gains' }, h('div', { class: 'gain' }, '🪙 +' + coins), S.combo >= 2 ? h('div', { class: 'gain fire' }, '🔥 连对 ×' + S.combo) : null, heartUp ? h('div', { class: 'gain heart' }, '❤️ +1') : null),
        r.learn ? h('div', { class: 'learn' }, h('span', { class: 'c' }, '🐱'), h('div', { html: r.learn })) : null,
        sticker ? h('div', { class: 'newst' }, h('div', { class: 'st' }, sticker), h('div', { class: 'tx' }, '新贴纸！')) : null,
        h('div', { class: 'btns' }, h('button', { class: 'btn primary', 'data-home': '1', onclick: () => App.go('map') }, '回小镇 ▸'))));
      stage.append(win); sfx.star();
    }

    if (!S.seen[actId]) { S.seen[actId] = 1; App.save(); dialog(act.intro); }
  };
})();
