/* Construtor de Beberibe: mundo grande com montanhas, matas e rios; construção guiada por blocos transparentes. */
(async()=>{
'use strict';
const THREE=window.THREE,ARTE=window.ARTE,{B,NOVOS}=window.LISTA_BLOCOS,{T,PROJETOS}=window.PLANOS;
const $=id=>document.getElementById(id);

/* ---------- blocos ---------- */
const INFO={};   // id -> {n:nome, k:textura do topo, lado, baixo, forma:[caixas], col, cruz, vidro, luz, solido}
const chaveArte=id=>id<=20?id:ARTE['c'+id]?'c'+id:null;
for(const [id,[n,k]] of Object.entries(B)){const i=+id;INFO[i]={n,k:ARTE['c'+i]?'c'+i:k};}
for(const [id,o] of Object.entries(NOVOS))if(ARTE['c'+id])INFO[id]={n:o.nome,k:'c'+id,vidro:!!o.v,luz:!!o.l};
delete INFO[21];for(const i of [22,23,24,25,26,27,28,29,30])delete INFO[i];
INFO[6].lado=15;INFO[6].baixo=14;INFO[7].vidro=true;INFO[T.ARADA].n='Terra arada';
const MEIO=[0,0,0,1,.5,1],DEGRAUS=[[0,.5,0,1,1,.5],[0,.5,0,.5,1,1],[0,.5,.5,1,1,1],[.5,.5,0,1,1,1]]; // lado alto: norte, oeste, sul, leste
const forma=(id,n,k,caixas,mais={})=>{INFO[id]={n,k,forma:caixas,col:mais.col||caixas,...mais};};
forma(140,'Meio bloco de madeira',10,[MEIO]);forma(141,'Meio bloco de pedra','c38',[MEIO]);forma(181,'Meio bloco escuro','c42',[MEIO]);
const escada=(base,n,k)=>DEGRAUS.forEach((d,i)=>forma(base+i,n,k,[MEIO,d]));
escada(142,'Escada de madeira',10);escada(146,'Escada de pedra','c38');escada(173,'Escada escura','c42');escada(177,'Escada de telha',18);
const POSTE=[.38,0,.38,.62,1,.62],BRACOS=[[0,.65,.44,1,.8,.56],[0,.3,.44,1,.45,.56],[.44,.65,0,.56,.8,1],[.44,.3,0,.56,.45,1]];
forma(150,'Cerca',10,[POSTE,...BRACOS],{col:[[.2,0,.2,.8,1.4,.8]]});
forma(151,'Porta','c42',[[0,0,.4,1,1,.6]],{porta:true});
forma(153,'Baú','c42',[[.08,0,.12,.92,.62,.88],[.06,.62,.1,.94,.8,.9]]);
forma(154,'Forno de barro','c49',[[0,0,0,1,.7,1],[.15,.7,.15,.85,.9,.85],[.4,.9,.4,.6,1,.6]],{col:[[0,0,0,1,1,1]]});
const muro=[[.25,0,.25,.75,1,.75],[0,0,.34,1,.8,.66],[.34,0,0,.66,.8,1]];
forma(160,'Muro de pedra','c38',muro);forma(182,'Muro de pedregulho','c31',muro,{col:[[.2,0,.2,.8,1,.8]]});
forma(161,'Portão','c42',[[0,0,.43,.12,.95,.57],[.88,0,.43,1,.95,.57],[.12,.7,.45,.88,.85,.55],[.12,.3,.45,.88,.45,.55],[.45,.3,.45,.55,.85,.55]],{col:[],gira:true});
forma(162,'Lanterna','c130',[[.32,.05,.32,.68,.5,.68],[.38,.5,.38,.62,.62,.62],[.46,.62,.46,.54,.75,.54]],{col:[],luz:true});
forma(163,'Fogueira','c58',[[.05,0,.2,.95,.2,.4],[.05,0,.6,.95,.2,.8],[.2,.2,.05,.4,.4,.95],[.6,.2,.05,.8,.4,.95]],{col:[[0,0,0,1,.4,1]],chama:true});
forma(164,'Composteira',10,[[0,0,0,1,.15,1],[0,.15,0,.15,.9,1],[.85,.15,0,1,.9,1],[.15,.15,0,.85,.9,.15],[.15,.15,.85,.85,.9,1],[.15,.15,.15,.85,.55,.85]],{col:[[0,0,0,1,.9,1]]});
forma(165,'Bancada de trabalho',10,[[0,0,0,1,.82,1],[0,.82,0,1,1,1]],{topo:'c42',col:[[0,0,0,1,1,1]]});
forma(166,'Caldeirão com água','c33',[[.1,.18,.1,.9,.3,.9],[.1,.3,.1,.22,.9,.9],[.78,.3,.1,.9,.9,.9],[.22,.3,.1,.78,.9,.22],[.22,.3,.78,.78,.9,.9],[.22,.3,.22,.78,.72,.78],[.12,0,.12,.28,.18,.28],[.72,0,.72,.88,.18,.88]],{topo:7,col:[[.1,0,.1,.9,.9,.9]]});
forma(167,'Vaso com planta','c17',[[.3,0,.3,.7,.35,.7]],{extra:[[.15,.35,.15,.85,.9,.85]],extraK:9,col:[]});
forma(168,'Bolo','c44',[[.15,0,.15,.85,.4,.85],[.3,.4,.3,.4,.55,.4],[.6,.4,.6,.7,.55,.7]],{col:[[.15,0,.15,.85,.4,.85]]});
for(const [id,n,k] of [[169,'Milho','milho'],[170,'Feijão','feijao'],[171,'Mandioca','mandioca']])INFO[id]={n,k,cruz:true};
forma(183,'Suporte de poções','c58',[[.1,0,.1,.9,.1,.9],[.45,.1,.45,.55,.95,.55],[.2,.6,.47,.8,.68,.53]],{topo:'c38',extra:[[.14,.1,.42,.3,.5,.58],[.7,.1,.42,.86,.5,.58],[.42,.1,.7,.58,.5,.86]],extraK:'c105',col:[]});
forma(172,'Alçapão','c42',[[0,0,0,1,.18,1]]);
for(const [id,i] of Object.entries(INFO))i.solido=!(+id===7||i.cruz||(i.forma&&!i.col.length));
const ehEscada=id=>(id>=142&&id<=149)||(id>=173&&id<=180);
const raizDe=id=>ehEscada(id)?(id<150?142+((id-142>>2)<<2):173+((id-173>>2)<<2)):id;  // escadas: um ícone só para os 4 lados

/* ---------- atlas de texturas ---------- */
const carregar=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;});
const TL=64,LADO=16,atlas=document.createElement('canvas');atlas.width=atlas.height=TL*LADO;
const actx=atlas.getContext('2d'),tile={},imagens={};let prox=0;
async function usar(k,cor){
  if(k==null||tile[k]!==undefined)return;
  const i=tile[k]=prox++,x=(i%LADO)*TL,y=Math.floor(i/LADO)*TL,im=ARTE[k]?await carregar(ARTE[k]):null;
  if(im){imagens[k]=im;actx.drawImage(im,x,y,TL,TL);}else{actx.fillStyle=cor||'#999';actx.fillRect(x,y,TL,TL);}
}
mostrar('<h2>Carregando o mundo…</h2>',[]);
await usar('branco','#ffffff');
for(const i of Object.values(INFO))for(const k of [i.k,i.lado,i.baixo,i.topo,i.extraK])await usar(k);
const icone={};
for(const [id,i] of Object.entries(INFO)){
  const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d'),t=tile[i.k];
  const img=(dx,dy,w,h)=>g.drawImage(atlas,(t%LADO)*TL,Math.floor(t/LADO)*TL,TL,TL,dx,dy,w,h);
  if(i.forma)for(const q of [...i.forma,...(i.extra||[])])img(q[0]*48,48-q[4]*48,(q[3]-q[0])*48,(q[4]-q[1])*48);else img(0,0,48,48);
  icone[id]=c.toDataURL();
}
const mapaAtlas=new THREE.CanvasTexture(atlas);mapaAtlas.colorSpace=THREE.SRGBColorSpace;mapaAtlas.magFilter=THREE.NearestFilter;mapaAtlas.anisotropy=4;
const MAT={
  solido:new THREE.MeshLambertMaterial({map:mapaAtlas,alphaTest:.4,side:THREE.DoubleSide}),
  vidro:new THREE.MeshLambertMaterial({map:mapaAtlas,transparent:true,opacity:.68,depthWrite:false}),
  luz:new THREE.MeshBasicMaterial({map:mapaAtlas}),
  fantasma:new THREE.MeshBasicMaterial({map:mapaAtlas,transparent:true,opacity:.5,depthWrite:false,alphaTest:.05,side:THREE.DoubleSide}),
  cavar:new THREE.MeshBasicMaterial({color:'#ff2a1a',transparent:true,opacity:.4,depthWrite:false}),
  branco:new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.3,depthWrite:false})};

