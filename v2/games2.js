/* 彩虹谷 · 游乐场：三个要动脑筋的小游戏（给三年级的孩子，不是幼儿园的）
 *   宝石数独：每行、每列、每个粗框里，宝石都不重样
 *   一笔画：一笔走完所有的格子，不能走回头路
 *   小乐队：听一段旋律，照着弹出来，越来越长
 * 都不限时间；玩完给金币。出题的办法写在 Puzzles 里，test/run2.js 会检查。
 */
(function (root, f) {
  const P = f();
  if (typeof module === 'object' && module.exports) module.exports = P; else root.Puzzles = P;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const shuffle = (rnd, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* n×n 的数独，粗框宽 bw 高 bh；挖掉 blanks 个格子，保证只有一种填法 */
  function sudoku(rnd, n, bw, bh, blanks) {
    const fits = (g, i, v) => {
      const r = Math.floor(i / n), c = i % n;
      for (let k = 0; k < n; k++) if (g[r * n + k] === v || g[k * n + c] === v) return false;
      const br = r - r % bh, bc = c - c % bw;
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (g[(br + y) * n + bc + x] === v) return false;
      return true;
    };
    const vals = []; for (let v = 1; v <= n; v++) vals.push(v);
    const g = new Array(n * n).fill(0);
    (function fill(i) {
      if (i === n * n) return true;
      for (const v of shuffle(rnd, vals)) if (fits(g, i, v)) { g[i] = v; if (fill(i + 1)) return true; g[i] = 0; }
      return false;
    })(0);
    const sol = g.slice(), p = g.slice();
    const count = q => {
      const i = q.indexOf(0);
      if (i < 0) return 1;
      let c = 0;
      for (let v = 1; v <= n && c < 2; v++) if (fits(q, i, v)) { q[i] = v; c += count(q); q[i] = 0; }
      return c;
    };
    let gone = 0;
    for (const i of shuffle(rnd, g.map((_, k) => k))) {
      if (gone >= blanks) break;
      const keep = p[i]; p[i] = 0;
      if (count(p.slice()) === 1) gone++; else p[i] = keep;
    }
    return { n, bw, bh, puzzle: p, sol, fits, count };
  }

  /* 一笔画：在 w×h 的格子里随机走一条不回头的路，至少 minLen 格；路以外的格子是草丛 */
  function path(rnd, w, h, minLen) {
    const nb = i => { const x = i % w, y = Math.floor(i / w), o = []; if (x > 0) o.push(i - 1); if (x < w - 1) o.push(i + 1); if (y > 0) o.push(i - w); if (y < h - 1) o.push(i + w); return o; };
    let best = null;
    for (let t = 0; t < 400; t++) {
      const seen = new Set(), p = [Math.floor(rnd() * w * h)];
      seen.add(p[0]);
      for (;;) {
        const opts = nb(p[p.length - 1]).filter(i => !seen.has(i));
        if (!opts.length) break;
        const free = i => nb(i).filter(j => !seen.has(j)).length;
        const pickd = rnd() < 0.7 ? shuffle(rnd, opts).sort((a, b) => free(a) - free(b))[0] : opts[Math.floor(rnd() * opts.length)];
        p.push(pickd); seen.add(pickd);
      }
      if (!best || p.length > best.length) best = p;
      if (best.length >= minLen) break;
    }
    return { w, h, cells: best, start: best[0], near: (a, b) => nb(a).indexOf(b) >= 0 };
  }
  return { sudoku, path, shuffle };
});

if (typeof App !== 'undefined') (function () {
  'use strict';
  const { h, sfx, bunny, toast } = App;
  const GEMS = [['#ff6b81', '●'], ['#ff9f43', '▲'], ['#f7c325', '★'], ['#2ed573', '◆'], ['#48a9ff', '■'], ['#b983ff', '♥']];
  const gem = v => '<span class="g2-gem" style="background:radial-gradient(circle at 32% 28%,#fff 0 10%,' + GEMS[v - 1][0] + ' 46%)">' + GEMS[v - 1][1] + '</span>';
  const GAMES = {
    sudoku: { e: '💎', pic: 'gem', n: '宝石数独', d: '动脑筋', tip: '每一行、每一列、每个粗框里<br>宝石都不能重样' },
    path: { e: '✨', pic: 'trail', n: '一笔画', d: '找路线', tip: '从小兔出发，一笔走完所有亮格子<br>走过的不能再走；往回滑可以退一步' },
    band: { e: '🎵', pic: 'notes', n: '小乐队', d: '听和记', tip: '先听一段旋律<br>再照着顺序弹出来' }
  };
  App.GAMES = GAMES;

  App.screens.game = function (id) {
    const S = App.S, G = GAMES[id], stage = App.stage;
    const plays = S.seen['g_' + id] || 0;
    const el = h('div', { class: 'screen game g2 g2-' + id });
    const info = h('div', { class: 'pill' }, '');
    const field = h('div', { class: 'g2-field' });
    el.append(field, h('div', { class: 'topbar' }, h('button', { class: 'round', onclick: () => App.go('park') }, '◂'),
      h('div', { class: 'pill', style: 'font-size:22px', html: Art.pic(G.pic, 28) + ' ' + G.n }), info));
    stage.append(el);
    let over = false; const timers = [];
    const later = (fn, ms) => { const t = setTimeout(() => { if (!over) fn(); }, ms); timers.push(t); };
    App.onLeave(() => { over = true; timers.forEach(clearTimeout); });

    function finish(coins, line) {
      if (over) return;
      over = true;
      const k = 'gd_' + id, today = S.seen[k] && S.seen[k].day === S.day ? S.seen[k].n : 0;
      if (today >= 2) { coins = 0; line += '<br><small>今天这个游戏的金币领完啦，明天再来～</small>'; }
      S.seen[k] = { day: S.day, n: today + 1 };
      S.coins += coins; S.seen['g_' + id] = plays + 1; App.save(); sfx.star();
      const conf = [[120, 90, '#ff8fab', 20], [260, 160, '#ffd166', -30], [770, 110, '#7cc6f5', 40], [880, 220, '#9ad97a', -15], [180, 520, '#c9a3e8', 60], [840, 560, '#ff9f43', -45]]
        .map(c => h('i', { class: 'conf', style: 'left:' + c[0] + 'px;top:' + c[1] + 'px;background:' + c[2] + ';transform:rotate(' + c[3] + 'deg)' }));   // 静态纸屑
      el.append(h('div', { class: 'ready' }, conf, h('div', { html: bunny({ w: 120, cls: 'jumper' }) }), h('div', { class: 'tx', html: line }),
        coins ? h('div', { class: 'gains' }, h('div', { class: 'gain' }, '🪙 +' + coins)) : null,
        h('div', { style: 'display:flex;gap:14px' }, h('button', { class: 'btn', 'data-again': '1', onclick: () => App.go('game', id) }, '再玩一次'),
          h('button', { class: 'btn primary', 'data-home': '1', onclick: () => App.go('park') }, '回游乐场 ▸'))));
    }

    /* ── 宝石数独 ── */
    function startSudoku() {
      const big = plays >= 2, n = big ? 6 : 4, blanks = big ? Math.min(20, 12 + plays) : 6 + Math.min(2, plays * 2);
      const P = Puzzles.sudoku(Math.random, n, big ? 3 : 2, 2, blanks);
      const cur = P.puzzle.slice(); let sel = cur.indexOf(0), hints = 0;
      const board = h('div', { class: 'g2-board n' + n }), pal = h('div', { class: 'g2-pal' });
      field.append(h('div', { class: 'g2-row' }, board, h('div', { class: 'g2-sidecol' }, pal,
        h('button', { class: 'btn', 'data-hint': '1', onclick: hint }, '💡 帮我填一格'), h('button', { class: 'btn', onclick: () => put(0) }, '⌫ 擦掉'))));
      const bad = i => {
        const v = cur[i]; if (!v) return false;
        cur[i] = 0; const ok = P.fits(cur, i, v); cur[i] = v; return !ok;
      };
      function draw() {
        board.innerHTML = '';
        cur.forEach((v, i) => {
          const r = Math.floor(i / n), c = i % n, fixed = P.puzzle[i] !== 0;
          board.append(h('button', { class: 'c' + (fixed ? ' fix' : '') + (i === sel ? ' sel' : '') + (bad(i) ? ' bad' : '') + (c % P.bw === P.bw - 1 && c < n - 1 ? ' br' : '') + (r % P.bh === P.bh - 1 && r < n - 1 ? ' bb' : ''),
            'data-cell': i, html: v ? gem(v) : '', onclick: () => { if (!fixed) { sel = i; sfx.tap(); draw(); } } }));
        });
        info.textContent = '还差 ' + cur.filter((v, i) => !v || bad(i)).length + ' 格';
      }
      function put(v) {
        if (over || sel < 0 || P.puzzle[sel]) return;
        cur[sel] = v; if (v) sfx.pop();
        if (v && bad(sel)) { sfx.bad(); toast('这一行、这一列或这个框里已经有它了'); }
        else if (v) { const next = cur.indexOf(0); if (next >= 0) sel = next; }
        draw();
        if (cur.every((x, i) => x === P.sol[i])) later(() => finish(Math.max(3, (big ? 14 : 8) - hints * 2), big ? '6×6 也难不倒你！' : '全部填对啦！'), 500);
      }
      function hint() {
        const i = sel >= 0 && !P.puzzle[sel] && cur[sel] !== P.sol[sel] ? sel : cur.findIndex((v, k) => v !== P.sol[k]);
        if (i < 0) return;
        hints++; sel = i; put(P.sol[i]);
      }
      for (let v = 1; v <= n; v++) pal.append(h('button', { class: 'p', 'data-gem': v, html: gem(v), onclick: () => put(v) }));
      draw();
      el._game = { solve: () => { cur.forEach((_, i) => { cur[i] = P.sol[i]; }); sel = -1; draw(); finish(big ? 14 : 8, '全部填对啦！'); }, P };
    }

    /* ── 一笔画 ── */
    function startPath() {
      const rounds = 3; let round = 0, score = 0, P, trail;
      const grid = h('div', { class: 'g2-grid' });
      field.append(h('div', { class: 'g2-row' }, grid, h('div', { class: 'g2-sidecol' },
        h('button', { class: 'btn', 'data-reset': '1', onclick: () => { trail = [P.start]; draw(); } }, '↺ 重来'),
        h('button', { class: 'btn', 'data-skip': '1', onclick: () => next(false) }, '换一张 ▸'))));
      function make() {
        const size = Math.min(6, 4 + round + Math.min(1, Math.floor(plays / 2)));
        P = Puzzles.path(Math.random, size, size === 4 ? 4 : 5, Math.floor(size * (size === 4 ? 4 : 5) * 0.72));
        trail = [P.start]; grid.style.setProperty('--w', P.w); draw();
      }
      function draw() {
        grid.innerHTML = '';
        const on = new Set(P.cells), pos = {}; trail.forEach((c, i) => { pos[c] = i; });
        for (let i = 0; i < P.w * P.h; i++) {
          const k = pos[i], head = i === trail[trail.length - 1];
          let link = '';
          if (k !== undefined) [trail[k - 1], trail[k + 1]].forEach(o => { if (o !== undefined) link += '<u class="' + (o === i - 1 ? 'l' : o === i + 1 ? 'r' : o === i - P.w ? 'u' : 'd') + '"></u>'; });
          grid.append(h('div', { class: 'pc' + (on.has(i) ? '' : ' wall') + (k !== undefined ? ' on' : '') + (head ? ' head' : ''), 'data-pc': i,
            html: !on.has(i) ? '<span class="bush"></span>' : link + (head ? bunny({ w: 50, body: false }) : k !== undefined ? '<i></i>' : '<b></b>') }));
        }
        info.textContent = '第 ' + (round + 1) + '/' + rounds + ' 张　' + trail.length + '/' + P.cells.length;
      }
      function touch(i) {
        if (over || isNaN(i) || P.cells.indexOf(i) < 0) return;
        const at = trail.indexOf(i), head = trail[trail.length - 1];
        if (at >= 0) { if (at < trail.length - 1) { trail.length = at + 1; sfx.tap(); draw(); } return; }
        if (!P.near(head, i)) return;
        trail.push(i); App.tone(392 + trail.length * 18, 0.09, 'triangle', 0.07); draw();
        if (trail.length === P.cells.length) { sfx.good(); later(() => next(true), 700); }
        else if (!P.cells.some(c => trail.indexOf(c) < 0 && P.near(i, c))) toast('走不动了。往回滑一格，或点走过的格子退回去');
      }
      function next(won) {
        if (won) score++;
        round++;
        if (round >= rounds) { finish(2 + score * 3, score === rounds ? '三张全走通，太厉害了！' : '走通了 ' + score + ' 张'); return; }
        make();
      }
      const at = e => { const t = document.elementFromPoint(e.clientX, e.clientY); const c = t && t.closest('[data-pc]'); return c ? +c.dataset.pc : NaN; };
      let down = false;
      grid.addEventListener('pointerdown', e => { down = true; e.preventDefault(); touch(at(e)); });
      grid.addEventListener('pointermove', e => { if (down) touch(at(e)); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => grid.addEventListener(ev, () => { down = false; }));
      make();
      el._game = { solve: () => { P.cells.forEach(c => touch(c)); }, touch, get P() { return P; } };
    }

    /* ── 小乐队 ── */
    function startBand() {
      const PADS = [[Art.res('bear', 84), 262, '#ff6b81'], [Art.res('fox', 84), 294, '#ff9f43'], [Art.res('pig', 84), 330, '#f7c325'], [Art.res('cat', 84), 392, '#2ed573'], [bunny({ w: 74 }), 440, '#48a9ff']];
      let seq = [], step = 0, lives = 3, round = 0, listening = true;
      const row = h('div', { class: 'g2-pads' }), msg = h('div', { class: 'g2-msg' }, '');
      const pads = PADS.map((p, i) => { const b = h('button', { class: 'pad', 'data-pad': i, style: '--c:' + p[2], onclick: () => hit(i) }, h('span', { class: 'f', html: p[0] }), h('span', { class: 'n' }, '♪')); row.append(b); return b; });
      field.append(h('div', { class: 'g2-band' }, msg, row, h('button', { class: 'btn', 'data-replay': '1', onclick: () => { if (!listening && !over) play(); } }, '🔁 再听一遍')));
      const ring = i => { App.tone(PADS[i][1] * 2, 0.42, 'triangle', 0.13); pads[i].classList.remove('lit'); void pads[i].offsetWidth; pads[i].classList.add('lit'); };
      const show = () => { info.textContent = '第 ' + (round + 1) + ' 段　' + '💗'.repeat(lives); };
      function play() {
        listening = true; step = 0; msg.textContent = '👂 听…'; row.classList.add('wait');
        const gap = Math.max(380, 620 - round * 25);
        seq.forEach((n, k) => later(() => ring(n), 500 + k * gap));
        later(() => { listening = false; msg.textContent = '🎹 该你啦（' + seq.length + ' 个音）'; row.classList.remove('wait'); }, 500 + seq.length * gap);
      }
      function nextRound() {
        if (!seq.length) seq = [0, 0, 0].map(() => Math.floor(Math.random() * 5));
        else seq.push(Math.floor(Math.random() * 5));
        show(); play();
      }
      function hit(i) {
        if (over || listening) return;
        ring(i);
        if (i !== seq[step]) {
          lives--; sfx.bad(); show();
          if (lives <= 0) { later(() => finish(Math.min(14, 2 + round * 2), round ? '记住了 ' + (round + 2) + ' 个音的旋律！' : '再试一次，会更好'), 600); listening = true; return; }
          msg.textContent = '不对哦，再听一遍'; listening = true; later(play, 900); return;
        }
        step++;
        if (step === seq.length) {
          round++; listening = true; msg.textContent = '👏 太棒了！'; sfx.good();
          if (round >= 8) { later(() => finish(16, '10 个音的旋律都记住了，小乐队队长就是你！'), 700); return; }
          later(nextRound, 1100);
        }
      }
      nextRound();
      el._game = { seq: () => seq, hit, listening: () => listening };
    }

    const ready = h('div', { class: 'ready' }, h('div', { class: 'big', html: Art.pic(G.pic, 96) }), h('div', { class: 'tx', html: G.tip }),
      h('button', { class: 'btn primary', 'data-go': '1', onclick: () => { ready.remove(); ({ sudoku: startSudoku, path: startPath, band: startBand })[id](); } }, '开始 ▸'));
    el.append(ready);
  };
})();
