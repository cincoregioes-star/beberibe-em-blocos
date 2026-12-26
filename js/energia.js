(async()=>{
'use strict';
const THREE=window.THREE,ARTE=window.ARTE,QUIZ=window.QUIZ,$=id=>document.getElementById(id);

/* ---------- blocos ---------- */
const NOME={6:'Grama',14:'Terra',16:'Pedra',7:'Água',10:'Estaca de madeira',65:'Brita',97:'Vergalhão de aço',56:'Concreto',59:'Suporte de ferro',87:'Placa solar',17:'Tijolo',76:'Matéria orgânica',89:'Cúpula do biodigestor',19:'Torre branca',26:'Gerador eólico',92:'Turbina de maré',88:'Turbina hidrelétrica',90:'Caldeira',91:'Trocador geotérmico',93:'Reator',94:'Barras de controle',60:'Fio de cobre',96:'Transformador'};
const FALTA={97:59};                                   // enquanto não houver arte própria

/* ---------- níveis: cada caixa é [u, v, altura, largura, comprimento, altura, bloco] ---------- */
const U0=2,V0=2;                                       // canto da obra (coluna 3, linha 3)
const anel=(u,v,y,w,c,h,id)=>[[u,v,y,w,1,h,id],[u,v+c-1,y,w,1,h,id],[u,v+1,y,1,c-2,h,id],[u+w-1,v+1,y,1,c-2,h,id]];
const faixa=(a,b)=>a===b?`${a}`:`${a} a ${b}`;
const onde=([u,v,y,du,dv,dy])=>`colunas <b>${faixa(u+1,u+du)}</b> (direita), linhas <b>${faixa(v+1,v+dv)}</b> (frente), ${y<0?`profundidade <b>${faixa(-(y+dy-1),-y)}</b>`:`altura <b>${faixa(y+1,y+dy)}</b>`}`;
function nivel(o){
  const {w,c,prof}=o,u=U0,v=V0,P=[];
  const est=[[u-1,v-1],[u+w,v-1],[u-1,v+c],[u+w,v+c]].map(([a,b])=>[a,b,0,1,1,1,10]);
  P.push({t:'Marcação da obra',d:`Finque 4 estacas, uma em cada canto, <b>1 m para fora</b> da área de ${w} m de largura por ${c} m de comprimento. Posições (coluna, linha): ${est.map(e=>`(${e[0]+1}, ${e[1]+1})`).join(', ')}.`,b:est});
  P.push({t:'Escavação',d:`Cave um buraco de <b>${w} m de largura × ${c} m de comprimento × ${prof} m de profundidade</b>: ${onde([u,v,-prof,w,c,prof])}.`,b:[[u,v,-prof,w,c,prof,0]]});
  P.push({t:'Volume escavado',conta:[`Quantos m³ de terra saíram? (largura × comprimento × profundidade)`,w*c*prof,`${w} × ${c} × ${prof}`]});
  P.push({t:'Lastro de brita',d:`Espalhe <b>1 m de brita</b> no fundo do buraco: ${onde([u,v,-prof,w,c,1])}. Ela regulariza o solo e separa a base da terra.`,b:[[u,v,-prof,w,c,1,65]]});
  if(prof>2)P.push({t:'Armação de aço',d:`Monte o vergalhão sobre a brita: ${onde([u,v,-prof+1,w,c,1])}. O aço segura os puxões que o concreto sozinho não aguenta.`,b:[[u,v,-prof+1,w,c,1,97]]});
  const yc=prof>2?-prof+2:-prof+1;
  P.push({t:'Usinar o concreto',conta:[`A concretagem terá ${w*c} m³. Nesta obra, cada m³ leva 7 sacos de cimento (com areia e brita no traço 1 : 2 : 3). Quantos sacos pedir?`,w*c*7,`${w*c} m³ × 7 sacos`]});
  P.push({t:'Concretagem do alicerce',d:`Lance o concreto até o nível do chão: ${onde([u,v,yc,w,c,-yc])}. Depois a laje passa pela cura (fica úmida enquanto endurece).`,b:[[u,v,yc,w,c,-yc,56]]});
  P.push(...o.obra);
  const [a,z,lin,alt=0]=o.fio,fios=[[a,lin,alt,z-a,1,1,60]];
  P.push({t:'Fiação elétrica',d:`Passe o fio de cobre da usina para fora: ${onde(fios[0])}.`,b:fios});
  P.push({t:'Transformador',d:`Instale o transformador na ponta do fio: ${onde([z,lin,alt,1,1,1])}. Ele eleva a tensão para a energia viajar com menos perda.`,b:[[z,lin,alt,1,1,1,96]]});
  P.push({t:'Teste de operação',operar:true});
  return {...o,passos:P};
}
const passo=(t,d,b,medidas=true)=>({t,d:medidas?`${d} Posição: ${b.length>3?'veja o gabarito':b.map(onde).join('; e ')}.`:d,b});
const u=U0,v=V0;
const NIVEIS=[
 nivel({k:'solar',nome:'Usina solar',w:6,c:4,prof:2,fio:[8,11,2],
  bem:'As placas vão acender as lâmpadas das casas e da escola do bairro e reduzir a conta de luz dos moradores.',
  obra:[passo('Suportes inclinados','Erga uma fileira de suportes de ferro de <b>6 m de comprimento e 1 m de altura</b>.',[[u,v+2,0,6,1,1,59]]),
   passo('Placas da frente','Assente <b>12 placas</b> (6 m × 2 m) na frente, no chão.',[[u,v,0,6,2,1,87]]),
   passo('Placas de cima','Coloque <b>6 placas</b> sobre os suportes, formando a inclinação em degrau.',[[u,v+2,1,6,1,1,87]])]}),
 nivel({k:'bio',nome:'Biodigestor',w:5,c:5,prof:3,fio:[7,10,4],
  bem:'O lixo orgânico vira gás de cozinha, energia e adubo: menos mau cheiro e mais saúde para as famílias.',
  obra:[passo('Paredes do tanque','Levante paredes de tijolo de <b>5 m × 5 m e 2 m de altura</b>, só no contorno.',anel(u,v,0,5,5,2,17),false),
   passo('Carregar o tanque','Encha o miolo de <b>3 m × 3 m × 2 m</b> com restos orgânicos.',[[u+1,v+1,0,3,3,2,76]]),
   passo('Fechar a cúpula','Tampe o miolo com a cúpula de <b>3 m × 3 m</b> na altura 3.',[[u+1,v+1,2,3,3,1,89]])]}),
 nivel({k:'eolica',nome:'Torre eólica',w:5,c:5,prof:3,fio:[6,10,4],
  bem:'O vento de Beberibe vai gerar energia limpa para centenas de casas, criar empregos e não soltar fumaça.',
  obra:[passo('Pedestal','Concrete um pedestal de <b>3 m × 3 m × 1 m</b> no centro do alicerce.',[[u+1,v+1,0,3,3,1,56]]),
   passo('Torre','Monte a torre de <b>1 m × 1 m e 8 m de altura</b> no meio do pedestal. Dica: ligue o Voar.',[[u+2,v+2,1,1,1,8,19]]),
   passo('Gerador','Instale o gerador no topo da torre.',[[u+2,v+2,9,1,1,1,26]])]}),
 nivel({k:'mare',nome:'Usina de marés',w:7,c:4,prof:3,fio:[9,12,2],
  bem:'O sobe e desce do mar vai dar energia em horários conhecidos, ajudando as comunidades do litoral.',
  obra:[passo('Muros do canal','Construa dois muros de concreto de <b>7 m de comprimento e 2 m de altura</b>.',[[u,v,0,7,1,2,56],[u,v+3,0,7,1,2,56]]),
   passo('Turbinas','Instale <b>3 pares de turbinas</b> dentro do canal, nas colunas 4, 6 e 8.',[1,3,5].map(i=>[u+i,v+1,0,1,2,1,92])),
   passo('Abrir a comporta','Encha de água os vãos do canal entre as turbinas (altura 1).',[0,2,4,6].map(i=>[u+i,v+1,0,1,2,1,7]),false)]}),
 nivel({k:'hidro',nome:'Hidrelétrica',w:10,c:5,prof:3,fio:[12,15,2],
  bem:'A represa vai gerar energia dia e noite e ainda ajudar no abastecimento de água da população.',
  obra:[passo('Base da barragem','Concrete a base: <b>10 m de largura × 3 m de espessura × 2 m de altura</b>.',[[u,v+1,0,10,3,2,56]]),
   passo('Meio da barragem','Afine o muro: <b>10 m × 2 m × 2 m</b>.',[[u,v+2,2,10,2,2,56]]),
   passo('Crista','Feche o topo: <b>10 m × 1 m × 1 m</b>.',[[u,v+3,4,10,1,1,56]]),
   passo('Turbinas','Instale <b>3 turbinas</b> na frente da barragem.',[2,5,7].map(i=>[u+i,v,0,1,1,1,88])),
   passo('Encher o reservatório','Feche a comporta e encha atrás do muro: <b>10 m × 1 m × 4 m</b> de água.',[[u,v+4,0,10,1,4,7]])]}),
 nivel({k:'termica',nome:'Termelétrica',w:8,c:6,prof:3,fio:[10,13,2],
  bem:'Quando faltar chuva ou vento, esta usina evita apagões no hospital, nas escolas e nas casas. Com filtros, para poluir menos.',
  obra:[passo('Galpão','Levante as paredes de tijolo de <b>8 m × 6 m e 3 m de altura</b>, deixando na frente uma porta de 2 m de largura por 2 m de altura (colunas 6 e 7).',[...anel(u,v,0,8,6,3,17).slice(1),[u,v,0,3,1,3,17],[u+5,v,0,3,1,3,17],[u+3,v,2,2,1,1,17]],false),
   passo('Caldeiras','Instale duas caldeiras de <b>2 m × 2 m</b>.',[[u+1,v+2,0,2,2,1,90],[u+5,v+2,0,2,2,1,90]]),
   passo('Chaminé','Erga a chaminé de tijolo de <b>8 m de altura</b>. Dica: ligue o Voar.',[[u+6,v+4,0,1,1,8,17]])]}),
 nivel({k:'geo',nome:'Usina geotérmica',w:6,c:6,prof:3,fio:[5,11,4],
  bem:'O calor do fundo da Terra vai gerar energia o tempo todo, ocupando pouco espaço e deixando a área livre para os moradores.',
  obra:[passo('Perfurar o poço','Fure um poço de <b>1 m × 1 m</b> através do alicerce, <b>até 5 m de profundidade</b>.',[[u+2,v+2,-5,1,1,5,0]]),
   passo('Revestir o poço','Desça o tubo de ferro do fundo até <b>2 m acima do chão</b> (7 peças).',[[u+2,v+2,-5,1,1,7,59]]),
   passo('Trocador de calor','Instale o trocador no topo do tubo.',[[u+2,v+2,2,1,1,1,91]])]}),
 nivel({k:'nuclear',nome:'Usina nuclear',w:9,c:9,prof:3,fio:[11,13,6],
  bem:'Muita energia em pouco espaço e sem fumaça de carbono para hospitais, indústrias e milhares de casas, com segurança e controle dos rejeitos.',
  obra:[passo('Prédio de contenção','Erga o contorno de concreto de <b>5 m × 5 m e 4 m de altura</b>, começando na linha 5.',anel(u,v+2,0,5,5,4,56),false),
   passo('Reator e controle','No centro, coloque o reator (altura 1) e as barras de controle em cima (altura 2).',[[u+2,v+4,0,1,1,1,93],[u+2,v+4,1,1,1,1,94]]),
   passo('Cúpula','Cubra com uma laje de <b>5 × 5</b> (altura 5) e outra de <b>3 × 3</b> (altura 6).',[[u,v+2,4,5,5,1,19],[u+1,v+3,5,3,3,1,19]]),
   passo('Torre de resfriamento','Construa ao lado um anel de <b>3 m × 3 m e 6 m de altura</b>, a partir da coluna 9 e da linha 6.',anel(u+6,v+3,0,3,3,6,19),false)]})
];

/* ---------- alunos e progresso ---------- */
const PERFIS='beberibeEmBlocos3perfis';
let perfis=[];try{perfis=JSON.parse(localStorage.getItem(PERFIS))||[];}catch{}
let quemSou=null,S;
const chave=()=>'beberibeEnergia:'+(quemSou?quemSou.id:'');
const novoS=()=>({n:0,niveis:{}});
const dados=(n=S.n)=>S.niveis[NIVEIS[n].k]??={passo:0,edit:{},prova:-1,sim:[-1,-1,-1],operou:false};
const salvar=()=>{if(quemSou)try{localStorage.setItem(chave(),JSON.stringify(S));}catch{}};
const liberado=n=>n===0||dados(n-1).prova>=7;
const obraFeita=n=>dados(n).passo>=NIVEIS[n].passos.length;

/* ---------- mundo ---------- */
const W=18,D=18,H=20,G=6;                              // G = primeira camada acima do chão
const mundo=new Uint8Array(W*H*D);
const idx=(x,y,z)=>x+W*(z+D*y),dentro=(x,y,z)=>x>=0&&x<W&&y>=0&&y<H&&z>=0&&z<D;
const ler=(x,y,z)=>dentro(x,y,z)?mundo[idx(x,y,z)]:0;
// z do mundo cresce para trás: linha v da obra fica em z = D-1-v
const cel=(uu,vv,yy)=>[uu,G+yy,D-1-vv];
function celulas(b){const [a,c,y,du,dv,dy,id]=b,r=[];for(let i=0;i<du;i++)for(let j=0;j<dv;j++)for(let k=0;k<dy;k++){const [x,yy,z]=cel(a+i,c+j,y+k);r.push([x,yy,z,id]);}return r;}
const passoAtual=()=>NIVEIS[S.n].passos[dados().passo];
function gerar(){
  mundo.fill(0);
  for(let x=0;x<W;x++)for(let z=0;z<D;z++)for(let y=0;y<G;y++) mundo[idx(x,y,z)]=y===G-1?6:y===0?16:14;
  for(const [i,val] of Object.entries(dados().edit)) mundo[i]=val;
}

/* ---------- desenho ---------- */
const cena=new THREE.Scene();cena.background=new THREE.Color('#8fd0f5');cena.fog=new THREE.Fog('#bfe4f7',45,110);
const cam=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,300);
const render=new THREE.WebGLRenderer({antialias:false});render.setPixelRatio(Math.min(devicePixelRatio,1.5));render.setSize(innerWidth,innerHeight);
document.body.prepend(render.domElement);
cena.add(new THREE.HemisphereLight('#ffffff','#8a7a5a',2.2));
const luz=new THREE.DirectionalLight('#fff2d0',1.1);luz.position.set(20,40,25);cena.add(luz);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();render.setSize(innerWidth,innerHeight);});
const imagem=k=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=ARTE[k];});
const textura=async k=>{const t=new THREE.Texture(await imagem(k));t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t;};
const material={},cubo=new THREE.BoxGeometry(1,1,1);
for(const id of Object.keys(NOME).map(Number)){
  const k=[ 'c'+id, id, 'c'+FALTA[id] ].find(x=>ARTE[x])??16;
  const m=new THREE.MeshLambertMaterial({map:await textura(k),...(id===7?{transparent:true,opacity:.7,depthWrite:false}:{})});
  if(id===60)m.color.set('#ffb36b');
  material[id]=m;
}
{ // terreno em volta do lote
  const t=material[6].map.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;
  for(const [x0,z0,w,d] of [[-60,-60,60,138],[W,-60,60,138],[0,-60,W,60],[0,D,W,60]]){
    const m=t.clone();m.repeat.set(w,d);m.needsUpdate=true;
    const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:m}));q.position.set(x0+w/2,G,z0+d/2);cena.add(q);}
}
const grupo=new THREE.Group(),guia=new THREE.Group();cena.add(grupo,guia);
function redesenhar(){
  for(const m of grupo.children)m.dispose();grupo.clear();
  const L={};
  for(let y=0;y<H;y++)for(let z=0;z<D;z++)for(let x=0;x<W;x++){
    const b=mundo[idx(x,y,z)];if(!b)continue;
    if([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].some(([a,c,d])=>{const n=ler(x+a,y+c,z+d);return !dentro(x+a,y+c,z+d)||!n||(n===7&&b!==7);}))(L[b]??=[]).push([x,y,z]);
  }
  const M=new THREE.Matrix4();
  for(const [b,ps] of Object.entries(L)){const m=new THREE.InstancedMesh(cubo,material[b]||material[16],ps.length);ps.forEach(([x,y,z],i)=>m.setMatrixAt(i,M.makeTranslation(x+.5,y+.5,z+.5)));m.computeBoundingSphere();grupo.add(m);}
}
// gabarito: verde = falta fazer, vermelho = sobrou
let comGabarito=true;
const aresta=new THREE.EdgesGeometry(new THREE.BoxGeometry(.96,.96,.96));
const verde=new THREE.LineBasicMaterial({color:'#39ff6a',depthTest:false}),verm=new THREE.LineBasicMaterial({color:'#ff3b30',depthTest:false});
function conferirPasso(){
  const P=passoAtual(),falta=[],sobra=[];if(!P?.b)return {falta,sobra,total:0};
  const alvo=new Map();for(const b of P.b)for(const [x,y,z,id] of celulas(b))alvo.set(idx(x,y,z),[x,y,z,id]);
  for(const [i,c] of alvo)if(mundo[i]!==c[3])falta.push(c);
  const id=P.b[0][6],ok=new Set(alvo.keys());
  NIVEIS[S.n].passos.slice(0,dados().passo).forEach(q=>q.b?.forEach(b=>{if(b[6]===id)celulas(b).forEach(([x,y,z])=>ok.add(idx(x,y,z)));}));
  for(let y=0;y<H;y++)for(let z=0;z<D;z++)for(let x=0;x<W;x++){
    const k=idx(x,y,z);if(ok.has(k))continue;
    if(id===0?(y<G&&!mundo[k]):mundo[k]===id)sobra.push([x,y,z]);
  }
  return {falta,sobra,total:alvo.size};
}
const fantasma=new THREE.MeshBasicMaterial({color:'#39ff6a',transparent:true,opacity:.38,depthWrite:false});
const alvosVerdes=new Set();
function mostrarGuia({falta,sobra}){
  alvosVerdes.clear();falta.forEach(c=>{if(c[3])alvosVerdes.add(idx(c[0],c[1],c[2]));});
  guia.clear();
  const por=(c,m)=>{const l=new THREE.LineSegments(aresta,m);l.position.set(c[0]+.5,c[1]+.5,c[2]+.5);l.renderOrder=5;guia.add(l);};
  if(comGabarito)falta.forEach(c=>{por(c,verde);if(c[3]){const f=new THREE.Mesh(cubo,fantasma);f.position.set(c[0]+.5,c[1]+.5,c[2]+.5);f.scale.setScalar(.94);guia.add(f);}});
  sobra.forEach(c=>por(c,verm));
}
{const q=[];for(let i=0;i<=W;i++)q.push(i,G+.02,0,i,G+.02,D);for(let j=0;j<=D;j++)q.push(0,G+.02,j,W,G+.02,j);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));
 cena.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.35})));}
