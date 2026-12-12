import { renderSvg } from 'h2-source';
import { renderCharacter } from 'character-source';
import { createLibrary, matches, kinds } from '../foundations/library.mjs';
import { themes } from '../foundations/themes.mjs';

import { styles } from '../foundations/renderer.mjs';
import { sampleSize,pixelScene } from '../foundations/pixel.mjs';
import { createScene,human,platform,arrow,asset } from '../scenes/index.mjs';

const lib=createLibrary(__CATALOG__,{renderSvg,renderCharacter});
globalThis.FebruarySea={library:lib,scene:opts=>createScene(lib,opts),human,platform,arrow,asset,styles,rasterize,pixelScene};
if(document.getElementById('tabs')) start();

async function rasterize(svg,w=sampleSize,h=sampleSize){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),img=new Image();
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
  try{
    img.src=url;await img.decode();ctx.drawImage(img,0,0,w,h);
    return ctx.getImageData(0,0,w,h).data;
  }finally{URL.revokeObjectURL(url)}
}

function start(){
const icons=__ICONS__;
const el=id=>document.getElementById(id);
const icon=name=>'<svg viewBox="0 0 24 24" width="17" height="17" stroke-width="1.7" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name].map(([shape,attrs])=>'<'+shape+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>';
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const statusName={confirmed:'已确认',revised:'修订待复核',pending:'待审阅'};
let palette=themes.paper,kind='全部',page=0,active=null,phase=0,raf=0;
const limit=30;
function swatch(key){
  palette=themes[key];
  for(const b of el('swatches').children)b.setAttribute('aria-pressed',String(b.dataset.key===key));
  refresh();
}
for(const [key,p] of Object.entries(themes)){
  const b=document.createElement('button');
  b.title=p.name;b.setAttribute('aria-label',p.name);b.dataset.key=key;
  b.innerHTML='<i style="--sample:'+p.paper+'"></i>';b.onclick=()=>swatch(key);
  el('swatches').append(b);
}
for(const [mode,title] of Object.entries(styles)){
  const label=mode==='nighttide'?title+' Nighttide':title;
  for(const key of ['look','style'])el(key).add(new Option(label,mode));
}
el('style').add(new Option('简线','simple'));
const special='schematic';
for(const key of ['style','look'])el(key).add(new Option('科研图解',special));
const setScience=(key,show)=>{
  const opt=el(key).querySelector('option[value=schematic]');
  if(!show&&el(key).value===special)el(key).value='line';
  opt.hidden=opt.disabled=!show;
};
el('look').onchange=refresh;
function urlFor(a,style){
  const file=(a.number?String(a.number).padStart(3,'0')+'-':'')+a.name.replace(/[\\/:*?"<>|]/g,'_');
  return ['styles',style,a.kind,file+(style==='pixel'?'.png':'.svg')].map(encodeURIComponent).join('/');
}
function entries(label){
  if(label==='全部')return lib.overview;
  if(label==='本次新增')return lib.recent;
  return lib.all.filter(a=>label==='个人网站'?a.site:a.kind===label);
}
for(const label of ['全部','本次新增',...kinds,'个人网站']){
  const b=document.createElement('button');
  b.innerHTML=label+' <small>'+entries(label).length+'</small>';
  b.dataset.kind=label;b.onclick=()=>{
    kind=label;page=0;el('category').value='';el('status').value='';refresh();
  };
  el('tabs').append(b);
}
for(const group of new Set(lib.all.map(a=>a.category).filter(Boolean)))el('category').add(new Option(group,group));
for(const id of ['category','status','query'])el(id).oninput=()=>{page=0;refresh()};
function refresh(){
  setScience('look',kind==='科研');
  el('researchLink').hidden=kind!=='科研';
  const mode=el('look').value,nighttide=mode==='nighttide',root=document.documentElement;
  root.dataset.look=mode;
  el('swatches').hidden=nighttide;
  for(const token of ['ink','paper','detail','muted','accent'])root.style.setProperty('--'+token,nighttide?'':palette[token]);
  root.style.setProperty('--source-paper',palette.paper);
  for(const link of document.querySelectorAll('a[href^="examples/demo.html"]'))link.href='examples/demo.html'+(nighttide?'#nighttide':'');
  const q=el('query').value.trim();
  const candidates=entries(kind);
  const list=candidates.filter(a=>(!q||matches(a,q))&&(!el('category').value||a.category===el('category').value)&&(!el('status').value||a.status===el('status').value));
  const pages=Math.ceil(list.length/limit);
  el('filters').hidden=kind!=='动作';
  for(const b of el('tabs').children)b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
  el('total').textContent=list.length+' 件';
  const grid=el('grid');
  grid.replaceChildren();
  if(!list.length)grid.innerHTML='<div class="empty">没有匹配的素材。<button id="clear">清空筛选</button></div>';
  if(el('clear'))el('clear').onclick=()=>{el('query').value='';el('tabs').firstElementChild.click()};
  for(const a of list.slice(page*limit,(page+1)*limit)){
    const b=document.createElement('button');
    b.className='tile';b.dataset.id=a.id;b.setAttribute('aria-label',a.name);
    const m=a.kind==='动作';
    const ident=m?'#'+String(a.number).padStart(3,'0'):'';
    const graphic=mode==='source'?lib.render(a.id,{palette,width:360}):'<img class="'+mode+'" src="'+urlFor(a,mode)+'" alt="">';
    b.dataset.look=mode;
    b.innerHTML='<span class="meta">'+a.kind+'<em>'+ident+'</em></span><span aria-hidden="true" class="picture '+(m?'motion':a.kind==='人物'?'character':'')+'">'+graphic+'</span><span class="caption"><span>'+escape(a.name)+'</span>'+icon(a.durationMs&&!a.isometric?'Play':'ArrowUpRight')+'</span>';
    b.onclick=()=>openDetail(a);grid.append(b);
  }
  el('pages').replaceChildren();
  if(pages>1){
    for(const change of [-1,0,1]){
      if(!change){const info=document.createElement('span');info.textContent=(page+1)+' / '+pages;el('pages').append(info);continue}
      const b=document.createElement('button');b.disabled=page+change<0||page+change>=pages;
      b.innerHTML=change===-1?icon('ChevronLeft')+'上一页':'下一页'+icon('ChevronRight');
      b.onclick=()=>{page+=change;refresh();el('heading').scrollIntoView({block:'start'})};
      el('pages').append(b);
    }
  }
}

function openDetail(a){
  active=a;phase=a.poster??0;
  const motion=a.kind==='动作',moving=!!a.durationMs&&!a.isometric;
  el('title').textContent=a.name;el('english').textContent=a.en;
  el('type').textContent=motion?'#'+a.number+'　'+a.category+'　'+statusName[a.status]:a.kind+(a.site?'　个人网站':'');
  el('desc').textContent=a.description;
  const original=el('originalPng');
  original.hidden=!a.originalPng;
  original.querySelector('img')?.remove();
  if(a.originalPng){
    original.download=a.originalPng.split('/').pop();
    original.href=location.protocol==='file:'?__ORIGINALS__[a.originalPng]:a.originalPng;
    const thumb=new Image(42,42);
    thumb.alt='';thumb.src=a.originalPng;
    original.prepend(thumb);
  }else original.removeAttribute('href');
  setScience('style',a.kind==='科研');
  el('style').value=el('look').value;
  el('style').querySelector('option[value=simple]').hidden=!a.h2;
  el('looks').replaceChildren();
  const variants=a.kind==='科研'?{...styles,schematic:'科研图解'}:styles;
  for(const [mode,name] of Object.entries(variants)){
    const b=document.createElement('button');b.dataset.look=mode;b.setAttribute('aria-label',name);
    b.innerHTML='<img class="'+mode+'" src="'+urlFor(a,mode)+'" alt=""><span>'+(mode==='flat'?'扁平':name.slice(-2))+'</span>';
    b.onclick=()=>{el('style').value=mode;changeStyle()};
    el('looks').append(b);
  }
  setStyleOptions();
  el('note').textContent=a.h2?'H2 · workout-motion / PolyForm Noncommercial 1.0.0':a.site?'februarysea.github.io · MIT':a.kind==='科研'?'示意图使用虚拟数据，不代表实验结果。':a.tileable?'无缝纹理，按导出边长平铺。':'';
  el('timeline').hidden=!moving;
  el('sprite').hidden=!moving;el('sprite').textContent='导出 16 帧精灵图 · 4 × 4';
  el('frames').replaceChildren();
  if(moving)for(const frame of a.frames){
    const b=document.createElement('button');b.textContent=frame.label;b.dataset.phase=frame.phase;
    b.onclick=()=>{pause();phase=frame.phase;preview()};el('frames').append(b);
  }
  pause();preview();spriteLabel();el('detail').showModal();el('detail').scrollTop=0;
}
function setStyleOptions(){
  const style=el('style').value, pixel=style==='pixel';
  el('bg').options[1].textContent=style==='nighttide'?'带卡片':'带底色';
  el('bg').value=['blueprint','nighttide'].includes(style)?'paper':'';
  el('preview').dataset.look=style;
  const size=el('size'),previous=size.value;
  const values=pixel?[96,192,384,768]:[256,512,1024,2048];
  size.replaceChildren(...values.map(v=>new Option(v,v)));
  size.value=values.includes(+previous)?previous:String(values[2]);
  for(const b of el('looks').children)b.setAttribute('aria-pressed',String(b.dataset.look===style));
}
function changeStyle(){pause();setStyleOptions();preview();spriteLabel()}
let previewID=0;
async function preview(){
  const ticket=++previewID,style=el('style').value;
  const svg=await lib.renderAsync(active.id,{width:768,palette,phase,style,background:el('bg').value==='paper'},rasterize);
  if(ticket!==previewID||!active)return;
  el('preview').innerHTML=svg;
  el('phase').value=phase;el('percent').textContent=+(phase*100).toFixed(2)+'%';
  for(const b of el('frames').children)b.setAttribute('aria-pressed',String(Math.abs(Number(b.dataset.phase)-phase)<.00001));
}
function pause(){
  cancelAnimationFrame(raf);raf=0;
  el('play').innerHTML=icon('Play');el('play').setAttribute('aria-label','播放');
}
el('play').onclick=()=>{
  if(raf)return pause();
  el('play').innerHTML=icon('Pause');el('play').setAttribute('aria-label','暂停');
  const start=performance.now()-phase*active.durationMs;
  const tick=async()=>{
    const old=raf;
    phase=((performance.now()-start)/active.durationMs)%1;
    await preview();
    if(raf===old&&active)raf=requestAnimationFrame(tick);
  };
  raf=requestAnimationFrame(tick);
};
el('phase').oninput=e=>{pause();phase=+e.target.value;preview()};
el('style').onchange=changeStyle;
el('bg').onchange=preview;
el('close').onclick=()=>el('detail').close();
el('detail').onclose=()=>{
  pause();active=null;
  if(location.protocol!=='file:'){
    const url=new URL(location.href);
    if(url.searchParams.has('motion')){
      url.searchParams.delete('motion');
      if(!url.hash)url.hash='motions';
      history.replaceState(null,'',url);
    }
  }
};
el('detail').onclick=e=>{if(e.target===el('detail'))el('detail').close()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!el('detail').open&&e.target!==el('query')){e.preventDefault();el('query').focus()}
});
function save(blob,file){
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=file;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
async function vector(a,opts){return new Blob([await lib.renderAsync(a.id,opts,rasterize)],{type:'image/svg+xml;charset=utf-8'})}
async function download(format){
  pause();
  const a=active,strip=format==='sprite',d=Number(el('size').value);
  const opts={width:strip?Math.min(d,1024):d,phase,palette,background:el('bg').value==='paper',style:el('style').value};
  const filename=a.id+'-'+opts.style+(a.durationMs&&!strip?'-'+Math.round(phase*10000):'');
  if(format==='svg')return save(await vector(a,opts),filename+'.svg');
  const n=strip?4:1,cell=opts.width,c=document.createElement('canvas');
  c.width=c.height=cell*n;
  const ctx=c.getContext('2d');
  for(let i=0;i<n*n;i++){
    if(strip)opts.phase=i/(n*n);
    const img=new Image(),url=URL.createObjectURL(await vector(a,opts));
    try{
      img.src=url;await img.decode();
      ctx.drawImage(img,(i%n)*cell,Math.floor(i/n)*cell,cell,cell);
    }finally{URL.revokeObjectURL(url)}
  }
  const blob=await new Promise(res=>c.toBlob(res,'image/png'));
  if(!blob)throw Error('画布尺寸超出限制');
  save(blob,filename+(strip?'-4x4-'+cell+'px-'+a.durationMs+'ms':'')+'.png');
}
for(const key of ['svg','png','sprite'])el(key).onclick=async()=>{
  const button=el(key);button.disabled=true;
  try{await download(key)}catch(e){el('note').textContent='导出失败，请降低尺寸后重试。';console.error(e)}
  finally{button.disabled=false}
};
function spriteLabel(){el('sprite').textContent='16 帧精灵图 · 4 × 4 · 每帧 '+Math.min(1024,+el('size').value)+' px'}
el('size').onchange=spriteLabel;
el('detail').addEventListener('toggle',spriteLabel);
function readHash(){
  const hash=location.hash==='#motion-library'?'#motions':location.hash;
  if(!['','#site','#nighttide','#website','#pets','#new','#schematic','#games','#motions'].includes(hash))return;
  if(el('detail').open)el('detail').close();
  kind=({'#motions':'动作','#pets':'宠物','#site':'个人网站','#new':'本次新增','#schematic':'科研','#games':'游戏'})[hash]??'全部';
  setScience('look',kind==='科研');
  el('look').value=({'#pets':'flat','#new':'flat','#games':'pixel','#schematic':'schematic','#nighttide':'nighttide','#website':'nighttide'})[hash]??'source';
  page=0;el('query').value='';el('category').value='';el('status').value='';
}
window.addEventListener('hashchange',()=>{readHash();refresh()});
readHash();
// Preserve shared URLs from the original workout-motion gallery.
const requested=lib.index.get(new URLSearchParams(location.search).get('motion'));
if(requested?.kind==='动作'){
  kind='动作';
  page=Math.floor(entries(kind).indexOf(requested)/limit);
}
swatch('paper');
if(requested?.kind==='动作')openDetail(requested);
}
