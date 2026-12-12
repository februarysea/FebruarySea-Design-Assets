// Coordinates and sizes are in the final SVG's viewBox units.
import {themes, notice} from '../foundations/themes.mjs';
import {blueInk,monochrome} from '../foundations/blueprint.mjs';
import {nighttidePalette} from '../foundations/nighttide.mjs';
import {canonicalStyle} from '../foundations/renderer.mjs';
import {schematicPalette} from '../foundations/schematic.mjs';

export const asset = (id, opts={}) => ({...opts,id,kind:'asset'});
export const human = (opts={}) => ({equipment:'auto',...opts,kind:'human'});
export const platform = (opts={}) => ({type:'bar-chart',...opts,kind:'platform'});
export const arrow = (opts={}) => ({type:'trajectory',...opts,kind:'arrow'});

// Projected front-left, front-right and rear-right corners of each H2
// support. The actor and equipment share this projection at every phase.
// The step shot faces left in H2, so both actor and platform are mirrored.
const cameras = {
  'box-jump': {a:[159.77,243.22],d:[218.16,250.32],c:[265.10,238.68],rise:77.99},
  'lateral-box-jump': {a:[175.70,243.48],d:[249.88,249.49],c:[280,238.27],rise:78},
  'step-up': {a:[190.32,289.38],d:[259.59,297.36],c:[308.22,279.12],rise:38.74,mirror:true},
};
export const separableActions=Object.freeze(Object.keys(cameras));

function check(n,name,lo=-1e6,hi=1e6) {
  if(!Number.isFinite(n) || n<lo || n>hi) throw new RangeError(name+' 数值超出范围');
  return n;
}
const round=n=>Math.round(n*1000)/1000;
const pair=p=>p.map(round).join(' ');
const placed=layer=>layer.x!=null || layer.y!=null || layer.width!=null;
function styleName(style) {
  style=canonicalStyle(style);
  if(style==='outline')return 'line';
  if(!['line','flat','silhouette','blueprint','nighttide','simple','source','schematic'].includes(style))throw Error('场景不支持该矢量样式 '+style);
  return style;
}
function tint(a,b,t) {
  return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
}
function face(points,fill,stroke,width){
  return `<path d="M${points.map(pair).join('L')}Z" fill="${fill}" stroke="${stroke}" stroke-width="${round(width)}"/>`;
}
function bar({x,y,w,h,dy,sx,sy},paints,edge,stroke) {
  const a=[x,y], b=[x+sx,y+sy], c=[x+w+sx,y+dy+sy], d=[x+w,y+dy];
  const bottom=([u,v])=>[u,v+h];
  return face([a,b,c,d],paints.top,edge,stroke)
    +face([a,d,bottom(d),bottom(a)],paints.near,edge,stroke)
    +face([d,c,bottom(c),bottom(d)],paints.far,edge,stroke);
}

