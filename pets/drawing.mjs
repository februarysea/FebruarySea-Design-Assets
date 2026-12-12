import {doubao, pair, tabby, ragdoll} from '../site/pets.mjs';

export const n=x=>Math.round(x*100)/100;
export const wave=(t,offset=0)=>Math.sin((t+offset)*2*Math.PI);
export const ease=t=>(1-Math.cos(2*Math.PI*t))/2;
export const blink=(t,start=.76)=>Math.max(0,1-15*Math.abs(t-start))**1.3;
const xy=([x,y])=>n(x)+' '+n(y);
const black='#000000', white='#ffffff';
const path=(d,f,s='none',w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const dot=(x,y,r,f)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}"/>`;
export const place=(art,x=0,y=0,angle=0,s=1)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${s})">${art}</g>`;
export const part=(id,art)=>`<g data-part="${id}">${art}</g>`;

// A centreline sampled from a Bézier curve. With varying diameter this
// yields a tapered limb or brush tail, with stripes normal to its tangent.
function brush(points,widths) {
  const [a,b,c,d]=points;
  function at(t,q=0){
    const u=1-t;
    const k=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];
    const coord=j=>k.reduce((s,v,i)=>s+points[i][j]*v,0);
    const deriv=j=>u*u*(b[j]-a[j])+2*u*t*(c[j]-b[j])+t*t*(d[j]-c[j]);
    const dx=deriv(0),dy=deriv(1);
    const width=k.reduce((s,v,i)=>s+v*widths[i],0);
    const norm=q*width/(Math.hypot(dx,dy)||1);
    return [coord(0)-dy*norm,coord(1)+dx*norm];
  }
  function segment(t1,t2,q,count=12){
    return Array.from({length:count+1},(_,i)=>xy(at(t1+(t2-t1)*i/count,q))).join(' L');
  }
  return {at,segment};
}

