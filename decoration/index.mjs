// All ornaments use transparent margins. The six frames are open in the
// middle so a slide title or an illustration can sit behind them.
import {collection,range,poly,polygon,star,point} from '../foundations/illustration.mjs';
const {assets,add}=collection('装饰','deco');
export {assets};
const series=(slug,label,keywords)=>(key,name,en,description,tags,draw)=>
  add(slug+'-'+key,name,en,description,label+' '+keywords+' '+tags,draw);
const frame=series('frame','边框','相框 标题 留白');
const arrow=series('arrow','箭头','指向 方向');
const tag=series('label','标签','标题 文字');
const divider=series('rule','分隔线','分割线 章节');
const tile=series('tile','纹理','无缝 平铺 图案 背景');
const corners=(group,draw)=>{
  for(const sx of [-1,1])for(const sy of [-1,1])
    group(`translate(${sx===1?0:360} ${sy===1?0:360}) scale(${sx} ${sy})`,draw);
};

frame('crop','取景角框','Viewfinder','四角保留取景标和定位点，边线中间敞开。','取景器 对焦 拍照',({group,line,dot})=>{
  corners(group,()=>{
    line('M28 128V79H80','ink',8);
    line('M43 112V94H62','jade',4);
    dot(45,64,4,'rose',1.4);
  });
  line('M170 79H190 M170 281H190 M28 173V187 M332 173V187','steel',3);
});
frame('theatre','折角剧院框','Art Deco frame','双层阶梯轮廓和两组对称扇形花饰，中央可叠加题字。','装饰艺术 剧院 复古',({line,group,path})=>{
  corners(group,()=>{
    line('M25 180V111H44V91H62V72H155','ink',4.5);
    line('M35 180V121H54V101H72V82H150','gold',3);
    path('M25 75L42 80L25 97Z','sun',2);
  });
  for(const sy of [1,-1])group('translate(0 '+(sy===1?0:360)+') scale(1 '+sy+')',()=>{
    path('M151 76L156 59L172 62L180 47L188 62L204 59L209 76L180 93Z','gold',2);
    line('M157 60L180 91L172 62 M188 62L180 91L203 61','ink',2);
  });
});
frame('film','胶片画框','Film gate','上下两轨等距片孔，中央透明窗口适合叠放横图。','电影 胶卷 照片',({rect,line})=>{
  for(const y of [67,259]){
    rect(24,y,312,34,3,'coal',2.3);
    range(12,i=>rect(34+25*i,y+10,17,14,2,'cut',0));
  }
  line('M26 100V260M334 100V260','ink',5);
  line('M37 105V255M323 105V255','steel',2.6);
});
frame('stamp','邮票齿孔框','Stamp border','四边用等距半圆齿孔围合，内侧用细线收边。','邮票 信件 明信片',({line,rect})=>{
  let d='M36 72';
  for(const [count,dx,dy] of [[16,18,0],[12,0,18],[16,-18,0],[12,0,-18]])d+=('a9 9 0 0 1 '+dx+' '+dy).repeat(count);
  line(d+'Z','deep',5);
  rect(47,83,266,194,3,'none',2.5,'ink');
  line('M59 94H301V266H59Z','gold',2.1,'4 6');
});
frame('laurel','月桂花环','Laurel wreath','对称的两枝月桂沿椭圆生长，上方留出开口。','叶片 荣誉 花环',({group,path,line,dot})=>{
  for (const sx of [-1,1])group('translate('+(sx===1?0:360)+' 0) scale('+sx+' 1)',()=>{
    line('M201 315Q191 306 180 303C-5 251 39 100 128 68','deep',4);
    for(const [x,y,a] of [[134,285,-70],[98,260,-47],[72,228,-26],[59,188,0],[64,148,20],[81,113,36],[110,80,53]]){
      group(`translate(${x} ${y}) rotate(${a})`,()=>{
        path('M0 0Q3 -31 31 -34Q27 -9 0 0Z','jade',1.9);
        path('M0 -3Q-29 -19 -22 -48Q1 -36 0 -3Z','leaf',1.9);
      });
    }
  });
  dot(180,303,8,'gold',2);
});
frame('orbit','星轨椭圆框','Orbit medallion','双椭圆之间布置星芒、圆点和短刻度。','星空 天体 椭圆',({oval,path,group,dot,line})=>{
  oval(180,180,150,106,'none',3.6);
  oval(180,180,140,96,'none',2.2,'steel');
  corners(group,()=>{
    path(star(70,106,20,4,.3),'sun',2);dot(48,85,4,'gold',2);
    line('M86 63V78M78 71H94','jade',3);
  });
});

