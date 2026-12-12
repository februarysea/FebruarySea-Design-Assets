// Original parameterised portrait drawings. The two website PNGs remain separate,
// unmodified source files. Every vector layer can be selected without a bitmap.
import {siteNotice} from './index.mjs';

// All paired paths use absolute x y coordinate pairs in the 360-unit artboard.
function pair(d) {
  return d+' '+d.replace(/(\d+) (\d+)/g,(_,x,y)=>(360-x)+' '+y);
}
const shape=(d,fill,stroke='none',weight=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}" fill-rule="evenodd"/>`;
const line=(d,stroke,weight=2)=>shape(d,'none',stroke,weight);
const group=(name,art)=>`<g data-part="${name}">${art}</g>`;
const spot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;

const doubao={
  name:'豆包',en:'Doubao',angle:-3,
  description:'虎斑与缅因混血。长耳尖、黄绿色眼睛、额头的 M 形深色斑纹和蓬松颈毛。',
  tags:['虎斑','狸花','缅因','混血','绿眼睛','tabby','maine coon'],
  outline:`M180 92 Q165 90 149 87 L154 93 Q136 88 123 85
    C98 68 72 44 55 27 L55 39 L47 30 Q47 75 58 111 L51 107
    Q57 126 67 139 L59 137 L63 150 Q45 166 39 192 L49 187
    Q40 207 39 222 L51 217 Q51 238 40 257 L57 251 L47 274
    Q61 275 74 270 L67 286 L86 282 L83 296 Q97 299 112 294
    L105 306 L129 302 L125 312 L145 308 Q158 319 174 322 L171 315
    L183 324 L197 314 L197 321 Q216 316 228 305 L232 313 L246 302
    L261 306 L255 295 L279 297 L274 284 L296 286 L289 269 L313 274
    L302 249 L320 254 Q311 236 309 219 L320 222 Q318 205 309 186
    L320 193 Q317 173 297 149 L301 134 L293 137 Q305 117 309 95 L302 100
    Q313 65 310 17 L301 29 L302 18 Q265 56 238 85 Q223 86 210 92
    L214 86 Z`,
  ears:'M69 129 Q56 87 57 47 Q95 78 116 108 L102 135 L91 117 L88 132 L74 111 Z',
  tufts:'M59 78 Q85 86 98 109 L77 96 L95 119 L72 108 L83 125 Q66 111 59 101 L69 103 Z',
  brows:'M73 163 Q92 141 124 164 Q99 156 73 163 Z',
  eyes:'M87 168 C113 158 145 176 153 201 C122 212 93 199 87 168 Z',
  pupils:'M111 168 Q120 167 132 177 Q135 193 124 198 Q108 193 111 168 Z',
  nose:'M165 226 Q180 223 195 226 Q192 233 180 241 Q168 235 165 226 Z',
  mouth:'M180 241 L180 248 M154 252 Q171 256 180 248 Q189 256 206 252',
  whiskers:'M144 236 Q78 217 29 231 M143 243 Q79 237 20 260 M147 249 Q82 258 39 286',
  palette:{edge:'#392b35',fur:'#a48b88',shadow:'#786166',mark:'#4b3940',pale:'#e0c9b9',
    cream:'#fff0d9',ear:'#d49788',iris:'#bdc872',shine:'#fffdf3',nose:'#c27b6c',whisker:'#fff2db'}
};
const tangyuan={
  name:'汤圆',en:'Tangyuan',angle:4,
  description:'布偶猫。奶白色长毛、粉色耳尖、蓝色圆眼睛，脸颊和下巴的毛很蓬松。',
  tags:['布偶','奶白','蓝眼睛','ragdoll'],
  outline:`M180 67 L158 63 L162 68 L143 67 L136 58 L131 69 L118 69
    C96 52 64 27 48 34 Q33 42 50 105 L44 103 L54 118
    Q33 135 27 162 L35 159 Q23 172 20 200 L27 197 Q21 216 24 235 L32 229
    Q24 249 32 265 L39 257 Q42 275 56 284 L58 273 Q68 296 87 302
    L86 293 Q99 306 119 311 L116 304 Q129 313 147 316 L144 309
    Q161 320 181 319 L178 314 Q190 318 213 311 L211 318 Q229 313 244 302
    L244 311 Q266 304 275 292 L276 301 Q297 289 302 271 L305 281
    Q317 272 321 255 L329 264 Q335 249 329 231 L337 237 Q340 211 332 197
    L340 200 Q339 180 327 160 L335 164 Q330 140 307 119 L315 101 L309 105
    Q324 49 314 39 C303 26 267 46 241 70 L227 71 L226 62 L216 68 L198 70 Z`,
  ears:'M60 117 Q44 55 56 46 Q71 40 115 82 L96 111 L84 99 L86 113 L69 98 Z',
  tufts:'M51 93 Q69 74 104 93 Q79 87 69 92 Q97 97 105 113 L77 101 L91 116 Q70 110 61 99 L76 99 L60 95 L69 89 Z',
  brows:'M96 139 Q119 125 145 150 Q120 135 96 139 Z',
  eyes:'M95 154 C114 134 153 143 156 184 C121 210 86 185 95 154 Z',
  pupils:'M107 155 C121 136 146 151 146 169 C146 186 122 192 111 178 Q101 167 107 155 Z',
  nose:'M165 211 Q180 207 195 211 Q195 216 180 228 Q167 219 165 211 Z',
  mouth:'M180 227 L180 234 M153 244 Q171 243 180 234 Q190 243 207 244',
  whiskers:'M135 224 Q68 209 17 223 M135 231 Q57 230 17 250 M138 237 Q71 244 27 271',
  palette:{edge:'#513b45',fur:'#faebd8',shadow:'#e1c4b3',mark:'#c69284',pale:'#fff5e6',
    cream:'#fffaf0',ear:'#efb39e',iris:'#86b8de',shine:'#ffffff',nose:'#e28c87',whisker:'#967476'}
};