const mira=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02,1.02,1.02)),new THREE.LineBasicMaterial({color:'#111'}));cena.add(mira);
// marcos das medidas: números de coluna e linha no chão (texto da própria tela)
const rotulos=[];
for(let i=0;i<18;i++)for(const [x,z,n] of [[i+.5,D-.02,i+1],[-.02,D-1-i+.5,i+1]]){const e=document.createElement('div');e.className='ui';e.textContent=n;e.style.cssText='z-index:1;color:#fff;font:700 12px system-ui;text-shadow:0 0 3px #000,0 0 3px #000;pointer-events:none;transform:translate(-50%,-50%)';document.body.appendChild(e);rotulos.push([e,new THREE.Vector3(x,G+.15,z)]);}

/* ---------- sons e avisos ---------- */
let audio;const sons={};
async function ligarSom(){if(audio)return;audio=new (window.AudioContext||window.webkitAudioContext)();
  for(const k of ['quebrar','colocar','acerto','erro','medalha','clique']){try{const b=atob(window.SONS[k].split(',')[1]),a=Uint8Array.from(b,c=>c.charCodeAt(0));sons[k]=await audio.decodeAudioData(a.buffer);}catch{}}}
function tocar(k){if(!sons[k])return;const s=audio.createBufferSource(),g=audio.createGain();g.gain.value=.6;s.buffer=sons[k];s.connect(g).connect(audio.destination);s.start();}
addEventListener('pointerdown',ligarSom,{once:true});
let relogioAviso;
function aviso(t,ms=2600){const e=$('aviso');e.textContent=t;e.style.display='block';clearTimeout(relogioAviso);relogioAviso=setTimeout(()=>e.style.display='none',ms);}

