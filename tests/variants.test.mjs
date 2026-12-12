import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {library,scene,asset,human,arrow,platform,styles,pixelScene} from '../library.mjs';
import {rasterize} from '../tools/variants.mjs';
import {devTool} from '../tools/source.mjs';
import {pixelate,sampleSize} from '../foundations/pixel.mjs';

test('6 种通用画法覆盖 791 件原稿，所有文件可定位且独立',async()=>{
  const items=JSON.parse(await readFile(new URL('../assets/index.json',import.meta.url)));
  const used=new Set();
  for(const item of items){
    assert.deepEqual(Object.keys(item.styles),Object.keys(styles));
    for(const [mode,file] of Object.entries(item.styles)){
      const bytes=await readFile(new URL('../'+file,import.meta.url));
      assert.ok(!used.has(file));used.add(file);
      if(mode==='pixel'){
        assert.equal(bytes.subarray(1,4).toString(),'PNG');
        assert.equal(bytes.readUInt32BE(16),96);
        assert.equal(bytes.readUInt32BE(20),96);
      }else{
        const text=bytes.toString();
        assert.match(text,/^<svg /);
        assert.doesNotMatch(text,/NaN|undefined|<image|<script|Infinity|var\(--/);
        if(mode==='blueprint')assert.match(text,/data-layer="construction"/);
        if(mode==='nighttide')assert.match(text,/data-layer="website-card"/);
        if(item.source==='februarysea.github.io')assert.match(text,/Permission is hereby granted/);
        if(item.source==='workout-motion')assert.match(text,/Required Notice/);
      }
    }
  }
  assert.equal(used.size,4746);
});
test('像素转换只输出实色或透明像素，并保留可编辑路径',async()=>{
  const raw=await rasterize(library.render('site-cat',{style:'flat'}));
  assert.equal(raw.length,sampleSize**2*4);
  const data=pixelate(raw);
  assert.deepEqual(new Set(data.filter((v,i)=>i%4===3)),new Set([0,255]));
  const svg=await library.renderAsync('site-cat',{style:'pixel'},rasterize);
  assert.match(svg,/viewBox="0 0 96 96"/);
  assert.match(svg,/Permission is hereby granted/);
  assert.doesNotMatch(svg,/<image/);
  const set=scene({style:'flat'}).add(human({action:'box-jump',phase:.225}),platform({height:120}),arrow(),asset('site-cat',{x:16,y:20,width:110}));
  const out=await pixelScene(set,rasterize);
  assert.match(out,/viewBox="0 0 160 90"/);
  assert.match(out,/Permission is hereby granted/);
  assert.match(out,/Required Notice/);
});
test('独立接口可以在没有浏览器的情况下生成各画法',async()=>{
  const sharp=devTool('sharp');
  for(const id of ['site-network','sci-surface','obj-book','env-pavilion','lateral-box-jump','h2-side','ui-health','dia-arc','fx-ripple']){
    const seen=new Set();
    for(const style of Object.keys(styles)){
      const svg=await library.renderAsync(id,{style},rasterize);
      const b=await sharp(Buffer.from(svg)).resize(96,96).ensureAlpha().raw().toBuffer();
      assert.ok(b.filter((v,i)=>i%4===3&&v>25).length>32,id+' '+style);
      seen.add(b.toString('base64'));
    }
    assert.equal(seen.size,6,id);
  }
});
