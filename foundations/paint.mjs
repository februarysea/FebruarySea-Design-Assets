// Colour separations for the library's own SVG renderers. The H2 renderer already
// resolves depth per pose. Preserve that order and keep every original data-part.
const BLACK='#17232e', ON='#ffffff', OFF='#000000', NONE='none';
const PAPER='#faf9f5', INK='#222421', DIM='#525651', LIGHT='#90958e', MARK='#e05432';
const coral='#ed6348', gold='#f6bb54', teal='#177e83', navy='#203953', sky='#79c4d0', cream='#fff2cf';
const body=/^(?:left-|right-|head$|torso|neck$|hair$|ear$|shorts|anatomy-|face-profile|waistband)/;
const tags=/<(?:path|circle|ellipse|rect)\b[^>]*\/>/g;
const attrs=/\s(?:fill|stroke|stroke-width)="[^"]*"/g;
const round=n=>Math.round(n*100)/100;

function read(node,i) {
  return {
    i, part:node.match(/ data-part="([^"]+)"/)?.[1]??'',
    f:node.match(/\sfill="([^"]+)"/)?.[1]??NONE,
    s:node.match(/\sstroke="([^"]+)"/)?.[1]??INK,
    w:Number(node.match(/\sstroke-width="([^"]+)"/)?.[1]??2.4),
  };
}

function tint(node,[fill,stroke=NONE,width=0]) {
  return node.replace(attrs,'').slice(0,-2)+' fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+round(width)+'"/>';
}

// The original haircut is a line. Recover the cap in the local coordinate frame
// given by its temple and crown, including horizontal and inverted poses.
function hairCap(svg) {
  const pairs=d=>Array.from(d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g),m=>[+m[1],+m[2]]);
  const hair=pairs(svg.match(/data-part="hair" d="([^"]+)"/)?.[1]??'');
  const head=pairs(svg.match(/data-part="head" d="([^"]+)"/)?.[1]??'');
  if(!head.length||hair.length<3)return '';
  const ux=hair[2][0]-hair[1][0],uy=hair[2][1]-hair[1][1];
  if(Math.hypot(ux,uy)<.05)return '';
  const dot=([x,y])=>x*ux+y*uy;
  const dots=head.map(dot), hi=Math.max(...dots),lo=Math.min(...dots);
  const lateral=([x,y])=>-uy*x+ux*y;
  const across=head.map(lateral), right=Math.max(...across),left=Math.min(...across);
  const profile=pairs(svg.match(/data-part="face-profile" d="([^"]+)"/)?.[1]??'');
  const yaw=profile.length>1?(lateral(profile[1])-left)/(right-left)-.5:0;
  const side=Math.min(1,Math.abs(yaw)*3);
  const horizontal=p=>(lateral(p)-left)/(right-left);
  const towardFace=p=>yaw>0?horizontal(p):1-horizontal(p);
  const depth=p=>(hi-dot(p))/(hi-lo);
  // Intersect the original convex head with the crown and a tapered temple.
  const trim=(points,plane)=>{
    const out=[];
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length],da=plane(a),db=plane(b);
      if(da>=0)out.push(a);
      if((da<0)!==(db<0))out.push(a.map((v,k)=>v+(b[k]-v)*da/(da-db)));
    }
    return out;
  };
  const cut=p=>.29+side*.04*(.5-towardFace(p))-depth(p);
  const top=trim(head,cut);
  const temple=trim(trim(head,p=>.29+.2*side-depth(p)),p=>.14+.38*side-towardFace(p)-.48*depth(p));
  const d=[top,temple].filter(line=>line.length>2).map(line=>
    'M'+line.map(p=>p.map(round).join(',')).join('L')+'Z'
  ).join('');
  return d?'<path data-part="hair-cap" d="'+d+'" fill="'+BLACK+'" stroke="none"/>':'';
}