// Width and position may be set independently on a free-standing chart.
// For an aligned pair, compute one camera scale for the full motion, never
// re-fit the athlete per pose (which would make a static platform wobble).
function chartLayout(frame, chart, actor) {
  const {width:W,height:H}=frame;
  const camera=cameras[actor?.action ?? 'box-jump'];
  const {a,d,c,rise}=camera;
  const h=check(chart.height??H*.25,'柱高',1,H*.8);
  // Preserve the full launch surface even on portrait canvases. Compressing
  // only the bars could place the trailing heel over a gap on the return.
  const k=Math.min((H*.84-h)/(d[1]+14),.78*h/rise,W*.8/510);
  const width=check(chart.width??510*k,'图表宽度',1,8192);
  const left=check(chart.x??(W-width)/2,'图表横坐标');
  const base=check(chart.y!=null ? chart.y+h : actor ? H*.91 : (H+h)/2,'图表底边');
  const scale=actor?k:Math.min(k,width/350);
  const x=left+width-scale*c[0], y=base-h-scale*d[1];
  const w=scale*(d[0]-a[0]), dy=scale*(d[1]-a[1]), sx=scale*(c[0]-d[0]), sy=scale*(c[1]-d[1]);
  return {camera,scale,x,y,left,width,base,top:{x:x+a[0]*scale,y:y+a[1]*scale,w,h,dy,sx,sy}};
}
function drawChart(layout,frame,actor) {
  const {scale,top,camera,left}=layout;
  const {paper,ink,detail,accent}=frame.palette;
  const mono=frame.style==='silhouette', flat=frame.style==='flat';
  const nighttide=frame.style==='nighttide';
  const outline=mono?paper:nighttide?frame.palette.muted:detail;
  const target=mono?{top:ink,near:ink,far:ink}:
    flat?{top:'#ffb66b',near:'#ec714a',far:'#b84a3d'}:
    nighttide?{top:tint(paper,accent,.32),near:tint(paper,accent,.13),far:tint(paper,accent,.06)}:
    frame.style==='line'?{top:paper,near:tint(paper,ink,.065),far:tint(paper,ink,.29)}:
    frame.style==='blueprint'?{top:tint(paper,accent,.26),near:tint(paper,ink,.07),far:paper}:
    {top:tint(accent,paper,.4),near:accent,far:tint(accent,ink,.2)};
  const plain=mono?target:flat?{top:'#91d3cb',near:'#439f9f',far:'#247480'}:
    {top:paper,near:tint(paper,ink,.045),far:tint(paper,ink,.16)};
  const n=4, gap=8*scale;
  const w=(top.x-left)/n-gap, slope=top.dy/top.w;
  const prevHeight=actor?top.h-scale*camera.rise:top.h*.77;
  let svg='<g data-platform="bar-chart">';
  for(let i=0;i<n;i++){
    const x=left+i*(w+gap), h=prevHeight*(.25+.75*i/(n-1));
    const y=top.y+top.h-slope*(top.x-x)-h;
    svg+=bar({...top,x,y,h,w,dy:w*slope},plain,outline,1.4*scale);
  }
  const edge=mono?paper:flat?'#203953':nighttide?accent:ink;
  svg+=bar(top,target,edge,1.4*scale)+'</g>';
  return {svg,target:{...target,edge}};
}

// Retain every visible part of a riser outline except the old bottom edge.
// That edge now lies inside the taller chart column. H2 sometimes splits
// the outline into open subpaths to make room for a passing shoe.
function riserEdges(d,camera) {
  const threshold=camera.c[1]+camera.rise-.04;
  let result='';
  for(const segment of d.split('M').slice(1)) {
    const vertices=segment.replace(/Z$/,'').split('L').map(p=>p.split(',').map(Number));
    if(segment.endsWith('Z'))vertices.push(vertices[0]);
    for(let i=1;i<vertices.length;i++) {
      const a=vertices[i-1], b=vertices[i];
      if(a[1]<threshold || b[1]<threshold)result+='M'+pair(a)+'L'+pair(b);
    }
  }
  return result;
}

