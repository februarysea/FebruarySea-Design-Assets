import { axon } from '../objects/axon.mjs';

function building(id,name,en,description,tags,draw,view={}) {
  return {id:'env-'+id, name,en,kind:'建筑',description,tags,
    render(palette) {
      const pen=axon(palette, {rise:.18,pitch:.32,depth:.65,span:290,...view});
      draw(pen);
      return pen.svg(name);
    }
  };
}

function house({block,face,line,ink,paper,detail,side,front,muted,dot}) {
  block(-3,-3,0,140,105,6);
  block(0,0,6,134,99,76);
  face([[134,0,82],[134,49.5,120],[134,99,82]],side);
  block(10,99,0,39,18,3);
  block(10,99,3,39,10,3);
  face([[16,99,6],[43,99,6],[43,99,57],[16,99,57]],paper);
  face([[19,99,6],[40,99,6],[40,99,54],[19,99,54]],front,1);
  for (let x=22;x<40;x+=3) line([[x,99,8],[x,99,52]],muted,.8);
  dot([35,99,30],1.65,ink);
  for(const [x,y,w] of [[58,99,25],[94,99,25],[134,14,30],[134,58,26]]) {
    const p=(u,z)=>[x===134?x:x+u,x===134?y+u:y,z];
    face([p(0,26),p(w,26),p(w,58),p(0,58)],paper,1.5);
    face([p(2,28),p(w-2,28),p(w-2,56),p(2,56)],side,1);
    line([p(w/2,28),p(w/2,56)],detail,1.2);
    line([p(2,47),p(w-2,47)],detail,1.1);
    if(x===134) block(134,y-1,24,3,w+2,2,{width:1.1});
    else block(x-1,99,24,w+2,3,2,{width:1.1});
  }
  face([[134,40,86],[134,59,86],[134,59,99],[134,40,99]],paper,1.3);
  for(let z=89;z<99;z+=3)line([[134,41,z],[134,58,z]],detail,.95);
  face([[142,-8,74],[142,49.5,117],[142,107,74],[142,107,79],[142,49.5,122],[142,-8,79]],side);
  face([[-8,107,74],[142,107,74],[142,107,79],[-8,107,79]],side);
  face([[-8,49.5,122],[142,49.5,122],[142,107,79],[-8,107,79]],front);
  for(let x=-2;x<142;x+=10)line([[x,50,121.6],[x,106,79.8]],muted,1);
  line([[-8,52,120.2],[142,52,120.2]],ink,1.2);
  block(21,61,102,14,14,30);
  block(19,59,132,18,18,4);
  face([[23,63,136],[33,63,136],[33,73,136],[23,73,136]],detail,1);
}

function office({block,face,line,ink,paper,detail,side,muted}) {
  block(-4,-4,0,112,90,5);
  block(2,2,5,100,78,30);
  for (let i=0;i<10;i++) {
    const x=3+10*i;
    face([[x,80,5],[x+9,80,5],[x+9,80,34],[x,80,34]],side,1.15);
  }
  for(let i=0;i<7;i++)line([[102,10*i+8,5],[102,10*i+8,34]]);
  block(31,80,5,41,13,2);
  block(31,80,28,41,13,2);
  for(let x of [32,70]) block(x,90,7,2,2,21,{width:1.15});
  block(0,0,35,104,82,145);
  for(let z=40;z<180;z+=20) {
    for(let i=0;i<6;i++){
      const x=5+i*16;
      face([[x,82,z],[x+14,82,z],[x+14,82,z+13],[x,82,z+13]],side,1.05,detail);
      line([[x,82,z+10],[x+14,82,z+10]],muted,.8);
    }
    for(let i=0;i<4;i++){
      const y=6+i*18;
      face([[104,y,z],[104,y+16,z],[104,y+16,z+13],[104,y,z+13]],paper,1.1,detail);
      line([[104,y,z+10],[104,y+16,z+10]],muted,.85);
    }
  }
  for(let x=20;x<104;x+=32)line([[x,82,35],[x,82,180]],ink,1.3);
  block(-1,-1,180,106,84,4);
  face([[3,3,184],[101,3,184],[101,79,184],[3,79,184]],side,1.1);
  block(10,11,184,44,29,17);
  block(8,9,201,48,33,2,{width:1.4});
  for (let x of [62,80]){
    block(x,45,184,14,21,7,{width:1.2});
    for(let j=4;j<20;j+=3)line([[x+2,45+j,191],[x+12,45+j,191]],detail,.85);
  }
}

