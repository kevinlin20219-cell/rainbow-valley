/* 装车送货：吨和千克的换算（箱子上写千克，车上的秤写吨） */
(function () {
  'use strict';
  const { h, sfx } = App;
  const W = 640, PX = W / Logic.TRUCK_MAX;            // 秤上 1 千克有多宽

  function gauge(total, mark) {
    let s = '<svg width="690" height="70" viewBox="-20 0 690 70">' +
      '<rect x="0" y="6" width="' + W + '" height="24" rx="12" fill="#fff" stroke="' + (window.VInk ? '#6b4650' : '#f1d9a6') + '" stroke-width="2"/>' +
      '<rect x="0" y="6" width="' + Math.max(0, total * PX) + '" height="24" rx="12" fill="url(#loadG)" style="transition:width .25s"/>' +
      (window.VInk ? '<rect x="0" y="6" width="' + W + '" height="24" rx="12" fill="none" stroke="#6b4650" stroke-width="2"/>' : '');
    for (let kg = 0; kg <= Logic.TRUCK_MAX; kg += 100) {
      const x = kg * PX, ton = kg % 1000 === 0, half = kg % 500 === 0;
      s += '<line x1="' + x + '" y1="30" x2="' + x + '" y2="' + (ton ? 46 : half ? 40 : 36) + '" stroke="' + (ton ? '#e85d8a' : '#b98a3a') + '" stroke-width="' + (ton ? 3 : 1.5) + '"/>';
      if (ton) s += '<text x="' + x + '" y="64" font-size="16" font-weight="900" fill="#e85d8a" text-anchor="middle">' + (kg ? kg / 1000 + ' 吨' : '0') + '</text>';
    }
    if (mark != null) s += '<path d="M' + (mark * PX) + ' 0 v34" stroke="#2f9c78" stroke-width="4" stroke-dasharray="5 4"/><text x="' + (mark * PX) + '" y="-2" font-size="1"></text>';
    return s + '</svg>';
  }

  App.acts.truck = {
    shop: 'market', icon: '🚚', max: Logic.TRUCK_LEVELS, submit: '发车 🚚',
    intro: [{ who: 'cat', t: '把货搬上车，送回店里。点一下就装一件。' }, { who: 'cat', t: '车下面有一杆大秤。要装得正好，不多也不少。' }],
    start(ctx) {
      const o = ctx.order(r => Logic.truckOrder(ctx.level, r)), C = Logic.CRATE, rule = o.rule;
      const CI = { barrel: 'barrel', box: 'box', basket: 'basket', bag: 'sack' }, ci = (id, px) => App.pic(CI[id], px, C[id].e);
      let seq = [], showMark = false;
      const ruleText = !rule ? '' : rule.kind === 'only' ? '只装 ' + ci(rule.crate, 24) + ' ' + C[rule.crate].name : App.pic('box', 24, '📦') + ' 装 ' + rule.min + ' 种以上';
      ctx.setWant('🚚 ' + o.label + (ruleText ? '<small>' + ruleText + '</small>' : ''), {
        say: '这一车要装' + o.label + '的货' + (rule ? rule.kind === 'only' ? '，只装' + C[rule.crate].name : '，要装三种以上' : '')
      });

      const tray = h('div', { class: 'tray' }), bed = h('div', { class: 'bed' }), meter = h('div', { class: 'meter' });
      ctx.work.append(tray, h('div', { class: 'truckbox' }, bed, h('div', { class: 'wheels' }, h('i'), h('i'), h('i'))), meter);
      ctx.tools.append(h('button', { class: 'round soft', onclick: () => { seq.pop(); draw(); } }, '↩'), h('button', { class: 'round soft', onclick: () => { seq = []; draw(); } }, '🗑️'));
      const counts = () => { const c = {}; seq.forEach(id => { c[id] = (c[id] || 0) + 1; }); return c; };
      function draw() {
        const c = counts(), total = Logic.truckTotal(c);
        tray.innerHTML = '';
        Logic.CRATES.forEach(k => {
          const full = total + k.kg > Logic.TRUCK_MAX;
          tray.append(h('button', { class: 'beadcard' + (full ? ' off' : ''), 'data-crate': k.id, onclick: () => { if (full) return; seq.push(k.id); sfx.pop(); draw(); } },
            c[k.id] ? h('div', { class: 'cnt' }, '×' + c[k.id]) : null, h('div', { class: 'slot', style: 'font-size:' + (26 + k.kg / 25) + 'px', html: ci(k.id, 40 + k.kg / 14) }), h('div', { class: 'mm' }, k.kg + ' 千克')));
        });
        bed.innerHTML = seq.map(id => '<span style="font-size:' + (22 + C[id].kg / 25) + 'px">' + ci(id, 34 + C[id].kg / 11) + '</span>').join('') || '<span class="empty">空车</span>';
        bed.style.transform = 'translateY(' + Math.min(10, total / 400) + 'px)';
        meter.innerHTML = gauge(total, showMark ? o.target : null);
      }
      draw();

      return {
        order: o,
        check() {
          const c = counts(), r = Logic.judgeTruck(o, c);
          if (!r.ok) return { ok: false, say: { empty: '车上还是空的呀～', light: '还没装够，白跑一趟～', heavy: '太重啦，车轮都压扁了～', rule: rule && rule.kind === 'only' ? '这一车只要' + C[rule.crate].name + '哦～' : '货的种类再多几样嘛～' }[r.why] };
          let learn = o.style === 'kg' ? o.target + ' 千克 = ' + Logic.tonLabel(o.target, 't') : o.label + ' = ' + o.target + ' 千克';
          learn += rule && rule.kind === 'only' ? '<br>' + c[rule.crate] + ' 个 × ' + C[rule.crate].kg + ' 千克 = ' + o.target + ' 千克' : '<br>1 吨 = 1000 千克';
          return { ok: true, learn };
        },
        tip(i) {
          if (i === 0) return '<b>1 吨 = 1000 千克</b>。货上写的是千克，秤上写的是吨。';
          showMark = true; draw();
          return o.label + (o.style === 'kg' ? ' = <b>' + Logic.tonLabel(o.target, 't') + '</b>' : ' = <b>' + o.target + ' 千克</b>') + '。装到绿线就正好。';
        },
        solve() { const sol = Logic.truckSolution(o); seq = []; Object.keys(sol).forEach(id => { for (let i = 0; i < sol[id]; i++) seq.push(id); }); draw(); },
        set(c) { seq = []; Object.keys(c).forEach(id => { for (let i = 0; i < c[id]; i++) seq.push(id); }); draw(); }
      };
    }
  };
})();