/* ---------- jogador ---------- */
const p={x:8,y:G,z:D+4,vy:0,giro:0,incl:-.4,chao:false};
let voando=false,maquina=false,cantoA=null;
const solido=(x,y,z)=>{if(y<0)return true;const b=ler(x,y,z);return b!==0&&b!==7;};
const bate=(x,y,z)=>{for(let i=Math.floor(x-.28);i<=Math.floor(x+.28);i++)for(let j=Math.floor(y);j<=Math.floor(y+1.6);j++)for(let k=Math.floor(z-.28);k<=Math.floor(z+.28);k++)if(solido(i,j,k))return true;return false;};
const tecla={},eixo={x:0,y:0};
function mover(dt){
  const f=(tecla.KeyW||tecla.ArrowUp?1:0)-(tecla.KeyS||tecla.ArrowDown?1:0)-eixo.y,l=(tecla.KeyD?1:0)-(tecla.KeyA?1:0)+eixo.x;
  p.giro+=((tecla.ArrowLeft?1:0)-(tecla.ArrowRight?1:0))*dt*1.8;
  p.incl=Math.max(-1.55,Math.min(1.3,p.incl+((tecla.KeyR?1:0)-(tecla.KeyF?1:0))*dt*1.4));
  const vel=5*dt,dx=(-Math.sin(p.giro)*f+Math.cos(p.giro)*l)*vel,dz=(-Math.cos(p.giro)*f-Math.sin(p.giro)*l)*vel;
  const fora=(x,z)=>x<-6||x>W+6||z<-6||z>D+8;
  // fora do lote o chão continua plano
  const livre=(x,y,z)=>!fora(x,z)&&!bate(x,y,z)&&!((x<0||x>=W||z<0||z>=D)&&y<G);
  if(livre(p.x+dx,p.y,p.z))p.x+=dx;else if(p.chao&&livre(p.x+dx,p.y+1.05,p.z)){p.x+=dx;p.y+=1.05;}
  if(livre(p.x,p.y,p.z+dz))p.z+=dz;else if(p.chao&&livre(p.x,p.y+1.05,p.z+dz)){p.z+=dz;p.y+=1.05;}
  const sobe=tecla.Space||tecla.subir,desce=tecla.ShiftLeft||tecla.descer;
  if(voando){p.vy=((sobe?1:0)-(desce?1:0))*5;}
  else{if(sobe&&p.chao)p.vy=7;p.vy-=20*dt;}
  const ny=p.y+p.vy*dt;p.chao=false;
  if(livre(p.x,ny,p.z)&&ny<H+6)p.y=ny;else{if(p.vy<0){p.chao=true;p.y=Math.round(p.y*100)/100;const chao=Math.floor(ny)+1;if(chao<=p.y&&livre(p.x,chao,p.z))p.y=chao;}p.vy=0;}
}
function alvo(tela,agua,verde){
  const d=new THREE.Vector3();cam.getWorldDirection(d);
  if(tela)d.set(tela.x/innerWidth*2-1,1-tela.y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();
  let ant=null;
  for(let t=0;t<14;t+=.03){
    const c=[Math.floor(cam.position.x+d.x*t),Math.floor(cam.position.y+d.y*t),Math.floor(cam.position.z+d.z*t)];
    const b=ler(...c);if(b&&(agua||b!==7))return {c,ant};
    if(c[1]<G&&(c[0]<0||c[0]>=W||c[2]<0||c[2]>=D))return null;
    if(verde&&!b&&dentro(...c)&&alvosVerdes.has(idx(...c)))return {c,ant:c};
    ant=c;
  }
  return null;
}
const id7=P=>P.b[0][6]===7;
// o que já foi concluído em etapas anteriores não pode ser desmanchado sem querer
function pronto(x,y,z){const k=idx(x,y,z),feitos=NIVEIS[S.n].passos.slice(0,dados().passo),atual=passoAtual().b.some(b=>celulas(b).some(c=>idx(c[0],c[1],c[2])===k));
  return !atual&&!!mundo[k]&&feitos.some(q=>q.b?.some(b=>b[6]===mundo[k]&&celulas(b).some(c=>idx(c[0],c[1],c[2])===k)));}
const ehTerra=b=>b===6||b===14||b===16;
const terra=y=>y===G-1?6:14;
// tirar uma peça enterrada por engano devolve a terra ao lugar
const doProjeto=(x,y,z)=>NIVEIS[S.n].passos.slice(0,dados().passo+1).some(q=>q.b?.some(b=>celulas(b).some(c=>c[0]===x&&c[1]===y&&c[2]===z)));
function retirar(x,y,z,id){mudar(x,y,z,id&&y<G&&!doProjeto(x,y,z)?terra(y):0);}
function limparErros(){
  const P=passoAtual();if(!P?.b)return;
  const id=P.b[0][6];
  if(id)for(const [x,y,z] of conferirPasso().sobra)retirar(x,y,z,id);
  if(id)for(let x=0;x<W;x++)for(let z=0;z<D;z++)for(let y=1;y<G;y++)if(!ler(x,y,z)&&!doProjeto(x,y,z))mudar(x,y,z,terra(y));
  while(bate(p.x,p.y,p.z))p.y+=1;
  redesenhar();avaliar();salvar();aviso('Erros apagados e terreno tampado.');
}
// planta vista de cima: coluna para a direita, linha para a frente (de baixo para cima)
function planta(){
  const P=passoAtual();if(!P?.b)return abrirPasso();
  const {falta,sobra}=conferirPasso(),marca=new Map();
  for(const b of P.b)for(const [x,y,z] of celulas(b))marca.set(x+','+z,['#5a8f3c','feito']);
  for(const [x,y,z] of falta)marca.set(x+','+z,['#39d65a','falta']);
  for(const [x,y,z] of sobra)marca.set(x+','+z,['#e0392b','errado']);
  const xs=[...marca.keys()].map(k=>+k.split(',')[0]),vs=[...marca.keys()].map(k=>D-1-k.split(',')[1]);
  const x0=Math.max(0,Math.min(...xs)-1),x1=Math.min(W-1,Math.max(...xs)+1),v0=Math.max(0,Math.min(...vs)-1),v1=Math.min(D-1,Math.max(...vs)+1);
  const cx='width:22px;height:22px;border:1px solid #8a6a3a;font-size:11px;text-align:center;';
  let t='<table style="border-collapse:collapse;margin:0 auto">';
  for(let v=v1;v>=v0;v--){t+=`<tr><th style="${cx}">${v+1}</th>`;for(let x=x0;x<=x1;x++){const m=marca.get(x+','+(D-1-v));t+=`<td style="${cx}background:${m?m[0]:'#fff8'}">${m?.[1]==='errado'?'✕':''}</td>`;}t+='</tr>';}
  t+=`<tr><th></th>${Array.from({length:x1-x0+1},(_,i)=>`<th style="${cx}">${x0+i+1}</th>`).join('')}</tr></table>`;
  mostrar(`<h2>Planta: ${P.t}</h2><p><small>Vista de cima. Cada quadrado é 1 m. Embaixo: colunas. Na lateral: linhas.<br>Verde claro: falta. Verde escuro: feito. Vermelho: errado.</small></p>${t}`,
    [['Voltar à obra',fechar],...(P.b[0][6]?[['Apagar meus erros',()=>{fechar();limparErros();}]]:[])]);
}
function mudar(x,y,z,b){mundo[idx(x,y,z)]=b;dados().edit[idx(x,y,z)]=b;}
function agir(cavar,tela){
  if($('painel').style.display!=='none')return;
  const P=passoAtual();if(!P?.b)return abrirPasso();
  const id=P.b[0][6],a=alvo(tela,cavar&&id7(P),!cavar);
  if(!a)return aviso('Chegue mais perto ou mire em um bloco.');
  let c=cavar?a.c:a.ant;if(!c||!dentro(...c))return aviso('Fora do terreno da obra.');
  if(cavar&&c[1]===0)return;
  if(cavar&&id&&!maquina&&ler(...c)!==id&&ler(...c)!==7&&c[1]<G&&ehTerra(ler(...c)))return aviso('Nesta etapa não se cava. Use o botão direito (ou Colocar).');
  if(!cavar){
    // a peça assenta na posição mais baixa ainda vazia do projeto, naquela coluna
    if(id)for(const b of P.b)for(const [x,y,z] of celulas(b))if(x===c[0]&&z===c[2]&&y<c[1]&&!ler(x,y,z))c=[x,y,z];
  }
  if(maquina){
    if(!cantoA){cantoA=c;return aviso('Canto 1 marcado. Mire no canto oposto e toque no mesmo botão.',4000);}
    const [ax,ay,az]=cantoA;cantoA=null;
    const lim=(m,n)=>[Math.min(m,n),Math.max(m,n)],[x0,x1]=lim(ax,c[0]),[y0,y1]=lim(ay,c[1]),[z0,z1]=lim(az,c[2]);
    if((x1-x0+1)*(y1-y0+1)*(z1-z0+1)>300)return aviso('Área grande demais para a máquina (máximo 300 blocos).');
    for(let x=x0;x<=x1;x++)for(let y=Math.max(1,y0);y<=y1;y++)for(let z=z0;z<=z1;z++){
      if(cavar){if(!pronto(x,y,z)&&!(id&&y<G&&ehTerra(ler(x,y,z))))retirar(x,y,z,id);}else if(!ler(x,y,z))mudar(x,y,z,id||(y===G-1?6:14));
    }
  }else{
    if(!cavar&&ler(...c)&&ler(...c)!==7)return;
    if(cavar&&pronto(...c))return aviso('Essa parte já está pronta.');
    if(cavar)retirar(...c,id);else mudar(...c,id||(c[1]===G-1?6:14));
  }
  // não prende o aluno dentro do bloco
  while(bate(p.x,p.y,p.z))p.y+=1;
  tocar(cavar?'quebrar':'colocar');redesenhar();avaliar();salvar();
}
function avaliar(){
  const r=conferirPasso();mostrarGuia(r);faixaEtapa(r);
  if(r.total&&!r.falta.length&&!r.sobra.length)avancar();
}
function avancar(){
  const d=dados(),t=passoAtual().t;d.passo++;cantoA=null;salvar();tocar('acerto');
  if(obraFeita(S.n))return inaugurar();
  if(guiaAtivo){if(d.passo<2){faixaEtapa();mostrarGuia(conferirPasso());return aviso(`✅ ${t} concluída!`);}fimGuia();}
  abrirPasso(`✅ ${t} concluída!`);
}
function faixaEtapa(r=conferirPasso()){
  const N=NIVEIS[S.n],d=dados(),P=passoAtual();
  $('etapa').innerHTML=`<b>Nível ${S.n+1}: ${N.nome}</b><br>`+(P?`Etapa ${d.passo+1}/${N.passos.length}: <b>${P.t}</b>${P.b?`<br>${P.d}<br>Material: <b>${P.b[0][6]===0?'escavação':NOME[P.b[0][6]]}</b> · faltam <b>${r.falta.length}</b> de ${r.total}${r.sobra.length?` · <span style="color:#b00">${r.sobra.length} fora do lugar</span>`:''}`:''}<br><small>(toque aqui para abrir a etapa)</small>`:'Obra concluída! Abra <b>Níveis</b>.');
  $('colocar').textContent=P?.b&&P.b[0][6]===0?'Tampar':'Colocar';
}
function abrirPasso(titulo=''){
  const P=passoAtual();faixaEtapa();if(!P)return fichaNivel(S.n);
  if(P.conta){
    const [perg,certo,dica]=P.conta;
    mostrar(`${titulo?`<p>${titulo}</p>`:''}<h2>${P.t}</h2><p>${perg}</p><input id="resp" type="number" inputmode="numeric" placeholder="Sua resposta">`,[['Responder',()=>{
      if(+$('resp').value===certo){tocar('acerto');avancar();}else{tocar('erro');aviso(`Refaça a conta: ${dica}.`,4000);}
    }],['Voltar à obra',fechar]]);
    return;
  }
  if(P.operar)return operar();
  mostrar(`${titulo?`<p>${titulo}</p>`:''}<h2>${P.t}</h2><p>${P.d}</p><p>Material: <b>${P.b[0][6]===0?'pá e escavadeira':NOME[P.b[0][6]]}</b></p><p><small>A coluna 1 e a linha 1 são as marcadas no chão. Os blocos verdes mostram onde falta, o botão <b>Planta</b> mostra tudo visto de cima e <b>Máquina</b> para fazer de um canto ao outro.</small></p>`,[['Começar',fechar]]);
}

/* ---------- guia do começo de cada fase ---------- */
let guiaAtivo=null,aparelho='pc';
const materiais=N=>[...new Set(N.passos.flatMap(q=>q.b?q.b.map(b=>b[6]):[]))].filter(Boolean).map(i=>NOME[i]);
function perguntarAparelho(){
  fimGuia();
  mostrar(`<h2>Nível ${S.n+1}: ${NIVEIS[S.n].nome}</h2><p><b>Como você está jogando?</b></p>`,
    [['💻 Computador',()=>iniciarGuia('pc')],['📱 Celular ou tablet',()=>iniciarGuia('cel')]]);
}
function roteiro(){
  const N=NIVEIS[S.n],pc=aparelho==='pc',falta=()=>conferirPasso().falta.length,passo=dados().passo;
  const controles=pc
    ?'<b>Andar:</b> W A S D<br><b>Olhar:</b> arrastar com o botão esquerdo<br><b>Colocar:</b> botão direito (ou E)<br><b>Cavar:</b> botão esquerdo (ou Q)<br><b>Pular / subir:</b> espaço · <b>Descer:</b> Shift'
    :'<b>Andar:</b> círculo com setas<br><b>Olhar:</b> arrastar o dedo na tela<br><b>Colocar e cavar:</b> botões, sempre onde está a mira <b>+</b><br><b>Pular / subir</b> e <b>Descer:</b> botões';
  if(passo>1)return [{t:`<b>Controles</b><br>${controles}`,ok:'Entendi'}];
  const L=[{t:`<b>${N.nome}</b><br>Materiais da fase: ${materiais(N).join(', ')}.<br><small>Não precisa procurar material: o jogo entrega o certo em cada etapa.</small><br><br>${controles}`,ok:'Começar'}];
  if(passo===0){
    let olhar,andar,antes;
    L.push({t:pc?'👀 <b>Olhe em volta:</b> segure o botão <b>esquerdo</b> do mouse e arraste.':'👀 <b>Olhe em volta:</b> arraste o dedo na tela.',
      entra:()=>olhar=[p.giro,p.incl],feito:()=>Math.abs(p.giro-olhar[0])+Math.abs(p.incl-olhar[1])>.35});
    L.push({t:pc?'🚶 <b>Ande:</b> aperte <b>W</b> para frente e <b>S</b> para trás.':'🚶 <b>Ande:</b> empurre o círculo com setas.',botao:pc?null:'joy',
      entra:()=>andar=[p.x,p.z],feito:()=>Math.hypot(p.x-andar[0],p.z-andar[1])>1.2&&!eixo.x&&!eixo.y&&!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].some(k=>tecla[k])});
    L.push({t:pc?'📍 <b>Primeira estaca:</b> ponha o ponteiro do mouse em cima de um <b>bloco verde</b> e clique com o botão <b>direito</b>.':'📍 <b>Primeira estaca:</b> arraste a tela até a mira <b>+</b> ficar em um <b>bloco verde</b>. Depois toque em <b>Colocar</b>.',
      botao:pc?null:'colocar',entra:()=>{vistaInicial();antes=falta();},feito:()=>dados().passo>0||falta()<antes});
    L.push({t:()=>`👏 Isso! Faça o mesmo nos outros blocos verdes. <b>Faltam ${falta()}.</b><br><small>Não achou? Vire a visão ou abra a <b>Planta</b>.</small>`,botao:pc?null:'colocar',feito:()=>dados().passo>0});
  }
  let antes;
  L.push({t:pc?'⛏️ <b>Agora a escavação:</b> os contornos verdes mostram o buraco. Clique com o botão <b>esquerdo</b> no chão, dentro deles.':'⛏️ <b>Agora a escavação:</b> os contornos verdes mostram o buraco. Ponha a mira <b>+</b> no chão dentro deles e toque em <b>Cavar</b>.',
    botao:pc?null:'cavar',entra:()=>{vistaInicial();antes=falta();},feito:()=>dados().passo>1||falta()<antes});
  L.push({t:`🚜 <b>Para ir mais rápido:</b> ligue a <b>Máquina</b>, ${pc?'clique':'toque em <b>Cavar</b>'} num canto do buraco e depois no canto oposto. Ela tira uma camada; repita até ficar com <b>${N.prof} m</b>.<br><br>Agora é com você! O botão <b>Ajuda</b> repete este guia.`,botao:'maquina',ok:'Continuar sozinho'});
  return L;
}
function vistaInicial(){const N=NIVEIS[S.n];Object.assign(p,{x:U0+N.w/2,y:G,z:D+3.5,vy:0,giro:0,incl:-.45});voando=false;$('voar').textContent='Voar: não';$('subir').textContent='Pular';}
function iniciarGuia(ap){
  aparelho=ap;fechar();cantoA=null;maquina=false;$('maquina').textContent='Máquina: não';
  comGabarito=true;$('gabarito').className='sel';mostrarGuia(conferirPasso());vistaInicial();
  guiaAtivo={L:roteiro(),i:-1};$('etapa').style.display='none';$('tutor').style.display='block';proximoGuia();
}
function proximoGuia(){
  const g=guiaAtivo;g.i++;document.querySelectorAll('.pisca').forEach(e=>e.classList.remove('pisca'));
  const q=g.L[g.i];if(!q)return fimGuia();
  q.entra?.();if(q.botao)$(q.botao).classList.add('pisca');
  $('tutor').innerHTML=`<small>Passo ${g.i+1} de ${g.L.length}</small><div id="tutorTexto"></div>`;
  for(const [r,f] of [...(q.ok?[[q.ok,proximoGuia]]:[]),['Pular ajuda',fimGuia]]){const b=document.createElement('button');b.textContent=r;b.onclick=f;$('tutor').appendChild(b);}
  atualizarTexto();
}
function atualizarTexto(){const q=guiaAtivo.L[guiaAtivo.i],h=typeof q.t==='function'?q.t():q.t,e=$('tutorTexto');if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;}}
function fimGuia(){guiaAtivo=null;$('tutor').style.display='none';$('etapa').style.display='';document.querySelectorAll('.pisca').forEach(e=>e.classList.remove('pisca'));}
setInterval(()=>{
  if(!guiaAtivo||$('painel').style.display!=='none')return;
  const q=guiaAtivo.L[guiaAtivo.i];
  if(q.feito?.()){tocar('acerto');proximoGuia();}else atualizarTexto();
},200);

