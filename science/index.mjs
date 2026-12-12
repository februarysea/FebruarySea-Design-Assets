const fmt = n => Math.round(n * 100) / 100;
const point = xy => xy.map(fmt).join(' ');
const curve = points => 'M' + points.map(point).join('L');
const segment = (a, b) => curve([a,b]);
const path = (d, color, width = 1.7, fill = 'none', extra = '') =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}" ${extra}/>`;
const circle = ([x,y], r, color, fill, width = 1.8) =>
  `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${r}" stroke="${color}" stroke-width="${width}" fill="${fill}"/>`;
const dashed = 'stroke-dasharray="4 6"';

function arrow(a,b,color,width=2,len=11) {
  const [x,y] = b;
  const t = Math.atan2(y-a[1],x-a[0]);
  const wing = s => [x-len*Math.cos(t+s),y-len*Math.sin(t+s)];
  return path(segment(a,b) + curve([wing(.4),b,wing(-.4)]),color,width);
}

function science(id,name,en,description,tags,draw) {
  return {
    id:'sci-' + id, name, en, description, tags,
    render(palette) {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360" role="img" aria-label="${name}" stroke-linecap="round" stroke-linejoin="round">${draw(palette)}</svg>`;
    }
  };
}

function sine({ paper, ink, muted, accent }) {
  // x = 68 marks the origin. A quarter-period is 32 drawing units.
  const wave = Array.from({length:257}, (_,i) => [36+i,180-79*Math.sin((i-32)*Math.PI/64)]);
  const marks = [36,100,132,164,196,228,260,292].map(x=>segment([x,177],[x,183])).join('');
  return [
    path('M36 101H292M36 259H292',muted,1.2,'none',dashed),
    arrow([29,180],[328,180],ink),
    arrow([68,292],[68,66],ink),
    path(marks + 'M64 101H72M64 259H72',ink,1.6),
    path(curve(wave),ink,2.8),
    path('M100 101V180M96 180H104',accent,1.9),
    circle([100,101],5.5,accent,paper,2.8),
    circle([228,101],5.5,accent,paper,2.8)
  ].join('');
}

function network({ paper, ink, detail, accent }) {
  const columns = [[65,3],[180,5],[295,2]].map(([x,n]) =>
    Array.from({length:n},(_,i)=>[x,180+(i-(n-1)/2)*(n===5 ? 55 : 78)])
  );
  const lines = [];
  for (const layer of [0,1]) {
    for (const source of columns[layer]) for (const target of columns[layer+1])
      lines.push(segment(source,target));
  }
  const nodes = columns.flatMap((column,i)=>column.map(([x,y])=>{
    const terminal = i===2;
    const port = i===0 ? arrow([24,y],[x-21,y],ink,1.8,7) :
      terminal ? arrow([x+18,y],[336,y],ink,1.8,7) : '';
    return port + circle([x,y],14,ink,paper,2) + (terminal ? circle([x,y],7,'none',accent) : '');
  }));
  return path(lines.join(''),detail,1.26) + nodes.join('');
}

function saddle({ paper, ink, detail, muted, accent }) {
  // z = x² − y², with a vertical scale of 47 px per unit. Draw distant cells first.
  const xy = (x,y,z=x*x-y*y) => [180+77*x+48*y,170+29*x-45*y-47*z];
  const origin = xy(0,0);
  const out = [
    path(segment(xy(-1.8,0,0),origin)+segment(xy(0,-2.67,0),origin),muted,1.25,'none',dashed),
    arrow(origin,xy(1.9,0,0),ink,1.95),
    arrow(origin,xy(0,2.85,0),ink,1.95),
    path(segment(origin,xy(0,0,-3.05)),muted,1.25,'none',dashed)
  ];
  const n = 16, t = i => 2*i/n - 1;
  for (let i=0;i<n;i++) for (let j=n-1;j>=0;j--) {
    const x=t(i), y=t(j), u=t(i+1), v=t(j+1);
    const A=xy(x,y), B=xy(u,y), C=xy(u,v), D=xy(x,v);
    out.push(path(curve([A,B,C,D])+'Z',detail,1.03,paper));
    for (const [a,b,k] of [[A,B,j],[B,C,i+1],[C,D,j+1],[D,A,i]]) {
      if (k===0 || k===n) out.push(path(segment(a,b),ink,2.1));
      if (k===n/2) out.push(path(segment(a,b),accent,2.45));
    }
  }
  out.push(arrow(xy(0,0),xy(0,0,2.86),ink,1.9),circle(xy(0,0),3.6,'none',accent));
  return out.join('');
}

function tetrahedron({ paper, ink, muted, detail, accent }) {
  // Pairwise dot product −1 for four vectors of length √3, prior to rigid rotation.
  const vertices = [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
  const rot = (x,y,a) => [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  const centre = [180,180];
  const projected = vertices.map(([x,y,z]) => {
    [x,z]=rot(x,z,.27);
    [y,z]=rot(y,z,-.17);
    [x,y]=rot(x,y,.12);
    return { xy:[180+87*x,180+87*y],depth:z };
  }).sort((a,b)=>a.depth-b.depth);
  function atom([x,y], r, central=false) {
    const shell = circle([x,y],r,ink,central ? accent : paper,2.1);
    const mark = `M${point([x-r*.63,y-r*.14])}A${r*.68} ${r*.68} 0 0 1 ${point([x-r*.1,y-r*.65])}`;
    return shell + path(mark,central ? paper : muted,2.3);
  }
  function bond({xy,depth}) {
    const from = depth>0 ? 0.24 : 0;
    const start = centre.map((v,k)=>v+(xy[k]-v)*from);
    const d=segment(start,xy);
    const width=depth>0 ? 11 : 9;
    return path(d,depth>0 ? ink : detail,width+3.7) + path(d,paper,width) + atom(xy,22);
  }
  return projected.filter(v=>v.depth<0).map(bond).join('') + atom(centre,34,true)
       + projected.filter(v=>v.depth>=0).map(bond).join('');
}

export const assets = [
  science('sine','简谐波','Sinusoid','正弦曲线的两个完整周期，标出振幅与相邻波峰。',['正弦','波形','振幅','波峰','周期','简谐振动'],sine),
  science('network','神经网络','Neural network','三层全连接网络，含 3 个输入节点、5 个隐藏节点和 2 个输出节点。',['全连接','前馈','输入层','隐藏层','输出层','节点'],network),
  science('surface','马鞍面','Hyperbolic paraboloid','三维坐标系中的双曲抛物面 z = x² − y²，突出两条中心截线。',['三维','坐标系','函数','曲面','鞍点','双曲抛物面','网格'],saddle),
  science('tetrahedron','四面体分子模型','Tetrahedral molecule','正四面体构型的球棍模型，四条等长的键在空间中两两成约 109.47°。',['分子','四面体','球棍模型','键角','立体结构','空间构型'],tetrahedron)
];