function bridge({block,face,line,ink,detail,side,front,muted}) {
  const arc=(y,r)=>Array.from({length:49},(_,i)=>{
    const a=i*Math.PI/48;
    return [120-r*Math.cos(a),y,6+r*.73*Math.sin(a)];
  });
  const back=arc(0,91), near=arc(49,91);
  for(let j=0;j<48;j++)face([back[j],back[j+1],near[j+1],near[j]],side,.45,side);
  line(back,ink,1.7);
  for(let j=2;j<48;j+=3)line([back[j],near[j]],muted,.9);
  for(const x of [-4,209])block(x,-3,-2,35,56,7,{width:1.5});
  face([[240,0,5],[240,49,5],[240,49,86],[240,0,86]],side);
  face([[0,49,5],[29,49,5],...near,[211,49,5],[240,49,5],[240,49,86],[0,49,86]],front);
  const rim=arc(49,103);
  line(rim,detail,1.4);
  for(let j=0;j<=48;j+=3)line([near[j],rim[j]],detail,1);
  block(-3,-3,86,246,55,5);
  for(const y of [0,45]){
    for(let i=0;i<=12;i++)block(19.5*i,y,91,5,4,18,{width:1.25});
    block(-1,y-1,109,241,6,3,{width:1.5});
  }
}

function pavilion({block,face,line,ink,side,front,muted}) {
  block(-8,-8,0,117,117,6);
  block(-5,-5,6,111,111,5);
  block(22,109,0,58,14,5);
  block(22,106,5,58,8,5);
  for(const y of [5,88])for(const x of [5,88]){
    block(x-2,y-2,11,12,12,6);
    block(x,y,17,8,8,77);
    block(x-3,y-3,94,14,14,5,{width:1.55});
    for(let j=0;j<2;j++)block(x-5-j*4,y-5-j*4,99+j*4,18+j*8,18+j*8,4,{width:1.3});
  }
  block(0,0,107,101,101,4);
  const roof=(x,y,u)=>[x+(50.5-x)*u,y+(50.5-y)*u, 114-7*Math.sin(Math.PI*u)+49*u*u];
  for(const [[a,b],[c,d]] of [[[-19,-19],[120,-19]],[[-19,120],[-19,-19]],[[120,-19],[120,120]],[[120,120],[-19,120]]]) {
    const curve=(s)=>Array.from({length:16},(_,i)=>roof(a+s*(c-a),b+s*(d-b),i/15));
    face([[a,b,109],[c,d,109],[c,d,114],[a,b,114]],side);
    face([...curve(0),...curve(1).reverse()],a===c?side:front);
    for(let i=1;i<14;i++)line(curve(i/14),muted,1);
    line(curve(0),ink,2);
  }
  block(45,45,160,11,11,5);
  block(46,46,165,9,9,9);
}

