// Original articulated character for the everyday set. Coordinates, contacts
// and layers are local to each drawing, with no dependency on the H2 rig.
const rad=Math.PI/180;
const cos=Math.cos, sin=Math.sin;
const f=x=>Math.round(x*100)/100;
const at=([x,y])=>f(x)+' '+f(y);
const add=([x,y],[dx,dy])=>[x+dx,y+dy];
const polar=(x,y,r,a)=>[x+r*cos(a*rad),y+r*sin(a*rad)];
const turn=([x,y],[u,v])=>Math.atan2(v-y,u-x)/rad;
const towards=([x,y],[u,v],k)=>[x+(u-x)*k,y+(v-y)*k];
const around=([x,y],p,degrees)=>polar(x,y,Math.hypot(p[0]-x,p[1]-y),turn([x,y],p)+degrees);
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
// Intersect limb circles to place a knee or an elbow at a given reach.
function joint(a,b,l1,l2,sign=1) {
  const d=Math.max(.01,Math.hypot(b[0]-a[0],b[1]-a[1]));
  const x=(l1*l1-l2*l2+d*d)/(2*d);
  const y=Math.sqrt(Math.max(0,l1*l1-x*x));
  return polar(...towards(a,b,x/d),sign*y,turn(a,b)+90);
}
function draw(id,p,style,time) {
  const t=time-Math.floor(time), phase=t*2*Math.PI;
  const u=(1-cos(phase))/2, v=sin(phase), c=cos(phase), wave=sin(2*phase);
  const flat=style==='flat', mono=style==='silhouette', night=style==='nighttide';
  const edge=mono?'#000':flat?'#182b3a':p.ink, fine=flat?'#425065':mono?edge:p.detail;
  const white=mono?'#fff':flat?'#fff8df':p.paper;
  const color=(hex,nightFill,pale=false)=>flat?'#'+hex:mono?white:night?'#'+nightFill:pale?p.detail:white;
  const skin=color('ffc396','281c22'), hair=color('283346','492938',true);
  const coat=color('51b5ab','21151c'), shade=color('2f8989','37232b');
  const red=color('f37049','663341'),pants=color('495b79','261e27'),dark=color('37445e','181318');
  const accent=mono?edge:flat?'#db533c':night?p.accent:p.ink;
  const gold=color('f5b74a','773b4d'),sky=color('b8dee3','3d2936');
  const leaf=color('84b36c','542e3e'), wood=color('dc9961','33272b');
  const glow=flat?'#fff6d9':mono?edge:p.ink;
  const pen=mono?white:edge,ink=mono?white:flat?'#203146':p.ink;
  const shape=(fill,width=2.4,line=edge)=>` fill="${fill}" stroke="${width?line:'none'}" stroke-width="${width}"`;
  const P=(d,...args)=>`<path d="${d}"${shape(...args)}/>`;
  const L=(d,s=pen,w=2.2)=>P(d,'none',w,s);
  const C=(x,y,r,...args)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"${shape(...args)}/>`;
  const E=(x,y,a,b,...args)=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${a}" ry="${b}"${shape(...args)}/>`;
  const R=(x,y,w,h,F,r=3,s=2.4,b=edge)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}"${shape(F,s,b)}/>`;
  const G=(x,y,a,body,sx=1,sy=sx)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(sx)} ${f(sy)})">${body}</g>`;
  const pivot=(x,y,a,body)=>`<g transform="rotate(${f(a)} ${f(x)} ${f(y)})">${body}</g>`;
  const part=(name,body)=>`<g data-part="${name}">${body}</g>`;
  const strut=(a,b,w=7,fill=wood)=>L(`M${at(a)}L${at(b)}`,edge,w+4)+L(`M${at(a)}L${at(b)}`,fill,w);
  const marks=(d,w=1.8)=>mono?'':L(d,fine,w);
  const light=(d,w=2)=>L(d,mono?white:accent,w);
  const rays=(x,y,a=0,n=3,r=15)=>G(x,y,a,many(n,i=>{
    const d=25*(i-(n-1)/2);
    return light(`M${at(polar(0,0,r,d))}L${at(polar(0,0,r+7,d))}`,2.7);
  }));
  // Side and front head drawings have the same round spectacles and ribbed hat.
  function head(x,y,a=0,front=false,eyes='open',extra='') {
    const blink=(t>.8&&t<.84)||eyes==='closed';
    const eye=(x,y)=>blink?L(`M${x-2} ${y}q2 3 5 0`,edge,1.9):E(x,y,1.9,3,edge,0);
    const pom=C(-14,-29,7.5,gold,2.2)+marks('M-17 -32l5 6');
    const hairBack=P('M-23 17Q-18 14 -24 6C-33 -23 9 -34 23 -15L22 3 16 19L5 24L-15 22L-12 19Z',hair);
    const face=front?
      C(-22,9,5,skin)+C(22,9,5,skin)+
      P('M-21 1Q-18-13 2-13L21-8L21 10C21 32-18 34-21 10Z',skin)+
      L('M-21 2L-14 -4L-13 0L-8 -5M16 -5L21 2',edge,3)+
      L('M-3 5H3M-18 4L-21 3M18 4L21 3',edge,2)+
      many(2,i=>C(i?10:-10,6,7.5,'none',2.1)+eye(i?10:-10,6))+
      marks('M0 9l-1 3h2')+L('M-4 17Q0 20 4 17',edge,1.9):
      P('M-11 4Q-9-15 15-13L21-10L23 4L28 11L22 12Q22 24 13 25L4 24L-10 17Z',skin)+
      P('M-22 -6Q-14 20 -4 13L1 2L5 4L7-4L17-6L2-13Z',hair,1.7)+
      C(-6,10,5.6,skin,1.9)+marks('M-8 9q3 -2 4 2')+
      L('M-2 4L10 5M24 4L26 3',edge,2.1)+
      C(17,6,7.7,'none',2.1)+eye(19,6)+L('M14 17Q17 20 21 17',edge,1.9);
    const hat=P('M-28-7C-29-37 13-38 23-13L23-10Z',red,2.5,night?accent:edge)+
      marks('M-12-25Q-18-21-19-13M-7-25Q1-21 4-14')+
      P('M-26-11Q-3-16 22-14Q26-13 26-6Q24-3 20-4Q-1-5-25 0Q-31-2-26-11Z',red,2.1,night?accent:edge)+
      R(-15,-11,9,8,white,1,1.3)+marks('M-12 -8l3 1M9 -11l1 4M15 -11l1 4M-20 -7v3',1.2);
    return part('head',G(x,y,a,hairBack+face+pom+hat+extra));
  }
  // The hip is the local origin. The shoulder, head and upper clothing share a pivot.
  function torso(x,y,lean=0,nod=0,front=false,expression='open',extra='') {
    const width=front?1.18:1;
    const jumper=P('M-27 -62Q-24 -79 -11 -80L15 -79Q28 -74 29 -54L31 -5L-26 -2L-30 -20Z',coat)+
      P('M-28-35Q0 -30 30 -36L30 -23Q0 -18-29-23Z',white,1.7)+
      R(-28,-6,59,10,shade,3,2.1)+marks('M-16 -16L-7 -20M21 -16L13 -20M-12 -46H-1')+
      P('M-26-72C-42-97-27-94-7-87L8-81L-9-68Z',shade)+
      R(-8,-94,23,20,skin,6,2.1)+
      P('M-11 -82Q1 -70 18 -80L20 -73Q7 -63-10 -73Z',shade,2.1)+
      L('M3-70L2-53M12-70L16-57',flat?white:edge,1.9)+C(2,-53,1.7,edge,0)+C(16,-57,1.7,edge,0);
    return G(x,y,lean,part('jumper',G(0,0,0,jumper,width,1))+head(front?0:5,-105,nod,front,expression,extra));
  }
  function hand(x,y,mode='hold',a=0) {
    const drawing=mode==='point'?
      P('M-9-6L0-8L20-8Q25-5 20-3L7 -2L9 3Q9 8 2 8L-9 6Z',skin,2)+marks('M3 0L8 0M3 4L7 4',1.25):
      mode==='palm'?P('M-8-7L3-14Q7-15 6-11L3-6L13-8Q17-8 17-5Q20-2 17 1Q18 5 12 7L2 9L-8 7Z',skin,2)+marks('M7-3L16-5M8 1L17-1M8 5L15 3',1.2):
      mode==='type'?P('M-9 -5Q2 -10 14 -2L19 4Q19 9 13 6L6 2L3 5L-8 6Z',skin,2)+marks('M5 -2L12 1L16 5',1.3):
      P('M-8-6Q-1-12 4-8L9-5Q13-2 8 4L5 8Q0 12-8 6Z',skin,2)+marks('M-3 -7L4 -2M3-2L8-4M5 2L9 0',1.3);
    return part('hand',G(x,y,a,drawing));
  }
  function arm(s,e,w,far=false,mode='hold',angle) {
    const a=turn(e,w), last=polar(...w,-8,a);
    const path=`M${at(s)}L${at(towards(s,e,.8))} Q${at(e)} ${at(towards(e,last,.17))}L${at(last)}`;
    const base=far?shade:coat;
    return part(far?'far-sleeve':'near-sleeve',L(path,edge,28)+L(path,base,23.5)+
      G(...last,a,R(-8,-11,11,22,far?coat:shade,2,2.1)+marks('M-4-6V6',1.3))+
      G(...s,turn(s,e),marks('M11-7Q8 0 11 7',1.5))+
      (mode==='none'?'':hand(...w,mode,angle??a)));
  }
  function leg(h,k,b,far=false,toe=0,mirror=false) {
    const a=turn(k,b), hem=polar(...b,-11,a);
    const path=`M${at(h)}L${at(towards(h,k,.82))}Q${at(k)} ${at(towards(k,hem,.23))}L${at(hem)}`;
    const base=far?dark:pants;
    const shoe=P('M-11-4Q-3 2 7-4Q16 2 25 4Q34 5 34 14L-12 14Q-15 6 -11 -4Z',far?wood:red,2.2,night?accent:edge)+
      R(-13,11,48,6,white,2,2.1)+L('M13 1L10 5M19 3L16 7M-9 3L-7 7',flat?white:edge,2);
    return part(far?'far-leg':'near-leg',strut(hem,b,16,white)+L(path,edge,34)+L(path,base,29.5)+
      G(...hem,a,R(-12,-14,13,28,base,3,2)+marks('M-5-9V8',1.3))+
      G(...k,a,marks('M-3 -9L-9 -1M-3 8L0 2',1.6))+
      G(...b,toe,shoe,mirror?-1:1,1));
  }
  function stance(x=176,y=183,front=false,wide=0) {
    return leg([x+13,y],[x+15+wide/2,244],[x+24+wide,302],true)+
      leg([x-13,y],[x-18-wide/2,244],[x-22-wide,307],false,0,front);
  }
  function sit(x,y,wide=0) {
    return leg([x+10,y],[x+76,y+1],[x+86+wide,y+66],true)+
      leg([x-9,y+2],[x+54,y+8],[x+46-wide,y+74]);
  }
  function seat(x,y,bench=false) {
    const w=bench?80:45;
    return part('seat',strut([x-w+14,y+25],[x-w+6,y+98],10)+
      strut([x+w-14,y+25],[x+w-6,y+98],10)+
      (bench?strut([x-w+12,y-50],[x-w+20,y+34],8)+R(x-w+1,y-56,23,33,wood):'')+
      R(x-w,y+16,2*w,14,wood,5)+marks(`M${x-w+7} ${y+24}h${w-3}`));
  }
  function table(x,y,w,bottom) {
    return part('table',strut([x+15,y+7],[x+15,bottom],10)+strut([x+w-15,y+7],[x+w-15,bottom],10)+R(x,y,w,13,wood,4));
  }
  function book(x,y,a,b=0,fold=false) {
    // The open covers pivot at their spine. A moving leaf folds across the gutter.
    const width=fold?46:36;
    const half=(k)=>G(0,0,0,
      P(`M0 0L${width} -11V-57Q10-52 0-45Z`,fold?white:red)+
      P(`M0-44L${width}-57L${width-5}-64Q11-60 0-51Z`,white,1.6)+
      (fold?marks('M7-36L37-45M7-30L37-39M7-24L19-28M7-16L37-25M7-10L36-19',1.5):
        R(9,-40,15,8,gold,1,1.6)),k,1);
    return part('book',G(x,y,a,half(-1)+half(1)+
      P(`M0-45L${f(b*26)} ${f(-59-13*(1-b*b))}Q${f(b*10)}-61 0-51Z`,white,1.7)));
  }
  function mug(x,y,a,steam=false) {
    return G(x,y,a,C(17,-3,10,red)+C(17,-3,6,white,1.4)+
      R(-14,-16,30,31,red,4)+E(1,-16,15,3,white,1.8)+
      (steam&&!mono?many(2,i=>G(i*10-6,-23-i*6,0,marks(`M0 0Q${f(5*v)}-5 0-10T0-19`))):''));
  }
  // Toe and heel path in the sagittal plane. A planted foot only moves
  // backwards relative to the pelvis, while the returning foot clears the ground.
  function stride(x,y,s,far) {
    s%=1;
    const swing=s>=.5, q=swing?(s-.5)*2:2*s;
    const dx=swing?-40*cos(q*Math.PI):40-80*q;
    const b=[x+dx,307-(far?4:0)-(swing?23*sin(q*Math.PI):0)];
    const h=[x+(far?5:-5),y];
    const toe=swing?24*sin(q*Math.PI)+5*cos(q*Math.PI):5*(2*q-1);
    return leg(h,joint(h,b,65,68,-1),b,far,toe);
  }
  function walk(mode) {
    const x=mode==='case'?205:mode==='box'?145:173, y=185-4*cos(2*phase);
    const b=[x,y], far=[x+20,y-63], near=[x-13,y-62];
    const swing=(s,q,back)=>{
      const elbow=polar(...s,44,92+q*29);
      const wrist=polar(...elbow,43,64+q*25);
      return arm(s,elbow,wrist,back);
    };
    let before=swing(far,-c,true), behind='', after='', front=swing(near,c);
    if(mode==='pack'){
      behind=G(x-36,y-45,-6,R(-20,-25,39,70,gold,12)+
        R(-25,-3,20,35,red,6)+marks('M-25 7H-5')+L('M-2 -25Q-1 -37 13 -28',pen,3));
      after=G(x,y,0,L('M-31 -65Q-6-93 8 -62L13 -23L-24 -12',edge,9)+
        L('M-31 -65Q-6-93 8 -62L13 -23L-24 -12',gold,5));
    } else if(mode==='case'){
      const theta=22+2*v;
      behind=G(74,300,theta,strut([0,-65],[0,-135],6,sky)+R(-8,-140,22,9,red)+
        R(-30,-82,60,84,gold,9)+many(3,i=>marks(`M${-14+i*14}-69V-12`,3))+
        C(-18,5,7,ink)+C(18,5,7,ink));
      const grip=polar(74,300,137,theta-90);
      front=arm(near,add(near,[-38,17]),grip);
    } else if(mode==='box'){
      before=arm(far,[x+40,y-26],[x+81,y-11],true);
      after=G(x+77,y-17,0,R(-41,-58,85,66,wood,2)+R(-8,-58,16,18,gold,0)+
        R(9,-18,23,13,white,1,1.7)+marks('M13-14H27M13-10H22'));
      front=arm(near,[x+11,y-17],[x+57,y-8]);
    } else if(mode==='rain'){
      const grip=[x+47,y-53];
      before=G(...grip,4+3*v,L('M0-108V14Q8 35 16 14',pen,4)+
        P('M-121-88Q-111-136 0-139Q92-138 104-88Q73-101 53-88Q25-102 0-88Q-27-102-59-88Q-86-101-121-88Z',red)+
        marks('M-59 -88Q-50 -121 0-139Q42-123 53 -88M0-139V-88')+C(0,-141,4,ink))+
        arm(far,[x+46,y-27],grip,true);
      behind=many(14,i=>{
        const dx=[40,58,89,286,321][i%5],dy=45+((i*73+t*240)%240);
        return G(dx,dy,22,L('M0 0v12',flat?shade:pen,2.5));
      });
    }
    return behind+stride(x,y,t+.5,true)+before+stride(x,y,t,false)+
      torso(...b,mode==='box'?-4:4,2*v)+after+front;
  }
  function working(mode) {
    const x=93,y=215, laptop=mode==='type',sleep=mode==='sleep', writing=mode==='write';
    let tilt=writing?14:sleep?43:7+2*v+.7*c, detail='', right='',left='';
    const shoulder=around([x,y],[x-9,y-62],tilt);
    const far=around([x,y],[x+21,y-61],tilt);
    if (laptop||mode==='monitor'){
      const thumb=4*Math.sin(phase*3);
      right=arm(far,[x+46,183],[211,180+thumb],true,'type',6);
      left=arm(shoulder,[136,197],[184,181-thumb],'','type',4);
      detail=R(166,188,93,9,sky,3)+
        (laptop?P('M224 192L248 124H314L290 192Z',shade)+
          P('M224 192L248 124H256L233 192Z',sky,1.9)+C(270,159,7,white):
          R(276,157,10,35,dark)+R(255,191,53,7,sky)+
          R(212,74,111,92,dark,6)+R(218,80,99,78,white,3,1.7)+
          R(218,80,99,11,shade,2,1.7)+
          many(5,i=>{const h=15+i*7+5*sin(phase+i);
            return R(228+17*i,148-h,10,h,i===4?red:coat,2,1.6);
          })+marks('M224 149H310'));
    } else if(writing){
      const w=[183+38*u,177+2*Math.sin(phase*6)];
      detail=P('M150 198L177 161L267 168L238 198Z',white)+
        marks(`M188 170L231 173M183 176l34 2M177 182l${f(17+30*u)} 4`)+
        G(...w,21+v*6,R(-3,-33,6,42,gold,1)+P('M-3 9L0 15L3 9Z',ink,1.6))+
        R(250,189,56,8,shade)+strut([289,189],[314,129],6,shade)+
        strut([314,129],[278,112],6,shade)+C(314,129,6,gold)+
        G(275,116,25,C(-8,11,8,gold)+P('M-19 10L-8-12L10-12L18 10Z',red));
      right=arm(far,[167,164],[207,161],true,'type');
      left=arm(shoulder,[136,192],w);
    } else {
      tilt=49+1.5*v;
      right=arm(far,[179,193],[224,189],true,'type',0);
      detail=mug(286,179,0,true)+G(197,87-5*u,8,
        L('M0 0h14L0 15H14M21 -15h19L21 5h19M53-35h25L53-11h25',pen,3.5));
      left=arm(shoulder,[148,189],[196,186],false,'hold',-9);
    }
    const pose=sleep?torso(x+7,y+4,tilt,-20,false,'closed'):torso(x,y,tilt,writing?12:2*c);
    return seat(x,y)+table(129,197,199,313)+sit(x,y)+right+pose+detail+left;
  }
  function seated(mode) {
    const think=mode==='think',fish=mode==='fish',guitar=mode==='guitar',tune=mode==='music';
    const x=fish?96:guitar?149:147,y=211;
    let body=seat(x,y,!fish&&!guitar)+sit(x,y,think?14:0),back='',near='',thing='';
    const s=[x-10,y-62],e=[x+21,y-63];
    let top=torso(x,y,4,8+4*v);
    if(think){
      top=torso(x,y,11,6+3*v);
      back=arm(e,[200,176],[215,194],true);
      near=arm(s,[169,177],[188+v,131],false,'hold',-78);
      thing=G(238,69-7*u,8*v,L('M-10-6C-9-25 16-19 10-5Q8 0 0 4V9',ink,4.5)+C(0,18,2.8,ink,0));
    } else if(guitar) {
      body=seat(x,y)+leg([x-10,y],[101,226],[97,291],true,-5,true)+
        leg([x+9,y],[213,225],[213,291]);
      top=torso(x,y,1,6+3*v,true);
      const pick=[146+4*v,181+12*c],grip=[226+10*wave,155-4*wave];
      back=arm(e,[216,187],grip,true);
      thing=G(142,184,-19,
        P('M-1-25C-52-65-85 28-37 41C-11 48 0 23 20 28C65 39 58-30 28-27Q12-20-1-25Z',wood)+
        C(9,0,15,gold)+C(9,0,10,ink,1.6)+R(-30,-14,8,28,dark,2)+
        R(28,-8,102,16,dark,2)+R(123,-12,36,24,wood,5)+
        many(6,i=>C(130+10*(i%3),i<3?-14:14,2.5,gold,1.5))+
        many(8,i=>L(`M${36+i*11}-7v14`,flat?sky:fine,1.1))+
        L('M-26 -3H146M-26 3H146',flat?white:accent,1.3));
      near=arm([116,146],[96,166],pick)+hand(...grip,'hold',-60);
    } else if (tune) {
      body=leg([x+10,y],[224,235],[139,267],true,-15,true)+leg([x-10,y],[77,237],[191,267],false,5);
      const phones=L('M-27 2C-34-46 34-44 27 2',edge,7)+
        L('M-27 2C-34-46 34-44 27 2',gold,3)+
        R(-33,-1,13,27,red,6)+R(21,-1,13,27,red,6);
      top=torso(x,y,0,-7+9*c,true,'closed',phones);
      const key=(x,y)=>G(x,y,8,L('M0 0V-26L18 -32V-6M0 -20L18 -26',ink,3.2)+E(-5,0,6,4,ink,0)+E(13,-6,6,4,ink,0));
      back=key(247,119-13*u)+key(81,142+9*u);
      near=arm([117,149],[87,164],[116-2*v,116-4*v],false,'palm',-80)+
        arm([177,149],[214,164],[180+3*v,117+4*v],true,'palm',-90);
    } else if(fish) {
      const a=-43-11*u;
      const q=polar(175,156,165,a);
      top=torso(x,y,6,-8+v*3);
      back=arm(e,[152,144],[185,141],true);
      thing=G(175,156,a,R(-29,-3,72,7,wood)+
        L('M35 0Q119-11 165 0',pen,3.5)+C(6,10,11,red)+C(6,10,4,gold,1.7))+
        L(`M${at(q)}Q${f(q[0]-4)} 142 270 ${f(271+4*v)}`,pen,1.6)+
        G(270,272+4*v,8*v,E(0,0,5,11,red)+marks('M-5 0H5'))+
        many(3,i=>G(269,284+i*9,0,L(`M${-48+i*9} 0Q0 5 ${48-i*9} 0`,flat?shade:pen,2)));
      near=arm(s,[122,182],[167,165]);
    } else {
      const paper=mode==='news', z=paper?215:211;
      const angle=paper?-5:10;
      top=torso(x,y,5,paper?-3:8+4*v);
      const spine=[z,177+2*v];
      const hold=around(spine,add(spine,[paper?-42:-33,-18]),angle);
      back=arm(e,[210,176],[244,159],true);
      thing=book(...spine,angle,c,paper)+hand(z+(paper?44:37),160,'hold',105);
      near=arm(s,[133,186],hold);
    }
    return body+back+top+thing+near;
  }
  function gesture(mode) {
    const x=mode==='plane'?121:177, y=184;
    const left=[x-26,122],right=[x+26,122];
    let behind='', prop='', pose=torso(x,y,0,2*v,true);
    let a=arm(left,[x-41,162],[x-28,197]),b=arm(right,[x+43,162],[x+23,199],true);
    if(mode==='wave'){
      const elbow=[x+68,116],w=polar(...elbow,41,-71-26*v);
      b=arm(right,elbow,w,true,'palm',-72-30*v)+rays(w[0]+13,w[1]-6,-21,3,17);
      pose=torso(x,y,-3,3+4*v+2*c,true);
    } else if(mode==='call') {
      a=arm(left,[x-58,145],[x-31,91],false,'hold',-85);
      prop=G(x-30,85,-13,R(-8,-22,16,46,dark,4)+C(0,-16,2,sky,1))+
        G(x-74,53+v*3,-9,R(-41,-16,68,31,white,10)+P('M5 13L19 25L17 13',white,2)+
          many(3,i=>C(-21+i*14,-2-3*sin(phase+i),3.4,ink,0)));
      const q=polar(x+52,159,38,7+16*v);
      b=arm(right,[x+52,159],q,true,'palm',3+16*v);
    } else if(mode==='camera'){
      pose=torso(x,y,0,3*v,true);
      const z=98+10*u;
      prop=L(`M151 ${z}Q146 212 177 204T207 ${z}`,pen,2.5)+
        R(166,z-22,23,12,shade)+R(142,z-16,71,35,dark,5)+R(143,z-9,68,14,sky)+R(150,z-20,12,5,gold,1)
        +C(181,z,17,white)+C(181,z,12,shade)+C(177,z-3,4,white,1.2)+
        (t>.83&&t<.94?rays(206,z-11,-35,5,18):'');
      a=arm(left,[119,143],[146,z+2],false,'hold',-56);
      b=arm(right,[239,143],[209,z+5],true,'hold',-125);
    } else if(mode==='map'){
      pose=torso(x,y,0,8*v+3*c,true);
      prop=G(x,152,4*v,P('M-64-35L-24 -23L21-35L64-24V40L21 28L-24 41L-64 30Z',white)+
        P('M-24 -23L21-35V28L-24 41Z',sky,1.9)+
        marks('M-64 1L-42-9L-30 11L-7 8L21 20L63 6M-38-26L-32 -1L-42 24M40-27L34 22')+
        light('M-47 16L-33 1L-8 9L14-8L33-1',3.2)+
        P('M35 0 Q15-26 35-25 Q55-26 35 0Z',red,1.6)+C(35,-16,3,white,1.4));
      a=hand(116,157-4*v);b=hand(238,157+4*v,'hold',180);behind=arm(left,[111,182],[116,157-4*v])+arm(right,[243,182],[238,157+4*v],true);
    } else if(mode==='cup'){
      pose=torso(x,y,0,-5*u);
      const grip=[x+66-16*u,137-40*u];
      prop=G(...grip,-10*u,mug(-21,0,0,true));
      a=arm([x-12,122],[x+5,164],grip);
      b=arm([x+18,120],[x+36,163],[x+9,174],true);
    } else if(mode==='plane'){
      const s=[x-10,122], elbow=polar(...s,43,121-116*Math.min(1,u*3));
      const wrist=polar(...elbow,44,-89+69*Math.min(1,u*3));
      a=arm(s,elbow,wrist,false,'point',-16);
      behind=arm(right,[x+52,152],[x+24,179],true);
      b='';
      pose=torso(x,y,-7+12*u,-6-7*u);
      const flight=t>.93?0:Math.min(1,Math.max(0,(t-.19)*2.0));
      const origin=add(wrist,[4,-12]);
      if(t<.69||t>.93){
        const scale=t>.93?(t-.93)/.07:Math.min(1,(.69-t)/.08);
        prop=G(origin[0]+78*flight,origin[1]-58*flight-17*sin(Math.PI*flight),-16+24*flight,
          P('M-16-14L63 0L-8 14L0 0Z',white)+P('M0 0L63 0L12 6L3 16Z',sky,1.8),scale);
      }
    }
    return behind+stance(x,y,true,5)+pose+prop+a+b;
  }
  function chores(mode) {
    const x=mode==='sweep'?132:113;
    const shoulder=[x-10,124],far=[x+22,124];
    let floor=stance(x,184,false,9), body=torso(x,184,3,5), object='',top='';
    let back=arm(far,[x+39,158],[x+11,193],true);
    if(mode==='water'){
      const tilt=3+28*u;
      body=torso(x,184,6,7+7*u);
      const pot=G(275,274,0,
        L('M0 4Q-8-18 0-53M-3-8L17-30M-4-22L-26-36',pen,3)+
        P('M-2-43Q-10-62 16-69Q17-46-2-43Z M-10-27Q-35-20-38-47Q-12-49-10-27Z M5-17Q7-42 35-38Q28-14 5-17Z',leaf)+
        P('M-27 0H27L20 49H-20Z',red)+R(-32,-3,64,10,wood)+marks('M-18 14H18'));
      const spout=polar(186,153,71,tilt-11);
      object=pot+G(186,153,tilt,
        P('M18 10L64-19L69-9L22 26Z',coat)+R(60,-20,12,17,shade)+
        L('M-28 0C-65-15-58 32-22 23M-23-10Q-22-39 21-14',pen,5)+
        R(-28,-16,56,47,coat,8)+marks('M-22-6H22M-21 22H21'))+
        many(5,i=>{
          const t0=(t*3+i*.2)%1;
          const [a,b]=towards(spout,[268+6*(i%3),238],t0);
          return G(a,b-10*sin(Math.PI*t0),-12,L('M0 -2V2',flat?shade:pen,3),.15+u);
        });
      top=arm(shoulder,[121,164],around([186,153],[137,159],tilt));
      back=arm(far,[169,125],around([186,153],[181,131],tilt),true);
    }else if(mode==='lecture'){
      const w=[219,111+19*v];
      body=torso(x,184,1,-5+v*4+2*c,true);
      back=arm(far,[175,142],w,true,'point',-13);
      object=G(147,164,0,
        L('M-2 0V-36Q-4-53-14-59',pen,3)+G(-16,-62,39,R(-11,-5,21,10,dark,5)+C(-10,0,6,ink))+
        R(-68,140,136,16,wood)+P('M-56 3H58L42 140H-42Z',shade)+
        R(-71,-5,142,18,wood,3)+C(0,66,20,white)+
        P('M-12 63L2 56L14 62L0 69Z',gold,1.6)+marks('M-6 66V73Q0 77 6 73V66'))+
        G(273,71,0,R(-42,-25,84,49,white,12)+
          P('M-29 23L-41 38L-9 23',white,2)+many(7,i=>{const h=5+18*(.5+.5*sin(phase*2+i));return L(`M${i*9-27} ${f(-h/2)}v${f(h)}`,flat?shade:pen,4)}));
      top=arm([87,122],[62,154],[97,160],false,'type',0);
    }else if(mode==='paint'){
      const tip=[238+27*u,117+17*v],grip=add(tip,[-41,20]);
      body=torso(x,184,3,3*v);
      object=strut([267,67],[226,317],10)+strut([273,67],[313,317],10)+
        strut([269,69],[269,300],10)+R(223,79,95,121,white,2)+
        C(291,109,12,gold,1.8)+P('M230 149L257 118L280 148L293 137L311 158V180H230Z',leaf)+
        P('M230 174Q257 147 311 170V191H230Z',sky,1.8)+marks('M240 181L268 177M277 184L302 179')+
        R(209,199,120,12,wood)+
        G(...tip,-26,R(-57,-3,52,6,red,1)+P('M-7 -3Q0-7 6 0Q0 7-7 3Z',shade,1.7));
      top=arm(shoulder,[146,158],grip)+G(125,192,16,E(0,0,32,15,white)+
        many(3,i=>C(4+11*(i-1),-2,4,[red,shade,gold][i],1.6)));
      back=arm(far,[159,159],[132,186],true);
    }else if(mode==='cook'){
      body=torso(x,184,3,4+3*c);
      const tilt=9*v;
      const center=[185,159];
      object=table(186,206,142,320)+R(202,186,107,20,shade,3)+C(226,196,5,gold,1.5)+C(245,196,5,gold,1.5)+
        G(...center,tilt,R(-29,-4,58,8,wood)+
          P('M20-5H125Q122 20 104 20H38Q23 15 20-5Z',dark)+R(16,-9,113,7,shade))+
        G(254+10*v,141-62*u,360*t,P('M-26-1Q-20-17-7-12Q13-20 22-5Q36 5 18 10Q0 17-24 7Z',white,1.8)+C(-1,-2,9,gold,1.8));
      top=arm(shoulder,[137,171],center);
      back=arm(far,[149,155],[166,149],true);
    }else if(mode==='sweep'){
      const a=-14+15*v;
      const grip=[188,175];
      const base=around(grip,[188,285],a);
      const delta=279-base[1];
      object=G(188,175+delta,a,R(-4,-99,8,215,wood,3)+
        R(-21,104,42,12,red,4)+P('M-20 116H20L37 143H-35Z',gold)+
        marks('M-10 118L-19 140M-4 118L-8 140M5 118L9 140M11 118L20 139'))+
        many(5,i=>C(272+11*i+4*u,319-3*(i%3),i%2+1.5,ink,0));
      const hand1=add(around(grip,[188,112],a),[0,delta]);
      const hand2=add(around(grip,[188,181],a),[0,delta]);
      back=arm(far,[171,144],hand1,true);
      top=arm(shoulder,[151,169],hand2);
      body=torso(x,184,9+4*v,7);
    }else if(mode==='shelf'){
      const reach=[189+33*u+4*v,85-28*u];
      object=R(240,37,91,275,wood,3)+many(4,i=>R(247,46+i*65,77,57,white,1))+
        many(3,i=>many(5,j=>{const h=38+(i*10+j*3)%13;return R(251+j*13,168+i*65-h,12,h,[red,shade,gold,coat,sky][(i+j)%5],1)}))+
        R(288,58,17,45,coat)+R(305,53,13,50,gold)+
        G(...reach,5*c,R(1,-12,35,53,red)+R(5,-12,8,53,white,1))+
        R(233,311,105,11,dark);
      body=torso(x,184,18+9*u,-31-9*u);
      top=arm([x+16,122],[170+8*u,104-17*u],reach);
      back=arm([x+40,136],[190,134],[214+21*u,126-27*u],true,'palm',-39);
    }else if(mode==='scope'){
      // Eyepiece is anchored to the moving eye. The optical tube pivots in place.
      const a=-18-12*u;
      const base=[214,129];
      const tilt=14-5*u;
      body=torso(112,224,tilt,-21-8*u);
      floor=seat(112,224)+sit(112,224);
      object=many(3,i=>strut(base,[151+i*63,320-(i%2)*8],6,shade))+
        G(...base,a,R(-64,-6,28,12,dark)+R(-41,-13,37,26,sky)+
          R(-19,-21,120,42,coat)+R(85,-24,20,48,dark)+E(105,0,5,24,sky)+
          R(26,-34,46,9,red)+L('M34-25V-21',pen,4))+
        C(...base,13,gold)+
        many(3,i=>G(182+i*56,50+(i%2)*14,0,P('M-7 0Q0 0 0-9Q0 0 7 0Q0 0 0 9Q0 0-7 0Z',gold,1.4),1+.25*sin(phase+i)));
      top=arm([117,164],[153,190],[204,144]);
      back=arm([153,166],[180,180],[211,146],true);
    }
    return floor+back+body+object+top;
  }
  function wheels(bike){
    const radius=bike?53:16;
    const z=319-radius;
    function wheel(x){
      return G(x,z,-360*t,C(0,0,radius,dark,2.2)+C(0,0,radius-5,white,1.8)+
        many(bike?12:4,i=>G(0,0,(bike?30:90)*i,marks(`M0 0H${radius-6}`,1.6)))+
        C(radius-10,0,3,gold,1)+C(0,0,5,shade,1.9));
    }
    if(!bike){
      const x=150,y=165+2*v, foot=[87+36*c,272+27*v];
      return wheel(88)+wheel(267)+
        leg([x-1,y],joint([x,y],foot,70,69,-1),foot,true,12*u)+
        strut([267,302],[238,111],8,shade)+
        R(88,290,160,12,red)+strut([248,294],[259,263],9,shade)+R(215,107,41,9,dark)+
        leg([x+8,y],[184,221],[171,273])+torso(x,y,21,-20)+
        arm([181,103],[204,123],[246,111],true)+arm([157,104],[189,131],[221,111]);
    }
    const hip=[140,191],crank=[173,262];
    const pedal=(a,far)=>{
      const contact=polar(...crank,29,a);
      const ankle=add(contact,[-7,-17]);
      return strut(crank,contact,5,dark)+R(contact[0]-13,contact[1]-1,25,6,sky,1)+
        leg(hip,joint(hip,ankle,65,64,-1),ankle,far);
    };
    return wheel(83)+wheel(278)+pedal(180-360*t,true)+
      L('M83 266L140 209L173 262L83 266M140 209L241 179L173 262M278 266L229 153L243 147',edge,10)+
      L('M83 266L140 209L173 262L83 266M140 209L241 179L173 262M278 266L229 153L243 147',red,6)+
      C(...crank,16,sky)+R(113,203,58,9,dark,4)+R(229,142,33,9,dark)+
      arm([192,150],[218,168],[253,147],true)+torso(...hip,30+2*v,-20)+
      pedal(-360*t,false)+arm([160,134],[192,171],[236,148]);
  }
  function laces(){
    const x=119,y=246;
    const start=[x,y];
    return leg([122,y],[169,292],[104,302],true,-30,true)+leg([127,y],[198,236],[210,305])+
      torso(x,y,50+4*v,12)+
      G(224,302,0,L(`M0 0L${f(-21-14*u)} ${f(-5-11*u)}M0 0L${f(18+9*u)} ${f(-14-16*u)}`,pen,2.4))+
      arm([181,220],[236,240],[242+9*u,288-16*u],true)+arm([145,214],[158,263],[203-14*u,297-11*u]);
  }
  let art;
  switch(id){
    case 'walk':art=walk('pack');break;
    case 'suitcase':art=walk('case');break;
    case 'parcel':art=walk('box');break;
    case 'umbrella':art=G(15,39,0,walk('rain'),.9);break;
    case 'type':case 'monitor':case 'sleep':case 'write':art=working(id);break;
    case 'read':case 'news':case 'think':case 'music':case 'guitar':case 'fish':art=seated(id);break;
    case 'wave':case 'call':case 'camera':case 'map':case 'cup':case 'plane':art=gesture(id);break;
    case 'bike':case 'scooter':art=wheels(id==='bike');break;
    case 'laces':art=G(-32,-70,0,laces(),1.18);break;
    default:art=chores(id);
  }
  if (mono) {
    const mask='daily-'+id+'-mask';
    art=`<defs><mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="360">${art}</mask></defs><rect width="360" height="360" fill="#17232e" mask="url(#${mask})"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" role="img" aria-label="${id}" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
}

const list=[
  ['read','坐着阅读','Reading',3600,'长椅上双手捧书，目光随书页翻动。','读书 书本 长椅 翻页','托书 书页立起 翻至另一面 继续读书'],
  ['type','电脑打字','Typing',1400,'侧身坐在桌前，双手交替敲击笔记本键盘。','笔记本 电脑 键盘 办公','就位 交替敲键 双手平齐 再次敲键'],
  ['think','托腮思考','Thinking',3200,'坐在长椅上，手抵下巴，问号在头顶轻晃。','沉思 思索 问号 动脑','托腮 向右看 问号抬起 向左看'],
  ['lecture','讲台演讲','Giving a talk',2800,'站在麦克风前，一手扶讲台，一手示意。','发言 演示 讲话 演讲 麦克风','指向前方 手势下落 向前示意 抬手'],
  ['walk','背包散步','Walking',1150,'双脚交替着地，手臂随背包步行节奏自然摆动。','走路 行走 双肩包 散步 步行','脚跟着地 支撑 换脚 摆腿'],
  ['bike','骑自行车','Cycling',1400,'双腿随曲柄交替踩踏，双手握住车把。','自行车 骑行 脚踏车 通勤','踏板向前 提膝 踏板向后 蹬踏'],
  ['write','桌前书写','Writing',2700,'在台灯下伏案写字，一手按纸，另一手运笔。','记笔记 纸笔 台灯 写字','起笔 行笔 收笔 回到行首'],
  ['cup','喝咖啡','Coffee break',4200,'抬起带有热气的杯子，微微抬头喝一口。','饮品 杯子 咖啡 休息 喝水','端杯 抬手 啜饮 放下'],
  ['wave','挥手招呼','Waving',1850,'面对观者举起手，手腕和前臂左右摆动。','你好 招手 告别 挥手','举手 向内挥 经过中线 向外挥'],
  ['camera','举机拍照','Taking a photo',2800,'双手持相机，抬至眼前取景并闪光。','拍摄 相机 照相 摄影','取景 放低相机 查看 构图'],
  ['umbrella','撑伞行走','Rainy walk',1600,'在雨中撑伞前行，伞柄随步态倾斜。','雨伞 下雨 通勤 行走','迈步 撑伞 换步 摆臂'],
  ['water','浇花','Watering a plant',3200,'双手握住喷壶，倾倒时水珠落入盆栽。','植物 花盆 盆栽 浇水','提壶 倾斜 浇水 回正'],
  ['suitcase','拖行李箱','Rolling luggage',1450,'一手拉着倾斜的行李箱，另一手前后摆动。','出行 旅行 行李箱 步行','迈步 箱体前倾 换步 箱体回正'],
  ['cook','颠锅煎蛋','Pan flip',1950,'手腕带动平底锅，煎蛋腾空翻转后落回锅面。','厨房 做饭 烹饪 煎蛋','准备 翻起 腾空 落下'],
  ['music','戴耳机听歌','Listening to music',2400,'盘腿坐下，双手扶耳机，闭眼随节拍摇头。','听音乐 耳机 盘腿 坐姿','向右摇 回正 向左摇 跟拍'],
  ['call','接打电话','On the phone',2450,'手机贴耳，摊开另一只手比划。','手机 通话 电话 沟通','聆听 解释 交谈 抬手'],
  ['map','查看地图','Checking a map',3600,'双手展开折叠地图，左右寻找线路。','旅行 导航 纸质地图 路线','摊开 查看右侧 居中 查看左侧'],
  ['scope','望远镜观星','Stargazing',4200,'坐在支架旁，通过望远镜观察星空。','天文 夜晚 星空 望远镜','对准 抬高 观星 降低'],
  ['paint','画架写生','Painting',3050,'一手托调色板，一手执笔在画布上涂色。','绘画 画笔 写生 风景','落笔 向下画 移到右侧 回笔'],
  ['news','看报纸','Reading the paper',4800,'坐在长椅上捧起大幅报纸，翻动报页。','阅读 报纸 长椅 新闻','展开报纸 抬起纸页 翻页 继续浏览'],
  ['scooter','滑板车滑行','Kick scooter',1650,'双手扶车把，一脚站在踏板上，另一脚蹬地。','脚踏 滑板车 通勤 滑行','抬后脚 蹬地 收腿 回摆'],
  ['sweep','扫地','Sweeping',2200,'双手握住扫帚，弧形摆动清扫地面。','打扫 扫帚 清洁 家务','开始 向内扫 经过中线 向外扫'],
  ['parcel','搬纸箱','Carrying a parcel',1600,'双臂托住纸箱底部，缓步前行。','搬家 快递 纸盒 步行','托箱 提脚 换步 落脚'],
  ['plane','投纸飞机','Paper airplane',2600,'曲肘蓄势，送出轻盈的折纸飞机。','纸飞机 折纸 放飞','准备 出手 滑翔 收手'],
  ['monitor','查看图表','Reviewing data',3300,'坐在显示器前操作键盘，观察柱形图变化。','显示器 数据 柱形图 电脑','观察 敲键 查阅 再次敲键'],
  ['guitar','弹吉他','Playing guitar',1800,'坐姿抱着木吉他，一手换把，一手拨弦。','乐器 音乐 弹奏 吉他','下拨 经过琴弦 上拨 回拨'],
  ['fish','坐着垂钓','Fishing',4200,'坐在水边调整鱼竿角度，浮漂随水面起伏。','钓鱼 水边 鱼竿 浮漂','握竿 提竿 观察浮漂 放低'],
  ['sleep','伏桌小憩','Desk nap',4800,'坐着伏在手臂上，闭眼小睡。','午睡 打盹 睡觉 桌面','伏桌 入睡 呼吸 放松'],
  ['laces','蹲下系鞋带','Tying shoelaces',2700,'单膝跪地弯腰，双手向两侧拉紧鞋带。','鞋子 跪姿 系带 穿鞋','捏住鞋带 拉开 拉紧 松手'],
  ['shelf','高处放书','Shelving a book',3400,'向前探身，将书举到书柜的上层。','书架 整理 书籍 取书','持书 抬手 放到上层 收回']
];
export const assets=list.map(([id,name,en,durationMs,description,tags,labels])=>{
  const poster=({wave:.75,bike:.16,plane:.39,sweep:.73,water:.5,walk:.03,cook:.42,camera:.88,call:.72,write:.62,lecture:.76})[id]??.12;
  return {
    id:'daily-'+id,kind:'人物',name,en,description,tags:['日常','针织帽',...tags.split(' ')],
    durationMs,poster,frames:labels.split(' ').map((label,i)=>({phase:i/4,label})),
    render:(palette,style='line',phase=poster)=>draw(id,palette,style,phase)
  };
});