/* ---------- mundo ---------- */
const W=256,H=48,D=256,G=14;   // G = primeiro nível acima do chão plano
const mundo=new Uint8Array(W*H*D);
const idx=(x,y,z)=>x+W*(z+D*y);
const dentro=(x,y,z)=>x>=0&&x<W&&y>=0&&y<H&&z>=0&&z<D;
const ler=(x,y,z)=>dentro(x,y,z)?mundo[idx(x,y,z)]:0;
const por=(x,y,z,v)=>{if(dentro(x,y,z))mundo[idx(x,y,z)]=v;};
const acaso=(x,z,s=0)=>{let h=(x*374761393+z*668265263+s*2246822519)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const ruido=(x,z,e)=>{const X=x/e,Z=z/e,a=Math.floor(X),b=Math.floor(Z),u=X-a,v=Z-b,s=t=>t*t*(3-2*t);
  const q=(i,j)=>acaso(a+i,b+j,e);return (q(0,0)*(1-s(u))+q(1,0)*s(u))*(1-s(v))+(q(0,1)*(1-s(u))+q(1,1)*s(u))*s(v);};
const rioZ=x=>80+14*Math.sin(x*.031)+6*Math.sin(x*.093+1);
const rioX=z=>178+11*Math.sin(z*.04)+5*Math.sin(z*.11);
const topo=new Int16Array(W*D);
function arvore(x,y,z,tipo){
  if(tipo===2){ // coqueiro
    const a=5+(acaso(x,z,4)*3|0);for(let i=0;i<a;i++)por(x,y+i,z,8);por(x,y+a,z,9);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){por(x+dx,y+a,z+dz,9);por(x+2*dx,y+a,z+2*dz,9);por(x+3*dx,y+a-1,z+3*dz,9);}
    return;
  }
  const a=3+(acaso(x,z,5)*3|0),r=tipo===1?3:2;
  for(let dy=-1;dy<=2;dy++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
    const d=Math.abs(dx)+Math.abs(dz)+Math.max(0,dy)*1.4;
    if(d<=r+.6&&!ler(x+dx,y+a+dy,z+dz))por(x+dx,y+a+dy,z+dz,tipo===1?48:9);
  }
  for(let i=0;i<a+1;i++)por(x,y+i,z,tipo===1?41:8);
}
function gerarMundo(area){   // area = {x0,z0,N} do canteiro (ou null no modo livre)
  mundo.fill(0);
  const {x0,z0,N}=area||{x0:100,z0:100,N:56};
  const cx=x0+N/2,cz=z0+N/2,plano=N*.5+6;
  for(let x=0;x<W;x++)for(let z=0;z<D;z++){
    const dist=Math.max(Math.abs(x-cx),Math.abs(z-cz)),livre=Math.min(1,Math.max(0,(dist-plano)/12));
    const serra=Math.max(0,(Math.hypot(x-128,z-128)-56)/40),pico=Math.max(0,ruido(x,z,34)-.35)*2;
    let h=G-1+Math.round(livre*((ruido(x,z,23)-.42)*9+(ruido(x+90,z,9)-.5)*3+serra*serra*10+pico*Math.min(1.4,serra)*30));
    h=Math.max(G-2,Math.min(H-10,h));
    const dr=Math.min(Math.abs(z-rioZ(x)),Math.abs(x-rioX(z))),lago=Math.hypot((x-58)/19,(z-190)/14);
    const agua=livre>0&&(dr<4.5||lago<1),beira=livre>0&&(dr<7.5||lago<1.3);
    if(agua)h=G-5+(dr>3||(lago>.8&&lago<1)?2:0);
    else if(beira)h=Math.min(h,G-1+Math.max(0,Math.round((Math.min(dr-7.5,(lago-1.3)*10)+3)*.6)));
    for(let y=0;y<=h;y++)por(x,y,z,y===0?16:y<h-3?(h>G+12&&acaso(x+y,z,9)<.06?58+(acaso(x,z+y,8)*4|0):16):y<h?14:h>G+22?34:h>G+13?16:beira?1:6);
    if(h<G-1&&agua)for(let y=h+1;y<=G-2;y++)por(x,y,z,7);
    topo[x+W*z]=h;
  }
  for(let x=3;x<W-3;x+=2)for(let z=3;z<D-3;z+=2){   // matas, cajueiros e coqueiros
    const ax=x+(acaso(x,z,1)*2|0),az=z+(acaso(x,z,2)*2|0),h=topo[ax+W*az];
    if(Math.max(Math.abs(ax-cx),Math.abs(az-cz))<N*.5+6||h>G+18||h<G-2)continue;
    const chao=ler(ax,h,az),mata=ruido(ax,az,27),s=acaso(ax,az,3);
    if(chao===6&&mata>.52&&s<.3)arvore(ax,h+1,az,s<.03?1:0);
    else if(chao===6&&s<.008)arvore(ax,h+1,az,1);
    else if(chao===1&&s<.07&&!ler(ax,h+1,az))arvore(ax,h+1,az,2);
    else if(chao===6&&s>.985)por(ax,h+1,az,80);
  }
  if(area){   // serviço de preparação dentro do canteiro
    const n=Math.round(N*N/55);
    for(let i=0;i<n;i++){
      const x=x0+2+(acaso(i,N,11)*(N-4)|0),z=z0+2+(acaso(i,N,12)*(N-4)|0),t=acaso(i,N,13);
      if(t<.3){por(x,G,z,14);if(t<.12)por(x+1,G,z,14);}
      else if(t<.55)por(x,G,z,9);
      else if(t<.68){por(x,G,z,8);if(t<.6)por(x,G+1,z,8);}
      else if(t<.8)por(x,G,z,31);
      else{por(x,G-1,z,0);if(t>.9)por(x,G-1,z+1,0);}
    }
  }
}

/* ---------- desenho: uma malha por pedaço, só com as faces visíveis ---------- */
const celular=matchMedia('(pointer:coarse)').matches;
const cena=new THREE.Scene();cena.background=new THREE.Color('#9fd6f7');
const ALCANCE=celular?80:136;
cena.fog=new THREE.Fog('#cde9f8',ALCANCE*.7,ALCANCE);
const cam=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,700);
const render=new THREE.WebGLRenderer({antialias:!celular});
render.setPixelRatio(Math.min(devicePixelRatio,celular?1.25:1.5));render.setSize(innerWidth,innerHeight);
document.body.prepend(render.domElement);
const hemi=new THREE.HemisphereLight('#ffffff','#7d6c4c',2.3);cena.add(hemi);
const sol=new THREE.DirectionalLight('#fff0cc',1.25);sol.position.set(30,55,18);cena.add(sol);
const ajustarTela=()=>{cam.aspect=innerWidth/innerHeight;cam.fov=Math.max(68,Math.min(95,2*Math.atan(Math.tan(40*Math.PI/180)/cam.aspect)*180/Math.PI));cam.updateProjectionMatrix();render.setSize(innerWidth,innerHeight);};
addEventListener('resize',ajustarTela);ajustarTela();

// faces: normal e 4 cantos (u,v)
const FACES=[
  {n:[1,0,0],c:[[1,0,1,0,0],[1,0,0,1,0],[1,1,0,1,1],[1,1,1,0,1]],s:.86},
  {n:[-1,0,0],c:[[0,0,0,0,0],[0,0,1,1,0],[0,1,1,1,1],[0,1,0,0,1]],s:.86},
  {n:[0,1,0],c:[[0,1,1,0,0],[1,1,1,1,0],[1,1,0,1,1],[0,1,0,0,1]],s:1},
  {n:[0,-1,0],c:[[0,0,0,0,0],[1,0,0,1,0],[1,0,1,1,1],[0,0,1,0,1]],s:.7},
  {n:[0,0,1],c:[[0,0,1,0,0],[1,0,1,1,0],[1,1,1,1,1],[0,1,1,0,1]],s:.94},
  {n:[0,0,-1],c:[[1,0,0,0,0],[0,0,0,1,0],[0,1,0,1,1],[1,1,0,0,1]],s:.94}];
