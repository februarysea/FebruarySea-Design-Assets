import {collection,polygon,poly,point,star,round,range,cycle,tau,wave} from '../foundations/illustration.mjs';

const {add,assets}=collection('游戏','game');
export {assets};
const group=(p,x,y,fn,s=1)=>p.group(`translate(${round(x)} ${round(y)}) scale(${round(s)})`,fn);
const repeat=(count,fn)=>range(count,fn);
const bob=t=>Math.sin(t*tau);
function stud(p,x,y,r=7){
  p.dot(x,y,r,'gold',2.5);
  p.hole(`M${x-r*.45} ${y}h${r*.9}`,'ink',2);
}
function glint(p,x,y,r,c='sun'){
  p.path(star(x,y,r,4,.35),c,Math.min(3,r/4));
}
function sprig(p,x,y,s=1){
  group(p,x,y,()=>{
    p.path('M0 7Q-10 2-15-12Q-1-10 2-3Q2-16 14-18Q12-4 6 6Z','deep',2.3);
    p.line('M-25 7h8M15 1h7','coal',2.4);
  },s);
}
function flower(p,x,y){
  p.radial(5,()=>p.oval(x,y-9,5.5,8,'white',1.9),x,y);
  p.dot(x,y,5,'sun',1.6);
}
function cornerGrass(p,i){
  p.rotate(i*90,()=>{
    sprig(p,102,101,i%2?.75:1);
    p.dot(81,120,3,'ink',0);
    if(i%2===0)flower(p,122,120);
    else p.hole('M85 116l7 6 5-8M117 95h8','deep',2.8);
  });
}
// Tiles occupy [60,300) on both axes. Each entry may be placed at a
// 240-unit pitch or cropped to 64 px from the 96 px sprite (x=y=16).
function tile(slug,name,en,note,tags,paint,exits=''){
  add('tile-'+slug,name,en,note+' 按图幅的 2/3 间距拼接。','地块 地图 tile '+tags,(p,t)=>{
    p.rect(60,60,240,240,0,'leaf',0);
    paint(p,t);
    const stroke=p.edge/2;
    p.rect(60+stroke,60+stroke,240-2*stroke,240-2*stroke,0,'none',p.edge);
  });
  assets.at(-1).tile={x:60,y:60,size:240,exits};
}
tile('meadow','野花草地块','Flower meadow','四角草丛与中央一簇白色小花。','草地 花草',p=>{
  repeat(4,i=>cornerGrass(p,i));
  p.oval(179,202,45,12,'jade',0);
  p.hole('M166 201L163 165M175 200L190 153M181 201L202 180','deep',3.4);
  flower(p,162,164);flower(p,192,149);flower(p,202,181);sprig(p,178,201,1.15);
  p.hole('M95 174h11M232 154h10M173 258l7 6 5-8M230 228h8M136 218h10','deep',3);
});
function pathTile(p,d,detail,steps){
  repeat(4,i=>cornerGrass(p,i));
  p.mark(d,'sun');p.hole(detail,'ink',p.edge);
  for(const [x,y,a] of steps)p.rotate(a,()=>{
    p.rect(x-18,y-10,36,20,7,'gold',2.5);p.hole(`M${x-9} ${y+2}h11`,'clay',2);
  },x,y);
}
tile('path','直行小径地块','Trail straight','宽 80 单位的南北通道，转动 90 度可横放。','道路 直路',p=>{
  const d='M140 60V109Q140 142 144 164T140 232V300';
  pathTile(p,d+'H220V243Q220 214 225 178T220 108V60Z',
    'M140 63V109Q140 142 144 164T140 232V297M220 297V243Q220 214 225 178T220 108V63',
    [[175,91,-8],[186,134,5],[179,178,-6],[191,221,12],[174,266,-7]]);
},'NS');
tile('bend','转弯小径地块','Trail bend','北侧入口向东弯折，可旋转连接直路。','道路 弯道',p=>{
  const d='M140 60V129Q140 220 230 220H300';
  pathTile(p,d+'V140H254Q220 140 220 106V60Z',
    'M140 63V129Q140 220 230 220H297M297 140H254Q220 140 220 106V63',
    [[180,88,-7],[182,129,-24],[198,168,-49],[234,180,-85],[274,177,-92]]);
},'NE');
tile('cross','十字岔路地块','Trail crossing','四面通道等宽，中心石砖刻有罗盘。','道路 路口',p=>{
  pathTile(p,'M140 60H220V122Q220 140 238 140H300V220H238Q220 220 220 238V300H140V238Q140 220 122 220H60V140H122Q140 140 140 122Z','M140 63V122Q140 140 122 140H63',[]);
  p.radial(4,()=>{
    p.hole('M140 63V122Q140 140 122 140H63','ink',p.edge);
    p.rect(164,91,32,17,6,'gold',2.5);
  });
  p.dot(180,180,43,'clay');p.dot(180,180,34,'white',2.6);
  p.path(star(180,180,28,4,.36),'rose',2.8);p.dot(180,180,6,'sun',1.7);
},'NESW');
tile('deck','木栈道地块','Timber deck','木板横向排列，边缘有金属铆钉。','木板 码头 地板',p=>{
  repeat(5,i=>group(p,0,i*48,()=>{
    p.rect(63,63,234,42,2,i%2?'gold':'clay',3);
    stud(p,82,84);stud(p,278,84);
    const x=124+i*25;
    p.oval(x,83,12,5,'sun',2);
    p.hole(`M103 80H${x-18}q16-15 36 0H256M107 93H${x-19}q16 6 36 0H251`,'ink',1.9);
  }));
});
function waterLines(p,x,y,w){
  group(p,x,y,()=>{
    p.hole('M0 0Q9 10 18 0T36 0T54 0T72 0','ice',5);
    p.hole('M25 15Q34 23 43 15T61 15','blue',3.5);
  },w);
}
tile('lagoon','浅滩水面地块','Lagoon','错位水纹、气泡和右下角的浮叶。','湖面 海面 水纹',p=>{
  p.rect(60,60,240,240,0,'sky',0);
  [[76,92,1.06],[194,118,1.16],[94,167,1.3],[195,201,.85],[77,244,1.25]].forEach(q=>waterLines(p,...q));
  p.dot(196,87,7,'ice',2.5);p.dot(245,168,5,'ice',2.5);p.dot(124,224,4,'ice',2);
  p.path('M236 250L268 241A33 33 0 1 1 257 225Z','jade');p.hole('M236 250l-8 12','deep',3);
});
tile('shore','海岸地块','Shoreline','左侧沙地与右侧海水之间形成泡沫带。','沙滩 浪花 海面',p=>{
  p.rect(60,60,240,240,0,'sun',0);
  const d='M171 60Q179 89 164 118T171 178T183 241T171 300';
  p.mark(d+'H300V60Z','sky');
  p.mark('M163 60Q171 89 156 118T163 178T175 241T163 300H179Q171 271 191 241T179 178T172 118T179 60Z','white');
  p.hole('M163 63Q171 89 156 118T163 178T175 241T163 297M179 63Q187 89 172 118T179 178T191 241T179 297','ink',2.8);
  waterLines(p,202,105,1);waterLines(p,221,184,.7);waterLines(p,208,254,.98);
  p.path(star(111,184,34,5,.5,.72),'rose',3);p.dot(111,184,6,'gold',2);
  p.oval(101,107,18,9,'gold',3);p.oval(126,241,12,7,'gold',2);
  p.hole('M85 257h11M110 274h9M116 145h9M91 121h7','ink',3);
});
tile('paving','石砖地块','Paving stones','交错石板与少量石缝苔藓。','广场 石路 地板',p=>{
  p.rect(60,60,240,240,0,'coal',0);
  repeat(4,i=>{
    let x=64;
    for(const width of (i%2?[34,77,77,35]:[76,76,74])){
      group(p,x,64+59*i,()=>{
        p.rect(0,0,width,54,8,(x+i)%3?'mist':'steel',3);
        p.hole(`M8 21V10H${width-10}`,'white',3);
        if(width>60)p.hole(`M${width-8} 48l-15-18 2-10`,'coal',2.4);
      });
      x+=3;
      x+=width;
    }
  });
  sprig(p,142,122,.8);sprig(p,222,238,.85);
});

