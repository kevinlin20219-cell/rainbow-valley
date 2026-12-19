/* 星糖小镇 · 自由时间：装饰小店、换墙纸、给小兔换装（蝴蝶结、头饰、衣服、配饰；纯玩，没有数学任务） */
(function () {
  'use strict';
  const { h, sfx, bunny, toast, BOWS } = App;
  const ITEMS = [
    { id: 'plant', e: '🪴', p: 0 }, { id: 'basket', e: '🧺', p: 15 }, { id: 'teddy', e: '🧸', p: 20 }, { id: 'lantern', e: '🏮', p: 25 },
    { id: 'sofa', e: '🛋️', p: 30 }, { id: 'clock', e: '🕰️', p: 35 }, { id: 'mirror', e: '🪞', p: 40 }, { id: 'piano', e: '🎹', p: 60 }
  ];
  const WALLS = [
    { id: 'pink', p: 0, a: '#ffe3ea', b: '#fff0f4' }, { id: 'mint', p: 20, a: '#d3f3e5', b: '#eafaf3' },
    { id: 'lav', p: 20, a: '#e6dafc', b: '#f3ecff' }, { id: 'sun', p: 20, a: '#ffeebf', b: '#fff8e1' }
  ];
  /* 小兔的衣橱：key 是现在穿的那件存在哪，list 是已经买了哪些，goods 是 [编号, 价钱] */
  const WEAR = {
    bows: { key: 'bow', list: 'bows', goods: [['gold', 0], ['pink', 10], ['mint', 10], ['lav', 10], ['red', 10], ['sky', 10]], head: true },
    hats: { key: 'hat', list: 'hats', goods: [['none', 0], ['flower', 15], ['beret', 20], ['straw', 20], ['chef', 25], ['crown', 40]], head: true },
    dress: { key: 'dress', list: 'dresses', goods: [['apron', 0], ['sweater', 20], ['overalls', 25], ['sailor', 30], ['dress', 35], ['tutu', 40]] },
    acc: { key: 'acc', list: 'accs', goods: [['none', 0], ['necklace', 15], ['glasses', 15], ['scarf', 20], ['bag', 20], ['wand', 30], ['wings', 40]] }
  };
  const SLOTS = [[80, 462], [604, 470], [128, 330], [330, 96], [600, 300]];
  /* 彩虹谷有手画的家具和点心（Art.pic('rm_…')），星糖小镇没有，继续用表情 */
  /* 手画家具按种类给大小；挂在墙上的槽位（2、3、4 号）放大件时缩小一点，脚下垫一块小搁板（灯笼本来就是挂的，不垫） */
  const SIZE = { sofa: 134, piano: 134, clock: 118, mirror: 104, plant: 94, basket: 94, teddy: 96, lantern: 96 }, WALLSLOT = [false, false, true, true, true];
  const pic = (k, e, px) => (window.Art && window.Art.pic && window.Art.pic('rm_' + k, px)) || e;

  App.screens.room = function (tabArg) {
    const S = App.S;
    let tab = tabArg || 'items';
    if (!S.seen.room) { S.seen.room = 1; App.save(); }
    const el = h('div', { class: 'screen', style: 'background:radial-gradient(ellipse at 20% 0%,#fff3cf,#fff3f6 50%)' });
    const coins = h('div', { class: 'pill' });
    const room = h('div', { class: 'room' }), shop = h('div', { class: 'shopp' });
    el.append(h('div', { class: 'topbar' }, h('button', { class: 'round', onclick: () => App.go('map') }, '◂'), h('div', { class: 'pill', style: 'font-size:22px' }, App.roomTitle || '🏠 我的甜品屋'), coins), room, shop);
    App.stage.append(el);

    /* 买东西、摆东西都算“逛过了”，客人会再来 */
    function played() { if (App.fun(3)) toast('🔔 客人来啦！回小镇看看'); }
    function pay(price) {
      if (S.coins < price) { toast('🪙 金币还不够，再去接几张订单吧'); sfx.bad(); return false; }
      S.coins -= price; if (price) sfx.coin(); return true;
    }
    const placedSlot = id => Object.keys(S.placed).find(k => S.placed[k] === id);

    function drawRoom() {
      const w = WALLS.find(x => x.id === S.wall) || WALLS[0];
      room.innerHTML = '<div class="wall" style="background:linear-gradient(90deg,rgba(255,255,255,.35),rgba(120,60,90,.1)),repeating-linear-gradient(90deg,' + w.a + ' 0 34px,' + w.b + ' 34px 68px)"></div><div class="floor"></div>' +
        '<div class="win2"></div><div class="it" style="left:112px;top:108px;font-size:54px;filter:none">' + pic('sun', '🌤️', 62) + '</div><div class="shelfw"></div>' +
        '<div class="it" style="right:210px;top:16px;font-size:50px">' + pic('cupcake', '🧁', 58) + '</div><div class="it" style="right:140px;top:16px;font-size:50px">' + pic('slice', '🍰', 58) + '</div><div class="it" style="right:70px;top:16px;font-size:50px">' + pic('donut', '🍩', 58) + '</div>' +
        '<div class="it" style="right:196px;top:132px;font-size:46px">' + pic('teapot', '🫖', 54) + '</div>' +
        '<div class="rug"></div><div class="counter"></div><div class="it" style="left:284px;bottom:238px;font-size:56px">' + pic('bday', '🎂', 64) + '</div><div class="it" style="left:420px;bottom:240px;font-size:50px">' + pic('lolli', '🍭', 58) + '</div>' +
        '<div class="beam"></div><div class="bunwrap" style="left:236px;bottom:28px">' + bunny({ w: 104, cls: 'jumper' }) + '</div>' +
        '<div class="it" style="left:372px;bottom:40px;font-size:64px;animation:bob 2.2s ease-in-out infinite">' + (App.CAST.cat.art || '🐱') + '</div>';     // 彩虹谷里用手画的团子
      SLOTS.forEach((p, i) => {
        const id = S.placed[i], item = ITEMS.find(x => x.id === id);
        const free = !item && S.owned.some(o => !placedSlot(o));
        const drawn = item && window.Art, wall = WALLSLOT[i], px = drawn ? (wall ? Math.min(SIZE[item.id] || 90, 100) : SIZE[item.id] || 90) : 80;
        const b = h('button', { class: 'slot' + (free ? ' open' : '') + (drawn ? ' drawn' + (wall ? ' wall' : '') : ''), 'data-slot': i, style: 'left:' + p[0] + 'px;top:' + p[1] + 'px' },
          item ? h('span', { html: pic(item.id, item.e, px) + (drawn && wall && item.id !== 'lantern' ? '<i class="wshelf"></i>' : '') }) : null);
        b.onclick = () => {
          if (item) { delete S.placed[i]; sfx.tap(); }
          else { const spare = S.owned.find(o => !placedSlot(o)); if (!spare) return; S.placed[i] = spare; sfx.pop(); played(); }
          draw();
        };
        room.append(b);
      });
    }
    function drawShop() {
      shop.innerHTML = '';
      shop.append(h('div', { class: 'tabs' }, [['items', '🪑'], ['walls', '🎨'], ['bows', '🎀'], ['hats', '👑'], ['dress', '👗'], ['acc', '👜']].map(t =>
        h('button', { class: 'tab' + (tab === t[0] ? ' on' : ''), 'data-tab': t[0], onclick: () => { tab = t[0]; draw(); } }, t[1]))));
      const goods = h('div', { class: 'goods' });
      if (tab === 'items') ITEMS.forEach(it => {
        const own = S.owned.includes(it.id), on = own && placedSlot(it.id) != null;
        goods.append(h('button', { class: 'good' + (own ? ' own' : S.coins < it.p ? ' poor' : '') + (on ? ' pick' : ''), 'data-item': it.id, onclick: () => {
          if (!own) { if (!pay(it.p)) return; S.owned.push(it.id); }
          const at = placedSlot(it.id);
          if (at != null && own) delete S.placed[at];
          else { const free = SLOTS.findIndex((_, i) => !S.placed[i]); if (free < 0) toast('房间摆满啦，先点一件收起来'); else S.placed[free] = it.id; }
          played(); draw();
        } }, h('div', { class: 'g', html: pic(it.id, it.e, 54) }), h('div', { class: 'p' }, own ? (on ? '摆着 ✓' : '收着') : '🪙 ' + it.p)));
      });
      if (tab === 'walls') WALLS.forEach(w => {
        const own = S.walls.includes(w.id), on = S.wall === w.id;
        goods.append(h('button', { class: 'good' + (own ? ' own' : S.coins < w.p ? ' poor' : '') + (on ? ' pick' : ''), 'data-wall': w.id, onclick: () => {
          if (!own) { if (!pay(w.p)) return; S.walls.push(w.id); }
          S.wall = w.id; played(); draw();
        } }, h('div', { class: 'g' }, h('div', { class: 'swatch', style: 'background:repeating-linear-gradient(90deg,' + w.a + ' 0 8px,' + w.b + ' 8px 16px)' })), h('div', { class: 'p' }, own ? (on ? '用着 ✓' : '换上') : '🪙 ' + w.p)));
      });
      const W = WEAR[tab];
      if (W) W.goods.forEach(b => {
        const own = S[W.list].includes(b[0]), on = S[W.key] === b[0], bare = b[0] === 'none';
        const head = W.head || b[0] === 'glasses', look = { w: head ? 64 : 48, body: !head };
        look[W.key] = b[0];
        goods.append(h('button', { class: 'good' + (own ? ' own' : S.coins < b[1] ? ' poor' : '') + (on ? ' pick' : ''), 'data-wear': tab + ':' + b[0], onclick: () => {
          if (!own) { if (!pay(b[1])) return; S[W.list].push(b[0]); }
          S[W.key] = b[0]; sfx.pop(); played(); draw();
        } }, h('div', { class: 'g wg', html: bunny(look) }), h('div', { class: 'p' }, bare ? (on ? '不戴 ✓' : '不戴') : own ? (on ? (tab === 'dress' ? '穿着 ✓' : '戴着 ✓') : '换上') : '🪙 ' + b[1])));
      });
      shop.append(goods);
    }
    function draw() { coins.textContent = '🪙 ' + S.coins; drawRoom(); drawShop(); }
    draw();
  };
})();