/* ---------- simuladores (teste de operação) ---------- */
const n1=x=>x.toLocaleString('pt-BR',{maximumFractionDigits:x<10?1:0});
const pot=w=>w>=1e6?`${n1(w/1e6)} MW`:w>=1000?`${n1(w/1000)} kW`:`${n1(w)} W`;
const SIM={
 solar:{meta:['Gere pelo menos 4 kW',4000],ctr:[['i','Inclinação (graus)',0,60,1,45],['h','Hora do dia',6,18,1,8],['a','Área de placas (m²)',2,40,2,10],['n','Nuvens (%)',0,100,5,40]],w:s=>s.a*1000*.2*Math.max(0,Math.sin((s.h-6)/12*Math.PI))*Math.max(0,Math.cos((s.i-5)*Math.PI/180))*(1-.75*s.n/100)},
 bio:{meta:['Gere pelo menos 4 kW o dia todo',4000],ctr:[['k','Resíduos por dia (kg)',0,2000,50,100],['d','Dias de digestão',5,45,1,10]],w:s=>s.k*.05*Math.min(1,s.d/30)*1.5*1000/24},
 eolica:{meta:['Gere pelo menos 1 MW sem a turbina desligar',1e6],ctr:[['v','Vento (m/s)',0,30,1,4],['d','Diâmetro das pás (m)',10,150,10,40]],w:s=>s.v<3||s.v>25?0:.6*Math.PI*(s.d/2)**2*Math.min(s.v,13)**3*.4},
 mare:{meta:['Gere pelo menos 500 kW',5e5],ctr:[['h','Horas depois da maré alta',0,12,1,0],['d','Diâmetro da hélice (m)',4,24,2,8]],w:s=>.5*1025*Math.PI*(s.d/2)**2*(2.5*Math.abs(Math.sin(s.h/12.4*2*Math.PI)))**3*.4},
 hidro:{meta:['Gere entre 5 e 8 MW',5e6,8e6],ctr:[['h','Altura da queda (m)',2,100,1,5],['q','Vazão (m³/s)',1,50,1,3]],w:s=>1000*9.81*s.q*s.h*.85},
 termica:{meta:['Gere 25 MW ou mais usando no máximo 60% da fornalha',25e6],ctr:[['c','Ciclo: 1 simples, 2 combinado',1,2,1,1],['f','Fornalha (%)',0,100,5,100]],w:s=>50e6*s.f/100*(s.c===2?1.5:1),vale:s=>s.f<=60},
 geo:{meta:['Ache um lugar que gere 5 MW',5e6],ctr:[['r','Região: 1 Ceará, 2 área vulcânica',1,2,1,1],['k','Profundidade do poço (km)',1,6,.5,1]],w:s=>Math.max(0,(27+s.k*(s.r===2?80:25)-150)*40000)},
 nuclear:{meta:['Mantenha 600 MW ou mais por 15 segundos sem passar de 350 °C'],ctr:[['b','Barras de controle dentro (%)',0,100,5,100],['a','Bombas de resfriamento (%)',0,100,5,50]],vivo:true}
};
function operar(){
  const N=NIVEIS[S.n],M=SIM[N.k],s={};
  mostrar(`<h2>Teste de operação: ${N.nome}</h2><p><b>Meta:</b> ${M.meta[0]}</p>`,[]);
  const caixa=$('caixa');
  for(const [k,rot,min,max,st,ini] of M.ctr){
    s[k]=ini;const l=document.createElement('label'),r=document.createElement('input'),b=document.createElement('b');
    l.textContent=rot+': ';b.textContent=ini;Object.assign(r,{type:'range',min,max,step:st,value:ini});
    r.oninput=()=>{s[k]=+r.value;b.textContent=r.value;if(!M.vivo)medir();};l.append(b,r);caixa.appendChild(l);
  }
  const saida=document.createElement('p');caixa.appendChild(saida);
  let ok=false;
  const prox=botao('Cumpra a meta',()=>{if(ok){fechar();avancar();}});prox.disabled=true;botao('Voltar à obra',fechar);
  const pronto=()=>{if(ok)return;ok=true;prox.disabled=false;prox.textContent='Inaugurar a usina!';tocar('acerto');};
  function medir(){const w=M.w(s),bom=w>=M.meta[1]&&(!M.meta[2]||w<=M.meta[2])&&(!M.vale||M.vale(s));saida.innerHTML=`<b style="font-size:20px">${pot(w)}</b><br>${bom?'✅ Meta cumprida':'Ajuste os controles'}`;ok=false;prox.disabled=true;prox.textContent='Cumpra a meta';if(bom)pronto();}
  if(!M.vivo)return medir();
  let temp=200,seg=0,parado=0;
  const t=setInterval(()=>{
    if(!saida.isConnected||$('painel').style.display==='none')return clearInterval(t);
    if(parado)parado--;
    const w=parado?0:1000e6*(1-s.b/100);
    temp=Math.max(30,temp+(w/1e6*.1-(temp-30)*(s.a/100)*.35)*.25);
    if(temp>400){parado=20;temp=300;tocar('erro');}
    seg=w>=600e6&&temp<=350?seg+.25:0;
    saida.innerHTML=`<b style="font-size:20px">${pot(w)}</b> · <b style="color:${temp>350?'#b00':'inherit'}">${Math.round(temp)} °C</b><br>${parado?'Desligamento de segurança!':`Estável há ${Math.floor(seg)} de 15 s`}`;
    if(seg>=15)pronto();
  },250);
}