function ledge(p,y,top='jade',side='deep'){
  p.rect(40,y,280,33,7,side);
  p.rect(38,y-7,284,19,6,top);
  p.hole(`M52 ${y+1}H230M256 ${y+1}H282`,'white',3.6);
  for(const x of [61,299])stud(p,x,y+22,5);
}
add('moss-ledge','苔藓浮岛','Moss ledge','断面碎石和垂下的藤蔓围绕草坪。','地形 平台 浮岛 草地',p=>{
  p.path('M47 142L64 202L100 215L125 254L172 266L204 247L232 253L268 219L301 210L315 142Z','clay');
  p.path('M50 148L80 195L120 206L145 239L171 240L190 201L225 201L251 160Z','gold',3);
  p.hole('M138 150L135 177L152 188L148 221M277 166L255 197L225 200L217 221','ink',3);
  p.path('M35 132Q35 114 55 114H305Q327 114 325 142Q323 169 289 156Q272 183 231 159Q206 181 172 155Q153 180 121 153Q94 177 70 156Q34 169 35 132Z','leaf');
  p.hole('M54 129H288','white',4);
  for(const [x,y] of [[91,208],[272,236]]){
    p.line(`M${x} 145q-12 20 -2 39T${x} ${y}`,'deep',4);
    p.path(`M${x} ${y}q-25 5 -16-18q20 1 16 18q21-3 16-22q-16 1-16 22`,'leaf',2.8);
  }
  sprig(p,73,109);sprig(p,289,109);flower(p,262,106);
});
add('rope-bridge','悬索桥平台','Rope bridge','两根承重绳与弧形铺板跨越间隙。','平台 桥 木板',p=>{
  p.tube('M46 82Q180 167 314 82','gold',6);
  p.tube('M46 185Q180 256 314 185','coal',6);
  for(const x of [46,314]){
    p.rect(x-11,58,22,197,5,'clay');p.rect(x-15,70,30,23,4,'gold');p.hole(`M${x-11} 81h22`,'ink',2);
  }
  repeat(9,i=>{
    const x=68+28*i,h=((x-180)/134)**2;
    p.line(`M${x} ${round(124-41*h)}V${round(214-35*h)}`,'ink',3.5);
    p.rotate(-(i-4)*4,()=>p.rect(x-12,202-35*h,24,29,3,'gold'),x,215-35*h);
  });
  p.tube('M46 119Q180 204 314 119','gold',5);
});
add('spring','弹簧跳台','Spring pad','弹簧压缩后释放，顶板沿竖直导轨上升。','平台 跳跃 弹簧 弹跳', (p,t)=>{
  const y=round(86+wave(t-.06*wave(t))*93), h=244-y;
  p.rect(58,251,244,34,9,'coal');p.rect(77,238,206,21,5,'steel');
  for(const x of [116,244]){
    p.rect(x-10,y+22,20,219-y,5,'mist');p.rect(x-15,y,30,43,3,'steel');
    const pts=range(9,i=>[x+(i%2?23:-23),y+23+(h-30)*i/8]);
    p.tube(poly(pts),'sun',7);
  }
  ledge(p,y,'rose','clay');
  p.group('translate(0 '+(y-86)+')',()=>p.hole('M151 61L180 39L209 61','gold',7));
  stud(p,83,267);stud(p,277,267);
},[1250,.03,'伸展 下压 蓄力 回弹']);
add('lift','升降平台','Cable lift','导轨上的升降台与配重块反向运动。','平台 电梯 升降 机关',(p,t)=>{
  const y=round(100+wave(t+.04*wave(t))*146);
  for(const x of [88,272]){
    p.rect(x-9,73,18,233,4,'steel');
    p.tube(`M${x} ${y}V68a19 19 0 1 1 38 0V${340-y}`,'gold',4);
    p.dot(x+19,68,19,'mist');p.dot(x+19,68,8,'steel',2.5);
    p.rotate((y-100)*3,()=>p.hole(`M${x+8} 68h22`,'coal',3.5),x+19,68);
    p.rect(x+26,340-y,24,43,5,'coal');
    p.rect(x-18,y-18,36,53,4,'jade');
  }
  ledge(p,y,'sun','gold');
},[4100,.18,'顶层 下降 下层 上升']);
add('ice-shelf','浮冰平台','Ice shelf','锯齿冰面下方悬着长短不一的冰柱。','平台 冰面 冰柱',p=>{
  p.path('M47 118H315L297 181L262 192L243 250L226 192L192 207L167 281L143 207L114 201L99 238L81 191L58 182Z','sky');
  p.path('M48 118H311L294 163L249 184L245 208L228 168L194 178L167 244L155 173L95 181L89 163L65 164Z','ice');
  p.path('M32 119L54 98L84 105L124 88L152 96L186 92L222 105L284 96L329 123L318 145L264 140L245 163L187 143L136 151L113 131L60 142Z','white');
  p.hole('M131 101l12 19-5 11M268 111l-16 12-17-2M166 183l2 26','blue',4);
  glint(p,82,78,18);glint(p,258,72,12);
});
add('portal-pad','悬浮传送台','Hover pad','上下错开的磁环围绕悬浮台，中心菱形随台面起伏。','平台 悬浮 传送 磁力',(p,t)=>{
  const h=round(14*bob(t));
  p.oval(180,286,89,16,'steel');p.oval(180,277,57,11,'ice');
  for(let i=0;i<3;i++)p.oval(180,255-i*20+h*(i+1)/4,37+17*i,8+i,'none',4,i%2?'blue':'jade');
  group(p,0,h,()=>{
    p.path('M55 164L102 202L168 217H192L258 202L305 164Z','coal');
    p.oval(180,167,133,33,'deep');p.oval(180,150,133,33,'ice');p.oval(180,149,99,20,'jade',2.6);
    p.path('M180 45L215 98L180 141L145 98Z','plum');
    p.hole('M145 98H215M180 45V141','white',3);
    glint(p,234,84,14+5*wave(t)); glint(p,120,72,15-7*wave(t));
  });
},[2400,.57,'居中 下浮 平衡 上浮']);

