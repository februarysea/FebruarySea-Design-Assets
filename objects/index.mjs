import { axon } from './axon.mjs';

function object(id, name, en, description, tags, view, draw) {
  return {
    id: 'obj-' + id, name, en, description, tags,
    render(palette) {
      const pen = axon(palette, view);
      draw(pen);
      return pen.svg(name);
    }
  };
}

export const assets = [
  object('cube', '方块', 'Unit cube', '立方体，棱上有等分刻度，顶面一角带折线。', ['几何','立方体','积木','刻度','棱角'], { span: 243 },
    ({ block, line, face, muted, accent }) => {
      block(0,0,0,100,100,100);
      for (const t of [25,50,75]) {
        line([[t,100,95],[t,100,100]],muted);
        line([[100,t,95],[100,t,100]],muted);
      }
      face([[80,98,100],[98,98,100],[98,74,100],[94,74,100],[94,93,100],[80,93,100]],accent,0,'none');
    }),

  object('step', '台阶', 'Step platform', '低矮训练踏板，防滑纹与两侧垫脚分别绘制。', ['单级','平台','踏板','防滑','健身','上台阶'], { rise:.21, pitch:.39 },
    ({ block, line, face, accent, side, ink, muted }) => {
      for (const x of [9,153]) {
        block(x,7,0,38,77,5,{near:ink,right:ink});
        block(x,7,5,38,77,11,{top:side});
        block(x,7,16,38,77,14,{top:side});
      }
      block(0,0,30,200,91,14);
      face([[8,91,33],[35,91,33],[35,91,41],[8,91,41]],accent,0,'none');
      face([[165,91,33],[192,91,33],[192,91,41],[165,91,41]],accent,0,'none');
      face([[9,7,44],[191,7,44],[191,84,44],[9,84,44]],side,1.3);
      for (let i=19;i<188;i+=9) line([[i,13,44],[i,78,44]],muted,.97);
    }),

  object('stairs', '楼梯', 'Five-step staircase', '五级直跑楼梯，外侧有一道扶手。', ['上楼','攀登','五级','梯级','建筑','扶手'], { rise:.16, depth:.74, pitch:.43, span:288 },
    ({ block, line, rod, muted, ink, accent }) => {
      for (let i=4;i>=0;i--) {
        const y = 120-30*i, z = 20*(i+1);
        block(0,y,0,95,30,z);
        line([[4,y+26,z],[91,y+26,z]],muted,1.1);
      }
      for (const [i,z] of [[0,20],[2,60],[4,100]]) {
        const y = 139 - i*30;
        block(82,y-4,z,9,8,2,{near:ink});
        rod([86.5,y,z+2],[86.5,y,z+60],3.2);
      }
      line([[86.5,146,76],[86.5,13,164]],accent,7.5);
    }),

  object('desk', '桌子', 'Writing desk', '细腿书桌，带一层抽屉和嵌入式拉手。', ['书桌','办公桌','桌面','抽屉','拉手','家具'], { rise:.19, pitch:.39, span:290 },
    ({ block, line, face, paper, ink, accent, muted, front }) => {
      function leg(x,y) {
        block(x,y,0,6,6,4,{near:ink,right:ink});
        block(x,y,4,6,6,73);
      }
      leg(5,5);
      leg(141,5);
      block(11,5,61,130,5,16,{near:front});
      leg(5,64);
      leg(141,64);
      block(5,11,61,6,53,16);
      block(141,11,61,6,53,16);
      block(11,63,61,130,7,16);
      face([[84,70,63],[139,70,63],[139,70,75],[84,70,75]],paper,1.2);
      line([[14,70,64],[81,70,64]],muted);
      line([[104,70,70],[119,70,70]],accent,4);
      block(0,0,77,152,75,5);
    }),

  object('chair', '椅子', 'Studio chair', '四脚座椅，独立靠背和坐面，前沿带细色条。', ['坐下','坐姿','座椅','靠背','坐面','家具'], { pitch:.31, span:274 },
    ({ block, line, rod, face, dot, muted, ink, paper, front, accent }) => {
      for (const x of [4,66]) {
        rod([x,1,2],[x,9,61],7);
        rod([x,9,55],[x,-1,112],7);
        dot([x,1,2],4.4,ink);
      }
      block(0,-3,87,70,5,31,{shift:[0,-5]});
      for (const x of [5,65]) {
        dot([x,.7,95],2.25,muted,ink);
        dot([x,-1.8,110],2.25,muted,ink);
      }
      for (const x of [4,66]) rod([x,9,46],[x,62,46],4.8);
      for (const x of [4,66]) {
        rod([x,67,2],[x,60,59],7);
        dot([x,67,2],4.4,ink);
      }
      block(-2,5,54,74,60,6,{near:front});
      line([[0,65,57],[70,65,57]],accent,2.6);
      face([[4,11,60],[66,11,60],[66,58,60],[4,58,60]],paper,1.1,muted);
    }),

  object('book', '书本', 'Hardcover notebook', '精装笔记本，封面带压线、绑带和标签，书签露在下方。', ['笔记本','书籍','绑带','阅读','封面','书签'], { rise:.26, depth:.53, pitch:.64, span:266 },
    ({ block, line, face, accent, muted, front, side }) => {
      block(0,0,0,109,140,3);
      block(1,3,3,105,134,20,{near:front,right:side});
      for (const z of [8,12,18,21]) {
        line([[106,7,z],[106,133,z]],muted,.86);
        line([[6,137,z],[102,137,z]],muted,.86);
      }
      block(0,0,23,109,140,3);
      face([[0,140,0],[5,140,0],[5,140,26],[0,140,26]],side,1.4);
      line([[9,2,26],[9,138,26]],muted,1.6);
      line([[91,1,26],[91,139,26]],accent,7);
      line([[91,140,25],[91,140,1]],accent,7);
      face([[21,36,26],[72,36,26],[72,67,26],[21,67,26]],front,1.3);
      for (const y of [46,55]) line([[27,y,26],[65,y,26]],muted,1);
      face([[27,137,14],[39,137,14],[39,146,14],[39,162,8],[33,157,10],[27,162,8],[27,146,14]],accent,1);
    }),

  object('laptop', '电脑', 'Laptop', '打开的笔记本电脑，键盘、触控板和屏幕均为矢量几何。', ['屏幕','电脑','笔记本','键盘','触控板','柱状图'], { rise:.21, depth:.58, pitch:.36, span:285 },
    ({ block, line, face, dot, ink, accent, muted, paper, detail, side, front }) => {
      block(0,0,0,156,101,5);
      line([[65,101,3],[92,101,3]],detail,1.9);
      for (const y of [16,27]) line([[156,y,2.5],[156,y+7,2.5]],ink,2.5);
      block(0,-2,5,156,4,100,{shift:[0,-18]});
      function screen(x,z) { return [x,2-.18*(z-5),z]; }
      face([screen(5,12),screen(151,12),screen(151,100),screen(5,100)],front,1.6);
      dot(screen(78,102.5),1.3);
      line([screen(10,93),screen(146,93)],muted,1);
      for (const x of [12,16,20]) dot(screen(x,96.4),1.1,detail);
      for (const [i,h] of [16,24,20,37,57].entries()) {
        const x = 38+i*17;
        face([screen(x,28),screen(x+11,28),screen(x+11,28+h),screen(x,28+h)],i===4?accent:paper,1.36,i===4?accent:ink);
      }
      line([screen(31,28),screen(125,28)],ink,1.52);
      const key = (x,y,w) => face([[x,y,5],[x+w,y,5],[x+w,y+7,5],[x,y+7,5]],side,.76,detail);
      for (let r=0;r<5;r++) for (let c=0;c<14;c++) key(9+c*10,10+r*9,8);
      for (const [x,w] of [[9,12],[23,12],[37,12],[51,58],[111,10],[123,10],[135,12]]) key(x,55,w);
      face([[55,68,5],[101,68,5],[101,92,5],[55,92,5]],front,1.1,detail);
    }),

  object('door', '门', 'Open doorway', '向外打开的平开门，带门框和横向把手。', ['入口','出口','门框','门把手','平开门','建筑','通道'], { rise:.19, depth:.68, pitch:.31, span:275 },
    ({ block, line, face, dot, rod, front, side, accent, paper, detail, muted }) => {
      block(0,0,0,104,10,3);
      block(0,0,0,8,10,198);
      block(96,0,0,8,10,198);
      block(0,0,198,104,10,8);
      line([[3,10,2],[3,10,203],[101,10,203],[101,10,2]],muted,1);
      // Left hinge, open 90 degrees. The inner face is visible from the front.
      const panel = (u,z) => [4,10+u,z];
      const outer = (u,z) => [8,10+u,z];
      const rectangle = (fn,x0,x1,z0,z1) => [fn(x0,z0),fn(x1,z0),fn(x1,z1),fn(x0,z1)];
      face([panel(87,4),outer(87,4),outer(87,196),panel(87,196)],side);
      face([panel(0,196),panel(87,196),outer(87,196),outer(0,196)],paper);
      face(rectangle(outer,0,87,4,196),front);
      for (const [bottom,top] of [[14,80],[100,186]]) {
        face(rectangle(outer,9,78,bottom,top),paper,1.3,detail);
        line([outer(12,bottom+3),outer(12,top-3),outer(75,top-3)],muted,1);
      }
      dot(outer(76,90),5,paper,detail,1.4);
      rod(outer(76,90),outer(61,90),2.9,accent);
    }),

  object('ladder', '梯子', 'Folding ladder', '双侧折叠人字梯，带铰链、撑杆与防滑踏板。', ['向上','攀爬','登高','工具','人字梯','折叠'], { rise:.23, depth:.67, pitch:.32, span:285 },
    ({ block, line, rod, dot, ink, accent, side, paper }) => {
      for (const x of [3,67]) {
        block(x-4,-3,0,8,9,5,{near:ink,right:ink});
        block(x-3,-2,5,6,7,147,{shift:[0,39],near:side});
      }
      rod([3,12,45],[67,12,45],4);
      rod([3,29,108],[67,29,108],4);
      rod([3,20,75],[3,67,75],3.2);
      for (const x of [3,67]) {
        block(x-4,80,0,8,9,5,{near:ink,right:ink});
        block(x-3,81,5,6,7,147,{shift:[0,-39]});
      }
      for (const z of [30,60,90,120]) {
        const y = 84.5-(z-5)*39/147;
        block(6,y-8,z-4,58,16,4);
        line([[8,y+4,z],[62,y+4,z]]);
      }
      rod([70,20,75],[70,66,75],3.6);
      dot([70,43,75],3.25,paper,ink,1.5);
      block(-2,32,150,74,23,6,{near:accent,right:accent});
      for (const y of [40,47]) dot([70,y,146],2.2,paper,ink,1.2);
    }),

  object('crate', '箱子', 'Equipment case', '带护角、搭扣和提手的设备箱。', ['设备','收纳','道具','装备','储物','行李','运输'], { rise:.2, pitch:.37, span:282 },
    ({ block, line, face, dot, rod, ink, accent, muted, front, paper, side }) => {
      block(0,0,0,146,86,64);
      block(0,0,64,146,86,20);
      for (const z of [4,60,68,80]) {
        line([[0,86,z],[146,86,z],[146,0,z]],muted,1.05);
      }
      const plate = (x,z,w,h,fill=paper) => face([[x,86,z],[x+w,86,z],[x+w,86,z+h],[x,86,z+h]],fill,1.35);
      for (const x of [0,134])
        for (const z of [0,72]) {
          plate(x,z,12,12,side);
          for (const dx of [3,9]) dot([x+dx,86,z+6],1.18,ink);
        }
      for (const y of [0,74])
        for (const z of [0,72])
          face([[146,y,z],[146,y+12,z],[146,y+12,z+12],[146,y,z+12]],side,1.3);
      for (const x of [20,110]) {
        plate(x,50,16,25,front);
        plate(x+3,55,10,15);
        plate(x+3,56,10,4,accent);
      }
      face([[146,21,28],[146,65,28],[146,65,51],[146,21,51]],side,1.1);
      rod([146,28,42],[146,58,42],4);
      for (const x of [48,88]) plate(x,38,10,15,side);
      rod([53,86,45],[53,94,45],5);
      rod([93,86,45],[93,94,45],5);
      rod([53,94,45],[93,94,45],6,accent);
      face([[50,25,84],[96,25,84],[96,61,84],[50,61,84]],front,1.25);
      for (const x of [55,91]) for (const y of [30,56]) dot([x,y,84],1.2);
      line([[60,43,84],[86,43,84]],ink,2.25);
    }),
];