function athlete({part:p,f,s,w},mono){
  const face=f!==NONE, stroke=s!==NONE;
  if(/^floor|^support-floor/.test(p))return [NONE,NONE];
  if(mono){
    if(body.test(p))return [face?ON:NONE,NONE];
    if(/(?:ring|seam|outline|edge-far)|-hub$/.test(p))return [face?OFF:NONE,stroke?OFF:NONE,1.85];
    if(/inner$/.test(p))return [NONE,NONE];
    return [face?ON:NONE,stroke?ON:NONE,Math.max(w,1.7)];
  }
  if(body.test(p)){
    const shoes=/-shoe|-sole|-laces/.test(p);
    const fabric=/shorts|waistband/.test(p);
    const anatomy=/anatomy-|quadriceps|biceps|triceps|deltoid|calf|shin|tendon|crease|finger/.test(p);
    const skin=p==='neck'?'#cc7952':'#edab78';
    const fill=shoes?coral:fabric?'#1b6975':skin;
    if(p==='hair')return [NONE,NONE];
    const edge=shoes?(/sole|laces/.test(p)?cream:'#923648'):fabric?(/hem|waist/.test(p)?'#7dd7cf':navy):
      anatomy?'#c87850':/ear|face/.test(p)?'#774334':'#904934';
    return [face?fill:NONE,stroke?edge:NONE,anatomy?w*.63:w*.83];
  }
  const surface=/-top$/.test(p)?'#91d3cb':/-front$/.test(p)?'#439f9f':'#247480';
  const fill=/^box-/.test(p)?surface:/^pad-|^bench-/.test(p)?(/-top|bench-pad/.test(p)?'#457c9e':'#2b5371'):
    /hub|cap|pivot/.test(p)?gold:/ball-/.test(p)?'#41b0a1':
    /plate|dumbbell|kettlebell/.test(p)?(/face|body/.test(p)?'#405e85':navy):
    /sandbag/.test(p)?'#e88e42':teal;
  const edge=/ring|seam/.test(p)?sky:/band|cable|rope|grip/.test(p)?coral:navy;
  return [face?fill:NONE,stroke?edge:NONE,w>2?w:w*.87];
}

// The axonometric renderer writes faces in construction order. A material
// consists of the sunlit plane, the front plane and the receding plane.
const wood=['#f7ca76','#e39b52','#ba6640'], steel=['#b3dde1','#78a9ba','#42718c'];
const sea=['#7ad9ca','#38aaa0','#19757c'], clay=['#ffb66b','#ec714a','#b84a3d'];
const stone=['#f6deae','#e4b782','#bd8062'], midnight=['#688bac','#426487','#243e60'];
const natural={
  'env-pine':['#a9613e','#1e6964','#207d6b','#298f77','#37a080','#4cb286','#60bd8e','#83ca8d'],
  'env-oak':['#348359','#419465','#287157','#ae6243','#63ad6a','#79bf72','#a4ce72','#8fc564'],
  'env-mountain':['#426687','#94c4cf','#a9dde0','#68a5bd'],
  'env-rock':['#b88c71','#efd1a7','#85695c','#d9aa84']
};
function material(id,i) {
  switch(id){
    case 'obj-cube':return sea;
    case 'obj-step':return i===23?midnight:i>=18?sea:steel;
    case 'obj-stairs':return i<20?steel:midnight;
    case 'obj-desk':return i>=27?wood:midnight;
    case 'obj-chair':return i===31?wood:clay;
    case 'obj-book':return i>=3&&i<=13||i===21?[cream,'#f7ddb3','#cfa978']:sea;
    case 'obj-laptop':return i>=21?midnight:steel;
    case 'obj-door':return i>=13?wood:steel;
    case 'obj-ladder':return i>=30&&i<46?steel:wood;
    case 'obj-crate':return i<6?midnight:steel;
    case 'env-house':return i>=55&&i<=73?clay:i>=13&&i<22?wood:stone;
    case 'env-office':return i<16?midnight:steel;
    case 'env-bridge':return i>=91?sea:stone;
    case 'env-pavilion':return i>=75&&i<=138?midnight:i>=12?clay:stone;
    default:return steel;
  }
}