// Eight independent inventory objects. Keep each silhouette legible at 96 px.
add('chest','铜扣宝箱','Brass chest','铆钉包边的木箱，中间的扣板刻有钥匙孔。','道具 宝箱 收集 储物',p=>{
  p.rect(59,130,242,152,14,'clay');
  p.path('M53 173V124Q53 84 95 84H265Q307 84 307 124V173Z','gold');
  p.hole('M60 129H300M64 207H296M64 243H296','ink',3.4);
  p.rect(52,267,256,23,5,'sun');
  for(const x of [80,253]){
    p.rect(x,84,27,183,3,'sun');
    for(const y of [111,144,200,246])stud(p,x+13,y,5);
  }
  p.rect(49,160,262,20,3,'coal');
  p.path('M145 149H215V202L180 224L145 202Z','sun');
  p.dot(180,177,11,'ink',0);p.mark('M177 177H183L189 201H171Z','ink');
  glint(p,286,78,29);glint(p,240,48,14);
});
add('key','四叶钥匙','Clover key','四瓣镂空匙柄，齿槽朝向外侧。','道具 解锁 钥匙 机关',p=>{
  p.rotate(43,()=>{
    p.path('M163 144H197V230H240V254H223V269H240V293H194V309H163Z','sun');
    p.hole('M177 191V289','clay',4);
    p.radial(4,()=>p.dot(180,70,32,'gold'),180,110);
    p.path(polygon(180,110,53,8,.0625),'sun');
    p.dot(180,110,26,'cut');
    p.rect(151,163,58,19,5,'gold');p.hole('M159 172H181','white',3);
  });
});
add('token','灯塔纪念币','Lighthouse token','外圈刻有短刻度，正面压印灯塔与水纹。','道具 金币 代币 收集',p=>{
  p.dot(180,188,130,'clay');p.dot(180,175,130,'gold');
  p.dot(180,175,113,'sun');p.dot(180,175,92,'gold',3.3);
  p.radial(24,i=>p.hole('M180 67V'+(i%3?74:80),'ink',i%3?2:3.6),180,175);
  p.path('M151 224L164 151H196L209 224Z','white');
  p.path('M157 187L199 174L203 193L154 206Z','rose',2.2);
  p.rect(161,125,38,30,4,'sun');p.rect(153,151,54,10,2,'white',2.5);
  p.path('M148 124L180 102L212 124Z','rose');p.hole('M121 136H143M217 136H239M180 132V145','ink',4);
  p.hole('M132 223Q144 234 156 223T180 223T204 223T228 223','deep',5);
});
add('quartz','三棱晶簇','Quartz cluster','长短不一的三枚切面晶石。','道具 宝石 矿石 收集',p=>{
  function crystal(x,y,a,c,s){
    group(p,x,y,()=>p.rotate(a,()=>{
      p.path('M-43-135L0-198L43-135V-19L0 0L-43-19Z',c);
      p.path('M-43-135L0-198L8-126V-9L-43-19Z','ice');
      p.path('M-43-135L0-198L43-135L8-117Z','white',3);
      p.hole('M-28-107V-55M-28-42V-35','white',4.5);
    },0,0),s);
  }
  crystal(176,277,5,'plum',1.22);crystal(149,281,-29,'blue',.9);crystal(208,283,36,'jade',.86);
  p.path('M78 289L101 260L138 267L166 248L195 269L228 257L282 292L271 306H94Z','steel');
  p.hole('M140 267L122 285M197 271L218 288','ink',3.8);
  glint(p,92,102,20);glint(p,270,93,16);
});
add('lantern','提灯','Camp lantern','提环、防风玻璃和一团轻轻摆动的灯焰。','道具 灯光 照明 露营',(p,t)=>{
  p.tube('M104 159V104C104 6 256 6 256 104V159','steel',9);
  p.rect(102,129,156,146,38,'ice');p.rect(127,87,106,66,15,'coal');
  p.rect(116,73,128,29,9,'jade');p.path('M88 133Q132 101 180 102Q228 101 272 133V148H88Z','deep');
  p.hole('M115 135H245','white',4);
  p.path(`M180 258C125 256 143 206 153 194Q164 210 167 206Q168 181 ${round(182+12*bob(t))} ${round(157+13*wave(t))}C187 185 234 201 209 244Q197 258 180 258Z`,'gold',3);
  p.path('M181 250Q157 244 182 212Q201 240 181 250Z','sun',2.3);
  for(const x of [97,245])p.rect(x,145,18,130,7,'steel');
  p.rect(86,264,188,41,8,'deep');p.rect(77,296,206,17,6,'jade');stud(p,180,282,11);
  for(const i of [-1,1])glint(p,180+i*125,192+12*bob(t),13+5*wave(t));
},[1900,.21,'灯焰升起 向右偏 收拢 向左偏']);
add('seed','种子袋','Seed pouch','束口袋的圆标签上印着一枚双叶幼苗。','道具 种植 收集 背包',p=>{
  p.path('M128 128L98 66L147 72L181 42L205 76L254 59L231 128C309 209 314 307 230 307H133C37 307 64 202 128 128Z','sun');
  p.hole('M152 120L133 89M178 118L186 78M202 118L223 94M104 247L109 272L126 281M249 168L263 206','clay',5);
  p.dot(179,222,56,'white');p.hole('M179 251V218','deep',5);
  p.path('M179 228Q149 234 143 205Q176 198 179 228ZM179 219Q178 189 211 186Q212 218 179 219Z','leaf',3);
  p.rect(121,113,117,23,9,'clay');
  p.tube('M202 126Q248 77 263 104Q288 139 199 126Q268 161 245 178Q212 191 202 126','rose',7);
  p.dot(203,126,12,'rose');
});
add('boots','踏云短靴','Cloud boots','后跟带三片羽饰的高帮靴。','道具 靴子 装备 行走',p=>{
  p.rotate(-13,()=>{
    p.path('M114 89L219 99L208 177Q229 224 288 228Q317 234 306 272H101L110 214Z','rose');
    p.rect(102,81,129,33,8,'gold');
    p.path('M99 254H310V278H191L166 271L164 285H97Z','coal');
    p.path('M235 207Q290 189 309 234V254H257Q246 231 235 207Z','sun');
    p.hole('M180 137H214M178 159H211M177 183L214 177M192 206L225 192','ink',5);
    p.path('M137 233Q64 229 54 194H74Q44 176 43 152L64 155Q37 132 35 100Q148 122 157 197Z','white');
    p.hole('M63 155L109 170M72 194L113 200','blue',3.5);
    stud(p,137,217,12);
  });
});
add('magnet','拾取磁铁','Pickup magnet','双极磁铁周围有三枚靠近的圆片。','道具 磁力 吸附 装备',p=>{
  p.rotate(-30,()=>{
    p.path('M78 96H136V189A44 44 0 0 0 224 189V96H282V189A102 102 0 0 1 78 189Z','rose');
    for(const x of [78,224])p.rect(x,75,58,50,4,'mist');
    p.hole('M89 160V190Q92 246 143 266','white',5);
    p.hole('M96 99H118M107 88V110M242 99H264','ink',5);
  });
  for(const [x,y,r] of [[66,153,14],[111,69,16],[272,80,22]]){
    p.dot(x,y,r,'gold');p.dot(x,y,r*.52,'sun',2);
  }
});

