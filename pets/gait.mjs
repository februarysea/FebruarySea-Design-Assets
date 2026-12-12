import {n, wave, ease, part, place, blink} from './drawing.mjs';

const wrap=t=>t-Math.floor(t);
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>a.map((v,i)=>n(lerp(v,b[i],t)));
const minus=([x,y],[a,b])=>[x-a,y-b];
const add=([x,y],[a,b])=>[x+a,y+b];
const times=([x,y],a)=>[x*a,y*a];
const xy=point=>point.map(n).join(' ');

// Build the limb outline from hip/shoulder, stifle/elbow, hock/wrist and toes.
// Outer and inner contours follow the changing bone directions.
function limb(r,start,tip,hind,far,swing=0){
  const {coat,line,shade,tab}=r;
  const bend=Math.max(.18,1-Math.abs(tip[1]-start[1])/112);
  const knee=add(mix(start,tip,.4),[hind?11+18*bend:-8-11*bend,-3]);
  const heel=add(mix(start,tip,.74),[hind?-12-10*bend:-4-4*bend,hind?1:-6*swing]);
  const nodes=[start,knee,heel,tip];
  const widths=hind?[19,16,9,9]:[15,12,8,9];
  function offset(i,side){
    const [dx,dy]=minus(nodes[Math.min(i+1,3)],nodes[Math.max(i-1,0)]);
    return add(nodes[i],times([-dy,dx],side*widths[i]/Math.max(1,Math.hypot(dx,dy))));
  }
  const L=i=>xy(offset(i,1)),R=i=>xy(offset(i,-1));
  const outline=`M${L(0)} Q${L(1)} ${L(2)} Q${xy(mix(offset(2,1),offset(3,1),.34))} ${L(3)} Q${tip[0]+5} ${tip[1]+7} ${R(3)} L${R(2)} Q${R(1)} ${R(0)}`;
  const [tx,ty]=tip;
  const sock=place(coat('M-9 -2 Q-6 6 -2 6 L12 6 Q18 5 16 0 Q14 -6 6 -6 L-2 -8','cream',1.9,true)+
    line('M8 1 L8 5 M12 1 L12 4',1,'shadow'),tx,ty,15*swing);
  const stripes=tab?shade(`M${xy(mix(offset(1,1),offset(2,1),.48))} L${xy(mix(offset(1,-1),offset(2,-1),.48))} L${R(2)} Z`,'mark'):'';
  return part((far?'far-':'near-')+(hind?'hind':'front'),coat(outline,far?'shadow':'fur',2.1,true)+stripes+sock);
}

function spine(r,hip,shoulder){
  const {tab,shade,coat,line}=r;
  const [x,y]=hip,[u,v]=shoulder, [a,b]=mix(hip,shoulder,.5);
  const body=coat(`M${x-31} ${y+18} C${x-49} ${y-5} ${x-20} ${y-49} ${x+11} ${y-42}
    Q${a} ${b-38} ${u-1} ${v-49} L${u+14} ${v-57}
    Q${u+52} ${v-36} ${u+35} ${v-14} L${u+39} ${v-10}
    L${u+31} ${v-6} L${u+31} ${v+1} L${u+23} ${v+6} L${u+29} ${v+9} Q${u+15} ${v+25} ${u-12} ${v+23}
    Q${a} ${b+10} ${x+22} ${y+30} Q${x-12} ${y+37} ${x-31} ${y+18} Z`);
  const belly=shade(`M${x} ${y+15} Q${a} ${b-9} ${u-25} ${v-4} L${u-4} ${v-15} L${u+28} ${v-15}
     Q${u+17} ${v+21} ${u-12} ${v+21} Q${a} ${b+8} ${x+22} ${y+28} Z`,'pale');
  const stripes=tab?[.03,.24,.43,.69].map((t,i)=>{
    const [mx,my]=mix(hip,shoulder,t);
    return place(shade('M-7 -38 Q-12 -20 6 -2 L4 -19 L12 -16 Q4 -31 6 -38 Z','mark'),mx,my,0,[.87,1,.84,.96][i]);
  }).join(''):'';
  return part('torso',body+belly+stripes+line(`M${u-2} ${v-29} L${u+1} ${v-15} L${u+5} ${v-18} L${u+11} ${v-10}`,1.7,'shadow'));
}

