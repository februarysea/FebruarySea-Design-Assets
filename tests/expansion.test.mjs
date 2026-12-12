import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {library,scene,asset} from '../library.mjs';
import {devTool} from '../tools/source.mjs';
import {route,framework} from '../science/framework.mjs';
const sharp=devTool('sharp');
const read=name=>readFile(new URL('../'+name,import.meta.url));
const rows=JSON.parse(await read('assets/index.json'));
const newRows=rows.filter(a=>a.expanded);
const sprites=JSON.parse(await read('sprites/index.json'));
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
test('八类新增素材均能按 ID 与文件索引定位',()=>{
  assert.equal(library.recent.length,244);
  assert.equal(newRows.length,244);
  assert.deepEqual(new Set(library.recent.map(a=>a.id)),new Set(newRows.map(a=>a.id)));
  const counts={宠物:24,人物:30,物件:40,建筑:30,自然:30,科研:30,游戏:30,装饰:30};
  for(const [k,n] of Object.entries(counts))assert.equal(newRows.filter(a=>a.kind===k).length,n);
  assert.equal(newRows.filter(a=>a.tileable).length,6);
  for(const item of newRows)assert.ok(item.en&&item.name&&item.description&&item.tags.length,item.id);
});
test('新增六种画法各自有 244 个独立图形，无空图或重复图',async()=>{
  const seen=new Map();
  for(const item of newRows){
    const appearances=new Set();
    for(const [style,file] of Object.entries(item.styles)){
      const raw=await sharp(await read(file)).resize(96,96).ensureAlpha().raw().toBuffer();
      const rgba=hash(raw);
      assert.ok(raw.some((v,i)=>i%4===3&&v),item.id+' '+style);
      const key=style+'-'+rgba;
      assert.ok(!seen.has(key),item.id+' '+style+' '+seen.get(key));
      seen.set(key,item.id);
      appearances.add(rgba);
    }
    assert.equal(appearances.size,6,item.id);
  }
});
test('科研图解专用版本和可复算的示意路网',async()=>{
  const science=rows.filter(a=>a.schematic);
  assert.equal(science.length,36);
  for(const a of science){
    assert.equal(a.kind,'科研');
    assert.equal((await read(a.schematic)).toString().trim(),library.render(a.id,{style:'schematic'}));
  }
  const drawing=scene({style:'schematic'}).add(asset('sci-trace'),asset('sci-agent')).toSVG();
  assert.ok(drawing.includes('#26768a')&&drawing.includes('#ffffff'));
  assert.deepEqual([route(false).length-1,route(true).length-1],[4,6]);
  assert.equal(framework(),(await read('examples/framework.svg')).toString().trim());
});
test('动态素材的关键帧、闭环、像素精灵图与拼接地块',async()=>{
  const animated=newRows.filter(a=>a.durationMs);
  assert.equal(animated.length,72);
  assert.equal(sprites.sheets.length,animated.length);
  for(const a of animated){
    const render=phase=>library.render(a.id,{phase,style:'flat'});
    const pixels=async phase=>sharp(Buffer.from(render(phase))).resize(192).ensureAlpha().raw().toBuffer();
    assert.ok((await pixels(0)).equals(await pixels(1)),a.id);
    assert.ok(a.frames.length>=2&&a.frames.every(f=>f.phase>=0&&f.phase<1&&f.label),a.id);
    const s=sprites.sheets.find(s=>s.id===a.id);
    assert.ok(s&&s.uniqueFrameCount>1,a.id);
    assert.equal(s.durationMs,a.durationMs);
    assert.equal(s.frameCount,16);
    const meta=await sharp(await read('sprites/'+s.file)).metadata();
    assert.deepEqual([meta.width,meta.height,meta.hasAlpha],[384,384,true]);
  }
  assert.equal(sprites.tiles.length,8);
  for(const tile of sprites.tiles){
    const meta=await sharp(await read('sprites/'+tile.file)).metadata();
    assert.deepEqual([meta.width,meta.height],[64,64]);
    assert.equal(library.index.get(tile.id).tile.exits,tile.exits);
  }
});