// Looping feedback cues. Radii and surface contacts vary with phase.
add('gate','星环传送门','Star gate','拱门内的同心波纹围绕四角星旋转。','交互 特效 传送 入口',(p,t)=>{
  p.path('M70 285V159A110 110 0 0 1 290 159V285Z','steel');
  p.path('M98 285V159A82 82 0 0 1 262 159V285Z','deep');
  p.radial(6,i=>{if(i<=3)p.hole('M62 159H99','ink',4)},180,159);
  p.rect(54,266,252,40,8,'coal');p.rect(88,252,184,21,7,'mist');
  for(const x of [84,276])p.rect(x-22,217,44,50,6,'steel');
  p.path(polygon(180,65,32,6),'gold');p.path(star(180,65,17,4,.44),'white',2.2);
  p.rotate(t*360,()=>{
    p.radial(3,()=>p.hole('M180 110Q222 113 235 154T193 213','ice',5),180,171);
    p.dot(180,123,7,'sun',2.5);
  },180,171);
  p.path(star(180,171,25+9*wave(t),4,.44),'sun');
},[2900,.17,'开启 向右旋转 星心扩大 向左回旋']);
add('landing','落地尘云','Landing dust','两侧尘团在地面相遇后向外散开。','交互 特效 着陆 烟尘',(p,t)=>{
  const lift=wave(t),spread=8*bob(t);
  for(const sign of [1,-1])p.group(`translate(180 0) scale(${sign} 1)`,()=>{
    const x=round(50+46*lift+spread),y=round(233-35*lift);
    group(p,x,y,()=>{
      p.path('M-45 19C-60-1-39-17-26-14C-33-61 31-58 27-19C70-18 65 24 40 24Z','mist');
      p.hole('M-13-27Q5-39 15-19','white',4.5);
    },.65+.3*lift);
    p.dot(x+29,round(y-47),9,'gold',3);p.dot(x+45,round(y-76),5,'clay',2.6);
    p.hole(`M8 269H${x+34}M${x+41} 269h12`,'ink',4.5);
    p.hole(`M36 190l${-15-13*lift} -37M50 172l-25-52`,'gold',4);
  });
  p.path(star(180,146-22*lift,24+14*lift,4,.32),'sun',3);
},[960,.43,'触地 扩散 扬尘 沉降']);
add('flag','存档旗','Checkpoint flag','刻有星纹的旗帜在路标上方起伏。','交互 起点 存档点 路标',(p,t)=>{
  p.rect(71,285,183,26,8,'steel');p.rect(90,262,91,29,4,'mist');
  p.rect(123,60,22,207,4,'clay');p.dot(134,57,20,'gold');
  const x=round(269+16*bob(t)),y=round(12*bob(t+.25));
  p.path(`M145 81C195 ${64+y} 226 ${101-y} ${x+15} 81L${x-9} 126L${x+12} 177C233 ${202-y} 198 ${158+y} 145 179Z`,'rose');
  p.path(star(201,130+y*.24,30,5,.53,bob(t)*.02-.25),'sun',3);
  p.hole('M130 213V248','white',3.6);sprig(p,217,278);
  glint(p,74,128+11*bob(t),14+5*wave(t));glint(p,82,190,9);
},[2150,.25,'展开 扬起 飘动 收拢']);
add('shield','环形护罩','Bubble shield','半透明感的外轮廓环绕带勾标的盾牌。','交互 特效 防护 状态',(p,t)=>{
  const r=120+10*bob(t);
  p.dot(180,179,r,'ice');p.dot(180,179,r-13,'sky',3);
  p.path('M180 94Q216 118 247 118V179Q245 235 180 265Q115 235 113 179V118Q151 116 180 94Z','jade');
  p.hole('M180 105V249','deep',3.2);
  if(p.mono)p.hole('M141 176L170 203L220 149','ink',11);
  else p.tube('M141 176L170 203L220 149','sun',11);
  p.rotate(360*t,()=>{
    p.radial(3,i=>{
      const x=180+(i===1?3:0);
      glint(p,x,180-r,i===0?18:12);
    });p.hole('M119 77Q132 67 148 64','white',5);
  });
},[2300,.17,'成形 扩张 环绕 聚拢']);
add('pickup','拾取闪光','Pickup glint','主星周围的短光线与星点依次闪动。','交互 特效 拾取 闪光',(p,t)=>{
  const r=56+25*wave(t);
  p.rotate(18*bob(t),()=>{
    p.path(star(180,180,r,4,.46),'gold');p.path(star(180,180,r*.56,4,.43),'white',3.2);
  });
  p.radial(8,i=>{
    const d=21*wave(t+i/8);
    if(i%2)glint(p,180,81-d,14+8*wave(t+i/8));
    else p.hole(`M180 ${round(89-d)}v-37`,'gold',6);
    p.dot(207,74+d,4.5,'jade',2.2);
  },180,180,38*bob(t));
},[1250,.46,'萌发 闪烁 放亮 收束']);
add('charge','蓄能环','Energy gauge','三组弧形指示器围绕能量核心移动。','交互 特效 蓄力 充能',(p,t)=>{
  p.dot(180,180,82,'coal');
  p.dot(180,180,66,'deep',2.4);
  p.path('M195 123L145 184H176L163 234L218 171H183Z','sun');
  p.rotate(t*360,()=>{
    p.radial(3,i=>{
      p.tube('M180 63A117 117 0 0 1 295 198',i===0?'gold':'jade',15);
      p.dot(180,63,12,i===0?'rose':'white',2.5);
    });
  });
  p.radial(24,i=>p.hole(`M180 42V${i%2?47:53}`,i%2?'steel':'gold',3.6));
},[1800,.08,'起点 右旋 下移 左旋']);
add('recover','恢复爱心','Recovery heart','爱心按双拍节奏跳动，十字标记缓缓浮升。','交互 特效 恢复 生命',(p,t)=>{
  const beat=.91+.12*wave(t*2)+.045*bob(t);
  group(p,180,185,()=>{
    p.path('M0 103C-24 77-116 14-90-52C-76-93-26-94 0-53C26-94 76-93 90-52C116 14 24 77 0 103Z','rose');
    p.path('M-11-30H11V-6H35V16H11V40H-11V16H-35V-6H-11Z','white',3);
    p.hole('M-76 -34Q-70-61-49-63','white',6);
  },beat);
  repeat(5,i=>{
    const k=cycle(t+i/5),x=[51,282,135,307,86][i],y=[267,115,94,266,136][i];
    group(p,x,y-55*k,()=>p.hole('M-9 0H9M0-9V9','jade',5),.05+.97*Math.sin(Math.PI*k));
  });
},[1550,.18,'起搏 跳动 回落 复跳']);
add('seedling','萌芽反馈','Seedling bloom','叶片从土堆中展开，花朵随节奏绽放。','交互 特效 生长 植物',(p,t)=>{
  const growth=.25+.75*wave(t), h=round(140*growth);
  p.path('M60 286Q75 251 120 262Q127 234 170 241Q211 224 231 255Q283 249 303 286Z','clay');
  p.hole('M88 281l16-6M222 275l28-4','gold',4);
  p.tube(`M180 262Q${round(155+17*bob(t))} ${round(254-h*.5)} 180 ${253-h}`,'leaf',8);
  for(const s of [-1,1])p.group(`translate(172 ${round(264-h*.4)}) scale(${s} 1)`,()=>{
    p.rotate(35*growth,()=>{
      p.path('M0 0Q-20 -77-88 -57Q-84 8 0 0Z','leaf');
      p.hole('M-2-1L-62-42','deep',3);
    },0,0);
  });
  group(p,180,253-h,()=>flower(p,0,0),1+2*growth);
  glint(p,74,189-60*growth,8+10*growth);glint(p,286,170-44*growth,7+12*growth);
},[2800,.45,'破土 展叶 绽放 收叶']);
