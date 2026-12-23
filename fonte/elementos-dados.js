/* ===== TODOS OS ELEMENTOS =====
   Tirado das três imagens do Lucas (tabela, roda de fusões e mapa completo). Só nome, cor, kanji e de onde sai: nenhuma regra de luta muda aqui.
   [id, kanji, nome, nome japonês, cor clara, cor escura, de que é feito, grupo, texto, x, y na roda de 1040]
   grupos: b básico, p energia primordial, k kekkei genkai, r raro, s sombrio e sagrado, c caos (lacrado pro player) */
const ELEMENTOS=[
  ["katon","火","Fogo","Katon","#ff3a2a","#c30a0a","","b","Nasce do sopro. Queima, espalha e ilumina onde o inimigo se escondia.",520,315],
  ["suiton","水","Água","Suiton","#5cb6ff","#1673e6","","b","Muda de forma sem perder força. Perto de um rio, sai mais fácil.",375,665],
  ["fuuton","風","Vento","Fūton","#3fdc9a","#07a566","","b","Afia o chakra até virar lâmina. A mais rara das cinco em Konoha.",665,375],
  ["raiton","雷","Raio","Raiton","#fff05a","#d6c000","","b","Rápido e reto. Fura defesa e trava os músculos de quem leva.",665,665],
  ["doton","土","Terra","Doton","#c98a3c","#8a5510","","b","Muro, buraco e chão que obedece. A base de quem protege.",520,725],
  ["yang","陽","Yang","Yang","#ffffff","#d5d5d5","","p","A energia do corpo. Dá vida ao que tem forma.",428,520],
  ["yin","陰","Yin","Yin","#4a4a52","#0c0c10","","p","A energia da mente. Dá forma ao que não existe.",612,520],
  ["yinyang","陰陽","Yin-Yang","Yin-Yang","#f4f4f4","#8d8d96","yin yang","p","As duas metades juntas: imaginar e fazer viver.",520,616],
  ["luz","光","Luz","","#ffffb8","#f4ec6a","","p","Não aquece nem corta. Revela.",725,520],
  ["sombra","影","Sombra","","#4b4b50","#141416","","p","Vive colada em tudo que tem corpo.",315,520],
  ["treva","冥","Trevas","Meiton","#6a2bd0","#2c0673","","p","Engole o chakra dos outros e devolve quando quer.",375,375],
  ["caos","混沌","Caos","Chaos","#3a3a22","#0c0c08","","c","Todas as naturezas ao mesmo tempo, sem uma mandar na outra. Não é deste mundo.",520,520],
  ["shakuton","灼","Calor","Shakuton","#ff8a3a","#d10d05","katon fuuton","k","Esferas que secam o alvo por dentro.",637,199],
  ["yoton","熔","Lava","Yōton","#c2561c","#7d2c08","katon doton","k","Rocha derretida que gruda e não larga.",300,258],
  ["futton","沸","Vapor","Futton","#ff9c94","#d4413c","katon suiton","k","Névoa fervente que corrói ou empurra o corpo.",224,349],
  ["hyoton","氷","Gelo","Hyōton","#a5fbee","#49cdbb","suiton fuuton","k","Espelhos, agulhas e frio de Kiri.",224,691],
  ["mokuton","木","Madeira","Mokuton","#6fae34","#3f7711","suiton doton","k","Floresta que cresce do nada e bebe chakra.",300,782],
  ["ranton","嵐","Tempestade","Ranton","#5b5b7c","#23233a","suiton raiton","k","Raio que escorre e faz curva como água.",403,841],
  ["bakuton","爆","Explosão","Bakuton","#ffb04a","#dd5608","doton raiton","k","Tudo que ele toca pode ir pelos ares.",740,782],
  ["jiton","磁","Magnetismo","Jiton","#b04bff","#7a10e6","fuuton doton","k","Move areia de ferro, ouro e metal pelo ar.",857,579],
  ["shouton","晶","Cristal","Shōton","#f0a8dc","#b872ae","doton raiton","k","Cristaliza o ar, o chão e, se deixar, a pessoa.",520,862],
  ["enton","炎","Chama negra","Enton","#8e1010","#2c0000","katon","k","Fogo que não apaga com água nem com tempo.",520,178],
  ["po","塵","Poeira","Jinton","#c99a5c","#93642a","katon fuuton doton","k","Três naturezas numa. O que ela pega vira pó.",740,258],
  ["aco","鋼","Aço","Kōton","#8c9cb0","#556478","doton raiton","k","A pele vira metal.",637,841],
  ["veloz","迅","Velocidade","Jinton (Veloz)","#ffd24a","#eb9f0c","fuuton luz","k","O corpo chega antes do olho.",816,349],
  ["taiton","颱","Tufão","Taiton","#b4ecea","#68bdb9","suiton fuuton","k","Chuva e ventania num golpe só.",183,579],
  ["areia","砂","Areia","","#dcc48a","#a98f58","fuuton doton","r","Grão por grão, ela acha a fresta.",816,691],
  ["plasma","血漿","Plasma","","#ecc4ff","#c990ec","fuuton raiton","r","Raio tão quente que o ar brilha.",857,461],
  ["nuvem","雲","Nuvem","","#cdeaff","#98c8e6","katon fuuton suiton","r","Leve, densa e difícil de acertar.",403,199],
  ["sangue","血","Sangue","","#a81016","#580006","suiton doton fuuton","r","Endurece, corta e volta pra quem é dono.",584,986],
  ["tinta","墨","Tinta","","#45443c","#15150f","katon suiton doton","r","O que é desenhado levanta do papel.",333,951],
  ["gravidade","重力","Gravidade","","#7a625e","#382724","treva","r","O chão puxa mais forte.",764,118],
  ["vibracao","揺","Vibração","","#d5f8fc","#9ad9e0","gravidade","r","Treme até rachar.",863,199],
  ["implosao","縮","Implosão","","#8b6c18","#4b3805","bakuton treva","r","A explosão ao contrário: tudo vem pro centro.",817,885],
  ["crepusculo","黄昏","Crepúsculo","","#dcdc70","#96962c","luz sombra","r","A hora em que a luz e a sombra empatam.",183,461],
  ["astral","星","Astral","","#ffffff","#dcdce6","katon suiton fuuton doton luz","r","Quatro naturezas acesas pela luz.",989,552],
  ["abismo","淵","Abismo","","#36363c","#000000","katon suiton fuuton doton sombra","r","Quatro naturezas afundadas na sombra.",77,677],
  ["skaton","聖炎","Fogo sagrado","","#ffd95c","#f0aa1c","katon luz","s","Queima o que é ruim e aquece o resto.",937,304],
  ["ssuiton","聖水","Água sagrada","","#d6fcff","#a0e4ea","suiton luz","s","Lava ferida e maldição.",707,951],
  ["sdoton","聖土","Terra sagrada","","#b8977c","#80604a","doton luz","s","Chão onde o mal não firma o pé.",904,791],
  ["mkaton","悪火","Fogo maligno","","#b030b8","#6c0878","katon sombra","s","Chama que procura quem tem medo.",276,118],
  ["msuiton","悪水","Água maligna","","#7a70dc","#413a9c","suiton sombra","s","Poço que não devolve reflexo.",136,791],
  ["mfuuton","悪風","Vento maligno","","#2fbf9c","#0c7d64","fuuton sombra","s","Sussurra antes de cortar.",520,50],
  ["mdoton","悪土","Terra maligna","","#776058","#372822","doton sombra","s","Terra de cova.",223,885],
  ["tkaton","冥炎","Fogo das trevas","","#573044","#1f0914","katon treva","s","Queima o chakra antes da pele.",393,67],
  ["tsuiton","冥水","Água das trevas","","#51626c","#25323a","suiton treva","s","Funda, fria e com fome.",60,424],
  ["tfuuton","冥風","Vento das trevas","","#22502f","#041c0c","fuuton treva","s","Leva o fôlego e o chakra juntos.",647,67],
  ["traiton","冥雷","Raio das trevas","","#87872c","#464608","raiton treva","s","Cai sem clarão.",963,677],
  ["tdoton","冥土","Terra das trevas","","#50413c","#1e1512","doton treva","s","O chão que engole.",456,986],
  ["thyoton","冥氷","Gelo das trevas","","#6aa3a6","#356468","hyoton treva","s","Congela por dentro primeiro.",51,552],
  ["tyoton","冥熔","Lava das trevas","","#a07048","#5c3a1c","yoton treva","s","Escorre preta e não esfria.",177,199],
  ["tluz","冥光","Luz das trevas","","#6c6c5a","#35352a","luz treva","s","Uma luz que escurece a sala.",980,424],
  ["tsombra","冥影","Sombra das trevas","","#3c3c42","#060608","sombra treva","s","A sombra da sombra.",103,304]].map(([id,kj,n,jp,c1,c2,de,g,t,x,y],i)=>({id,kj,n,jp,c1,c2,sp:i,de:de?de.split(' '):[],g,t,x,y}));
