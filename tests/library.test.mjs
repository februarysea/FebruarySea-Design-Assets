import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLibrary,kinds,matches} from '../foundations/library.mjs';
import {themes} from '../foundations/themes.mjs';
const load=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const manifest=JSON.parse(await load('assets/index.json'));
const lib=createLibrary(JSON.parse(await load('motions/catalog.json')),{});
test('资产 ID、路径和各类清单一一匹配',()=>{
  const ids=manifest.map(a=>a.id);
  assert.deepEqual([...lib.index.keys()],ids);
  assert.deepEqual(new Set(lib.overview.map(a=>a.id)),new Set(ids));
  assert.equal(new Set(manifest.map(a=>a.file)).size,ids.length);
  assert.deepEqual(kinds.map(k=>manifest.filter(a=>a.kind===k).length),[33,500,50,34,34,36,7,6,5,26,30,30]);
});
test('按实物和原编号查找',()=>{
  const get=q=>lib.all.filter(a=>matches(a,q)).map(a=>a.id);
  assert.deepEqual(get('#020'),['box-jump']);
  assert.deepEqual(get('#51'),['step-up']);
  assert.deepEqual(get('SCI-SURFACE'),['sci-surface']);
  assert.ok(get('单腿').length>0);
  assert.ok(get('电脑').includes('obj-laptop'));
  for(const term of ['突破','成长','合作'])assert.equal(get(term).length,0);
});
test('生成的 SVG 可独立使用，保留人物与动作出处',async()=>{
  for(const a of manifest){
    const svg=await load(a.file);
    assert.match(svg,/^<svg [^>]+viewBox="[^"]+"[^>]*>/);
    assert.ok(svg.endsWith('</svg>\n'),a.file);
    assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|var\(--|<image/);
    if(a.source==='workout-motion')assert.match(svg,/Required Notice: Copyright/);
  }
});
test('各配色共用几何，静态素材直接出图',()=>{
  for(const a of lib.all.filter(a=>!a.h2)){
    const samples=Object.values(themes).map(palette=>lib.render(a.id,{palette,width:360}));
    const paths=s=>[...s.matchAll(/\sd="([^"]+)"/g)].map(m=>m[1]);
    assert.notEqual(samples[0],samples[1]);
    assert.deepEqual(paths(samples[0]),paths(samples[1]));
    assert.deepEqual(paths(samples[0]),paths(samples[2]));
  }
});
