/* 串手链：毫米、厘米、分米的换算，乘法，倍 */
(function () {
  'use strict';
  const { h, sfx } = App;
  const PX = 3.6;                                   // 画面上 1 毫米有多宽
  const beadHtml = (b, scale) => '<span class="bead" style="width:' + (b.mm * scale) + 'px;height:' + (b.mm * scale) + 'px;' +
    'background:radial-gradient(circle at 32% 28%,#fff 0 12%,' + b.color + ' 40%,' + b.edge + ' 96%);' +
    'box-shadow:inset -3px -4px 6px rgba(90,40,70,.22),0 6px 6px rgba(90,67,120,.3)"></span>';
  const dot = b => '<span class="bead" style="width:20px;height:20px;vertical-align:-3px;background:radial-gradient(circle at 32% 28%,#fff 0 12%,' + b.color + ' 40%,' + b.edge + ' 96%)"></span>';

  function ruler() {
    let s = '<svg class="ruler" width="652" height="40" viewBox="-2 0 652 40"><rect x="-2" y="0" width="652" height="40" rx="8" fill="#fff8e1" stroke="#f1d9a6" stroke-width="2"/>';
    for (let mm = 0; mm <= 180; mm++) {
      const x = mm * PX, cm = mm % 10 === 0, half = mm % 5 === 0;
      s += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + (cm ? 16 : half ? 11 : 7) + '" stroke="#b98a3a" stroke-width="' + (cm ? 2 : 1) + '"/>';
      if (cm && mm < 170) s += '<text x="' + (x + 3) + '" y="33" font-size="13" font-weight="800" fill="#b98a3a">' + (mm / 10) + '</text>';
    }
    return s + '<text x="616" y="33" font-size="12" font-weight="800" fill="#b98a3a">厘米</text></svg>';
  }

  App.acts.bracelet = {
    shop: 'workshop', icon: '📿', max: Logic.BRACELET_LEVELS, submit: '试戴 ✨',
    intro: [{ who: 'cat', t: '点珠子，把它串到线上。' }, { who: 'cat', t: '手链要和手腕一圈一样长，再点「试戴」。' }],
    start(ctx) {
      const o = ctx.order(r => Logic.braceletOrder(ctx.level, r)), B = Logic.BEAD, rule = o.rule;
      let seq = [], showRuler = false;
      let ruleText = '';
      if (rule && rule.kind === 'only') ruleText = '只用 ' + dot(B[rule.bead]) + ' ' + B[rule.bead].name;
      else if (rule && rule.kind === 'colors') ruleText = '🎨 用 ' + rule.min + ' 种以上';
      else if (rule && rule.kind === 'double') ruleText = dot(B[rule.a]) + ' 的颗数是 ' + dot(B[rule.b]) + ' 的 2 倍';
      ctx.setWant(App.pic('hand', 30, '🤚') + ' ' + o.label + (ruleText ? '<small>' + ruleText + '</small>' : ''), {
        say: '我的手腕一圈是' + o.label + (rule ? rule.kind === 'only' ? '，只用' + B[rule.bead].name : rule.kind === 'colors' ? '，要用三种以上的珠子' : '，' + B[rule.a].name + '的颗数是' + B[rule.b].name + '的两倍' : '')
      });

      const tray = h('div', { class: 'tray' });
      const string = h('div', { class: 'string' });
      const rulerBox = h('div', {});
      const tryon = h('div', { class: 'tryon' });
      ctx.work.append(tray, h('div', { class: 'board' }, string, rulerBox), tryon);
      ctx.tools.append(h('button', { class: 'round soft', onclick: () => { seq.pop(); draw(); } }, '↩'), h('button', { class: 'round soft', onclick: () => { seq = []; draw(); } }, '🗑️'));

      const counts = () => { const c = {}; seq.forEach(id => { c[id] = (c[id] || 0) + 1; }); return c; };
      function draw() {
        const c = counts(), total = Logic.braceletTotal(c);
        tray.innerHTML = '';
        Logic.BEADS.forEach(b => {
          const full = total + b.mm > Logic.BRACELET_MAX_MM;
          tray.append(h('button', { class: 'beadcard' + (full ? ' off' : ''), 'data-bead': b.id, onclick: () => { if (full) return; seq.push(b.id); sfx.pop(); draw(); } },
            c[b.id] ? h('div', { class: 'cnt' }, '×' + c[b.id]) : null, h('div', { class: 'slot', html: beadHtml(b, 4.4) }), h('div', { class: 'mm' }, b.mm + ' 毫米')));
        });
        string.innerHTML = seq.map(id => beadHtml(B[id], PX)).join('') + '<span class="knot" style="margin-left:4px"></span>';
        rulerBox.innerHTML = showRuler ? ruler() : '';
        tryon.innerHTML = '<div class="verdict" style="color:var(--soft)">' + App.pic('hand', 26, '🤚') + ' 串好了点「试戴」</div>';
      }
      function fit(r) {
        const beads = seq.map(id => beadHtml(B[id], PX)).join('');
        const diffPx = Math.abs(r.diff) * PX, from = Math.min(r.total, o.wrist) * PX;
        tryon.innerHTML = '<div class="row">' + beads + (r.lenOk ? '' : '<div class="gap" style="left:' + from + 'px;width:' + Math.max(diffPx, 6) + 'px"></div>') + '</div>' +
          '<div class="arm" style="width:' + (o.wrist * PX) + 'px"></div>' +
          '<div class="verdict" style="color:' + (r.lenOk ? '#2f9c78' : '#e0465f') + '">' +
          (r.lenOk ? App.pic('hand', 26, '🤚') + ' 刚刚好！' : r.diff < 0 ? (o.story ? App.pic('ruler', 26, '📏') + ' 手链短了' : App.pic('hand', 26, '🤚') + ' 太紧了，比手腕短') + (showRuler ? ' ' + (-r.diff) + ' 毫米' : '') : (o.story ? App.pic('ruler', 26, '📏') + ' 手链长了' : App.pic('hand', 26, '🤚') + ' 太松了，比手腕长') + (showRuler ? ' ' + r.diff + ' 毫米' : '')) + '</div>';
      }
      draw();

      return {
        order: o,
        check() {
          const c = counts(), r = Logic.judgeBracelet(o, c);
          if (r.why === 'empty') return { ok: false, say: '线上还没有珠子呢～' };
          fit(r);
          if (r.why === 'short') return { ok: false, say: o.story ? '还不够长哦～' : '太紧了，戴不上～' };
          if (r.why === 'long') return { ok: false, say: o.story ? '串得太长啦～' : '太松了，会掉的～' };
          if (r.why === 'rule') return { ok: false, say: rule.kind === 'only' ? '我只想要' + B[rule.bead].name + '～' : rule.kind === 'colors' ? '颜色再多几种嘛～' : B[rule.a].name + '要是' + B[rule.b].name + '的 2 倍哦～' };
          let learn = o.label + ' = ' + o.wrist + ' 毫米';
          if (rule && rule.kind === 'only') learn += '<br>' + c[rule.bead] + ' 颗 × ' + B[rule.bead].mm + ' 毫米 = ' + o.wrist + ' 毫米';
          else if (rule && rule.kind === 'double') learn += '<br>' + c[rule.a] + ' 颗是 ' + c[rule.b] + ' 颗的 2 倍';
          else learn += '<br>1 厘米 = 10 毫米' + (o.style === 'dm' ? '，1 分米 = 10 厘米' : '');
          return { ok: true, learn };
        },
        tip(i) {
          if (i === 0) return (o.style === 'dm' ? '<b>1 分米 = 10 厘米</b>，' : '') + '<b>1 厘米 = 10 毫米</b>。珠子上写的是毫米。';
          showRuler = true; draw();
          return '手腕 ' + o.label + ' = <b>' + o.wrist + ' 毫米</b>。我拿来了一把尺子，量一量！';
        },
        solve() {
          const sol = Logic.braceletSolution(o); seq = [];
          const ids = Object.keys(sol); let left = Object.assign({}, sol), any = true;
          while (any) { any = false; ids.forEach(id => { if (left[id] > 0) { seq.push(id); left[id]--; any = true; } }); }
          draw();
        },
        set(c) { seq = []; Object.keys(c).forEach(id => { for (let i = 0; i < c[id]; i++) seq.push(id); }); draw(); }
      };
    }
  };
})();
