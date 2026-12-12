// Environment additions keep the same paper / ink roles as the first eight.
// "gap" is a cutout in the stencil. Repeated windows stay editable paths.
import {buildings} from './buildings.mjs';
import {outdoors} from './outdoors.mjs';

const colors={
  stone:['#f9edd3',.025],shade:['#c5c0b1',.13],light:['#fff8e8',0],
  slate:['#52667c',.19],dark:['#304356',.32],sun:['#f8c057',.09],
  ochre:['#d88845',.14],brick:['#dd755b',.09],red:['#9e4b42',.19],
  pink:['#f6b6ad',.07],sand:['#eabe85',.09],soil:['#925d48',.21],
  lime:['#c2d77d',.04],grass:['#7eaf72',.09],moss:['#478472',.17],
  pine:['#22595a',.28],foam:['#d1f1df',.02],teal:['#50afa3',.13],
  blue:['#457ca3',.18],sky:['#96d3d9',.07],water:['#66b9cc',.09],
  glass:['#325569',.24],gap:['#fff3d5',0],gold:['#ffe187',.05]
};
function colorMix(a,b,t){
  return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
}
function colorsFor(p,style) {
  const mono=style==='silhouette', flat=style==='flat',night=style==='nighttide';
  const c={mono,flat,night};
  for(const [k,[rgb,t]] of Object.entries(colors)){
    c[k]=mono?(['glass','gap'].includes(k)?'#000000':'#ffffff'):flat?rgb:
      night&&['gold','sun'].includes(k)?p.accent:colorMix(p.paper,p.ink,t*(night?1.12:.7));
  }
  c.ink=mono?'#ffffff':flat?'#233349':p.ink;
  c.fine=mono?c.ink:flat?'#405469':p.detail;
  c.cut=mono?'#000000':c.fine;
  c.highlight=mono?c.ink:flat?'#fffdeb':p.accent;
  return c;
}
function entry(kind,slug,name,en,description,tags,draw,anim) {
  const id=(kind==='建筑'?'arch-':'nature-')+slug;
  return {kind,id,name,en,description,tags:tags.split(' '),
    ...anim&&{durationMs:anim[0],poster:anim[1],frames:anim[2].map(([phase,label])=>({phase,label}))},
    render(palette,style='line',phase=anim?.[1]??0) {
      const c=colorsFor(palette,style);
      let svg=draw(c,name,phase-Math.floor(phase));
      if(c.mono) {
        const start=svg.indexOf('>')+1;
        svg=svg.slice(0,start)+'<defs><mask id="'+id+'-stencil" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="360">'+svg.slice(start,-6)+'</mask></defs>'+
          '<rect width="360" height="360" fill="#17232e" mask="url(#'+id+'-stencil)"/></svg>';
      }
      return svg;
    }
  };
}
export const assets=[
  ...buildings.map(v=>entry('建筑',...v)),
  ...outdoors.map(v=>entry('自然',...v))
];