function tabby(c,solid) {
  const forehead='M131 160 Q123 133 146 106 L140 139 L156 154 L149 129 L163 105 L180 142 L197 105 L211 129 L204 154 L220 139 L214 106 Q237 133 229 160 L213 169 L218 151 L196 169 L189 159 L201 128 L186 149 L180 182 L174 149 L159 128 L171 159 L164 169 L142 151 L147 169 Z';
  const blaze='M171 93 L180 97 L189 93 L185 116 L180 129 L174 115 Z';
  const stripes=pair('M64 154 L80 134 L104 133 Q86 137 78 151 Z M49 188 Q72 158 105 169 Q79 169 57 190 Z M59 201 Q73 190 84 186 Q85 200 117 212 Q94 214 83 200 Z M99 241 Q118 217 148 203 L128 223 Z');
  const bib=pair('M80 253 L112 263 L99 273 Q129 271 145 255 L132 289 L157 273 L151 300 L169 288 L180 300 L180 268 L127 238 Z');
  const ruff=pair('M51 242 Q68 224 81 217 L64 243 L95 231 L78 256 Q111 241 137 223 L121 246 L146 247 L158 267 L147 286 L164 275 L159 301 Q146 303 128 307 L136 295 L109 302 L117 284 L88 292 L94 276 L74 281 L81 263 L56 268 L67 245 Z');
  const cheek=pair('M70 164 Q93 142 130 166 L151 182 L136 154 L161 178 L166 203 L150 218 Q100 218 80 178 L93 193 Q111 204 132 200 Q112 161 70 164 Z');
  const chin='M141 247 Q179 296 219 247 Q205 232 180 237 Q151 236 141 247 Z';
  const muzzle='M180 198 Q176 216 154 220 Q122 216 113 235 L124 231 L116 245 Q124 244 127 248 Q146 263 180 248 Q219 262 233 247 L242 245 L236 231 L248 236 Q235 215 207 220 Q185 215 180 198 Z';
  return (solid?shape(ruff,c.shadow)+shape(bib,c.mark)+shape(cheek,c.pale):
    line(pair('M71 254 L102 238 L88 265 L119 250 M111 290 L149 266 L142 290 L165 271 M63 199 Q105 224 130 216'),c.shadow))+
    shape(forehead+blaze+stripes,c.mark)+shape(chin,c.pale)+shape(muzzle,c.cream)+
    line('M145 255 Q180 286 215 255',solid?c.shadow:c.edge,1.7)+
    line(pair('M149 205 L155 216 L144 223 M136 110 Q117 119 116 140'),c.shadow,2.6);
}
function ragdoll(c,solid) {
  const cheeks=pair('M22 192 L46 179 L34 199 Q64 160 108 197 L86 191 Q97 204 131 206 L108 217 L142 220 Q124 232 110 240 L136 232 Q115 252 84 260 L95 248 L58 267 L59 255 L43 264 L43 244 L34 257 L38 219 L28 226 L35 199 Z');
  const bib=pair('M54 267 Q107 255 139 231 L121 255 L161 231 L168 241 L148 259 L176 249 L161 273 L180 267 L180 305 L164 290 L158 304 L139 290 L142 301 L112 280 L113 300 L89 277 L88 288 Z');
  const cap=pair('M52 122 Q94 96 112 76 L142 80 L135 106 L156 87 L165 120 L142 151 L127 135 L90 139 L99 130 L70 132 Z');
  const blaze='M177 101 Q145 144 157 173 Q170 192 133 199 Q102 205 88 236 L123 220 L110 233 L149 225 L180 240 L211 225 L250 233 L237 220 L272 236 Q258 205 227 199 Q190 192 203 173 Q215 144 183 101 L180 116 Z';
  return (solid?shape(cap,c.shadow)+shape(cheeks,c.shadow)+shape(bib,c.pale)+shape(blaze,c.cream):'')+
    line(pair('M58 163 Q76 148 88 151 M65 176 Q75 171 84 172 M59 210 Q73 204 90 204 M72 265 Q98 258 111 247 M94 279 Q119 272 132 256 M119 288 L145 269 L142 281 L164 266'),c.shadow,2.3)+
    line('M146 247 Q168 266 187 257 L179 264 Q197 262 214 247',c.shadow,2.5)+
    line(pair('M146 110 Q142 124 154 143 M67 136 L82 128'),c.shadow,2.4);
}
function portrait(item,p,style) {
  const tab=item===doubao,night=style==='nighttide',flat=style==='flat',solid=flat||night;
  const c=flat?item.palette:night?{
    edge:p.ink,fur:tab?'#352831':'#e3c6c6',shadow:tab?'#533b48':'#b28994',
    mark:tab?'#d7a7bb':'#986076',pale:tab?'#765361':'#fae4dc',
    cream:tab?'#926776':'#f6e1dc',ear:'#a56f80',iris:tab?'#d6dc94':'#a8dafa',
    nose:'#f7a5a6',shine:'#ffffff',whisker:tab?p.accent:'#fff4f1'
  }:{edge:p.ink,fur:p.paper,shadow:p.detail,mark:p.ink,pale:p.paper,
    cream:p.paper,ear:p.paper,iris:p.paper,nose:p.muted,shine:p.paper,whisker:p.ink};
  const dark=night?'#1c1321':c.edge;
  const eyeInk=flat&&!tab?'#333043':dark;
  const eyes=pair(item.eyes), pupils=pair(item.pupils);
  const whiskers=pair(item.whiskers);
  const face=style==='silhouette'?
    shape(item.outline+eyes+pupils+item.nose,'#17232e')+line(whiskers,'#17232e',3.3):
    group('coat',shape(item.outline,c.fur,c.edge,night?2.3:3.8))+
    group('ears',shape(pair(item.ears),c.ear,solid?c.shadow:c.edge,2)+shape(pair(item.tufts),solid?c.cream:c.shadow)+
      line(pair('M68 67 Q86 73 102 91 M78 76 L94 87'),solid?c.pale:c.edge,2.2))+
    group('markings',(tab?tabby:ragdoll)(c,solid)+shape(pair(item.brows),c.mark))+
    group('eyes',shape(eyes,c.iris,eyeInk,4)+shape(pupils,eyeInk)+
      (tab?spot(127,179,4.4,c.shine)+spot(234,179,4.4,c.shine):
       spot(116,156,5.2,c.shine)+spot(226,156,5.2,c.shine)+spot(136,173,2.3,c.shine)+spot(246,173,2.3,c.shine)))+
    group('muzzle',shape(item.nose,c.nose,dark,2.6)+line(item.mouth,dark,2.7)+
      line(tab?'M174 229 L180 229':'M173 214 L179 214',c.shine,2)+
      (tab?[146,155,158,202,205,214].map((x,i)=>spot(x,[230,233,239,239,233,230][i],1.6,c.shadow)).join(''):'')
    )+group('whiskers',(tab&&flat?line(whiskers,'#785b5b',3.4):'')+line(whiskers,c.whisker,night?1.7:2.1));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" role="img" aria-label="${item.name}" stroke-linejoin="round" stroke-linecap="round"><metadata>${siteNotice}</metadata><title>${item.name} · ${item.en}</title><g transform="rotate(${item.angle} 180 180)">${face}</g></svg>`;
}

export const pets=[doubao,tangyuan].map(item=>{
  const {name,en,description,tags}=item, slug=en.toLowerCase();
  return {id:'pet-'+slug,name,en,description,tags:['猫','头像','猫咪','cat','pet',...tags],
    kind:'宠物',site:true,originalPng:'site/originals/'+slug+'-pixel.png',
    pixelColors:Object.values(item.palette).map(hex=>hex.slice(1)),
    render:(palette,style)=>portrait(item,palette,style)};
});

// Editable portrait geometry shared by the full-body character rigs.
export {doubao, tangyuan, pair, tabby, ragdoll};