function solid(id,{i,f,s,w},layer,mono) {
  const front=f==='#f3f2ee',side=f==='#e4e3df';
  const isFace=f!==NONE, isLine=s!==NONE;
  const window=id==='env-house'&&[23,30,37,44,50].includes(i)||
    id==='env-office'&&(i>=6&&i<16||i>=38&&i<178&&i%2===0);
  if(mono){
    if(window)return [OFF,NONE];
    if(id==='env-house'&&i>=15&&i<=20)return [NONE,NONE];
    if(id==='env-mountain'&&i>3 || id==='env-rock'&&i===4)return [NONE,OFF,1.8];
    if(natural[id])return [isFace?ON:NONE,NONE];
    if(id==='obj-laptop'){
      if(i===9||i===98||i>=21&&i<98)return [OFF,NONE];
      if(i>=10&&i<=20)return [isFace?ON:NONE,isLine?ON:NONE,2.2];
    }
    if(id==='obj-door'&&[16,18].includes(i)||id==='obj-book'&&i===21||
       id==='obj-crate'&&[27,30,32,43].includes(i)||id==='obj-step'&&i===23)
      return [OFF,NONE];
    if(id==='obj-cube'&&i===0||id==='obj-stairs'&&i<20&&i%4===2||
       id==='obj-chair'&&i===31||id==='obj-desk'&&i===41||
       id==='obj-book'&&i===16||id==='obj-crate'&&i===5||
       id==='env-pavilion'&&[108,124].includes(i)||id==='env-house'&&i===57)
      return [ON,OFF,2.6];
    if(id==='obj-desk'&&i===36)return [ON,OFF,2.6];
    if(id==='obj-stairs'&&i<20&&i%4===3)return [NONE,NONE];
    if(id==='obj-ladder'&&i>=30&&i<46&&!isFace)return [NONE,OFF,1.8];
    if(s===MARK&&id!=='obj-stairs' || id==='env-bridge'&&i===73)return [NONE,OFF,Math.max(2.6,w)];
    if(id==='obj-cube'&&i===9)return [OFF,NONE];
    if(id==='obj-book'&&i>=6&&i<=13)return [NONE,OFF,1.3];
    if(id==='env-house'&&i===14)return [OFF,NONE];
    return [isFace?ON:NONE,isLine?ON:NONE,w];
  }
  if(natural[id]){
    const leaf=id==='env-oak'||id==='env-pine';
    return [isFace?natural[id][layer]:NONE,leaf?(layer===0&&id==='env-pine'||layer===3&&id==='env-oak'?'#713e2f':'#245c52'):'#33495f',w*.63];
  }
  const [top,near,far]=material(id,i);
  let fill=front?near:side?far:f===MARK?coral:f===INK||f===DIM?navy:top;
  let edge=s===MARK?coral:s===PAPER?'#587f93':s===LIGHT?far:navy;
  if(window)fill=id==='env-office'?(side?'#2d6986':'#214d6d'):'#42748b';
  if(id==='env-office'&&i>=38&&i<178)edge=isFace?navy:'#72b6c5';
  if(id==='env-pavilion'&&i>74&&s===LIGHT||id==='env-house'&&i>57&&s===LIGHT)edge=top;
  if(id==='obj-chair'&&s===MARK||id==='obj-book'&&(s===MARK||f===MARK))edge=coral;
  if(id==='obj-laptop'){
    if(i===9)fill='#e8f8f4';
    if(i>=15&&i<19)fill=teal;
    if(i===98)fill='#8bb7cc';
  }
  if(id==='obj-step'&&i>=24)edge='#86b8ca';
  if(id==='obj-door'&&i===20)fill=cream;
  return [isFace?fill:NONE,isLine?edge:NONE,w>3?w:w*.68];
}

function research(id,{i,f,s,w},layer,mono){
  const filled=f!==NONE;
  if(id==='sci-surface'){
    if(filled){
      if(mono)return [ON,OFF,1.15];
      const u=Math.floor(layer/16),v=layer%16;
      const z=((u-7.5)**2-(v-7.5)**2)/56;
      return [z>.4?gold:z>.13?'#f9d780':z>-.2?'#7fd7c8':z>-.5?'#4fb2b1':'#23899a',navy,.84];
    }
    return [NONE,mono?ON:s===MARK?coral:navy,Math.max(1.65,w*1.14)];
  }
  if(id==='sci-tetrahedron'){
    if(i%4===3&&i<8||i>=9&&i%4===1)return [NONE,mono?OFF:cream,3.4];
    if(filled)return [mono?ON:i===8?coral:sky,mono&&i!==8?OFF:mono?ON:navy,2.2];
    return [NONE,mono?ON:s===PAPER?teal:navy,w];
  }
  if(id==='sci-sine'){
    if(mono&&i===0)return [NONE,NONE];
    return [filled?(mono?ON:coral):NONE,mono?ON:i===4?teal:i>=5?coral:i===0?sky:navy,i===4?5.2:w*1.4];
  }
  if(filled)return [mono?(f===MARK?OFF:ON):i<=6?gold:i<12?sky:f===MARK?cream:coral,mono||s===NONE?NONE:navy,1.65];
  return [NONE,mono?ON:i===0?teal:navy,i===0?1.9:2.6];
}

function diagram(id,{i,f,s,w},mono) {
  const main=mono?ON:teal, tip=mono?ON:coral;
  if(id==='dia-callout'){
    if(i===1)return [mono?ON:'#b4ede3',mono?ON:teal,4];
    if(i===2)return [mono?ON:cream,main,3.6];
    if(i===3)return [mono?OFF:coral];
  }
  if(id==='dia-trajectory'&&i===0||id==='dia-axes'&&i===3)
    return [NONE,mono?ON:'#7297ae',2];
  return [f===NONE?NONE:f===MARK?tip:mono?ON:gold,s===NONE?NONE:s===MARK?tip:main,
    i===0||id==='dia-trajectory'&&i===1?5:Math.max(w*1.4,2.4)];
}

