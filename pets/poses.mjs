import {wave,ease,blink,n,place,part} from './drawing.mjs';
import {pair} from '../site/pets.mjs';

// Feet stay planted as the spine rises and the tail tip follows the breath.
export function seated(r,t,id){
  const {line,tuft,coat,shade,head,paw,tail,tab}=r;
  const rise=n(ease(t)*5),rear=id==='back',wavePaw=id==='wave',wash=id==='groom';
  const lift=wavePaw?ease(t*2):ease(t);
  const swish=wave(t);
  const shoulder=part('body',coat(`M115 160 Q129 ${120-rise} 180 ${121-rise} Q234 ${129-rise} 245 171 L241 175 L251 194 L245 192 Q274 221 267 273 Q265 309 228 309 L130 309 Q99 308 92 276 Q85 240 111 199 L105 203 L116 177 L110 181 Z`)+
    shade('M95 264 Q103 218 126 219 Q108 249 121 285 Q145 307 175 309 L120 306 Q92 295 95 264 Z')+
    (tab?shade(pair('M97 242 Q112 227 127 237 L112 238 L96 255 Z M102 261 Q116 252 128 260 L106 264 Z M113 200 L123 197 L133 206 L110 209 Z'),'mark'):'')+
    tuft(pair('M95 262 Q103 215 126 224 M109 274 L118 266')));
  if(rear){
    const stripes=tab?shade(pair('M118 169 Q131 200 177 191 L179 204 Q125 205 118 169 Z M152 198 Q167 222 179 219 L179 240 L160 227 L164 227 L129 211 L148 212 L161 220 Z M121 243 Q136 237 180 247 L180 260 L145 245 Z'),'mark'):'';
    const ears=head(179,113-rise,.48,5*swish,0,0,true);
    const back=tuft(pair('M123 175 L144 189 L144 181 L173 201 M137 207 L170 221 M143 250 L154 255'));
    return shoulder+stripes+back+ears+tail([174,275],[190,331],[316,306],[n(297+16*swish),n(228-30*wave(t,.2))],22);
  }
  const bib=part('bib',shade('M122 158 L236 154 L225 197 L231 195 L213 225 L210 215 L187 238 L184 231 L178 241 L159 218 L156 227 L136 199 L136 207 Z','pale')+
    line('M127 184 L145 212 L147 203 Q155 221 179 236 L183 227 L188 233 L206 213 L211 219 L228 188',1.8,'shadow'));
  const arms=[-1,1].map(sign=>{
    if(sign===1&&(wavePaw||wash))return '';
    const footX=180+sign*25;
    return place(coat('M-16 -94 Q-23 -69 -18 -42 L-16 -13 Q-19 -11 -18 -3 Q-16 9 0 9 L12 7 Q18 3 12 -10 L17 -63','fur',2.3,true)+
      (tab?shade('M-19 -49 L-2 -43 L15 -48 L14 -40 L-3 -37 L-19 -42 Z M-17 -30 L4 -24 L13 -26 L10 -22 L-17 -25 Z','mark'):'')+
      paw(-2,-1,180,1.15),footX,307,sign*4);
  }).join('');
  const curling=tail([111,274],[45,332],[n(15+12*swish),241],[n(53+8*swish),n(192+21*wave(t,.23))],19);
  const nod=wash?10+22*lift:wavePaw?-8+3*swish:swish*3;
  const face=head(wash?191+9*lift:180,wash?121+5*lift:116-rise,.51,nod,wash?1:blink(t));
  let moving='';
  if(wavePaw){
    const x=n(283+18*swish),y=n(165-23*lift);
    moving=part('raised-paw',coat(`M197 234 Q226 277 255 246 Q274 227 ${x+13} ${y} L${x-16} ${y} Q240 228 228 202`,'fur',2.4,true)+
      (tab?place(shade('M-10 -3 Q0 1 10 -3 L10 3 Q0 8 -10 3 Z','mark'),(x+241)/2,(y+227)/2,29+9*swish):'')+
      paw(x,y,12+24*swish,1.45,true));
  }
  if(wash){
    const x=n(247-20*lift), y=n(176-73*lift);
    moving=part('grooming-paw',coat(`M206 242 C251 278 286 221 ${x+14} ${y} L${x-17} ${y} Q241 227 224 216`,'fur',2.3,true)+
      paw(x,y,-20*lift,1.27));
  }
  return curling+shoulder+bib+arms+face+moving;
}

