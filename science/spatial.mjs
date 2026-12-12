import {collection,range,poly,polygon,point,round,wave,cycle} from '../foundations/illustration.mjs';
const {assets,add}=collection('科研','sci');
export {assets};
// All illustration data are synthetic. Locations are reused across linked panels.
const places=[[66,91],[108,211],[220,82],[201,210],[282,136],[148,136],[98,271],[202,278],[275,255],[91,159],[275,77]];
const streets='M51 40V320M110 40V320M168 40V320M243 40V320M305 40V320M36 61H324M36 113H324M36 181H324M36 235H324M36 301H324M42 277Q128 261 163 186T317 92M82 41Q77 116 125 172T209 318';
const grid=(p,n=6,left=45,top=45,w=270)=>{
  let d='';for(let i=0;i<=n;i++)d+='M'+(left+i*w/n)+' '+top+'v'+w+'M'+left+' '+(top+i*w/n)+'h'+w;
  p.line(d,'steel',p.mono?3:2);
};
function origin(p,x,y){
  p.dot(x,y,11,'white',4,'jade');p.dot(x,y,4,'ink',0);
}
function target(p,x,y,r=12){p.path(polygon(x,y,r,4),'rose',2)}
function base(p,withDots=true){
  p.line(streets,'steel',p.mono?2:2.7);
  if(withDots)for(const [x,y] of places)p.dot(x,y,8,'coal',2,'white');
}
function arrow(p,x,y,X,Y,c='ink',w=4){
  const angle=Math.atan2(Y-y,X-x)/(2*Math.PI);
  p.line(poly([[x,y],[X,Y]]),c,w);
  p.path(poly([point(X,Y,13,angle+.42),[X,Y],point(X,Y,13,angle-.42)])+'Z',c,2,c);
}
function trace(p,pts,t){
  const l=pts.slice(1).map(([x,y],i)=>Math.hypot(x-pts[i][0],y-pts[i][1]));
  let s=wave(t)*l.reduce((a,b)=>a+b,0),j=0;
  while(j<l.length-1&&s>l[j])s-=l[j++];
  const [x,y]=pts[j].map((v,i)=>v+(pts[j+1][i]-v)*s/l[j]);
  p.line(poly(pts.slice(0,j+1).concat([[x,y]])),'jade',8);
  p.dot(x,y,10,'rose',3);
}