const novoBalde=()=>({p:[],n:[],u:[],c:[],i:[]});
const E=.6/(TL*LADO);
function face(m,f,x,y,z,k,caixa,tom){
  const t=tile[k]??0,col=t%LADO,lin=Math.floor(t/LADO),base=m.p.length/3;
  for(const [a,b,c,u,v] of f.c){
    const q=caixa?[caixa[a?3:0],caixa[b?4:1],caixa[c?5:2]]:[a,b,c];
    let uu=u,vv=v;
    if(caixa){ if(f.n[0]){uu=q[2];vv=q[1];}else if(f.n[1]){uu=q[0];vv=q[2];}else{uu=q[0];vv=q[1];} }
    m.p.push(x+q[0],y+q[1],z+q[2]);m.n.push(...f.n);
    m.u.push((col+uu)/LADO+(uu<.5?E:-E),1-(lin+1-vv)/LADO+(vv<.5?E:-E));
    const s=tom??f.s;m.c.push(s,s,s);
  }
  m.i.push(base,base+1,base+2,base,base+2,base+3);
}
const caixas=(m,lista,x,y,z,k,topoK,tom)=>{for(const q of lista)for(const f of FACES)face(m,f,x,y,z,f.n[1]>0&&topoK?topoK:k,q,tom);};
function cruz(m,x,y,z,k,tom=1){
  for(const [a,b,c,d] of [[.08,.08,.92,.92],[.08,.92,.92,.08]]){
    const t=tile[k],col=t%LADO,lin=Math.floor(t/LADO),base=m.p.length/3;
    for(const [px,pz,py,u,v] of [[a,b,0,0,0],[c,d,0,1,0],[c,d,1.05,1,1],[a,b,1.05,0,1]]){
      m.p.push(x+px,y+py,z+pz);m.n.push(0,1,0);m.u.push((col+u)/LADO+(u?-E:E),1-(lin+1-v)/LADO+(v?-E:E));m.c.push(tom,tom,tom);}
    m.i.push(base,base+1,base+2,base,base+2,base+3);
  }
}
function geo(m){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(m.n,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(m.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
  g.setIndex(m.i);g.computeBoundingSphere();return g;
}
for(const k of ['solido','vidro','luz','fantasma'])MAT[k].vertexColors=true;
function malha(balde,material,lista){if(!balde.i.length)return;const o=new THREE.Mesh(geo(balde),material);cena.add(o);lista.push(o);return o;}
const CH=16,pedacos=new Map();
const apagar=k=>{(pedacos.get(k)||[]).forEach(o=>{cena.remove(o);o.geometry.dispose();});pedacos.delete(k);};
function fechado(x,y,z,v){   // o vizinho esconde esta face?
  if(y<0)return true;if(x<0||x>=W||z<0||z>=D)return false;
  const n=ler(x,y,z);if(!n)return false;
  const i=INFO[n];if(!i||i.forma||i.cruz)return false;
  return i.vidro?n===v:true;
}
function pedaco(cx,cz){
  const k=cx+cz*100;apagar(k);
  const s=novoBalde(),v=novoBalde(),l=novoBalde();
  for(let y=0;y<H;y++)for(let z=cz*CH;z<(cz+1)*CH;z++)for(let x=cx*CH;x<(cx+1)*CH;x++){
    const id=mundo[idx(x,y,z)];if(!id)continue;const i=INFO[id];if(!i)continue;
    if(i.cruz){cruz(s,x,y,z,i.k);continue;}
    const m=i.luz?l:i.vidro?v:s;
    if(i.forma){
      let lista=i.forma;
      if(i.gira&&(ler(x,y,z-1)||0)&&(ler(x,y,z+1)||0))lista=lista.map(q=>[q[2],q[1],q[0],q[5],q[4],q[3]]);
      if(i.porta&&(ler(x,y,z-1)&&ler(x,y,z+1)))lista=lista.map(q=>[q[2],q[1],q[0],q[5],q[4],q[3]]);
      caixas(m,lista,x,y,z,i.k,i.topo);
      if(i.extra)caixas(s,i.extra,x,y,z,i.extraK);
      if(i.chama){cruz(l,x,y+.2,z,'c93');}
      continue;
    }
    for(let f=0;f<6;f++){const F=FACES[f];if(fechado(x+F.n[0],y+F.n[1],z+F.n[2],id))continue;
      face(m,F,x,y,z,f===2?i.k:f===3?(i.baixo??i.k):(i.lado??i.k));}
  }
  const lista=[];malha(s,MAT.solido,lista);malha(v,MAT.vidro,lista);malha(l,MAT.luz,lista);pedacos.set(k,lista);
}
const sujos=new Set();
function sujar(x,z){for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(X>=0&&X<W&&Z>=0&&Z<D)sujos.add(Math.floor(X/CH)+Math.floor(Z/CH)*100);}}
function atualizarPedacos(max){
  for(const k of sujos)if(pedacos.has(k))pedaco(k%100,Math.floor(k/100));
  sujos.clear();
  const fx=alto?alto.x:p.x,fz=alto?alto.z:p.z,raio=alto?Math.max(ALCANCE,alto.h*1.6):ALCANCE,falta=[];
  for(let cx=0;cx<W/CH;cx++)for(let cz=0;cz<D/CH;cz++){
    const k=cx+cz*100,d=Math.hypot((cx+.5)*CH-fx,(cz+.5)*CH-fz);
    if(d<raio+8){if(!pedacos.has(k))falta.push([d,cx,cz]);}else if(d>raio+40)apagar(k);
  }
  falta.sort((a,b)=>a[0]-b[0]).slice(0,max).forEach(f=>pedaco(f[1],f[2]));
}
const limparPedacos=()=>[...pedacos.keys()].forEach(apagar);

/* ---------- sons ---------- */
let audio,geral,gMus,gFx,buffers={},lacos={},mudo=false;
const vol={musica:.5,efeitos:.8};
try{Object.assign(vol,JSON.parse(localStorage.getItem('bbObraVol')||'{}'));}catch{}
// no meio da barra (50% e 80%) o som fica como antes; para a direita aumenta
function aplicarVol(){if(gMus){gMus.gain.value=vol.musica/.5;gFx.gain.value=vol.efeitos/.8;}try{localStorage.setItem('bbObraVol',JSON.stringify(vol));}catch{}}
try{mudo=localStorage.getItem('bbObraMudo')==='1';}catch{}
function ligarSom(){
  if(audio){audio.resume();return;}
  try{audio=new(window.AudioContext||window.webkitAudioContext)();}catch{return;}
  geral=audio.createGain();geral.gain.value=mudo?0:1;geral.connect(audio.destination);
  gMus=audio.createGain();gFx=audio.createGain();gMus.connect(geral);gFx.connect(geral);aplicarVol();
  musicaDeFundo(audio,gMus,.28,()=>{if(buffers.musica)lacos.musica=laçar('musica',.28,gMus);});
  for(const [k,url] of Object.entries(window.SONS||{})){
    const bin=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
    audio.decodeAudioData(bin.buffer).then(b=>{buffers[k]=b;}).catch(()=>{});
  }
}
function tocar(k,vol=.7){if(mudo||!buffers[k])return;const f=audio.createBufferSource(),g=audio.createGain();f.buffer=buffers[k];g.gain.value=vol;f.connect(g).connect(gFx);f.start();}
function laçar(k,vol,destino=gFx){const f=audio.createBufferSource(),g=audio.createGain();f.buffer=buffers[k];f.loop=true;g.gain.value=vol;f.connect(g).connect(destino);f.start();return g;}
const PEDRAS=new Set([16,17,31,32,33,34,35,36,37,38,39,49,58,59,60,61,62,66,141,146,147,148,149,154,160,182]);
function somDoBloco(id,cavando){
  if(id===7)return tocar('agua');
  if(PEDRAS.has(id))return tocar('pedra',.6);
  if(INFO[id]?.vidro)return tocar(cavando?'vidro':'colocar',.6);
  tocar(cavando?'quebrar':'colocar');
}
let passoEm=0,molhado=false,ambEm=0,gotaEm=0,latiuEm=0;
function ambiente(dt,andando){
  if(!audio)return;
  const agua=ler(Math.floor(p.x),Math.floor(p.y+.4),Math.floor(p.z))===7;
  if(agua&&!molhado)tocar('agua');molhado=agua;
  if(andando&&p.chao&&!voando&&!agua&&(passoEm-=dt)<=0){passoEm=.36;tocar('passo',.45);}
  if((ambEm-=dt)<=0){   // o riacho fica mais alto perto da água
    ambEm=.4;let perto=99;
    for(let x=-12;x<=12;x+=2)for(let z=-12;z<=12;z+=2)for(const y of [-5,-3,-1,0,1]){if(ler(Math.floor(p.x)+x,Math.floor(p.y)+y,Math.floor(p.z)+z)===7)perto=Math.min(perto,Math.hypot(x,z));}
    if(buffers.riacho){lacos.riacho??=laçar('riacho',0);lacos.riacho.gain.setTargetAtTime(Math.max(0,1-perto/14)*.6,audio.currentTime,.3);}
    const cao=vivos.find(v=>v.k===105);
    if(cao&&Math.hypot(cao.x-p.x,cao.z-p.z)<4&&performance.now()>latiuEm){latiuEm=performance.now()+9000;tocar('latido',.6);}
  }
  if((gotaEm-=dt)<=0){gotaEm=5;if(plano&&terminou&&Math.hypot(p.x-128,p.z-128)<12&&proj!=='castelo'&&proj!=='fazenda')tocar('gotas',.35);}
}
addEventListener('pointerdown',ligarSom,{once:true});
document.addEventListener('visibilitychange',()=>{if(audio)document.hidden?audio.suspend():audio.resume();});

/* ---------- projeto, etapas e progresso ---------- */
let proj=null,dif=1,plano=null,area=null,et=0,edicoes={},pendentes=[],mapaPend=new Map(),sel=6,livreMat=[];
const NIVEL=['Fácil','Médio','Difícil'],LOTE=[12,6,3];
const chave=()=>proj?`bbObra:${proj}:${dif}`:'bbObra:livre';
const ler_=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch{return d;}};
let gravarEm=0,jogando=false;
function salvar(ja){
  if(!jogando)return;
  clearTimeout(gravarEm);
  const f=()=>{try{localStorage.setItem(chave(),JSON.stringify({edicoes,et,fim:terminou,p:[p.x,p.y,p.z,p.giro,p.incl],livreMat}));}catch{}};
  ja?f():gravarEm=setTimeout(f,600);
}
const p={x:128,y:G,z:160,vy:0,giro:0,incl:-.15,chao:false};
let voando=false,alto=null,previa=false,espiar=0,noite=false,terminou=false;
const celMundo=c=>[area.x0+c[0],G+c[1],area.z0+c[2]];
function montarAlvo(){   // o que já deveria existir até a etapa atual
  const alvo=new Map();
  for(let i=0;i<=et&&i<plano.etapas.length;i++)for(const c of plano.etapas[i].cel){const [x,y,z]=celMundo(c);if(dentro(x,y,z))alvo.set(idx(x,y,z),c[3]);}
  return alvo;
}
let alvoAtual=new Map(),totalEtapa=0;
function calcular(){
  pendentes=[];mapaPend=new Map();
  if(!plano)return;
  alvoAtual=montarAlvo();
  for(const [i,id] of alvoAtual)if(mundo[i]!==id){
    const x=i%W,z=Math.floor(i/W)%D,y=Math.floor(i/(W*D)),q={i,x,y,z,id};pendentes.push(q);mapaPend.set(i,q);
  }
  totalEtapa=Math.max(1,plano.etapas[Math.min(et,plano.etapas.length-1)].cel.length);
}
const fantasmas=[];
function desenharFantasmas(){
  fantasmas.splice(0).forEach(o=>{cena.remove(o);o.geometry.dispose();});
  if(!plano)return;
  const g=novoBalde(),c=novoBalde(),br=novoBalde();
  let lista=pendentes;
  if(previa){const t=new Map();for(const e of plano.etapas)for(const cel of e.cel){const [x,y,z]=celMundo(cel);if(dentro(x,y,z))t.set(idx(x,y,z),{x,y,z,id:cel[3]});}lista=[...t.values()];}
  const escondido=!previa&&dif===2&&performance.now()>espiar;
  const raio=alto?999:dif===2&&escondido?12:60;
  for(const q of lista){
    if(!previa&&Math.hypot(q.x-p.x,q.z-p.z)>raio)continue;
    const i=INFO[q.id];
    if(q.id===0){if(!previa)caixas(c,[[-.02,-.02,-.02,1.02,1.02,1.02]],q.x,q.y,q.z,'branco',null,1);continue;}
    if(previa&&mundo[idx(q.x,q.y,q.z)]===q.id)continue;
    if(escondido){caixas(br,[[.06,.06,.06,.94,.94,.94]],q.x,q.y,q.z,'branco',null,1);continue;}
    if(i.cruz)cruz(g,q.x,q.y,q.z,i.k);
    else if(i.forma)caixas(g,i.forma,q.x,q.y,q.z,i.k,i.topo,1);
    else caixas(g,[q.y<G?[.02,.02,.02,.98,1.04,.98]:[.06,.06,.06,.94,.94,.94]],q.x,q.y,q.z,i.k,null,1);
  }
  malha(g,MAT.fantasma,fantasmas);malha(c,MAT.cavar,fantasmas);malha(br,MAT.branco,fantasmas);
  fantasmas.forEach(o=>o.renderOrder=5);
}
let pedirFantasmas=false;