/* ---------- festa: fogos com as artes do Flow ---------- */
// usa as artes fogo1, fogo2 e fogo3; sem elas, chuva de moedas e medalhas
const fagulhas=[];let festa=0;
const FOGOS=['fogo1','fogo2','fogo3'].filter(k=>ARTE[k]);
const texFesta=await Promise.all((FOGOS.length?FOGOS:['moeda',50,33]).filter(k=>ARTE[k]).map(textura));
function estouro(){
  const c=new THREE.Vector3(-2+Math.random()*22,G+9+Math.random()*9,D-3-Math.random()*10),t=texFesta[Math.random()*texFesta.length|0];
  const qtd=FOGOS.length?1:14;
  for(let i=0;i<qtd;i++){
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));
    s.position.copy(c);const a=i/qtd*Math.PI*2,r=FOGOS.length?0:4+Math.random()*2;
    s.userData={v:new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0),idade:0};s.scale.setScalar(FOGOS.length?1:.8);cena.add(s);fagulhas.push(s);
  }
  tocar('colocar');
}
function animarFesta(dt){
  if(festa>0){festa-=dt;if(Math.random()<dt*3)estouro();}
  for(let i=fagulhas.length-1;i>=0;i--){
    const s=fagulhas[i],d=s.userData;d.idade+=dt;
    if(FOGOS.length)s.scale.setScalar(1+7*Math.min(1,d.idade/.7));else{d.v.y-=4*dt;s.position.addScaledVector(d.v,dt);}
    s.material.opacity=Math.max(0,Math.min(1,(1.8-d.idade)*1.4));
    if(d.idade>1.8){cena.remove(s);s.material.dispose();fagulhas.splice(i,1);}
  }
}
function inaugurar(){
  const N=NIVEIS[S.n];dados().operou=true;salvar();faixaEtapa();guia.clear();fechar();
  Object.assign(p,{x:8.5,y:G+4,z:D+6,giro:0,incl:.12,vy:0});voando=true;$('voar').textContent='Voar: sim';
  festa=7;for(let i=0;i<3;i++)estouro();tocar('medalha');aviso(`🎆 ${N.nome} inaugurada!`,6000);
  setTimeout(()=>{tocar('medalha');mostrar(`<h2>🎆 ${N.nome} inaugurada!</h2><p><b>O que muda para os moradores:</b><br>${N.bem}</p><p>Agora faça a prova de 10 questões. Acerte 7 para liberar o próximo nível.</p>`,[['Fazer a prova',()=>prova(S.n,0)],['Ver a usina',fechar]]);},7000);
}