add('roads','城市路网','Street network','交叉点是节点，街段是边，主干路加粗。','城市 道路 路网 节点 交通',p=>{
  base(p,false);
  p.line('M36 181H324M168 40V320','jade',9);
  for(const x of [51,110,168,243,305])for(const y of [61,113,181,235,301])
    p.dot(x,y,x===168||y===181?8:5,'white',3,x===168||y===181?'deep':'coal');
});
add('trace','行走轨迹','Walking trajectory','沿固定街网往返。圆圈和菱形分别表示起点和终点。','移动 轨迹 GPS 出行', (p,t)=>{
  base(p,false);const pts=[[51,301],[51,235],[110,235],[110,181],[243,181],[243,113],[305,113],[305,61]];
  p.line(poly(pts),'blue',4,'6 8');trace(p,pts,t);origin(p,...pts[0]);target(p,...pts.at(-1));
},[5200,.34,'起点去程 中段去程 折返 中段回程']);
add('catchment','步行服务区','Walking catchments','同一起点的两组示意范围，外层实线，内层虚线。','等时圈 可达性 步行 15分钟',p=>{
  const outside='M57 143L101 115L115 71L153 75L187 47L218 70L249 69L265 117L307 140L284 186L290 229L243 247L213 297L143 287L102 246L62 230L69 192Z';
  const inside='M111 151L155 121L197 104L237 151L256 179L217 201L202 245L146 227L133 200L101 186Z';
  p.path(outside,'ice',3.5,'jade');p.path(inside,p.mono?'cut':'sun',0);
  base(p);p.line(inside,'rose',4,'10 6');origin(p,168,181);
});
add('poi','兴趣点分布','Service locations','以圆、方、菱形区分三类服务设施。','服务设施 地图 POI 店铺',p=>{
  base(p,false);
  places.forEach(([x,y],i)=>{if(i%3===0)target(p,x,y,13);else if(i%3===1)p.rect(x-9,y-9,18,18,1,'sky');else p.dot(x,y,10,'jade')});
});
add('pop-grid','人口格网','Population grid','网格内的点数表示示意人口数量，保留中心点。','栅格 空间网格 居住人口 密度',p=>{
  for(let i=0;i<16;i++){
    const x=50+i%4*65,y=50+Math.floor(i/4)*65,n=[1,3,2,0,4,8,6,1,1,6,9,5,2,3,4,1][i];
    if(n>5)p.rect(x,y,65,65,0,'ice',0);
    for(let k=0;k<n;k++)p.dot(x+16+16*k%48,y+16+16*Math.floor(k/3),5,'jade',1.6);
  }
  grid(p,4,50,50,260);p.rect(180,180,65,65,0,'none',5,'rose');
});
add('heatmap','空间热力图','Density raster','两个模拟热点，同一个色阶对应相近的密度。','空间 热图 密度 栅格 kernel',p=>{
  for(let i=0;i<100;i++){
    const x=i%10,y=Math.floor(i/10);
    const v=Math.exp(-((x-3)**2+(y-6)**2)/6)+.87*Math.exp(-((x-7)**2+(y-2)**2)/5);
    const c=['mist','ice','sky','jade','deep'][Math.floor(v*4.92)];
    if(p.flat||p.schematic||p.shaded)p.rect(42+x*28,42+y*28,24,24,2,c,0);
    else {if(!p.mono)p.rect(42+x*28,42+y*28,24,24,1,'white',.8,'steel');p.dot(54+x*28,54+y*28,round(1.6+10.2*Math.sqrt(v)),p.mono?'coal':'ink',1)}
  }
});
add('flows','起讫点流向','Origin and destination','从同一出发点沿曲线前往四个目的地，线宽区分流量。','OD 通勤 流量 流向',p=>{
  base(p,false);
  for(const [x,y,w] of [[81,68,3],[266,88,8],[304,250,5],[62,285,4]]){
    const cx=round((x+158)/2)+34,cy=round((y+204)/2)-50;
    p.line('M158 204Q'+cx+' '+cy+' '+x+' '+y,'jade',w);
    arrow(p,cx+.68*(x-cx),cy+.68*(y-cy),cx+.87*(x-cx),cy+.87*(y-cy),'jade',w);
    target(p,x,y);
  }origin(p,158,204);
});
add('spatial-join','点落格网','Point in cell','以格网边界筛选点，选中的三处位置使用同一标记。','空间连接 空间查询 选区',p=>{
  p.rect(135,135,90,90,0,'ice',0);grid(p,3);
  for(const [x,y] of [...places,[166,178]]){
    if(x>=135&&x<=225&&y>=135&&y<=225)p.dot(x,y,9,'jade');else p.dot(x,y,6,'steel',1);
  }p.rect(135,135,90,90,0,'none',4,'jade');
});
add('layers','空间图层','Map layers','路网、格网和位置点在同一地理范围内配准。','GIS 图层 叠加 空间',p=>{
  p.line('M39 101V260M321 101V260M180 35V197','steel',2,'5 6');
  for(let i=2;i>=0;i--)p.group('translate(180 '+(102+78*i)+') scale(1 .46) rotate(45) translate(-100 -100)',()=>{
    p.rect(0,0,200,200,0,['white','ice','mist'][i],3.7);
    if(i===2)p.line('M27 0V200M97 0V200M162 0V200M0 33H200M0 131H200M0 70Q77 95 200 174','steel',5);
    if(i===1)grid(p,5,0,0,200);
    if(!i)places.forEach(([x,y])=>p.dot((x-28)*.67,(y-25)*.67,9,'jade',3));
  });
});
function regions(p,sites,draw){
  // Clip a convex cell by each perpendicular bisector.
  for(const a of sites){
    let cells=[[43,43],[317,43],[317,317],[43,317]];
    for(const b of sites){
      if(a===b)continue;
      const f=([x,y])=>(x-a[0])**2+(y-a[1])**2-(x-b[0])**2-(y-b[1])**2;
      const next=[];
      cells.forEach((u,i)=>{
        const v=cells[(i+1)%cells.length],s=f(u),t=f(v);
        if(s<=0)next.push(u);
        if((s<=0)!==(t<=0))next.push(u.map((k,j)=>k+(v[j]-k)*s/(s-t)));
      });
      cells=next;
    }
    draw(a,cells);
  }
}
add('voronoi','最近设施分区','Voronoi regions','按欧氏距离将区域分配给最近的设施点。','空间 泰森多边形 最近邻 服务范围',p=>{
  const sites=places.slice(0,9);
  regions(p,sites,(pt,pts)=>p.path(poly(pts)+'Z',pt===sites[3]?'ice':'white',2,'steel'));
  sites.forEach((pt,i)=>p.dot(...pt,8,i===3?'rose':'jade'));
  for(const pt of [sites[2],sites[5],sites[7]])p.line(poly([pt,sites[3]]),'coal',2,'6 7');
});
add('distance','路径与直线距离','Route vs direct distance','同一对端点的直线距离与实际沿路距离示意。','路径 路网 直线 距离',p=>{
  base(p,false);
  p.line('M51 301V235H168V113H243V61H305','jade',8);p.line('M51 301L305 61','rose',5,'11 10');
  origin(p,51,301);target(p,305,61);
});
add('sampling','轨迹采样','Trajectory samples','实线上的定位点与折线连接的稀疏观测。','采样 轨迹 时间序列 GPS',p=>{
  const at=t=>[41+t*278,188+94*Math.sin((t+.02)*8.7)-26*Math.cos(t*17)];
  const pts=range(7,i=>at(i/6));
  p.line(poly(range(101,i=>at(i/100))),'steel',6);
  p.line(poly(pts),'jade',4,'9 6');pts.forEach(([x,y],i)=>i===6?target(p,x,y):origin(p,x,y));
});
add('space-time','时空立方体','Space-time cube','同一位置序列按时间抬升，虚线投影到底图。','三维 时间 地理 轨迹 立方体',p=>{
  const frame='M49 0L215 -29L311 22L136 49Z';
  for(const y of [253,171,89])p.group('translate(0 '+y+')',()=>p.line(frame,'steel',3));
  p.line('M49 89V253M215 60V224M311 111V275M136 138V302','steel',2,'6 5');
  const route=[[82,250],[143,240],[212,172],[202,118],[270,105]];
  const floor=route.map(([x,y],i)=>[x,y+39*i]);
  p.line(poly(floor),'coal',3,'6 7');p.line(poly(route),'jade',6);
  route.forEach(([x,y],i)=>{p.line('M'+x+' '+y+'v'+(39*i),'steel',2,'3 6');p.dot(x,y,7,'white',4,'jade')});
  arrow(p,28,242,28,58);
});