/* contorno do terreno com a medida */
const marcos=[];
function texto(txt,cor='#fff'){
  const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');
  g.font='bold 40px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.strokeStyle='#000c';g.strokeText(txt,128,32);g.fillStyle=cor;g.fillText(txt,128,32);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,fog:false}));s.scale.set(6,1.5,1);s.renderOrder=9;return s;
}
function desenharArea(){
  marcos.splice(0).forEach(o=>cena.remove(o));
  if(!area)return;
  const {x0,z0,N}=area,y=G+.06,m=new THREE.MeshBasicMaterial({color:'#ffe14a'});
  for(const [x,z,w,d] of [[x0+N/2,z0,N,.18],[x0+N/2,z0+N,N,.18],[x0,z0+N/2,.18,N],[x0+N,z0+N/2,.18,N]]){
    const o=new THREE.Mesh(new THREE.BoxGeometry(w,.08,d),m);o.position.set(x,y,z);cena.add(o);marcos.push(o);}
  for(const [x,z] of [[x0+N/2,z0-1],[x0-2,z0+N/2]]){const s=texto(`${N} blocos`,'#ffe14a');s.position.set(x,G+3,z);s.visible=!terminou;cena.add(s);marcos.push(s);}
}

/* moradores e bichos chegam quando a parte deles fica pronta */
const vivos=[],texturas={},planoQ=new THREE.PlaneGeometry(1,1).translate(0,.5,0);
async function sprite(k,x,y,z,alt){
  if(!texturas[k]){const im=await carregar(ARTE[k]);if(!im)return;const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;texturas[k]=t;}
  const im=texturas[k].image,s=new THREE.Mesh(planoQ,new THREE.MeshBasicMaterial({map:texturas[k],alphaTest:.35,side:THREE.DoubleSide}));
  s.scale.set(alt*im.width/im.height,alt,1);s.position.set(x,y,z);cena.add(s);return s;
}
async function morar(){
  vivos.splice(0).forEach(v=>v.s&&cena.remove(v.s));
  if(!plano||!terminou)return;
  const vez=plano,gente=['artesa','pesc',101,103,105];
  const lista=[...plano.marcos.bichos.map(([k,x,z,a])=>[k,x,z,a,1]),...plano.marcos.gente.map(([x,z],i)=>[gente[i%4],x,z,1.8,0]),[105,(plano.N>>1)+1,(plano.N>>1)+3,1.2,1]];
  for(const [k,x,z,a,anda] of lista){
    const s=await sprite(k,area.x0+x+.5,G,area.z0+z+.5,a);if(!s)continue;if(vez!==plano){cena.remove(s);return;}
    vivos.push({k,s,x:s.position.x,z:s.position.z,anda,f:x+z});
  }
}

/* ---------- colocar e cavar ---------- */
function mudar(x,y,z,v){
  if(!dentro(x,y,z))return;
  mundo[idx(x,y,z)]=v;edicoes[idx(x,y,z)]=v;sujar(x,z);
}
const raio=new THREE.Vector3();
function mirar(tela){
  cam.getWorldDirection(raio);
  if(tela)raio.set(tela.x/innerWidth*2-1,1-tela.y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();
  let ant=null,ultimo='';const alcance=alto?220:9;
  for(let t=0;t<alcance;t+=.05){
    const x=Math.floor(cam.position.x+raio.x*t),y=Math.floor(cam.position.y+raio.y*t),z=Math.floor(cam.position.z+raio.z*t),k=x+','+y+','+z;
    if(k===ultimo)continue;ultimo=k;
    const pend=dentro(x,y,z)?mapaPend.get(idx(x,y,z)):null,v=ler(x,y,z);
    if(pend&&!previa)return {c:[x,y,z],v,ant,pend};
    if(v&&v!==7)return {c:[x,y,z],v,ant};
    ant=[x,y,z];
  }
  return null;
}
function vizinhos(q,n,serve){   // junta blocos-alvo iguais e próximos, a partir do que foi tocado
  const fila=[q],visto=new Set([q.i]);
  for(let a=0;a<fila.length&&fila.length<n;a++){const o=fila[a];
    for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0],[1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1]]){
      const j=idx(o.x+dx,o.y+dy,o.z+dz),r=mapaPend.get(j);
      if(r&&!visto.has(j)&&serve(r)&&fila.length<n){visto.add(j);fila.push(r);}
    }
  }
  return fila;
}
const dentroDoCorpo=(x,y,z)=>INFO[ler(x,y,z)]?.solido&&x+1>p.x-.3&&x<p.x+.3&&y+1>p.y&&y<p.y+1.7&&z+1>p.z-.3&&z<p.z+.3;
let lotes=0;
function aplicar(lista){
  let sobe=false;
  for(const q of lista){mudar(q.x,q.y,q.z,q.id);if(dentroDoCorpo(q.x,q.y,q.z))sobe=true;mapaPend.delete(q.i);}
  pendentes=pendentes.filter(q=>mapaPend.has(q.i));
  if(sobe)while(bate(p.x,p.y,p.z)&&p.y<H-2)p.y+=.5;
  pedirFantasmas=true;somDoBloco(lista[0].id||1,lista[0].id===0);
  salvar();barra();painelEtapa();
  if(!pendentes.length)setTimeout(avancar,350);
}
const guiado=()=>!!plano&&!terminou;
// o bloco que falta mais perto (o mesmo que a seta mostra)
function maisPerto(){let m=null,d=1e9;
  const cavas=pendentes.filter(q=>!q.id),daMao=pendentes.filter(q=>q.id&&raizDe(q.id)===raizDe(sel));
  for(const q of cavas.length?cavas:daMao.length?daMao:pendentes){const k=Math.hypot(q.x+.5-p.x,q.z+.5-p.z)+Math.abs(q.y-p.y)*.5;if(k<d){d=k;m=q;}}return m;}
