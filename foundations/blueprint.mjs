// All linework stays vector. The construction grid is in paper coordinates,
// independent of the original motion's camera and pose.
export const blueInk={paper:'#0d4072',ink:'#f3fbff',detail:'#b4e6fa',muted:'#81bee6',accent:'#80edff'};
export const monochrome={paper:'#ffffff',ink:'#171717',detail:'#434343',muted:'#767676',accent:'#171717'};

export function blueprint(svg,withPaper=true){
  const [,view]=svg.match(/\bviewBox="([^"]+)"/);
  const [x,y,w,h]=view.split(/[ ,]+/).map(Number);
  const side=Math.max(w,h);
  const left=x+(w-side)/2, top=y+(h-side)/2;
  const v=side/400;
  let minor='',major='',ticks='',corners='';
  for(let i=1;i<40;i++){
    const t=i*10;
    const path='M'+t+' 0V400M0 '+t+'H400';
    if(i%5===0)major+=path;
    else minor+=path;
    const k=i%5===0?6:2.7;
    ticks+='M'+t+' 0v'+k+'M0 '+t+'h'+k+'M'+t+' 400v-'+k+'M400 '+t+'h-'+k;
  }
  for(const cx of [20,380])for(const cy of [20,380])corners+='M'+(cx-6)+' '+cy+'h12M'+cx+' '+(cy-6)+'v12';
  const grid=`<g data-layer="construction" transform="translate(${left} ${top}) scale(${v})" fill="none" stroke="#8bd3fa" stroke-linecap="butt">
    ${withPaper?'<rect width="400" height="400" fill="'+blueInk.paper+'" stroke="none"/>':''}
    <path d="${minor}" stroke-width=".43" opacity=".19"/>
    <path d="${major}" stroke-width=".56" opacity=".35"/>
    <path d="M200 0V400M0 200H400" stroke-width=".75" stroke-dasharray="12 3 2 3" opacity=".68"/>
    <path d="${corners}" stroke-width=".95"/>
    <path d="${ticks}" stroke-width=".85" opacity=".75"/>
    <path d="M20 20H380V380H20Z" stroke-width=".5" opacity=".65"/>
  </g>`;
  return svg.replace('viewBox="'+view+'"','viewBox="'+[left,top,side,side].join(' ')+'"')
    .replace(/(<svg\b[^>]*>)/,'$1'+grid+`<g transform="translate(${(x+w/2)*.11} ${(y+h/2)*.11}) scale(.89)">`)
    .replace(/<\/svg>\s*$/,'</g></svg>');
}
