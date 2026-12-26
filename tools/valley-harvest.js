/* 彩虹谷配音 · 第一步：收集会念出来的所有句子（在浏览器里跑）
 * 1. 终端里：node tools/valley-harvest.js          开一个只收一次的本机接收口（8799），收到就存成 tools/valley-says.json 并退出
 *    （检查用：node tools/valley-harvest.js 文件名   存成 tools/文件名）
 * 2. 浏览器打开 http://localhost:8765/v2/index.html，在控制台运行：
 *      await fetch('/tools/valley-harvest.js').then(r => r.text()).then(t => new Function(t)()); await harvest(500, 90000)
 *    第一个数是每一级抽多少张订单，第二个数是从哪个随机数开始抽。 */
if (typeof window === 'undefined') {
  const http = require('http'), fs = require('fs'), path = require('path');
  const out = path.join(__dirname, process.argv[2] || 'valley-says.json');
  http.createServer((q, r) => {
    if (q.method !== 'POST') { r.writeHead(204); return r.end(); }
    const b = []; q.on('data', d => b.push(d)); q.on('end', () => {
      fs.writeFileSync(out, Buffer.concat(b)); r.writeHead(200, { 'Access-Control-Allow-Origin': '*' }); r.end('ok');
      console.log('已存', out); setTimeout(() => process.exit(0), 300);
    });
  }).listen(8799, '127.0.0.1');
  setTimeout(() => process.exit(1), 600000);
} else {
  window.harvest = async (N, from) => {
    const S = App.S, got = { orders: {}, dialogs: [] }, warm = Voice.warm; let last = '';
    Voice.warm = t => { last = t; };
    for (const id of Object.keys(App.acts)) {
      (App.acts[id].intro || []).forEach(l => got.dialogs.push(Voice.norm(l.t)));
      const mx = (App.actMax && App.actMax[id]) || App.acts[id].max;
      for (let lv = 1; lv <= mx; lv++) {
        const u = new Set();
        for (let k = 0; k < N; k++) {
          S.lv[id] = lv; S.seen[id] = 1; S.seed = from + k * 977 + lv * 7; S.done[id] = k % 50;
          App.go('play', id); u.add(Voice.norm(last)); if (k === 80 && u.size <= 4) break;
        }
        got.orders[id + ':' + lv] = [...u];
        window.harvestAt = id + lv; await new Promise(r => setTimeout(r, 0));
      }
    }
    /* 剧情对话：居民故事、心愿实现后的话，还有写在代码里的几句 */
    const add = l => { if (l && l.t) got.dialogs.push(Voice.norm(l.t)); };
    Object.values(V.RES).forEach(r => { Object.values(r.story).forEach(ls => (ls || []).forEach(add)); if (r.wish) (r.wish.after || []).forEach(add); if (r.boat) [...Object.values(r.boat.story || {}), r.boat.after, r.boat.afterAll].forEach(ls => (ls || []).forEach(add)); });
    const src = await fetch('/v2/valley.js').then(r => r.text());
    for (const m of src.matchAll(/who:\s*'\w+',\s*t:\s*(?:tx\()?'([^']*)'/g)) add({ t: m[1].replace(/\{(\w+)\}/g, (_, k) => V.ITEMS[k].n) });
    got.dialogs = [...new Set(got.dialogs.map(t => t.replace(/\{(\w+)\}/g, (_, k) => V.ITEMS[k].n)))];
    Voice.warm = warm; localStorage.removeItem('rainbow-valley-v1');
    window.harvestAt = await fetch('http://127.0.0.1:8799/', { method: 'POST', body: JSON.stringify(got) }).then(r => r.text());
    return [Object.keys(got.orders).length, got.dialogs.length];
  };
}