/* ---------- prova e simulados ---------- */
const embaralhar=l=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
function prova(n,qual){                                // qual: 0 = prova, 1 a 3 = simulados
  const N=NIVEIS[n],linhas=QUIZ[N.k].split('\n').slice(qual*10,qual*10+10),erros=[];let i=0,acertos=0;
  const titulo=qual?`Simulado ${qual}`:'Prova';
  const questao=()=>{
    if(i===10)return fim();
    const [perg,certa,...erradas]=linhas[i].split('|');
    mostrar(`<p><small>${titulo} · ${N.nome} · questão ${i+1} de 10</small></p><p><b>${perg}</b></p>`,embaralhar([certa,...erradas]).map(op=>[op,()=>{
      const bom=op===certa;bom?acertos++:erros.push([perg,certa]);tocar(bom?'acerto':'erro');i++;
      if(!qual)return questao();
      mostrar(`<h2>${bom?'✅ Certo!':'❌ Não foi dessa vez'}</h2><p>${perg}<br>Resposta: <b>${certa}</b></p>`,[['Próxima',questao]]);
    }]));
  };
  const fim=()=>{
    const d=dados(n),passou=!qual&&acertos>=7;
    if(qual)d.sim[qual-1]=Math.max(d.sim[qual-1],acertos);else d.prova=Math.max(d.prova,acertos);
    salvar();if(passou)tocar('medalha');
    const rev=erros.length?`<p style="text-align:left;font-size:12px">${erros.map(([q,c])=>`• ${q}<br>&nbsp;&nbsp;<b>${c}</b>`).join('<br>')}</p>`:'';
    const tudo=NIVEIS.every((_,k)=>dados(k).prova>=7);
    mostrar(`<h2>${titulo}: ${acertos}/10</h2><p>${qual?'Treino registrado.':passou?(tudo?'Parabéns! Você concluiu os 8 níveis.':n<7?'Próximo nível liberado!':'Nível concluído!'):'Faltou pouco. Estude os simulados e tente de novo.'}</p>${rev}`,
      [...(passou&&n<7?[[`Ir para o nível ${n+2}`,()=>abrirNivel(n+1)]]:[]),...(tudo&&!qual?[['Ver certificado',certificado]]:[]),['Voltar ao nível',()=>fichaNivel(n)]]);
  };
  questao();
}
function certificado(){
  mostrar(`<img src="${ARTE.mentora}" alt=""><h2>Certificado de Construtor de Energia</h2><p><b>${esc(quemSou.n)}</b><br>construiu as 8 usinas do Mundo da Energia e foi aprovado em todas as provas, em ${new Date().toLocaleDateString('pt-BR')}.</p><p>${NIVEIS.map((N,n)=>`${N.nome}: ${dados(n).prova}/10`).join('<br>')}</p>`,[['Imprimir',()=>window.print()],['Voltar',niveis]]);
}

