import {schematicPalette as p} from '../foundations/schematic.mjs';

// A five by five synthetic street graph. When several shortest paths tie,
// breadth-first search considers east, north, south, west in that order.
const key=([x,y])=>5*y+x;
const start=[0,2],goal=[4,2];
const barrier=([x,y],[u,v])=>y===2&&v===2&&Math.min(x,u)===2&&Math.max(x,u)===3;
export function route(closed){
  const queue=[[start]],seen=new Set([key(start)]);
  for(const previous of queue){
    const here=previous.at(-1),[x,y]=here;
    if(key(here)===key(goal))return previous;
    for(const to of [[x+1,y],[x,y-1],[x,y+1],[x-1,y]]){
      if(to.some(i=>i<0||i>4)||seen.has(key(to))||(closed&&barrier(here,to)))continue;
      seen.add(key(to));queue.push([...previous,to]);
    }
  }
  throw Error('路网中找不到终点');
}
const {ink,accent:rust,detail:teal}=p;
const line=(d,c=ink,w=2,dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const rect=(x,y,w,h,c='white',edge='none',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="1.7"/>';
const dot=(x,y,r,c,stroke='none',w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const text=(x,y,s,size=22,weight=400,c=ink,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+c+'" text-anchor="'+anchor+'">'+s+'</text>';
const group=(name,x,y,art)=>'<g id="'+name+'" transform="translate('+x+' '+y+')">'+art+'</g>';
const diamond=(x,y,r)=>'<path d="M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z" fill="'+ink+'"/>';
const cross=(x,y,r=8)=>line('M'+(x-r)+' '+(y-r)+'l'+2*r+' '+2*r+'m0 -'+2*r+'l-'+2*r+' '+2*r,rust,4);
function streets(step,closed,blocks=false){
  let art='';
  const u=4*step;
  for(let i=0;i<5;i++){
    const k=step*i;
    art+=line('M'+k+' 0v'+u,'#c7cfd0',blocks?6:2);
    art+=line('M0 '+k+'h'+(i===2&&closed?step*2+'m'+step+' 0h'+step:u),'#c7cfd0',blocks?6:2);
    for(let j=0;j<5;j++){
      const y=step*j;
      if(blocks&&i<4&&j<4){
        const tall=(i+j)%3===0;
        art+=rect(k+8,y+8,tall?step-16:step*.55-10,step-16,'#eef2f3','none',3);
        if(!tall)art+=rect(k+step*.55+3,y+8,step*.45-11,step-16,'#e4ebee','none',3);
      }
      art+=dot(k,y,blocks?4:3.2,'#91a1a4');
    }
  }
  return art;
}
function endpoints(step){
  return dot(0,step*2,9,'white',ink,3)+dot(0,step*2,3,ink)+diamond(step*4,step*2,11);
}
function map(){
  let art=streets(67,false,true);
  // Small contextual drawings, as on the city half of the route-choice plate.
  for(const [x,y,park] of [[31,32,true],[167,100,false],[233,233,true],[100,166,true],[34,234,false],[235,31,false]]){
    const drawing=park?
      line('M0 1V18M-6 5L0 12M8 5L0 12',teal,2.3)+dot(0,-6,12,'#d0e7e5',teal):
      rect(-14,-7,28,23,'white','#62747d')+line('M-18 -6L0 -19L18 -6Z M-9 -2V11 M0 -2V11 M9 -2V11 M-17 16H17','#62747d',2.4);
    art+='<g transform="translate('+x+' '+y+')">'+drawing+'</g>';
  }
  return art+endpoints(67);
}
function panel(label,title,x){
  return text(x,52,label,33,700)+text(x+40,52,title,29,700);
}
export function framework(){
  const before=route(false),after=route(true),a=before.length-1,b=after.length-1;
  const step=50;
  let focus='',chart='';
  for(const [i,pts] of [before,after].entries()){
    const color=i?rust:teal;
    let art=streets(step,Boolean(i));
    const d='M'+pts.map(([x,y])=>x*step+' '+y*step).join('L');
    art+=line(d,color,5,i?'10 6':'');
    art+=endpoints(step);
    if(i)art+=cross(125,100,7);
    art+=text(100,245,i?'Link closed':'All links open',22,600,color,'middle');
    focus+=group(i?'detour':'baseline',490+i*287,149,art);
  }
  focus+=line('M717 248H749M739 240L749 248L739 256',ink,2.5);
  for(let k=0;k<=6;k+=2){
    const x=1200+k*43;
    chart+=line('M'+x+' 137V333',k?'#dbe1e2':ink,k?1.6:2);
    chart+=text(x,363,k,20,400,ink,'middle');
  }
  for(const [j,v] of [a,b].entries()){
    const c=j?rust:teal,y=172+j*100;
    chart+=text(1180,y+23,j?'Closed':'Open',21,500,ink,'end');
    chart+=rect(1200,y,v*43,32,j?'#f3ded3':'#cfe4e8',c);
    chart+=text(1214+v*43,y+24,v,23,700,c);
  }
  chart+=text(1329,399,'Street segments',22,400,ink,'middle');
  const legend=dot(46,477,8,'white',ink,3)+dot(46,477,3,ink)+text(66,485,'Start',22)+
    diamond(186,477,10)+text(206,485,'Goal')+cross(324,477)+text(344,485,'Closed link')+
    line('M555 477H612',teal,5)+text(627,485,'Baseline',22)+line('M773 477H830',rust,5,'10 6')+text(845,485,'Detour',22)+
    text(1508,485,'Illustrative network · '+(b-a)+' additional segments',21,500,'#53666c','end');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1550 520" width="1550" height="520" role="img" aria-label="A road closure increases the shortest path from four to six segments in a synthetic grid." font-family="Arial, Helvetica, sans-serif" stroke-linecap="round" stroke-linejoin="round">'+
    '<title>Route choice after a single link closure</title><desc>Synthetic five-by-five street graph with equal edge weights. Not an empirical result.</desc>'+
    rect(0,0,1550,520)+panel('a','Street network',36)+panel('b','Shortest paths',452)+panel('c','Route length',1083)+
    line('M414 25V422M1048 25V422M32 438H1514','#c6cfd1',1.6)+
    group('neighborhood',90,103,map())+text(224,406,'Equal-length links',21,400,ink,'middle')+focus+chart+group('key',0,0,legend)+'</svg>';
}
