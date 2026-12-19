/* 星糖小镇 · 自动检查：在网址后面加 ?check 打开，就会把每个玩法的每一级各抽 40 张订单检查一遍。
 * 每张订单查三件事：空着交会被判错；两条提示都能正常显示；团子示范的做法会被判对并给出“小发现”。
 */
(function () {
  'use strict';
  App.selfCheck = function () {
    const S = App.S, backup = JSON.stringify(S), fail = [];
    const acts = {}; Object.keys(App.acts).forEach(id => { acts[id] = (App.actMax && App.actMax[id]) || App.acts[id].max; });
    let pass = 0;
    const bad = /undefined|NaN|null/;
    for (const id in acts) for (let lv = 1; lv <= acts[id]; lv++) for (let k = 0; k < 40; k++) {
      S.lv[id] = lv; S.seen[id] = 1; S.seed = 1000 + k * 37 + lv;
      App.go('play', id);
      const g = document.querySelector('.play')._game, tag = id + ' 第' + lv + '级 ' + JSON.stringify(g.order);
      if (g.check().ok) fail.push('空着也判对：' + tag); else pass++;
      const tips = g.tip(0) + g.tip(1);
      if (!tips || bad.test(tips)) fail.push('提示有问题：' + tag); else pass++;
      g.solve();
      const r = g.check();
      if (r.ok && r.learn && !bad.test(r.learn)) pass++; else fail.push('示范做法没判对：' + tag);
    }
    (App.extraChecks || []).forEach(fn => { const r = fn(); pass += r.pass; fail.push(...r.fail); });   // 彩虹谷另外加的检查
    Object.keys(S).forEach(k => delete S[k]);
    Object.assign(S, JSON.parse(backup));
    App.save();
    return { pass, fail };
  };
  if (/[?&]check\b/.test(location.search)) window.addEventListener('load', () => setTimeout(() => {
    const r = App.selfCheck();
    App.go(App.S.step === 0 ? 'intro' : 'map');
    App.sheet('自动检查', App.h('div', { id: 'check-result', style: 'font-size:22px;font-weight:800;text-align:left;max-height:300px;overflow:auto' },
      '通过 ' + r.pass + ' 项，失败 ' + r.fail.length + ' 项', r.fail.slice(0, 8).map(f => App.h('div', { style: 'font-size:15px;color:#e0465f' }, f))));
  }, 600));
})();