/* ---------- menus ---------- */
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function botao(rot,fn){const b=document.createElement('button');b.textContent=rot;b.onclick=fn;$('caixa').appendChild(b);return b;}
function mostrar(html,botoes){const c=$('caixa');c.className='longo';c.innerHTML=html;for(const [r,f] of botoes)botao(r,f);$('painel').style.display='flex';c.scrollTop=0;eixo.x=eixo.y=0;for(const k in tecla)tecla[k]=false;document.exitPointerLock?.();}
const fechar=()=>$('painel').style.display='none';
function niveis(){
  fimGuia();
  mostrar(`<img src="${ARTE.mentora}" alt=""><h2>Mundo da Energia</h2><p>Construa cada usina do alicerce até a inauguração. Do mais fácil ao mais complexo.</p>`,[]);
  NIVEIS.forEach((N,n)=>{const d=dados(n),b=botao(`${liberado(n)?(d.prova>=7?'✅':obraFeita(n)?'📝':'🔨'):'🔒'} ${n+1}. ${N.nome}`,()=>fichaNivel(n));b.disabled=!liberado(n);});
  if(NIVEIS.every((_,n)=>dados(n).prova>=7))botao('🎓 Certificado',certificado);
  botao('Voltar à obra',fechar);botao('Sair para Beberibe',()=>location.href='index.html');
}
function fichaNivel(n){
  const N=NIVEIS[n],d=dados(n),nota=x=>x<0?'não feito':`${x}/10`;
  mostrar(`<h2>Nível ${n+1}: ${N.nome}</h2><p>Área: ${N.w} m × ${N.c} m, fundação de ${N.prof} m. Etapas: ${Math.min(d.passo,N.passos.length)}/${N.passos.length}.</p><p>${N.bem}</p>`,[
    [obraFeita(n)?'Ver a usina':d.passo?'Continuar a obra':'Começar a obra',()=>{abrirNivel(n);if(obraFeita(n))fechar();}],
    ...[1,2,3].map(q=>[`Simulado ${q} (${nota(d.sim[q-1])})`,()=>prova(n,q)])]);
  const b=botao(obraFeita(n)?`Prova (${nota(d.prova)})`:'Prova: termine a obra',()=>prova(n,0));b.disabled=!obraFeita(n);
  if(d.passo)botao('Refazer a obra',()=>mostrar('<h2>Refazer?</h2><p>A construção deste nível será desmontada. As notas ficam.</p>',[['Sim, refazer',()=>{d.passo=0;d.edit={};salvar();abrirNivel(n);}],['Não',()=>fichaNivel(n)]]));
  botao('Voltar',niveis);
}
function abrirNivel(n){
  S.n=n;salvar();gerar();redesenhar();cantoA=null;voando=false;$('voar').textContent='Voar: não';
  const N=NIVEIS[n];Object.assign(p,{x:U0+N.w/2,y:G,z:D+4,vy:0,giro:0,incl:-.35});
  faixaEtapa();mostrarGuia(conferirPasso());fimGuia();if(!obraFeita(n))dados().passo?abrirPasso():perguntarAparelho();
}
function entrar(q){
  quemSou=q;try{S=JSON.parse(localStorage.getItem(chave()))||novoS();}catch{S=novoS();}
  gerar();redesenhar();faixaEtapa();mostrarGuia(conferirPasso());niveis();
}
function quemVaiJogar(){
  mostrar(`<img src="${ARTE.mentora}" alt=""><h2>Mundo da Energia</h2><p>Quem vai construir?</p>`,perfis.map(q=>[q.n,()=>entrar(q)]));
  const i=document.createElement('input');i.placeholder='Novo aluno: seu nome';i.maxLength=30;$('caixa').appendChild(i);
  botao('Entrar',()=>{const n=i.value.trim()||`Aluno ${perfis.length+1}`,q={id:perfis.length?Math.random().toString(36).slice(2,8):'',n};perfis.push(q);try{localStorage.setItem(PERFIS,JSON.stringify(perfis));}catch{}entrar(q);});
  botao('Voltar para Beberibe',()=>location.href='index.html');
}

