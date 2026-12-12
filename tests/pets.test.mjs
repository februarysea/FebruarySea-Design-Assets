import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {library,asset,scene,styles} from '../library.mjs';
import {matches} from '../foundations/library.mjs';
import {devTool} from '../tools/source.mjs';
import {rasterize} from '../tools/variants.mjs';
const sharp=devTool('sharp');
const hashes={
  'pet-doubao':'f5115ccd0c876ed407fb11b7163ef8f9bf2d1a6ce2bdc23db4b58d21b5459a01',
  'pet-tangyuan':'b0c022450544606359a6e26d743845886315db42fa5421e32fde79a03227702d'
};
const read=path=>readFile(new URL('../'+path,import.meta.url));
const manifest=JSON.parse(await read('assets/index.json'));
const cats=manifest.filter(a=>a.kind==='宠物'&&a.originalPng);

test('两只猫可按名字查找，原图与个人网站使用的透明 PNG 一致',async()=>{
  assert.deepEqual(cats.map(a=>a.name),['豆包','汤圆']);
  assert.equal(library.all.filter(a=>a.site).length,8);
  for (const a of cats) {
    const image=await read(a.originalPng);
    assert.equal(createHash('sha256').update(image).digest('hex'),hashes[a.id]);
    const {width,height,hasAlpha}=await sharp(image).metadata();
    assert.deepEqual([width,height,hasAlpha],[1254,1254,true]);
    const item=library.index.get(a.id);
    assert.equal(item.originalPng,a.originalPng);
    for(const q of [a.name,a.en.toLowerCase(),'猫 '+a.en,'宠物'])assert.ok(matches(item,q));
  }
});

test('六种画风中两只猫有不同轮廓，像素版保留虹膜颜色',async()=>{
  for(const style of Object.keys(styles)) {
    const renders=[];
    for(const a of cats){
      const svg=await library.renderAsync(a.id,{width:96,style,background:false},rasterize);
      assert.doesNotMatch(svg,/<image|<script|data-layer="website-card"|<text/);
      const rendered=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();
      assert.equal(rendered[3],0);
      renders.push(rendered);
      if(style==='pixel'){
        const rgb=a.id==='pet-doubao'?'bdc872':'86b8de';
        assert.ok(svg.includes('#'+rgb));
        const bytes=await sharp(await read(a.styles.pixel)).ensureAlpha().raw().toBuffer();
        // PNG palette encoders may assign an arbitrary RGB triplet to α=0.
        for(let i=3;i<bytes.length;i+=4)if(!bytes[i])bytes.fill(0,i-3,i);
        assert.ok(bytes.equals(rendered));
      }
    }
    assert.equal(renders[0].equals(renders[1]),false,style);
  }
});
test('两只猫可组合在同一张夜潮卡片中',()=>{
  const svg=scene({style:'nighttide',width:720,height:360}).add(
    asset('pet-doubao',{x:0,y:0,width:360}),asset('pet-tangyuan',{x:360,y:0,width:360})
  ).toSVG();
  assert.equal((svg.match(/data-layer="website-scene"/g)??[]).length,1);
  assert.equal((svg.match(/data-part="eyes"/g)??[]).length,2);
  assert.match(svg,/豆包/);assert.match(svg,/汤圆/);
});
