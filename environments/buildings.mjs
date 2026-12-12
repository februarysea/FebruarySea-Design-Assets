import {axon} from '../objects/axon.mjs';

const ring=(x,y,z,r,start=0,end=2*Math.PI,n=36)=>Array.from({length:n+1},(_,i)=>{
  const a=start+(end-start)*i/n;
  return [x+Math.cos(a)*r,y+Math.sin(a)*r,z];
});
const arc=(x,y,z,r,h,n=24)=>Array.from({length:n+1},(_,i)=>[x-r*Math.cos(i*Math.PI/n),y,z+h*Math.sin(i*Math.PI/n)]);

// Project the outside hull of circular profiles, including the hidden back rim
// when a low-pitch cone is seen from above its summit.
function envelope(points,view){
  const {depth=.68,rise=.2,pitch=.37}=view||{};
  const src=points.map(p=>[p[0]-depth*p[1],p[0]*rise+p[1]*pitch-p[2],p]);
  src.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const hull=ps=>{
    const out=[];
    for(const p of ps){
      while(out.length>1){
        const a=out.at(-2),b=out.at(-1);
        if((b[0]-a[0])*(p[1]-a[1])>(p[0]-a[0])*(b[1]-a[1]))break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0,-1);
  };
  return [...hull(src),...hull(src.reverse())].map(p=>p[2]);
}

// x right, y towards viewer, z up. Switch front and right glazing with a single normal.
function model(c,view){
  const p=axon({ink:c.ink,paper:c.light,detail:c.fine},{rise:.2,pitch:.37,depth:.68,span:298,...view});
  const {face:F,line:L,dot:D}=p;
  const paint={
    stone:['stone','shade','light'], plaster:['light','stone','light'], metal:['slate','dark','shade'],
    roof:['brick','red','ochre'], wood:['sand','soil','stone'], red:['red','soil','brick'],
    glass:['glass','blue','sky'], aqua:['teal','moss','foam'], moss:['grass','moss','lime'],
    road:['slate','dark','slate'], concrete:['shade','slate','stone'], gold:['sun','ochre','gold']
  };
  const B=(x,y,z,w,d,h,m='stone',width=1.65,shift=[0,0])=>{
    const [a,b,t]=paint[m];
    p.block(x,y,z,w,d,h,{near:c[a],right:c[b],top:c[t],width,shift});
  };
  function windows(x,y,z,w,h,n=1,tier=1,right=false,pad=2,panes=1){
    const pt=(u,v)=>[x+(right?0:u),y+(right?u:0),z+v];
    for(let j=0;j<tier;j++)for(let i=0;i<n;i++) {
      const l=i*w/n+pad,r=(i+1)*w/n-pad,b=j*h/tier+pad,t=(j+1)*h/tier-pad;
      F([pt(l,b),pt(r,b),pt(r,t),pt(l,t)],c.glass,1.2);
      if(c.mono)continue;
      if(r-l>8&&t-b>8){
        const k=Math.min(r-l,t-b)*.36;
        F([pt(l+.6,t-.6),pt(r-.6,t-.6),pt(l+.6,t-k)],c.night?c.gold:c.sky,0,'none');
      }
      for(let q=1;q<panes;q++){
        const v=l+(r-l)*q/panes;
        L([pt(v,b),pt(v,t)],c.light,1.3);
      }
    }
  }
  const plinth=(x,y,w,d)=>B(x-5,y-5,-4,w+10,d+10,4,'concrete');
  function steps(x,y,z,w,n,d=5){
    for(let i=n;i>0;i--)B(x,y,z+(n-i)*4,w,d*i,4,'stone',1.2);
  }
  function gable(x,y,z,w,d,h,mat='brick') {
    const A=[x,y+d,z],B=[x+w,y+d,z],C=[x+w/2,y+d,z+h],R=[x+w,y,z],T=[x+w/2,y,z+h];
    F([A,B,C],c.stone);
    F([T,C,B,R],c[mat]);
    L([[x-2,y+d,z-2],C,[x+w+2,y+d,z-2]],c.ink,2.5);
    for(let j=1;j<6;j++){
      const v=j*d/6;
      L([[x+w/2,y+v,z+h],[x+w,y+v,z]],c.fine,.9);
    }
  }
  const cyl=(x,y,z,r,h,fill='stone',r2=r,top='light')=>{
    const a=-Math.atan(1/(view?.depth??.68));
    const low=ring(x,y,z,r,a,a+Math.PI,20);
    const high=ring(x,y,z+h,r2,a+Math.PI,a,20);
    if(r>r2)F(envelope([...ring(x,y,z,r),...ring(x,y,z+h,r2)],view),c[fill],1.5);
    else F([...low,...high],c[fill],1.6);
    F(ring(x,y,z+h,r2),c[top],1.4);
  };
  function rail(x,y,z,w,h,n=6){
    for(let j=0;j<=n;j++)L([[x+w*j/n,y,z],[x+w*j/n,y,z+h]],c.ink,1.8);
    L([[x,y,z+h],[x+w,y,z+h]],c.ink,2.65);
  }
  const rod=(a,b,d=2,col=c.ink)=>L([a,b],col,d);
  function tree(x,y,z=0,s=1){
    const A=[x,y,z],H=[x,y,z+24*s];
    rod(A,H,3);
    const shape=Array.from({length:20},(_,i)=>{
      const a=i*Math.PI/10;
      return [x+10*s*Math.cos(a),y,z+s*(29+17*Math.sin(a))];
    });
    F(shape,c.grass,1.3);
    L([[x,y,z+11*s],[x,y,z+32*s]],c.ink,1.5);
  }
  function disk(x,y,z,r,col){
    F(Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),y,z+r*Math.sin(i*Math.PI/16)]),col,1.5);
  }
  return {F,L,D,B,c,windows,plinth,steps,gable,cyl,rail,rod,tree,disk,svg:p.svg};
}
function b(slug,name,en,description,tags,draw,opts,animation){
  return [slug,name,en,description,tags,(c,title,t)=>{
    const p=model(c,opts);draw(p,t);return p.svg(title);
  },animation];
}
export const buildings=[
  b('courtyard','庭院住宅','Courtyard villa','错层平屋顶与向庭院伸出的二层露台。','别墅 住宅 庭院 露台 房子',({B,windows:W,plinth,tree,rail})=>{
    plinth(0,0,160,110);
    B(8,7,0,138,76,43);W(146,9,11,74,27,3,1,true);
    W(11,83,2,132,36,3,1,false,2,3);
    B(4,4,43,150,92,5,'plaster');B(8,7,48,81,71,37,'wood');
    W(11,78,51,75,29,2,1,false,1,2);W(89,9,54,66,23,3,1,true);
    B(2,1,85,95,84,5,'plaster');B(72,20,89,9,10,12,'red');
    for(const x of [7,87,150])B(x,91,0,3,4,43,'metal',1);
    rail(92,94,48,60,10);B(27,84,0,67,21,3,'wood');
    B(115,89,0,29,14,8);tree(130,96,8);
  }),
  b('terrace','联排街屋','Terraced houses','三栋山墙相接的窄面宽住宅，各带入口和阁楼窗。','街道 住宅 联排 房屋 屋顶',({B,windows:W,gable,plinth,disk,c})=>{
    plinth(0,0,156,67);
    for(let i=0;i<3;i++){
      const x=i*52,z=[69,80,71][i];
      B(x,0,0,52,63,z,['roof','plaster','aqua'][i]);W(x+3,63,36,46,z-40,2,1,false,3,2);
      W(x+4,63,0,16,30);W(x+23,63,7,25,24,1,1,false,2,2);
      B(x+3,63,28,19,4,2,'metal',1);
      gable(x,0,z,52,63,27,['slate','red','slate'][i]);disk(x+26,63,z+9,4,c.glass);
      B(x+34,9,z+10,8,8,21,'red');B(x+33,8,z+31,10,10,2,'plaster');
    }
    W(156,0,6,63,61,3,2,true,5);
  }),
  b('balconies','阳台公寓','Garden apartments','逐层交错的花池、外挑阳台和竖向交通核。','公寓 居住 高层 宿舍 楼房',({B,windows:W,rail,plinth})=>{
    plinth(0,0,112,78);
    B(2,2,0,92,56,164);W(4,58,0,88,160,4,5,false,3,2);
    for(let i=0;i<5;i++){
      const z=i*32;
      B(0,55,z,95,18,3,'plaster');rail(1,72,z+3,93,10,10);
      B(i%2?5:58,67,z+3,32,6,6,'wood',1); B(i%2?6:59,68,z+9,30,5,5,'moss',1);
    }
    B(91,0,0,20,69,175,'roof');W(93,69,9,15,148,1,6);W(111,3,3,62,156,2,5,true,5);
    B(-1,0,162,96,75,4,'plaster');B(21,17,166,29,17,6,'metal');
  }),
  b('barn','谷仓与筒仓','Barn and silo','高筒仓、木构谷仓与交叉撑双扇门。','农场 仓库 乡村 粮仓',({B,cyl,gable,F,L,c,windows:W})=>{
    cyl(125,18,0,18,107,'shade');cyl(125,18,107,19,16,'red',1);
    B(0,0,0,93,100,62,'roof');W(93,4,25,92,28,4,1,true,4);
    for(let x=6;x<92;x+=7)L([[x,100,0],[x,100,62]],c.fine,1);
    gable(-3,-3,62,99,106,37,'slate');W(36,103,65,21,22,1,1,false,2,2);
    for(const x of [20,47]){
      F([[x,100,1],[x+26,100,1],[x+26,100,48],[x,100,48]],c.red);
      for(const a of [0,26])L([[x+a,100,1],[x+26-a,100,48]],c.flat?c.light:c.cut,3);
    }
    B(17,100,47,59,5,4,'plaster');
  }),
  b('yurt','圆顶毡房','Yurt','一圈围毡、压绳和带天窗的圆锥顶。','蒙古包 住宅 草原 帐篷',({cyl,L,c,B,windows:W,F})=>{
    cyl(0,0,0,69,5,'soil');cyl(0,0,5,64,50,'light');
    for(const z of [9,42,50])F([...ring(0,0,z,64,-.98,2.17),...ring(0,0,z+2,64,2.17,-.98)],c.red,.9);
    cyl(0,0,52,67,30,'stone',18);
    for(let i=0;i<10;i++){
      const a=-.75+.34*i;
      L([[18*Math.cos(a),18*Math.sin(a),82],[67*Math.cos(a),67*Math.sin(a),52]],c.fine,1.1);
    }
    cyl(0,0,82,18,4,'red',18,'glass');
    B(7,57,4,28,8,39,'wood');W(9,65,4,24,36,1,1,false,2,2);
  }),
  b('library','学院图书馆','Campus library','宽台阶、柱廊和三角山花构成正门。','大学 校园 教学 图书馆 古典',({B,steps,gable,cyl,windows:W,F,c})=>{
    B(-2,-2,0,152,90,16);steps(-2,88,0,152,4);
    B(2,0,16,144,64,68,'plaster');W(6,64,16,136,60,6,1,false,4,2);W(146,0,22,63,53,3,1,true,4,2);
    for(let i=0;i<6;i++){
      const x=11+25*i;
      B(x-8,69,16,16,16,5,'stone',1.2);cyl(x,77,21,5.5,55,'stone',4.5);B(x-7,70,76,14,14,6,'plaster',1.2);
    }
    B(-3,-2,82,154,92,7,'wood');gable(-5,-3,89,158,95,35,'red');
    F([[16,92,93],[132,92,93],[74,92,118]],c.shade);
    B(-6,91,87,160,4,4,'plaster');
  }),
  b('clock-school','钟楼教学楼','School clock tower','双翼教室、中央钟楼及短尖顶。','学校 钟楼 校园 大学 教室',({B,F,L,c,windows:W,disk,steps})=>{
    B(-5,-4,-3,186,81,3,'concrete');
    B(0,3,0,176,54,72,'roof');W(2,57,1,172,69,9,3,false,3,2);W(176,5,3,51,63,3,3,true,3);
    B(-2,1,72,180,58,4,'plaster');
    B(65,57,0,46,13,76,'stone');B(65,6,81,46,64,37,'stone');steps(66,70,0,44,2);
    W(72,70,7,32,37,1,1,false,1,2);W(67,70,46,42,25,3);
    B(63,4,76,50,68,5,'wood');disk(88,70,99,15,c.light);
    L([[88,70,111],[88,70,99],[96,70,95]],c.mono?c.cut:c.ink,2.2);
    B(63,4,118,50,68,4,'plaster');
    F([[113,4,122],[113,72,122],[88,37,157]],c.dark);
    F([[63,72,122],[113,72,122],[88,37,157]],c.slate);
  }),
  b('observatory','天文台','Observatory','半球形观测穹顶、观测缝与伸出的镜筒。','校园 研究所 天文 望远镜 科研',({cyl,rod,F,L,c})=>{
    cyl(0,0,0,61,7,'slate');cyl(0,0,7,57,54);cyl(0,0,61,60,7,'slate');
    for(let i=0;i<9;i++){
      const a=-.8+i*.34,b=a+.16;
      F([[57*Math.cos(a),57*Math.sin(a),22],[57*Math.cos(b),57*Math.sin(b),22],[57*Math.cos(b),57*Math.sin(b),52],[57*Math.cos(a),57*Math.sin(a),52]],c.glass);
    }
    const P=(a,b)=>[57*Math.cos(a)*Math.cos(b),57*Math.sin(a)*Math.cos(b),68+57*Math.sin(b)];
    const rib=a=>Array.from({length:16},(_,j)=>P(a,j*Math.PI/30));
    F(envelope(Array.from({length:40},(_,i)=>rib(i*Math.PI/20)).flat()),c.stone);
    for(let i=0;i<8;i++){
      const a=-.98+i*Math.PI/8;
      F([...rib(a),...rib(a+Math.PI/8).reverse()],i===3||i===4?c.glass:i<3?c.shade:c.light,1.1);
    }
    rod([30,13,100],[83,25,152],19);rod([30,13,100],[83,25,152],15,c.sun);
    L([[77,24,146],[90,27,158]],c.ink,24);
    L([[86,26,154],[90,27,158]],c.sky,18);
  }),
  b('gym','体育馆','Sports hall','弧面屋盖横跨室内运动场，檐下密排落地窗。','校园 运动 体育 场馆',({B,windows:W,F,L,c,steps})=>{
    B(0,0,0,163,110,52);W(163,1,6,108,41,7,1,true);
    W(1,110,8,161,40,9);B(46,109,39,71,18,4,'roof');steps(44,110,0,74,2);
    const A=y=>arc(81.5,y,52,85,38);
    for(let j=0;j<8;j++){
      const near=A(-4+(j+1)*14.75),far=A(-4+j*14.75);
      F([...far.slice(4),...near.slice(4).reverse()],c.sky,1.1);
    }
    F(A(114),c.stone);
    F(arc(81.5,114,56,69,25),c.glass);
    for(let x=-55;x<=55;x+=11)L([[81.5+x,114,56],[81.5+x,114,56+25*Math.sqrt(1-(x/69)**2)]],c.stone,1.6);
    L(A(114),c.ink,2.4);
  }),
  b('gate','校园门楼','Campus gateway','高低错落的砖柱、过街横梁和两侧栏杆。','校门 学校 入口 围栏',({B,rail,windows:W})=>{
    B(0,0,-4,204,37,4,'concrete');
    for(const x of [0,153]){B(x,16,0,51,6,8,'red');rail(x,19,8,51,25,9)}
    for(const x of [48,136]){
      B(x,5,0,22,26,5,'stone');B(x+2,7,5,18,22,83,'roof');
      W(x+4,29,11,14,40,1);B(x,5,88,22,26,6,'plaster');
    }
    B(33,9,60,140,17,19,'stone');B(30,7,79,146,21,4,'metal');
    for(let x=81;x<132;x+=12)B(x,26,65,7,1,8,'red',1);
  }),
  b('bakery','街角面包店','Corner bakery','条纹遮阳棚、展示橱窗与屋顶面包招牌。','街铺 建筑 烘焙 商店',({B,F,c,windows:W,plinth,disk,L})=>{
    plinth(0,0,112,83);B(0,0,0,113,64,75,'wood');W(113,5,11,54,51,2,1,true,3,2);
    W(3,64,10,75,40,2,1,false,2,2);W(81,64,0,28,49);
    B(-2,-2,75,117,68,5,'metal');
    for(let i=0;i<10;i++){
      const x=1+i*11,col=i%2?c.light:c.brick;
      F([[x,64,65],[x+11,64,65],[x+11,84,50],[x,84,50]],col,1.1);
      F([[x,84,50],[x+11,84,50],[x+11,84,45],[x+5,84,42],[x,84,45]],col,1.2);
    }
    F(arc(56,62,80,29,22),c.sun);for(let x=41;x<=65;x+=12)L([[x,62,87],[x+7,62,97]],c.cut,2.4);
    B(2,66,0,69,9,9,'red');
    for(let x=9;x<=66;x+=11)disk(x,70,11,5,c.grass);
  }),
  b('cafe','露台咖啡馆','Terrace cafe','平顶玻璃小店，户外有遮阳伞、圆桌和方凳。','咖啡店 露台 户外 街道',({B,F,c,cyl,windows:W,rod})=>{
    B(-8,-5,-4,150,126,4,'concrete');B(0,0,0,106,52,63,'aqua');
    W(1,52,2,104,52,4,1,false,2,2);W(106,1,4,50,51,2,1,true,2,2);
    B(-4,-5,61,114,62,7,'wood');
    for(const x of [31,103]){
      for(const a of [-24,16])B(x+a,91,0,11,11,13,'wood');
      cyl(x,88,0,3,21,'soil');cyl(x,88,21,15,2,'sand',15,'stone');
      rod([x,88,22],[x,88,70],2.6);
      for(let j=0;j<8;j++)F([...ring(x,88,52,29,-2.3+j*.785,-2.3+(j+1)*.785,1),[x,88,70]],j%2?c.light:c.sun,1.3);
    }
  }),
  b('cinema','复古电影院','Art deco cinema','竖向金色装饰、灯箱雨棚和成排检票门。','电影 剧院 剧场 影院 城市',({B,windows:W,D,c})=>{
    B(0,0,0,115,76,76,'metal');
    for(const x of [2,89]) {
      B(x,69,0,24,13,87,'roof');W(x+2,82,8,20,28);W(x+2,82,49,20,33,3,1,false,1);
      B(x-2,68,85,28,15,4,'gold');
    }
    B(27,65,0,61,15,95,'stone');W(28,80,0,59,33,4);
    for(let i=-2;i<=2;i++)B(53+10*i,80,45,9,6,84-12*Math.abs(i),'gold');
    B(14,79,32,87,29,16,'roof');B(12,78,48,91,32,4,'metal');
    B(16,108,36,83,1,9,'plaster',1);
    for(let i=0;i<18;i++)D([16+5*i,108,34],1.1,c.gold);
  }),
  b('spire','阶梯摩天楼','Setback skyscraper','退台式高层体量与顶部细长塔尖。','城市 高楼 天际线 地标',({B,windows:W,rod})=>{
    for(let i=0;i<4;i++){
      const w=94-i*18,z=[0,51,152,187][i],h=[51,101,35,31][i];
      B(9*i,9*i,z,w,w-19,h,'wood');
      W(9*i,75-9*i,z+4,w,h-8,9-2*i,1,false,2);
      W(94-9*i,9*i,z+4,w-19,h-8,7-2*i,1,true);
      B(9*i-1,9*i-1,z+h-3,w+2,w-17,3,'metal');
    }
    B(33,25,218,26,24,11,'metal');B(38,30,229,17,15,14,'wood');
    B(43,34,243,9,8,12,'wood');rod([47,38,255],[47,38,281],2.1);
  }),
  b('district','城市街区','City block','错落的塔楼、裙房、街角绿化和道路。','城市 天际线 高层 建筑群 道路',({B,tree,windows:W,c})=>{
    B(-6,-6,-4,181,133,4,'road');B(-4,-4,0,155,108,3,'concrete');
    for(const [x,y,w,d,h,m] of [[0,0,48,56,93,'wood'],[52,3,51,38,156,'glass'],[110,2,34,64,107,'aqua'],[9,62,65,36,51,'roof'],[78,68,65,26,28,'plaster']]){
      B(x,y,3,w,d,h,m==='glass'&&c.mono?'stone':m);
      W(x+2,y+d,5,w-4,h-4,2,Math.floor(h/13),false,2);W(x+w,y+1,7,d-2,h-9,2,2,true,4);
      B(x-1,y-1,h+3,w+2,d+2,3,'plaster');B(x+6,y+6,h+6,12,13,6,'metal',1);
    }
    for(let i=0;i<7;i++)B(3+i*25,115,.1,13,2,0,'plaster',.5);
    for(let j=1;j<6;j++)tree(26*j-4,100,3,.5);
  }),
  b('beacon','海岸灯塔','Coastal lighthouse','收分塔身交错红白色带，顶部设环形平台与灯室。','港口 海岸 灯塔 导航',({cyl,rod,L,c})=>{
    cyl(0,0,0,54,9,'slate',50);cyl(0,0,9,38,5,'stone');
    for(let i=0;i<5;i++)cyl(0,0,14+i*24,35-i*3,24,i%2?'brick':'light',32-i*3);
    cyl(0,0,134,21,9,'slate',32);cyl(0,0,143,32,4,'dark');
    cyl(0,0,147,15,28,'gold');
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      if(a<=2.17||a>5.3)for(const [r,h] of [[15,28],[31,12]])rod([Math.cos(a)*r,Math.sin(a)*r,147],[Math.cos(a)*r,Math.sin(a)*r,147+h],1.4);
    }
    L(ring(0,0,159,31,-.95,2.17),c.ink,1.7);cyl(0,0,175,20,14,'red',2);rod([0,0,188],[0,0,199],2.4);
  }),
  b('pagoda','七层塔','Seven-storey pagoda','七层逐级内收的木塔、出挑飞檐与塔刹。','古建筑 木塔 宝塔 中式',({B,F,c,windows:W,cyl})=>{
    B(-47,-47,0,94,94,9,'concrete');
    for(let i=0;i<7;i++){
      const w=32-i*3,t=w+15,r=w-3,z=9+i*29;
      B(-w,-w,z,2*w,2*w,25,'roof');
      W(-w,w,z+1,2*w,20,3,1,false,2);W(w,-w,z+1,2*w,20,3,1,true,2);
      F([[t,-t,z+24],[t,0,z+19],[t,t,z+24],[r,r,z+29],[r,-r,z+29]],c.dark);
      F([[-t,t,z+24],[0,t,z+19],[t,t,z+24],[r,r,z+29],[-r,r,z+29]],c.slate);
      F([[-r,-r,z+29],[r,-r,z+29],[r,r,z+29],[-r,r,z+29]],c.slate);
    }
    cyl(0,0,212,12,20,'ochre',2);cyl(0,0,232,5,5,'sun',3);
  }),
  b('windmill','风磨坊','Windmill','斜收塔身与绕轴转动的四片格栅风帆。','风车 风力 乡村 农场 转动',({cyl,rod,F,c,B,windows:W,L},t)=>{
    // Fixed framing for the entire blade rotation.
    L([[-91,42,103],[97,42,103],[3,42,202]],'none',0);
    cyl(0,0,0,48,112,'stone',28);
    cyl(0,0,112,34,29,'red',1);B(6,42,0,21,7,33,'wood');W(7,49,0,19,31);
    rod([3,21,103],[3,42,103],7);
    for(let i=0;i<4;i++){
      const a=(t+i)*Math.PI/2;
      const pt=(r,s)=>[3+Math.cos(a)*r-Math.sin(a)*s,42,103+Math.sin(a)*r+Math.cos(a)*s];
      F([pt(20,0),pt(85,0),pt(85,18),pt(20,9)],c.sand);
      for(let j=1;j<8;j++)rod(pt(20+8*j,0),pt(20+8*j,9+1.1*j),1.1,c.fine);
      rod(pt(0,0),pt(89,0),3.6);
    }
    B(0,42,100,7,6,7,'roof');
  },{rise:.12,pitch:.25,depth:.4},[2150,.4,[[0,'水平'],[.24,'迎风'],[.49,'斜转'],[.75,'接近顶部']]]),
  b('factory','锯齿厂房','Sawtooth factory','重复的采光天窗、细高烟囱与装卸口。','工业 工厂 仓库 烟囱',({B,F,c,windows:W,cyl})=>{
    cyl(127,4,0,12,119,'brick',7);cyl(127,4,119,8,5,'shade');
    B(0,17,0,143,75,54,'roof');W(143,21,13,67,35,4,1,true);
    for(let i=0;i<3;i++){
      const x=i*48;
      F([[x,92,54],[x+48,92,54],[x+43,92,79]],c.stone);
      F([[x,92,54],[x,17,54],[x+43,17,79],[x+43,92,79]],c.slate);
      F([[x+48,92,54],[x+48,17,54],[x+43,17,79],[x+43,92,79]],c.glass);
      W(x+3,92,6,41,42,2,1,false,3,2);
    }
    B(56,92,0,34,2,36,'metal');B(51,92,36,43,12,3,'plaster');
  }),
  b('water-tower','高架水塔','Water tower','交叉拉杆支架上的圆筒储水罐。','水箱 水塔 基础设施 工业',({rod,cyl,c,B,L,F})=>{
    for(const y of [-22,22]){
      for(const x of [-22,22]){B(x-5,y-5,0,10,10,7,'stone');rod([x,y,7],[x*.8,y*.8,98],6)}
      for(const x of [-20,20])rod([x,y,19],[-x*.9,y*.8,93],2.2);
    }
    for(const y of [-20,20])rod([22,y,19],[18,-y*.9,93],2.2);
    cyl(0,0,93,35,6,'slate');cyl(0,0,99,33,48,'teal');
    for(const z of [103,126,144])L(ring(0,0,z,33,-.98,2.17),c.ink,3);
    F(envelope([...ring(0,0,147,37),[0,0,173]]),c.red);
  }),
  b('stop','公交候车亭','Bus shelter','薄顶棚、挡风玻璃、路线牌和候车长椅。','公交站 交通 城市 街道',({B,windows:W,L,c})=>{
    B(0,0,0,142,42,4,'concrete');
    B(5,4,4,110,4,66,'glass');
    for(const x of [5,52,87,113])B(x,5,4,3,4,67,'metal');
    B(90,8,14,22,3,46,'plaster');for(let z=22;z<=49;z+=5)L([[94,11,z],[107,11,z]],c.cut,1.2);
    for(const x of [17,73])B(x,13,4,3,13,14,'metal');
    B(12,12,18,69,17,3,'wood');B(1,0,70,119,39,4,'aqua');
    B(128,21,4,4,4,67,'metal');B(122,19,56,16,7,21,'gold');
    W(124,26,59,12,15);
  }),
  b('park-seat','街灯与长椅','Lamp and bench','木条长椅、双柱支座和带方形灯罩的街灯。','路灯 公园 休息 市政 家具',({B,rod,c,cyl})=>{
    for(const x of [12,94]){B(x,4,0,5,28,22,'metal');rod([x,4,21],[x,-1,52],4)}
    for(let j=0;j<4;j++)B(1,2+j*8,22,111,7,3,'wood');
    for(let j=0;j<3;j++)B(1,3-j,29+j*8,111,3,7,'wood');
    cyl(139,8,0,9,6,'slate');cyl(139,8,6,6,22,'dark',3);
    rod([139,8,28],[139,8,129],5);
    B(130,-1,126,18,18,4,'metal');
    B(130,-1,130,18,18,24,'gold');B(126,-5,154,26,26,3,'metal');
    B(126,-5,157,26,26,9,'metal',1.3,[0,0]);
  }),
  b('crosswalk','行人斑马线','Pedestrian crossing','带信号灯和双侧铺装人行道的街道切片。','路口 交通灯 马路 过街 城市',({B,disk,c})=>{
    B(0,0,0,156,116,5,'road');
    for(const y of [0,96])B(0,y,5,156,20,4,'concrete');
    for(let i=0;i<7;i++)B(55,26+10*i,5,45,6,.35,'plaster',.4);
    for(const x of [7,27,113,133])B(x,57,5,15,2,.3,'gold',.4);
    for(const [x,y] of [[32,10],[119,104]]){
      B(x,y,9,4,4,58,'metal');B(x-6,y-2,60,16,8,36,'metal');
      for(let i=0;i<3;i++)disk(x+2,y+6,67+11*i,4,[c.grass,c.gold,c.brick][i]);
    }
  }),
  b('viaduct','轨道高架桥','Rail viaduct','连续桥墩、预制箱梁和两条平行钢轨。','轻轨 轨道 铁路 桥梁 交通',({B})=>{
    for(const x of [15,107,199]){
      B(x-8,3,0,26,33,6,'concrete');B(x,10,6,11,18,58);B(x-2,0,64,15,38,9,'concrete');
    }
    B(0,0,73,232,39,9);B(0,-3,82,232,45,3,'concrete');
    for(let i=0;i<24;i++)B(3+i*9.5,6,85,4,26,2,'wood',.85);
    for(const y of [9,27])B(0,y,87,232,2,3,'metal',1.25);
  }),
  b('subway','地铁入口','Metro entrance','下沉台阶、两侧护壁、玻璃顶棚和入口标识柱。','地铁站 地下 交通 出入口',({B,rod,c,L})=>{
    B(0,0,-4,114,125,4,'concrete');
    for(const x of [4,79]){
      if(x===79)for(let j=0;j<12;j++)B(9,4+j*9,0,70,9,38-j*3,'stone',1.1);
      B(x,0,0,5,113,16,'aqua');
      for(const y of [4,63])B(x,y,16,5,4,87,'metal');
      for(let j=0;j<=5;j++)rod([x+3,j*22,16],[x+3,j*22,54-5*j],1.7);
      rod([x+3,0,54],[x+3,110,29],3);
    }
    B(0,-2,103,90,78,5,'glass');
    for(let i=0;i<4;i++)L([[0,i*22,108],[90,i*22,108]],c.light,1.7);
    B(98,91,0,5,6,86,'metal');B(88,90,77,24,8,24,'aqua');
    L([[92,98,82],[92,98,96],[100,98,86],[108,98,96],[108,98,82]],c.flat?c.light:c.cut,2.3);
  }),
  b('cable-bridge','斜拉桥','Cable-stayed bridge','单塔双索面，桥面由扇形斜索悬吊。','桥梁 道路 交通 拉索',({B,rod,c})=>{
    B(118,0,0,26,47,7,'concrete');B(0,0,26,265,46,8,'concrete');
    for(const y of [0,41]){
      B(126,y,7,12,5,141,'stone');for(let i=1;i<=7;i++)for(const sign of [-1,1]){
        rod([132,y+4,146-i*4],[132+17*sign*i,y+4,34],1.65,c.flat?c.slate:c.ink);
      }
    }
    B(126,0,142,12,46,6,'roof');
    for(const x of [3,244])B(x,2,0,16,42,26);
  },{rise:.12}),
  b('truss','钢桁架人行桥','Truss footbridge','两侧三角钢桁架和上部横撑，桥面铺木板。','桥梁 人行桥 钢结构 步行',({B,rod,c})=>{
    for(const x of [1,188])B(x,0,0,22,40,27);
    B(0,0,27,210,40,6,'wood');
    for(const y of [0,36]){
      for(const z of [33,75])B(0,y,z,210,4,4,'roof',1.2);
      for(let j=0;j<10;j++)rod([j*21,y+2,j%2?75:36],[j*21+21,y+2,j%2?36:75],4.3,c.flat?c.red:c.ink);
    }
    for(let x=0;x<=210;x+=42)B(x-2,0,76,4,40,3,'red',1.1);
  },{rise:.13}),
  b('pier','木栈码头','Timber pier','木桩架起纵向栈道，尽头设横向停靠平台。','码头 栈道 海滨 港口',({B,rail,cyl})=>{
    for(const y of [13,87,158])for(const x of [49,89])cyl(x,y,0,4,41,'soil');
    for(const x of [7,132])for(const y of [7,44])cyl(x,y,0,4,42,'soil');
    for(let i=0;i<6;i++)B(0,i*9,22,140,8,5,'wood',1.1);
    for(let i=0;i<13;i++)B(43,54+i*9,22,53,8,5,'wood',1.1);
    rail(6,5,27,127,17,8);
    for(const x of [7,132])for(const y of [7,44])cyl(x,y,27,4,15,'soil');
    for(const y of [87,158])for(const x of [49,89])cyl(x,y,27,4,14,'soil');
  }),
  b('greenhouse','玻璃温室','Greenhouse','金属斜顶框架和透光窗下的苗床。','植物园 花房 农业 园艺',({B,F,c,windows:W,gable,tree})=>{
    B(0,0,0,91,118,11,'red');
    B(0,0,11,91,118,42,'aqua');W(91,1,11,116,42,6,1,true,1,2);W(0,118,11,91,42,5,1,false,1);
    gable(0,0,53,91,118,33,'sky');
    F([[9,118,56],[82,118,56],[46,118,81]],c.glass);
    B(35,118,0,21,5,46,'wood');W(36,123,4,19,41,1,1,false,1,2);
    B(92,8,0,17,103,9,'wood');for(let i=0;i<7;i++)tree(100,16+14*i,9,.7);
  }),
  b('fountain','广场喷泉','Tiered fountain','双层圆形水盘、中心立柱与向外抛洒的水流。','城市 广场 景观 公园 水池',({cyl,L,c})=>{
    cyl(0,0,0,68,14,'shade');cyl(0,0,14,63,1,'stone',63,'water');
    cyl(0,0,15,15,28,'stone',8);cyl(0,0,43,9,11,'shade',35);cyl(0,0,54,36,5,'stone',36,'sky');
    cyl(0,0,59,6,22,'stone',4);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      for(const [z,r,delta] of [[81,0,24],[58,35,18]]){
        L(Array.from({length:17},(_,i)=>{const t=i/16;return [(r+delta*t)*Math.cos(a),(r+delta*t)*Math.sin(a),z+(r?21:75)*t-(r?64:97)*t*t]}),c.flat?c.blue:c.ink,2.6);
      }
    }
  })
];
