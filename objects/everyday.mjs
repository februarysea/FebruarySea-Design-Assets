import {collection} from '../foundations/illustration.mjs';
const {assets,add}=collection('物件','obj');
export {assets};

add('camera','胶片相机','Film camera','机械快门、取景窗和三层同心镜筒。','摄影 照相机 镜头 胶卷',({rect,dot,line,mark,hole})=>{
  rect(71,84,43,24,6,'steel');rect(260,89,22,20,4,'rose');
  rect(39,100,282,174,19,'mist');rect(40,142,280,104,7,'coal');
  rect(57,154,35,83,8,'steel');rect(235,110,52,21,5,'ink');rect(242,114,21,12,2,'ice',0);
  dot(108,124,9,'rose');dot(185,186,84,'white');dot(185,186,71,'coal');
  dot(185,186,54,'deep');dot(185,186,35,'ink');dot(170,169,13,'cut',0);dot(199,198,6,'ice',0);
  hole('M230 184A45 45 0 0 1 186 231','ice',5);line('M61 119H85','steel',4);
});
add('headphones','头戴耳机','Headphones','可调头梁与向内倾斜的两只耳罩。','音乐 音频 耳麦 蓝牙',({tube,rotate,rect,line,dot})=>{
  tube('M65 216V159A115 115 0 0 1 295 159V216','steel',15);
  tube('M85 93Q122 43 180 43Q241 43 275 93','jade',29);
  for(const s of [-1,1])rotate(-s*12,()=>{
    const x=180+s*97;
    rect(x-38,181,76,101,30,'jade');line('M'+(x+19*s)+' 210v37','deep',7);
    rect(x-20-24*s,163,41,142,18,'coal');dot(x+10*s,204,6,'sun');
  },180+s*97,223);
});
add('coffee','咖啡杯','Coffee cup','弧形杯把、咖啡拉花和一只浅口杯碟。','杯子 陶瓷 咖啡 拉花',({oval,path,tube,line,hole})=>{
  oval(179,266,144,35,'mist');oval(179,262,113,22,'white');
  tube('M247 143C330 122 329 224 245 222','white',19);
  path('M58 124Q62 265 161 268Q255 267 262 124Z','jade');
  oval(160,124,102,40,'white');oval(160,128,89,30,'clay');
  path('M160 145Q88 105 160 118Q229 104 160 145Z','cut',0);
  hole('M91 181Q99 213 122 226','white',6);line('M146 85C120 61 158 61 135 38M181 80C159 62 193 58 179 34','steel',3);
});
add('backpack','双肩背包','Daypack','弧顶包身、双扣前袋与两侧网兜。','背包 书包 旅行',({hole,tube,rect,line,path})=>{
  tube('M150 70V52Q150 29 180 29T210 52V70','coal',13);
  for(const x of [43,243])rect(x,193,74,105,17,'deep');
  rect(68,61,224,250,50,'jade');path('M67 165V128Q67 58 139 58H220Q293 58 293 128V165Q178 209 67 165Z','ice');
  rect(99,210,162,81,17,'gold');hole('M102 236H258M229 236V250','ink',4);
  for(const x of [104,231]){rect(x,142,26,56,6,'coal');rect(x-4,161,34,19,4,'sun')}
  path('M180 89L205 112L180 135L155 112Z','white');hole('M175 108V116M185 108V116');
});
add('phone','智能手机','Smartphone','带听筒、侧键和分层山景壁纸的手机。','手机 通讯 屏幕',({rect,path,line,dot,rotate})=>rotate(10,()=>{
  rect(255,121,13,48,4,'steel');rect(96,32,168,296,22,'coal');
  rect(105,44,150,271,16,'sky');dot(206,114,23,'sun');
  path('M106 212L160 132L211 214L255 167V296Q255 314 238 314H122Q106 314 106 298Z','jade');
  path('M105 247L154 216L177 238L221 184L255 219V299Q255 315 240 315H122Q105 315 105 299Z','deep');
  rect(154,53,52,12,6,'ink',0);line('M150 302H210','white',5);
}));
add('monitor','桌面显示器','Desktop monitor','宽屏、可调支架与代码窗口。','电脑 开发 编程 桌面',({hole,rect,path,line,dot})=>{
  path('M158 228H202L212 285H148Z','steel');rect(112,282,136,16,7,'mist');
  rect(27,58,306,192,16,'coal');rect(39,70,282,153,7,'white');
  dot(180,236,4,'ice',0);rect(76,92,208,110,7,'mist');
  hole('M76 119H284');['rose','sun','jade'].forEach((c,i)=>dot(91+16*i,106,5,c,1));
  hole('M108 138L92 151L108 164M148 138L164 151L148 164M136 134L120 168','deep',6);
  hole('M190 140H251M190 157H235M190 174H263','steel',4);
});
add('keyboard','机械键盘','Mechanical keyboard','独立键帽与偏右的方向键。','电脑 打字 键帽',({group,rect})=>{
  group('translate(54 98) skewX(-9)',()=>{
    rect(0,14,281,163,14,'steel');rect(0,0,281,163,14,'mist');
    for(let r=0;r<5;r++){
      let x=10;
      const spans=[[1,1,1,1,1,1,1,1,1,2],[1.5,1,1,1,1,1,1,1,1,1.5],[2,1,1,1,1,1,1,1,2],[2.5,1,1,1,1,1,1,1,1.5],[1,1,5,1,1,1,1]][r];
      for(const span of spans){rect(x,10+29*r,span*24-4,24,4,span>2?'jade':x===10&&r===0?'rose':span>1?'sky':'white',2.2);x+=span*24}
    }
  });
});
add('mouse','无线鼠标','Wireless mouse','左右分键、滚轮和手掌托。','电脑 外设 滚轮',({hole,rect,path,line,rotate})=>rotate(19,()=>{
  rect(89,42,182,276,90,'mist');path('M89 166V133A91 91 0 0 1 271 133V166Q177 191 89 166Z','white');
  hole('M180 42V178');rect(166,86,28,60,13,'jade');hole('M171 108H189M171 120H189','deep',3);
  hole('M112 222Q111 258 140 279','steel',5);
}));
add('lamp','折臂台灯','Task lamp','弹簧折臂、半锥形灯罩与开关。','阅读 照明 台灯',({tube,oval,dot,path,line})=>{
  oval(125,298,86,22,'deep');tube('M123 289L72 148L220 66','jade',18);
  line('M101 161L133 252M99 139L205 81','steel',5);
  for(const [x,y] of [[123,285],[72,148],[220,66]])dot(x,y,17,'sun');
  dot(264,159,26,'sun');path('M206 64L242 47L308 123L203 183Z','jade');
  line('M232 207L224 232M268 196L281 221M297 173L319 181','gold',5);
});
add('mic','桌面麦克风','Studio microphone','悬挂支架、网罩、旋钮与底座。','播客 录音 声音',({hole,rect,line,dot,tube})=>{
  tube('M180 241V302','steel',14);rect(111,294,138,23,10,'coal');
  tube('M93 148V172A87 80 0 0 0 267 172V148','jade',12);
  rect(119,37,122,184,61,'mist');hole('M120 156H240');
  for(let i=0;i<5;i++)hole('M147 '+(72+i*16)+'h66','coal',5);
  dot(180,184,11,'rose');for(const x of [93,267])dot(x,151,12,'sun');
});
add('turntable','黑胶唱机','Record player','黑胶唱片、圆心标签和折角唱臂。','唱片 音乐 复古',({hole,rect,dot,line,tube,rotate})=>{
  rect(35,65,290,233,18,'clay');rect(35,56,290,231,18,'gold');
  dot(155,168,99,'coal');for(let r=44;r<95;r+=12)dot(155,168,r,'none',1.7,'steel');
  dot(155,168,34,'rose');dot(155,168,7,'cut');dot(278,99,19,'mist');
  tube('M278 99L269 191L233 219','white',7);
  rotate(48,()=>rect(224,202,19,39,5,'ink'),233,219);
  hole('M274 260H302','deep',7);
});
add('radio','便携收音机','Portable radio','伸缩天线、扬声器、刻度盘和双旋钮。','复古 声音 广播',({hole,tube,rect,line,dot,radial})=>{
  tube('M71 133L246 39','steel',4);dot(246,39,7,'rose');rect(33,111,294,181,18,'jade');
  rect(51,127,258,43,5,'white');for(let i=0;i<23;i++)hole('M'+(64+i*10)+' 133v'+(i%5?10:20),'steel',2);
  hole('M178 132V165','rose',5);dot(123,228,49,'coal');
  radial(12,()=>hole('M123 194V210','mist',4),123,228);dot(123,228,9,'steel');
  for(const x of [219,278]){dot(x,224,24,'white');hole('M'+x+' 204v12','ink',4)}
  hole('M199 267H300','deep',5);
});
add('gamepad','游戏手柄','Gamepad','十字键、双摇杆和四颗独立功能键。','手柄 游戏 控制器',({hole,path,dot,rect,line})=>{
  for(const x of [82,218])rect(x,82,60,32,8,'coal');
  path('M121 103Q61 87 46 165L26 247Q20 297 64 280L128 226H232L296 280Q340 297 334 247L314 165Q299 87 239 103Z','mist');
  path('M80 132H101V151H120V172H101V191H80V172H61V151H80Z','coal');
  for(const x of [143,217]){dot(x,201,22,'steel');dot(x,201,13,'coal')}
  ;['rose','jade','sun','sky'].forEach((c,i)=>dot([270,292,270,248][i],[138,160,182,160][i],10,c));
  hole('M162 138H173M187 138H198','ink',5);
});
add('projector','投影仪','Projector','梯形顶板与同心镜片，左侧带散热栅格。','演示 放映 投影',({hole,path,rect,dot,line})=>{
  for(const x of [65,251])rect(x,239,46,27,6,'coal');
  path('M37 150L74 90H286L323 150Z','mist');rect(36,146,288,108,15,'white');
  dot(248,199,47,'steel');dot(248,199,36,'deep');dot(248,199,21,'coal');dot(237,187,9,'cut',0);
  for(let i=0;i<5;i++)hole('M64 '+(172+13*i)+'h97','coal',5);
  hole('M100 118H126M141 118H151','jade',6);
});
add('printer','打印机','Printer','带进纸托盘、出纸口和可见文稿的打印机。','纸 文档 办公',({hole,rect,line,dot,path})=>{
  rect(87,67,186,84,8,'steel');rect(99,39,162,115,3,'white');
  rect(41,117,278,145,20,'mist');dot(286,148,9,'jade');dot(258,148,5,'rose');
  rect(72,183,216,57,6,'coal');path('M99 210H261L278 314H82Z','white');
  for(const [x,y,w] of [[117,236,122],[113,255,133],[110,273,76]])hole('M'+x+' '+y+'h'+w,'steel',4);
});
add('tablet','数位板','Pen tablet','斜置的压感笔和带快捷键的绘图区。','电脑 绘图 手写笔',({hole,rect,line,path,rotate,dot})=>{
  rect(30,86,291,207,14,'coal');rect(78,101,225,177,5,'mist');
  for(let i=0;i<4;i++)rect(45,117+i*29,17,15,3,'steel',2);
  dot(54,252,13,'jade');hole('M117 238C94 193 146 130 168 160S105 241 180 216','deep',4);
  rotate(38,()=>{rect(212,23,23,184,9,'gold');path('M212 199H235L224 230Z','white');hole('M212 54H235')},224,148);
});
add('kettle','手冲壶','Pour-over kettle','细长弯嘴与木质把手。','烧水 咖啡 茶壶',({path,rect,tube,oval,dot,line})=>{
  tube('M233 135C332 87 344 202 256 243','clay',16);
  path('M137 250C54 250 82 128 27 119L43 110C104 118 76 213 145 210Z','steel');
  path('M137 116H226L269 264Q263 289 179 289Q93 289 94 264Z','mist');
  oval(181,113,52,13,'white');rect(164,76,34,29,10,'clay');line('M131 253Q179 264 231 253','steel',4);
});
add('mill','手摇磨豆机','Coffee grinder','侧向曲柄、漏斗和可抽拉的接粉盒。','咖啡 豆子 研磨',({rect,dot,path,line,tube})=>{
  rect(82,152,196,148,9,'clay');rect(72,148,216,23,6,'gold');rect(105,194,150,82,6,'white');
  dot(180,224,13,'jade');path('M93 87H267Q257 127 212 148H146Q106 129 93 87Z','steel');
  tube('M180 88V56H293','coal',6);rect(268,30,43,29,12,'gold');line('M84 87H276','coal',8);
});
add('moka','摩卡壶','Moka pot','八角壶身、折角把手与分体式底座。','咖啡 八角 意式',({path,rect,tube,line})=>{
  tube('M234 105H295L281 196','coal',19);
  path('M59 94L150 66H204L250 94L220 204H120L89 128Z','mist');
  path('M120 207H220L250 301L211 312H126L89 301Z','steel');
  path('M134 94L148 203H196L209 94Z','white');path('M148 210H196L211 312H126Z','mist');
  rect(113,197,115,18,4,'coal');rect(155,44,40,22,6,'coal');line('M60 94H248');
});
add('bottle','运动水瓶','Sports bottle','带提环的宽口瓶和容量刻度。','水杯 饮料 健身',({hole,rect,path,line,tube})=>{
  tube('M215 86C284 66 270 14 210 55','jade',9);rect(132,41,96,54,9,'deep');
  path('M135 91H225V119Q253 130 253 157V298Q253 320 230 320H130Q107 320 107 298V157Q107 130 135 119Z','ice');
  for(let i=0;i<7;i++)hole('M130 '+(155+i*20)+'h'+(i%2?19:36),'deep',3);
  hole('M223 155V278','white',7);
});
add('bento','便当盒','Bento box','双层食盒、束带和一双筷子。','餐具 午餐 饭盒',({rect,line,path,tube})=>{
  rect(50,135,260,142,21,'gold');rect(43,135,274,78,16,'white');rect(40,103,280,57,18,'rose');
  rect(157,101,47,177,5,'deep');tube('M53 63L291 82','clay',4);tube('M54 81L290 63','clay',4);
  line('M68 128H108','white',5);
});
add('croissant','可颂','Croissant','多段弯曲面团叠成的牛角面包。','早餐 面包 咖啡',({path,line,group})=>{
  for(const k of [1,-1])group(k===1?'translate(0 0)':'translate(360 0) scale(-1 1)',()=>{
    path('M62 173Q20 237 79 285Q85 244 112 217Z','gold');
    path('M99 121Q46 140 42 211L105 242L143 187Z','sun');
    path('M162 89Q104 69 66 149L126 217L171 193Z','gold');line('M96 138Q106 117 128 114','white',5);
  });
  path('M124 86Q181 54 236 86L209 208Q178 223 151 208Z','sun');line('M148 102Q176 85 210 98','white',6);
});
add('dripper','滤杯分享壶','Coffee server','锥形滤杯、滤纸和玻璃下壶分层绘制。','咖啡 手冲 器具',({path,tube,rect,line})=>{
  tube('M240 195C309 188 299 279 244 266','clay',11);
  path('M109 174H225L265 286Q266 311 229 311H115Q69 311 81 277L114 198L88 174Z','ice');
  path('M101 246Q144 232 171 244T250 244L266 285Q269 311 229 311H115Q69 311 81 277Z','clay');
  path('M72 53H282L200 153H154Z','white');for(let i=0;i<5;i++)line('M'+(111+i*33)+' 75L'+(154+i*12)+' 133','steel',2);
  rect(91,151,174,21,6,'gold');line('M144 282H166M143 264H157','white',3);
});
add('alarm','双铃闹钟','Alarm clock','金属双铃、分钟刻度和斜撑脚。','时间 时钟 计时',({hole,dot,rect,line,rotate,radial,tube})=>{
  for(const s of [-1,1]){tube('M'+(180+s*61)+' 268l'+(s*27)+' 43','coal',11);
    rotate(35*s,()=>rect(129,18,102,64,28,'rose'))}
  dot(180,185,122,'jade');dot(180,185,106,'white');
  radial(12,i=>hole('M180 89v'+(i%3?9:16),'coal',i%3?3:6),180,185);
  hole('M141 148L180 185L239 133','ink',9);hole('M180 185L194 256','rose',3);dot(180,185,9,'gold');
});
add('watch','腕表','Wristwatch','带扣、表冠与小秒盘。','时间 手表 指针',({hole,rect,dot,line,radial})=>{
  rect(130,24,100,312,12,'clay');rect(279,164,19,32,4,'steel');dot(180,180,105,'steel');dot(180,180,90,'white');
  radial(12,()=>hole('M180 100V108','coal',4));
  dot(180,225,18,'mist');hole('M180 225L185 215','rose',3);hole('M143 150L180 180L236 146','ink',7);dot(180,180,7,'gold');
  for(const y of [49,311])hole('M149 '+y+'h62','white',2,'5 5');
});
add('glasses','圆框眼镜','Round spectacles','弧形鼻梁和向后折叠的镜腿。','眼睛 眼镜 读书',({tube,dot,line})=>{
  for(const s of [-1,1]){
    tube('M'+(180+s*139)+' 167l'+(-s*46)+' -72q'+(-s*15)+' -26 '+(-s*33)+' -2','clay',6);
    dot(180+s*78,193,64,'ice');line('M'+(180+s*78-36)+' 186l25 -27M'+(180+s*78-24)+' 199l29 -33','white',5);
  }tube('M165 184Q180 165 195 184','gold',4);
});
add('umbrella','长柄雨伞','Umbrella','中心伞骨、分瓣伞面和弯柄。','下雨 天气 出行',({path,line,tube})=>{
  tube('M180 44V285Q180 332 222 311Q234 304 234 287','clay',9);
  path('M29 192Q46 69 180 62Q314 68 331 192Q287 148 258 193Q212 144 180 194Q145 147 102 193Q70 148 29 192Z','jade');
  path('M102 193Q103 100 180 62Q256 99 258 193Q212 144 180 194Q145 147 102 193Z','ice');line('M180 62V194');
});
add('suitcase','拉杆箱','Rolling suitcase','伸缩拉杆、加强筋和双轮。','行李 旅行 轮子',({rect,line,dot})=>{
  for(const x of [121,239])dot(x,306,15,'coal');
  rect(134,31,92,96,10,'mist');rect(151,47,58,67,3,'cut');rect(81,99,198,198,23,'gold');
  for(const x of [114,148,182,216,250])line('M'+x+' 130v131','clay',6);
  rect(82,144,196,21,3,'coal');rect(82,239,196,21,3,'coal');rect(131,175,75,40,6,'white');line('M145 195H190','jade',6);
});
add('sneaker','运动鞋','Trainer','鞋带、后跟拼接和橡胶大底。','跑鞋 鞋 运动',({hole,path,line,rect})=>{
  path('M43 225L64 109Q66 91 89 113L120 132L152 103L230 173L307 203Q334 218 319 248L39 247Z','ice');
  path('M48 192Q104 174 152 216L81 230H44Z','deep');
  path('M116 168L150 109L226 166L207 188Z','jade');
  for(let i=0;i<4;i++)hole('M'+(143+18*i)+' '+(125+13*i)+'l-11 23','white',7);
  path('M39 224Q183 241 319 219L322 253Q192 278 38 257Z','white');hole('M68 246H254','steel',3,'9 10');
});
add('bicycle','城市自行车','City bicycle','双轮、三角车架、链轮与弯把。','骑行 单车 交通',({dot,line,tube,radial})=>{
  for(const x of [87,273]){
    dot(x,225,62,'none',9,'coal');radial(10,()=>line('M'+x+' 225v-59','steel',1.7),x,225);
  }
  tube('M87 225L136 133H236L165 225H87L136 133L165 225','jade',6);
  tube('M273 225L222 92H259M136 133L122 105','steel',6);
  line('M95 101H149','coal',13);dot(165,225,17,'gold');line('M165 225L180 250H198','ink',6);
  for(const x of [87,273])dot(x,225,7,'sun');
});
add('skateboard','滑板','Skateboard','鱼尾翘板、轮架和斜纹贴纸。','滑行 运动 板',({rotate,rect,dot,line,path})=>rotate(-38,()=>{
  for(const x of [98,262])for(const y of [119,241])rect(x-16,y-15,32,30,8,'gold');
  rect(22,116,316,128,64,'jade');rect(34,127,292,106,52,'deep');
  path('M122 127H151L186 233H157ZM174 127H201L236 233H209Z','sun');
  for(const x of [89,109,251,271])for(const y of [157,203])dot(x,y,5,'white',1);
}));
add('binoculars','双筒望远镜','Binoculars','双筒光学镜、调焦轮和镜片反光。','观察 光学 旅行',({path,rect,oval,line,dot})=>{
  rect(112,142,136,77,7,'steel');dot(180,168,19,'gold');
  for(const s of [-1,1]){
    const x=180+s*79;
    rect(x-28,60,56,53,9,'coal');path('M'+(x-36)+' 99h72l31 144h-134Z','deep');
    oval(x,239,67,55,'coal');oval(x,239,54,43,'sky');oval(x,239,37,30,'blue');dot(x-16,221,13,'cut',0);
    line('M'+(x-34)+' 124h68','ice',4);
  }
});
add('telescope','天文望远镜','Telescope','三脚架、长镜筒与寻星镜。','天文 观测 星星',({rotate,rect,tube,dot,line})=>{
  for(const x of [88,180,272])tube('M180 173L'+x+' 310','steel',7);
  rotate(-24,()=>{rect(50,100,260,69,8,'sky');rect(263,88,54,94,5,'coal');rect(22,117,52,38,5,'steel');
    rect(127,73,63,19,4,'deep');line('M161 93V103','ink',6);rect(144,96,34,78,4,'gold')},180,138);
  dot(180,181,17,'jade');
});
add('fountain-pen','钢笔','Fountain pen','斜置的长笔杆、镂空笔尖和笔帽夹。','书写 绘图 文具',({rotate,rect,path,line,dot})=>rotate(39,()=>{
  rect(145,38,64,190,16,'deep');rect(138,38,78,109,14,'jade');
  rect(138,128,78,19,3,'sun');rect(155,214,44,26,4,'coal');line('M155 53V110','sun',7);
  path('M155 239H199L207 266L177 326L147 266Z','sun');line('M177 274V326');dot(177,272,7,'cut');
}));
add('scissors','剪刀','Scissors','交叉的两片剪刃和双色防滑手柄。','手工 裁剪 文具',({path,dot,oval,rotate,group})=>{
  for(const s of [1,-1])group(s===1?'translate(0 0)':'translate(360 0) scale(-1 1)',()=>{
    path('M106 236L241 40Q256 66 223 132L127 255Z','mist');
    rotate(32,()=>{oval(103,255,43,58,s===1?'rose':'jade');oval(103,255,23,35,'cut')},103,255);
  });dot(180,153,10,'sun');
});
add('palette','调色盘','Paint palette','弧形木质调色盘，带拇指孔和六块颜料。','艺术 绘画 颜料',({hole,path,dot,oval,rotate})=>{
  path('M180 48C288 48 357 164 301 218C266 252 226 185 195 216C165 248 239 307 167 311C90 315 31 253 39 177Q52 52 180 48Z','white');
  rotate(-30,()=>oval(139,234,19,30,'cut'),139,234);
  [[81,197,'plum'],[96,134,'blue'],[145,95,'jade'],[204,92,'leaf'],[257,124,'sun'],[278,177,'rose']].forEach(([x,y,c])=>dot(x,y,21,c));
});
add('calendar','台历','Desk calendar','翻页台历，七列方格和圈选日期。','日历 日期 时间',({rect,path,line,dot})=>{
  path('M64 84H289L329 285H92Z','deep');rect(40,72,257,217,13,'white');rect(40,72,257,66,10,'rose');
  for(const x of [95,244])rect(x,51,19,50,9,'steel');
  for(let i=0;i<28;i++)dot(69+i%7*33,166+Math.floor(i/7)*32,6,i%7===6?'rose':'coal',1);
  dot(168,198,15,'none',4,'rose');
});
add('globe','地球仪','Desktop globe','经纬线球体与倾斜的金属半圆支架。','地理 地图 地球',({rect,dot,oval,line,path,rotate,tube})=>{
  rect(171,262,18,51,3,'clay');rect(108,303,144,21,10,'gold');
  rotate(23,()=>{
    tube('M180 27A129 129 0 0 0 180 285','gold',8);line('M180 26V284','coal',8);
    dot(180,156,111,'sky');oval(180,156,54,111,'none',2,'blue');oval(180,156,111,38,'none',2,'blue');
    line('M180 45V267M69 156H291','blue',2);
    path('M87 124L111 100L129 103L155 72L180 93L165 121L174 145L142 147L147 164L120 150Z M148 164L182 169L199 187L176 221L173 241L149 211Z M206 96L236 87L268 132L249 161L211 146L230 131Z','leaf',2);
  },180,156);
});
add('books','叠放书籍','Stack of books','交替书脊、书签和多层纸页。','阅读 图书 书本 学习',({hole,path,rect,line,group})=>{
  for(const [x,y,n,c] of [[53,219,247,'jade'],[33,156,250,'rose'],[69,93,222,'sky']]){
    group('translate('+x+' '+y+')',()=>{
      path('M'+n+' 0H33A32 32 0 0 0 33 64H'+n+'V55H33V9H'+n+'Z',c);rect(27,10,n-33,44,5,'white');hole('M48 27H'+(n-32)+'M48 39H'+(n-69),'steel',2);
    });
  }path('M184 184H218V242L201 224L184 242Z','sun');
});
add('calculator','计算器','Calculator','倾斜机身、数字键阵列和高亮运算键。','数学 计算 办公',({hole,rotate,rect,line})=>rotate(-9,()=>{
  rect(74,37,212,286,18,'steel');rect(73,32,212,278,18,'mist');
  rect(92,54,174,63,6,'ice');hole('M230 67H250V103H230ZM210 67V103','coal',5);
  for(let i=0;i<16;i++)rect(94+i%4*44,136+Math.floor(i/4)*41,35,32,6,i%4===3?'rose':i<4?'sun':'white',2.4);
  hole('M234 272H254M234 281H254','ink',3);
}));
