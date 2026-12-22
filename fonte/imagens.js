/* Imagens feitas por código: retrato padrão em tinta (pra quem não subiu foto), moldura por patente,
   ícones de natureza e a hora do dia no mapa da vila. */
const PAT_K=f=>{const p=semAcento(f.patente||tierDe(+f.nivel||1)[2]);return /kage/.test(p)?'kage':/anbu|elite|sannin/.test(p)?'elite':/jo?u?nin/.test(p)?'jounin':/chu?u?nin/.test(p)?'chunin':/academ/.test(p)?'academia':'genin'};
const PAT_NOME={academia:'Academia',genin:'Genin',chunin:'Chūnin',jounin:'Jōnin',elite:'Elite',kage:'Kage'};
/* ---------- retrato padrão: busto em tinta com a cor e o kanji do clã ---------- */
const RET_CACHE=new Map();
function retratoPadrao(f){
  const e=est(f),c=CLA(f.cla),cor=e.cor||c?.cor||'#c0362c',kj=e.kanji||c?.k||'忍',vp=vilaInfoF(f.vila),chave=[cor,kj,vp?.vk,f.cls,PAT_K(f)].join('|');
  if(RET_CACHE.has(chave))return RET_CACHE.get(chave);
  const cabelo={tai:'M86 70 Q100 34 150 36 Q204 34 214 74 L204 64 Q150 46 98 66Z',ken:'M84 78 Q92 30 150 32 Q210 32 216 82 L200 70 L190 86 L176 66 L160 84 L146 64 L130 84 L118 66 L104 86 Z',nin:'M86 76 Q96 30 150 32 Q208 30 214 78 L196 58 L182 76 L168 56 L150 74 L132 56 L118 76 L104 58 Z',gen:'M84 74 Q100 26 150 30 Q206 28 216 76 Q214 150 206 196 L198 120 Q150 70 102 120 L94 196 Q86 150 84 74Z'}[f.cls]||'M86 74 Q100 32 150 34 Q206 32 214 76 L196 62 L178 78 L160 60 L144 78 L126 60 L108 78 Z';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><radialGradient id="g" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="${cor}" stop-opacity=".55"/><stop offset="1" stop-color="#0c0a0e"/></radialGradient>
    <filter id="t"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
    <rect width="300" height="400" fill="url(#g)"/>
    <text x="150" y="300" text-anchor="middle" font-size="260" font-family="serif" fill="${cor}" opacity=".22">${kj}</text>
    <g fill="#0b0a0d"><path d="M40 400 Q46 300 110 276 L130 256 L170 256 L190 276 Q254 300 260 400Z"/><ellipse cx="150" cy="150" rx="62" ry="76"/><rect x="128" y="210" width="44" height="56"/><path d="${cabelo}"/></g>
    <rect x="86" y="96" width="128" height="22" rx="4" fill="#2a2a30"/><rect x="128" y="92" width="44" height="30" rx="3" fill="#9aa3ad" stroke="#5d646c" stroke-width="2"/>
    <text x="150" y="115" text-anchor="middle" font-size="22" font-family="serif" fill="#1a1a1a">${vp?.vk||'忍'}</text>
    <path d="M40 400 Q46 300 110 276 L130 256 L170 256 L190 276 Q254 300 260 400" fill="none" stroke="${cor}" stroke-width="3" opacity=".7"/>
    <rect width="300" height="400" filter="url(#t)" opacity=".6"/></svg>`;
  const u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);RET_CACHE.set(chave,u);return u;
}
const retratoDe=f=>f.ret||retratoPadrao(f);
/* ---------- ícones de natureza (traço de pincel) ---------- */
const ELEM_ICO={
  katon:'<path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3 0-6 1-9z"/>',
  suiton:'<path d="M12 2s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M8 14a4 4 0 0 0 4 4" fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"/>',
  fuuton:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  raiton:'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  doton:'<path d="M2 20 9 7l4 6 3-4 6 11z"/>',
  mokuton:'<path d="M12 22V10M12 14c-5 0-8-3-8-8 5 0 8 3 8 8zM12 12c4 0 7-3 7-7-4 0-7 3-7 7z"/>',
  neutro:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="2"/>',
  corpo:'<path d="M7 11V6a2 2 0 0 1 4 0v4V4a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v7a7 7 0 0 1-14 0v-3a2 2 0 0 1 2 0z"/>',
  gen:'<path d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7z"/><circle cx="12" cy="12" r="3" fill="#fff"/>',
  med:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  fuu:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#fff" stroke-width="1.5"/>',
  yy:'<circle cx="12" cy="12" r="10"/><path d="M12 2a5 5 0 0 1 0 10 5 5 0 0 0 0 10" fill="#fff"/>',
  cla:'<path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6z"/>'};
const ELEM_COR={katon:'#ff6a2a',suiton:'#3a9be6',fuuton:'#8fe0d0',raiton:'#ffd84a',doton:'#b07a45',mokuton:'#6fbf4f',neutro:'#cfd3da',corpo:'#e8a35a',gen:'#b58cff',med:'#7fd18b',fuu:'#e0c27a',yy:'#e6e6e6',cla:'#ff7a3d'};
const icoElem=(k,t=18)=>`<svg class="icoEl" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true" style="color:${ELEM_COR[k]||'#ccc'}" fill="currentColor">${ELEM_ICO[k]||ELEM_ICO.neutro}</svg>`;
/* ---------- hora do dia no mapa da vila ---------- */
function horaVila(){/* de dia, a não ser que o mestre escolha outra hora: o relógio do aparelho deixava o mapa escuro pra quem abria à noite */
  const h=MAPA.hora||'dia';if(h!=='relogio')return h==='auto'?'dia':h;const x=new Date().getHours();return x>=19||x<6?'noite':x>=16?'tarde':'dia'}
