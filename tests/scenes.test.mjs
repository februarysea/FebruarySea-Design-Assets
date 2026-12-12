import {test} from 'node:test';
import assert from 'node:assert/strict';
import {library} from '../library.mjs';
import {createScene, human, platform, arrow, asset, separableActions} from '../scenes/index.mjs';
import {nighttidePalette} from '../foundations/nighttide.mjs';

const scene=opts=>createScene(library,opts);
const compose=(action,phase,style='line',height=120)=>scene({style}).add(
  human({action,phase}), platform({type:'bar-chart',height}), arrow({type:'trajectory'})
).toSVG();

test('真实动作帧替换了跳箱，柱体高度以画布单位计，原底边不在新柱体上留下接缝',()=>{
  const svg=scene().add(human({action:'box-jump',phase:.225,style:'outline'}))
    .add(platform({type:'bar-chart',height:120}),arrow({type:'trajectory'})).toSVG();
  assert.equal(svg,compose('box-jump',.225));
  assert.match(svg,/viewBox="0 0 960 540"/);
  assert.match(svg,/data-action="box-jump" data-phase="0.225"/);
  assert.match(svg,/data-arrow="trajectory"/);
  assert.match(svg,/Required Notice: Copyright/);
  const shoe=library.render('box-jump',{phase:.225}).match(/data-part="left-shoe" d="[^"]+"/)[0];
  assert.ok(svg.includes(shoe));
  const chart=svg.match(/<g data-platform="bar-chart">(.+?)<\/g>/)[1];
  const paths=[...chart.matchAll(/ d="([^"]+)"/g)];
  assert.equal(paths.length,15);
  const ys=paths.at(-2)[1].slice(1,-1).split('L').map(p=>Number(p.split(' ')[1]));
  assert.ok(Math.abs(ys[2]-ys[1]-120)<.001);
  const edges=[...svg.matchAll(/data-contact-edge="" d="([^"]+)"/g)];
  assert.equal(edges.length,3);
  for(const [,d] of edges.slice(1)){
    const segments=d.split('M').slice(1).map(l=>l.split('L').map(p=>Number(p.split(' ')[1])));
    assert.equal(segments.length,3);
    assert.ok(segments.every(([a,b])=>Math.min(a,b)<316));
  }
});

test('三种投影与五种矢量画法，画布和镜头在整个动作过程中固定',()=>{
  assert.deepEqual([...separableActions].sort(),['box-jump','lateral-box-jump','step-up']);
  for(const action of separableActions)for(const style of ['line','flat','silhouette','blueprint','nighttide']){
    const frames=library.index.get(action).frames;
    const samples=frames.map(({phase})=>compose(action,phase,style));
    const transform=svg=>svg.match(/data-action="[^"]+"[^>]*?transform="([^"]+)"/)[1];
    assert.equal(new Set(samples.map(transform)).size,1,action);
    const head=svg=>svg.match(/data-part="head" d="([^"]+)"/)[1];
    assert.ok(new Set(samples.map(head)).size>1,action);
    for(const svg of samples) {
      assert.doesNotMatch(svg,/NaN|undefined|Infinity|data-part="(?:floor|box-|support-floor)|var\(--/);
      assert.match(svg,/data-contact="top"/);
      assert.equal((svg.match(/data-layer="construction"/g)??[]).length,style==='blueprint'?1:0);
    }
  }
});

test('夜潮组合图只用一个卡框，透明导出保留原始画面和投影',()=>{
  const palette=nighttidePalette({kind:'动作'});
  const draw=background=>scene({style:'nighttide',background}).add(
    human({action:'box-jump',phase:.225}), platform({height:120}), arrow()
  ).toSVG();
  const full=draw(), transparent=draw(false);
  assert.equal((full.match(/data-layer="website-scene"/g)??[]).length,1);
  assert.match(full,/<rect [^>]*rx="[^"]+" fill="#050505"/);
  assert.ok(full.includes('stroke="'+palette.border+'"'));
  assert.ok(full.includes('stroke="'+palette.accent+'"'));
  assert.match(full,/>Standing Box Jump<\/text>/);
  assert.match(full,/>22\.5%<\/text>/);
  assert.doesNotMatch(transparent,/website-scene|<text|<rect/);
  assert.equal(full.slice(full.indexOf('<g data-platform=')),transparent.slice(transparent.indexOf('<g data-platform=')));
  assert.equal((full.match(/<svg\b/g)??[]).length,1);
});

test('夜潮画法的图层免边框，手动摆放时不插入说明',()=>{
  const calls=[];
  const spy={...library,render(id,opts){calls.push([id,opts]);return library.render(id,opts);}};
  const svg=createScene(spy,{style:'nighttide'}).add(
    asset('obj-chair',{x:5,y:8,width:145}),asset('site-cards',{x:150,y:50,width:200,phase:.32}),
    human({action:'step-up',x:385,y:10,width:470})
  ).toSVG();
  assert.doesNotMatch(svg,/<text/);
  assert.deepEqual(calls.map(([id])=>id),['obj-chair','site-cards','step-up']);
  assert.equal(calls[1][1].phase,.32);
  for(const [,opts] of calls) {
    assert.equal(opts.style,'nighttide');
    assert.equal(opts.background,false);
    assert.equal(opts.technicalFrame,false);
  }
});

test('素材左上位置、先后顺序、网页素材相位、独立蒙版 ID 与自定义箭头',()=>{
  const render=phase=>scene({width:600,height:360}).add(
    asset('site-network',{x:0,y:0,width:224,phase}),
    asset('obj-chair',{x:140,y:20,width:260,style:'silhouette'}),
    asset('obj-chair',{x:275,y:20,width:260,style:'silhouette'}),
    arrow({from:[34,140],control:[90,20],to:[270,55]})
  ).toSVG();
  const svg=render(0);
  assert.notEqual(svg,render(.25));
  assert.ok(svg.indexOf('site-network')<svg.indexOf('obj-chair'));
  assert.match(svg,/translate\(140 20\)/);
  assert.match(svg,/M34 140 Q90 20 270 55/);
  const ids=Array.from(svg.matchAll(/<mask id="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,2);
  for(const key of ids)assert.ok(svg.includes('url(#'+key+')'));
  assert.match(svg,/Permission is hereby granted/);
});

test('未标定动作保留器械，未知对齐、冲突角色、无效图层与数值不静默处理',()=>{
  assert.match(scene().add(human({action:'box-jump',equipment:'keep'}),platform()).toSVG(),/data-part="box-target-top"/);
  assert.doesNotMatch(scene().add(human({action:'step-up',equipment:'remove'})).toSVG(),/data-part="box-step/);
  assert.throws(()=>scene().add(human({action:'squat',equipment:'remove'})).toSVG(),/不支持分离/);
  assert.throws(()=>scene().add(human({action:'squat'}),platform()).toSVG(),/不支持自动对齐/);
  assert.throws(()=>scene().add(human({action:'box-jump'}),human({action:'step-up'}),platform()).toSVG(),/只能自动对齐/);
  assert.throws(()=>scene().add(asset('obj-chair',{x:NaN})).toSVG(),/横坐标/);
  assert.throws(()=>scene({style:'pixel'}),/不支持/);
  assert.throws(()=>scene().add(arrow({type:'unknown'})),/trajectory/);
  assert.throws(()=>compose('box-jump',1.5),/相位/);
});
