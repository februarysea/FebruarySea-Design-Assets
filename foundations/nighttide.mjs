// Colors from the site's Training, Intro, Token usage, Gallery, Contacts,
// Friends and Pets cards. Asset kinds without their own card borrow a family.
const families = {
  training: ['#f4f2ed','#bcb5b9','#888188','#fda4af','#f43f5e'],
  research: ['#67d7e4','#39afc2','#27616a','#b5fff5','#06b6d4'],
  network:  ['#06b6d4','#39afc2','#23616b','#b5fff5','#06b6d4'],
  usage:    ['#7eefdf','#00b8a8','#225951','#b5fff5','#00e5d4'],
  life:     ['#00b8aa','#00e5d4','#174843','#00fff0','#00e5d4'],
  gallery:  ['#a5c5d8','#87aaba','#577181','#d0e5f2','#426071'],
  links:    ['#b99064','#a98058','#826241','#e2bc90','#946b43'],
  pets:     ['#d7a7bb','#987989','#886374','#ebc2d3','#886374'],
  contacts: ['#d9cde5','#b99cd9','#8663a1','#d8b4fe','#a855f7'],
  pulse:    ['#f43f5e','#fb7185','#832c3a','#f43f5e','#f43f5e']
};
const roles = {
  人物:['training','Figure'], 动作:['training','Training'],
  物件:['gallery','Objects'], 自然:['gallery','Nature'], 建筑:['links','Architecture'],
  科研:['research','Research'], 图解:['usage','Diagrams'],
  界面:['contacts','Interface'], 特效:['usage','Effects'], 宠物:['pets','Pets'],
  游戏:['contacts','Games'], 装饰:['usage','Decoration'],
  'site-cat':['pets','Pets'], 'site-cards':['links','Friends'], 'site-offices':['links','Links'],
  'site-network':['network','Welcome'], 'site-life':['life','Game of Life'], 'site-pulse':['pulse','Status']
};
export function nighttidePalette(item) {
  const [family,label]=roles[item.id]??roles[item.kind];
  const [ink,detail,muted,accent,border]=families[family];
  return {paper:'#050505',ink,detail,muted,accent,border,label};
}

function lines(name) {
  if(name.length<=29)return [name];
  const spaces=Array.from(name.matchAll(/ /g),m=>m.index);
  if(!spaces.length)return [name];
  const split=spaces.reduce((best,i)=>Math.abs(i-name.length/2)<Math.abs(best-name.length/2)?i:best);
  return [name.slice(0,split),name.slice(split+1)];
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

// The 30 cells echo the Training log. They show elapsed loop time, not activity data.
function progress(phase,p) {
  const cells=Array.from({length:30},(_,i)=>{
    const fill=i<Math.round(phase*30)?p.accent:p.muted;
    return `<rect x="${20+i*9}" y="331" width="7" height="8" rx="1" fill="${fill}" fill-opacity="${fill===p.accent?1:.27}"/>`;
  });
  return `<g data-layer="progress">${cells.join('')}<text x="340" y="339" text-anchor="end" font-size="12" fill="${p.accent}">${Math.round(phase*1000)/10}%</text></g>`;
}

export function nighttideCard(svg,item,p,phase) {
  const header=svg.match(/^<svg\b[^>]*>/)[0];
  const [x,y,w,h]=header.match(/viewBox="([^"]+)"/)[1].trim().split(/[ ,]+/).map(Number);
  const title=lines(item.en);
  const font=Math.min(18,Math.floor(505/Math.max(...title.map(line=>line.length))));
  const moving=phase!=null&&!item.isometric;
  const top=title.length===2?78:57, bottom=moving?325:351;
  const scale=+((bottom-top)/Math.max(w,h)).toFixed(6);
  const transform=`translate(180 ${(top+bottom)/2}) scale(${scale}) translate(${-x-w/2} ${-y-h/2})`;
  const card=`<g data-layer="website-card" font-family="Menlo, Monaco, monospace">
    <rect x=".65" y=".65" width="358.7" height="358.7" rx="10" stroke="${p.border}" stroke-width="1.3" fill="${p.paper}"/>
    <text x="20" y="26" font-size="13" fill="${p.accent}">${p.label}</text>
    ${item.number?`<text x="340" y="26" font-size="13" text-anchor="end" fill="${p.detail}">#${String(item.number).padStart(3,'0')}</text>`:''}
    ${title.map((s,i)=>`<text x="20" y="${50+i*20}" font-size="${font}" font-weight="bold" fill="#f4f2ed">${escape(s)}</text>`).join('')}
    ${moving?progress(phase,p):''}
  </g>`;
  // Keep the original metadata and accessible title at the document root.
  const body=svg.slice(header.length,-6);
  const meta=body.match(/^(?:<(metadata|title)>[\s\S]*?<\/\1>\s*)*/)[0];
  return header.replace(/viewBox="[^"]+"/,'viewBox="0 0 360 360"')+meta+card+
    `<g data-layer="artwork" transform="${transform}">${body.slice(meta.length)}</g></svg>`;
}