// atrás de parede ou telhado não dá para mirar: de perto, o toque vale para esse bloco, sem quebrar nada
function escondido(){
  const q=maisPerto();if(!q||previa)return null;
  const o=cam.position,dx=q.x+.5-o.x,dy=q.y+.5-o.y,dz=q.z+.5-o.z,d=Math.hypot(dx,dy,dz);
  if(d>8)return null;
  for(let t=.1;t<d;t+=.1){
    const x=Math.floor(o.x+dx*t/d),y=Math.floor(o.y+dy*t/d),z=Math.floor(o.z+dz*t/d);
    if(x===q.x&&y===q.y&&z===q.z)break;
    const v=ler(x,y,z);if(v&&v!==7)return q;
  }
  return null;
}
function recusar(a){   // toque no lugar errado: nada muda, só explica
  tocar('erro',.4);
  const q=a.pend;
  aviso(q?`Aqui não é para cavar. Escolha ${INFO[q.id].n} e toque em Colocar.`
    :dif===2?'Aí não. Toque em Ir à peça e depois em Colocar.'
    :pendentes.some(x=>x.id===0)?'Aí não. Mexa só nos blocos marcados: cave os VERMELHOS e preencha os transparentes.':'Aí não. Coloque só nos blocos transparentes. A ponta vermelha da seta mostra o mais perto.',3200);
}
function irAtePeca(){
  if(!guiado()||previa){aviso('Nenhuma peça faltando agora.');return;}
  if(alto)sairDeCima();
  const q=maisPerto();if(!q)return;
  if(q.id){sel=raizDe(q.id);barra();}
  const antes=[p.x,p.y,p.z,p.giro,p.incl],cx=q.x+.5,cy=q.y+.5,cz=q.z+.5;
  const olhar=(x,y,z)=>{p.x=x;p.y=y;p.z=z;p.giro=Math.atan2(-(cx-x),-(cz-z));p.incl=Math.atan2(cy-(y+1.55),Math.hypot(cx-x,cz-z));
    cam.position.set(x,y+1.55,z);cam.rotation.set(p.incl,p.giro,0,'YXZ');cam.updateMatrixWorld();};
  let reserva=null,achou=false;
  busca:for(const dist of [3,4,2.2,5])for(const alt of [-1,0,1,-2,2])for(let a=0;a<8;a++){
    const ang=antes[3]+a*Math.PI/4,x=cx+Math.sin(ang)*dist,z=cz+Math.cos(ang)*dist,y=Math.max(G,q.y+alt);
    if(bate(x,y,z))continue;
    olhar(x,y,z);
    if(mirar()?.pend===q){achou=true;break busca;}
    reserva??=[x,y,z];
  }
  if(!achou){if(reserva)olhar(...reserva);else{[p.x,p.y,p.z,p.giro,p.incl]=antes;return aviso('Voe um pouco mais alto e tente de novo.');}}
  p.vy=0;if(!voando)voar();
  aviso(q.id?`Pronto! Toque em Colocar: ${INFO[q.id].n}.`:'Pronto! Toque em Cavar.',3500);
  salvar();
}
function colocar(tela){
  const a=mirar(tela);if(!a)return;
  const q=a.pend||(guiado()?escondido():null);
  if(!q&&guiado())return recusar(a);
  if(q){
    if(q.id===0)return cavar(tela);
    if(dif>0&&raizDe(q.id)!==raizDe(sel)){tocar('erro',.4);return aviso(`Aqui vai: ${INFO[q.id].n}. Escolha na barra de baixo.`);}
    const grupo=vizinhos(q,LOTE[dif],r=>r.id!==0&&raizDe(r.id)===raizDe(q.id));
    if(q.id===151){for(const dy of [1,-1]){const r=mapaPend.get(idx(q.x,q.y+dy,q.z));if(r&&r.id===151&&!grupo.includes(r))grupo.push(r);}}
    sel=raizDe(q.id);barra();return aplicar(grupo);
  }
  if(!a.ant||previa)return;
  const [x,y,z]=a.ant;if(!dentro(x,y,z)||y>=H-1)return;
  let v=sel;if(ehEscada(v))v=raizDe(v)+((Math.round(p.giro/(Math.PI/2))%4)+4)%4;
  mudar(x,y,z,v);if(dentroDoCorpo(x,y,z)){mudar(x,y,z,0);return;}
  somDoBloco(v);posEdicao();
}
function cavar(tela){
  const a=mirar(tela);if(!a)return;
  if(a.pend&&a.pend.id===0)return aplicar(vizinhos(a.pend,LOTE[dif],r=>r.id===0));
  if(guiado()){const e=escondido();return e&&e.id===0?aplicar(vizinhos(e,LOTE[dif],r=>r.id===0)):recusar(a);}
  const [x,y,z]=a.c;if(!a.v||y<1)return;
  mudar(x,y,z,0);
  if(y<G-1&&[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]].some(([dx,dy,dz])=>ler(x+dx,y+dy,z+dz)===7))mudar(x,y,z,7);
  somDoBloco(a.v,true);posEdicao();
}
function posEdicao(){if(plano){calcular();pedirFantasmas=true;painelEtapa();if(!pendentes.length&&!terminou)setTimeout(avancar,350);}salvar();}
function avancar(){
  if(!plano||terminou)return;
  calcular();if(pendentes.length){pedirFantasmas=true;return painelEtapa();}
  if(et<plano.etapas.length-1){
    const feita=plano.etapas[et].titulo;et++;calcular();salvar(true);tocar('acerto');setTimeout(()=>tocar('etapa'),500);
    if(!pendentes.length)return avancar();
    sel=escolherPrimeiro();barra();painelEtapa();pedirFantasmas=true;festa(12);
    aviso(`✅ ${feita}! Próxima: ${plano.etapas[et].titulo}`,4500);
  }else{
    terminou=true;salvar(true);tocar('medalha');setTimeout(()=>tocar('latido'),1800);festa(140);morar();barra();botoes();painelEtapa();desenharArea();pedirFantasmas=true;
    mostrar(`<h2>🎉 Obra concluída!</h2><p>Você construiu <b>${PROJETOS[proj].nome}</b> no nível <b>${NIVEL[dif]}</b>. Os moradores estão chegando.</p><p>Agora é a sua vez de imaginar: continue neste mesmo terreno e acrescente o que quiser, ou escolha outro projeto.</p>`,
      [['Continuar criando aqui',fechar],['Ver a obra de cima',()=>{fechar();verDeCima();}],['Outro projeto',menu],['Criar do zero (modo livre)',()=>abrir(null)]]);
  }
}
const materiaisEtapa=()=>{const m=new Map();for(const q of pendentes)if(q.id){const r=raizDe(q.id);m.set(r,(m.get(r)||0)+1);}return [...m].sort((a,b)=>b[1]-a[1]);};
const escolherPrimeiro=()=>materiaisEtapa()[0]?.[0]??sel;

/* ---------- fogos ---------- */
const faiscas=[],cuboF=new THREE.BoxGeometry(.25,.25,.25),matF=['#ff5a4a','#ffd23e','#4ad06a','#4ab0ff','#e06aff'].map(c=>new THREE.MeshBasicMaterial({color:c,fog:false}));
function festa(n){
  for(let i=0;i<n;i++){
    const grupo=i/28|0,o=new THREE.Mesh(cuboF,matF[(grupo+i)%5]);
    const ox=p.x-Math.sin(p.giro)*10+(grupo%3-1)*7,oz=p.z-Math.cos(p.giro)*10+(grupo%2)*5;
    o.position.set(ox,p.y+5+(grupo%4),oz);cena.add(o);
    const a=Math.random()*6.28,b=Math.random()*3.14,v=3+Math.random()*4;
    faiscas.push({o,vx:Math.cos(a)*Math.sin(b)*v,vy:Math.cos(b)*v,vz:Math.sin(a)*Math.sin(b)*v,t:1.6+Math.random()});
  }
}
function moverFestas(dt){
  for(let i=faiscas.length-1;i>=0;i--){const f=faiscas[i];f.t-=dt;f.vy-=5*dt;f.o.position.x+=f.vx*dt;f.o.position.y+=f.vy*dt;f.o.position.z+=f.vz*dt;
    if(f.t<0){cena.remove(f.o);faiscas.splice(i,1);}}
}

