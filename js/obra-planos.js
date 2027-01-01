/* Plantas do Construtor: cada projeto é uma lista de etapas; cada etapa, uma lista de blocos-alvo.
   x,z = posição no terreno (0..N-1); y = 0 é o primeiro bloco acima do chão, y = -1 é o próprio chão. */
(()=>{
'use strict';
// identificadores usados nas plantas
const T={AREIA:1,AREIA_V:2,CAMINHO:11,GRAMA:6,AGUA:7,TRONCO:8,FOLHA:9,MADEIRA:10,TERRA:14,PEDRA:16,TIJOLO:17,TELHA:18,PAREDE:19,PALHA:20,
  LISA:36,TIJOLO_PEDRA:38,ESCURA:42,BRANCA:44,ADOBE:49,AMARELA:51,AZUL:52,ROSA:53,PEDREGULHO:31,VERMELHO:68,TECIDO_AZUL:69,TECIDO_BRANCO:67,VIDRO:103,ARADA:84,
  MEIO_MADEIRA:140,MEIO_PEDRA:141,ESC_MADEIRA:142,ESC_PEDRA:146,CERCA:150,PORTA:151,BAU:153,FORNO:154,
  MURO:160,PORTAO:161,LANTERNA:162,FOGUEIRA:163,COMPOSTEIRA:164,BANCADA:165,CALDEIRAO:166,VASO:167,BOLO:168,MILHO:169,FEIJAO:170,MANDIOCA:171,ALCAPAO:172,
  SUPORTE:183,ESC_ESCURA:173,ESC_TELHA:177,MEIO_ESCURO:181,MURO_PEDREGULHO:182};
// n = norte (-z), l = leste, s = sul, o = oeste: lado MAIS ALTO da escada
const DIR={n:0,o:1,s:2,l:3};

function fabrica(N){
  const etapas=[];let cel,chave;
  const marcos={bichos:[],gente:[]};
  const b={
    N,etapas,marcos,
    etapa(titulo,dica){cel=[];chave=new Map();etapas.push({titulo,dica,cel});return b;},
    p(x,y,z,id){
      if(x<0||z<0||x>=N||z>=N)return b;
      const k=x+','+y+','+z;
      if(chave.has(k))cel[chave.get(k)][3]=id;else{chave.set(k,cel.length);cel.push([x,y,z,id]);}
      return b;
    },
    caixa(x1,y1,z1,x2,y2,z2,id){for(let y=y1;y<=y2;y++)for(let z=z1;z<=z2;z++)for(let x=x1;x<=x2;x++)b.p(x,y,z,id);return b;},
    anel(x1,z1,x2,z2,y,id){for(let x=x1;x<=x2;x++){b.p(x,y,z1,id);b.p(x,y,z2,id);}for(let z=z1;z<=z2;z++){b.p(x1,y,z,id);b.p(x2,y,z,id);}return b;}
  };
  return b;
}
const limpar=(b,txt)=>b.etapa('Preparar o terreno',txt||`Esta é a sua área de ${b.N}×${b.N} blocos. Cave o que está VERMELHO (mato, tocos e morrinhos), tape os buracos e finque as estacas nos cantos.`);
function estacas(b){const n=b.N-1,m=n>>1;for(const [x,z] of [[0,0],[n,0],[0,n],[n,n],[m,0],[m,n],[0,m],[n,m]])b.p(x,0,z,T.CERCA);}

/* ---------- peças prontas ---------- */
// rua em cruz com bordas e praça redonda no meio
function ruas(b,larg,praca){
  const n=b.N,c=n>>1,h=larg>>1;
  b.etapa('Abrir o caminho','Troque a grama por areia amarela formando uma cruz. As ruas ligam os quatro portões.');
  for(let i=1;i<n-1;i++)for(let d=-h;d<=h;d++){b.p(c+d,-1,i,T.CAMINHO);b.p(i,-1,c+d,T.CAMINHO);}
  for(let x=-praca;x<=praca;x++)for(let z=-praca;z<=praca;z++)if(Math.hypot(x,z)<=praca+.3)b.p(c+x,-1,c+z,T.CAMINHO);
  b.etapa('Acabamento da rua','Faça a borda das ruas com tábua escura e calce o centro da praça com tijolo de pedra.');
  const rua=(x,z)=>x>0&&z>0&&x<n-1&&z<n-1&&(Math.abs(x-c)<=h||Math.abs(z-c)<=h||Math.hypot(x-c,z-c)<=praca+.3);
  for(let x=1;x<n-1;x++)for(let z=1;z<n-1;z++)if(!rua(x,z)&&(rua(x+1,z)||rua(x-1,z)||rua(x,z+1)||rua(x,z-1)))b.p(x,-1,z,T.ESCURA);
  for(let x=-praca+1;x<praca;x++)for(let z=-praca+1;z<praca;z++)if(Math.hypot(x,z)<=praca-.7)b.p(c+x,-1,c+z,T.TIJOLO_PEDRA);
}
// muralha: base, pilares com lanterna, paredes e portões
function muralha(b,passo,alt,mat){
  const n=b.N-1,c=b.N>>1;
  const lados=[i=>[i,0,0,-1],i=>[i,n,0,1],i=>[0,i,-1,0],i=>[n,i,1,0]];
  const vao=i=>Math.abs(i-c)<=2;
  const pilar=i=>i===0||i===n||Math.abs(i-c)===3||(!vao(i)&&(i-(c+3))%passo===0);
  b.etapa('Borda de pedra','Calce o contorno do terreno com tijolo de pedra. Deixe livre a passagem dos portões.');
  for(const f of lados)for(let i=0;i<=n;i++){const [x,z]=f(i);if(!vao(i))b.p(x,-1,z,T.TIJOLO_PEDRA);}
  b.etapa('Pilares e lanternas',`Levante os pilares de tronco, um a cada ${passo} blocos, e prenda uma lanterna do lado de fora.`);
  for(const f of lados)for(let i=0;i<=n;i++)if(pilar(i)){
    const [x,z]=f(i);for(let y=0;y<=alt;y++)b.p(x,y,z,T.TRONCO);b.p(x,alt+1,z,T.MEIO_ESCURO);
    b.p(x,alt+2,z,T.LANTERNA);
  }
  b.etapa(`Muros de ${alt} blocos`,`Complete os muros entre os pilares com ${alt} blocos de altura.`);
  for(const f of lados)for(let i=0;i<=n;i++)if(!pilar(i)&&!vao(i)){const [x,z]=f(i);for(let y=0;y<alt;y++)b.p(x,y,z,mat||T.TIJOLO_PEDRA);}
  b.etapa('Portões','Arme o arco de madeira em cada entrada e coloque os portões para ninguém sair sem querer.');
  for(const f of lados){
    for(let i=c-2;i<=c+2;i++){const [x,z]=f(i);b.p(x,alt,z,T.MADEIRA);if(Math.abs(i-c)===2)for(let y=0;y<alt;y++)b.p(x,y,z,T.MADEIRA);else b.p(x,0,z,T.PORTAO);}
    const [x,z]=f(c);b.p(x,alt+1,z,T.MEIO_ESCURO);
  }
}
// rio em diagonal: cava e enche de água
function riacho(b,pts,titulo){
  const cels=[];
  for(let i=1;i<pts.length;i++){
    const [ax,az]=pts[i-1],[bx,bz]=pts[i],k=Math.max(Math.abs(bx-ax),Math.abs(bz-az));
    for(let t=0;t<=k;t++){const x=Math.round(ax+(bx-ax)*t/k),z=Math.round(az+(bz-az)*t/k);cels.push([x,z],[x+1,z]);}
  }
  b.etapa(titulo||'Cavar o rio','Cave o leito do rio seguindo os blocos vermelhos.');
  for(const [x,z] of cels)b.p(x,-1,z,0);
  b.etapa('Soltar a água','Encha o leito com água. Ela deixa a terra boa para plantar.');
  for(const [x,z] of cels)b.p(x,-1,z,T.AGUA);
  return new Set(cels.map(([x,z])=>x+','+z));
}
// roça: ara em volta da água, planta três culturas e põe composteiras
function roca(b,x1,z1,x2,z2,agua){
  const solo=[];
  for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){
    if(agua.has(x+','+z))continue;
    let perto=!agua.size;for(let d=-3;d<=3&&!perto;d++)perto=agua.has((x+d)+','+z)||agua.has(x+','+(z+d));
    if(perto)solo.push([x,z]);
  }
  b.etapa('Arar a terra','Troque a grama por terra arada. Faça a roça do tamanho que a planta mostra.');
  for(const [x,z] of solo)b.p(x,-1,z,T.ARADA);
  b.etapa('Plantar','Plante milho, feijão e mandioca. Cada faixa tem a sua cultura.');
  for(const [x,z] of solo)b.p(x,0,z,[T.MILHO,T.FEIJAO,T.MANDIOCA][Math.floor((x+z)/5)%3]);
  b.etapa('Composteiras','Ponha composteiras ao lado da roça: sobras viram adubo.');
  for(const [x,z] of [[x1,z1],[x2,z2],[x1,z2]]){b.p(x,-1,z,T.MADEIRA);b.p(x,0,z,T.COMPOSTEIRA);}
}
/* casa igual à do vídeo: piso escuro, 4 troncos, paredes, porta, janelas, telhado em degraus, interior */
function casas(b,lista){
  const lado=(c,u,v)=>{ // gira a casa: u ao longo da fachada, v para o fundo
    const {x,z,f='s',w=5,d=5}=c;
    return f==='s'?[x+u,z+d-1-v]:f==='n'?[x+w-1-u,z+v]:f==='l'?[x+d-1-v,z+w-1-u]:[x+v,z+u];
  };
  const cada=fn=>lista.forEach((c,i)=>fn({w:5,d:5,f:'s',parede:T.MADEIRA,teto:T.ESC_PEDRA,cume:T.MEIO_PEDRA,oficio:[T.FORNO,T.CALDEIRAO,T.BANCADA][i%3],...c},i));
  const s=lista.length>1?'s':'';
  b.etapa('Piso e troncos',`Troque o chão por tábua escura e suba os troncos de 4 blocos nos cantos da${s} casa${s}.`);
  cada(c=>{for(let u=0;u<c.w;u++)for(let v=0;v<c.d;v++){const [x,z]=lado(c,u,v);b.p(x,-1,z,T.ESCURA);}
    for(const [u,v] of [[0,0],[c.w-1,0],[0,c.d-1],[c.w-1,c.d-1]]){const [x,z]=lado(c,u,v);b.caixa(x,0,z,x,3,z,T.TRONCO);}});
  b.etapa('Paredes, porta e janelas','Levante as paredes, deixe o vão das janelas com vidro e coloque a porta na frente.');
  cada(c=>{const m=c.w>>1;
    for(let u=0;u<c.w;u++)for(let v=0;v<c.d;v++){
      const borda=u===0||v===0||u===c.w-1||v===c.d-1,canto=(u===0||u===c.w-1)&&(v===0||v===c.d-1);
      if(!borda||canto)continue;
      const [x,z]=lado(c,u,v);
      for(let y=0;y<=3;y++){
        let id=y===3?T.TRONCO:c.parede;
        if(v===0&&u===m&&y<2){if(y===0)b.p(x,0,z,T.PORTA);if(y===1)b.p(x,1,z,T.PORTA);continue;}
        if(y===1&&((v===c.d-1&&u===m)||((u===0||u===c.w-1)&&v===c.d>>1)))id=T.VIDRO;
        b.p(x,y,z,id);
      }
    }});
  b.etapa('Telhado em degraus','Suba o telhado com escadas, um degrau para dentro a cada andar, e feche o topo.');
  cada(c=>{
    const dirBaixo={s:['o','l'],n:['l','o'],l:['s','n'],o:['n','s']}[c.f]; // [lado u=início, lado u=fim]
    const m=c.w>>1;
    for(let k=0;k<=m;k++)for(let v=-1;v<=c.d;v++){
      const y=4+k,[xa,za]=lado(c,k-1,v),[xb,zb]=lado(c,c.w-k,v);
      const sobe=d=>c.teto+DIR[{o:'l',l:'o',n:'s',s:'n'}[d]];
      b.p(xa,y-1,za,sobe(dirBaixo[0]));b.p(xb,y-1,zb,sobe(dirBaixo[1]));
      if(v>=0&&v<c.d&&(v===0||v===c.d-1))for(let u=k;u<c.w-k;u++){const [x,z]=lado(c,u,v);b.p(x,y,z,c.parede);}
    }
    for(let v=-1;v<=c.d;v++){const [x,z]=lado(c,m,v);b.p(x,4+m,z,c.cume);}
  });
  b.etapa('Por dentro e na entrada',`Cada casa tem um ofício. Ponha o baú, o móvel de trabalho, a luz e o jardim na frente.`);
  cada(c=>{
    const q=(u,v,y,id)=>{const [x,z]=lado(c,u,v);b.p(x,y,z,id);};
    q(1,c.d-2,0,T.BAU);q(c.w-2,c.d-2,0,c.oficio);q(1,c.d-2,1,T.LANTERNA);
    q(0,-1,0,T.FOLHA);q(c.w-1,-1,0,T.FOLHA);q(1,-1,0,T.VASO);q(c.w-2,-1,0,T.LANTERNA);
    const [gx,gz]=lado(c,c.w>>1,-2);b.marcos.gente.push([gx,gz]);
  });
}
// curral com divisória e abrigo coberto (sombra de palha e fogueira)
function curral(b,x,z,w,d){
  b.etapa('Curral dos animais','Cerque o curral, divida em dois e deixe um portão de cada lado.');
  b.anel(x,z,x+w-1,z+d-1,0,T.CERCA);
  for(let k=1;k<d-1;k++)b.p(x+(w>>1),0,z+k,T.CERCA);
  b.p(x+(w>>2),0,z+d-1,T.PORTAO);b.p(x+w-1-(w>>2),0,z+d-1,T.PORTAO);
  b.etapa('Sombra e fogueira','Faça a cobertura dos animais e acenda a fogueira do lado de fora.');
  for(const px of [x,x+3])for(const pz of [z,z+2])b.caixa(px,1,pz,px,2,pz,T.CERCA);
  b.caixa(x,3,z,x+3,3,z+2,T.MEIO_ESCURO);
  b.p(x+w,0,z+1,T.FOGUEIRA);
  b.marcos.bichos.push(['galinha',x+2,z+2,.7],['galinha',x+w-3,z+2,.7],['jumento',x+w-3,z+d-3,1.5]);
}
function postes(b,lugares){
  b.etapa('Postes de luz','Monte os postes: base de muro, dois blocos de cerca, o braço e a lanterna.');
  for(const [x,z] of lugares){b.p(x,0,z,T.MURO_PEDREGULHO);b.caixa(x,1,z,x,2,z,T.CERCA);b.caixa(x,3,z,x+1,3,z,T.MEIO_MADEIRA);b.p(x+1,2,z,T.LANTERNA);}
}
function feira(b,x,z){
  b.etapa('Banca da feira','Monte o balcão com os produtos, a cerca em volta e o portãozinho.');
  b.anel(x,z,x+4,z+3,0,T.CERCA);
  for(const [a,c] of [[0,0],[4,0],[0,3],[4,3]])b.p(x+a,0,z+c,T.MURO);
  b.caixa(x+1,0,z,x+3,0,z,T.MADEIRA);b.p(x+1,1,z,T.BOLO);b.p(x+2,0,z,T.CALDEIRAO);b.p(x+2,1,z,T.SUPORTE);b.p(x+3,1,z,T.VASO);b.p(x+2,0,z+3,T.PORTAO);
  b.etapa('Toldo listrado','Levante os esteios e cubra com tecido vermelho e branco alternado.');
  for(const [a,c] of [[0,0],[4,0],[0,3],[4,3]])b.caixa(x+a,1,z+c,x+a,2,z+c,T.CERCA);
  for(let a=-1;a<=5;a++)for(let c=-1;c<=4;c++)b.p(x+a,c===-1||c===4?2:3,z+c,(a+1)%2?T.TECIDO_BRANCO:T.VERMELHO);
  b.p(x+2,2,z+1,T.LANTERNA);
  b.marcos.gente.push([x+2,z+1]);
}
function fonte(b,cx,cz,r){
  b.etapa('Fonte da praça','Construa a bacia de meio bloco, encha de água e erga o pilar no meio.');
  for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
    const a=Math.max(Math.abs(x),Math.abs(z));
    if(a===r)b.p(cx+x,0,cz+z,Math.abs(x)===r&&Math.abs(z)===r?T.MURO:T.MEIO_PEDRA);
    else b.p(cx+x,0,cz+z,T.AGUA);
  }
  for(const [x,z] of [[-r,-r],[r,-r],[-r,r],[r,r]])b.p(cx+x,1,cz+z,T.LANTERNA);
  b.caixa(cx,0,cz,cx,2,cz,T.TIJOLO_PEDRA);b.p(cx,3,cz,T.AGUA);
}
function arvores(b,lugares,titulo){
  b.etapa(titulo||'Árvores e jardim','Plante árvores e moitas para dar sombra. Depois os moradores chegam.');
  for(const [x,z] of lugares){
    b.caixa(x,0,z,x,2,z,T.TRONCO);
    for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){if(a||c)b.p(x+a,2,z+c,T.FOLHA);b.p(x+a,3,z+c,T.FOLHA);}
    b.p(x,4,z,T.FOLHA);
  }
}
// torre quadrada com ameias e telhado
function torre(b,x,z,l,alt,teto){
  for(let y=0;y<alt;y++)b.anel(x,z,x+l-1,z+l-1,y,y===alt-1?T.PEDRA:T.TIJOLO_PEDRA);
  for(let y=2;y<alt-1;y+=3){b.p(x+(l>>1),y,z,T.VIDRO);b.p(x+(l>>1),y,z+l-1,T.VIDRO);b.p(x,y,z+(l>>1),T.VIDRO);b.p(x+l-1,y,z+(l>>1),T.VIDRO);}
  if(teto){for(let k=0;k*2<=l;k++){const a=x-1+k,c=x+l-k,d=z-1+k,e=z+l-k,y=alt+k;
      if(c-a<2){b.caixa(a,y,d,c,y,e,teto);break;}
      b.anel(a,d,c,e,y,teto);}
    b.p(x+(l>>1),alt+(l>>1)+1,z+(l>>1),T.CERCA);b.p(x+(l>>1),alt+(l>>1)+2,z+(l>>1),T.VERMELHO);
  }else{
    for(let i=0;i<l;i+=2){b.p(x+i,alt,z,T.TIJOLO_PEDRA);b.p(x+i,alt,z+l-1,T.TIJOLO_PEDRA);b.p(x,alt,z+i,T.TIJOLO_PEDRA);b.p(x+l-1,alt,z+i,T.TIJOLO_PEDRA);}
    for(const [a,c] of [[0,0],[l-1,0],[0,l-1],[l-1,l-1]])b.p(x+a,alt+1,z+c,T.LANTERNA);
  }
}