arrow('fold','折带箭头','Folded arrow','带折面的宽箭身折向右上，尾部采用燕尾裁口。','斜向 折纸 色带',({path,line})=>{
  path('M27 202L126 207L174 283L25 271L55 238Z','ice');
  path('M126 207L203 151L174 283Z','deep');
  path('M126 207L232 112L189 91L315 63L311 195L280 164L174 283Z','jade');
  line('M174 211L243 148','white',5);
});
arrow('split','分岔箭头','Branching routes','从左侧一条主线分出上下两条路线。','分叉 分流 路径',({tube,path,dot})=>{
  tube('M45 180H113C171 180 150 106 212 106H264','sky',24);
  tube('M102 180H113C171 180 150 254 212 254H264','jade',24);
  path('M248 66L320 106L248 146Z','sky');
  path('M248 214L320 254L248 294Z','jade');
  dot(108,180,18,'white');dot(108,180,7,'ink',0);
});
arrow('cycle','双向循环箭头','Two-step cycle','两段弧形宽箭头首尾相接，中心可放图标。','循环 往复 更新',({path,rotate})=>{
  for(const [angle,color] of [[0,'jade'],[180,'gold']])
    rotate(angle,()=>path('M54 175A126 126 0 0 1 266 88L293 62L306 159L210 149L236 120A84 84 0 0 0 97 175Z',color));
});
arrow('loop','手写绕圈箭头','Looped arrow','笔迹在中间打一个回环，指向右上角。','手绘 圈注 绕圈',({line,mono})=>{
  line('M34 257C124 282 209 91 134 101C63 110 92 303 306 95','ink',mono?10:7);
  line('M248 96Q281 100 315 83Q302 119 303 149','ink',mono?10:7);
  line('M32 237Q60 241 81 224M22 220L42 219','rose',4.5);
});
arrow('stair','阶梯箭头','Stair-step arrow','三级直角折线向上递进，末端越过最后一级台阶。','递进 台阶 上升',({path,line})=>{
  path('M27 253H98V196H169V139H240V99H212L261 43L313 99H284V180H212V237H141V294H27Z','plum');
  line('M44 274H118V217H190V160H262V100','white',4);
});
arrow('return','折返箭头','Return arrow','从右下折回左侧，尾部保留三段短划。','回退 回车 返回',({path,rect})=>{
  path('M115 65L27 132L115 199V156H213C289 156 289 251 213 251H193V297H216C358 297 358 109 216 109H115Z','rose');
  for(const [x,w] of [[137,34],[95,23],[63,14]])rect(x,250,w,47,4,'gold',2.6);
});