function agent(p,x,y,k=1){
  p.group('translate('+x+' '+y+') scale('+k+')',()=>{
    p.line('M0 -35V-54','ink',5);p.dot(0,-56,7,'jade',3);
    p.rect(-64,-13,128,26,7,'mist',4);
    p.rect(-52,-36,104,77,21,'white',5);p.rect(-39,-23,78,45,15,'coal',3);
    for(const dx of [-17,17])p.dot(dx,-1,8,'cut',0);
    p.hole('M-10 31H10','jade',4);
  });
}
const walls='M48 48H312V312H48ZM48 136H136V224H92M136 48V92H224V136H180V268H136M268 312V224H224V180H312M268 92V136';
add('maze','迷宫导航','Maze navigation','入口与目标固定，小机器人沿可通行格子往返。','智能体 导航 迷宫 探索 路径',(p,t)=>{
  grid(p,6,48,48,264);
  p.line(walls,'coal',8);const pts=[[70,290],[70,246],[158,246],[158,114],[202,114]];
  p.line(poly(pts),'jade',6);target(p,202,114);origin(p,70,290);
  const travel=wave(t)*308;
  let n=travel,x=70,y=290;
  for(let i=1;i<pts.length;i++){
    const [X,Y]=pts[i],len=Math.hypot(X-x,Y-y);
    if(n<=len){x+=(X-x)*n/len;y+=(Y-y)*n/len;break}
    n-=len;x=X;y=Y;
  }
  agent(p,x,y,.32);
},[4500,.31,'位于入口 经过转弯 到达目标 沿路返回']);
add('observation','局部视野','Local observation','围绕智能体的十字观察范围，灰格表示墙壁。','智能体 观测 环境 网格',p=>{
  for(const [x,y] of [[0,1],[1,1],[3,0],[4,2],[3,3],[1,4]])p.rect(45+x*54,45+y*54,54,54,0,'steel',1);
  grid(p,5);
  p.path('M153 99H207V153H261V207H207V261H153V207H99V153H153Z','ice',5,'jade');
  p.line('M153 153H207V207H153Z','jade',2);agent(p,180,184,.37);
});
add('agent','智能体','LLM agent','机器人、对话框和双向交互箭头。','机器人 大语言模型 LLM AI',p=>{
  agent(p,136,202,1.48);
  p.path('M185 48H293Q316 48 316 71V106Q316 129 293 129H255L226 153V129H185Q164 129 164 108V70Q164 48 185 48Z','ice');
  for(const x of [204,240,276])p.dot(x,87,7,'deep');
  arrow(p,232,213,308,213,'jade');arrow(p,308,248,232,248,'rose');
});
add('history','多轮探索','Episode history','每一轮保留同一起点和终点，路径逐步延伸。','记忆 回合 历史 上下文',p=>{
  for(let i=0;i<3;i++){
    const x=40+i*61,y=37+i*62;
    p.group('translate('+x+' '+y+')',()=>{
      p.rect(0,0,156,163,9,'white');p.rect(0,0,156,32,8,'mist');
      for(let j=0;j<=i;j++)p.dot(20+j*21,16,5,'jade',1);
      p.line('M32 86H86V120M118 85H143','steel',8);
      p.line(['M23 140V105','M23 140V62H76','M23 140V62H128'][i],'jade',5);
      origin(p,23,140);target(p,128,62);
    });
  }
});
add('detour','道路阻断','Blocked route','原路径以虚线标明，叉号标记阻断点，实线表示绕行。','导航 路径规划 障碍 绕行',p=>{
  grid(p,5,40,40,280);
  p.line('M68 180H292','steel',5,'8 8');p.line('M68 180H124V68H236V180H292','jade',7);
  p.line('M165 165L195 195M195 165L165 195','rose',7);
  origin(p,68,180);target(p,292,180);
  p.line('M68 236V292H236V236H292','coal',8);
});
add('allocation','设施选址','Facility allocation','确定候选格后，在格子中心添加一处新设施。','网格 规划 POI 加号 商店',p=>{
  grid(p,3);p.rect(135,135,90,90,0,'ice',4,'jade');
  for(const [x,y] of [[80,93],[270,178],[211,82],[116,252],[238,289]])p.dot(x,y,8,'steel');
  p.rect(153,170,54,36,0,'white');p.rect(174,186,13,20,1,'sky');
  p.path('M146 170L156 152H204L214 170Q206 184 197 171Q188 184 180 171Q171 184 163 171Q154 184 146 170Z','jade');
  p.dot(227,221,27,'white',4,'rose');p.hole('M214 221H240M227 208V234','rose',5);
});
function axes(p){p.line('M54 50V302H319','ink',3.6)}
add('lorenz','洛伦兹曲线','Lorenz curve','累计占比的示意曲线与完全平等线之间的面积。','基尼系数 Gini 公平 分配',p=>{
  axes(p);p.path('M54 302L300 56C252 231 145 287 54 302Z','ice',0);
  p.line('M54 302L300 56','coal',3,'8 8');p.line('M54 302C145 287 252 231 300 56','deep',6);
  for(const [x,y] of [[54,302],[300,56]])p.dot(x,y,6,'white',4,'ink');
});
add('uncertainty','组间区间图','Paired intervals','每行两种点估计与区间，圆和菱形区分两组。','比较 误差棒 置信区间 点图',p=>{
  axes(p);p.line('M180 42V302','steel',3,'5 7');
  for(const [i,x] of [141,232,187,262,142,171,235,116].entries()){
    const y=70+Math.floor(i/2)*62+i%2*22,c=i%2?'rose':'jade',d=i%3===1?34:46;
    p.line('M'+(x-d)+' '+y+'h'+d*2+'M'+(x-d)+' '+(y-6)+'v12M'+(x+d)+' '+(y-6)+'v12',c,4);
    if(i%2)target(p,x,y,10);else p.dot(x,y,8,'white',4,c);
  }
});
add('choice','路径决策树','Route choice graph','同一起点经不同分支抵达终点，线型区别两组选择。','选择 路径 决策树 拓扑',p=>{
  p.line('M180 50L93 138L54 221L180 310M93 138L147 221L180 310','jade',5);
  p.line('M180 50L267 138L305 221L180 310M267 138L211 221L180 310','rose',5,'8 7');
  for(const [x,y] of [[93,138],[54,221],[147,221],[267,138],[305,221],[211,221]])p.rect(x-18,y-15,36,30,6,'white');
  origin(p,180,50);target(p,180,310,16);
});
function layers(p,y,selected,col='jade'){
  for(let i=0;i<6;i++){
    const x=53+i*45;
    p.rect(x,y,29,62,5,i===selected?col:'mist',3,i===selected?col:'steel');
    if(i===selected)p.hole('M'+(x+7)+' '+(y+47)+'h15','white',4);
  }
}
add('probes','逐层探针','Layer probes','从多个模型层读取表征并分别投影。','LLM 大模型 探针 神经网络',p=>{
  agent(p,180,68,.69);layers(p,120,2);
  for(let j=0;j<3;j++){
    const x=87+j*90;
    p.line('M'+(x-20)+' 186v18l20 20','steel',3,'5 4');arrow(p,x,224,x,250,'coal',3);
    p.rect(x-36,257,72,48,6,'white');p.line('M'+(x-23)+' 292l13 -17l15 '+(j*6)+'l16 -12','jade',3);
  }
});
add('patch','层间替换','Activation patching','从供体向目标序列的对应层替换表征。','激活 替换 因果 干预 LLM',p=>{
  layers(p,48,3,'rose');layers(p,246,3);
  p.line('M67 122V233M293 122V233','steel',2,'6 6');arrow(p,202,120,202,232,'rose',6);
  p.rect(180,160,44,30,5,'sun',3,'rose');p.hole('M189 175H215','rose',4);
});
add('loop','策略反馈环','Policy feedback','智能体选择动作，环境更新后传回观测。','强化学习 PPO 策略 反馈',p=>{
  agent(p,84,191,.82);grid(p,3,214,135,108);p.dot(266,189,10,'jade');target(p,304,153,9);
  p.line('M85 124Q144 32 247 98','jade',5);arrow(p,247,98,265,114,'jade',5);
  p.line('M270 256Q174 335 96 260','rose',5);arrow(p,96,260,82,244,'rose',5);
});
add('transition','状态转移矩阵','Transition matrix','以方块面积编码从行状态到列状态的转移权重。','矩阵 概率 状态 网络',p=>{
  const rows=[[6,2,1,1],[0,4,4,2],[1,2,5,2],[1,0,2,7]];
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const w=round(Math.sqrt(rows[j][i])*18);
    if(w)p.rect(81+i*66-w/2,81+j*66-w/2,w,w,2,i===j?'jade':'sun');
  }
  p.line('M60 43H33V317H60M300 43H327V317H300','ink',5);
});
add('embedding','表征聚类','Embedding clusters','二维投影中的两组虚拟样本，按形状与颜色分组。','降维 向量 嵌入 散点图',p=>{
  axes(p);
  for(let i=0;i<20;i++){
    const [x,y]=point(123,209,Math.sqrt(i)*13,.618*i);
    const [a,b]=point(240,123,Math.sqrt(i)*13,.618*i+.25);
    p.dot(x,y,6,'jade',1.6);target(p,a,b,7);
  }
});
add('interval','趋势与区间','Trend and uncertainty','中心曲线外的浅色带标记估计区间。','折线图 时序 区间 置信带',p=>{
  const pts=[[54,268],[91,248],[128,212],[165,226],[202,168],[239,115],[276,138],[313,80]];
  const edge=s=>pts.map(([x,y],i)=>[x,y+s*[12,17,31,26,36,26,28,23][i]]);
  p.path(poly([...edge(-1),...edge(1).reverse()])+'Z','ice',2,'steel');axes(p);p.line(poly(pts),'jade',5);
  pts.forEach(([x,y])=>p.dot(x,y,6,'white',3,'deep'));
});
add('paired','方案对照','Plan comparison','同一底图保留原有点位，仅改变新增位置。','分组 设施规划 实验 对照',p=>{
  for(let j=0;j<2;j++)p.group('translate('+(26+j*165)+' 111)',()=>{
    grid(p,4,0,0,143);
    for(const [x,y] of [[18,54],[54,126],[90,54],[126,90]])p.dot(x,y,8,'steel',2);
    if(j)target(p,54,90);else origin(p,126,18);
    p.hole('M47 165H96',j?'rose':'jade',5);
  });
  p.line('M98 95V70H262V95M180 70V46','coal',3);
});
add('reachability','可达节点','Network reachability','从同一中心节点向外扩展两跳，虚线标出下一层。','网络 搜索 广度优先 服务区',(p,t)=>{
  const k=wave(t);
  for(let i=0;i<6;i++){
    const [x,y]=point(180,180,71,i/6),[u,v]=point(180,180,135,i/6+.04);
    p.line(poly([[180,180],[x,y]]),'jade',4);
    p.line(poly([[x,y],[u,v]]),k>.45?'jade':'steel',3,'6 6');
    p.dot(x,y,11,'ice',3,'jade');p.dot(u,v,7+5*k,k>.45?'jade':'white',3);
  }p.dot(180,180,17,'rose');
},[3000,.37,'中心 一跳 扩展 收回']);
