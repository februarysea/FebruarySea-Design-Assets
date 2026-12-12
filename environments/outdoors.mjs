// Small outdoor studies on a shared 360-unit board. Curved forms use paths,
// with leaves and petals oriented by endpoints, never by raster transforms.
const tau=Math.PI*2;
const f=x=>Math.round(x*100)/100;
const pt=(x,y)=>f(x)+' '+f(y);
const polar=(x,y,r,a)=>pt(x+r*Math.cos(a),y+r*Math.sin(a));
const sweep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
function pen(c,title){
  const svg=[];
  const P=(d,col=c.light,w=2.4,stroke=c.ink)=>svg.push('<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>');
  const L=(d,w=1.5,col=c.fine)=>P(d,'none',w,col);
  const E=(x,y,rx,ry,col=c.light,w=2,stroke=c.ink)=>svg.push('<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>');
  const C=(x,y,r,...rest)=>E(x,y,r,r,...rest);
  function leaf(x,y,u,v,w,col,vein=true,curve=0){
    const a=Math.atan2(v-y,u-x),sx=-Math.sin(a),sy=Math.cos(a);
    const q=(t,k)=>pt(x+(u-x)*t+sx*k,y+(v-y)*t+sy*k);
    P('M'+q(0,0)+'Q'+q(.48,w+curve)+' '+q(1,0)+'Q'+q(.48,curve-w)+' '+q(0,0)+'Z',col,1.8);
    if(vein)L('M'+q(0,0)+'Q'+q(.48,curve)+' '+q(.82,curve*.26),1.25);
  }
  function tuft(x,y,rx,ry,col,seed=1){
    const point=i=>{
      const a=tau*i/16;
      return pt(x+rx*Math.cos(a)*(1+.08*Math.cos(seed+i*4)),y+ry*Math.sin(a)*(1+.08*Math.sin(seed+i*7)));
    };
    P('M'+point(0)+sweep(16,i=>'Q'+polar(x+rx*.13*Math.cos((i+.5)*tau/16),y,Math.min(rx,ry)*1.19,(i+.5)*tau/16)+' '+point((i+1)%16)).join('')+'Z',col,2.1);
  }
  const finish=()=>'<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360" role="img" aria-label="'+title+'" stroke-linecap="round" stroke-linejoin="round">'+svg.join('')+'</svg>';
  return {c,P,L,E,C,leaf,tuft,finish};
}
function n(slug,name,en,desc,tags,draw,anim){
  return [slug,name,en,desc,tags,(c,title,t)=>{
    const p=pen(c,title);draw(p,t);return p.finish();
  },anim];
}
function blossom({c,P,C},x,y,r,count,col){
  for(let i=0;i<count;i++){
    const a=i*tau/count;
    const q=(k,d=0)=>polar(x,y,r*k,a+d);
    P('M'+q(.08)+'Q'+q(1.14,-2.1/count)+' '+q(1,-.85/count)+'L'+q(.87)+'L'+q(1,.85/count)+'Q'+q(1.14,2.1/count)+' '+q(.08)+'Z',col,1.3);
  }
  C(x,y,r*.23,c.sun,1.4);
}
export const outdoors=[
  n('ginkgo','银杏枝','Ginkgo spray','扇形黄叶沿细枝展开，保留叶缘缺口和放射状叶脉。','银杏 黄叶 秋天 枝条 树木',({P,L,c})=>{
    L('M82 323Q149 246 191 141L241 63',6,c.ink);L('M82 323Q149 246 191 141L241 63',3,c.soil);
    for(const [x,y,a,r] of [[204,121,-1.04,95],[178,171,-2.09,119],[165,214,-.37,133],[122,276,-2.48,101],[116,283,.1,94]]){
      const q=(t,d=0)=>polar(x,y,t*r,a+d);
      L('M'+q(0)+'L'+q(.34),2.2,c.ink);
      let d='M'+q(.23)+'Q'+q(.42,-.62)+' '+q(.91,-.65);
      for(let i=0;i<=18;i++)d+='L'+q(i===9?.75:.92+.08*Math.sin(i*Math.PI/18)+.02*(i%2),-.65+1.3*i/18);
      P(d+'Q'+q(.42,.62)+' '+q(.23)+'Z',x>140?c.sun:c.gold);
      for(const k of [-.48,-.27,-.08,.12,.31,.48])L('M'+q(.27)+'Q'+q(.44,k*.54)+' '+q(.88,k),1.2);
    }
  }),
  n('palm','椰子树','Coconut palm','弯曲树干、羽状叶片和冠下椰果。','热带 海岛 棕榈 树木',({P,L,C,c})=>{
    P('M106 322Q176 218 171 112L185 110Q190 226 140 322L126 317Z',c.sand);
    for(let i=0;i<11;i++){
      const t=i/11,x=170+4*t-56*t*t,y=132+185*t;
      L('M'+pt(x,y)+'l'+pt(14+14*t,4),1.4);
    }
    for(const [x,y,v] of [[80,48,-35],[263,39,-32],[33,164,-83],[329,134,-73],[88,208,-60],[267,211,-54],[178,192,-14]]){
      const sign=x<178?-1:1;
      const q=(t,b=0)=>pt(178+(x-178)*t-sign*b*.6,113+(y-113)*t+v*4*t*(1-t)+b);
      let d='M178 113Q'+pt((178+x)/2,(113+y)/2+2*v-24)+' '+pt(x,y);
      for(let i=8;i>1;i--)d+='L'+q(i/9,14)+'L'+q((i-.3)/9,2);
      P(d+'Z',v<-60?c.grass:c.moss,2);
      L('M178 113Q'+pt((178+x)/2,(113+y)/2+2*v)+' '+q(.96),1.25);
    }
    for(const [x,y] of [[161,127],[184,124],[174,143]])C(x,y,11,c.ochre);
  }),
  n('bamboo','竹丛','Bamboo grove','两根带节竹秆与成组伸展的狭长竹叶。','竹子 竹林 叶片 树木',({P,L,c,leaf})=>{
    for(const [x,k,j] of [[103,.23,5],[191,-.12,4]]){
      for(let i=0;i<j;i++){
        const y=326-57*i,u=x+i*57*k;
        P('M'+pt(u,y)+'l'+pt(58*k,-57)+'h15l'+pt(-58*k,57)+'Z',i%2?c.grass:c.moss);
        L('M'+pt(u-2,y-2)+'h20',3,c.ink);
      }
    }
    for(const [x,y,d] of [[154,106,-1],[174,165,1],[154,216,-1],[188,276,1],[159,95,1]]){
      L('M'+pt(x,y)+'q'+pt(60*d,-56)+' '+pt(114*d,-24),2.4,c.ink);
      for(let j=0;j<5;j++){
        const u=x+d*(18+17*j),v=y-18-15*Math.sin(j*.68);
        leaf(u,v,u+(j%2?23:39)*d,v+(j%2?-41:37),12,j%2?c.moss:c.grass,false,j%2?-7:12);
      }
    }
  }),
  n('willow','垂柳','Weeping willow','粗壮分枝和弧形下垂的柔软柳条。','树木 河岸 柳树 绿荫',({P,L,c,tuft,leaf})=>{
    P('M126 319Q166 295 153 211L95 115L144 164L150 90L174 163L238 93L195 178L253 142Q161 209 187 295L215 319L166 314Z',c.soil);
    for(const [x,y,r] of [[108,127,61],[233,130,67],[177,99,66],[142,120,50]])tuft(x,y,r,49,c.grass);
    for(let j=0;j<18;j++){
      const x=62+j*14,y=94+Math.abs(x-173)*.4,h=99+39*Math.cos(2.1*j);
      const v=x<175?-1:1;
      L('M'+pt(x,y)+'q'+pt(v*25,h*.23)+' '+pt(v*15,h),1.6,c.ink);
      for(let k=0;k<5;k++){
        const t=k/5,u=x+v*(50*t-35*t*t),b=y+h*(.46*t+.54*t*t);
        leaf(u,b,u+(k%2?14:-11),b+h/5,8,j%2?c.grass:c.lime,false,5);
      }
    }
  }),
  n('sakura','樱花枝','Cherry blossom','分叉枝条上盛开的五瓣樱花与花苞。','花朵 春天 樱花 枝条 树木',p=>{
    const {c,P,L,E,leaf}=p;
    P('M49 318Q104 249 137 177L151 70L153 163Q236 111 296 40Q260 101 205 145L308 137Q224 148 170 177L86 306Z',c.soil);
    L('M114 245Q124 200 56 144M106 269Q191 214 246 235',6,c.ink);
    for(const [x,y,u,v] of [[137,176,67,82],[173,174,244,174],[258,98,325,95],[222,227,296,266],[112,228,35,234]])leaf(x,y,u,v,32,c.grass);
    for(const [x,y,r] of [[256,81,41],[151,94,44],[70,149,43],[277,141,34],[179,170,49],[201,239,44],[117,224,32]])blossom(p,x,y,r,5,c.pink);
    E(307,46,9,15,c.brick);E(68,249,10,14,c.pink);
  }),
  n('cypress','意大利柏树','Italian cypress','竖向生长的圆锥形树冠和短树干。','树木 柏树 常绿 园林',({P,L,c})=>{
    P('M165 326L175 244H187L197 327L180 321Z',c.soil);
    const side=s=>sweep(30,i=>{
      const a=i/30;
      return pt(180+s*(16+52*a)*Math.sin(a*Math.PI)**.51*(1+.12*Math.cos(i*4.21)),31+a*264);
    });
    P('M'+[...side(-1),pt(180,296),...side(1).reverse()].join('L')+'Z',c.moss);
    for(let i=0;i<9;i++){
      const y=95+21*i,w=10+i*2;
      L('M'+pt(180-w,y-20)+'q'+pt(12,33)+' '+pt(w,36)+'q'+pt(w,0)+' '+pt(w,-32),1.6,c.flat?c.lime:c.fine);
    }
  }),
  n('cactus','仙人掌','Saguaro cactus','高耸主干与向上弯起的肉质侧枝。','沙漠 植物 多肉',p=>{
    const {P,L,c}=p;
    P('M151 316L150 218Q71 222 69 157L69 115A18 18 0 0 1 105 115L105 155Q105 188 149 181L149 75A30 30 0 0 1 209 75L209 214Q258 217 256 174L256 144A18 18 0 0 1 292 144L292 190Q286 257 209 254L208 316Z',c.grass);
    L('M177 53Q165 75 167 115V304M186 52Q194 73 192 112V303M87 106V157Q89 199 147 201M209 233Q270 238 273 189V135',2.1);
    for(const x of [80,97,157,180,201,263,281])for(let i=0;i<(x>=150&&x<210?10:2);i++)L('M'+pt(x-3,(x<150?120:x>210?153:79)+i*23)+'l4 4 3 -6',1.5,c.cut);
    blossom(p,272,129,19,5,c.brick);blossom(p,172,46,14,5,c.sun);
  }),
  n('fern','蕨叶','Fern frond','沿弯曲叶轴逐渐收小的成对羽片。','蕨类 植物 绿叶',({L,leaf,c})=>{
    L('M91 327Q181 112 265 51',4,c.ink);
    for(let i=0;i<12;i++){
      const t=.13+i*.069,x=91+180*t-6*t*t,y=327-430*t+154*t*t;
      for(const d of [-1,1])leaf(x,y,x+(d<0?-80:132)*(1-t),y+(d<0?-126:-5)*(1-t),35-19*t,d<0?c.moss:c.grass,true,14*(1-t));
    }
    leaf(235,77,284,31,20,c.lime);
  }),
  n('monstera','龟背竹叶','Monstera','心形叶面带深裂隙和镂空叶孔。','绿植 室内 叶子 龟背竹',({P,L,c})=>{
    L('M49 323L130 182',9,c.ink);L('M49 323L130 182',5,c.grass);
    P('M111 228Q31 214 42 142Q49 96 95 95L106 171L115 78Q131 59 168 59L153 149L196 53Q240 35 313 55Q312 95 297 132L218 144L293 159Q288 195 259 220L190 196L244 234Q226 259 194 264L147 222L171 271Q124 280 111 228Z M185 165Q206 154 216 166Q207 182 185 165Z M254 97Q269 87 273 100Q262 113 254 97Z',c.moss);
    L('M109 230Q187 138 299 64M129 202L138 131M152 180L206 223M195 138L220 78M206 130L262 121',2.7,c.mono?c.cut:c.flat?c.lime:c.fine);
  }),
  n('lotus','荷花','Lotus pond','水面上舒展的荷叶与粉色莲花。','莲花 荷叶 池塘 夏天',({P,L,c,leaf})=>{
    P('M176 259L78 289C-33 230 70 198 153 215C233 170 366 222 318 263C302 289 238 298 107 296Z',c.grass);
    L('M176 259L61 232M176 259L110 211M176 259L270 277M176 259L297 228M176 259L208 215',1.4);
    L('M176 259Q185 235 178 165',6,c.ink);
    for(const row of [[-1.56,108],[-2.19,112],[-.96,114],[-2.73,136],[-.4,130],[-1.9,95],[-1.21,86],[-3.07,110],[-.05,99]]){
      const [a,r]=row;leaf(180,191,180+Math.cos(a)*r,191+Math.sin(a)*r,60,c.pink,true);
    }
    P('M136 183Q180 156 224 183Q180 233 136 183Z',c.gold);
  }),
  n('reeds','芦苇','Riverside reeds','细长叶片围绕穗状花序，生于浅水滩。','水生植物 河岸 湿地',({P,L,leaf,c})=>{
    for(const [x,y,u,v] of [[102,298,66,101],[142,302,147,71],[198,308,213,121],[240,300,286,85]]){
      L('M'+pt(x,y)+'Q'+pt(x-9,y-131)+' '+pt(u,v),3,c.ink);
      L('M'+pt(u,v)+'l'+pt((u-x)*.2,-48),14,c.ink);
      L('M'+pt(u,v)+'l'+pt((u-x)*.2,-48),10,c.ochre);
      for(const d of [-1,1])leaf(x,y,x+75*d,y-115+d*27,21,d<0?c.grass:c.moss,false,25*d);
    }
    L('M43 300H119M144 306H268M221 318H298M71 282H153',3,c.flat?c.blue:c.ink);
  }),
  n('sunflower','向日葵','Sunflower','两片宽叶围绕花茎，舌状花包围种盘。','花卉 植物 葵花',({P,L,c,leaf,C})=>{
    P('M162 322Q179 232 164 132H181Q194 226 176 322Z',c.moss);
    leaf(178,267,56,200,68,c.grass,true,19);leaf(180,293,294,194,70,c.moss,true,-16);
    for(let i=0;i<22;i++){
      const a=tau*i/22,r=i%2?85:99;
      leaf(178+25*Math.cos(a),124+25*Math.sin(a),178+r*Math.cos(a),124+r*Math.sin(a),29,i%2?c.sun:c.gold,false);
    }
    C(178,124,48,c.soil);
    for(let i=0;i<60;i++){const a=i*2.4,r=Math.sqrt(i)*5.4;C(178+r*Math.cos(a),124+r*Math.sin(a),1.8,c.mono?c.cut:c.flat?c.gold:c.ink,0)}
  }),
  n('mushrooms','林间蘑菇','Woodland mushrooms','大小两朵带菌环和斑点的伞菌。','菌类 森林 真菌 蘑菇',({P,L,E,C,c})=>{
    for(const [x,y,r] of [[145,169,113],[258,238,67]]){
      const q=(u,v)=>pt(x+u*r,y+v*r);
      E(x,y,r,r*.27,c.sand);
      P('M'+q(-.1,-.1)+'Q'+q(-.14,.7)+' '+q(-.26,1)+'Q'+q(-.39,1.2)+' '+q(0,1.21)+'Q'+q(.37,1.2)+' '+q(.25,.92)+'L'+q(.1,-.1)+'Z',c.stone);
      P('M'+q(-.14,.29)+'L'+q(-.25,.43)+'Q'+q(0,.57)+' '+q(.24,.42)+'L'+q(.15,.29)+'Z',c.light);
      P('M'+q(-1,0)+'C'+q(-.65,-1.45)+' '+q(.68,-1.45)+' '+q(1,0)+'Q'+q(0,-.24)+' '+q(-1,0)+'Z',c.brick);
      for(const [a,b,s] of [[-.55,-.43,.12],[-.25,-.8,.11],[.28,-.69,.14],[.6,-.34,.08],[-.03,-.38,.1]])C(x+r*a,y+r*b,r*s,c.gap,1.2);
    }
  }),
  n('maple','枫叶','Maple leaf','掌状深裂、锯齿状边缘与放射叶脉。','树叶 秋天 红叶 枫树',({P,L,c})=>{
    P('M174 330L179 260L101 273L110 248L34 182L59 173L46 126L91 139L101 119L138 166L120 69L154 87L181 30L208 87L242 69L224 166L261 119L271 139L316 126L303 173L328 182L252 248L261 273L183 260L188 330Z',c.brick);
    L('M181 260V70M181 238L72 152M181 238L290 152M181 195L144 116M181 195L218 116M180 238L113 245M182 238L249 245',3,c.mono?c.cut:c.flat?c.gold:c.fine);
  }),
  n('acorn','橡实','Oak acorn','弯曲果梗、鳞片壳斗与尖端突起的坚果。','种子 坚果 橡子 果实',({P,L,c})=>{
    P('M186 103Q198 62 256 33L264 47Q216 68 206 110Z',c.soil);
    P('M88 140Q49 273 135 314L137 325L146 316Q245 315 259 172Z',c.ochre);
    P('M70 145C91 9 310 64 284 203Q189 227 70 145Z',c.sand);
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      const x=106+i*30-j*4,y=94+22*j+i*8;
      L('M'+pt(x,y)+'l9 14 16 -7',1.7);
    }
    L('M107 192Q92 240 112 270M244 212Q222 278 193 284',2);
  }),
  n('volcano','火山','Volcano','低矮火山口上方升起烟柱，熔岩沿山体流下。','地貌 火山口 岩浆 山峰',({P,L,E,c})=>{
    P('M151 144Q122 134 143 110Q101 120 110 89Q62 83 93 48Q133 27 166 57Q190 18 230 50Q273 34 282 71Q280 110 231 95Q228 115 198 106Q224 131 188 144Z',c.shade);
    P('M26 271Q102 231 132 143L213 143Q247 229 335 276L271 301L122 310Z',c.slate);
    P('M132 143L72 241L121 206L142 244L157 174L180 258L191 180L223 211L254 219L213 143Z',c.brick);
    E(172,142,41,11,c.red);E(172,145,27,5,c.sun,1.4);
    L('M66 274L96 247M112 289L133 256M179 294L169 260M252 280L209 224M283 266L256 232',2,c.flat?c.stone:c.fine);
  }),
  n('mesa','砂岩台地','Sandstone mesa','平顶岩层、直立断崖和堆积在山脚的碎石坡。','地貌 戈壁 沙漠 山体 断崖',({P,L,c})=>{
    P('M25 267L67 203L95 169L106 85L154 62L252 76L271 106L263 184L302 235L337 264L246 295L84 288Z',c.ochre);
    P('M106 85L154 62L252 76L271 106L204 122L152 102Z',c.sand);
    P('M25 267L67 203L95 169L106 85L152 102L150 155L137 192L86 244Z',c.brick);
    P('M204 122L271 106L263 184L302 235L337 264L246 295L240 270L207 213Z',c.red);
    L('M107 101L151 119L204 137L267 122M101 139L141 152L205 173L265 158M96 165L137 181L207 197L263 184M128 111L116 179L88 210M171 114L163 191L149 223M232 120L229 181L256 236M52 268L86 258M112 261L154 241M303 257L276 244',2);
  }),
  n('terraces','梯田','Rice terraces','逐级下降的田埂围合出顺应坡面的弧形稻田。','农田 乡村 地形 山地 种植',({P,L,c})=>{
    for(let i=0;i<6;i++){
      const y=69+i*36,x=192-i*6,w=66+14*i;
      const edge=(z)=>'M'+pt(x-w,z)+'C'+pt(x-w*.7,z-36)+' '+pt(x+w*.6,z+53)+' '+pt(x+w,z-10);
      P(edge(y)+'l-8 27Q'+pt(x+30,y+74)+' '+pt(x-w+9,y+21)+'Z',c.soil);
      P(edge(y)+'Q'+pt(x+w*.65,y-41)+' '+pt(x+5,y-27)+'Q'+pt(x-w*.53,y-41)+' '+pt(x-w,y)+'Z',i%2?c.lime:c.grass);
      L('M'+pt(x-w+17,y-6)+'Q'+pt(x-w*.55,y-14)+' '+pt(x-12,y-5)+'T'+pt(x+w-20,y-12),1.5,c.mono?c.cut:c.fine);
    }
  }),
  n('island','双礁小岛','Rocky islet','白色浪花绕过沙洲和两块陡峭礁体。','海岛 海岸 岛屿 沙滩 海水',({P,L,E,c})=>{
    E(180,247,155,45,c.water);E(181,238,132,38,c.foam);
    P('M59 235Q74 212 135 217Q227 191 296 237Q276 268 174 257Q62 261 59 235Z',c.sand);
    for(const [x,y,h,r] of [[208,210,107,62],[134,222,158,64]]){
      P('M'+pt(x-r,y)+'l'+pt(.7*r,-h)+'l'+pt(.6*r,9)+'l'+pt(.74*r,h-6)+'l'+pt(-.96*r,17)+'Z',c.slate);
      P('M'+pt(x-r,y)+'l'+pt(.7*r,-h)+'l'+pt(.15*r,h+15)+'Z',c.shade);
      P('M'+pt(x-.51*r,y-h*.7)+'l'+pt(.21*r,-.3*h)+'l'+pt(.65*r,8)+'l'+pt(.25*r,.33*h)+'l'+pt(-.64*r,-9)+'Z',c.grass);
    }
    L('M37 282H91M132 303H244M277 282H326',3,c.flat?c.blue:c.ink);
  }),
  n('falls','瀑布','Waterfall','泉水从层叠石壁倾泻到下方水潭，潭底激起水花。','山水 水流 河流 湖泊',({P,L,E,C,c},t)=>{
    E(181,285,151,37,c.water);
    P('M44 264L68 88L116 51L276 51L300 178L332 252L223 284L79 285Z',c.slate);
    P('M57 157L117 110L100 225L62 244L36 223Z M266 111L310 116L323 198L267 207Z',c.shade);
    P('M68 88L116 51L276 51L287 96L204 78L124 109Z',c.moss);
    P('M100 52H233Q270 66 247 92Q225 174 266 271Q179 311 85 267Q137 182 119 92Q129 62 100 52Z',c.sky);
    for(let j=0;j<10;j++){
      const x=130+j*12;
      for(const offset of [0,.5]){
        const u=t*.5+j*.125+offset,v=u-Math.floor(u),y=86+v*153;
        L('M'+pt(x,y)+'v'+f(25*Math.min(1,8*v,8*(1-v))),3,c.flat?c.light:c.cut);
      }
    }
    for(let j=0;j<10;j++)C(84+22*j,267+7*Math.sin(j*5),14+4*Math.cos(j),c.foam,1.5);
    L('M118 301H220M162 311H259',2);
  },[900,.2,[[0,'入水'],[.42,'坠落'],[.68,'近潭']]]),
  n('meander','曲流河岸','Meandering river','俯视弯曲河道穿过两片草地，河床边露出沙洲。','地貌 河道 河流 水流 草地',({P,L,c})=>{
    P('M45 111L191 42L325 95L332 251L183 324L31 262Z',c.grass);
    P('M178 48C325 101 18 148 153 191S326 222 97 289L197 318C444 192 108 200 173 151S343 108 213 51Z',c.mono?c.gap:c.sky);
    if(!c.mono)P('M178 48C325 101 18 148 153 191Q105 153 188 115Q270 79 178 48Z',c.sand,1.3);
    L('M193 77Q194 91 163 105M134 158Q123 172 146 180M197 276Q285 252 254 236',2,c.flat?c.light:c.cut);
    for(const [x,y] of [[70,161],[81,201],[258,162],[273,127],[144,244],[109,228]])L('M'+pt(x,y)+'l-6 -11m6 11v-15m0 15l9 -11',2.1);
  }),
  n('breaker','卷浪','Breaking wave','向内翻卷的深色浪峰和分层浪沫。','海浪 海洋 潮水 波浪',({P,L,C,c})=>{
    P('M23 270Q81 247 107 166C160 11 306 46 318 156C268 105 191 158 242 223Q268 254 332 271L275 288L119 290Z',c.blue);
    P('M23 270Q81 247 107 166Q139 90 193 101Q118 124 127 190Q156 169 177 178Q110 204 126 250L208 275L119 290Z',c.teal);
    P('M103 170Q92 139 119 128Q113 96 147 93Q146 58 187 67Q212 36 233 57Q254 40 274 67Q311 59 306 98Q331 107 318 156Q282 123 252 136L261 112Q218 88 176 120L184 100Q158 105 147 131L138 121Z',c.foam);
    P('M88 278Q107 256 156 257Q143 222 184 232Q192 194 217 218Q243 213 261 245Q302 230 332 271L278 289L223 266Q202 301 154 279Z',c.sky);
    L('M80 247Q103 235 110 209M158 193Q178 143 218 135M189 196Q197 156 242 142M262 87Q286 89 294 114',2.3,c.flat?c.light:c.cut);
    for(const [x,y,r] of [[97,94,6],[280,163,8],[260,181,5],[297,196,4],[74,179,6]])C(x,y,r,c.foam);
  }),
  n('sunset','海上落日','Sunset at sea','半轮落日贴着水平线，细长的倒影延伸至近处。','太阳 海面 海洋 日落 海水',({P,L,c})=>{
    P('M67 204A113 113 0 0 1 293 204Z',c.sun);
    P('M69 191Q157 164 285 181L293 204H67Z',c.brick);
    L('M26 205H334',3.2,c.ink);
    for(let j=0;j<8;j++){
      const w=92-9*j,x=180+Math.sin(j*2)*13;
      L('M'+pt(x-w,219+12*j)+'h'+2*w,5,c.flat?j%2?c.sun:c.brick:c.ink);
    }
    for(let i=0;i<9;i++){
      const a=Math.PI+i*Math.PI/8;
      L('M'+polar(180,204,128,a)+'L'+polar(180,204,148,a),3.7,c.flat?c.ochre:c.ink);
    }
    L('M111 145q19 -8 30 9q8 -17 28 -9M213 113q12 -6 20 6q7 -12 20 -6',2.6,c.cut);
  }),
  n('drop','水滴涟漪','Droplet and ripples','水珠落下，水面泛起同心涟漪。','水滴 下落 水面 波纹',({P,L,E,c},t)=>{
    for(let j=0;j<3;j++){
      const u=(j+t)/3;
      E(180,263,15+137*u,5+42*u,'none',4.2-2*u,c.flat?c.blue:c.ink);
    }
    const y=43+168*t*t,w=48*(1-t**8);
    if(w>.5){
      P('M'+pt(180,y)+'C'+pt(173,y+w*.6)+' '+pt(180-w,y+w*1.22)+' '+pt(180-w,y+w*1.8)+'A'+pt(w,w)+' 0 0 0 '+pt(180+w,y+w*1.8)+'C'+pt(180+w,y+w*1.22)+' '+pt(187,y+w*.6)+' '+pt(180,y)+'Z',c.water);
      L('M'+pt(180-.53*w,y+w*1.55)+'q'+pt(-.25*w,.58*w)+' '+pt(.39*w,.83*w),Math.min(6,w),c.mono?c.cut:c.flat?c.foam:c.fine);
    }
  }),
  n('cloud','积云','Cumulus cloud','几团圆润云块和底部带状阴影。','天气 白云 云朵 天空',({P,L,c})=>{
    P('M77 255C9 258 11 162 76 157Q77 101 135 106C190 36 276 86 273 155C355 172 343 253 278 255Z',c.light);
    P('M46 222Q91 242 120 213Q160 255 211 212Q274 241 321 207Q317 252 278 255H77Q53 252 46 222Z',c.sky);
    L('M73 158Q105 154 114 178M137 108Q154 109 164 134M273 154Q232 142 213 172',2);
  }),
  n('shower','阵雨','Rain shower','雨线斜落，长短与起点按列错开。','天气 雨 雨滴 云 天空',({P,L,c},t)=>{
    P('M71 177C13 177 18 98 86 103C99 28 207 19 234 80Q271 72 281 112Q358 137 298 177Z',c.slate);
    P('M86 103Q121 101 126 136Q150 111 172 127Q177 96 234 80C202 16 101 29 86 103Z',c.sky);
    for(let i=0;i<8;i++){
      for(let j=0;j<2;j++){
        const v=t*.5+i*.29+j*.5,u=v-Math.floor(v),l=Math.min(u*6,1,(1-u)*6);
        if(l>.03)L('M'+pt(84+i*30-37*u,193+u*102)+'l'+pt(-10*l,26*l),3.5,c.flat?i%2?c.blue:c.water:c.ink);
      }
    }
  },[750,.32,[[0,'云底'],[.32,'落雨'],[.66,'雨丝下移']]]),
  n('snowflake','六角雪晶','Snow crystal','六条辐射主枝两侧生出短枝，中部呈六角形。','雪花 冰晶 雪 冬季',({P,L,c})=>{
    const v=c.flat?c.blue:c.ink;
    for(let j=0;j<6;j++){
      const a=j*tau/6;
      L('M180 180L'+polar(180,180,145,a),6,v);
      for(const r of [60,92])for(const sign of [-1,1])L('M'+polar(180,180,r,a)+'L'+polar(180,180,r+31,a+sign*.27),5,v);
    }
    P('M'+sweep(6,j=>polar(180,180,51,j*tau/6)).join('L')+'Z',c.sky);
    P('M'+sweep(6,j=>polar(180,180,29,j*tau/6)).join('L')+'Z',c.gap);
  }),
  n('crescent','弦月与星','Crescent and stars','弯月内侧点缀四角星和星点。','月亮 天空 星星 夜晚 月牙',({P,L,C,c})=>{
    P('M190 40A138 138 0 1 0 311 231A127 127 0 0 1 190 40Z',c.gold);
    L('M80 142Q44 236 150 280M170 287L188 290',3,c.cut);
    for(const [x,y,r] of [[256,119,47],[212,179,15],[305,177,11]]){
      P('M'+sweep(8,j=>polar(x,y,j%2?r:r*.31,j*tau/8+Math.PI/4)).join('L')+'Z',c.sun);
    }
    C(293,68,4,c.ink);C(202,111,3,c.ink);C(237,204,3,c.ink);
  }),
  n('full-moon','环形山满月','Cratered moon','圆形月面分布着大小不同的环形山和阴影。','星球 月亮 天空 月球 夜晚',({P,L,C,c})=>{
    C(180,180,142,c.stone,2.8);
    P('M82 77A142 142 0 0 0 269 291C130 324 28 186 82 77Z',c.shade,1.2);
    for(const [x,y,r] of [[110,145,28],[180,91,17],[210,215,44],[143,247,12],[236,124,7],[266,158,14],[108,199,8],[276,228,9]]){
      C(x,y,r,c.shade,1.8);
      L('M'+polar(x,y,r*.7,2.4)+'A'+pt(r*.7,r*.7)+' 0 0 1 '+polar(x,y,r*.7,5.3),2.2,c.cut);
    }
  }),
  n('rainbow','彩虹','Rainbow','多色连续圆弧从两侧云朵之间升起。','天空 天气 光谱 云朵',({P,L,c})=>{
    for(let j=0;j<6;j++){
      const r=133-j*12;
      P('M'+pt(180-r,229)+'A'+pt(r,r)+' 0 0 1 '+pt(180+r,229)+'h-12A'+pt(r-12,r-12)+' 0 0 0 '+pt(192-r,229)+'Z',[c.brick,c.sun,c.gold,c.grass,c.sky,c.blue][j],1.8);
      if(c.mono&&j%2)L('M'+pt(186-r,229)+'A'+pt(r-6,r-6)+' 0 0 1 '+pt(174+r,229),3,c.cut);
    }
    for(const x of [25,221])P('M'+pt(x+19,266)+'c-32 0 -31 -49 2 -47c7 -42 59 -42 66 0c32 -2 34 47 0 47Z',c.light);
  })
];