tag('banner','燕尾横幅','Ribbon banner','两端有翻折的燕尾带，中央可排一行标题。','横幅 彩带 标题',({path,group,rect})=>{
  for(const sx of [-1,1])group('translate('+(sx===1?0:360)+' 0) scale('+sx+' 1)',()=>{
    path('M21 159H96V253H21L47 205Z','rose');
    path('M65 215L96 253V215Z','clay');
  });
  rect(65,109,230,107,3,'sun');
});
tag('ticket','票根标签','Ticket stub','带半圆侧缺口、撕取线和短条码的横票。','门票 条码 票券',({path,line,hole})=>{
  path('M32 103H328V158A22 22 0 0 0 328 202V257H32V202A22 22 0 0 0 32 158Z','ice');
  line('M56 126H234M56 234H234','jade',3);
  for(let i=0;i<8;i++)hole('M256 '+(109+i*19)+'v9','ink',3.5);
  [4,9,3,7,4].forEach((w,i)=>hole('M'+(270+9*i)+' 134V224','ink',w));
});
tag('hang','穿绳吊牌','Hang tag','左侧有穿绳金属环，纸牌内留出大块空白。','挂牌 价格 卡片',({path,dot,line})=>{
  path('M88 142L137 99H322V261H137L88 218Z','sun');
  dot(127,180,15,'gold');dot(127,180,7,'cut',0);
  line('M127 181C87 179 83 98 40 132C7 167 74 192 86 119','coal',4.4);
  line('M156 113V247','gold',2.7,'5 5');
});
tag('note','胶带便签','Taped note','顶边贴有一条撕口纸胶带，右下角折起。','便签纸 便利贴 备忘',({path,rotate,line})=>{
  path('M64 80H296V243L248 291H64Z','white');
  path('M248 291V243H296Z','mist');
  rotate(-5,()=>{
    path('M125 58H235L229 66L235 74L229 83L235 92H125L131 84L125 76L131 66Z','ice',2);
    for(let x=143;x<225;x+=14)line('M'+x+' 62l-9 25','jade',2.3);
  },180,75);
});
tag('status','状态胶囊','Status pill','左侧状态灯由三道辐射弧围住，右边可加短文字。','状态标记 在线 徽标',({rect,dot,line,hole})=>{
  rect(25,122,310,116,58,'mist');
  dot(85,180,16,'jade');
  for(const r of [25,35,45])line('M'+(85-r*.71)+' '+(180-r*.71)+'a'+r+' '+r+' 0 0 0 0 '+(r*1.42),'deep',3.8);
  hole('M133 148V212','steel',3.3);
});
tag('seal','花边徽章','Rosette seal','圆形空白印面外侧有压纹和两条短绶带。','印章 奖章 圆标',({path,dot,group,radial})=>{
  for(const sx of [-1,1])group('translate('+(sx===1?0:360)+' 0) scale('+sx+' 1)',()=>{
    path('M134 187L93 317L132 304L159 329L179 215Z','rose');
  });
  path(star(180,145,116,24,.924),'sun',3);
  dot(180,145,95,'gold');dot(180,145,84,'white',2);
  radial(24,()=>dot(180,44,2.6,'ink',0),180,145);
});

divider('lunar','月相分隔线','Lunar phases','中心圆月两侧依次排布半月和弯月。','月亮 天体 对称',({line,dot,path,group})=>{
  line('M22 180H60M300 180H338','steel',3.5);
  dot(180,180,28,'sun',3);
  for(const sx of [-1,1])group('translate('+(sx===1?0:360)+' 0) scale('+sx+' 1)',()=>{
    path('M124 159A21 21 0 0 1 124 201Z','gold',2.6);
    path('M83 166A14 14 0 0 1 83 194Q96 180 83 166Z','jade',2.6);
  });
});
divider('sprig','枝叶分隔线','Paired sprigs','枝条向两侧舒展，中间以一枚六瓣花相接。','植物 花朵 叶子',({line,group,path,oval,dot,radial})=>{
  radial(6,()=>oval(180,163,7,13,'sun',1.7));
  dot(180,180,7,'rose',2);
  for(const sx of [-1,1])group('translate('+(sx===1?0:360)+' 0) scale('+sx+' 1)',()=>{
    line('M25 180Q85 162 145 180','deep',3.2);
    for(const [i,x] of [64,94,124].entries()){
      const y=[172,172,175][i];
      path(`M${x} ${y}q-20 -1 -26 -23q22 2 26 23Z`,'jade',1.8);
      path(`M${x+9} ${y}q-10 23 -33 21q10 -20 33 -21Z`,'leaf',1.8);
    }
  });
});
divider('waveform','声谱分隔线','Audio waveform','中心排列长短不一的音频脉冲，两端缩成圆点。','音频 音乐 播客',({line,mono})=>{
  const samples=[0,1,1,3,2,5,4,8,5,2,3,5,8,10,7,6,9,4,2,5,7,4,6,4,2,3,1,1,0];
  samples.forEach((a,i)=>line('M'+(26+11*i)+' '+(179-a*5)+'v'+(2+a*10),a>7?'rose':a>3?'jade':'deep',mono?7:6));
});
divider('knot','编结分隔线','Woven knot','两条绳索在中央穿插成结，向外延长为平行线。','编织 交叉 绳结',({line,hole,mono})=>{
  const strand=(d,c)=>{line(d,mono?'cut':'ink',16);line(d,c,9)};
  strand('M28 166H123C156 166 162 218 189 218S227 166 251 166H332','jade');
  strand('M28 194H126C155 194 161 142 185 142S218 194 248 194H332','gold');
  strand('M185 218C211 218 221 177 241 168','jade');
  hole('M52 163V169M52 191V197M308 163V169M308 191V197','ink',2.5);
});
divider('range','山脊分隔线','Ridge line','地平线向中心隆起为三座错落的山峰，右侧有落日。','山峰 日落 风景',({path,line,dot,hole})=>{
  dot(219,161,21,'sun',2.7);
  path('M92 208L144 151L180 201L220 167L266 208Z','ice',2.8);
  path('M127 208L181 128L235 208Z','jade',3.2);
  hole('M160 162L171 171L182 157L191 170L201 158','white',3.4);
  line('M24 208H336','ink',4);
});
divider('circuit','电路分隔线','Circuit traces','两组错层走线在中心的菱形触点汇合。','技术 节点 印刷电路',({path,line,dot,rotate})=>{
  for(const a of [0,180])rotate(a,()=>{
    line('M28 180H96L120 156H151L166 171','deep',4);
    line('M64 201H135L157 180','steel',3.5);
    dot(31,180,7,'jade',2.7);dot(66,201,5,'sky',2);
  });
  path(polygon(180,180,25,4),'ice',3);dot(180,180,7,'ink',0);
});