// H2 clips the support faces against the shoes, not the other way around.
// Use its clipped fragments as contact masks, repainting only masked areas
// in the matching column colours, in their original painter's order.
function separate(svg,id,paints) {
  if(!separableActions.includes(id))throw Error('该动作不支持分离器械或自动对齐平台：'+id+'。用 equipment="keep" 保留原图。');
  const stencil=svg.includes('<mask ');
  let surfaces=0;
  const result=svg.replace(/<path\b[^>]*\/>/g,path=>{
    const part=path.match(/\bdata-part="([^"]+)"/)?.[1] || '';
    if(/^(floor|support-floor-)/.test(part))return '';
    if(!part.startsWith('box-'))return path;
    const d=path.match(/\sd="([^"]*)"/)[1];
    if(paints && !stencil && part.endsWith('-outline')){
      const edges=part.endsWith('-top-outline')?d:riserEdges(d,cameras[id]);
      return `<path data-contact-edge="" d="${edges}" fill="none" stroke="${paints.edge}" stroke-width="1.4"/>`;
    }
    const face=part.match(/-(top|front|side)$/)?.[1];
    if(!face)return '';
    surfaces++;
    if(!paints)return '';
    const near=id==='lateral-box-jump'?'front':'side';
    const fill=stencil?'#000000':face==='top'?paints.top:face===near?paints.near:paints.far;
    return `<path data-contact="${face}" d="${d}" stroke="none" fill="${fill}"/>`;
  });
  if(surfaces<3)throw Error('此样式缺少原始台面轮廓，无法安全拆分 '+id);
  return result;
}
function figure(frame,layer,ordinal,layout,target) {
  const id=layer.kind==='human'?layer.action:layer.id;
  const item=frame.library.index.get(id);
  if(!item)throw Error('未知资产 '+id);
  if(layer.kind==='human' && item.kind!=='动作')throw Error('human 的 action 需要动作 ID');
  const style=styleName(layer.style??frame.style);
  const width=check(layer.width??Math.min(frame.width,frame.height)*.8,'素材宽度',16,8192);
  const phase=layer.phase??item.poster;
  const options={width:layout?900:width,palette:frame.palette,style,phase,background:false,technicalFrame:false};
  // Each copy of an asset needs an independent ID namespace, especially
  // when two silhouettes share the same stencil but only one has a box.
  let svg=frame.library.render(id,options)
    .replace(/(\sid="|url\(#|\shref="#)([\w-]+)/g,(_,prefix,key)=>prefix+'s'+ordinal+'-'+key);
  if(layout || (layer.kind==='human' && layer.equipment==='remove'))svg=separate(svg,id,target);
  if(layout) {
    const {x,y,scale,camera}=layout;
    const body=svg.replace(/^<svg\b[^>]*>/,'').replace(/<\/svg>\s*$/,'');
    const flip=camera.mirror?' translate(360 0) scale(-1 1)':'';
    return `<g data-action="${id}" data-phase="${phase}" transform="translate(${pair([x,y])}) scale(${scale})${flip}">${body}</g>`;
  }
  const x=check(layer.x??(frame.width-width)/2,'素材横坐标');
  const y=check(layer.y??(frame.height-width)/2,'素材纵坐标');
  return `<g data-asset="${id}" transform="translate(${pair([x,y])})">${svg}</g>`;
}
function trajectory(frame,layer,layout) {
  const {width:W,height:H,palette,style}=frame;
  const point=(p)=>{
    if(!Array.isArray(p)||p.length!==2)throw Error('轨迹点须为 [x,y]');
    return p.map(n=>check(n,'轨迹坐标'));
  };
  const x=layout?layout.left+layout.width*.06:W*.2;
  const y=layout?layout.base-layout.top.h-H*.08:H*.74;
  const from=point(layer.from??[x,y]);
  const to=point(layer.to??[layout?layout.left+layout.width*.59:W*.8,H*.15]);
  const control=point(layer.control??[from[0]+(to[0]-from[0])*.7,from[1]-(from[1]-to[1])*.07]);
  const width=check(layer.width??Math.min(W,H)/166,'箭头线宽',.1,256);
  const dx=to[0]-control[0],dy=to[1]-control[1],len=Math.hypot(dx,dy);
  if(len<.001)throw Error('轨迹控制点与终点不能重合');
  const side=k=>[to[0]+width*(-6*dx+3*k*dy)/len,to[1]+width*(-6*dy-3*k*dx)/len];
  const stroke=style==='silhouette'?palette.ink:palette.accent;
  return `<g data-arrow="trajectory" fill="none" stroke="${stroke}" stroke-width="${round(width)}"><path d="M${pair(from)} Q${pair(control)} ${pair(to)} M${pair(side(1))} L${pair(to)} L${pair(side(-1))}"/><circle cx="${from[0]}" cy="${from[1]}" r="${width*2}" fill="${palette.paper}"/></g>`;
}

function grid({width,height,palette}) {
  const pitch=Math.max(width,height)/48;
  let marks='';
  for(let i=1;i*pitch<width;i++)marks+='M'+round(i*pitch)+' 0V'+height;
  for(let i=1;i*pitch<height;i++)marks+='M0 '+round(i*pitch)+'H'+width;
  return `<g data-layer="construction" stroke="${palette.detail}" stroke-width="${pitch*.045}" fill="none"><path d="${marks}" opacity=".21"/><path d="M${width/2} 0V${height}M0 ${height/2}H${width}" stroke-dasharray="12 4 2 4" opacity=".58"/></g>`;
}

function nighttideCard({width,height,palette,library},layers) {
  const s=Math.min(width,height);
  const stroke=round(s/300), inset=stroke/2;
  let contents=`<rect x="${inset}" y="${inset}" width="${width-stroke}" height="${height-stroke}" rx="${round(s/36)}" fill="${palette.paper}" stroke="${palette.border}" stroke-width="${stroke}"/>`;
  // Only name a single unambiguously identified motion. A hand-arranged
  // composition owns its margins, so it gets no automatic overlay labels.
  const drawings=layers.filter(l=>l.kind==='human'||l.kind==='asset');
  if(drawings.length===1 && s>=240 && !layers.some(l=>placed(l)||l.from||l.to||l.control)){
    const layer=drawings[0];
    const item=library.index.get(layer.action??layer.id);
    if(item?.kind==='动作' && !item.isometric) {
      const name=item.en.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
      const phase=check(layer.phase??item.poster,'进度',0,1);
      const margin=round(s*.055), baseline=round(s*.073);
      const size=round(Math.min(s*.047,(width-margin*2)/(.66*(item.en.length+10))));
      if(size>=10) {
        contents+=`<g font-family="Menlo, Monaco, monospace" font-size="${size}"><text x="${margin}" y="${baseline}" font-weight="bold" fill="${palette.ink}">${name}</text><text x="${width-margin}" y="${baseline}" text-anchor="end" fill="${palette.accent}">${Math.round(phase*1000)/10}%</text></g>`;
      }
    }
  }
  return `<g data-layer="website-scene">${contents}</g>`;
}

function compose(frame,layers) {
  if(frame.style==='nighttide'&&!layers.some(l=>l.kind==='human')){
    const lead=layers.find(l=>l.kind==='asset');
    const item=lead&&frame.library.index.get(lead.id);
    if(item)frame={...frame,palette:nighttidePalette(item)};
  }
  const actors=layers.filter(l=>l.kind==='human' && !placed(l) && l.equipment==='auto');
  const charts=layers.filter(l=>l.kind==='platform' && !placed(l));
  const align=actors.length>0 && charts.length>0;
  if(align && (actors.length!==1 || charts.length!==1))throw Error('只能自动对齐一个人物与一个图表，请明确指定其他图层的位置。');
  const [actor]=actors, [chart]=charts;
  if(align && !separableActions.includes(actor.action))throw Error('该动作不支持自动对齐，请指定位置或以 equipment="keep" 保留器械。');
  const layout=align?chartLayout(frame,chart,actor):null;
  const {width,height,palette,background}=frame;
  let output=!background?'':frame.style==='nighttide'?nighttideCard(frame,layers):
    `<rect width="${width}" height="${height}" fill="${palette.paper}"/>`;
  if(frame.style==='blueprint')output+=grid(frame);
  let paired=false;
  for(const [ordinal,l] of layers.entries()) {
    if(align && (l===actor || l===chart)) {
      if(!paired) {
        const {svg,target}=drawChart(layout,frame,actor);
        output+=svg+figure(frame,actor,ordinal,layout,target);
        paired=true;
      }
    } else if(l.kind==='arrow')output+=trajectory(frame,l,layout);
    else if(l.kind==='platform')output+=drawChart(chartLayout(frame,l),frame).svg;
    else output+=figure(frame,l,ordinal);
  }
  const h2=layers.some(l=>l.kind==='human'||(l.kind==='asset'&&frame.library.index.get(l.id)?.h2));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="组合图"><metadata>FebruarySea${h2?' / '+notice:''}</metadata>${output}</svg>`;
}

export function createScene(library,{width=960,height=540,style='line',palette,background}={}) {
  check(width,'画布宽度',20,8192);
  check(height,'画布高度',20,8192);
  style=styleName(style);
  if(background===undefined)background=style==='blueprint'||style==='nighttide'||style==='schematic';
  if(style==='blueprint')palette=blueInk;
  else if(style==='schematic')palette=schematicPalette;
  else if(style==='nighttide')palette=nighttidePalette({kind:'动作'});
  else if(style==='silhouette')palette={...monochrome,ink:'#17232e'};
  else if(style==='line')palette=monochrome;
  else palette??=themes.paper;
  for(const field of ['ink','paper','detail','muted','accent']){
    if(!/^#[0-9a-f]{6}$/i.test(palette[field]))throw Error('颜色格式应为 #RRGGBB');
  }
  const frame={library,width,height,style,palette,background};
  const layers=[];
  const scene={
    add(...extra) {
      for(const layer of extra) {
        if(!['human','platform','asset','arrow'].includes(layer?.kind))throw Error('未知图层类型');
        if(layer.kind==='human'&&!['auto','keep','remove'].includes(layer.equipment))throw Error('未知的器械模式');
        if(layer.kind==='platform'&&layer.type!=='bar-chart')throw Error('暂只支持 bar-chart');
        if(layer.kind==='arrow'&&layer.type!=='trajectory')throw Error('暂只支持 trajectory');
        layers.push(layer);
      }
      return scene;
    },
    toSVG:()=>compose(frame,layers),
  };
  return scene;
}