/* ---------- telas ---------- */
function mostrar(html,botoes){
  const cx=$('caixa');cx.innerHTML=html;
  for(const [r,f] of botoes)botao(r,f);
  $('painel').style.display='flex';cx.scrollTop=0;document.exitPointerLock?.();
}
function botao(r,f,onde){const b=document.createElement('button');b.innerHTML=r;b.onclick=()=>{ligarSom();tocar('clique',.4);f();};(onde||$('caixa')).appendChild(b);return b;}
const fechar=()=>$('painel').style.display='none';
const aberto=()=>$('painel').style.display==='flex';
let relAviso;
function aviso(t,ms=2600){const a=$('aviso');a.textContent=t;a.style.display='block';clearTimeout(relAviso);relAviso=setTimeout(()=>a.style.display='none',ms);}
function progressoDe(pr,d){const s=ler_(`bbObra:${pr}:${d}`,null);if(!s)return '';const n=PROJETOS[pr].fn(d).etapas.length;return ` · etapa ${Math.min(s.et+1,n)}/${n}`;}
function menu(){
  salvar(true);
  mostrar('<h1>Construtor de Beberibe</h1><p>Escolha o que construir. Blocos transparentes mostram onde <b>colocar</b>; blocos vermelhos mostram onde <b>cavar</b>.</p><div class="cartoes"></div>',[]);
  const g=$('caixa').querySelector('.cartoes');
  for(const [k,pr] of Object.entries(PROJETOS))botao(`<b>${pr.nome}</b><small>${pr.texto}</small>`,()=>niveis(k),g);
  botao('<b>Construir livre</b><small>Mundo inteiro e todos os blocos: use a imaginação.</small>',()=>abrir(null),g);
  botao('Como jogar',ajuda);botao('Voltar ao Beberibe em Blocos',()=>{location.href='index.html';});
  $('caixa').insertAdjacentHTML('beforeend','<p class="cred">Criador: Prof. Carlos Tavares</p>');
}
function niveis(k){
  const pr=PROJETOS[k];
  mostrar(`<h2>${pr.nome}</h2><p>${pr.texto}</p><div class="cartoes"></div>`,[]);
  const g=$('caixa').querySelector('.cartoes');
  const dicas=['O bloco certo vai sozinho para a mão. Cada toque constrói até 12.','Você escolhe o bloco certo. Cada toque constrói até 6.','Modelo grande. A planta fica branca: toque em Espiar para ver. Até 3 por toque.'];
  for(let d=0;d<3;d++){const pl=pr.fn(d);
    botao(`<b>${NIVEL[d]}</b><small>${pl.N}×${pl.N} · ${pl.etapas.length} etapas${progressoDe(k,d)}<br>${dicas[d]}</small>`,()=>abrir(k,d),g);}
  for(let d=0;d<3;d++)if(ler_(`bbObra:${k}:${d}`,null))botao(`Recomeçar o ${NIVEL[d]}`,()=>mostrar('<p>Apagar esta obra e começar de novo?</p>',[['Sim, apagar',()=>{if(proj===k&&dif===d)jogando=false;localStorage.removeItem(`bbObra:${k}:${d}`);abrir(k,d);}],['Não',()=>niveis(k)]]));
  botao('Voltar',menu);
}
function volume(){
  mostrar('<h2>Volume</h2>',[]);
  for(const [rot,k] of [['Música','musica'],['Efeitos e água','efeitos']]){
    const d=document.createElement('label');d.style.cssText='display:block;margin:10px 0;font-weight:700';
    d.innerHTML=`${rot}: <b>${Math.round(vol[k]*100)}%</b><input type="range" min="0" max="1" step="0.05" value="${vol[k]}" style="display:block;width:100%">`;
    d.lastElementChild.oninput=e=>{vol[k]=+e.target.value;d.querySelector('b').textContent=Math.round(vol[k]*100)+'%';ligarSom();aplicarVol();};$('caixa').appendChild(d);
  }
  botao(mudo?'🔇 Ligar o som':'🔊 Desligar o som',()=>{alternarSom();volume();});
  botao('Voltar ao jogo',fechar);
}
function alternarSom(){mudo=!mudo;try{localStorage.setItem('bbObraMudo',mudo?'1':'0');}catch{}ligarSom();if(geral)geral.gain.value=mudo?0:1;$('som').textContent=mudo?'🔇':'🔊';}
function ajuda(){
  mostrar('<h2>Como jogar</h2><p><b>Celular:</b> alavanca para andar · arraste para olhar · toque para colocar · segure para cavar.<br><b>Computador:</b> clique para prender o mouse · W A S D andar · botão esquerdo cava · direito coloca · Espaço pula · F voar · Shift desce · 1 a 9 escolhe o bloco · T ver de cima · Esc solta o mouse.</p><p>Durante a obra guiada, só é possível cavar nos blocos vermelhos e colocar nos transparentes. Depois de concluída, e no modo livre, você constrói como quiser.</p><p><b>Planta:</b> visão de cima do terreno. <b>Modelo:</b> mostra a obra pronta em transparente antes de começar. A seta no alto indica o bloco que falta mais perto.</p>',[['Voltar',menu]]);
}
function passos(cav){
  const l=[],mat=materiaisEtapa()[0]?.[0],botao=celular?'toque em':'clique no botão';
  if(cav){
    l.push('Siga a seta até o <b>quadrado amarelo</b>, no bloco <b>VERMELHO</b>.');
    l.push(celular?'Aponte a cruz <b>+</b> para ele e toque em <b>Cavar</b>.':'Aponte a cruz <b>+</b> para ele e clique com o <b>botão esquerdo</b> (ou em Cavar).');
  }else if(mat!==undefined){
    l.push(dif===0?`O bloco <b>${INFO[mat].n}</b> já está na sua mão.`:`Na barra de baixo, escolha <b>${INFO[mat].n}</b>.`);
    l.push('Siga a seta até o <b>quadrado amarelo</b>: é o lugar do bloco, e aparece através das paredes.');
    l.push(celular?'Aponte a cruz <b>+</b> para ele e toque em <b>Colocar</b>.':'Aponte a cruz <b>+</b> para ele e clique com o <b>botão direito</b> (ou em Colocar).');
  }
    return l.map(t=>`<li>${t}</li>`).join('');
}
function painelEtapa(){
  const c=$('etapa');
  if(!plano){c.innerHTML='<b>Construir livre</b><small>Use a imaginação: escolha blocos em <b>Blocos</b> e crie o que quiser.</small>';c.style.display='block';return;}
  c.style.display='block';
  if(terminou){c.innerHTML=`<b>🏆 ${PROJETOS[proj].nome} concluída</b><small>Continue criando do seu jeito.</small>`;return;}
  const e=plano.etapas[et],falta=pendentes.length,feito=Math.max(0,Math.min(100,Math.round(100*(1-falta/totalEtapa))));
  const cav=pendentes.filter(q=>q.id===0).length;
  c.innerHTML=`<b>Etapa ${et+1}/${plano.etapas.length}: ${e.titulo}</b><i><u style="width:${feito}%"></u></i><small class="dica">${e.dica}</small><ol class="passos">${passos(cav)}</ol><small><b>Faltam ${falta} peças nesta etapa.</b>${falta<=POUCAS?' Todas estão marcadas em laranja.':''} Perdido? Toque em <b>Ir à peça</b>${celular?'':' (tecla G)'}.</small><div class="mats">${cav?`<span class="cv">Cavar ${cav}</span>`:''}${materiaisEtapa().slice(0,6).map(([id,n])=>`<span><img src="${icone[id]}" alt="">${INFO[id].n} ${n}</span>`).join('')}</div>`;
}
function idsBarra(){
  if(plano&&!terminou){const m=materiaisEtapa().map(a=>a[0]);return m.length?m.slice(0,9):[sel];}
  const base=livreMat.length?livreMat:[6,14,16,38,8,10,19,18,103];
  return base.slice(0,9);
}
function barra(){
  const ids=idsBarra();if(!ids.map(raizDe).includes(raizDe(sel)))sel=ids[0];
  const el=$('barra');el.innerHTML='';
  for(const id of ids){const b=document.createElement('button');b.className=raizDe(id)===raizDe(sel)?'sel':'';b.title=INFO[id].n;b.innerHTML=`<img src="${icone[id]}" alt="${INFO[id].n}">`;
    b.onclick=()=>{sel=id;barra();aviso(INFO[id].n,1200);};el.appendChild(b);}
}
function inventario(){
  mostrar(`<h2>Todos os blocos</h2><p>Toque para pôr na mão.</p><div class="grade"></div>`,[]);
  const g=$('caixa').querySelector('.grade');
  for(const id of Object.keys(INFO).map(Number).filter(i=>raizDe(i)===i))
    botao(`<img src="${icone[id]}" alt=""><small>${INFO[id].n}</small>`,()=>{sel=id;livreMat=[id,...idsBarraLivre().filter(a=>a!==id)].slice(0,9);barra();fechar();salvar();},g);
  botao('Fechar',fechar);
}
const idsBarraLivre=()=>livreMat.length?livreMat:[6,14,16,38,8,10,19,18,103];

/* ---------- abrir um projeto ---------- */
async function abrir(k,d=1){
  salvar(true);jogando=false;
  mostrar('<h2>Preparando o terreno…</h2>',[]);
  await new Promise(r=>setTimeout(r,40));
  proj=k;dif=d;plano=k?PROJETOS[k].fn(d):null;
  const N=plano?plano.N:56;
  area=plano?{x0:128-(N>>1),z0:128-(N>>1),N}:null;
  const s=ler_(chave(),null);
  gerarMundo(area);
  if(plano){   // o mato, os tocos e os buracos do canteiro entram na primeira etapa
    const serv=[];
    for(let x=0;x<N;x++)for(let z=0;z<N;z++){
      for(let y=0;y<2;y++)if(ler(area.x0+x,G+y,area.z0+z))serv.push([x,y,z,0]);
      if(!ler(area.x0+x,G-1,area.z0+z))serv.push([x,-1,z,6]);
    }
    plano.etapas[0].cel.unshift(...serv);
  }
  edicoes=s?.edicoes||{};et=s?.et||0;
  if(plano&&!s?.fim&&et<plano.etapas.length-1){const alvo=montarAlvo();for(const i of Object.keys(edicoes))if(!alvo.has(+i))delete edicoes[i];}
  for(const [i,v] of Object.entries(edicoes))mundo[i]=v;
  livreMat=(s?.livreMat||[]).filter(i=>INFO[i]);terminou=false;previa=false;alto=null;voando=false;$('alto').style.display='none';
  const ini=s?.p||[128.5,G,plano?area.z0+N+5.5:150.5,0,-.22];
  [p.x,p.y,p.z,p.giro,p.incl]=ini;p.vy=0;
  limparPedacos();calcular();$('voar').classList.remove('sel');
  if(plano){while(!pendentes.length&&et<plano.etapas.length-1){et++;calcular();}terminou=!!s?.fim||!pendentes.length;sel=escolherPrimeiro();}
  jogando=true;desenharArea();atualizarPedacos(celular?40:90);morar();barra();painelEtapa();
  document.body.classList.toggle('guiado',!!plano);botoes();
  if(plano&&!s){
    mostrar(`<h2>${PROJETOS[k].nome} · ${NIVEL[d]}</h2><p>Primeiro prepare o terreno: a linha amarela marca a área de <b>${N}×${N}</b> blocos. São ${plano.etapas.length} etapas, uma de cada vez.</p><p style="text-align:left">1. A <b>seta</b> mostra o bloco que falta mais perto: siga a ponta vermelha.<br>2. Bloco <b>VERMELHO</b>: aponte a cruz <b>+</b> e use <b>Cavar</b>.<br>3. Bloco <b>transparente</b>: escolha o material na barra de baixo e use <b>Colocar</b>.<br>4. Tocar no lugar errado não quebra nada.</p>`,
      [['Começar a obra',fechar],['Ver a área de cima',()=>{fechar();verDeCima();}],['Ver o modelo pronto',()=>{fechar();verModelo(true);}]]);
  }else{fechar();if(plano&&!terminou)aviso('Obra retomada de onde você parou.');}
  pedirFantasmas=true;
}