function nature(id,name,en,description,tags,draw) {
  return {id:'env-'+id,name,en,description,tags,kind:'自然',render(palette){
    const {ink,paper,detail,muted}=palette;
    const layers=[];
    const path=(d,fill=paper,w=1.9,c=ink)=>layers.push('<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'"/>');
    const line=(d,w=1,c=detail)=>path(d,'none',w,c);
    draw({path,line,paper,ink,detail,muted,tint:axon(palette).tint});
    return '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+name+'">'+layers.join('')+'</svg>';
  }};
}
const point=(x,y)=>Math.round(x*10)/10+' '+Math.round(y*10)/10;
function pine({path,line,paper,muted,tint}){
  path('M158 327Q173 322 174 296L178 137H183L187 294Q188 315 202 324L185 322L184 327L178 323Z');
  line('M177 316L181 262M190 320Q182 309 184 287M180 322L182 304');
  for(let i=0;i<7;i++){
    const y=270-31*i, r=107-11*i, x=179+3*Math.sin(i*2);
    const top=i===6?30:y-65;
    const layers=i===6?4:5;
    const edge=(s,sign)=>{
      const k=s/layers;
      const dx=sign*r*Math.pow(k,1.32);
      return [x+dx,top+(y-top)*k+1.6*Math.sin(i*s+sign*s)];
    };
    let d='M'+point(x,top);
    for(let s=1;s<=layers;s++){
      const [u,v]=edge(s,-1);
      d+='L'+point(u,v);
      if(s<layers)d+='l'+point(1.8*s*r/87,-.4);
    }
    const n=Math.floor(r/6);
    for(let j=1;j<n;j++){
      const t=j/n, a=Math.PI*t;
      const dx=x-r+2*r*t, dy=y+13*Math.sin(a)+2.7*Math.cos(i+3*j);
      d+='L'+point(dx-4,dy-(j===1?0:6))+'L'+point(dx,dy+1);
    }
    d+='L'+point(...edge(layers,1));
    for(let s=layers-1;s>=1;s--){
      const [u,v]=edge(s,1);
      d+='L'+point(u-1.65*s*r/88,v-.4)+'L'+point(u,v);
    }
    path(d+'Z',i%2?tint(.023):paper,1.8);
    for (const k of [-.65,-.43,-.18,.13,.39,.65]) {
      const xx=x+k*r, yy=y+1-10*Math.abs(k)+Math.sin(i*k*6)*2;
      const bend=point(x+k*r*.6,yy-5);
      line('M'+point(x+k*r*.3,yy-(i===6?16:21))+'Q'+bend+' '+point(xx,yy),1.1);
      line('M'+point(xx-k*9,yy-4)+'l'+point(k*4,5),.95,muted);
    }
  }
}
function oak({path,line,tint,detail,muted}){
  function tuft(x,y,r,seed,t){
    const pts=[];
    for(let i=0;i<54;i++){
      const a=i*Math.PI/27;
      const v=r*(1+.09*Math.sin(7*a+seed)+.05*Math.cos(11*a+seed)+.045*Math.sin(i*12.45+seed));
      pts.push(point(x+v*Math.sin(a),y+.88*v*Math.cos(a)));
    }
    path('M'+pts.join('L')+'Z',tint(t),1.75);
    for(let i=0;i<8;i++){
      const a=i*2.4+seed,b=.36+.32*Math.sin(i*3.8);
      line('M'+point(x+r*b*Math.sin(a),y+r*b*Math.cos(a))+'q3 5 7 1l3 2 3 -4',1,i%3?detail:muted);
    }
  }
  tuft(112,166,59,1,.06);tuft(236,162,63,2,.067);tuft(177,176,50,3,.11);
  path('M143 320Q169 306 165 252Q165 224 140 205L94 169L115 180L111 155L125 181L160 205L142 142L157 171L179 126L166 179L176 210L203 181L208 138L213 176L262 144L231 178L255 174L217 192Q184 213 186 239Q188 294 199 308L214 318L191 314L195 324L178 317Z');
  line('M155 315Q173 301 170 266M176 314Q182 288 180 271M185 310L194 314M172 276Q173 237 161 223M183 234Q186 207 211 193M176 237L174 218M133 195L150 205M173 304L176 279');
  tuft(102,120,49,6,.03);tuft(243,110,55,4,.024);tuft(170,94,60,1,0);tuft(159,145,44,4,0);
}
function mountain({path,line,paper,tint}){
  path('M24 244L63 197L81 165L107 144L124 167L154 127L170 98L184 74L204 106L212 111L236 151L253 135L279 173L287 194L330 238L291 252L256 264L199 257L161 281L126 266L87 270Z',tint(.065));
  path('M24 244L63 197L81 165L107 144L95 173L102 189L80 206L62 239L52 252Z',paper,1.4);
  path('M65 257L99 194L124 167L154 127L170 98L184 74L178 114L186 132L167 182L173 198L139 225L126 266L87 270Z',paper,1.7);
  path('M161 281L175 251L195 220L211 182L253 135L240 180L244 195L216 233L199 257Z',paper,1.65);
  line('M184 74L193 115L205 129L217 172M183 128L199 159L207 186M178 150L183 180L198 208M169 201L186 223L181 232M135 254L163 225L174 215M251 143L262 189L286 223L291 252M243 193L256 208L263 236M237 208L241 235L252 260M222 228L234 245M262 172L273 199L312 235M106 155L113 175M85 173L77 191L58 212M113 239L90 257M90 231L119 185L125 182L132 170M122 230L136 208L140 190L154 174L172 121M156 143L146 163M156 266L165 244M199 245L208 221L215 214L230 182M88 218L112 192M47 236L69 208M288 214L308 232',1.1);
  line('M133 156L148 148L151 158L164 136L169 141L181 121L195 144L199 130L221 150L220 139L236 151M222 171L232 169L245 157L254 166L262 162L273 181',1.35);
}
function rock({path,line,paper,tint}){
  path('M34 204L58 148L101 109L149 88L212 98L283 144L311 176L322 228L292 251L219 271L142 257L105 266L50 242Z',tint(.045));
  path('M58 148L101 109L149 88L212 98L257 128L213 156L153 164L81 153Z',paper,1.45);
  path('M257 128L283 144L311 176L322 228L292 251L219 271L239 233L247 190L213 156Z',tint(.11),1.6);
  path('M34 204L58 148L81 153L127 182L116 221L142 257L105 266L50 242Z',paper,1.45);
  line('M149 88L176 113L217 122L257 128M176 113L153 128L146 150L153 164L127 182M81 153L116 140L145 141M101 109L108 121L139 115M212 98L217 122L213 156L202 183L209 213L199 232L219 271M116 221L172 212L193 236M50 242L61 202L86 174L81 153M60 203L103 213L110 221M108 261L105 243L116 221M267 155L247 189L284 186L311 176M284 186L299 224L292 251M239 233L267 238L299 224M136 211L153 194L161 177M156 224L182 239L187 255M247 172L270 144M92 166L114 181L110 199M51 197L63 167M187 147L211 137',1.2);
  for(let i=0;i<6;i++)line('M'+point(252+4*i,200)+'l-6 23',.9);
}

export const assets=[
  nature('pine','松树','Pine tree','尖塔状树冠与逐层舒展的针叶枝条。',['针叶树','树干','枝条','常绿树'],pine),
  nature('oak','阔叶树','Broadleaf tree','分叉的树干、裸露的树根与多簇圆形树冠。',['树木','树冠','树根','树枝'],oak),
  nature('mountain','山峰','Mountain range','带雪线的主峰与两侧山脊。',['山脉','山岭','雪峰','山体'],mountain),
  nature('rock','岩石','Rock','不规则的岩块，带棱面与天然裂隙。',['石块','石头','岩块','岩面'],rock),
  building('house','坡屋顶住宅','Gable-roof house','双坡屋面、烟囱及室外入户踏步。',['住宅','房子','窗户','烟囱','屋顶'],house),
  building('office','办公楼','Office building','七层标准开间、首层门廊与屋顶机房。',['写字楼','大厦','楼房','外墙'],office),
  building('bridge','拱桥','Arch bridge','带拱券、栏杆与桥台的单孔桥。',['石桥','桥梁','桥洞','栏杆'],bridge,{rise:.11,depth:.58,pitch:.34,span:310}),
  building('pavilion','凉亭','Pavilion','四柱方亭，带台基、挑檐与攒尖屋顶。',['亭子','方亭','庭院','屋檐'],pavilion),
];