function ui(id,{i,f,s,w},mono) {
  const solid=mono?ON:navy, light=mono?OFF:cream, red=mono?ON:coral;
  if(id==='ui-health'){
    if(i===0||i===9)return [solid,solid,2.6];
    if(i===10)return [mono?OFF:coral];
    if(i===11)return [NONE,mono?ON:cream,3];
    return i<6?[mono?OFF:gold]:[mono?ON:'#39556e',mono?OFF:'#708698',1.75];
  }
  if(id==='ui-dialogue'){
    if(i===0)return [solid,solid,2];
    if(i===1)return [light,NONE];
    return i===2?[NONE,red,6]:[red];
  }
  if(id==='ui-item-slot'){
    if(i===0)return [solid,solid,2];
    if(i===1)return [mono?OFF:'#276976'];
    if(i===2||i===3)return [NONE,i===2?mono?ON:gold:red,4.5];
    if(i===4)return [mono?ON:'#cf7b42',solid,2];
    if(i===5)return [NONE,mono?OFF:'#854633',1.6];
    if(i===6||i===8)return [mono?ON:'#b2ecdf',mono?OFF:navy,2.5];
    if(i===7)return [mono?OFF:coral];
    if(i===12)return [mono?ON:cream];
    return [NONE,i===9?mono?OFF:'#6ba3b3':mono?ON:cream,3];
  }
  if(i===0)return [solid,solid,2];
  if(i===1)return [light,NONE];
  if(i===86)return [NONE,mono?ON:sky,2];
  if(i===87)return [red,red,2];
  if(i===88)return [mono?ON:sky,solid,2];
  if(i===89)return [mono?OFF:teal];
  if(i===90)return [NONE,light,2.4];
  if(i===91)return [light,solid,3];
  if(i===92)return [solid];
  return [f===NONE?NONE:f===MARK?red:solid,s===NONE?NONE:s===MARK?red:solid,w*1.4];
}

function effect(id,{i,f,s},mono) {
  if(id==='fx-sound'){
    if(i===9)return [mono?ON:coral];
    return [NONE,mono?ON:i===8?gold:i===10?sky:[navy,teal,'#26aaa2',sky][i%4],i>=8?4:8];
  }
  if(id==='fx-ripple'){
    if(i===0)return [mono?ON:'#318cbe'];
    if(i===1)return [NONE,mono?OFF:'#b4edf4',3.6];
    return [NONE,mono?ON:[teal,'#2e85ae','#50a7c8','#7dcdd2',coral][i-2],i===2?6:4];
  }
  if(id==='fx-speed'){
    if(i===5)return [NONE,mono?ON:teal,2.7];
    return [mono?ON:i===6?coral:i%2?navy:'#4299b0',mono?ON:i===6?coral:i%2?navy:'#4299b0',2];
  }
  if(i<2)return [NONE,mono?ON:coral,3];
  const fill=mono?(i===3?OFF:ON):f===MARK?coral:f===INK?teal:gold;
  return [fill,s===NONE?NONE:mono?ON:gold,3];
}

// The knockout artwork is a luminance stencil. White and black are never
// painted onto the page. All visible pixels use the same monochrome ink.
function stencil(svg,id) {
  const [_,open,content]=svg.match(/^(<svg\b[^>]*>(?:<(?:title|metadata)\b[^>]*>[^<]*<\/(?:title|metadata)>)*)([\s\S]*)<\/svg>\s*$/);
  const [x,y,w,h]=open.match(/viewBox="([^"]+)"/)[1].split(/[ ,]+/);
  let hash=2166136261;
  for(let i=0;i<content.length;i++)hash=Math.imul(hash^content.charCodeAt(i),16777619);
  const key='fsa-'+id+'-'+(hash>>>0).toString(36);
  const bounds='x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"';
  return open+'<defs><mask id="'+key+'" maskUnits="userSpaceOnUse" '+bounds+'>'+
    content+'</mask></defs><rect '+bounds+' fill="'+BLACK+'" mask="url(#'+key+')"/></svg>';
}

export function paint(svg,item,mode){
  if(item.site===true||!['flat','silhouette'].includes(mode))return svg;
  const mono=mode==='silhouette';
  const human=item.kind==='人物'||item.kind==='动作';
  const cap=human&&!mono?hairCap(svg):'';
  let idx=0,layer=-1;
  const out=svg.replace(tags,node=>{
    const info=read(node,idx++);
    if(info.f!==NONE)layer++;
    const colors=human?athlete(info,mono):
      item.kind==='科研'?research(item.id,info,layer,mono):
      item.kind==='图解'?diagram(item.id,info,mono):
      item.kind==='界面'?ui(item.id,info,mono):
      item.kind==='特效'?effect(item.id,info,mono):
      solid(item.id,info,layer,mono);
    return tint(node,colors)+(info.part==='head'?cap:'');
  });
  if(!mono)return out;
  const mask=out.replace(/<g\b[^>]*>/g,tag=>tag.replace(attrs,''));
  return mask.includes(OFF)?stencil(mask,item.id):mask.replaceAll(ON,BLACK);
}