/* ---------- ver de cima e modelo ---------- */
function verDeCima(){
  const N=area?.N||56;alto={x:area?area.x0+N/2:p.x,z:area?area.z0+N/2:p.z,h:N*1.05+8,giro:0,incl:-1.25};
  $('alto').style.display='flex';document.body.classList.add('dealto');pedirFantasmas=true;
}
function sairDeCima(){alto=null;$('alto').style.display='none';document.body.classList.remove('dealto');if(previa)verModelo(false);pedirFantasmas=true;}
function verModelo(liga){
  if(!plano)return;previa=liga;$('modelo').classList.toggle('sel',liga);
  if(liga){if(!alto)verDeCima();alto.incl=-.75;alto.h=plano.N*.95+10;aviso('Modelo pronto em transparente. Gire e aproxime; toque em Voltar para construir.',5000);}
  else if(alto)sairDeCima();
  pedirFantasmas=true;
}
function botoes(){
  $('modelo').style.display=$('espiar').style.display=plano?'':'none';
  $('espiar').style.display=plano&&dif===2?'':'none';
  $('blocos').style.display=plano&&!terminou?'none':'';
}

/* ---------- controles ---------- */
const tecla={},eixo={x:0,y:0};
const MAPA={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'el',KeyD:'er',ArrowLeft:'l',ArrowRight:'r',Space:'j',ShiftLeft:'c',ShiftRight:'c'};
let ultPulo=0;
function toquePulo(e){const t=e?.timeStamp??performance.now();if(t-ultPulo<350){ultPulo=0;voar();}else ultPulo=t;}
function voar(){voando=!voando;p.vy=0;$('voar').classList.toggle('sel',voando);aviso(voando?'Voando. Subir: Espaço ou Pular. Descer: Shift ou Descer. Pousar: Backspace ou Voar.':'Pousando.');}
addEventListener('keydown',e=>{
  if(aberto()){if(e.code==='Escape'&&jogando)fechar();return;}
  if(MAPA[e.code]){tecla[MAPA[e.code]]=true;e.preventDefault();}
  if(e.code==='Backspace')e.preventDefault();
  if(e.repeat)return;
  if(e.code==='Space')toquePulo(e);
  if(e.code==='KeyF'||e.code==='Backspace')voar();
  if(e.code==='KeyT')alto?sairDeCima():verDeCima();
  if(e.code==='KeyG')irAtePeca();
  if(/^Digit[1-9]$/.test(e.code)){const id=idsBarra()[+e.code[5]-1];if(id){sel=id;barra();}}
});
addEventListener('keyup',e=>{if(MAPA[e.code])tecla[MAPA[e.code]]=false;});
addEventListener('blur',()=>{for(const k in tecla)tecla[k]=false;});
function segurar(el,k){
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);tecla[k]=true;});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,()=>tecla[k]=false);
}
segurar($('pular'),'j');segurar($('descer'),'c');
function repetir(el,f){let t=0;el.addEventListener('pointerdown',e=>{e.preventDefault();ligarSom();f();clearInterval(t);t=setInterval(f,280);});for(const ev of ['pointerup','pointercancel','pointerleave'])el.addEventListener(ev,()=>clearInterval(t));}
repetir($('bcavar'),()=>{if(!aberto())cavar();});repetir($('bcolocar'),()=>{if(!aberto())colocar();});
const joy=$('joy'),pino=$('pino');let dedo=null;
function mover(e){const r=joy.getBoundingClientRect(),m=r.width/2;let x=(e.clientX-r.left-m)/(m*.7),y=(e.clientY-r.top-m)/(m*.7);const n=Math.hypot(x,y);if(n>1){x/=n;y/=n;}
  eixo.x=n<.18?0:x;eixo.y=n<.18?0:y;pino.style.transform=`translate(${x*m*.55}px,${y*m*.55}px)`;}
joy.addEventListener('pointerdown',e=>{e.preventDefault();dedo=e.pointerId;joy.setPointerCapture(dedo);mover(e);});
joy.addEventListener('pointermove',e=>{if(e.pointerId===dedo)mover(e);});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(ev,()=>{dedo=null;eixo.x=eixo.y=0;pino.style.transform='';});
const tela=render.domElement;let toque=null,repete=0;
const girar=(dx,dy,k)=>{if(alto){alto.giro-=dx*.006;alto.incl=Math.max(-1.55,Math.min(-.35,alto.incl-dy*.005));}else{p.giro-=dx*k;p.incl=Math.max(-1.55,Math.min(1.55,p.incl-dy*k));}};
const preso=()=>document.pointerLockElement===tela;
const parar=()=>{clearInterval(repete);repete=0;};
for(const ev of ['pointerup','blur','pointercancel'])addEventListener(ev,parar);
tela.addEventListener('contextmenu',e=>e.preventDefault());
tela.addEventListener('pointerdown',e=>{
  if(aberto())return;
  if(e.pointerType==='mouse'&&!alto){
    if(!preso()){try{tela.requestPointerLock()?.catch?.(()=>{});}catch{}}
    else{const f=e.button===2?colocar:cavar;f();parar();repete=setInterval(()=>preso()&&!aberto()?f():parar(),300);return;}
  }
  if(toque){clearTimeout(toque.t);clearInterval(toque.r);}
  const d={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,ini:performance.now(),andou:false,quebrou:false,mouse:e.pointerType==='mouse'};
  if(!d.mouse)d.t=setTimeout(()=>{if(!d.andou){d.quebrou=true;cavar(d);d.r=setInterval(()=>cavar(d),350);}},330);
  toque=d;tela.setPointerCapture?.(e.pointerId);
});
tela.addEventListener('pointermove',e=>{
  if(preso()||!toque||toque.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-toque.x0,e.clientY-toque.y0)>12&&!toque.quebrou){toque.andou=true;clearTimeout(toque.t);}
  girar(e.clientX-toque.x,e.clientY-toque.y,toque.mouse?.0055:.0072);toque.x=e.clientX;toque.y=e.clientY;
});
const largar=e=>{
  if(!toque||toque.id!==e.pointerId)return;clearTimeout(toque.t);clearInterval(toque.r);
  if(e.type==='pointerup'&&!toque.andou&&!toque.quebrou&&performance.now()-toque.ini<330&&!previa){if(!toque.mouse)colocar(toque);else if(alto)e.button===2?colocar(toque):cavar(toque);}
  toque=null;
};
tela.addEventListener('pointerup',largar);tela.addEventListener('pointercancel',largar);
document.addEventListener('mousemove',e=>{if(preso()&&!aberto())girar(e.movementX,e.movementY,.0025);});
addEventListener('wheel',e=>{if(aberto())return;if(alto){alto.h=Math.max(12,Math.min(150,alto.h*(e.deltaY>0?1.12:.9)));return;}
  const ids=idsBarra();sel=ids[(ids.map(raizDe).indexOf(raizDe(sel))+(e.deltaY>0?1:-1)+ids.length)%ids.length];barra();});
$('mais').onclick=()=>alto.h=Math.max(12,alto.h*.8);$('menos').onclick=()=>alto.h=Math.min(150,alto.h*1.25);$('voltar').onclick=sairDeCima;
$('projetos').onclick=menu;
$('planta').onclick=()=>alto?sairDeCima():verDeCima();
$('modelo').onclick=()=>verModelo(!previa);
$('espiar').onclick=()=>{espiar=performance.now()+6000;pedirFantasmas=true;setTimeout(()=>pedirFantasmas=true,6100);aviso('Planta colorida por 6 segundos.');};
$('voar').onclick=voar;
$('ir').onclick=()=>{ligarSom();irAtePeca();};
$('pular').addEventListener('pointerdown',toquePulo);
if(!document.documentElement.requestFullscreen)$('cheia').remove();
else $('cheia').onclick=()=>(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});
$('noite').onclick=()=>{noite=!noite;$('noite').classList.toggle('sel',noite);
  hemi.intensity=noite?.55:2.3;sol.intensity=noite?.15:1.25;cena.background.set(noite?'#0c1430':'#9fd6f7');cena.fog.color.set(noite?'#101a38':'#cde9f8');
  MAT.fantasma.opacity=noite?.6:.5;};
