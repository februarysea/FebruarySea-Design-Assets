import test from 'node:test';
import assert from 'node:assert/strict';
import {library,scene,asset,styles} from '../library.mjs';
import {nighttidePalette} from '../foundations/nighttide.mjs';
import {devTool} from '../tools/source.mjs';
const style='nighttide';

test('旧名称 website 可用于单件、场景和图层，画风列表只保留夜潮',async()=>{
  assert.equal(Object.keys(styles).length,6);
  assert.ok(!Object.hasOwn(styles,'website'));
  for(const background of [undefined,true,false]) {
    const previous={style:'website',background};
    const current={style,background};
    const render=opts=>library.render('site-network',opts);
    assert.equal(render(previous),render(current));
    assert.equal(await library.renderAsync('site-network',previous),render(current));
    const compose=opts=>scene(opts).add(asset('site-network',{style:opts.style})).toSVG();
    assert.equal(compose(previous),compose(current));
  }
});

test('夜潮为两只猫保留宠物配色和各自的名字',()=>{
  for(const [id,name] of [['pet-tangyuan','Tangyuan'],['pet-doubao','Doubao']]) {
    const card=library.render(id,{style});
    assert.match(card,/stroke="#886374"/);
    assert.match(card,/>Pets<\/text>/);
    assert.ok(card.includes('>'+name+'</text>'));
  }
});

test('夜潮延续各板块的色彩，动作进度来自实际选帧',()=>{
  assert.equal(styles.nighttide,'夜潮');
  for(const [id,color] of Object.entries({
    'site-cat':'#d7a7bb','site-network':'#06b6d4','site-cards':'#b99064',
    'site-life':'#00b8aa','box-jump':'#f4f2ed','ui-compass':'#d9cde5'
  })) {
    const item=library.index.get(id);
    assert.equal(nighttidePalette(item).ink,color);
    const art=library.render(id,{style,background:false});
    assert.ok(art.includes(color),id);
  }
  const frame=library.render('box-jump',{style,phase:.225});
  assert.match(frame,/Training<\/text>/);
  assert.match(frame,/#020<\/text>/);
  assert.match(frame,/22\.5%<\/text>/);
  assert.match(frame,/stroke="#f43f5e"/);
  assert.match(library.render('box-jump',{style,phase:.5}),/>50%<\/text>/);
  assert.match(scene({style}).add(asset('site-cat')).toSVG(),/stroke="#886374"/);
});

test('无背景时移除整个卡片并保留构图和许可',async()=>{
  const sharp=devTool('sharp');
  for(const id of ['obj-laptop','site-cat','site-life','box-jump','h2-side','env-pavilion']){
    const svg=library.render(id,{style,width:256,background:false});
    const card=library.render(id,{style,width:256});
    assert.doesNotMatch(svg,/<text|website-card|data-layer="progress"/);
    assert.equal(svg,library.render(id,{style,width:256,technicalFrame:false}));
    if(id.startsWith('site-'))assert.match(svg,/Permission is hereby granted/);
    if(library.index.get(id).h2)assert.match(svg,/Required Notice/);
    assert.equal(svg.match(/viewBox=".*?"/)[0],library.render(id,{width:256}).match(/viewBox=".*?"/)[0]);
    const corner=s=>sharp(Buffer.from(s)).extract({left:12,top:12,width:1,height:1}).ensureAlpha().raw().toBuffer();
    assert.equal((await corner(svg))[3],0);
    assert.deepEqual([...(await corner(card))],[5,5,5,255]);
  }
});
