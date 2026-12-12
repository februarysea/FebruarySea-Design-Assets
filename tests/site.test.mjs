import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assets, siteNotice } from '../site/index.mjs';
import { renderer, styles } from '../foundations/renderer.mjs';
import { themes } from '../foundations/themes.mjs';
import { devTool } from '../tools/source.mjs';

const sharp = devTool('sharp');
const lib = renderer(new Map(assets.map(item => [item.id,item])));
const rasterize = svg => sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();
const modes = ['line','flat','silhouette','blueprint','simple'];

test('网站图形提供独立、无脚本的 SVG，含原仓库许可', async () => {
  const original = await readFile(new URL('../licenses/februarysea-site.txt', import.meta.url), 'utf8');
  assert.equal(siteNotice, original);
  assert.deepEqual(assets.map(item => item.id), ['site-cat','site-cards','site-offices','site-network','site-life','site-pulse']);
  for (const item of assets) {
    assert.equal(item.site,true);
    for (const style of Object.keys(styles)) {
      const svg = await lib.renderAsync(item.id, {style,width:384}, rasterize);
      assert.ok(svg.includes(original), item.id + ' ' + style);
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|<script|<animate|<image|<foreignObject|\bhref=|url\(/i);
      const bytes = await rasterize(svg);
      assert.equal(bytes.length, 384*384*4);
    }
  }
});

test('动态项有可定位的关键帧，跨周期渲染不依赖采样顺序', () => {
  const animated = assets.filter(item => item.durationMs);
  assert.equal(animated.length,5);
  for(const item of animated) {
    const {durationMs,poster,frames} = item;
    assert.ok(durationMs > 0 && poster >= 0 && poster < 1);
    assert.ok(frames.every(({phase,label})=>phase>=0 && phase<1 && label.length));
    for(const style of modes) {
      const at = t => item.render(themes.paper,style,t);
      const sequence = frames.map(f => at(f.phase));
      assert.equal(at(0),at(1));
      assert.notEqual(at(0),at(.16));
      assert.equal(at(),at(poster));
      assert.equal(new Set(sequence).size,sequence.length,item.id + ' ' + style);
      frames.forEach(({phase},i) => assert.equal(at(phase),sequence[i]));
    }
  }
});

test('剪影仅用一种前景色，扁平画包含彩色分区，四边没有裁切', async () => {
  for (const item of assets) {
    for (const style of modes) {
      const svg = item.render(themes.paper,style);
      const colors = new Set(svg.match(/#[0-9a-f]{6}/gi));
      if (style==='silhouette') assert.deepEqual([...colors],['#17232e'],item.id);
      if (style==='flat') assert.ok(colors.size >= 3,item.id);
      const pixels = await rasterize(svg);
      let painted = 0;
      for (let pos=3;pos<pixels.length;pos+=4) {
        if (!pixels[pos]) continue;
        const x = ((pos-3)/4)%360, y = Math.floor((pos-3)/1440);
        assert.ok(x>0 && y>0 && x<359 && y<359,item.id + ' ' + style);
        painted++;
      }
      assert.ok(painted>500,item.id);
    }
  }
});

test('细胞自动机的 80 代各有 32 个活细胞，最后一代按规则返回初态', () => {
  const item = assets.find(item => item.id==='site-life');
  const frames = Array.from({length:80}, (_,i) => {
    const svg = item.render(themes.paper,'silhouette',(i+.5)/80);
    const positions = [...svg.matchAll(/<rect x="(\d+)" y="(\d+)"/g)].map(([,x,y])=>(x-1)/15+(y-1)/15*20);
    assert.equal(positions.length,32);
    return new Set(positions);
  });
  assert.equal(new Set(frames.map(frame=>[...frame].join(','))).size,80);
  frames.forEach((state,i) => {
    const next=frames[(i+1)%frames.length];
    for(let n=0;n<400;n++) {
      const x=n%20, y=Math.floor(n/20);
      let count=0;
      for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) {
        if((a||b) && state.has((x+a+20)%20 + 20*((y+b+20)%20))) count++;
      }
      assert.equal(next.has(n),count===3 || (count===2 && state.has(n)));
    }
  });
});