$('blocos').onclick=inventario;
$('som').onclick=()=>{ligarSom();if(jogando)volume();else alternarSom();};
$('som').textContent=mudo?'🔇':'🔊';
$('etapa').onclick=()=>$('etapa').classList.toggle('curto');
addEventListener('pagehide',()=>salvar(true));

/* ---------- física ---------- */
function bate(x,y,z){
  for(let i=Math.floor(x-.3);i<=Math.floor(x+.3);i++)
   for(let j=Math.floor(y)-1;j<=Math.floor(y+1.7);j++)
    for(let k=Math.floor(z-.3);k<=Math.floor(z+.3);k++){
      if(i<0||i>=W||k<0||k>=D||j<0)return true;
      const id=ler(i,j,k);if(!id)continue;const o=INFO[id];if(!o?.solido)continue;
      if(o.porta)continue;
      for(const [a,b,c,d,e,f] of o.forma?o.col:[[0,0,0,1,1,1]])
        if(x+.3>i+a&&x-.3<i+d&&y+1.7>j+b&&y<j+e&&z+.3>k+c&&z-.3<k+f)return true;
    }
  return false;
}
function passo(dt){
  const zona=v=>Math.abs(v)<.2?0:v;
  const frente=(tecla.f?1:0)-(tecla.b?1:0)-zona(eixo.y),lado=(tecla.er?1:0)-(tecla.el?1:0)+zona(eixo.x);
  p.giro-=((tecla.r?1:0)-(tecla.l?1:0))*1.9*dt;
  const n=Math.max(1,Math.hypot(frente,lado)),v=(voando?11:5)*dt/n;
  const dx=(-Math.sin(p.giro)*frente+Math.cos(p.giro)*lado)*v,dz=(-Math.cos(p.giro)*frente-Math.sin(p.giro)*lado)*v;
  const naAgua=ler(Math.floor(p.x),Math.floor(p.y+.4),Math.floor(p.z))===7;
  const anda=(ax,az)=>{
    if(!bate(p.x+ax,p.y,p.z+az)){p.x+=ax;p.z+=az;return;}
    if((p.chao||naAgua)&&!voando&&!bate(p.x+ax,p.y+1.05,p.z+az)&&!bate(p.x,p.y+1.05,p.z)){p.y+=1.05;p.x+=ax;p.z+=az;}  // sobe degrau
  };
  if(dx)anda(dx,0);if(dz)anda(0,dz);
  if(voando)p.vy=(tecla.j?7:0)-(tecla.c?7:0);
  else{if(tecla.j&&(p.chao||naAgua)){if(p.chao&&!naAgua)tocar('pulo',.5);p.vy=naAgua?4:7.8;}p.vy=Math.max(p.vy-(naAgua&&p.vy<=0?7:22)*dt,naAgua?-2:-20);}
  ambiente(dt,!!(frente||lado));
  p.chao=false;
  const ny=Math.max(1,Math.min(H+6,p.y+p.vy*dt));
  if(!bate(p.x,ny,p.z))p.y=ny;else{if(p.vy<-11)tocar('queda',.6);if(p.vy<0){p.chao=true;p.y=Math.floor(p.y*2+.02)/2;}p.vy=0;}
}
function rumo(){
  for(const s of marcos)if(s.isSprite)s.visible=!terminou&&(!!alto||(et===0&&s.position.distanceTo(cam.position)>18));
  const el=$('rumo');
  if(!plano||terminou||!pendentes.length||alto){el.style.display='none';return;}
  const m=maisPerto(),d=Math.hypot(m.x+.5-p.x,m.z+.5-p.z)+Math.abs(m.y-p.y)*.5;
  const ang=Math.atan2(-(m.x+.5-p.x),-(m.z+.5-p.z))-p.giro;
  el.style.display='flex';el.firstElementChild.style.transform=`rotate(${-ang}rad)`;
  el.lastElementChild.textContent=`${m.id?INFO[m.id].n:'Cavar'} · ${Math.round(d)} m${escondido()?` (atrás da parede: toque em ${m.id?'Colocar':'Cavar'})`:m.y-p.y>2?' (no alto: toque em Voar)':''}`;
}
const contorno=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.03,1.03,1.03)),new THREE.LineBasicMaterial({color:'#111'}));cena.add(contorno);
let antes=performance.now(),lento=0;
// marca do próximo bloco: aparece mesmo através de paredes e telhados
const alvoMarca=new THREE.Group();
{const caixa3=new THREE.BoxGeometry(1.08,1.08,1.08),op={depthTest:false,depthWrite:false,transparent:true,fog:false};
const miolo=new THREE.Mesh(caixa3,new THREE.MeshBasicMaterial({...op,color:'#ffd800',opacity:.4})),borda=new THREE.LineSegments(new THREE.EdgesGeometry(caixa3),new THREE.LineBasicMaterial({...op,color:'#fff200'}));
miolo.renderOrder=borda.renderOrder=999;alvoMarca.add(miolo,borda);alvoMarca.visible=false;cena.add(alvoMarca);}
const POUCAS=40;
const restantes=new THREE.InstancedMesh(new THREE.BoxGeometry(.55,.55,.55),new THREE.MeshBasicMaterial({color:'#ffb300',depthTest:false,depthWrite:false,transparent:true,opacity:.75,fog:false}),POUCAS);
restantes.renderOrder=998;restantes.frustumCulled=false;restantes.count=0;cena.add(restantes);
const mat4=new THREE.Matrix4();
function marcarAlvo(t){
  const n=guiado()&&!previa&&pendentes.length<=POUCAS?pendentes.length:0;
  for(let i=0;i<n;i++){const o=pendentes[i];restantes.setMatrixAt(i,mat4.makeTranslation(o.x+.5,o.y+.5,o.z+.5));}
  restantes.count=n;if(n)restantes.instanceMatrix.needsUpdate=true;
  const q=guiado()&&!previa&&!alto?maisPerto():null;$('ir').style.display=guiado()?'':'none';
  alvoMarca.visible=!!q;
  if(q){alvoMarca.position.set(q.x+.5,q.y+.5,q.z+.5);alvoMarca.scale.setScalar(1+.08*Math.sin(t/180));}
}
function laco(t){
  const dt=Math.min(.05,(t-antes)/1000);antes=t;
  if(jogando){
    if(!aberto()&&!alto)passo(dt);
    if(alto&&!aberto()){
      const f=(tecla.f?1:0)-(tecla.b?1:0)-eixo.y,l=(tecla.er?1:0)-(tecla.el?1:0)+eixo.x,v=alto.h*.7*dt;
      alto.x+=(-Math.sin(alto.giro)*f+Math.cos(alto.giro)*l)*v;alto.z+=(-Math.cos(alto.giro)*f-Math.sin(alto.giro)*l)*v;
    }
    if(alto){
      const c=Math.cos(alto.incl),dist=alto.h;
      cam.position.set(alto.x+Math.sin(alto.giro)*c*dist,G-Math.sin(alto.incl)*dist,alto.z+Math.cos(alto.giro)*c*dist);cam.rotation.set(alto.incl,alto.giro,0,'YXZ');
      cena.fog.near=alto.h*2;cena.fog.far=alto.h*5;
    }else{cam.position.set(p.x,p.y+1.55,p.z);cam.rotation.set(p.incl,p.giro,0,'YXZ');cena.fog.near=ALCANCE*.7;cena.fog.far=ALCANCE;}
    cam.updateMatrixWorld();
    marcarAlvo(t);
    atualizarPedacos(alto?8:2);
    if((lento+=dt)>.35){lento=0;rumo();if(plano&&dif===2&&!previa&&!alto)pedirFantasmas=true;}
    if(pedirFantasmas){pedirFantasmas=false;desenharFantasmas();botoes();}
    const a=!aberto()&&!previa?mirar(toque&&!toque.mouse?toque:undefined):null;
    contorno.visible=!!a&&!alto;if(a)contorno.position.set(a.c[0]+.5,a.c[1]+.5,a.c[2]+.5);
    for(const v of vivos){if(v.anda){v.s.position.x=v.x+Math.sin(t/2600+v.f)*.9;v.s.position.z=v.z+Math.cos(t/3100+v.f)*.6;}v.s.rotation.y=Math.atan2(cam.position.x-v.s.position.x,cam.position.z-v.s.position.z);}
    moverFestas(dt);
    render.render(cena,cam);
  }
  requestAnimationFrame(laco);
}
// para testes no console
window.__obra={abrir,menu,mudarNoite(){$('noite').onclick();},get pendentes(){return pendentes},get etapa(){return et},get plano(){return plano},get terminou(){return terminou},
  fazerEtapa(){if(pendentes.length)aplicar([...pendentes]);},p,verDeCima,verModelo,voar,colocar,cavar,get sel(){return sel}};
menu();
requestAnimationFrame(laco);
})().catch(e=>{console.error(e);document.getElementById('caixa').innerHTML='<h2>O jogo não carregou</h2><p>Verifique a internet e o navegador.</p><button onclick="location.reload()">Tentar de novo</button>';document.getElementById('painel').style.display='flex';});
