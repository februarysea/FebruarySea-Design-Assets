import {schematicColors} from './schematic.mjs';
// Drawing functions work in 360-unit artboards. Only styles change between exports.
export const tau=Math.PI*2;
export const round=x=>Math.round(x*100)/100;
export const cycle=t=>t-Math.floor(t);
export const wave=t=>.5-.5*Math.cos(tau*t);
export const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
export const point=(x,y,r,t)=>[round(x+r*Math.cos(t*tau)),round(y+r*Math.sin(t*tau))];
export const poly=pts=>'M'+pts.map(pt=>pt.map(round).join(' ')).join('L');
export const polygon=(x,y,r,n,angle=-.25)=>poly(range(n,i=>point(x,y,r,angle+i/n)))+'Z';
export const star=(x,y,r,n=5,inner=.48,angle=-.25)=>poly(range(n*2,i=>point(x,y,i%2?r*inner:r,angle+i/n/2)))+'Z';

const colors={ink:'#1b2940',coal:'#36455d',steel:'#73859b',mist:'#d7e3e8',white:'#fff7e7',
  ice:'#a6e1de',jade:'#57b8a6',deep:'#24727c',blue:'#5184bb',sky:'#8fc7e9',leaf:'#98bf74',
  sun:'#ffd274',gold:'#eb9a4a',rose:'#ee7362',plum:'#a994d8',pink:'#efabc2',clay:'#b87a52',
  cut:'#fffaf3'};
function mix(a,b,t){
  return '#'+[1,3,5].map(i=>Math.round((1-t)*parseInt(a.slice(i,i+2),16)+t*parseInt(b.slice(i,i+2),16)).toString(16).padStart(2,'0')).join('');
}
function makePen(p,style,id){
  const flat=style==='flat',mono=style==='silhouette',night=style==='nighttide';
  const shaded=night||style==='blueprint';
  const sheet=Object.fromEntries(Object.keys(colors).map((k,i)=>[k,shaded?
    mix(p.paper,p.ink,[0,.36,.17,.06,.02,.2,.32,.48,.37,.24,.16,.06,.21,.38,.24,.14,.1,0][i]):p.paper]));
  Object.assign(sheet,{ink:p.ink,cut:p.paper,coal:p.detail,steel:p.muted});
  const schematic=style==='schematic';
  const edge=flat?4:mono?4.5:schematic?2.8:2.5;
  let markup='';
  function paint(k,stroke=false){
    if(k==='none')return 'none';
    if(mono)return k==='cut'||(!stroke&&k==='ink')?'#000':'#fff';
    if(schematic)return schematicColors[k]??k;
    if(flat)return colors[k]??k;
    if(stroke)return ({cut:p.paper,ink:p.ink,coal:p.detail,steel:p.muted,white:shaded?p.accent:p.ink})[k]??(shaded?p.accent:p.detail);
    return sheet[k]??p.paper;
  }
  function draw(tag,attrs,fill,weight=edge,stroke='ink'){
    const sw=weight>0?mono&&fill!=='none'?'#000':paint(stroke,true):'none';
    markup+='<'+tag+' '+attrs+' fill="'+paint(fill)+'" stroke="'+sw+'" stroke-width="'+round(weight)+'"/>';
  }
  const path=(d,c='white',w,s)=>draw('path','d="'+d+'"',c,w,s);
  const line=(d,c='ink',w=edge,dash='')=>draw('path','d="'+d+'"'+(dash?' stroke-dasharray="'+dash+'"':''),'none',w,c);
  const rect=(x,y,w,h,r=0,c='white',weight,s)=>draw('rect','x="'+round(x)+'" y="'+round(y)+'" width="'+round(w)+'" height="'+round(h)+'" rx="'+r+'"',c,weight,s);
  const oval=(x,y,rx,ry,c='white',w,s)=>draw('ellipse','cx="'+round(x)+'" cy="'+round(y)+'" rx="'+round(rx)+'" ry="'+round(ry)+'"',c,w,s);
  const dot=(x,y,r,c='white',w,s)=>oval(x,y,r,r,c,w,s);
  function group(transform,fn){
    markup+='<g transform="'+transform+'">';fn();markup+='</g>';
  }
  const rotate=(a,fn,x=180,y=180)=>group('rotate('+round(a)+' '+x+' '+y+')',fn);
  const radial=(n,fn,x=180,y=180,start=0)=>range(n,i=>rotate(start+i*360/n,()=>fn(i),x,y));
  const mark=(d,c='ink')=>path(d,c,0);
  const hole=(d,c='ink',w=3)=>line(d,mono?'cut':c,w);
  const tube=(d,c,w)=>{line(d,'ink',w+edge*2);if(!mono)line(d,c,w)};
  function svg(name){
    const mask='neg-'+id;
    const art=mono?'<defs><mask id="'+mask+'" x="0" y="0" width="360" height="360" maskUnits="userSpaceOnUse">'+markup+'</mask></defs><rect width="360" height="360" mask="url(#'+mask+')" fill="#17232e"/>':markup;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" role="img" aria-label="'+name+'" stroke-linejoin="round" stroke-linecap="round"><title>'+name+'</title>'+art+'</svg>';
  }
  return {flat,night,mono,schematic,shaded,edge,svg,path,line,hole,rect,oval,dot,group,rotate,radial,mark,tube};
}

export function collection(kind,prefix){
  const assets=[];
  function add(slug,name,en,description,keywords,draw,loop){
    const id=prefix+'-'+slug;
    const item={kind,id,name,en,description,tags:keywords.split(' '),
      render(palette,style,phase){
        const pen=makePen(palette,style,id);
        draw(pen,cycle(phase??item.poster??0));
        return pen.svg(name);
      }};
    if(loop){
      const [durationMs,poster,labels]=loop;
      const parts=labels.split(' ');
      Object.assign(item,{durationMs,poster,frames:parts.map((label,i)=>({phase:i/parts.length,label}))});
    }
    assets.push(item);
  }
  return {add,assets};
}