/* categorias de jutsu que não são elemento usam o mesmo selo */
const EL_CAT=[['neutro','忍','#f2ead6','#b9ae94'],['corpo','体','#ffb473','#d1712a'],['gen','幻','#cfa8ff','#8b55dc'],['med','医','#9cf0b4','#3da862'],['fuu','封','#f0d490','#b48c38'],['yy','陰陽','#f4f4f4','#8d8d96'],['cla','家','#ff9a5c','#cf4a14'],['kekkei','血','#ff8d7a','#b8281e']];
/* os ícones recortados das imagens dele ficam em assets/elementos.webp, na ordem da lista (ferramentas/elementos/recorta.py) */
const EL_MAPA=new Map([...EL_CAT.map(([id,kj,c1,c2])=>[id,{id,kj,c1,c2,g:'cat'}]),...ELEMENTOS.map(e=>[e.id,e])]);
/* acha pelo id, pelo nome ou pelo nome japonês, com ou sem acento */
const elChave=v=>{const k=String(v||'').normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();return k==='futon'?'fuuton':k};
const EL_NOME=new Map(ELEMENTOS.flatMap(e=>[[elChave(e.n),e],...(e.jp?[[elChave(e.jp),e]]:[])]));
const elAcha=v=>EL_MAPA.get(v)||EL_MAPA.get(elChave(v))||EL_NOME.get(elChave(v))||null;
/* o selo: octógono liso pros básicos, chanfrado pras fusões, borda de tinta */
const elSelo=(v,cls='')=>{const e=typeof v==='object'?v:elAcha(v);if(!e)return '';const sp=e.id==='yy'?EL_MAPA.get('yinyang').sp:e.sp;if(sp!=null)return `<i class="elB fig${cls?' '+cls:''}" style="--sx:${sp%8};--sy:${sp>>3}" aria-hidden="true"></i>`;return `<i class="elB g-${e.g}${e.kj.length>1?' dois':''}${cls?' '+cls:''}${EL_ESCURO(e)?' esc':''}" style="--c1:${e.c1};--c2:${e.c2}" aria-hidden="true"><span>${e.kj}</span></i>`};
function EL_ESCURO(e){const f=h=>{const n=parseInt(h.slice(1),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11};return (f(e.c1)+f(e.c2))/2<92}