function side(r,o){
  const {hip,shoulder,chin,feet,tip,tilt=0,closed=0,swing=[],curve}=o;
  const {tail,profile}=r;
  const [x,y]=hip;
  const caudal=tail([x-24,y-14],...curve,tip,r.tab?14:16);
  const limbs=feet.map((paw,i)=>limb(r,i%2===0?hip:shoulder,paw,i%2===0,i<2,swing[i]));
  return caudal+limbs[0]+limbs[1]+spine(r,hip,shoulder)+limbs[2]+limbs[3]+profile(...chin,tilt,closed);
}

// Walk stance occupies 63% of a stride. During stance the paw moves backward
// at constant speed in the cat's frame. Flight is longer during the bound.
export function gait(r,t,id){
  const fast=id==='run';
  const wave2=wave(2*t);
  const gather=wave(t,-.25), stride=fast?91:62;
  const ground=257, duty=fast?.34:.63;
  const hip=[fast?n(131+11*gather):127,fast?n(185-22*ease(t*2+.1)):n(179+3*wave2)];
  const shoulder=[fast?n(222-6*gather):221,fast?n(183-20*ease(t*2-.1)):n(180-3*wave2)];
  const chin=[shoulder[0]+39,shoulder[1]-(fast?24:41)];
  const offsets=fast?[.04,.59,.91,.47]:[.5,.29,0,.79];
  const swing=[];
  const feet=offsets.map((delta,i)=>{
    const phase=wrap(t+delta);
    const back=phase<=duty;
    const up=(phase-duty)/(1-duty);
    const lift=back?0:Math.sin(up*Math.PI);
    const f=back?1-phase/duty:ease(up/2);
    const cx=i%2?221:123;
    swing.push(lift);
    return [n(cx+stride*(f-.5)),n(ground-(fast?46:27)*lift-(i<2?5:0))];
  });
  return side(r,{hip,shoulder,chin,feet,swing,closed:blink(t,.61)*.48,
    curve:fast?[[71,hip[1]-11],[55,151+8*gather]]:[[49,173],[36,83]],
    tip:fast?[39,163+18*wave(t)]:[80+13*wave(t),87+12*wave(t,.19)],
    tilt:fast?3+4*wave2:-3+2*wave(t)});
}

export function stretch(r,t){
  const low=ease(t),descend=low*(2-low),swish=wave(t);
  const hip=[111,n(185-24*low)];
  const shoulder=[n(218-25*low),n(180+55*descend)];
  const chin=[shoulder[0]+43,shoulder[1]-25];
  return side(r,{hip,shoulder,chin,closed:Math.min(1,1.15*low),tilt:10*low,
    feet:[[87,251],[254,250],[113,256],[276,256]],
    curve:[[35,148],[91,69]],tip:[53+15*swish,60-14*low]});
}

export function pounce(r,t){
  // Contact, take-off, ballistic flight, compression and the return to stance.
  const u=Math.max(0,Math.min(1,(t-.12)/.72));
  const h=4*u*(1-u);
  const launch=Math.sin(Math.PI*2*u);
  const hip=[n(107+21*u*h),n(226-85*h+16*launch+2*wave(t))];
  const shoulder=[n(198+28*u*h),n(217-90*h-14*launch+4*wave(t))];
  const chin=[shoulder[0]+43,shoulder[1]-41];
  const feet=[[84,254],[236,255],[114,265],[265,264]].map((pt,i)=>{
    const ext=[[-72,17],[69,1],[-50,44],[93,26]][i];
    const joint=i%2===0?hip:shoulder;
    return mix(pt,add(joint,ext),h);
  });
  return side(r,{hip,shoulder,feet,chin,tilt:-10-12*launch,
    curve:[[49,hip[1]+8],[35,hip[1]-50]],tip:[55+14*wave(t),hip[1]-69+8*wave(t,.21)]});
}