/* ---------- controles ---------- */
$('niveis').onclick=niveis;$('sair').onclick=()=>location.href='index.html';
$('etapa').onclick=()=>abrirPasso();
$('ajuda').onclick=()=>obraFeita(S.n)?aviso('Obra concluída. Abra Níveis.'):perguntarAparelho();
$('gabarito').className='sel';$('planta').onclick=planta;
$('gabarito').onclick=()=>{comGabarito=!comGabarito;$('gabarito').className=comGabarito?'sel':'';mostrarGuia(conferirPasso());aviso(comGabarito?'Gabarito ligado: verde é onde falta.':'Gabarito desligado.');};
$('maquina').onclick=()=>{maquina=!maquina;cantoA=null;$('maquina').textContent=`Máquina: ${maquina?'sim':'não'}`;if(maquina)aviso('Máquina: marque um canto e depois o canto oposto.',3500);};
$('voar').onclick=()=>{voando=!voando;p.vy=0;$('voar').textContent=`Voar: ${voando?'sim':'não'}`;$('subir').textContent=voando?'Subir':'Pular';};
$('cavar').onclick=()=>agir(true);$('colocar').onclick=()=>agir(false);
for(const k of ['subir','descer']){const e=$(k);e.onpointerdown=ev=>{tecla[k]=true;e.setPointerCapture(ev.pointerId);};e.onpointerup=e.onpointercancel=()=>tecla[k]=false;}
const joy=$('joy');joy.style.backgroundImage=`url(${ARTE[44]})`;
const puxa=ev=>{const r=joy.getBoundingClientRect();eixo.x=Math.max(-1,Math.min(1,(ev.clientX-r.left-r.width/2)/(r.width/2.6)));eixo.y=Math.max(-1,Math.min(1,(ev.clientY-r.top-r.height/2)/(r.height/2.6)));};
joy.onpointerdown=ev=>{joy.setPointerCapture(ev.pointerId);puxa(ev);};joy.onpointermove=ev=>{if(joy.hasPointerCapture(ev.pointerId))puxa(ev);};joy.onpointerup=joy.onpointercancel=()=>eixo.x=eixo.y=0;
const tela=render.domElement;let gesto=null;
tela.onpointerdown=e=>{gesto={x:e.clientX,y:e.clientY,a:0,id:e.pointerId,botao:e.button};tela.setPointerCapture(e.pointerId);};
tela.onpointermove=e=>{if(!gesto||e.pointerId!==gesto.id)return;const dx=e.clientX-gesto.x,dy=e.clientY-gesto.y;gesto.a+=Math.abs(dx)+Math.abs(dy);p.giro+=dx*.005;p.incl=Math.max(-1.55,Math.min(1.3,p.incl+dy*.005));gesto.x=e.clientX;gesto.y=e.clientY;};
tela.onpointerup=e=>{if(gesto&&gesto.a<10&&e.pointerType==='mouse')agir(gesto.botao!==2,{x:e.clientX,y:e.clientY});gesto=null;};
tela.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;tecla[e.code]=true;if(e.code==='KeyQ')agir(true);if(e.code==='KeyE')agir(false);});
addEventListener('keyup',e=>tecla[e.code]=false);

let antes=performance.now();
function laco(t){
  const dt=Math.min(.05,(t-antes)/1000);antes=t;
  if($('painel').style.display==='none'&&S)mover(dt);
  cam.position.set(p.x,p.y+1.55,p.z);cam.rotation.set(p.incl,p.giro,0,'YXZ');cam.updateMatrixWorld();
  animarFesta(dt);
  const a=$('painel').style.display==='none'?alvo(null,false,true):null;mira.visible=!!a;
  if(a){mira.position.set(a.c[0]+.5,a.c[1]+.5,a.c[2]+.5);const pa=passoAtual(),[x,y,z]=pa?.b&&pa.b[0][6]&&a.ant?a.ant:a.c;$('fita').textContent=`${pa?.b&&pa.b[0][6]&&a.ant?'colocar em: ':''}coluna ${x+1} · linha ${D-z} · ${y>=G?`altura ${y-G+1}`:`profundidade ${G-y}`}`;}else $('fita').textContent='';
  for(const [e,v3] of rotulos){const q=v3.clone().project(cam),vis=q.z<1&&Math.abs(q.x)<1&&Math.abs(q.y)<1&&$('painel').style.display==='none';e.style.display=vis?'block':'none';if(vis){e.style.left=(q.x+1)/2*innerWidth+'px';e.style.top=(1-q.y)/2*innerHeight+'px';}}
  render.render(cena,cam);requestAnimationFrame(laco);
}
S=novoS();gerar();redesenhar();quemVaiJogar();requestAnimationFrame(laco);
window.__energia={NIVEIS,celulas,p,avaliar,dados,mudar,redesenhar,abrirNivel,prova,agir,limparErros,alvo,get guiaAtivo(){return guiaAtivo},planta,get S(){return S},get passo(){return passoAtual()},conferirPasso,avancar,fechar};
})().catch(e=>{console.error(e);document.getElementById('caixa').innerHTML='<p>O jogo não carregou. Verifique a internet e tente de novo.</p>';});