/* ---------- os projetos ---------- */
function cidade(nivel){
  if(nivel===0){
    const b=fabrica(23);limpar(b);estacas(b);
    ruas(b,3,3);muralha(b,4,2);
    casas(b,[{x:3,z:3},{x:15,z:3}]);
    const ag=riacho(b,[[13,20],[19,14]]);roca(b,13,14,20,20,ag);
    postes(b,[[8,8],[8,14]]);arvores(b,[[4,17],[6,19]]);
    return b;
  }
  if(nivel===1){
    const b=fabrica(37);limpar(b);estacas(b);
    ruas(b,3,4);muralha(b,5,3);
    const ag=riacho(b,[[22,33],[26,28],[29,27],[34,22]]);roca(b,21,21,34,34,ag);
    casas(b,[{x:3,z:5},{x:11,z:5},{x:23,z:5}]);
    feira(b,8,12);curral(b,4,24,9,8);
    postes(b,[[15,10],[21,10],[15,27],[21,27]]);fonte(b,18,18,2);
    arvores(b,[[31,11],[31,16],[6,19],[14,32]]);
    return b;
  }
  const b=fabrica(53);limpar(b);estacas(b);
  ruas(b,5,6);muralha(b,5,3);
  const ag=riacho(b,[[30,48],[35,42],[39,40],[44,34],[49,30]]);roca(b,30,30,49,49,ag);
  casas(b,[{x:4,z:6},{x:11,z:6},{x:18,z:6},{x:33,z:6,teto:T.ESC_ESCURA,cume:T.MEIO_ESCURO},{x:42,z:6,parede:T.AMARELA,teto:T.ESC_TELHA}]);
  feira(b,14,17);feira(b,33,17);curral(b,6,34,13,12);
  postes(b,[[21,14],[30,14],[21,40],[30,40],[12,21],[40,21]]);fonte(b,26,26,3);
  arvores(b,[[45,16],[45,21],[39,16],[6,17],[6,22],[10,48],[17,48],[22,33],[22,45]]);
  return b;
}
function fazenda(nivel){
  const N=[19,29,43][nivel],b=fabrica(N);limpar(b);estacas(b);
  b.etapa('Cerca da fazenda','Cerque todo o terreno e deixe o portão na frente.');
  b.anel(0,0,N-1,N-1,0,T.CERCA);b.p((N>>1),0,N-1,T.PORTAO);b.p((N>>1)-1,0,N-1,T.PORTAO);
  b.etapa('Estrada de terra','Abra a estrada do portão até o fundo.');
  for(let z=1;z<N;z++){b.p((N>>1),-1,z,T.CAMINHO);b.p((N>>1)-1,-1,z,T.CAMINHO);}
  const m=N>>1;
  const ag=riacho(b,[[m+4,2],[m+4,N-4]],'Cavar o canal');roca(b,m+2,2,N-3,N-4,ag);
  casas(b,[{x:2,z:3,w:5,d:5}]);
  if(nivel){casas(b,[{x:2,z:12,w:7,d:7,parede:T.VERMELHO,teto:T.ESC_ESCURA,cume:T.MEIO_ESCURO,oficio:T.COMPOSTEIRA}]);
    b.etapas.slice(-4).forEach(e=>e.titulo='Celeiro: '+e.titulo.toLowerCase());}
  curral(b,2,N-(nivel?9:7),nivel?9:6,nivel?7:5);
  b.etapa('Cisterna','Guarde a água da chuva: parede redonda e água dentro.');
  const cx=m-4,cz=3;b.anel(cx,cz,cx+2,cz+2,0,T.PAREDE);b.anel(cx,cz,cx+2,cz+2,1,T.PAREDE);b.p(cx+1,0,cz+1,T.AGUA);b.p(cx+1,1,cz+1,T.AGUA);
  if(nivel===2){
    b.etapa('Cata-vento','Erga a torre de cerca e monte as quatro pás.');
    const tx=11,tz=10;b.caixa(tx,0,tz,tx,8,tz,T.TRONCO);for(let k=1;k<=3;k++){b.p(tx+k,8,tz,T.BRANCA);b.p(tx-k,8,tz,T.BRANCA);b.p(tx,8+k,tz,T.BRANCA);b.p(tx,8-k,tz,T.BRANCA);}
    feira(b,11,26);
  }
  postes(b,nivel?[[m+1,8],[m+1,N-8],[m-3,14]]:[[m+1,N-5]]);
  arvores(b,nivel===2?[[12,3],[14,17],[14,23],[14,38],[6,24],[3,24]]:[[m-3,N-4]],'Pomar');
  b.marcos.gente.push([m,m]);
  return b;
}
function vila(nivel){
  const N=[23,33,45][nivel],b=fabrica(N),c=N>>1;limpar(b);estacas(b);
  ruas(b,3,[3,5,7][nivel]);
  const pint=[T.AMARELA,T.AZUL,T.ROSA,T.PAREDE];
  const L=N-8,lista=[{x:3,z:3},{x:L,z:3},{x:3,z:L-1},{x:L,z:L-1}].slice(0,[2,4,4][nivel]);
  if(nivel===2)lista.push({x:11,z:3},{x:29,z:3});
  casas(b,lista.map((o,i)=>({...o,parede:pint[i%4],teto:T.ESC_TELHA,cume:T.MEIO_ESCURO})));
  fonte(b,c,c,[1,2,3][nivel]);
  if(nivel)feira(b,nivel===2?9:7,nivel===2?32:21);
  if(nivel===2){
    b.etapa('Igreja: paredes e portas','Levante a igrejinha branca da vila.');
    const x=28,z=29;b.caixa(x,-1,z,x+6,-1,z+9,T.LISA);
    for(let y=0;y<=4;y++)b.anel(x,z,x+6,z+9,y,T.PAREDE);
    b.p(x+3,0,z,T.PORTA);b.p(x+3,1,z,T.PORTA);
    for(const dz of [2,5,7]){b.caixa(x,1,z+dz,x,2,z+dz,T.VIDRO);b.caixa(x+6,1,z+dz,x+6,2,z+dz,T.VIDRO);}
    b.etapa('Igreja: torre e telhado','Suba o telhado vermelho e a torre com a cruz.');
    for(let k=0;k<=3;k++)for(let dz=0;dz<=9;dz++){b.p(x+k,5+k,z+dz,T.TELHA);b.p(x+6-k,5+k,z+dz,T.TELHA);}
    for(let y=5;y<=10;y++)b.anel(x+2,z,x+4,z+2,y,T.PAREDE);
    b.caixa(x+2,11,z,x+4,11,z+2,T.TELHA);b.caixa(x+3,12,z+1,x+3,14,z+1,T.CERCA);b.p(x+2,13,z+1,T.CERCA);b.p(x+4,13,z+1,T.CERCA);
  }
  postes(b,[[c-3,c-[5,8,10][nivel]],[c+2,c+[5,8,10][nivel]]]);
  arvores(b,nivel?[[c-6,2],[c+6,N-3],[2,c-4],[N-3,c+4]]:[[3,18],[18,18]]);
  return b;
}
function castelo(nivel){
  const N=[23,33,45][nivel],b=fabrica(N),c=N>>1,i=4,f=N-5;limpar(b);estacas(b);
  b.etapa('Cavar o fosso','Cave a vala em volta de onde o castelo vai ficar.');
  b.anel(1,1,N-2,N-2,-1,0);b.anel(2,2,N-3,N-3,-1,0);
  b.etapa('Encher o fosso','Solte a água no fosso para proteger o castelo.');
  b.anel(1,1,N-2,N-2,-1,T.AGUA);b.anel(2,2,N-3,N-3,-1,T.AGUA);
  b.etapa('Ponte e alicerce','Faça a ponte de madeira e marque o alicerce da muralha.');
  b.caixa(c-1,-1,N-3,c+1,-1,N-2,T.MADEIRA);b.anel(i,i,f,f,-1,T.PEDRA);
  const alt=[3,5,6][nivel];
  b.etapa('Muralhas','Levante as muralhas e deixe o vão da entrada na frente.');
  for(let y=0;y<alt;y++)b.anel(i,i,f,f,y,y===0?T.PEDREGULHO:T.TIJOLO_PEDRA);
  for(let y=0;y<3;y++)b.caixa(c-1,y,f,c+1,y,f,0);
  b.etapa('Ameias e lanternas','Coroe a muralha com os dentes de pedra e as luzes.');
  for(let k=i;k<=f;k+=2){b.p(k,alt,i,T.TIJOLO_PEDRA);b.p(k,alt,f,T.TIJOLO_PEDRA);b.p(i,alt,k,T.TIJOLO_PEDRA);b.p(f,alt,k,T.TIJOLO_PEDRA);}
  b.p(c-2,2,f+1,T.LANTERNA);b.p(c+2,2,f+1,T.LANTERNA);b.p(c-1,0,f,T.PORTAO);b.p(c,0,f,T.PORTAO);b.p(c+1,0,f,T.PORTAO);
  const l=[3,5,7][nivel],meio=l>>1;
  for(const [k,[x,z]] of [[i,i],[f,i],[i,f],[f,f]].entries()){
    b.etapa(`Torre ${k+1} de 4`,'Suba a torre com janelas e feche o telhado com a bandeira.');
    torre(b,x-meio,z-meio,l,alt+[3,4,5][nivel],T.TELHA);
  }
  const w=[7,11,15][nivel],kx=c-(w>>1),kz=i+[4,5,6][nivel];
  b.etapa('Torre principal','O coração do castelo: paredes altas, porta e janelas.');
  torre(b,kx,kz,w,alt+[3,5,7][nivel]);
  b.p(c,0,kz+w-1,T.PORTA);b.p(c,1,kz+w-1,T.PORTA);
  b.etapa('Salão do castelo','Arrume o salão: baús, bancada, tapete e luz.');
  b.caixa(c,-1,kz+1,c,-1,kz+w-2,T.VERMELHO);b.p(kx+1,0,kz+1,T.BAU);b.p(kx+w-2,0,kz+1,T.BAU);b.p(kx+1,0,kz+w-2,T.BANCADA);b.p(kx+w-2,0,kz+w-2,T.FORNO);
  b.p(kx+1,1,kz+1,T.LANTERNA);b.p(kx+w-2,1,kz+1,T.LANTERNA);b.p(c,0,kz+1,T.TECIDO_AZUL);b.p(c,1,kz+1,T.TECIDO_AZUL);
  b.etapa('Estrada do castelo','Ligue a ponte à porta da torre principal.');
  for(let z=kz+w;z<N-3;z++)if(z!==f){b.p(c,-1,z,T.CAMINHO);b.p(c-1,-1,z,T.CAMINHO);b.p(c+1,-1,z,T.CAMINHO);}
  b.marcos.gente.push([c,f-2],[c-3,f-2]);
  return b;
}
window.PLANOS={T,
  PROJETOS:{
    cidade:{nome:'Cidade de sobrevivência',texto:'Ruas em cruz, muralha, rio, roça, casas, feira, curral e fonte.',fn:cidade},
    fazenda:{nome:'Fazenda',texto:'Cerca, canal, roça, casa, celeiro, curral, cisterna e cata-vento.',fn:fazenda},
    vila:{nome:'Vila',texto:'Casas coloridas, praça com fonte, feira, postes e igreja.',fn:vila},
    castelo:{nome:'Castelo',texto:'Fosso, ponte, muralhas, quatro torres e a torre principal.',fn:castelo}}};
})();
