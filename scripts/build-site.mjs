import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, resolve, sep } from 'node:path';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, '.site');
const engine = 'modules/workout-motion/';
const read = name => readFile(join(root, name), 'utf8');
const json = async name => JSON.parse(await read(name));
async function publish(name, destination = name) {
  const target = resolve(output, destination);
  assert(target.startsWith(output + sep), 'Invalid public path ' + destination);
  await cp(join(root, name), target, { recursive: true, force: false, errorOnExist: true });
}

// Only stage named public files. Old renders in local output folders must not ship.
await rm(output, { recursive: true, force: true });
await mkdir(output);
for (const file of [
  'index.html', 'favicon.svg', 'gallery/style.css', 'library.mjs',
  'examples/demo.html', 'examples/framework.svg', 'examples/objects.svg', 'examples/jump.svg',
  'assets/index.json', 'sprites/index.json', 'motions/catalog.json', 'site/SOURCES.md',
  'LICENSE', 'NOTICE', 'COMMERCIAL-LICENSE.md', 'licenses/LICENSE', 'licenses/NOTICE',
  'licenses/COMMERCIAL-LICENSE.md', 'licenses/februarysea-site.txt', 'licenses/lucide.txt'
]) await publish(file);
await publish('gallery/web.js', 'gallery/library.js');
const catalog = await json('assets/index.json');
const sprites = await json('sprites/index.json');
const paths = catalog.flatMap(item =>
  [item.file, ...Object.values(item.styles), item.schematic, item.originalPng].filter(Boolean));
for (const {file} of [...sprites.sheets, ...sprites.tiles]) paths.push('sprites/' + file);
assert.equal(paths.length, new Set(paths).size, 'Duplicate asset output path');
for (let i = 0; i < paths.length; i += 32) {
  await Promise.all(paths.slice(i, i + 32).map(name => publish(name)));
}

// Keep the old ESM, manifest and still URLs usable alongside the new gallery.
await publish(engine + 'dist', 'dist');
await publish(engine + 'assets/manifest.json', 'assets/manifest.json');
const motions = await json(engine + 'assets/manifest.json');
assert.deepEqual(new Set(motions.map(m => m.id)), new Set(catalog.filter(a => a.kind === '动作').map(a => a.id)));
for (const {still} of motions) await publish(engine + 'assets/' + still, 'assets/' + still);
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
await writeFile(join(output, 'license.html'), `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>使用许可 · FebruarySea Design Assets</title><link rel="stylesheet" href="gallery/style.css">
<style>body{max-width:860px}pre{font-size:14px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}h2{margin-top:32px}main{margin:36px 0}</style></head>
<body><header><strong>FebruarySea Design Assets</strong><a href="index.html">返回素材库</a></header>
<main><h1>使用许可</h1>
<p>本库原创素材及 workout-motion 沿用 PolyForm Noncommercial 1.0.0。请保留适用的许可与来源声明。</p>
<p><a href="licenses/februarysea-site.txt">个人网站素材许可</a>　<a href="licenses/lucide.txt">Lucide 图标许可</a>　<a href="https://github.com/februarysea/FebruarySea-Design-Assets/blob/main/COMMERCIAL-LICENSE.md">商业授权说明 ↗</a></p>
<h2 id="project-notices">来源声明</h2><pre id="license-notice" lang="en">${escape(await read('NOTICE'))}</pre>
<h2 id="standard-terms">PolyForm Noncommercial 1.0.0</h2><pre id="license-standard" lang="en">${escape(await read('LICENSE'))}</pre>
</main></body></html>`);
await writeFile(join(output, '.nojekyll'), '');
const run = script => execFileSync('python3', [script], { cwd: root, stdio: 'inherit' });
run('tools/pack_expansion.py');
const name = 'exports/FebruarySea-' + catalog.filter(a => a.expanded).length + '.zip';
assert((await read('index.html')).includes(name), 'Update the expansion download link');
await publish(name);
run('tools/pack_gallery.py');
console.log('Published', catalog.length, 'assets,', motions.length, 'motion IDs and', paths.length, 'graphic files to .site');
