import {themes,finish,recolor} from './themes.mjs';
import {blueInk,monochrome,blueprint} from './blueprint.mjs';
import {paint} from './paint.mjs';
import {fromFlat,sampleSize} from './pixel.mjs';
import {nighttidePalette,nighttideCard} from './nighttide.mjs';
import {schematicPalette} from './schematic.mjs';

export const styles=Object.freeze({line:'黑白线稿',flat:'扁平彩色',silhouette:'纯色剪影',pixel:'像素',blueprint:'工程蓝图',nighttide:'夜潮'});
// Keep older compositions usable without advertising or exporting a seventh style.
export const canonicalStyle=style=>style==='website'?'nighttide':style;
export function renderer(index,renderSvg){
  function render(id,opts={}){
    const item=index.get(id);
    if(!item)throw Error('未知资产 '+id);
    const {width=1024,style:requestedStyle='source',technicalFrame=true}=opts;
    const style=canonicalStyle(requestedStyle);
    const framed=(style==='blueprint'||style==='nighttide')&&technicalFrame;
    const background=opts.background??framed;
    if(!Number.isFinite(width)||width<16||width>8192)throw Error('无效尺寸');
    if(style==='pixel')throw Error('像素画需要采样画布，请用 renderAsync(id, options, rasterize)');
    if(!['source','simple','schematic'].includes(style)&&!Object.hasOwn(styles,style))throw Error('未知画法 '+style);
    if(style==='schematic'&&item.kind!=='科研')throw Error('科研图解仅用于科研素材');
    const palette=style==='line'?monochrome:style==='blueprint'?blueInk:
      style==='nighttide'?nighttidePalette(item):
      style==='schematic'?schematicPalette:
      ['flat','silhouette'].includes(style)?themes.paper:(opts.palette??themes.paper);
    let svg,phase;
    if(item.durationMs){
      phase=opts.phase??item.poster;
      if(!Number.isFinite(phase)||phase<0||phase>1)throw Error('相位应介于 0 和 1');
    }
    if(item.kind==='动作')svg=renderSvg(id,{phase,size:style==='simple'||width<=80?72:360});
    else if(item.site||item.expanded)svg=item.render(palette,style==='source'?'line':style,phase);
    else svg=item.render(palette,style==='simple'?'simple':'line');
    svg=recolor(svg,palette);
    if(!item.site&&!item.expanded&&['flat','silhouette'].includes(style))svg=paint(svg,item,style);
    if(style==='blueprint'&&technicalFrame)svg=blueprint(svg,background);
    if(style==='nighttide'&&technicalFrame&&background)svg=nighttideCard(svg,item,palette,phase);
    return finish(svg,{id:item.id,h2:item.h2,width,palette,phase,background:style!=='blueprint'&&!framed&&background});
  }
  async function renderAsync(id,opts={},rasterize){
    if(opts.style!=='pixel')return render(id,opts);
    if(!rasterize)throw Error('需要 RGBA 光栅化函数');
    const source=render(id,{...opts,width:sampleSize,style:'flat',background:false});
    return fromFlat(source,rasterize,opts.width??384,opts.background?themes.paper.paper:'',index.get(id).pixelColors);
  }
  return {render,renderAsync};
}
