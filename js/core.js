/* 星糖小镇 · 框架：存档、画面切换、小兔、音效、朗读、对话 */
(function () {
  'use strict';
  const CFG = window.GAME || {};        // 另一款游戏（v2/）共用这份框架时，用它换存档名和初始进度
  const KEY = CFG.key || 'xingtang-town-v1';
  const fresh = () => Object.assign(fresh0(), CFG.fresh ? CFG.fresh() : {});
  const fresh0 = () => ({
    v: 1, name: '糖糖', stars: 0, coins: 10, xp: 0, pages: 0, combo: 0,
    step: 0,            // 故事进度，见 screens.js
    rested: true,       // 做完一张订单后要先玩点别的，客人才会再来
    watered: false, tspot: 0, chatter: 0, at: 'mid', lamps: [0, 0, 0], leaves: [0, 0, 0], flowers: [0, 0, 0],
    lv: { cake: 1, scale: 1, bracelet: 1, outfit: 1, pay: 1, truck: 1 },
    done: { cake: 0, scale: 0, bracelet: 0, outfit: 0, pay: 0, truck: 0 },
    prog: { cake: 0, scale: 0, bracelet: 0, outfit: 0, pay: 0, truck: 0 },
    hearts: {}, stickers: [], seen: {},
    owned: ['plant'], placed: { 0: 'plant' }, wall: 'pink', walls: ['pink'], bow: 'gold', bows: ['gold'], hat: 'none', hats: ['none'], dress: 'apron', dresses: ['apron'], acc: 'none', accs: ['none'],
    seed: (Date.now() % 100000) | 0, sound: true, music: true, fun: 0, gs: 0, sparks: 0, plays: 0
  });

  let S = fresh();
  function load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* 没有存档或不能用本机存储 */ }
    const f = fresh();
    S = Object.assign(f, d && d.v === 1 ? d : {});
    ['lv', 'done', 'prog'].forEach(k => { S[k] = Object.assign(fresh()[k], S[k]); });
    App.S = S;
  }
  function save() { if (window.App && App.demo) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 只在这次打开时记住 */ } }
  function blank() { S = fresh(); App.S = S; }          // 演示用的临时新进度，不碰存档
  function reset() { try { localStorage.removeItem(KEY); } catch (e) { /* 忽略 */ } load(); }

  /* 造页面元素的小帮手 */
  function h(tag, props) {
    const el = document.createElement(tag);
    for (const k in props || {}) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (let i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(c => {
        if (c == null || c === false) return;
        el.append(c.nodeType ? c : document.createTextNode(c));
      });
    }
    return el;
  }

  /* ───── 声音 ───── */
  let ac = null;
  function tone(f, d, type, vol, delay) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (delay || 0);
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.1, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.03);
    } catch (e) { /* 没有声音也能玩 */ }
  }
  const sfx = {
    tap: () => tone(660, 0.08, 'triangle', 0.07),
    pop: () => tone(880, 0.1, 'sine', 0.09),
    good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.09)),
    bad: () => { tone(300, 0.18, 'sine', 0.09); tone(240, 0.25, 'sine', 0.09, 0.12); },
    coin: () => { tone(1320, 0.08, 'square', 0.04); tone(1760, 0.14, 'square', 0.04, 0.07); },
    star: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.3, 'sine', 0.11, i * 0.12)),
    page: () => [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, i * 0.1)),
    pour: () => tone(180 + Math.random() * 90, 0.05, 'triangle', 0.025)
  };

  /* ───── 背景音乐：自己编的两段小曲子，用合成音弹，不用音频文件 ─────
   * town 小镇（地图、装饰、故事）  shop 开店（做订单时）
   * 每小节 8 个八分音符；'-' 是不弹。每放两遍旋律，第三遍只留伴奏，让耳朵歇一歇。
   */
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => 440 * Math.pow(2, (NOTE[n[0]] + 12 * (+n[1] + 1) - 69) / 12);
  const CHORD = {
    C: ['C3', 'G3', 'E4', 'G4'], Am: ['A2', 'E3', 'C4', 'E4'], F: ['F2', 'C3', 'A3', 'C4'],
    G: ['G2', 'D3', 'B3', 'D4'], Em: ['E3', 'B3', 'G4', 'B4']
  };
  const TUNES = {
    town: {
      bpm: 96, chords: 'C Am F G C Em F G Am F C G Am F G C'.split(' '),
      lead: ['E5 - G5 - C6 - G5 -', 'A5 - E5 - C5 - E5 -', 'F5 - A5 - C6 - A5 G5', 'G5 - - D5 - - - -',
        'E5 - G5 - C6 - E6 -', 'D6 - B5 - G5 - B5 -', 'A5 - C6 A5 F5 - A5 -', 'G5 - B5 - D6 - - -',
        'C6 - A5 - E5 - A5 -', 'A5 - F5 - C5 - F5 -', 'G5 - E5 - C5 - E5 G5', 'D5 - G5 - B5 - - -',
        'C6 - E6 - C6 - A5 -', 'A5 - C6 - F5 - A5 -', 'F5 - D5 - G5 - B5 -', 'C6 - - G5 E5 - C5 -']
    },
    shop: {
      bpm: 112, chords: 'C G Am F C G F G'.split(' '),
      lead: ['C5 E5 G5 - E5 - G5 -', 'B5 - G5 - D5 - G5 -', 'A5 - C6 - A5 - E5 -', 'F5 A5 C6 - A5 - - -',
        'G5 - E5 G5 C6 - G5 -', 'D6 - B5 - G5 - B5 -', 'C6 - A5 - F5 - A5 -', 'G5 - B5 - D6 - C6 -']
    }
  };
  Object.keys(TUNES).forEach(k => { TUNES[k].lead = TUNES[k].lead.map(b => b.split(' ')); });
  const MUSIC_VOL = 0.5;
  let mGain = null, mTimer = null, mTune = 'town', mStep = 0, mNext = 0, mLoop = 0;
  function mNote(f, t, d, vol, type) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(mGain); o.start(t); o.stop(t + d + 0.05);
  }
  function mTick() {
    if (!ac || ac.state !== 'running') return;
    const T = TUNES[mTune], dt = 30 / T.bpm, bars = T.chords.length;
    if (mNext < ac.currentTime) mNext = ac.currentTime + 0.08;
    while (mNext < ac.currentTime + 0.4) {
      const bar = Math.floor(mStep / 8), st = mStep % 8, ch = CHORD[T.chords[bar]], n = T.lead[bar][st];
      if (st === 0) mNote(hz(ch[0]), mNext, dt * 3.6, 0.1, 'triangle');
      if (st === 4) mNote(hz(ch[1]), mNext, dt * 3, 0.07, 'triangle');
      if (st === 2 || st === 6) { mNote(hz(ch[2]), mNext, dt * 1.8, 0.034, 'sine'); mNote(hz(ch[3]), mNext, dt * 1.8, 0.028, 'sine'); }
      if (n !== '-' && mLoop % 3 !== 2) { mNote(hz(n), mNext, dt * 3.2, 0.075, 'sine'); mNote(hz(n) * 2, mNext, dt * 1.4, 0.016, 'sine'); }
      mNext += dt; mStep++;
      if (mStep >= bars * 8) { mStep = 0; mLoop++; }
    }
  }
  const music = {
    /* 浏览器规定：要等孩子点了一下画面才能出声，所以由点击来叫它 */
    start() {
      if (!S.music || mTimer) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume();
        if (!mGain) { mGain = ac.createGain(); mGain.gain.value = 0.0001; mGain.connect(ac.destination); }
        mGain.gain.cancelScheduledValues(ac.currentTime);
        mGain.gain.setTargetAtTime(MUSIC_VOL, ac.currentTime, 0.5);
        mNext = 0;
        mTimer = setInterval(mTick, 100);
      } catch (e) { /* 没有音乐也能玩 */ }
    },
    stop() {
      clearInterval(mTimer); mTimer = null;
      try { if (mGain) { mGain.gain.cancelScheduledValues(ac.currentTime); mGain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.08); } } catch (e) { /* 忽略 */ }
    },
    tune(name) { if (name !== mTune) { mTune = name; mStep = 0; mLoop = 0; } },
    /* 朗读的时候把音乐压小 */
    duck(on) { try { if (mGain && mTimer) mGain.gain.setTargetAtTime(on ? MUSIC_VOL * 0.25 : MUSIC_VOL, ac.currentTime, 0.15); } catch (e) { /* 忽略 */ } },
    playing: () => !!mTimer,
    _debug: () => ({ tune: mTune, step: mStep, loop: mLoop, state: ac && ac.state, gain: mGain && mGain.gain.value })
  };
  /* 彩虹谷有提前录好的配音（v2/voice.js）；没有录音、没有网络，或者是星糖小镇，就用设备自带的声音 */
  function speak(text) {
    if (!window.Voice) return sysSpeak(text);
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state !== 'running') ac.resume();
      speechSynthesis.cancel();
    } catch (e) { return sysSpeak(text); }
    Voice.speak(text, ac, () => sysSpeak(text));
  }
  const hush = () => { if (window.Voice) { Voice.stop(); try { speechSynthesis.cancel(); } catch (e) { /* 忽略 */ } } };
  function sysSpeak(text) {
    try {
      const plain = String(text).replace(/<[^>]+>/g, '').replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F]/gu, '');
      const u = new SpeechSynthesisUtterance(plain);
      u.lang = 'zh-CN'; u.rate = 0.9;
      u.onstart = () => music.duck(true); u.onend = u.onerror = () => music.duck(false);
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* 这台设备不能朗读 */ }
  }

  /* ───── 粉色小兔 ───── */
  const BOWS = {
    gold: ['#ffd97d', '#ffc24d'], pink: ['#ff8fab', '#e85d8a'], mint: ['#8fe0c2', '#4fb894'],
    lav: ['#c9b3f5', '#8e6fd8'], red: ['#ff8a8a', '#d94848'], sky: ['#9fd8f0', '#4a9fd8']
  };
  /* 小兔的装扮：头饰、衣服、配饰，都是画在小兔身上的图形（坐标同小兔：宽 120，头在 52–124，身体在 118–163） */
  const HATS = {
    none: '',
    flower: [[40, 60, '#ff8fab'], [49, 54, '#fff'], [60, 51, '#ffd97d'], [71, 54, '#c9b3f5']].map(f =>
      '<circle cx="' + (f[0] - 5) + '" cy="' + (f[1] + 3) + '" r="3.5" fill="#8fd6a6"/>' +
      '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="6" fill="' + f[2] + '" stroke="rgba(90,67,80,.18)" stroke-width="1"/><circle cx="' + f[0] + '" cy="' + f[1] + '" r="2.2" fill="#ffb347"/>').join(''),
    beret: '<ellipse cx="55" cy="51" rx="27" ry="12" fill="#e85d8a" transform="rotate(-10 55 51)"/><ellipse cx="48" cy="46" rx="12" ry="4" fill="#fff" opacity=".3" transform="rotate(-14 48 46)"/><path d="M55 39 q3 -7 7 -5" stroke="#c44a76" stroke-width="3" fill="none" stroke-linecap="round"/>',
    straw: '<ellipse cx="60" cy="56" rx="41" ry="9" fill="#f3d08a" stroke="#dcb463" stroke-width="1.5"/><path d="M38 56 q0 -26 22 -26 q22 0 22 26 q-22 6 -44 0z" fill="#f8e0a6" stroke="#dcb463" stroke-width="1.2"/><path d="M38.500 51 q21.500 7 43 0" stroke="#ff8fab" stroke-width="5" fill="none"/>',
    chef: window.HERO_SP ? '<circle cx="47" cy="37" r="11" fill="#6b4650" stroke="#6b4650" stroke-width="4.4" stroke-linejoin="round" class="ni"/><circle cx="73" cy="37" r="11" fill="#6b4650" stroke="#6b4650" stroke-width="4.4" stroke-linejoin="round" class="ni"/><circle cx="60" cy="31" r="13" fill="#6b4650" stroke="#6b4650" stroke-width="4.4" stroke-linejoin="round" class="ni"/><path d="M44 40 h32 v14 q-16 5 -32 0z" fill="#6b4650" stroke="#6b4650" stroke-width="4.4" stroke-linejoin="round" class="ni"/><circle cx="47" cy="37" r="11" fill="#fff" class="ni"/><circle cx="73" cy="37" r="11" fill="#fff" class="ni"/><circle cx="60" cy="31" r="13" fill="#fff" class="ni"/><path d="M44 40 h32 v14 q-16 5 -32 0z" fill="#fff" class="ni"/><path class="ni" d="M50 47 v6 M60 47.5 v7 M70 47 v6" stroke="#eadfe4" stroke-width="1.6" stroke-linecap="round"/><ellipse class="ni" cx="54" cy="27" rx="6" ry="3.5" fill="#fff" opacity=".9"/><path class="ni" d="M45 44 q15 4 30 0" stroke="#efe4ea" stroke-width="2" fill="none"/>' : '<circle cx="47" cy="37" r="11" fill="#fff" stroke="#e6d9df" stroke-width="1.5"/><circle cx="73" cy="37" r="11" fill="#fff" stroke="#e6d9df" stroke-width="1.5"/><circle cx="60" cy="31" r="13" fill="#fff" stroke="#e6d9df" stroke-width="1.5"/><path d="M44 40 h32 v14 q-16 5 -32 0z" fill="#fff" stroke="#e6d9df" stroke-width="1.5"/><path d="M47 37 h26" stroke="#fff" stroke-width="10"/>',
    crown: '<path d="M44 56 l2 -19 l8 10 l6 -14 l6 14 l8 -10 l2 19 q-16 5 -32 0z" fill="#ffd15e" stroke="#e0a82e" stroke-width="1.5" stroke-linejoin="round"/><circle cx="60" cy="49" r="3" fill="#ff6f9c"/><circle cx="50" cy="51" r="2.2" fill="#8fd6f0"/><circle cx="70" cy="51" r="2.2" fill="#8fd6f0"/><circle cx="60" cy="33" r="2.5" fill="#fff"/>'
  };
  const SHIRT = 'M33 129 q27 -16 54 0 q4 12 -2 22 q-25 12 -50 0 q-6 -10 -2 -22z';
  const DRESSES = {
    apron: bow => '<path d="M38 128 q22 -12 44 0 v20 q-22 14 -44 0z" fill="#fff"/><path d="M38 128 q22 -12 44 0" fill="none" stroke="' + bow[0] + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M60 148 c-9 -7 -9 -14 -4 -15 c3 -.6 4 2 4 3 c0 -1 1 -3.6 4 -3 c5 1 5 8 -4 15z" fill="#ff8fab"/>',
    sweater: () => '<path d="' + SHIRT + '" fill="#8fe0c2"/><path d="M32 137 q28 9 56 0 M34 146 q26 9 52 0" stroke="#fff" stroke-width="3.5" fill="none"/><path d="M46 122 q14 7 28 0" stroke="#4fb894" stroke-width="4" fill="none" stroke-linecap="round"/>',
    overalls: () => '<path d="' + SHIRT + '" fill="#fff6d6"/><path d="M32 139 q28 9 56 0 q2 14 -8 20 q-20 8 -40 0 q-10 -6 -8 -20z" fill="#7fb8e8"/><path d="M47 124 h26 v20 h-26z" fill="#7fb8e8"/>' +
      '<path d="M49 125 l-7 -6 M71 125 l7 -6" stroke="#5a9bd4" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="127" r="2.3" fill="#ffd97d"/><circle cx="70" cy="127" r="2.3" fill="#ffd97d"/><path d="M54 132 h12 v7 q-6 4 -12 0z" fill="#a9d4f5"/>',
    sailor: () => '<path d="' + SHIRT + '" fill="#fff" stroke="#e6ecf5" stroke-width="1"/><path d="M33 146 q27 10 54 0 l5 9 q-32 13 -64 0z" fill="#5a8fd8"/><path d="M42 122 q18 5 36 0 l-18 17z" fill="#5a8fd8"/><path d="M46 124 l14 12 l14 -12" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M60 137 l-5 9 h10z" fill="#ff6b6b"/>',
    dress: () => '<path d="M41 124 q19 -8 38 0 l13 30 q-32 14 -64 0z" fill="#ff9fb8"/><path d="M28 154 q32 14 64 0 l-3 -7 q-29 12 -58 0z" fill="#fff"/><path d="M39 135 q21 8 42 0" stroke="#e85d8a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M60 139 l-6 -4 v8z M60 139 l6 -4 v8z" fill="#e85d8a"/><path d="M48 121 q12 8 24 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
    tutu: () => '<path d="M40 124 q20 -8 40 0 v20 q-20 8 -40 0z" fill="#b79cf0"/>' + (window.HERO_SP
      ? '<ellipse class="ni" cx="60" cy="149" rx="39" ry="9" fill="#6b4650" stroke="#6b4650" stroke-width="4.2"/><ellipse class="ni" cx="60" cy="146" rx="34" ry="7.5" fill="#6b4650" stroke="#6b4650" stroke-width="4.2"/>' +
        '<ellipse class="ni" cx="60" cy="149" rx="39" ry="9" fill="#efe6ff"/><ellipse class="ni" cx="60" cy="146" rx="34" ry="7.5" fill="#dccbfa"/><ellipse class="ni" cx="60" cy="143" rx="27" ry="6" fill="#c9b3f5"/>' +
        '<path class="ni" d="M27 148 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>'
      : '<ellipse cx="60" cy="149" rx="39" ry="9" fill="#efe6ff"/><ellipse cx="60" cy="146" rx="34" ry="7.5" fill="#dccbfa"/><ellipse cx="60" cy="143" rx="27" ry="6" fill="#c9b3f5"/>') +
      '<circle cx="50" cy="131" r="1.6" fill="#fff"/><circle cx="60" cy="134" r="1.6" fill="#fff"/><circle cx="70" cy="131" r="1.6" fill="#fff"/>'
  };
  /* 配饰分三处画：back 在身体后面，mid 在衣服外面，front 在脸前面；头像里只画 front */
  const ACCS = {
    none: {},
    necklace: { mid: [[45, 124], [50, 127.5], [55, 129.5], [65, 129.5], [70, 127.5], [75, 124]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="#fff" stroke="#e6d9df" stroke-width=".8"/>').join('') +
      '<path d="M60 136 c-5 -4 -5 -7.5 -2.4 -8 c1.6 -.3 2.4 1 2.4 1.6 c0 -.6 .8 -1.9 2.4 -1.6 c2.6 .5 2.6 4 -2.4 8z" fill="#ff6f9c"/>', over: true },
    glasses: { front: '<circle cx="46" cy="87" r="10.5" fill="rgba(255,255,255,.28)" stroke="#8e6fd8" stroke-width="2.6"/><circle cx="74" cy="87" r="10.5" fill="rgba(255,255,255,.28)" stroke="#8e6fd8" stroke-width="2.6"/><path d="M56.500 86 q3.500 -3 7 0" stroke="#8e6fd8" stroke-width="2.6" fill="none"/>' },
    scarf: { mid: '<path d="M68 124 h12 l3 23 l-12 3z" fill="#ff6b6b"/><path d="M70 136 l12 -2 M71 143 l12 -2" stroke="#fff" stroke-width="2"/><path d="M33 117 q27 13 54 0 l1 9 q-28 13 -56 0z" fill="#ff6b6b"/><path d="M33 121.500 q27 13 55 0" stroke="#fff" stroke-width="2" fill="none"/>', over: true },
    bag: { mid: '<path d="M40 121 L80 147" stroke="#c98a52" stroke-width="3" stroke-linecap="round"/><rect x="71" y="141" width="19" height="16" rx="5" fill="#ffd97d" stroke="#e0a82e" stroke-width="1.5"/><path d="M71 146 q9.500 6 19 0" stroke="#e0a82e" stroke-width="1.5" fill="none"/><circle cx="80.500" cy="150" r="2" fill="#ff6f9c"/>' },
    wand: { arm: '<path d="M92 139 L105 113" stroke="#ffd97d" stroke-width="3.5" stroke-linecap="round"/><path d="M105 100 l2.800 6.200 l6.700 .7 l-5 4.500 l1.400 6.600 l-5.900 -3.400 l-5.900 3.400 l1.400 -6.600 l-5 -4.500 l6.700 -.7z" fill="#ffe27a" stroke="#e0a82e" stroke-width="1.2" stroke-linejoin="round"/><circle cx="116" cy="98" r="1.8" fill="#fff"/><circle cx="94" cy="100" r="1.4" fill="#fff"/>' },
    wings: { back: '<path d="M36 128 q-34 -30 -31 4 q2 14 16 12 q-12 14 4 16 q10 0 14 -12z" fill="#fff" stroke="#c9b3f5" stroke-width="1.5" opacity=".92"/><path d="M84 128 q34 -30 31 4 q-2 14 -16 12 q12 14 -4 16 q-10 0 -14 -12z" fill="#fff" stroke="#c9b3f5" stroke-width="1.5" opacity=".92"/>' +
      '<path d="M32 130 q-16 -8 -20 4 M88 130 q16 -8 20 4" stroke="#e6dafc" stroke-width="2" fill="none"/>' }
  };
  function bunny(o) {
    o = o || {};
    const body = o.body !== false, H = body ? 172 : 124, bow = BOWS[o.bow || S.bow] || BOWS.gold;
    const hat = HATS[o.hat || S.hat] || '', dress = DRESSES[o.dress || S.dress] || DRESSES.apron, acc = ACCS[o.acc || S.acc] || {};
    const sp = (window.HERO_SP && window.HERO_SP[o.sp || S.hero]) || null, FUR = sp ? sp.fur : 'url(#bunG)';
    const inner =
      (body ? '<ellipse class="bs" cx="60" cy="165" rx="36" ry="6" fill="rgba(90,67,80,.2)"/>' : '') +
      '<g class="bj">' + (body ? acc.back || '' : '') +
      (sp ? sp.ears : '<g class="ear l"><ellipse cx="41" cy="38" rx="13" ry="35" fill="url(#bunG)"/><ellipse class="ni" cx="41" cy="42" rx="6" ry="24" fill="#ff7fa8"/></g>' +
      '<g class="ear r"><ellipse cx="79" cy="38" rx="13" ry="35" fill="url(#bunG)"/><ellipse class="ni" cx="79" cy="42" rx="6" ry="24" fill="#ff7fa8"/></g>') +
      (body ? '<ellipse cx="46" cy="160" rx="13" ry="7" fill="' + (sp ? sp.limb : '#ffa6c2') + '"/><ellipse cx="74" cy="160" rx="13" ry="7" fill="' + (sp ? sp.limb : '#ffa6c2') + '"/>' +
        '<ellipse cx="60" cy="136" rx="29" ry="27" fill="' + FUR + '"/>' +
        dress(bow) + (acc.over ? '' : acc.mid || '') +
        '<ellipse cx="31" cy="134" rx="8" ry="11" fill="' + (sp ? sp.arm : '#ffb1ca') + '" transform="rotate(18 31 134)"/><ellipse cx="89" cy="134" rx="8" ry="11" fill="' + (sp ? sp.arm : '#ffb1ca') + '" transform="rotate(-18 89 134)"/>' + (acc.arm || '') : '') +
      '<ellipse cx="60" cy="88" rx="41" ry="36" fill="' + FUR + '"/>' +
      '<ellipse cx="44" cy="70" rx="16" ry="9" fill="#fff" opacity=".35" transform="rotate(-24 44 70)"/>' + (sp ? sp.top || '' : '') +
      '<ellipse cx="35" cy="98" rx="9" ry="6" fill="#ff6f9c" opacity=".5"/><ellipse cx="85" cy="98" rx="9" ry="6" fill="#ff6f9c" opacity=".5"/>' +
      '<g class="eyes"><circle cx="46" cy="87" r="6" fill="#5a4350"/><circle cx="74" cy="87" r="6" fill="#5a4350"/>' +
      '<circle cx="48" cy="84.5" r="2.2" fill="#fff"/><circle cx="76" cy="84.5" r="2.2" fill="#fff"/></g>' +
      (sp ? sp.muzzle || '' : '') + '<ellipse cx="60" cy="97" rx="4.2" ry="3" fill="' + (sp ? sp.nose : '#e85d8a') + '"/>' +
      '<path d="M53 102 q3.5 5 7 0 q3.5 5 7 0" stroke="#c44a76" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      (acc.front || '') + (body && acc.over ? acc.mid : '') + hat +
      '<g transform="translate(84,60) rotate(20)"><path d="M0 0 l-15 -10 v20z M0 0 l15 -10 v20z" fill="' + bow[0] + '" stroke="' + bow[1] + '" stroke-width="1.5" stroke-linejoin="round"/><circle r="5" fill="' + bow[1] + '"/></g>' +
      '</g>';
    return '<svg class="bun ' + (o.cls || '') + '" viewBox="0 0 120 ' + H + '" width="' + (o.w || 80) + '">' + (window.VInk ? window.VInk(inner) : inner) + '</svg>';
  }

  /* ───── 角色 ───── */
  const CAST = {
    bun: { n: '糖糖' }, cat: { n: '团子', e: '🐱' },
    bear: { n: '小熊', e: '🐻' }, panda: { n: '胖达', e: '🐼' }, koala: { n: '考拉', e: '🐨' }, ham: { n: '仓仓', e: '🐹' },
    pig: { n: '猪大叔', e: '🐷' }, cow: { n: '牛婶婶', e: '🐮' }, goat: { n: '羊爷爷', e: '🐐' },
    fox: { n: '小狐', e: '🦊' }, chick: { n: '小鸡', e: '🐥' }, frog: { n: '呱呱', e: '🐸' }, hedge: { n: '刺刺', e: '🦔' }
  };
  const STICKERS = ['🦄', '🍓', '🌈', '🎀', '🧁', '🌷', '🍭', '⭐', '🦋', '🍰', '👑', '💎'];

  let stage = null;
  /* 画面固定 1024×720，按屏幕大小整体缩放。手机竖着拿时把画面转 90 度，横过手机就能玩，不用开自动旋转 */
  function fit() {
    const w = window.innerWidth, hh = window.innerHeight;
    const turn = hh > w && w < 700;
    const s = turn ? Math.min(hh / 1024, w / 720) : Math.min(w / 1024, hh / 720);
    stage.style.transform = (turn ? 'rotate(90deg) ' : '') + 'scale(' + s + ')';
    document.body.classList.toggle('turned', turn);
    return turn;
  }

  /* 屏幕上的点 → 画面里的坐标（1024×720）。手机竖拿时画面转了 90 度，要换一下 */
  function toStage(cx, cy) {
    const r = stage.getBoundingClientRect(), turn = document.body.classList.contains('turned');
    const s = r.width / (turn ? 720 : 1024);
    return turn ? { x: (cy - r.top) / s, y: (r.right - cx) / s } : { x: (cx - r.left) / s, y: (cy - r.top) / s };
  }
  /* 元素左上角在画面里的位置（不算变换） */
  function stageOf(el) { let x = 0, y = 0; while (el && el !== stage) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; }

  /* 一句一句的对话，点一下往下 */
  function dialog(lines, done) {
    let i = 0, last = 0;
    const wrap = h('div', { class: 'dlgwrap' });
    function show() {
      const L = lines[i], c = CAST[L.who];
      wrap.innerHTML = '';
      const av = L.who === 'bun' ? h('div', { class: 'av', html: bunny({ w: 80, body: false }) }) : h('div', { class: 'av', html: c.art || c.e });
      wrap.append(h('div', { class: 'dlg' }, av,
        h('div', {}, h('div', { class: 'nm' }, c.n), h('div', { class: 'tx', html: L.t })),
        h('div', { class: 'next' }, i < lines.length - 1 ? '▸' : '✓'),
        h('button', { class: 'round spk2', onclick: e => { e.stopPropagation(); speak(L.t); } }, '🔊')));
      sfx.pop(); last = Date.now(); hush();
      if (window.Voice) Voice.warm(L.t);
    }
    wrap.addEventListener('click', () => {
      if (Date.now() - last < 350) return;
      i++;
      if (i >= lines.length) { hush(); wrap.remove(); if (done) done(); } else show();
    });
    stage.append(wrap); show();
  }
  function toast(text) {
    stage.querySelectorAll('.toast').forEach(t => t.remove());
    const t = h('div', { class: 'toast', html: text });
    stage.append(t); setTimeout(() => t.remove(), 1900);
  }
  function flyup(text, x, y) {
    const f = h('div', { class: 'flyup', style: 'left:' + x + 'px;top:' + y + 'px' }, text);
    stage.append(f); setTimeout(() => f.remove(), 1200);
  }
  function sheet(title, content) {
    const veil = h('div', { class: 'veil', onclick: e => { if (e.target === veil) veil.remove(); } },
      h('div', { class: 'sheet' }, h('h2', {}, title), content,
        h('div', { style: 'margin-top:18px' }, h('button', { class: 'btn primary', onclick: () => veil.remove() }, '好的'))));
    stage.append(veil);
  }
  function motes(host, n, w, hh) {
    for (let i = 0; i < n; i++) {
      const size = 8 + (i * 7) % 12;
      host.append(h('div', { class: 'mote', style: 'left:' + ((i * 137) % w) + 'px;top:' + (200 + (i * 211) % hh) + 'px;width:' + size + 'px;height:' + size + 'px;animation-duration:' + (7 + i % 5) + 's;animation-delay:' + (-(i * 1.3)) + 's' }));
    }
  }

  const cleanups = [];
  function go(name, arg) {
    while (cleanups.length) { try { cleanups.pop()(); } catch (e) { /* 忽略 */ } }
    stage.innerHTML = ''; hush();
    music.tune(name === 'play' || name === 'game' ? 'shop' : 'town');
    App.screens[name](arg);
  }
  /* 两张订单之间要先玩够 3 分：找宝物、聊天、浇花各 1 分；玩一局小游戏、逛一次装饰小店直接 3 分。返回 true 表示客人来了 */
  const FUN_NEED = 3;
  function fun(n) {
    let came = false;
    if (S.step >= 3 && !S.rested) {
      S.fun = (S.fun || 0) + n;
      if (S.fun >= FUN_NEED) { S.rested = true; S.fun = 0; came = true; }
    }
    save();
    return came;
  }
  const levelOf = xp => 1 + Math.floor(xp / 60);
  const orders = () => Object.keys(S.done).reduce((n, k) => n + S.done[k], 0);

  const DEFS = '<svg width="0" height="0" style="position:absolute"><defs>' +
    '<radialGradient id="bunG" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#ffe6ee"/><stop offset=".55" stop-color="#ffb9cf"/><stop offset="1" stop-color="#ff96b8"/></radialGradient>' +
    '<radialGradient id="cakeTop" gradientUnits="userSpaceOnUse" cx="120" cy="105" r="190"><stop offset="0" stop-color="#ffd3de"/><stop offset=".6" stop-color="#ffa9c0"/><stop offset="1" stop-color="#f58aa8"/></radialGradient>' +
    '<radialGradient id="cakeSide" gradientUnits="userSpaceOnUse" cx="120" cy="105" r="210"><stop offset="0" stop-color="#fff6e2"/><stop offset="1" stop-color="#f6d6a6"/></radialGradient>' +
    '<radialGradient id="plateG" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#fbf3ea"/><stop offset="1" stop-color="#ead9c9"/></radialGradient>' +
    '<radialGradient id="dialG" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff1e4"/></radialGradient>' +
    '<linearGradient id="loadG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd97d"/><stop offset="1" stop-color="#ff8fab"/></linearGradient>' +
    '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>' +
    '</defs></svg>';

  function boot() {
    document.body.insertAdjacentHTML('afterbegin', DEFS);
    stage = document.getElementById('stage');
    App.stage = stage;
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', () => setTimeout(fit, 250));
    if (fit()) {
      const tip = document.getElementById('rotate');
      if (tip) { tip.innerHTML = '<div>📱↻</div>把手机横过来玩'; setTimeout(() => tip.remove(), 2600); }
    }
    document.addEventListener('click', () => music.start(), true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) music.stop(); });
    stage.addEventListener('click', e => { if (e.target.closest('button')) sfx.tap(); }, true);
    load();
    /* 网页换新版本时会自动刷新：本机存不了进度的话，用刷新前交回来的那份接着玩 */
    const hot = window.claude && window.claude.hot;
    let started = false;
    const start = d => {
      if (started) return;
      started = true;
      if (d && d.v === 1 && S.step === 0 && d.step > 0) {
        Object.assign(S, d);
        ['lv', 'done', 'prog'].forEach(k => { S[k] = Object.assign(fresh()[k], S[k]); });
      }
      go(S.step === 0 ? 'intro' : 'map');
    };
    try { if (hot && hot.snapshot) hot.snapshot(() => S); } catch (e) { /* 忽略 */ }
    if (hot && hot.ready) { try { hot.ready(start); } catch (e) { start(); } setTimeout(start, 1500); }
    else start(hot && hot.data);
  }

  window.App = {
    tone,
    pic: (id, px, fb) => (window.Art && Art.pic && Art.pic(id, px)) || fb,      // 彩虹谷有手画图标就用图标，星糖小镇照旧用表情
    S, screens: {}, acts: {}, h, sfx, music, speak, bunny, BOWS, CAST, STICKERS, dialog, toast, flyup, sheet, motes,
    toStage, stageOf,
    go, save, load, reset, blank, boot, levelOf, orders, fun, FUN_NEED, onLeave: fn => cleanups.push(fn),
    frac: (n, d) => '<span class="frac"><b>' + n + '</b><b>' + d + '</b></span>'
  };
})();