export function drawing(cat,p,style){
  const tab=cat===doubao, mono=style==='silhouette';
  const night=style==='nighttide',flat=style==='flat',solid=night||flat;
  const c=flat?cat.palette:night?{
    edge:tab?p.ink:'#9c7183',fur:tab?'#352831':'#e3c6c6',shadow:tab?'#533b48':'#b28994',
    mark:tab?'#d7a7bb':'#986076',pale:tab?'#765361':'#fae4dc',
    cream:tab?'#926776':'#f6e1dc',ear:'#a56f80',iris:tab?'#d6dc94':'#a8dafa',
    nose:'#f7a5a6',shine:white,whisker:tab?p.accent:'#fff4f1'
  }:{edge:p.ink,fur:p.paper,shadow:p.detail,mark:p.ink,pale:p.paper,
    cream:p.paper,ear:p.paper,iris:p.paper,nose:p.muted,shine:p.paper,whisker:p.ink};
  const dark=night?'#1c1321':c.edge;
  function coat(d,tone='fur',w=2.25,cut=false){
    return path(d,mono?white:solid?c[tone]:c.fur,mono?(cut?black:white):c.edge,w);
  }
  function line(d,w=1.9,tone='edge',cut=false){
    if(mono&&!cut)return '';
    return path(d,'none',mono?black:c[tone],w);
  }
  function shade(d,tone='shadow'){
    if(mono||(!solid&&tone!=='mark'))return '';
    return path(d,c[tone]);
  }
  function tuft(d) {return line(d,1.65,'shadow')}
  function mask(art,key){
    if(!mono)return art;
    return `<defs><mask id="${key}" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="360">${art}</mask></defs><rect width="360" height="360" fill="#17232e" mask="url(#${key})"/>`;
  }
  function head(x,y,s,angle=0,closed=0,yawn=0,back=false){
    const draw=art=>part('head',place(`<g transform="translate(-180 -180)">${art}</g>`,x,y,angle,s));
    const base=coat(cat.outline,'fur',4.8,true);
    if(back) return draw(base+shade(pair('M53 52 L112 92 L63 118 Z'),'shadow')+
       (tab?shade(pair('M108 105 Q142 127 132 169 Q124 133 108 105 Z M141 107 Q178 153 157 196 L152 151 Z M55 181 Q90 146 115 189 Q76 174 55 181 Z'),'mark'):'')+
       tuft(pair('M64 228 Q93 206 121 215 M99 260 L126 254 L116 272 L141 260 M81 125 Q99 130 109 146')));
    const eyeY=tab?185:168;
    const lid=pair(tab?'M90 181 Q117 210 151 192':'M94 165 Q125 195 155 172');
    const eyeColor=mono?black:flat&&!tab?'#333043':dark;
    const whiteDot=mono?white:c.shine;
    const eyes=closed>.88?path(lid,'none',eyeColor,8):
      `<g transform="translate(0 ${eyeY}) scale(1 ${n(1-closed)}) translate(0 -${eyeY})">`+
      path(pair(cat.eyes),mono?black:c.iris,eyeColor,4.9)+path(pair(cat.pupils),mono?white:eyeColor)+
      (tab?dot(127,179,6,whiteDot)+dot(234,179,6,whiteDot):dot(116,156,6,whiteDot)+dot(226,156,6,whiteDot)+dot(136,173,2.6,whiteDot)+dot(246,173,2.6,whiteDot))+'</g>';
    const m=tab?244:231;
    const opening=yawn>.01?place(path('M-27 0 C-22 24 -13 44 0 44 C13 44 22 24 27 0 Q0 7 -27 0 Z',mono?black:dark)+
        path('M-14 32 Q0 18 14 32 Q0 53 -14 32 Z',mono?white:c.nose),180,m,0,n(Math.sqrt(yawn))):'';
    return draw(base+(mono?'':part('ears',coat(pair(cat.ears),'ear',2.6)+shade(pair(cat.tufts),solid?'cream':'mark')+tuft(pair('M68 67 Q86 73 102 91 M78 76 L94 87')))+
      part('markings',(tab?tabby:ragdoll)(c,solid)+shade(pair(cat.brows),'mark')))+
      part('eyes',eyes)+part('muzzle',opening+path(cat.nose,mono?black:c.nose,mono?black:dark,3.7)+line(cat.mouth,4,'edge',true))+
      part('whiskers',path(pair(cat.whiskers),'none',mono?white:c.whisker,4.5)));
  }
  // Side profile has its own ear bases, cheek, visible iris and muzzle.
  function profile(x,y,a=0,closed=0,s=1){
    const outline=tab?'M-39 -7 L-49 -52 L-46 -48 L-46 -57 L-10 -32 Q16 -35 29 -15 L33 -7 Q43 -1 48 4 L44 14 L39 16 Q32 33 8 31 L4 36 L1 32 L-11 41 L-10 36 L-31 36 L-25 31 L-47 29 L-38 22 L-49 19 L-43 14 L-52 13 L-44 1 Z':
     'M-39 -14 Q-47 -46 -40 -48 Q-34 -53 -9 -34 Q21 -36 31 -13 L36 -4 Q50 1 48 9 L43 16 Q39 29 30 29 L30 33 Q21 38 3 37 L-3 41 L-5 37 Q-26 40 -35 31 L-32 28 Q-46 25 -50 12 L-46 12 Q-51 0 -39 -14 Z';
    const outer=coat('M-8 -24 L15 -46 L18 -23 L11 -11 Z','shadow',2)+coat(outline);
    const ear=shade('M-36 -16 L-39 -41 L-15 -27 Z','ear')+line('M-35 -14 L-39 -38 L-18 -26 M-29 -13 L-23 -21',1.6,'mark');
    const bars=tab?shade('M-4 -31 L-11 -13 L4 -30 Z M7 -30 L2 -16 L14 -27 Z M-34 -2 Q-13 -6 2 6 L-16 3 L-4 14 L-29 6 Z M-23 21 L-11 12 L1 11 L-7 19 Z','mark'):'';
    const eye=closed>.76?line('M7 -6 Q18 -1 26 -8',3,'edge',true):
      `<g transform="translate(0 -6) scale(1 ${n(1-closed)}) translate(0 6)">`+
      path(tab?'M4 -11 Q20 -19 27 -9 Q23 8 4 -11 Z':'M5 -11 Q16 -20 25 -11 Q23 7 5 -11 Z',mono?black:c.iris,mono?black:dark,1.9)+
      path('M17 -13 Q25 -14 23 -6 Q19 -3 17 -13 Z',mono?white:dark)+dot(19,-11,1.5,mono?white:c.shine)+'</g>';
    return part('profile',place(outer+ear+bars+
      shade('M-7 25 Q17 7 27 4 L44 5 L43 13 L37 16 Q28 36 6 29 L-9 32 Z','cream')+
      eye+path('M39 3 L49 4 L43 11 Z',mono?white:c.nose,mono?white:dark,1.2)+
      line('M43 11 Q40 16 32 15',1.4,'edge',true)+
      path('M25 9 L57 8 M25 12 L59 17 M26 15 L54 24','none',mono?white:c.whisker,1.4),x,y,a,s));
  }
  function tail(a,b,d,e,r=19){
    const tip=tab?.7:.83;
    const {segment,at}=brush([a,b,d,e],[r*.62,r*1.05,r*1.2,r*tip]);
    const cap=n(r*tip), tipArc=' A'+cap+' '+cap+' 0 0 0 ';
    const full='M'+segment(0,1,1,20)+tipArc+segment(1,0,-1,20)+' Q'+xy([2*a[0]-at(.07)[0],2*a[1]-at(.07)[1]])+' '+xy(at(0,1))+' Z';
    let art=coat(full,tab?'fur':'shadow',2.3,true);
    if(tab)for (const t of [.16,.35,.54,.73,.9]) {
      const band='M'+xy(at(t-.04,-.93))+' Q'+xy(at(t+.01,0))+' '+xy(at(t-.05,.93))+' L'+xy(at(t+.034,.93))+' Q'+xy(at(t+.10,0))+' '+xy(at(t+.04,-.93))+' Z';
      art+=shade(band,'mark');
    }
    art+=shade('M'+segment(.905,1,1,3)+tipArc+segment(1,.92,-1,3)+' Q'+xy(at(.86,0))+' '+xy(at(.905,1))+' Z',tab?'mark':'pale');
    return part('tail',art+line('M'+segment(.27,.72,.68,10),1.5,solid?'pale':'shadow'));
  }
  function paw(x,y,angle=0,s=1,pads=false){
    const base=coat('M-16 0 C-16 -12 -9 -13 -7 -13 Q0 -19 9 -13 Q18 -11 16 2 Q17 13 1 13 Q-16 13 -16 0 Z','cream',2.1,true);
    const toes=line('M-8 -12 L-7 -7 M6 -13 L6 -7',1.5,'shadow');
    const beans=pads?path('M-9 4 C-9 0 -4 -6 0 -5 Q10 -2 9 5 Q9 9 0 7 Q-8 9 -9 4 Z',mono?black:c.nose)+
       [-9,0,9].map(x=>dot(x,x?-6:-10,2.8,mono?black:c.nose)).join(''):'';
    return part('paw',place(base+toes+beans,x,y,angle,s));
  }
  return {head,profile,tail,paw,shade,line,tuft,coat,mask,c,tab,mono,solid};
}
