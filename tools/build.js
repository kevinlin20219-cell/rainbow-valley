/* 把 v2/index.html 和它用到的样式、脚本合成一个文件：index.html（网站首页）。用法：node tools/build2.js */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..'), dir = path.join(root, 'v2');
const read = p => fs.readFileSync(path.join(dir, p), 'utf8');

let html = read('index.html');
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, p) => '<style>\n' + read(p) + '\n</style>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, p) => '<script>\n' + read(p).replace(/<\/script/g, '<\\/script') + '\n</script>');
const out = path.join(root, 'index.html');
fs.writeFileSync(out, html);
console.log('已生成 ' + out + '（' + Math.round(html.length / 1024) + ' KB）');