export function loaf(r,t,id){
  const {head,tail,paw,coat,shade,line,tab,tuft}=r;
  const breathing=n(ease(t)*7);
  const yawn=id==='yawn', open=yawn?ease(t)**2:0;
  const tailArt=tail([265,239],[322,254],[n(319-3*wave(t)),n(151-12*wave(t))],[n(285+3*wave(t)),n(132+20*wave(t))],18);
  const body=part('body',coat(`M75 237 Q65 198 87 162 C125 ${132-breathing} 236 ${111-breathing} 277 157 Q316 201 296 242 Q282 265 234 266 L113 266 Q91 263 75 237 Z`)+
    shade('M85 217 Q125 251 170 247 L167 242 L204 248 Q213 227 254 226 Q284 221 304 204 Q307 240 278 254 Q253 269 120 262 Z','shadow')+
    (tab?shade('M174 131 L183 154 L190 158 L193 185 L192 147 L187 129 Z M201 130 Q224 146 221 180 L229 155 L216 131 Z M236 135 Q257 144 265 169 Q261 147 251 140 Z M288 183 L259 188 L269 196 L290 189 Z M290 214 L264 211 L277 220 Z','mark'):'')+
    line('M284 239 Q253 256 222 248 Q217 231 235 225 L231 226 Q218 187 253 178',2.1,'edge',true)+
    tuft('M232 239 L230 247 M239 240 L238 247'));
  const chest=shade('M79 194 L156 183 L174 227 L161 219 Q154 241 141 249 L134 243 Q109 262 90 248 Z','cream');
  const fore=yawn?paw(82,262,171,1.35)+paw(159,264,183,1.34):
    line('M83 245 Q120 275 137 248 Q153 258 181 247 L178 240 L199 243',2.3,'edge',true);
  return tailArt+body+chest+head(115,158-breathing-18*open,.52,yawn?-8*open:5*wave(t),yawn?Math.min(1,open*2.4):blink(t),open)+fore;
}

export function sleeping(r,t){
  const {head,tail,coat,shade,tab,tuft}=r;
  const breath=n(7*ease(t));
  const body=part('body',coat(`M52 222 C26 92 158 ${49-breath} 237 ${88-breath} C306 103 336 201 287 252 Q240 292 133 268 Q65 264 52 222 Z`)+
    shade('M76 167 Q130 74 215 144 L214 133 Q262 207 231 252 Q169 287 85 248 Z','shadow')+
    (tab?shade('M91 104 Q146 81 162 139 Q122 101 91 104 Z M145 82 Q180 86 189 126 Q173 98 158 91 Z M195 80 Q216 95 219 136 L223 112 L209 82 Z M244 96 L259 142 L261 113 Z M274 124 L285 171 L286 139 Z','mark'):'')+
    tuft('M187 130 Q248 124 253 184 M235 159 Q248 175 239 187'));
  return body+head(124,190-breath*.45,.5,-33+wave(t)*2,1)+
    tail([285,186],[284,286],[147,310],[n(77+6*wave(t)),n(256+2*wave(t))],32);
}

// Front paw taps the upper-left quadrant of the ball as it rolls to the right.
export function yarn(r,t){
  const {head,tail,coat,shade,line,tab,paw,c,mono,solid}=r;
  const roll=ease(t), tap=1-roll, bx=n(253+46*roll);
  const tailArt=tail([74,194],[14,151],[25,55],[n(76+19*wave(t)),n(80+20*wave(t,.15))],17);
  const body=coat('M39 234 C26 124 93 116 169 159 Q204 175 186 225 L171 263 Q155 271 101 271 Q51 277 39 234 Z')+
     shade('M38 206 Q70 239 127 221 L155 265 L94 270 Q42 276 38 206 Z','shadow')+
     (tab?shade('M99 142 L124 187 L122 146 Z M67 155 Q81 156 92 182 L88 158 Z M43 187 L69 188 L50 178 Z','mark'):'')+
     line('M62 239 Q66 206 95 211 Q130 220 113 248 L132 248 Q151 265 131 269',2.1,'edge',true);
  const string=line(`M${bx} 273 C202 310 215 283 193 286 S149 319 116 294`,2.6,solid?'nose':'edge',true);
  const sphere=place(`<circle r="32" fill="${mono?'#ffffff':solid?c.nose:c.fur}" stroke="${mono?'#000000':c.edge}" stroke-width="2.5"/>`+
    line('M-31 5 Q-7 -14 30 -11 M-30 11 Q-7 -7 31 -5 M-25 -19 Q-15 -16 -10 -7 M-17 -27 Q-3 -20 0 -10 M-14 31 Q-24 14 -13 2 M-5 31 Q-18 18 -7 0 M26 17 Q11 20 -9 5 M29 8 Q12 11 2 -2',2,'edge',true),bx,254,roll*84);
  const reaching=place(coat('M-8 -9 Q25 -25 48 -10 L74 -5 L68 13 L22 18 Q-1 18 -9 14','fur',2,true)+paw(70,5,112,1.1),162+7*tap,217,5-43*roll);
  return tailArt+body+paw(162,259,178,1.24)+head(173+9*tap,146+7*tap,.4,13+8*tap,blink(t,.62))+string+sphere+reaching;
}