// Each centre lies half a period inside the boundary. The exported square
// is the repeat unit, including its transparent gutter.
const repeat=(count,fn)=>range(count,j=>range(count,i=>fn((i+.5)*360/count,(j+.5)*360/count,i,j)));
tile('dots','网点底纹','Halftone dots','圆点大小随横纵位置周期变化，可按正方形平铺。','半色调 圆点',({dot})=>{
  const radius=[0,1,3,4,3,1];
  repeat(12,(x,y,i,j)=>{
    const k=radius[i%6]+radius[j%6];
    dot(x,y,2.25+k*.8,k>4?'jade':'steel',1.4);
  });
});
tile('weave','斜纹编织','Twill weave','四根平行短线为一组，交替方向组成交织纹。','布料 织物 斜线',({line,rotate})=>{
  repeat(6,(x,y,i,j)=>rotate((i+j)%2?45:-45,()=>{
    for(const dx of [-11,-4,4,11])line('M'+(x+dx)+' '+(y-16)+'v32',(i+j)%2?'plum':'deep',4.2);
  },x,y));
});
tile('stars','星芒底纹','Stellar repeat','四角长星和圆点交替分布，疏密保持一致。','星星 闪烁 四角星',({path,dot})=>{
  repeat(8,(x,y,i,j)=>{
    if((i+j)%2)dot(x,y,4,'jade',2);
    else path(star(x,y,13,4,.34),i%2?'sun':'gold',2);
  });
});
tile('waves','海浪底纹','Wave crests','三层同心波峰配以浪尖水滴，交错倒置排列。','海水 波浪 海洋',({line,rotate,dot})=>{
  repeat(6,(x,y,i,j)=>rotate((i+j)%2?180:0,()=>{
    for(const r of [6,13,20])line(`M${x-r} ${y+9}a${r} ${r} 0 0 1 ${2*r} 0`,r===20?'deep':r===13?'jade':'blue',3.8);
    dot(x,y-17,3,'sky',1.7);
  },x,y));
});
tile('quilt','拼布底纹','Patchwork tiles','色块拼成风车和菱形，中心留出小方孔。','风车 马赛克 拼花',({path,radial})=>{
  repeat(4,(x,y,i,j)=>radial(4,k=>{
    path(poly([[x-4,y-4],[x-35,y-4],[x-35,y-35],[x-17,y-35]])+'Z',((i+j)%2?['gold','rose']:['jade','ice'])[k%2],2.5);
  },x,y));
});
tile('botanical','枝芽底纹','Botanical repeat','小枝、叶片与浆果组合，隔行调转生长方向。','花草 叶片 浆果',({line,dot,path,group})=>{
  repeat(4,(x,y,i,j)=>group(`translate(${x} ${y}) rotate(${(i+j)%2?-135:45})`,()=>{
    line('M0 32V-21','deep',3.5);
    path('M0 13Q-26 11 -27 -12Q-2 -11 0 13Z','leaf',2);
    path('M0 -1Q21 -1 24 -24Q1 -22 0 -1Z','jade',2);
    dot(-6,-25,8,'rose',2);
    dot(14,21,4,'gold',1.8);
  }));
});
for(const asset of assets)if(asset.id.startsWith('deco-tile-'))asset.tileable=true;
