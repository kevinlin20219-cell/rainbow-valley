/* 称配料：克、千克，读秤（秤上没有数字显示，要自己看指针） */
(function () {
  'use strict';
  const { h, sfx } = App;
  const ICON = { 面粉: '🌾', 白糖: '🍬', 牛奶: '🥛', 草莓酱: '🍓', 黄油: '🧈' };
  const CX = 190, CY = 250, MAX = 2990;

  function dial() {
    let s = '<ellipse cx="180" cy="392" rx="150" ry="16" fill="#a0627a" opacity=".25" filter="url(#soft)"/>' +
      '<rect x="150" y="84" width="80" height="40" rx="10" fill="#ffc2d2"/>' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="142" fill="#ff9fb8"/><circle cx="' + CX + '" cy="' + CY + '" r="130" fill="url(#dialG)" stroke="#fff" stroke-width="4"/>';
    for (let i = 0; i < 60; i++) {                                   // 每格 50 克，一圈 3 千克
      const a = (i * 6 - 90) * Math.PI / 180, kg = i % 20 === 0, hundred = i % 2 === 0;
      const r0 = 124, r1 = kg ? 100 : hundred ? 110 : 117;
      s += '<line x1="' + (CX + r0 * Math.cos(a)) + '" y1="' + (CY + r0 * Math.sin(a)) + '" x2="' + (CX + r1 * Math.cos(a)) + '" y2="' + (CY + r1 * Math.sin(a)) +
        '" stroke="' + (kg ? '#e85d8a' : '#8c7482') + '" stroke-width="' + (kg ? 5 : hundred ? 3 : 1.5) + '" stroke-linecap="round"/>';
      if (window.Art) { if (i % 10 === 0 && !kg && i < 40) s += '<text x="' + (CX + 94 * Math.cos(a)) + '" y="' + (CY + 94 * Math.sin(a) + 5) + '" font-size="14" font-weight="900" fill="#8c7482" text-anchor="middle">' + (i * 50) + '</text>'; }
      else if (hundred && !kg && i < 20) s += '<text x="' + (CX + 96 * Math.cos(a)) + '" y="' + (CY + 96 * Math.sin(a) + 4) + '" font-size="10.5" font-weight="800" fill="#8c7482" text-anchor="middle">' + (i * 50) + '</text>';
    }
    [['0', 0, 78], ['1 千克', 120, 56], ['2 千克', 240, 56]].forEach(k => {
      const a = (k[1] - 90) * Math.PI / 180;
      s += '<text x="' + (CX + k[2] * Math.cos(a)) + '" y="' + (CY + k[2] * Math.sin(a) + 7) + '" font-size="18" font-weight="900" fill="#e85d8a" text-anchor="middle">' + k[0] + '</text>';
    });
    return s;
  }

  App.acts.scale = {
    shop: 'bakery', icon: '⚖️', max: Logic.SCALE_LEVELS, submit: '称好了 ✔',
    intro: [{ who: 'cat', t: '按住「倒」，把配料倒进碗里。' }, { who: 'cat', t: '看指针走到哪儿。多了就舀出来一点。' }],
    start(ctx) {
      const o = ctx.order(r => Logic.scaleOrder(ctx.level, r));
      let g = 0, timer = null;
      if (window.Art) App.lastWeigh = o.item;   // 彩虹谷：揉面时把称好的配料倒进面团
      ctx.setWant(App.pic({ 面粉: 'flour', 白糖: 'sugar', 牛奶: 'milk', 草莓酱: 'jam', 黄油: 'butter' }[o.item], 40, ICON[o.item]) + ' ' + o.item + '<small style="font-size:27px;color:var(--rose)">' + o.label + '</small>', { say: '我订的蛋糕要放' + o.label + o.item });

      const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      sv.setAttribute('viewBox', '0 0 380 410'); sv.setAttribute('width', 426); sv.setAttribute('height', 460);
      const INK = window.VInk || (x => x);   // 彩虹谷：秤身、托盘加可可色外轮廓
      sv.innerHTML = INK(dial()) +
        '<path id="mound" d="" fill="#ffe7bd" stroke="' + (window.VInk ? '#6b4650' : '#e0b070') + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M70 46 h240 q-6 62 -120 62 q-114 0 -120 -62z" fill="#ffd6e0" stroke="' + (window.VInk ? '#6b4650' : '#fff') + '" stroke-width="' + (window.VInk ? 3 : 4) + '" stroke-linejoin="round"/>' +
        '<path d="M92 58 q10 30 60 40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>' +
        '<g id="needle" style="transition:transform .18s ease-out;transform-origin:' + CX + 'px ' + CY + 'px"><path d="M' + (CX - 5) + ' ' + CY + ' L' + CX + ' ' + (CY - 112) + ' L' + (CX + 5) + ' ' + CY + ' Z" fill="#5a4350"/></g>' +
        '<circle cx="' + CX + '" cy="' + CY + '" r="11" fill="#e85d8a" stroke="#fff" stroke-width="3"/>';
      const needle = sv.querySelector('#needle'), mound = sv.querySelector('#mound');
      const stream = h('div', { class: 'stream' });
      const box = h('div', { style: 'position:relative' }, stream, sv);

      function show() {
        needle.style.transform = 'rotate(' + (g / 3000 * 360) + 'deg)';
        const k = Math.min(1, g / 2400), w = 36 + 70 * k, top = 46 - (g ? (window.VInk ? 22 + 72 * k : 10 + 62 * k) : 0);   // 彩虹谷：配料堆高一点，别被托盘边挡住
        mound.setAttribute('d', g ? 'M' + (190 - w) + ' 46 Q190 ' + top + ' ' + (190 + w) + ' 46 Z' : '');
      }
      function add(d) { g = Math.max(0, Math.min(MAX, g + d)); show(); }
      function stop() { if (timer) { clearInterval(timer); timer = null; g = Math.round(g / 10) * 10; show(); } stream.classList.remove('on'); pourBtn.classList.remove('down'); }
      const pourBtn = h('button', { class: 'btn hold', 'data-pour': '1' }, '按住倒 ⏬');
      pourBtn.addEventListener('pointerdown', e => {
        e.preventDefault(); stop(); stream.classList.add('on'); pourBtn.classList.add('down');
        timer = setInterval(() => { add(15); sfx.pour(); if (g >= MAX) stop(); }, 50);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => pourBtn.addEventListener(ev, stop));
      App.onLeave(stop);
      const pourbox = h('div', { class: 'pourbox' }, pourBtn,
        h('button', { class: 'btn', onclick: () => add(50) }, '＋ 一小勺'),
        h('button', { class: 'btn', onclick: () => add(-50) }, '－ 一小勺'),
        h('button', { class: 'btn', onclick: () => add(-100) }, '－ 一大勺'));
      ctx.work.append(h('div', { class: 'scalerow' }, box, pourbox));
      show();

      const kg = Math.floor(o.grams / 1000), rest = o.grams % 1000, cells = rest / 50;
      const cellText = cells + ' 小格';
      return {
        order: o,
        check() {
          stop();
          const r = Logic.judgeScale(o, g);
          if (!r.ok) return { ok: false, say: g === 0 ? '碗里还是空的呀～' : r.why === 'more' ? '太多啦，蛋糕会塌的～' : '还不够，再加一点～' };
          let learn;
          if (o.grams < 1000) learn = (window.Art ? o.item + ' ' : '') + o.grams + ' 克：每小格 50 克，走了 ' + cells + ' 小格。';
          else learn = (o.style === 'kg' ? o.label + ' = ' + o.grams + ' 克' : o.grams + ' 克 = ' + Logic.massLabel(o.grams, 'kg')) + '<br>1 千克 = 1000 克。';
          return { ok: true, learn };
        },
        tip(i) {
          if (i === 0) return (o.grams >= 1000 ? '<b>1 千克 = 1000 克</b>。' : '') + '秤上每一小格是 <b>50 克</b>，两小格是 <b>100 克</b>。';
          return (kg ? '先让指针走到 <b>' + kg + ' 千克</b>，再走 <b>' + cellText + '</b>。' : '从 0 开始，让指针走 <b>' + cellText + '</b>。');
        },
        solve() { stop(); g = o.grams; show(); },
        set(v) { stop(); g = v; show(); }
      };
    }
  };
})();
