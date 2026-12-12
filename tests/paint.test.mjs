import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {paint} from '../foundations/paint.mjs';
import {themes,recolor} from '../foundations/themes.mjs';
import {createLibrary} from '../foundations/library.mjs';
import {runtime,source} from '../tools/source.mjs';

const motions=JSON.parse(await readFile(new URL('../motions/catalog.json',import.meta.url),'utf8'));
const hasSource=existsSync(join(source,'dist','h2.js'));
const engine=hasSource?await runtime():{};
const {all,index}=createLibrary(motions,engine);
function renderRaw(item,phase){
  return recolor(item.kind==='动作'?engine.renderSvg(item.id,{phase,size:360}):item.render(themes.paper),themes.paper);
}
const swatches=svg=>new Set(svg.match(/#[0-9a-f]{6}/gi));
const parts=svg=>[...svg.matchAll(/data-part="([^"]+)"/g)].map(m=>m[1]);

test('成组素材均可切换到彩色或单色，蒙版使用本地唯一引用',()=>{
  const seen=new Set();
  // The expansion draws its own palettes and cutouts, checked in expansion.test.mjs.
  for(const a of all.filter(a=>!a.h2&&!a.site&&!a.expanded)){
    const raw=renderRaw(a);
    const flat=paint(raw,a,'flat'),mask=paint(raw,a,'silhouette');
    assert.notEqual(raw,flat);
    assert.notEqual(mask,flat);
    assert.ok(swatches(flat).size>=2,a.id);
    assert.ok(swatches(mask).has('#17232e'),a.id);
    for(const c of swatches(mask))assert.ok(['#17232e','#000000','#ffffff'].includes(c),a.id+' '+c);
    if(mask.includes('<mask')){
      const id=mask.match(/<mask id="([^"]+)"/)[1];
      assert.ok(!seen.has(id)&&mask.includes('mask="url(#'+id+')"'),a.id);
      seen.add(id);
    }
    assert.equal(paint(raw,a,'line'),raw);
    assert.equal(paint(raw,{...a,site:true},'flat'),raw);
    assert.doesNotMatch(flat+mask,/undefined|NaN|Infinity|<image\b|<script\b|var\(--/);
  }
});

test('H2 原始部件顺序保留，头发、肤色、短裤与运动鞋分色，剪影支持姿势切换',{skip:!hasSource},()=>{
  for(const id of ['h2-front','box-jump','step-up','bench-press','squat','pull-up','rowing-ergometer','side-plank']){
    const a=index.get(id),raw=renderRaw(a,a.poster);
    const flat=paint(raw,a,'flat'),mono=paint(raw,a,'silhouette');
    assert.deepEqual(parts(flat).filter(p=>p!=='hair-cap'),parts(raw),id);
    assert.deepEqual(parts(mono),parts(raw),id);
    assert.match(flat,/data-part="hair-cap"/,id);
    for(const c of ['#edab78','#1b6975','#ed6348','#17232e'])assert.ok(swatches(flat).has(c),id+' '+c);
    assert.equal(paint(raw,a,'silhouette'),mono,id);
  }
  const jump=index.get('box-jump');
  const ids=[0,.225,.455].map(phase=>paint(renderRaw(jump,phase),jump,'silhouette').match(/<mask id="([^"]+)"/)[1]);
  assert.equal(new Set(ids).size,3);
});
