(async()=>{
'use strict';
const THREE=window.THREE,{codigo:ANO,ano:NOME_ANO,trilha:TRILHA,missoes:MISSOES}=window.CONTEUDO;

/* ---------- imagens embutidas (numeradas como nos prompts) ---------- */
const ARTE=window.ARTE;
function carregar(n){
  return new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=ARTE[n];});
}
function reduzir(im,max){
  const k=Math.min(1,max/Math.max(im.width,im.height));
  const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c;
}

/* ---------- blocos: [nome, imagem, cor provisória] ---------- */
const B={
 1:['Areia da praia',1,'#efd9a0'],2:['Areia vermelha',2,'#b9452c'],3:['Areia amarela',3,'#e8b52f'],
 4:['Areia branca',4,'#f2ecdd'],5:['Areia roxa',5,'#9d5b86'],6:['Grama',6,'#4f9e3a'],7:['Água',7,'#2fb3c4'],
 8:['Tronco',8,'#8a6b50'],9:['Folha',9,'#2f8f3f'],10:['Madeira',10,'#c99a5e'],11:['Areia laranja',11,'#e07a2b'],
 12:['Areia marrom',12,'#7a3b28'],13:['Areia molhada',13,'#b79a6b'],14:['Terra',14,'#6e4a2e'],
 16:['Pedra',16,'#6f6a63'],17:['Tijolo',17,'#c0633f'],18:['Telhado',18,'#a8432f'],19:['Parede',19,'#eeeae0'],20:['Palha',20,'#d5b56a'],21:['Canteiro','canteiro','#3d2616'],
 22:['Fio',16,'#d9822b'],23:['Interruptor',10,'#d0473a'],24:['Lâmpada',19,'#77777f'],25:['Porta automática',10,'#4a78b8'],
 26:['Gerador eólico',19,'#63c4e8'],27:['Bomba d\'água',17,'#4a8fd8'],28:['Lâmpada acesa',19,'#ffe36b'],29:['Interruptor ligado',10,'#46b85a'],30:['Porta aberta',10,'#8fb8e8'],
 // materiais das folhas (arte em js/texturas.js)
 31:['Pedregulho',0,'#999999'],
 32:['Granito rosa',0,'#999999'],
 33:['Ardósia',0,'#999999'],
 34:['Calcário',0,'#999999'],
 35:['Arenito laranja',0,'#999999'],
 36:['Pedra polida',0,'#999999'],
 37:['Pedra com musgo',0,'#999999'],
 38:['Tijolo de pedra',0,'#999999'],
 39:['Seixos',0,'#999999'],
 40:['Casca de carnaúba',0,'#999999'],
 41:['Casca de cajueiro',0,'#999999'],
 42:['Tábua escura',0,'#999999'],
 43:['Tábua azul',0,'#999999'],
 44:['Tábua branca',0,'#999999'],
 45:['Tábua de jangada',0,'#999999'],
 46:['Bambu',0,'#999999'],
 47:['Cerca trançada',0,'#999999'],
 48:['Folha de cajueiro',0,'#999999'],
 49:['Adobe',0,'#999999'],
 50:['Taipa',0,'#999999'],
 51:['Reboco amarelo',0,'#999999'],
 52:['Reboco azul',0,'#999999'],
 53:['Reboco rosa',0,'#999999'],
 54:['Azulejo azul',0,'#999999'],
 55:['Ladrilho colorido',0,'#999999'],
 56:['Cimento queimado',0,'#999999'],
 57:['Telha verde',0,'#999999'],
 58:['Carvão',0,'#999999'],
 59:['Minério de ferro',0,'#999999'],
 60:['Cobre',0,'#999999'],
 61:['Ouro',0,'#999999'],
 62:['Quartzo',0,'#999999'],
 63:['Sal marinho',0,'#999999'],
 64:['Argila',0,'#999999'],
 65:['Cascalho',0,'#999999'],
 66:['Pedra fóssil',0,'#999999'],
 67:['Tecido branco',0,'#999999'],
 68:['Tecido vermelho',0,'#999999'],
 69:['Tecido azul',0,'#999999'],
 70:['Tecido amarelo',0,'#999999'],
 71:['Tecido verde',0,'#999999'],
 72:['Tecido preto',0,'#999999'],
 73:['Renda de bilro',0,'#999999'],
 74:['Trama de rede',0,'#999999'],
 75:['Palha trançada',0,'#999999'],
 76:['Lama de mangue',0,'#999999'],
 77:['Areia com conchas',0,'#999999'],
 78:['Recife de coral',0,'#999999'],
 79:['Alga',0,'#999999'],
 80:['Mandacaru',0,'#999999'],
 81:['Terra rachada',0,'#999999'],
 82:['Capim seco',0,'#999999'],
 83:['Salsa-de-praia',0,'#999999'],
 84:['Terra arada',0,'#999999']
};
/* blocos novos: cada um entra no jogo quando a arte c<id> existir em texturas.js.
   r = só sai das minas · l = ilumina · v = vidro · g = receita na oficina {ingrediente:quantidade} */
const NOVOS={};
const folha=(ini,itens)=>itens.forEach(([nome,o={}],i)=>NOVOS[ini+i]={nome,...o});
folha(85,[['Ouro reluzente',{r:1}],['Diamante',{r:1}],['Esmeralda',{r:1}],['Rubi',{r:1}],['Ametista',{r:1}],['Safira',{r:1}],['Pedra vidrada',{r:1}],['Rocha de lava',{r:1,l:1}],['Topázio',{r:1}]]);
folha(94,[['Placa de ouro',{g:{61:3}}],['Placa de ferro',{g:{59:2}}],['Placa de cobre',{g:{60:2}}],['Cobre envelhecido',{g:{60:2,63:1}}],['Placa de bronze',{g:{60:2,59:1}}],['Mármore branco',{g:{62:1,34:1}}],['Granito preto',{g:{16:2,58:1}}],['Tijolo vitrificado',{g:{17:2,4:1}}],['Mosaico',{g:{54:1,17:1}}]]);
folha(103,[['Vidro azulado',{v:1,g:{4:2}}],['Vidro vermelho',{v:1,g:{4:2,2:1}}],['Vidro azul',{v:1,g:{4:2,5:1}}],['Vidro verde',{v:1,g:{4:2,9:1}}],['Vidro amarelo',{v:1,g:{4:2,3:1}}],['Gelo',{v:1,g:{63:1,4:1}}],['Neve',{g:{4:1,63:1}}],['Arenito amarelo',{g:{3:2}}],['Barro cozido',{g:{64:2}}]]);
folha(112,['laranja','roxo','rosa','marrom','cinza escuro','cinza claro','azul claro','verde-limão','turquesa'].map(c=>['Tecido '+c,{g:{67:1}}]));
folha(121,[['Turmalina do Sertão',{r:1}],['Água-marinha cearense',{r:1}],['Pedra Cariri com peixe fóssil',{r:1}],['Cera de carnaúba dourada',{g:{40:3}}],['Renda de bilro dourada',{g:{73:2,61:1}}],['Couro lavrado de vaqueiro',{g:{10:2,42:1}}],['Areias coloridas sob cristal',{g:{1:1,2:1,3:1,4:1,5:1}}],['Caju de ouro',{g:{61:2,48:1}}],['Brasão da jangada',{g:{45:2,61:1}}]]);
folha(130,[['Lampião de vaqueiro',{l:1,g:{58:1,59:1}}],['Lamparina de barro',{l:1,g:{64:1,58:1}}],['Luz de areia colorida',{l:1,g:{4:2,58:1}}],['Cristal do sertão aceso',{l:1,g:{62:2,58:1}}],['Pedra do farol',{l:1,g:{16:2,61:1}}],['Pote de vaga-lumes',{l:1,g:{4:2,9:1}}],['Lanterna de coco',{l:1,g:{8:1,58:1}}],['Cubo de luar',{l:1,g:{63:2,62:1}}],['Mandacaru luminoso',{l:1,g:{80:1,58:1}}]]);
const ATIVOS=Object.keys(NOVOS).map(Number).filter(i=>ARTE['c'+i]);
for(const i of ATIVOS)B[i]=[NOVOS[i].nome,0,'#999999'];
const JOIAS=ATIVOS.filter(i=>NOVOS[i].r);
const LUZES=new Set([28,155,...ATIVOS.filter(i=>NOVOS[i].l)]);
/* peças com formato próprio. caixas: [x0,y0,z0,x1,y1,z1] dentro do bloco */
const FORMAS={};
const peca=(id,nome,base,caixas,colisao=caixas)=>{FORMAS[id]={base,caixas,colisao};B[id]=[nome,0,'#999999'];};
const MEIO=[0,0,0,1,.5,1],DEGRAUS=[[0,.5,0,1,1,.5],[.5,.5,0,1,1,1],[0,.5,.5,1,1,1],[0,.5,0,.5,1,1]];
peca(140,'Meio bloco de madeira',10,[MEIO]);peca(141,'Meio bloco de pedra',16,[MEIO]);
DEGRAUS.forEach((d,i)=>{peca(142+i,'Escada de madeira',10,[MEIO,d]);peca(146+i,'Escada de pedra',38,[MEIO,d]);});
peca(150,'Cerca de madeira',10,[[.38,0,.38,.62,1,.62],[0,.65,.44,1,.8,.56],[0,.3,.44,1,.45,.56],[.44,.65,0,.56,.8,1],[.44,.3,0,.56,.45,1]],[[.2,0,.2,.8,1.5,.8]]);
peca(151,'Porta de madeira',42,[[0,0,.4,1,1,.6]]);peca(152,'Porta de madeira',42,[[0,0,0,.15,1,1]],[]);
peca(153,'Baú',42,[[.08,0,.12,.92,.62,.88],[.06,.62,.1,.94,.8,.9]],[[.08,0,.12,.92,.8,.88]]);
peca(154,'Forno de barro',49,[[0,0,0,1,.7,1],[.15,.7,.15,.85,.9,.85],[.4,.9,.4,.6,1,.6]],[[0,0,0,1,1,1]]);
peca(155,'Tocha',8,[[.45,0,.45,.55,.55,.55],[.4,.55,.4,.6,.75,.6]],[]);
const VARIANTES=[143,144,145,147,148,149,152];
function geometria(caixas){
  const g=new THREE.BufferGeometry(),pos=[],nor=[],uv=[],ind=[];
  for(const [a,b,c,d,e,f] of caixas){
    const q=new THREE.BoxGeometry(d-a,e-b,f-c).translate((a+d)/2-.5,(b+e)/2-.5,(c+f)/2-.5),n=pos.length/3;
    pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);uv.push(...q.attributes.uv.array);
    for(const i of q.index.array)ind.push(i+n);q.dispose();
  }
  for(const [k,v,t] of [['position',pos,3],['normal',nor,3],['uv',uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,t));
  g.setIndex(ind);return g;
}
/* minas: [centro x, centro z] */
const MINAS=[[12,-60],[100,-68],[228,-45]],RAIO=10;
const loader=new THREE.TextureLoader();
const icone={},material={};
async function textura(n,cor){
  const im=n?await carregar(n):null;
  let c;
  if(im) c=reduzir(im,256);
  else{c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');g.fillStyle=cor;g.fillRect(0,0,8,8);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return {t,url:c.toDataURL(),real:!!im};
}
async function materiais(){
  for(const [id,[,n,cor]] of Object.entries(B)){
    if(FORMAS[id])continue;
    const proprio=ARTE['c'+id],a=await textura(proprio?'c'+id:n,cor);
    const extra=id==7?{transparent:true,opacity:.72,depthWrite:false}:{};
    const m=new THREE.MeshLambertMaterial({map:a.t,...extra});
    icone[id]=a.url;material[id]=m;
    if(+id>=22){
      m.color.set(proprio?(id==24?'#90909a':id==29?'#a4ffae':'#ffffff'):cor);
      const nv=NOVOS[id];
      if(nv?.r||nv?.l){m.emissive.set('#ffffff');m.emissiveMap=a.t;m.emissiveIntensity=nv.l?.85:.45;}
      if(nv?.v){m.transparent=true;m.opacity=.6;m.depthWrite=false;}
      if(id==28){m.emissive.set('#ffcf3a');m.emissiveMap=a.t;}
      if(id==30){m.transparent=true;m.opacity=.3;m.depthWrite=false;}
      const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
      const im=await new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.src=a.url;});
      g.drawImage(im,0,0,64,64);if(!proprio||id==24||id==29){g.globalCompositeOperation='multiply';g.fillStyle=proprio?(id==29?'#a4ffae':'#90909a'):cor;g.fillRect(0,0,64,64);}icone[id]=c.toDataURL();
    }
    if(id==6){
      const lado=await textura(15,'#8a9a4a'),base=await textura(14,'#6e4a2e');
      const l=new THREE.MeshLambertMaterial({map:lado.t}),f=new THREE.MeshLambertMaterial({map:base.t});
      material[id]=[l,l,m,f,l,l];
    }
  }
  // peças: usam a textura do material base; o ícone é uma foto da própria peça
  const foto=new THREE.WebGLRenderer({alpha:true,preserveDrawingBuffer:true});foto.setSize(64,64);
  const palco=new THREE.Scene(),olho=new THREE.OrthographicCamera(-.9,.9,.9,-.9,.1,10);
  olho.position.set(2,1.6,2.4);olho.lookAt(0,0,0);palco.add(new THREE.HemisphereLight('#ffffff','#8a7a5a',2.6));
  for(const [id,f] of Object.entries(FORMAS)){
    const base=Array.isArray(material[f.base])?material[f.base][2]:material[f.base];
    f.geo=geometria(f.caixas);material[id]=base.clone();
    if(+id===155){material[id].emissive.set('#ffb347');material[id].emissiveIntensity=.8;}
    const m=new THREE.Mesh(f.geo,material[id]);palco.add(m);foto.render(palco,olho);icone[id]=foto.domElement.toDataURL();palco.remove(m);
  }
  foto.dispose();foto.forceContextLoss();
}

/* ---------- mundo ---------- */
const W=240,H=18,D=96,Z0=-80,PROF=D-Z0,MAR=3;
const borda=x=>20+Math.round(3*Math.sin(x*.35)+2*Math.sin(x*.13+2));
const mundo=new Uint8Array(W*H*PROF),CORRE=new Set();
let quedaT=null,chaoT=null,matCorre=null;
const idx=(x,y,z)=>x+W*(z-Z0+PROF*y);
const dentro=(x,y,z)=>x>=0&&x<W&&y>=0&&y<H&&z>=Z0&&z<D;
const ler=(x,y,z)=>dentro(x,y,z)?mundo[idx(x,y,z)]:0;
const por=(x,y,z,v)=>{if(dentro(x,y,z))mundo[idx(x,y,z)]=v};
const solido=(x,y,z)=>{
  if(x<0||x>=W||z<Z0||z>=D||y<0) return true;
  const v=ler(x,y,z);return v!==0&&v!==7&&v!==30&&v!==152&&v!==155;
};
function palmeira(x,z){
  let y=H-1;while(y>0&&!solido(x,y,z))y--;
  const alto=Math.min(4,H-y-3);
  for(let i=1;i<=alto;i++) por(x,y+i,z,8);
  const t=y+alto;por(x,t+1,z,9);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){por(x+dx,t,z+dz,9);por(x+2*dx,t,z+2*dz,9);por(x+3*dx,t-1,z+3*dz,9);}
}
function casa(x0,z0,parede,teto){
  for(let x=0;x<5;x++)for(let z=0;z<4;z++){
    const borda=x===0||x===4||z===0||z===3;
    for(let y=4;y<7;y++){
      const porta=z===3&&x===2&&y<6, janela=y===5&&borda&&((x===1&&z===0)||(x===3&&z===0));
      if(borda&&!porta&&!janela) por(x0+x,y,z0+z,parede);
    }
    por(x0+x,7,z0+z,teto);
  }
}
function gerar(){
  mundo.fill(0);
  const CAMADAS=[2,2,11,3,4,5,12,2,3,11,4],FONTES=[2,2,12,11,2,3,12,2];
  const ILHAS=[[60,70,10,6],[150,74,12,7]];
  for(let x=0;x<W;x++)for(let z=Z0;z<D;z++){
    const b=borda(x),praia=33+Math.round(2*Math.sin(x*.22));
    if(z>=praia){
      por(x,0,z,16);por(x,1,z,z<praia+2?13:1);
      for(let y=2;y<=MAR;y++) por(x,y,z,z<praia+2&&y===2?13:7);
      for(const [ix,iz,rx,rz] of ILHAS){const d=((x-ix)/rx)**2+((z-iz)/rz)**2;if(d<1){por(x,2,z,1);por(x,3,z,d<.35?6:1);}}
    }else if(x<68&&z<b&&z>-8){
      const fontes=x>=48,cam=fontes?FONTES:CAMADAS;
      let h=(fontes?8:10)+Math.round(1.2*Math.sin(x*.4)*Math.cos(z*.3));
      if(z<0) h=Math.max(3,h+z);
      const fenda=!fontes&&Math.abs(Math.sin(x*.55+z*.12))<.22&&z>7;
      if(fenda) h=3;
      for(let y=0;y<=h;y++) por(x,y,z,y===0?16:cam[(y+Math.floor(x/11))%cam.length]);
      por(x,h,z,fenda?1:6);
    }else{
      for(let y=0;y<=3;y++) por(x,y,z,y===0?16:1);
      if(z<22){por(x,1,z,14);por(x,2,z,14);por(x,3,z,Math.sin(x*.19)+Math.sin(z*.23+x*.07)>1.45?12:6);}
      const serra=Math.round(11*Math.max(0,1-Math.hypot(x-60,z+50)/24));
      for(let y=4;y<4+serra-1&&y<H-3;y++) por(x,y,z,y<9?14:16);
      if(serra>1) por(x,Math.min(H-3,2+serra),z,serra>8?16:6);
      if(x>=68&&((x-82)/10)**2+((z-12)/7)**2<1){por(x,1,z,13);por(x,2,z,7);por(x,3,z,7);}
      else if(x>=68&&x<180&&z>=22&&z<26&&Math.sin(x*.7)+Math.cos(z*1.3)>.9) por(x,4,z,1);
      if(x>=208&&x<236&&z>2&&z<28){const h=Math.round(3.2*Math.max(0,Math.sin(x*.27)*Math.cos(z*.31)));for(let y=4;y<4+h;y++)por(x,y,z,1);}
      if(x>=168&&x<=173){por(x,1,z,13);por(x,2,z,7);por(x,3,z,7);for(let y=4;y<H;y++)por(x,y,z,0);}
    }
  }
  for(const z of [-2,-1,0,22,23,24]) for(let x=167;x<=174;x++) por(x,3,z,10);   // pontes do rio
  for(const x of [52,53,59,64]){                       // bicas da Praia das Fontes
    let z=45;while(z>0&&ler(x,5,z)===0)z--;
    for(let y=4;y<=8;y++){por(x,y,z+1,7);CORRE.add(idx(x,y,z+1));}
    for(let k=1;k<=14&&ler(x,3,z+k)!==7;k++){por(x,3,z+k,7);CORRE.add(idx(x,3,z+k));}
  }
  const g=borda(62);                                    // Gruta da Mãe d'Água
  for(let z=g-10;z<=g+1;z++) for(let x=61;x<=63;x++) for(let y=4;y<=6;y++) por(x,y,z,0);
  for(let z=g-13;z<=g-9;z++) for(let x=59;x<=65;x++) for(let y=4;y<=6;y++) por(x,y,z,0);
  for(const x of [59,65]) for(const z of [g-13,g-9]) por(x,4,z,16);

  [[6,29],[15,26],[30,30],[41,27],[10,4],[34,3],[50,29],[66,28],[69,10],[94,8],[93,18],[72,19],[86,29],[79,22],
   [100,27],[108,30],[117,26],[126,31],[141,29],[156,27],[163,31],[178,28],[183,30],[204,31],[214,30],[229,28],[236,22],
   [120,-6],[152,-10],[128,-38],[145,-36],[190,-4],[206,-12],[55,70],[64,71],[147,73],[155,75]].forEach(([x,z])=>palmeira(x,z));
  for(let i=0;i<150;i++){                               // mata do sertão
    const x=4+(i*67)%232,z=-76+(i*29)%66;
    if((x>110&&x<160&&z>-42)||(x>18&&x<56&&z>-44&&z<-16)||(x>=164&&x<=178)||Math.hypot(x-60,z+50)<8||(Math.abs(x-60.5)<6&&z>-52&&z<-10)||(x>176&&x<220&&z<-32)||ler(x,3,z)!==6) continue;
    palmeira(x,z);
  }
  for(let x=21;x<27;x++)for(let z=30;z<32;z++) por(x,4,z,10);
  casa(69,26,19,18);casa(83,25,17,20);casa(71,2,19,20);
  for(let x=128;x<=142;x++)for(let z=-24;z<=-12;z++) por(x,3,z,16);                  // praça da sede
  [[119,-30,19,18],[119,-20,17,18],[147,-30,19,20],[147,-20,19,18],[119,-10,19,18],[147,-10,17,18],[131,-40,19,18],[140,-8,19,20],
   [186,22,19,20],[193,14,17,18],[200,23,19,20],[184,8,19,18],[102,-20,19,20],[30,-60,17,20],[96,-52,19,20],[206,-30,19,20]].forEach(c=>casa(...c));
  for(const [cx,cz] of PLOTS) por(cx,3,cz,21);
  for(let x=33;x<=39;x++)for(let z=23;z<=28;z++) if(x===33||x===39||z===23||z===28) por(x,3,z,16);
  for(let x=CX;x<=CX+36;x++)for(let z=CZ;z<=CZ+36;z++) por(x,3,z,(x-CX)%6===0||(z-CZ)%6===0?16:6);
  for(const m of MINAS) mina(...m);
  for(const o of (X?.obras||[])) blocosObra(o);
}
function mina(cx,cz){
  for(let dx=-RAIO;dx<=RAIO;dx++)for(let dz=-RAIO;dz<=RAIO;dz++){
    const d=Math.hypot(dx,dz);if(d>=RAIO)continue;
    const x=cx+dx,z=cz+dz,topo=3+Math.max(1,Math.round(9*(1-(d/RAIO)**2)));
    for(let y=4;y<=topo;y++){
      let v=y===topo?6:16;
      if(v===16&&d<RAIO-2){                              // veios em grupos de blocos
        const r=(((x>>1)*73856093^(y>>1)*19349663^(z>>1)*83492791^(x+y+z)*2654435)>>>0)%100;
        v=r<8?58:r<13?59:r<17?60:r<20?62:16;
        if(JOIAS.length&&dz<-2&&r>=20&&r<20+2*JOIAS.length) v=JOIAS[(r-20)>>1];  // raros só no fundo
      }
      por(x,y,z,v);
    }
  }
  for(let y=4;y<=6;y++){
    for(let dx=-4;dx<=4;dx++)for(let dz=-4;dz<=2;dz++) por(cx+dx,y,cz+dz,0);           // salão
    for(let dx=-1;dx<=1;dx++)for(let dz=3;dz<=RAIO+4;dz++) por(cx+dx,y,cz+dz,0);       // túnel
  }
  for(const [dx,dz] of [[-4,-4],[4,-4],[-4,2],[4,2],[-2,6],[2,6]]) por(cx+dx,6,cz+dz,28); // lampiões
}
const CX=180,CZ=-72;

/* ---------- desenho ---------- */
const cena=new THREE.Scene();
cena.background=new THREE.Color('#8fd0f5');
cena.fog=new THREE.Fog('#bfe4f7',30,70);
const visao=()=>Math.max(62,Math.min(95,2*Math.atan(Math.tan(40*Math.PI/180)/(innerWidth/innerHeight))*180/Math.PI));
const cam=new THREE.PerspectiveCamera(visao(),innerWidth/innerHeight,.1,200);
const render=new THREE.WebGLRenderer({antialias:false});
render.setPixelRatio(Math.min(devicePixelRatio,1.5));render.setSize(innerWidth,innerHeight);
document.body.prepend(render.domElement);
const hemi=new THREE.HemisphereLight('#ffffff','#8a7a5a',2.2);cena.add(hemi);
const sol=new THREE.DirectionalLight('#fff2d0',1.1);sol.position.set(20,40,25);cena.add(sol);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.fov=visao();cam.updateProjectionMatrix();render.setSize(innerWidth,innerHeight)});

const cubo=new THREE.BoxGeometry(1,1,1);
const contorno=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01,1.01,1.01)),new THREE.LineBasicMaterial({color:'#111111'}));
cena.add(contorno);
const CH=16,pedacos={},NX=Math.ceil(W/CH),NZ=Math.ceil(PROF/CH);
const vazio=(x,y,z,v)=>{
  if(!dentro(x,y,z)) return y>=H;
  const n=ler(x,y,z);return n===0||!!FORMAS[n]||((n===7||n===30)&&v!==n);
};
function correnteMat(){
  if(matCorre)return matCorre;
  const faz=()=>{const t=material[7].map.clone();t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.needsUpdate=true;return t;};
  quedaT=faz();chaoT=faz();
  const q=new THREE.MeshLambertMaterial({map:quedaT,transparent:true,opacity:.85,depthWrite:false}),c=q.clone();c.map=chaoT;
  return matCorre=[q,q,c,q,q,q];
}
function correnteza(dt){if(matCorre){quedaT.offset.y=(quedaT.offset.y+dt*1.8)%2;chaoT.offset.y=(chaoT.offset.y+dt*.9)%2;}}
function apagar(k){(pedacos[k]||[]).forEach(m=>{cena.remove(m);m.dispose()});delete pedacos[k];}
function pedaco(cx,cz){
  const k=cx+','+cz;apagar(k);pedacos[k]=[];
  const lista={};
  for(let y=0;y<H;y++)for(let z=Z0+cz*CH;z<Math.min(D,Z0+(cz+1)*CH);z++)for(let x=cx*CH;x<Math.min(W,(cx+1)*CH);x++){
    const v=ler(x,y,z);if(!v)continue;
    const canto=x===0||x===W-1||z===Z0||z===D-1;
    if(canto||FORMAS[v]||vazio(x+1,y,z,v)||vazio(x-1,y,z,v)||vazio(x,y+1,z,v)||vazio(x,y-1,z,v)||vazio(x,y,z+1,v)||vazio(x,y,z-1,v))
      (lista[v===7&&CORRE.has(idx(x,y,z))?'corre':v]??=[]).push([x,y,z]);
  }
  const M=new THREE.Matrix4();
  for(const [v,ps] of Object.entries(lista)){
    const m=new THREE.InstancedMesh(cubo,v==='corre'?correnteMat():material[v],ps.length);
    if(FORMAS[v])m.geometry=FORMAS[v].geo;
    ps.forEach(([x,y,z],i)=>m.setMatrixAt(i,M.makeTranslation(x+.5,y+.5,z+.5)));
    m.computeBoundingSphere();cena.add(m);pedacos[k].push(m);
  }
}
function atualizarPedacos(maximo){
  const falta=[];
  for(let cx=0;cx<NX;cx++)for(let cz=0;cz<NZ;cz++){
    const k=cx+','+cz,d=Math.hypot((cx+.5)*CH-(alto?alto.x:p.x),Z0+(cz+.5)*CH-(alto?alto.z:p.z)),ver=alto?(alto.tudo?999:90):70;
    if(d<ver&&!pedacos[k])falta.push([d,cx,cz]);else if(d>ver+20&&pedacos[k])apagar(k);
  }
  falta.sort((a,b)=>a[0]-b[0]).slice(0,maximo).forEach(f=>pedaco(f[1],f[2]));
}
function redesenhar(x,z){
  if(x===undefined){Object.keys(pedacos).forEach(apagar);atualizarPedacos(999);return;}
  new Set([[x,z],[x-1,z],[x+1,z],[x,z-1],[x,z+1]].filter(([a,b])=>a>=0&&a<W&&b>=Z0&&b<D).map(([a,b])=>Math.floor(a/CH)+','+Math.floor((b-Z0)/CH)))
    .forEach(k=>{if(pedacos[k])pedaco(...k.split(',').map(Number))});
}

/* ---------- cenário e tesouros ---------- */
const chaoEm=(x,z)=>{let y=H-1;const X=Math.floor(x),Z=Math.floor(z);while(y>0&&(!solido(X,y,Z)||ler(X,y,Z)===8||ler(X,y,Z)===9))y--;return y+1;};
const texturas={},quadros=[],planoQ=new THREE.PlaneGeometry(1,1).translate(0,.5,0);let solS;
async function sprite(n,x,y,z,alt){
  if(!texturas[n]){const im=await carregar(n),t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;texturas[n]=t;}
  const im=texturas[n].image,s=new THREE.Mesh(planoQ,new THREE.MeshBasicMaterial({map:texturas[n],alphaTest:.35,side:THREE.DoubleSide}));
  s.userData.quadro=true;quadros.push(s);s.scale.set(alt*im.width/im.height,alt,1);s.position.set(x,y,z);cena.add(s);return s;
}
const TESOUROS=[[25,'Coco',8.5,31.5],[26,'Caju',41.5,29.5],[27,'Peixe',19.5,30.5],[28,'Concha',34.5,32.5],[29,'Rede de pesca',14.5,31.5]];
const achados=[],nuvens=[],jangadas=[];let tartaruga;
async function montarCenario(){
  const chao=(n,x,z,alt)=>sprite(n,x,chaoEm(x,z),z,alt);
  await chao(36,135,-28,9);await chao(38,139,-13,3);await chao(35,222,8,8);await chao(35,232,20,8);await chao(35,180,-6,8);await chao(37,44.5,9.5,7);
  for(const [x,z] of [[3.5,2.5],[24.5,2.5],[38.5,3.5]]) await chao(35,x,z,8);
  await chao(38,19.5,28.5,3.4);await chao(40,31.5,32.5,1.1);
  for(const [x,z] of [[4,27],[12,28],[22,27],[29,26],[37,30],[45,28],[17,14],[33,12]]) await chao(39,x+.5,z+.5,.9);
  jangadas.push(await sprite(34,30.5,MAR+.7,41.5,5),await sprite(34,9.5,MAR+.7,44.5,4));
  await chao(36,74.5,21.5,6);
  for(const [x,z] of [[92.5,24.5],[95.5,28.5],[88.5,2.5]]) await chao(35,x,z,8);
  await chao(38,56.5,28.5,3);
  for(const [x,z] of [[55,30],[63,27],[77,23],[90,21],[70,15]]) await chao(39,x+.5,z+.5,.9);
  jangadas.push(await sprite(34,60.5,MAR+.7,40.5,4.5),await sprite(34,84.5,MAR-.2,12.5,3));
  tartaruga=await chao(40,44.5,32.2,1);
  await chao('pesc',32,33,1.9);buggyS=await chao('buggy',81.8,29,1.7);await chao('artesa',21.3,29.3,1.9);
  for(const l of LUGARES) l.s=await sprite(50,l.x,chaoEm(l.x,l.z)+.6,l.z,.9);
  for(const [n,nome,x,z] of TESOUROS) achados.push({n,nome,s:await chao(n,x,z,1)});
  for(const [x,y,z] of [[5,24,8],[30,26,30],[48,23,44],[15,27,50]]){const s=await sprite(32,x,y,z,3);s.material.fog=false;nuvens.push(s);}
  solS=await sprite(33,40,30,-6,5);solS.material.fog=false;
  for(let i=0;i<14;i++){const s=await sprite(32,(i*53)%240,22+i%5,-70+(i*31)%150,3+i%2);s.material.fog=false;nuvens.push(s);}
  for(let i=0;i<90;i++){const x=6+(i*89)%228,z=-74+(i*41)%104;if(ler(x,3,z)===6||(ler(x,3,z)===1&&!ler(x,4,z)))await chao(39,x+.5,z+.5,.9);}
  jangadas.push(await sprite(34,95.5,MAR+.7,52.5,5),await sprite(34,190.5,MAR+.7,46.5,5),await sprite(34,120.5,MAR+.7,64.5,4));
}
function tesouros(dt,t){
  for(const s of nuvens){s.position.x+=dt*.3;if(s.position.x>W+12)s.position.x=-12;}
  jangadas.forEach((j,i)=>{j.position.x+=Math.sin(t/4000+i*2)*dt*.6;j.position.y=(j.userData.y??=j.position.y)+Math.sin(t/700+i)*.06;});
  if(tartaruga){tartaruga.position.x=44+Math.sin(t/5000)*5;tartaruga.position.y=chaoEm(tartaruga.position.x,tartaruga.position.z);}
  if(criativo){achados.forEach(a=>a.s.visible=false);return;}
  for(const a of achados){
    a.s.visible=!pegos.includes(a.n);
    if(!a.s.visible)continue;
    a.s.position.y=chaoEm(a.s.position.x,a.s.position.z)+.1+Math.sin(t/300+a.n)*.1;
    if(Math.hypot(a.s.position.x-p.x,a.s.position.z-p.z)<1.1&&Math.abs(a.s.position.y-p.y)<2){
      pegos.push(a.n);tocar('coletar');salvar();missao();aviso(`${a.nome} na mochila!`);
      if(pegos.length===TESOUROS.length&&!feito2)setTimeout(pergunta2,600);
    }
  }
}
let relogioAviso;
function aviso(txt,ms=1800){
  const el=document.getElementById('aviso');el.textContent=txt;el.style.display='block';
  clearTimeout(relogioAviso);relogioAviso=setTimeout(()=>el.style.display='none',ms);
}
function pergunta2(){
  const m=MISSOES.tesouros;
  quiz('Desafio dos tesouros',m.p,m.op,m.dica,()=>{feito2=true;premio('Cesta completa!','Você achou todos os tesouros da praia.');},'tesouros');
}
function mochila(){
  const itens=TESOUROS.filter(([n])=>pegos.includes(n)).map(([n,nome])=>`<figure><img src="${ARTE[n]}" alt=""><figcaption>${nome}</figcaption></figure>`).join('');
  mostrar('<h2>Mochila</h2>'+(itens?`<div class="itens">${itens}</div>`:'')+`<p>Lixo recolhido: ${X.lixo.length}/${LIXOS.length}</p>`,[['Materiais',oficina],['Comida',comer],['Fechar',fechar]]);
}

/* ---------- guias: Ig, Tatá e Sheldon ---------- */
const GUIAS={
  ig:{nome:'Ig',parado:101,anda:102,alt:1.3,x:17.5,z:29.5,dica:'As garrafinhas de areia são artesanato de Beberibe. Junte as cinco cores nas falésias!'},
  tata:{nome:'Tatá',parado:103,anda:104,alt:1.15,x:24.5,z:24.5,dica:'O mar, a chuva e o vento desgastam as falésias. Isso se chama erosão.'},
  sheldon:{nome:'Sheldon',parado:105,anda:106,alt:1.25,x:26.5,z:32.5,dica:'Au! Há tesouros na praia: coco, caju, peixe, concha e rede.'}
};
let guia='ig';
const bichos={};
function pisoEm(x,z,perto){
  for(let y=Math.min(H-1,Math.floor(perto)+2);y>=0;y--) if(solido(Math.floor(x),y,Math.floor(z))) return y+1;
  return chaoEm(x,z);
}
async function montarGuias(){
  for(const [k,g] of Object.entries(GUIAS)){
    const s=await sprite(g.parado,g.x,chaoEm(g.x,g.z),g.z,g.alt);
    await sprite(g.anda,0,-99,0,g.alt);
    bichos[k]={s,disse:false};
  }
}
function pose(s,n,alt){const t=texturas[n];s.material.map=t;s.scale.set(alt*t.image.width/t.image.height,alt,1);}
const parceiro=()=>guia==='ig'?'tata':'ig';
function escolher(k){
  guia=k;salvar();
  for(const [n,g] of Object.entries(GUIAS)){
    const b=bichos[n];b.disse=false;
    if(n===k) b.s.position.set(p.x+.6,p.y,p.z-4);
    else b.s.position.set(g.x,chaoEm(g.x,g.z),g.z);
  }
  fechar();setTimeout(()=>aviso('Toque no caderno para ver as missões',4000),2200);if(k==='sheldon')setTimeout(()=>tocar('latido'),500);aviso(`Você é ${k==='tata'?'a Tatá':'o '+GUIAS[k].nome}!`);
}
function guias(t){
  for(const [k,g] of Object.entries(GUIAS)){
    const b=bichos[k];if(!b)continue;const s=b.s;
    s.visible=k!==guia;
    if(k!==guia){
      s.position.y=chaoEm(s.position.x,s.position.z);
      const perto=Math.hypot(s.position.x-p.x,s.position.z-p.z)<2.5&&Math.abs(s.position.y-p.y)<3;
      if(perto&&!b.disse){b.disse=true;aviso(`${g.nome}: ${g.dica}`,6000);if(k==='sheldon')tocar('latido');}
      if(!perto)b.disse=false;
    }
  }
}

/* ---------- jogador, inventário, missão ---------- */
const CHAVE='beberibeEmBlocos3';
let criativo=false;
try{criativo=localStorage.getItem(CHAVE+'modo')==='criativo';}catch{}
// cada aluno do aparelho tem o seu progresso
let perfil='',perfis=[];
try{
  perfis=JSON.parse(localStorage.getItem(CHAVE+'perfis'))||null;
  if(!perfis){const antigo=localStorage.getItem(CHAVE)||localStorage.getItem(CHAVE+'c');
    perfis=antigo?[{id:'',n:String(JSON.parse(antigo).nome||'Jogador 1').slice(0,30)}]:[];localStorage.setItem(CHAVE+'perfis',JSON.stringify(perfis));}
}catch{perfis=[];}
const gravarPerfis=()=>{try{localStorage.setItem(CHAVE+'perfis',JSON.stringify(perfis));}catch{}};
const chaveModo=()=>CHAVE+(perfil?':'+perfil:'')+(criativo?'c':'');
let nome='',visitados,casaFeita,acertos,erros,minutos,X,barco=false,carro=false,buggyS;
const PLOTS=[[74,26],[76,26],[78,26],[74,28],[76,28],[78,28]];
const estadoNovo=()=>({en:10,gal:-1,moedas:0,vendas:0,missao:null,moveis:[],mascara:false,pa:false,paLigada:false,turbo:0,com:{tapioca:2,caju:0,coco:0,peixe:0,mandioca:0,milho:0,feijao:0,ovo:0,cuscuz:0,baiao:0,suco:0,concha:0},plots:PLOTS.map(()=>({s:0,tipo:'',t:0})),feitos:{},lixo:[],folhas:0,obras:[],bonus:0});
const SOLTA={6:14,28:24,29:23,30:25,143:142,144:142,145:142,147:146,148:146,149:146,152:151};                              // grama quebrada vira terra
const METAS=[2,3,4,5,11];                        // cores da garrafinha
let p,inv,sel,feito,edicoes,pegos,feito2,visita=false;
function novo(){p={x:24.5,y:4,z:29.5,vy:0,giro:0,incl:0.1,chao:false};
  inv=criativo?Object.fromEntries(Object.keys(B).filter(i=>i!=7&&i!=21&&!JOIAS.includes(+i)&&!VARIANTES.includes(+i)&&(i<28||i>30)).map(i=>[i,99])):{10:6};
  sel=10;feito=false;CIRC.clear();edicoes={};pegos=[];feito2=false;visitados=[];casaFeita=false;acertos=0;erros=0;minutos=0;X=estadoNovo();barco=false;}
function salvar(){if(visita)return;try{localStorage.setItem(chaveModo(),JSON.stringify({p,inv,sel,feito,edicoes,pegos,feito2,guia,visitados,casaFeita,acertos,erros,minutos,nome,X,barco}))}catch{}}
function abrirSalvo(txt){
  novo();
  try{const s=JSON.parse(txt??localStorage.getItem(chaveModo()));if(s)({p,inv,sel,feito,edicoes,pegos,feito2,visitados,casaFeita,acertos,erros,minutos,nome='',X=estadoNovo(),barco=false}=s);}catch{}
  X.obras??=[];X.bonus??=0;sincronizar();
  for(const [k,v] of Object.entries({milho:0,feijao:0,ovo:0,cuscuz:0,baiao:0,suco:0,concha:0}))X.com[k]??=v;
  X.gal??=-1;X.moedas??=0;X.vendas??=0;X.missao??=null;X.moveis??=[];X.mascara??=false;X.pa??=false;X.paLigada??=false;X.turbo=0;
  gerar();
  for(const [i,v] of Object.entries(edicoes)) mundo[i]=v;
  CIRC.clear();for(const [i,v] of Object.entries(edicoes))if(v>=22&&v<=30)CIRC.add(+i);circuitos();
}
function mudar(x,y,z,v){por(x,y,z,v);if(v!==153&&X.baus)delete X.baus[idx(x,y,z)];edicoes[idx(x,y,z)]=v;if(sala&&!sala.remoto)sala.fila.push([idx(x,y,z),v]);if((v>=22&&v<=30)||CIRC.has(idx(x,y,z))){CIRC.add(idx(x,y,z));circuitos();}redesenhar(x,z);barra();construcao();missao();salvar();}

function alvo(tela){
  const d=new THREE.Vector3();cam.getWorldDirection(d);
  if(tela) d.set(tela.x/innerWidth*2-1,1-tela.y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();
  let ant=null;
  for(let t=0;t<6;t+=.04){
    const c=[Math.floor(cam.position.x+d.x*t),Math.floor(cam.position.y+d.y*t),Math.floor(cam.position.z+d.z*t)];
    const v=ler(...c);
    if(v&&v!==7) return {c,v,ant};
    ant=c;
  }
  return null;
}
let baixar=0;
function quebrar(onde){
  if(pescando)return puxar();
  if(atacar(onde))return;
  const pa=document.getElementById('pa');pa.classList.remove('bate');void pa.offsetWidth;pa.classList.add('bate','cava');clearTimeout(baixar);baixar=setTimeout(()=>pa.classList.remove('cava'),650);
  const a=alvo(onde);if(!a||a.c[1]===0||a.v===21)return;
  tocar('quebrar');if(a.v===9&&!criativo&&++X.folhas%3===0){X.com.coco++;aviso('Caiu um coco! Está na mochila.');}const g=SOLTA[a.v]||a.v;if(!criativo)inv[g]=(inv[g]||0)+1;
  if(a.v===153){const i=idx(...a.c);for(const [id,q] of Object.entries(X.baus?.[i]||{}))inv[id]=(inv[id]||0)+q;delete X.baus?.[i];}
  if(ehPorta(a.v)){const [x,y,z]=a.c;for(const j of partesPorta(x,y,z))mudar(x,j,z,0);}else mudar(...a.c,0);
  if(criativo&&JOIAS.includes(a.v)){inv[a.v]=(inv[a.v]||0)+1;barra();salvar();aviso(B[a.v][0]+' minerado!');}
  if(X.pa&&X.paLigada&&!ehPorta(a.v))for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const [x,y,z]=a.c;if(dentro(x+dx,y,z+dz)&&ler(x+dx,y,z+dz)===a.v){if(!criativo)inv[g]=(inv[g]||0)+1;mudar(x+dx,y,z+dz,0);}}
  conferir();
}
// devolve o topo mais alto das caixas que encostam no jogador (ou null se nada encosta)
function toca(x,y,z){
  let topo=null;
  for(let i=Math.floor(x-.3);i<=Math.floor(x+.3);i++)
   for(let j=Math.floor(y)-1;j<=Math.floor(y+1.7);j++)
    for(let k=Math.floor(z-.3);k<=Math.floor(z+.3);k++){
      const f=FORMAS[ler(i,j,k)];
      if(!f&&(j<Math.floor(y)||!solido(i,j,k)))continue;
      for(const [a,b,c,d,e,g] of f?f.colisao:[[0,0,0,1,1,1]])
        if(x+.3>i+a&&x-.3<i+d&&y+1.7>j+b&&y<j+e&&z+.3>k+c&&z-.3<k+g)topo=Math.max(topo??-99,j+e);
    }
  return topo;
}
const bate=(x,y,z)=>toca(x,y,z)!==null;
function colocar(onde){
  if(pescando)return puxar();
  if(atacar(onde))return;
  const a=alvo(onde);if(!a||!a.ant||!(inv[sel]>0))return;
  const [x,y,z]=a.ant;if(!dentro(x,y,z)||y>=H-1)return;
  if(x+1>p.x-.3&&x<p.x+.3&&y+1>p.y&&y<p.y+1.7&&z+1>p.z-.3&&z<p.z+.3)return;
  if(sel===151){
    if(y+1>=H-1||ler(x,y+1,z))return aviso('A porta precisa de 2 blocos livres de altura.');
    if(x+1>p.x-.3&&x<p.x+.3&&y+2>p.y&&y+1<p.y+1.7&&z+1>p.z-.3&&z<p.z+.3)return;
  }
  tocar('colocar');if(!criativo)inv[sel]--;let v=sel;
  if(v===142||v===146)v+=((Math.round(-p.giro/(Math.PI/2))%4)+4)%4;
  mudar(x,y,z,v);if(v===151)mudar(x,y+1,z,v);
}
// a porta ocupa 2 blocos: devolve as alturas da porta que passa por (x,y,z)
const ehPorta=v=>v===151||v===152;
function partesPorta(x,y,z){
  let base=y;while(base>0&&ehPorta(ler(x,base-1,z)))base--;
  const a=base+((y-base)>>1)*2;
  return [a,a+1].filter(j=>ehPorta(ler(x,j,z)));
}
function virarPorta(x,y,z,v){
  const partes=partesPorta(x,y,z);
  // não fecha a porta em cima do personagem
  if(v===151&&partes.some(j=>x+1>p.x-.3&&x<p.x+.3&&j+1>p.y&&j<p.y+1.7&&z+1>p.z-.3&&z<p.z+.3))return aviso('Saia do vão para fechar a porta.');
  tocar('colocar');for(const j of partes)mudar(x,j,z,v);
}
function usarPeca(){
  const a=alvo();if(!a)return null;const [x,y,z]=a.c;
  if(a.v===151)return ['Abrir a porta',()=>virarPorta(x,y,z,152)];
  if(a.v===152)return ['Fechar a porta',()=>virarPorta(x,y,z,151)];
  if(a.v===153)return ['Abrir o baú',()=>bau(idx(x,y,z))];
  if(a.v===154)return ['Usar o forno',forno];
  return null;
}
const contarBau=i=>{if(sala?.pronto)manda({t:'bau',i,c:X.baus[i]||{}});};
function bau(i){
  X.baus??={};const c=X.baus[i]??={};
  mostrar('<h2>Baú</h2><p>Toque para guardar o que está na mão ou retirar o que está guardado.</p>',[]);
  if(inv[sel]>0)botao(`Guardar ${B[sel][0]} (${inv[sel]})`,()=>{c[sel]=(c[sel]||0)+inv[sel];inv[sel]=0;contarBau(i);tocar('coletar');barra();salvar();bau(i);});
  for(const [id,q] of Object.entries(c))botao(`Retirar ${B[id][0]} (${q})`,()=>{inv[id]=(inv[id]||0)+q;delete c[id];contarBau(i);tocar('coletar');barra();salvar();bau(i);});
  botao('Fechar',fechar);caixa.classList.add('longo');
}
const ASSAR=[[64,17],[16,36],[13,4],[8,58]];   // entra 2, saem 2
function forno(){
  mostrar('<h2>Forno de barro</h2>',[]);
  for(const [de,para] of ASSAR)receita(`${ico(de)}${inv[de]||0}/2 ${B[de][0]} → ${ico(para)}<b>2 ${B[para][0]}</b>`,(inv[de]||0)>=2,()=>{
    inv[de]-=2;inv[para]=(inv[para]||0)+2;tocar('coletar');barra();salvar();forno();});
  botao('Fechar',fechar);caixa.classList.add('longo');
}
// barra rápida com até 9 blocos, como no inventário
function naBarra(){
  const tem=Object.keys(inv).map(Number).filter(i=>inv[i]>0),q=(X.barra||[]).filter(i=>tem.includes(i));
  for(const i of tem){if(q.length>=9)break;if(!q.includes(i))q.push(i);}
  return q;
}
function barra(){
  const el=document.getElementById('barra');el.innerHTML='';
  const ids=naBarra();
  if(!ids.includes(sel)&&ids.length)sel=ids[0];
  for(const id of ids){
    const s=document.createElement('div');s.className='slot'+(id===sel?' sel':'');
    s.style.backgroundImage=`url(${icone[id]}),var(--slot)`;s.title=B[id][0];s.innerHTML=criativo?'':`<b>${inv[id]}</b>`;
    s.onclick=()=>{sel=id;barra();salvar()};el.appendChild(s);
  }
}
const LUGARES=[
 {k:'falesia',nome:'Falésias de Morro Branco',x:13.5,z:25.5},
 {k:'artesanato',nome:'Barraca de artesanato',x:19.5,z:30.5},
 {k:'jangada',nome:'Ponto das jangadas',x:28.5,z:32.5},
 {k:'fontes',nome:'Praia das Fontes',x:56.5,z:30.5},
 {k:'vila',nome:'Vila e igreja',x:76.5,z:24.5},
 {k:'lagoa',nome:'Lagoa do Uruaú',x:82.5,z:20.5},
 {k:'eolico',nome:'Parque eólico',x:90.5,z:24.5},
 {k:'sede',nome:'Sede de Beberibe',x:135.5,z:-17.5},
 {k:'choro',nome:'Rio Choró',x:171,z:-.5},
 {k:'parajuru',nome:'Praia de Parajuru',x:196.5,z:28.5},
 {k:'cajueiral',nome:'Cajueiral',x:36.5,z:-29.5},
 {k:'serra',nome:'Alto da serra',x:60.5,z:-49.5},
 {k:'gruta',nome:'Gruta da Mãe d\'Água',x:62.5,z:borda(62)-10.5,y:4},
 {k:'ilha',nome:'Ilha de areia',x:60.5,z:69.5},
 ...MINAS.map(([x,z],i)=>({k:'mina'+(i+1),nome:['Mina do Sertão','Mina da Mata','Mina do Nascente'][i],x:x+.5,z:z+RAIO+2.5}))
];
const EXTRAS=[['fazenda','Colheita'],['pescador','Ajuda ao pescador'],['artesa','Ajuda à artesã'],['reciclagem','Praia limpa'],['mar','Marinheiro'],['cidade','Cidade sustentável'],['ecossistema','Ecossistema completo'],['circuito','Eletricista'],['galinhas','Criador'],['laboratorio','Cientista'],['comerciante','Comerciante'],['zelador','Zelador'],['brigadista','Brigadista'],['aguadeiro','Guardião da água'],['programador','Programador']];
const TOTAL=LUGARES.length+3+EXTRAS.length;
const medalhas=()=>[feito,feito2,casaFeita,...LUGARES.map(l=>visitados.includes(l.k)),...EXTRAS.map(([k])=>X.feitos[k])].filter(Boolean).length;
const embaralhar=l=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
// k = nome da missão no arquivo de conteúdo; sem k, a resposta não entra no relatório por tema
function quiz(titulo,texto,op,dica,ganhou,k){
  const errado=i=>{erros++;if(k)registrar(idMissao(k),false,i);salvar();tocar('erro');mostrar(`<p>Ainda não. ${dica}</p>`,[['Tentar de novo',()=>quiz(titulo,texto,op,dica,ganhou,k)],['Depois',fechar]]);};
  const certo=()=>{acertos++;if(k)registrar(idMissao(k),true,0);tocar('acerto');setTimeout(()=>tocar('medalha'),700);ganhou();salvar();barra();missao();};
  const lista=embaralhar(op.map((t,i)=>[t,()=>i?errado(i):certo()]));
  mostrar(figura(GUIAS[parceiro()].parado)+`<h2>${titulo}</h2><p>${texto}</p>`,lista);
}
function premio(titulo,texto){
  const fim=medalhas()===TOTAL;
  mostrar(figura(50)+`<h2>${titulo}</h2><p>${texto}<br>Medalhas: ${medalhas()}/${TOTAL}</p>`,[[fim?'Ver certificado':'Continuar',fim?certificado:fechar]]);
}
function visitar(l){
  const m=MISSOES[l.k];
  quiz(l.nome,`${m.fato}<br><br><b>${m.p}</b>`,m.op,m.dica||'Leia de novo o texto do lugar e pense com calma.',()=>{visitados.push(l.k);premio('Lugar descoberto!',l.nome+' entrou no seu diário.');},l.k);
}
function construcao(){
  if(criativo||casaFeita)return;
  let paredes=0,tetos=0;
  for(const [i,v] of Object.entries(edicoes)){
    const x=i%W,z=Math.floor(i/W)%PROF+Z0;
    if(x>33&&x<39&&z>23&&z<28){if(v===19)paredes++;if(v===18)tetos++;}
  }
  if(paredes>=12&&tetos>=6){casaFeita=true;setTimeout(()=>{tocar('medalha');premio('Casa construída!','Você usou 12 blocos de parede e 6 de telhado no terreno.');},400);}
}
let esperaLugar=null;
function explorar(t){
  const rumo=document.getElementById('rumo');
  if(criativo){LUGARES.forEach(l=>l.s.visible=false);rumo.style.display='none';return;}
  let perto=null,dist=1e9;
  for(const l of LUGARES){
    const feitoL=visitados.includes(l.k),d=Math.hypot(l.x-p.x,l.z-p.z);
    l.s.visible=!feitoL;l.s.position.y=(l.y??chaoEm(l.x,l.z))+.5+Math.sin(t/350)*.12;
    if(feitoL)continue;
    if(d<dist){dist=d;perto=l;}
    if(d<1.3&&Math.abs(l.s.position.y-p.y)<2.5&&esperaLugar!==l.k){esperaLugar=l.k;visitar(l);}
  }
  if(esperaLugar){const l=LUGARES.find(a=>a.k===esperaLugar);if(Math.hypot(l.x-p.x,l.z-p.z)>3)esperaLugar=null;}
  rumo.style.display=perto?'flex':'none';
  if(perto){
    const ang=Math.atan2(-(perto.x-p.x),-(perto.z-p.z))-p.giro;
    rumo.firstElementChild.style.transform=`rotate(${-ang}rad)`;
    rumo.lastElementChild.textContent=`${perto.nome} · ${Math.round(dist)} m`;
  }
}
function missao(){
  if(criativo){document.getElementById('missao').innerHTML='<b>Modo criativo</b><br>Blocos sem limite. Pular sobe, o outro botão desce.';return;}
  const um=feito?'✅ Garrafinha de areia':`<b><img src="${ARTE[21]}" alt=""> Garrafinha</b>: junte 3 de cada<br>`+
   METAS.map(i=>`${(inv[i]||0)>=3?'✅':'⬜'} ${B[i][0]} ${Math.min(inv[i]||0,3)}/3`).join('<br>');
  const dois=feito2?'✅ Cesta da praia':`<b>Tesouros ${pegos.length}/${TESOUROS.length}</b>: `+TESOUROS.filter(([n])=>!pegos.includes(n)).map(t=>t[1]).join(', ');
  const tres=casaFeita?'✅ Casa construída':'<b>Casa</b>: 12 paredes e 6 telhados no terreno cercado de pedra (use a oficina)';
  document.getElementById('missao').innerHTML=`<b>Medalhas ${medalhas()}/${TOTAL}</b> <small>(toque para fechar)</small><br>`+[um,dois,tres,`Lugares ${visitados.length}/${LUGARES.length}`,EXTRAS.map(([k,n])=>(X.feitos[k]?'✅ ':'⬜ ')+n).join('<br>')].join('<hr>');
}
const RECEITAS=[[140,6,{10:3}],[141,6,{16:3}],[142,4,{10:4}],[146,4,{16:4}],[150,4,{10:3}],[151,1,{10:4}],[153,1,{10:6}],[154,1,{64:2,16:4}],[155,4,{10:1,58:1}],...ATIVOS.filter(i=>NOVOS[i].g).map(i=>[i,4,NOVOS[i].g]),[10,4,{8:1}],[19,4,{4:2,1:1}],[17,4,{2:2,14:1}],[18,4,{17:2,10:1}],[20,4,{9:2}],[16,2,{13:2,12:1}],[22,8,{16:1}],[23,1,{10:1,16:1}],[24,1,{4:2,16:1}],[25,2,{10:2}],[26,1,{10:2,16:2}],[27,1,{17:2,16:1}],
 [31,4,{16:1}],[32,4,{16:1,2:1}],[33,4,{16:2}],[34,4,{16:1,4:1}],[35,4,{11:2}],[36,4,{16:2}],[37,4,{16:1,9:1}],[38,4,{16:2}],[39,4,{16:1,1:1}],[40,4,{8:1}],[41,4,{8:1}],[42,4,{10:2}],[43,4,{10:2}],[44,4,{10:2}],[45,4,{10:2}],[46,4,{8:1}],[47,4,{10:1,9:1}],[48,4,{9:2}],[49,4,{14:2}],[50,4,{14:1,8:1}],[51,4,{19:1,3:1}],[52,4,{19:2}],[53,4,{19:1,2:1}],[54,4,{19:1,13:1}],[55,4,{19:1,11:1}],[56,4,{16:1,13:1}],[57,4,{18:2,9:1}],[58,4,{16:2,8:1}],[59,4,{16:2,2:1}],[60,4,{16:2,11:1}],[61,4,{16:2,3:1}],[62,4,{16:1,4:2}],[63,4,{13:2}],[64,4,{14:1,13:1}],[65,4,{16:1,14:1}],[66,4,{16:1,13:1}],[67,4,{20:1}],[68,4,{20:1,2:1}],[69,4,{20:1,5:1}],[70,4,{20:1,3:1}],[71,4,{20:1,9:1}],[72,4,{20:1,12:1}],[73,4,{20:2}],[74,4,{20:2}],[75,4,{20:1}],[76,4,{14:1,13:1}],[77,4,{1:2}],[78,4,{13:1,5:1}],[79,4,{9:1,13:1}],[80,4,{9:2}],[81,4,{14:2}],[82,4,{9:1,3:1}],[83,4,{1:1,9:1}],[84,4,{14:1}]];
const ico=i=>`<img class="ico" src="${icone[i]}" alt="">`;
// materiais em abas, com imagem e nome; no criativo um toque já põe o bloco na mão
const ABAS=[
  ['todos','Todos',[1,2,3,4,5,11,12,13,14,6,16,17,8,9,10,20,18,19,25,7,27,22,23,24,26,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84]],
  ['terra','Areia e terra',[1,2,3,4,5,11,12,13,14,6,64,76,81,84,77]],
  ['pedra','Pedra e tijolo',[16,17,31,32,33,34,35,36,37,38,39,49]],
  ['madeira','Madeira e folhas',[8,9,10,20,40,41,42,43,44,45,46,47,48]],
  ['casa','Casa',[19,18,17,10,20,25,49,50,51,52,53,54,55,56,57]],
  ['tecido','Tecidos',[67,68,69,70,71,72,73,74,75]],
  ['pecas','Peças',[140,141,142,146,150,151,153,154,155]],
  ['riqueza','Riquezas da terra',[58,59,60,61,62,63,64,65,66]],
  ['natureza','Natureza',[76,77,78,79,80,81,82,83,84]],
  ['agua','Água',[7,27]],
  ['energia','Energia',[22,23,24,26]],
  ['comida','Comida',[]]];
let abaAtual='todos',escolhido=0;
function pegar(id){
  if(JOIAS.includes(id)){if(!(inv[id]>0))return aviso('Este só se consegue minerando.');}
  else if(criativo)inv[id]=99;
  const q=naBarra();if(!q.includes(id)){const k=q.indexOf(sel);if(q.length<9||k<0)q.push(id);else q[k]=id;X.barra=q.slice(-9);}
  sel=id;barra();salvar();
}
function fabricar([sai,qtd,gasta]){
  if(!criativo)for(const [i,n] of Object.entries(gasta))inv[i]-=n;
  inv[sai]=Math.min(99,(inv[sai]||0)+qtd);tocar('coletar');pegar(sai);missao();oficina();
}
function detalhe(id){
  const d=document.createElement('div');d.className='detalhe';
  const tem=inv[id]||0,r=RECEITAS.find(x=>x[0]===id);
  d.innerHTML=`${ico(id)} <b>${B[id][0]}</b> · você tem ${tem}`+(r?`<br>Precisa de: ${Object.entries(r[2]).map(([i,n])=>`${ico(i)}${inv[i]||0}/${n} ${B[i][0]}`).join(' + ')}`:id===7?'<br>Água para colocar só no modo criativo.':'<br>Quebre este bloco no mundo para juntar.');
  caixa.appendChild(d);
  const bt=(rot,fn,pode)=>{const b=document.createElement('button');b.textContent=rot;b.disabled=!pode;b.onclick=fn;d.appendChild(b);};
  bt('Usar este',()=>{pegar(id);fechar();},tem>0);
  if(r)bt(`Fabricar ${r[1]}`,()=>fabricar(r),Object.entries(r[2]).every(([i,n])=>(inv[i]||0)>=n));
}
function oficina(){
  mostrar(`<h2>${criativo?'Materiais':'Oficina'}</h2>`,[]);
  const abas=document.createElement('div');abas.className='abas';caixa.appendChild(abas);
  for(const [k,nome] of ABAS){const b=document.createElement('button');b.textContent=nome;if(k===abaAtual)b.className='ativa';b.onclick=()=>{abaAtual=k;escolhido=0;oficina();};abas.appendChild(b);}
  if(abaAtual!=='comida'){
    if(escolhido&&!criativo)detalhe(escolhido);
    const g=document.createElement('div');g.className='grade';caixa.appendChild(g);
    for(const id of [...ABAS.find(x=>x[0]===abaAtual)[2],...ATIVOS.filter(i=>abaAtual==='todos'||(abaAtual==='riqueza'&&NOVOS[i].r)||(abaAtual==='energia'&&NOVOS[i].l))]){
      const tem=inv[id]||0,b=document.createElement('button');
      b.className=(id===sel?'sel ':'')+(!criativo&&!tem?'falta':'');
      b.innerHTML=`<img src="${icone[id]}" alt=""><span>${B[id][0]}</span>${criativo?'':`<b>${tem}</b>`}`;
      b.onclick=()=>{if(criativo){pegar(id);fechar();}else{escolhido=id;oficina();caixa.scrollTop=0;}};g.appendChild(b);
    }
    botao('🧪 Laboratório',laboratorio);botao('🪑 Móveis',moveis);botao('Fechar',fechar);caixa.classList.add('longo');return;
  }
  const t=botao('',()=>{X.com.mandioca-=2;X.com.tapioca++;tocar('coletar');salvar();oficina();});
  t.className='receita';t.disabled=X.com.mandioca<2;t.innerHTML=`${X.com.mandioca}/2 Mandioca → ${fig('tapioca')}<b>1 Tapioca</b>`;
  const cozinha=(prato,nome,gasta,emoji)=>receita(Object.entries(gasta).map(([k,q])=>`${X.com[k]}/${q} ${CULTURAS[k][0]}`).join(' + ')+` → ${figc(prato,emoji)}<b>1 ${nome}</b>`,
    Object.entries(gasta).every(([k,q])=>X.com[k]>=q),()=>{for(const [k,q] of Object.entries(gasta))X.com[k]-=q;X.com[prato]++;tocar('coletar');salvar();oficina();});
  cozinha('cuscuz','Cuscuz',{milho:2},'🌽');cozinha('baiao','Baião de dois',{feijao:2,milho:1},'🫘');
  botao('Fechar',fechar);
}
function diario(){
  const itens=LUGARES.map(l=>`${visitados.includes(l.k)?'🏅':'⬜'} ${l.nome}`).join('<br>');
  mostrar(`<h2>Diário de ${esc(nome||GUIAS[guia].nome)}</h2><p>${criativo?'Modo criativo: sem missões.':`<b>${medalhas()}/${TOTAL} medalhas</b><br>${feito?'🏅':'⬜'} Garrafinha<br>${feito2?'🏅':'⬜'} Cesta da praia<br>${casaFeita?'🏅':'⬜'} Casa<br>${EXTRAS.map(([k,n])=>(X.feitos[k]?'🏅 ':'⬜ ')+n).join('<br>')}<br>${itens}`}</p>`,
   [['Missão do professor',missaoProf],['Relatório para o professor',relatorioAluno],['Fechar',fechar]]);
  if(!criativo&&visitados.length)for(const l of LUGARES.filter(l=>visitados.includes(l.k)))
    botao('Voltar a: '+l.nome,()=>{p.x=l.x;p.z=l.z;p.y=l.y??chaoEm(l.x,l.z);p.vy=0;barco=carro=false;fechar();});
}
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function certificado(){
  mostrar(figura(41)+`<h2>Certificado de explorador</h2><p><b>${esc(nome||GUIAS[guia].nome)}</b><br>descobriu os lugares de Beberibe e conquistou ${TOTAL} medalhas em ${new Date().toLocaleDateString('pt-BR')}.</p>`+figura(50),[['Continuar',fechar]]);
}
function ajustes(){
  mostrar('<h2>Ajustes</h2>',[]);
  const faixa=(rot,k,min,max)=>{
    const d=document.createElement('label');d.innerHTML=`${rot}<input type="range" min="${min}" max="${max}" step="0.05" value="${cfg[k]}">`;
    d.lastChild.oninput=e=>{cfg[k]=+e.target.value;aplicarCfg();};caixa.appendChild(d);
  };
  faixa('Música e mar','musica',0,1);faixa('Efeitos','efeitos',0,1);faixa('Velocidade do olhar e do giro','giro',.4,2);
  botao(mudo?'Ligar o som':'Desligar o som',()=>{alternarSom();ajustes();});
  const ini={noite:'só de noite',sempre:'sempre',nunca:'desligados'},prox={noite:'sempre',sempre:'nunca',nunca:'noite'};
  botao(`Inimigos: ${ini[cfg.inimigos]||ini.noite}`,()=>{cfg.inimigos=prox[cfg.inimigos]||'sempre';aplicarCfg();if(cfg.inimigos==='nunca')limparInimigos();ajustes();});
  botao(cfg.alavanca==='girar'?'Alavanca para os lados: girar':'Alavanca para os lados: andar de lado',()=>{cfg.alavanca=cfg.alavanca==='girar'?'lado':'girar';aplicarCfg();ajustes();});
  if(document.documentElement.requestFullscreen) botao('Tela cheia',()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});fechar();});
  botao(criativo?'Ir para o modo aventura':'Ir para o modo criativo',()=>{trocarModo(!criativo);fechar();});
  botao('Recomeçar este modo',()=>mostrar('<p>Apagar o que foi construído e conquistado neste modo?</p>',[['Sim, recomeçar',()=>{novo();reiniciar();fechar();}],['Não',fechar]]));
  botao('Jogar juntos (sala)',painelSala);
  botao('Guardar ou carregar progresso',codigo);
  botao('Código da escola',()=>painelCodigo(ajustes));botao('Meu relatório',relatorioAluno);botao('Como jogar',()=>ajuda());botao('Teclas e controles',painelTeclas);botao('Painel do professor',()=>window.open('https://cincoregioes-star.github.io/acompanhamento-escolar/','_blank','noopener'));
  botao('Trocar de aluno',()=>{if(sala)sairSala();if(visita)sairVisita();salvar();quem();});
  botao('Apagar o meu perfil',()=>mostrar(`<p>Apagar todo o progresso de <b>${esc(nome)}</b> neste aparelho?</p>`,[['Sim, apagar',()=>{if(sala)sairSala();if(visita)sairVisita();
    try{for(const k of [chaveTrilha(),chaveFila(perfil),CHAVE+(perfil?':'+perfil:''),CHAVE+(perfil?':'+perfil:'')+'c'])localStorage.removeItem(k);}catch{}
    perfis=perfis.filter(q=>q.id!==perfil);gravarPerfis();if(perfis.length)quem();else{perfil='';abrirSalvo();nome='';reiniciar();inicio();}}],['Não',fechar]]));
  if(sala){}else if(visita)botao('Voltar ao meu mapa',()=>{fechar();sairVisita();});else botao('Visitar o mapa de um colega',painelVisita);
  botao('Voltar ao jogo',fechar);
}
function painelTeclas(){
  mostrar('<h2>Teclas e controles</h2><p><b>Computador</b><br>W A S D: andar · setas: andar e virar · mouse: olhar<br>W duas vezes ou R: correr<br>Espaço duas vezes ou Backspace: voar e pousar<br>Espaço: pular · Shift: agachar<br>Botão esquerdo: quebrar e atacar (segure)<br>Botão direito: colocar<br>1 a 9: escolher o bloco<br>E: mochila · F: ação · M: mapa<br>G: construir · T: ver de cima</p><p><b>Celular</b><br>Alavanca: andar (empurre além do topo para correr)<br>Arraste a tela: olhar<br>Toque: colocar ou atacar · segure: quebrar</p>',[['Voltar',ajustes]]);caixa.classList.add('longo');
}
function volume(){
  mostrar('<h2>Volume</h2>',[]);
  const faixa=(rot,k)=>{const d=document.createElement('label');d.innerHTML=`${rot}: <b>${Math.round(cfg[k]*100)}%</b><input type="range" min="0" max="1" step="0.05" value="${cfg[k]}">`;
    d.lastElementChild.oninput=e=>{cfg[k]=+e.target.value;d.querySelector('b').textContent=Math.round(cfg[k]*100)+'%';aplicarCfg();};caixa.appendChild(d);};
  faixa('Música e mar','musica');faixa('Efeitos','efeitos');
  botao(mudo?'🔇 Ligar o som':'🔊 Desligar o som',()=>{alternarSom();volume();});
  botao('Voltar ao jogo',fechar);caixa.classList.add('longo');
}
function reiniciar(){sincronizar();gerar();for(const [i,v] of Object.entries(edicoes))mundo[i]=v;redesenhar();barra();missao();salvar();montarObras();montarMoveis();
  document.body.classList.toggle('criativo',criativo);}
function trocarModo(v){
  voando=false;
  if(sala&&sala.pronto)sairSala();
  if(visita)sairVisita();
  salvar();barco=carro=false;const n=nome;criativo=v;try{localStorage.setItem(CHAVE+'modo',v?'criativo':'aventura');}catch{}
  abrirSalvo();nome=n||nome;reiniciar();
}

/* ---------- dia e noite (ciclo de 8 minutos) ---------- */
const CORES=[[0,'#ffffff',1],[.55,'#ffffff',1],[.66,'#ffb27a',.85],[.76,'#4a5a94',.5],[.9,'#4a5a94',.5],[1,'#ffffff',1]];
let ceuMesh,hora=.1;
const tom=new THREE.Color(),corA=new THREE.Color(),corB=new THREE.Color();
const lampadas=Array.from({length:6},()=>{const l=new THREE.PointLight('#ffd58a',0,11,1.4);cena.add(l);return l;});
let luzT=0;
function iluminar(dt){
  if((luzT-=dt)>0)return;luzT=.4;
  const escuro=Math.max(0,1-hemi.intensity/2.2),cx=Math.floor(p.x),cz=Math.floor(p.z),achou=[];
  for(let x=cx-12;x<=cx+12;x++)for(let z=cz-12;z<=cz+12;z++)for(let y=1;y<H;y++)
    if(LUZES.has(ler(x,y,z)))achou.push([(x-p.x)**2+(y-p.y)**2+(z-p.z)**2,x,y,z]);
  achou.sort((a,b)=>a[0]-b[0]);
  lampadas.forEach((l,i)=>{
    const a=achou[i];if(!a){l.intensity=0;return;}
    const [,x,y,z]=a,d=VIZ.find(([u,v,w])=>!ler(x+u,y+v,z+w))||[0,1,0];
    l.position.set(x+.5+d[0],y+.5+d[1],z+.5+d[2]);l.intensity=3+14*escuro;
  });
}
function diaNoite(dt){
  hora=(hora+dt/480)%1;
  let i=0;while(hora>CORES[i+1][0])i++;
  const [a,ca,la]=CORES[i],[b,cb,lb]=CORES[i+1],k=(hora-a)/(b-a),luz=la+(lb-la)*k;
  tom.copy(corA.set(ca)).lerp(corB.set(cb),k);
  hemi.intensity=2.2*luz;sol.intensity=1.1*luz;sol.color.copy(tom);
  if(ceuMesh)ceuMesh.material.color.copy(tom);
  cena.fog.color.set('#bfe4f7').multiply(tom);
  for(const o of cena.children) if(o.userData.quadro) o.material.color.copy(tom);
}

/* ---------- energia, comida, fazenda, bichos, barco ---------- */
const fig=(n,c='ico')=>`<img class="${c}" src="${ARTE[n]}" alt="">`;
const COMIDAS={tapioca:['Tapioca','tapioca',5],caju:['Caju',26,2],coco:['Água de coco',25,3],peixe:['Peixe assado',27,4],mandioca:['Mandioca','mandioca',0],cuscuz:['Cuscuz','cuscuz',6],baiao:['Baião de dois','baiao',8],ovo:['Ovo cozido','ovo',3]};
function comer(){
  mostrar(`<h2>Comida</h2><p>Energia: ${Math.ceil(X.en)}/10</p>`,[]);
  for(const [k,[n,img,v]] of Object.entries(COMIDAS)){
    if(!v)continue;
    const b=botao('',()=>{X.com[k]--;X.en=Math.min(10,X.en+v);tocar('coletar');salvar();comer();});
    b.innerHTML=`${figc(img,{cuscuz:'🌽',baiao:'🫘',ovo:'🥚'}[k]||'')} ${n}: ${X.com[k]} (+${v})`;b.disabled=!X.com[k]||X.en>=10;
  }
  const d=document.createElement('p');d.innerHTML=`${fig('mandioca')} Mandioca: ${X.com.mandioca} (faça tapioca na oficina)<br>Milho: ${X.com.milho} · Feijão: ${X.com.feijao} · Conchas: ${X.com.concha}`;caixa.appendChild(d);
  botao('Fechar',fechar);
}
function medalhar(k,titulo,paga){
  const m=MISSOES[k];
  quiz(titulo,m.p,m.op,m.dica,()=>{paga?.();X.feitos[k]=true;premio('Nova medalha!',EXTRAS.find(e=>e[0]===k)[1]);},k);
}
const LIXOS=[[11.5,30.5],[25.5,28.5],[36.5,31.5],[45.5,31.5],[50.5,31.5],[62.5,29.5],[8.5,24.5],[88.5,23.5]];
const PONTOS={lixeira:[40.5,28.5],rede:[90.5,28.5],jangada:[30.5,33.5],pescador:[32,33],artesa:[21.3,29.3]};
const CAJUEIROS=[[46.5,27.5,0],[66,31,0],...[24,32,40,48].flatMap(x=>[-22,-36].map(z=>[x+.5,z+.5,0])),[112,-8,0],[158,-20,0],[200,2,0]];
const bichosVivos=[],lixoSprites=[],plantas=[];
function virado(n){
  const k=n+'_v';
  if(!texturas[k]){const im=texturas[n].image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;
    const g=c.getContext('2d');g.scale(-1,1);g.drawImage(im,-im.width,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;texturas[k]=t;}
  return texturas[k];
}
async function montarVida(){
  const no=(n,x,z,alt)=>sprite(n,x,chaoEm(x,z),z,alt);
  await no('lixeira',...PONTOS.lixeira,1.3);await no('rede',...PONTOS.rede,1.5);
  for(const c of CAJUEIROS) await no('cajueiro',c[0],c[1],3.6);
  for(let i=0;i<LIXOS.length;i++) lixoSprites.push(await no(i%2?'lata':'garrafa',...LIXOS[i],i%2?.45:.7));
  for(let i=0;i<PLOTS.length;i++){const s=await sprite('muda',PLOTS[i][0]+.5,4,PLOTS[i][1]+.5,.6);plantas.push(s);}
  for(const n of ['mandioca','milho','feijao'])(await sprite(n,0,-99,0,1)).visible=false;
  const lista=[['jumento',80,24,2.5,1.5,false,'O jumento ajudou muito a carregar água e mercadorias no Nordeste.'],
   ['galinha',74,30,1.5,.6,true,'A galinha caipira é criada solta no quintal.'],['galinha',81,29.5,1.2,.6,true,''],['galinha',67,27,1.5,.6,true,''],
   ['caranguejo',17,32.5,2,.45,null,'O caranguejo ajuda a limpar restos na areia e no mangue.'],['caranguejo',48,32.5,2,.45,null,''],['caranguejo',60,32.5,1.5,.45,null,'']];
  lista.push(['jumento',134,-15,3,1.5,false,''],['jumento',100,-30,4,1.5,false,''],['jumento',36,-55,4,1.5,false,''],['jumento',190,-20,4,1.5,false,''],
   ['galinha',123,-24,1.5,.6,true,''],['galinha',145,-22,1.5,.6,true,''],['galinha',33,-58,1.5,.6,true,''],['galinha',189,18,1.5,.6,true,''],
   ['caranguejo',105,32.5,2,.45,null,''],['caranguejo',200,31,2,.45,null,''],['caranguejo',62,68,1.5,.45,null,''],['caranguejo',149,72,1.5,.45,null,'']);
  for(const [n,x,z,r,alt,direita,fato] of lista) bichosVivos.push({n,x,z,r,alt,direita,fato,s:await no(n,x,z,alt),f:Math.random()*9,antes:x,disse:false});
  for(const [x,y,z,r] of [[30,11,38,9],[60,12,36,12],[82,10,14,7]]) bichosVivos.push({n:'gaivota',x,z,y,r,alt:.9,direita:true,voa:true,s:await sprite('gaivota',x,y,z,.9),f:x,antes:x,disse:true});
}
function animar(t){
  for(const b of bichosVivos){
    const a=t/(b.voa?3000:5000)+b.f;
    const nx=b.x+Math.sin(a)*b.r,nz=b.z+(b.voa?Math.cos(a)*b.r*.6:Math.sin(a*.7)*.6);
    const dx=nx-b.s.position.x,dz=nz-b.s.position.z;
    b.s.position.set(nx,b.voa?b.y+Math.sin(a*3)*.4:chaoEm(nx,nz),nz);
    if(b.direita!==null&&Math.abs(dx)+Math.abs(dz)>.002){
      const paraDireita=dx*Math.cos(p.giro)-dz*Math.sin(p.giro)>0;
      const m=paraDireita===b.direita?texturas[b.n]:virado(b.n);if(b.s.material.map!==m)b.s.material.map=m;
    }
    if(!b.voa&&b.fato){const perto=Math.hypot(nx-p.x,nz-p.z)<2.2;if(perto&&!b.disse)aviso(b.fato,4500);b.disse=perto;}
  }
}
const longe=([x,z])=>Math.hypot(x-p.x,z-p.z);
const temAgua=(x,z)=>ler(Math.floor(x),3,Math.floor(z))===7;
function margem(){
  for(let k=1;k<=4;k++)for(const [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]]){
    const x=Math.floor(p.x+dx*k)+.5,z=Math.floor(p.z+dz*k)+.5;
    if(ler(Math.floor(x),3,Math.floor(z))&&!temAgua(x,z)&&!ler(Math.floor(x),4,Math.floor(z))&&x>0&&x<W&&z<D&&z>Z0)return [x,z];
  }
  return null;
}
let pescando=null;
// pescaria: lançar, esperar, fisgar e puxar a tempo. A boia usa a arte ARTE.boia quando existir
function pescar(){
  if(pescando)return puxar();
  const q={x:p.x,z:p.z,fase:'lance',ini:performance.now(),boia:null};pescando=q;
  tocar('pulo',.3);aviso('Lançando a linha…',900);
  q.t=setTimeout(()=>{
    if(pescando!==q)return;
    q.fase='espera';tocar('agua');aviso('Fique parado e espere o peixe morder…',2500);porBoia(q);
    q.t=setTimeout(()=>{
      if(pescando!==q)return;
      q.fase='mordeu';tocar('coletar');aviso('MORDEU! Toque ou clique para puxar!',1500);
      q.t=setTimeout(()=>{if(pescando===q){fimPesca();aviso('O peixe escapou. Puxe mais rápido.');}},1500);
    },2000+Math.random()*3500);
  },650);
}
async function porBoia(q){
  if(!ARTE.boia)return;
  for(const d of [8,7,9,6,5,4,3,2,1.5]){
    const x=p.x-Math.sin(p.giro)*d,z=p.z-Math.cos(p.giro)*d;if(!temAgua(x,z))continue;
    let y=H-1;while(y>0&&ler(Math.floor(x),y,Math.floor(z))!==7)y--;
    const sp=await sprite('boia',x,y+1.15,z,.75);
    if(pescando===q){q.boia=sp;q.base=y+1.15;}else tirarSprite(sp);
    return;
  }
}
function tirarSprite(sp){cena.remove(sp);const k=quadros.indexOf(sp);if(k>=0)quadros.splice(k,1);}
function fimPesca(){
  const q=pescando;if(!q)return;clearTimeout(q.t);if(q.boia)tirarSprite(q.boia);pescando=null;
  const pa=document.getElementById('pa');pa.classList.remove('lance','espera','mordeu');pa.classList.add('puxa');setTimeout(()=>pa.classList.remove('puxa'),400);
}
function puxar(){
  const q=pescando;if(!q)return;
  if(q.fase==='mordeu'){fimPesca();X.com.peixe++;X.bonus+=2;tocar('medalha',.5);aviso('Fisgou! Peixe na mochila.');salvar();}
  else if(performance.now()-q.ini>1200){fimPesca();aviso('Puxou cedo demais. Espere o peixe morder.');}
}
function animarPesca(){
  const q=pescando;if(!q)return;
  if(Math.hypot(p.x-q.x,p.z-q.z)>2.5){fimPesca();aviso('Você andou e a linha saiu da água.');return;}
  const pa=document.getElementById('pa');
  for(const f of ['lance','espera','mordeu'])pa.classList.toggle(f,q.fase===f);
  if(q.boia){const t=performance.now()/1000;q.boia.position.y=q.base+(q.fase==='mordeu'?-.22+Math.sin(t*30)*.08:Math.sin(t*3)*.05);}
}
function embarcar(){barco=true;p.x=PONTOS.jangada[0];p.z=36.5;p.y=3.6;p.vy=0;p.giro=Math.PI;salvar();aviso('Navegue para o alto-mar. A seta para baixo dá ré.',3500);}
function desembarcar(){const m=margem();if(!m){aviso('Chegue mais perto da praia');return;}barco=false;[p.x,p.z]=m;p.y=4;p.vy=0;salvar();}
const carroEm=()=>X.buggy||[81.8,29];
const chaoCarro=(x,z)=>chaoEm(x,z);
const plano=(x,z)=>!temAgua(x,z)&&[-1.6,-.8,0,.8,1.6].every(d=>chaoEm(x+d,z)===chaoEm(x,z)&&!temAgua(x+d,z))&&chaoEm(x,z)>=4;
function vaga(x,z){
  for(let r=0;r<=6;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)
    if(Math.max(Math.abs(dx),Math.abs(dz))===r&&plano(x+dx,z+dz))return [x+dx,z+dz];
  return [x,z];
}
function dirigir(){carro=true;aviso('Você está no buggy. Aperte as setas para correr.',3000);}
function sairCarro(){carro=false;X.buggy=vaga(p.x-Math.sin(p.giro)*2.4,p.z-Math.cos(p.giro)*2.4);salvar();}
function dormir(){
  const v=document.getElementById('veu');v.style.opacity=1;tocar('medalha',.4);
  setTimeout(()=>{hora=.05;X.en=10;salvar();v.style.opacity=0;aviso('Bom dia! Energia completa.');},1200);
}
function plantar(i){
  mostrar('<h2>Plantar</h2><p>O que você quer plantar neste canteiro?</p>',[]);
  for(const [tipo,[rot]] of Object.entries(CULTURAS))
    botao(rot,()=>{X.plots[i]={s:1,tipo,t:0};tocar('colocar');salvar();fechar();aviso('Plantado! Agora regue.');});
  botao('Fechar',fechar);caixa.classList.add('longo');
}
function colher(i){
  const q=X.plots[i],k=q.tipo==='cajueiro'?'caju':q.tipo;X.com[k]+=CULTURAS[q.tipo][1];
  X.plots[i]={s:0,tipo:'',t:0};X.bonus+=5;tocar('coletar');salvar();aviso('Colheita na mochila!');
  if(!X.feitos.fazenda)medalhar('fazenda','Colheita');
}
function pescadorFala(){
  if(X.feitos.pescador)return mostrar('<h2>Pescador</h2><p>Obrigado pela ajuda! O mar é generoso com quem cuida dele.</p>',[['Fechar',fechar]]);
  if(X.com.peixe<3)return mostrar(fig('pesc','')+`<h2>Pescador</h2><p>Pode me trazer 3 peixes? Você tem ${X.com.peixe}. Pesque na beira do mar ou na lagoa.</p>`,[['Vou pescar',fechar]]);
  medalhar('pescador','Pescador',()=>{X.com.peixe-=3;});
}
function artesaFala(){
  if(X.feitos.artesa)return mostrar('<h2>Artesã</h2><p>A garrafinha ficou linda. Obrigada!</p>',[['Fechar',fechar]]);
  const b=inv[4]||0,r=inv[5]||0;
  if(b<2||r<2)return mostrar(fig('artesa','')+`<h2>Artesã</h2><p>Preciso de 2 blocos de areia branca (${b}) e 2 de areia roxa (${r}) para uma encomenda.</p>`,[['Vou buscar',fechar]]);
  medalhar('artesa','Artesã',()=>{inv[4]-=2;inv[5]-=2;});
}
function reciclar(){
  if(X.feitos.reciclagem)return aviso('A praia está limpa. Obrigado!');
  if(X.lixo.length<LIXOS.length)return aviso(`Lixo recolhido: ${X.lixo.length}/${LIXOS.length}. Procure o resto na praia e nas falésias.`,3500);
  medalhar('reciclagem','Coleta seletiva');
}
let acaoAtual=null;
const pertoDeCama=()=>X.moveis.some(m=>(m.k==='rede'||m.k==='cama')&&Math.hypot(m.x-p.x,m.z-p.z)<2);
function escolherAcao(){
  const chave=!carro&&!barco&&alavanca();if(chave)return chave;
  if(criativo)return usarPeca()||(pertoDeCama()?['Dormir até amanhecer',dormir]:null);
  if(carro)return ['Sair do buggy',sairCarro];
  if(pescando)return ['Puxar!',pescar];
  if(barco)return margem()?['Descer',desembarcar]:['Pescar',pescar];
  if(longe(carroEm())<2.2)return ['Dirigir buggy',dirigir];
  if(longe(PONTOS.artesa)<2)return ['Conversar',artesaFala];
  if(longe(PONTOS.pescador)<1.8)return ['Conversar',pescadorFala];
  if(longe(PONTOS.jangada)<2.6)return ['Subir na jangada',embarcar];
  if(longe(PONTOS.lixeira)<2)return ['Reciclar',reciclar];
  {const u=usarPeca();if(u)return u;}
  if(longe(PONTOS.rede)<2||pertoDeCama())return ['Dormir até amanhecer',dormir];
  const des=acaoDesafio();if(des)return des;
  if(!visita&&naFeira())return ['Feira',feira];
  if(galinhaPerto()){
    if(X.gal===0)return ['Recolher ovos',ovos];
    if(X.gal<0)return ['Alimentar',alimentar];
  }
  for(let i=0;i<PLOTS.length;i++){
    if(longe([PLOTS[i][0]+.5,PLOTS[i][1]+.5])>1.3)continue;
    const q=X.plots[i];
    if(q.s===0)return ['Plantar',()=>plantar(i)];
    if(q.s===1)return ['Regar',()=>{q.s=2;q.t=0;tocar('agua');salvar();aviso('Regado! Volte em instantes.');}];
    if(q.s===3)return ['Colher',()=>colher(i)];
    return ['Crescendo…',()=>aviso(`Faltam ${Math.ceil(30-q.t)} segundos`)];
  }
  for(const c of CAJUEIROS) if(longe([c[0],c[1]])<2.2) return ['Colher caju',()=>{const a=performance.now();if(a<c[2])return aviso('Os cajus ainda estão amadurecendo.');c[2]=a+45000;X.com.caju+=2;tocar('coletar');salvar();aviso('2 cajus na mochila!');}];
  const fx=p.x-Math.sin(p.giro)*2,fz=p.z-Math.cos(p.giro)*2;
  if(temAgua(fx,fz))return ['Pescar',pescar];
  return null;
}
let avisouFome=0;
function viver(dt,t){
  animar(t);campo(dt);extras(dt);
  X.plots.forEach((q,i)=>{
    const s=plantas[i];if(!s)return;
    if(q.s===2&&(q.t+=dt)>=30){q.s=3;salvar();}
    s.visible=!criativo&&q.s>0;
    if(!s.visible)return;
    const n=q.s===3&&ARTE[q.tipo]?q.tipo:'muda',alt=q.s===3?(n==='cajueiro'?2:n==='muda'?1.2:1.4):q.s===2?.55+q.t/60:.45;
    const im=texturas[n].image;s.material.map=texturas[n];s.scale.set(alt*im.width/im.height,alt,1);
  });
  lixoSprites.forEach((s,i)=>{
    s.visible=!criativo&&!X.lixo.includes(i);
    if(s.visible&&longe(LIXOS[i])<1.1&&Math.abs(s.position.y-p.y)<2){X.lixo.push(i);X.bonus+=3;tocar('coletar');salvar();aviso(`Lixo recolhido ${X.lixo.length}/${LIXOS.length}. Leve à lixeira.`);}
  });
  const andando=tecla.f||tecla.b||tecla.el||tecla.er||Math.abs(eixo.y)>=.35;
  if(!criativo){
    X.en=Math.max(0,X.en-dt*(andando&&!barco?.03:.008));
    if(X.en<2&&t>avisouFome){avisouFome=t+25000;aviso('Pouca energia: toque nos corações e coma algo.',3500);}
    if(barco&&!X.feitos.mar&&p.z>=44.5){p.z=44;medalhar('mar','Alto-mar');}
  }
  const cor=Math.ceil(X.en/2),el=document.getElementById('energia');
  el.style.display=criativo?'none':'flex';
  [...el.children].forEach((c,i)=>c.style.opacity=i<cor?1:.22);
  acaoAtual=escolherAcao();
  const bt=document.getElementById('acao');bt.style.display=acaoAtual?'block':'none';
  if(acaoAtual&&bt.textContent!==acaoAtual[0])bt.textContent=acaoAtual[0];
  buggyS.visible=!carro;if(!carro){const [bx,bz]=X.buggy||(X.buggy=vaga(81.8,29));buggyS.position.set(bx,chaoCarro(bx,bz),bz);}
  const mao=carro?'volante':barco?'raft':(pescando||(acaoAtual&&acaoAtual[0]==='Pescar'))?'vara':'mao';
  const pa=document.getElementById('pa');if(pa.dataset.m!==mao){pa.dataset.m=mao;pa.src=ARTE[mao];pa.className='ui '+mao;}
}
function agir(){if(painel.style.display==='none'&&acaoAtual)acaoAtual[1]();}
function mapa(){
  const pos=(x,z)=>`left:${12+76*x/W}%;top:${14+70*(z-Z0)/PROF}%`;
  const marcas=LUGARES.map((l,i)=>`<span class="marca" style="${pos(l.x,l.z)}">${visitados.includes(l.k)?fig(50):''}<b>${i+1}</b></span>`).join('');
  mostrar(`<h2>Mapa</h2><div id="mapa">${fig('mapa','fundo')}${marcas}<span class="marca meu" style="${pos(CX+18,CZ+18)}"><b>★</b></span><span class="marca eu" style="${pos(p.x,p.z)}">${fig(GUIAS[guia].parado)}</span></div><p class="legenda">${LUGARES.map((l,i)=>`${i+1}. ${l.nome}`).join('<br>')}<br>★ é o seu município. O mar fica na parte de baixo e o sertão no alto.</p>`,[['Ver o mapa de cima',()=>verDeCima(true)],['Fechar',fechar]]);caixa.classList.add('longo');
}

/* ---------- circuitos com energia do vento ---------- */
const CIRC=new Set();
const pos3=i=>[i%W,Math.floor(i/(W*PROF)),Math.floor(i/W)%PROF+Z0];
const VIZ=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function circuitos(){
  for(const i of [...CIRC]){const v=mundo[i];if(!(v>=22&&v<=30))CIRC.delete(i);}
  const viva=new Set(),fila=[];
  for(const i of CIRC)if(mundo[i]===26){viva.add(i);fila.push(i);}
  while(fila.length){
    const i=fila.pop(),v=mundo[i];if(v===23)continue;
    const tipo=n=>n===28?24:n===30?25:n,fim=[24,25,27].includes(tipo(v));
    const [x,y,z]=pos3(i);
    for(const [a,b,c] of VIZ){const j=idx(x+a,y+b,z+c);if(dentro(x+a,y+b,z+c)&&CIRC.has(j)&&!viva.has(j)&&(!fim||tipo(mundo[j])===tipo(v))){viva.add(j);fila.push(j);}}
  }
  const mudou=[];
  for(const i of CIRC){
    const v=mundo[i],par=v===24||v===28?[24,28]:v===25||v===30?[25,30]:null;if(!par)continue;
    const [x,y,z]=pos3(i),liga=viva.has(i),n=par[liga?1:0];
    if(n===v)continue;
    if(n===25&&Math.floor(p.x)===x&&Math.floor(p.z)===z&&y>=Math.floor(p.y)&&y<=Math.floor(p.y)+1)continue;
    mundo[i]=n;edicoes[i]=n;mudou.push([x,z]);
    if(n===28)setTimeout(()=>{if(!criativo&&!X.feitos.circuito&&painel.style.display==='none')medalhar('circuito','Eletricista');},900);
  }
  bombas=[...CIRC].filter(i=>mundo[i]===27&&viva.has(i)).map(pos3);
  mudou.forEach(([x,z])=>redesenhar(x,z));
}
let bombas=[];
function alavanca(){
  const a=alvo();if(!a||(a.v!==23&&a.v!==29))return null;
  return [a.v===23?'Ligar':'Desligar',()=>{tocar('clique');mudar(...a.c,a.v===23?29:23);}];
}

/* ---------- feira ---------- */
const FEIRA=[27.5,26.5];
const PRODUTOS={milho:['Milho',3],feijao:['Feijão',4],ovo:['Ovo',5],caju:['Caju',2],peixe:['Peixe',6],mandioca:['Mandioca',2],tapioca:['Tapioca',6],cuscuz:['Cuscuz',8],baiao:['Baião de dois',15],suco:['Suco de caju',5]};
const COMPRAS=[[10,4,6],[16,4,8],[4,2,5],[17,4,10]];
const naFeira=()=>longe(FEIRA)<2.4||X.obras.some(o=>{if(o.t!=='mercado')return false;const [x,z]=origem(o);return longe([x+2.5,z+2.5])<3.6;});
// a certa pode cair em qualquer posição de tamanho: menor, do meio ou maior
const opcoes=c=>{
  const dif=embaralhar([1,2,3,5,10]),menores=dif.filter(d=>c-d>=0),n=Math.min(Math.random()*4|0,menores.length);
  return [c,...menores.slice(0,n).map(d=>c-d),...dif.slice(0,3-n).map(d=>c+d)].map(String);
};
function feira(){
  mostrar(`<h2>Feira</h2><p>Você tem <b>${X.moedas}</b> moedas ${figc('moeda','🪙')}. Para fechar o negócio, faça a conta.</p>`,[]);
  for(const [k,[n,v]] of Object.entries(PRODUTOS)){
    const q=Math.min(X.com[k]||0,9);if(!q)continue;
    receita(`Vender ${q} × ${n} <b>(${v} moedas cada)</b>`,true,()=>quiz('Venda',`Você vai vender ${q} unidade(s) de ${n} por ${v} moedas cada. Quanto recebe?`,opcoes(q*v),`Multiplique ${q} por ${v}.`,()=>{
      X.com[k]-=q;X.moedas+=q*v;X.bonus+=2;X.vendas++;tocar('coletar');salvar();
      if(X.vendas>=5&&!X.feitos.comerciante){X.feitos.comerciante=true;salvar();premio('Nova medalha!','Comerciante');}else feira();},'feira-venda'));
  }
  for(const [id,q,v] of COMPRAS)receita(`Comprar ${q} ${ico(id)} ${B[id][0]} <b>por ${v} moedas</b>`,X.moedas>=v,()=>quiz('Troco',`Você tem ${X.moedas} moedas e compra por ${v}. Quanto sobra?`,opcoes(X.moedas-v),`Tire ${v} de ${X.moedas}.`,()=>{
    X.moedas-=v;inv[id]=Math.min(99,(inv[id]||0)+q);tocar('coletar');barra();salvar();feira();},'feira-troco'));
  botao('Fechar',fechar);caixa.classList.add('longo');
}

/* ---------- desafios do município ---------- */
const DESAFIOS={
  lixo:['Mutirão do lixo','Há lixo nas ruas do município. Passe por cima para recolher.','Zelador'],
  fogo:['Queimada','Focos de fogo no município! Encha o balde numa cisterna, lagoa, rio ou mar e apague.','Brigadista'],
  seca:['Seca','As mudas estão secando. Encha o balde e regue cada uma.','Guardião da água']};
const MEDALHA_DES={lixo:'zelador',fogo:'brigadista',seca:'aguadeiro'};
let desafio=null,balde=0,pecas=[],fogoMat=null;
const pontosCidade=n=>{const r=[];for(let i=0;i<n;i++)r.push([CX+6*(1+(i*2)%5)+.5,CZ+6*(1+(i*3+1)%5)+.5+(i%2?2:-2)]);return r;};
function limparDesafio(){pecas.forEach(a=>{cena.remove(a.o);const k=quadros.indexOf(a.o);if(k>=0)quadros.splice(k,1);});pecas=[];desafio=null;balde=0;}
async function novoDesafio(t){
  limparDesafio();desafio=t;irTerreno();
  let i=0;
  for(const [x,z] of pontosCidade(6)){
    let o;
    if(t==='lixo')o=await sprite(i%2?'lata':'garrafa',x,4,z,i%2?.7:1);
    else if(t==='seca')o=await sprite(ARTE.murcha?'murcha':'muda',x,4,z,1);
    else if(ARTE.fogo)o=await sprite('fogo',x,4,z,1.6);
    else{fogoMat??=new THREE.MeshLambertMaterial({map:material[11].map,color:'#ff7a1a',emissive:'#ff4a00',emissiveMap:material[11].map});
      o=new THREE.Mesh(cubo,fogoMat);o.scale.set(.7,.9,.7);o.position.set(x,4.45,z);cena.add(o);}
    pecas.push({o,x,z,feito:false});i++;
  }
  aviso(DESAFIOS[t][1],5000);
}
function resolver(a){
  a.feito=true;a.o.visible=false;X.bonus+=2;tocar('coletar');
  const falta=pecas.filter(q=>!q.feito).length;
  if(falta)return aviso(`Muito bem! Faltam ${falta}.`);
  const t=desafio,[nome,,titulo]=DESAFIOS[t];limparDesafio();salvar();
  if(X.feitos[MEDALHA_DES[t]])return aviso(`${nome} resolvido!`);
  setTimeout(()=>medalhar(MEDALHA_DES[t],titulo),500);
}
const aguaPerto=()=>{for(let r=1;r<=2;r++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(ler(Math.floor(p.x+a*r),3,Math.floor(p.z+b*r))===7)return true;
  return X.obras.some(o=>{if(o.t!=='poco')return false;const [x,z]=origem(o);return longe([x+2.5,z+2.5])<3.8;});};
function acaoDesafio(){
  if(!desafio||desafio==='lixo')return null;
  const a=pecas.find(a=>!a.feito&&longe([a.x,a.z])<1.9);
  if(a&&balde>0)return [desafio==='fogo'?'Apagar':'Regar muda',()=>{balde--;tocar('agua');resolver(a);}];
  if(balde<3&&aguaPerto())return ['Encher balde',()=>{balde=3;tocar('agua');aviso('Balde cheio: dá para 3 lugares.');}];
  if(a)return ['Balde vazio',()=>aviso('Encha o balde numa cisterna, lagoa, rio ou mar.')];
  return null;
}
function desafios(){
  mostrar(`<h2>Desafios</h2><p>${desafio?`Em andamento: <b>${DESAFIOS[desafio][0]}</b>. Faltam ${pecas.filter(a=>!a.feito).length}.`:'Cuide do seu município.'}</p>`,[]);
  for(const [t,[n]] of Object.entries(DESAFIOS))botao(`${n}${X.feitos[MEDALHA_DES[t]]?' ✔':''}`,()=>novoDesafio(t));
  if(desafio)botao('Desistir do desafio',()=>{limparDesafio();fechar();});
  botao('Voltar',projetos);botao('Fechar',fechar);
}

/* ---------- robô programável ---------- */
const COMANDOS={andar:'⬆ Andar',esq:'↶ Virar à esquerda',dir:'↷ Virar à direita',bloco:'🧱 Deixar bloco',cuidar:'🌱 Cuidar do canteiro'};
let programa=[],vezes=1,robo=null;
const tirarRobo=()=>{if(!robo)return;cena.remove(robo.o);const k=quadros.indexOf(robo.o);if(k>=0)quadros.splice(k,1);robo=null;};
function painelRobo(){
  mostrar(`<h2>Robô programável</h2><p>Monte a sequência. O robô começa na sua frente.</p><p class="prog">${programa.length?programa.map((c,i)=>`${i+1}. ${COMANDOS[c]}`).join('<br>'):'Programa vazio.'}</p>`,[]);
  for(const [k,n] of Object.entries(COMANDOS))botao(n,()=>{if(programa.length<20)programa.push(k);painelRobo();});
  botao(`Repetir: ${vezes} vez(es)`,()=>{vezes=vezes%8+1;painelRobo();});
  if(programa.length){botao('Apagar o último',()=>{programa.pop();painelRobo();});botao('▶ Executar',executar);}
  botao('Fechar',fechar);caixa.classList.add('longo');
}
async function executar(){
  fechar();tirarRobo();
  const dir=((Math.round(p.giro/(Math.PI/2))%4)+4)%4,x=Math.floor(p.x-Math.sin(dir*Math.PI/2)*2),z=Math.floor(p.z-Math.cos(dir*Math.PI/2)*2);
  let o;
  if(ARTE.robo)o=await sprite('robo',x+.5,4,z+.5,1.3);
  else{o=new THREE.Mesh(cubo,material[26]);o.scale.set(.6,.8,.6);cena.add(o);}
  const fila=[];for(let v=0;v<vezes;v++)fila.push(...programa);
  robo={o,x,z,y:chaoEm(x+.5,z+.5),dir,fila,t:0,blocos:0,bloco:sel};
  moverRobo();aviso('O robô começou!');
}
const moverRobo=()=>robo.o.position.set(robo.x+.5,robo.y+(ARTE.robo?0:.4),robo.z+.5);
function andarRobo(dt){
  if(!robo||(robo.t+=dt)<.55)return;robo.t=0;
  const c=robo.fila.shift();
  if(!c){const ok=vezes>=2&&robo.blocos>=4;aviso('O robô terminou.');
    if(ok&&!X.feitos.programador&&!criativo)medalhar('programador','Programador');
    robo.t=-1e9;setTimeout(tirarRobo,4000);return;}
  if(c==='esq')robo.dir=(robo.dir+1)%4;
  if(c==='dir')robo.dir=(robo.dir+3)%4;
  if(c==='andar'){const nx=robo.x-Math.round(Math.sin(robo.dir*Math.PI/2)),nz=robo.z-Math.round(Math.cos(robo.dir*Math.PI/2));
    if(dentro(nx,4,nz)&&!temAgua(nx+.5,nz+.5)){robo.x=nx;robo.z=nz;robo.y=chaoEm(nx+.5,nz+.5);}else aviso('O robô não pode andar aí.');}
  if(c==='bloco'){const y=chaoEm(robo.x+.5,robo.z+.5),id=robo.bloco;
    if((inv[id]>0||criativo)&&y<H-2&&!(Math.floor(p.x)===robo.x&&Math.floor(p.z)===robo.z)){if(!criativo)inv[id]--;mudar(robo.x,y,robo.z,id);robo.y=y+1;robo.blocos++;tocar('colocar');}else aviso('Sem blocos para o robô.');}
  if(c==='cuidar'){const i=PLOTS.findIndex(([a,b])=>a===robo.x&&b===robo.z);
    if(i<0)aviso('Aqui não há canteiro.');else{const q=X.plots[i];
      if(q.s===0){q.s=1;q.tipo='milho';tocar('colocar');}else if(q.s===1){q.s=2;q.t=0;tocar('agua');}else if(q.s===3){const k=q.tipo==='cajueiro'?'caju':q.tipo;X.com[k]+=CULTURAS[q.tipo][1];X.plots[i]={s:0,tipo:'',t:0};tocar('coletar');}salvar();}}
  moverRobo();
}

/* ---------- missões do professor ---------- */
const METAS_PROF={livre:['só a pergunta',()=>true],casas:['construir 3 casas',()=>X.obras.filter(o=>o.t==='casa').length>=3],horta:['fazer 1 horta',()=>X.obras.some(o=>o.t==='horta')],
  verde:['plantar 3 áreas verdes',()=>X.obras.filter(o=>['coqueiral','cajueiro','lagoa','praca'].includes(o.t)).length>=3],lixo:['recolher 4 lixos da praia',()=>X.lixo.length>=4]};
const para64=t=>btoa(unescape(encodeURIComponent(t))),de64=t=>decodeURIComponent(escape(atob(t.trim())));
let rascunho={meta:'livre'};
function missaoProf(){
  const m=X.missao;
  mostrar(`<h2>Missão do professor</h2>${m?`<p><b>${esc(m.t)}</b><br>Tarefa: ${METAS_PROF[m.meta][0]}${m.ok?'<br>Concluída ✔':''}</p>`:'<p>Cole o código que o professor enviou.</p>'}<textarea id="cm" rows="3" placeholder="Código da missão"></textarea>`,[]);
  if(m&&!m.ok)botao('Responder a pergunta',()=>{if(!METAS_PROF[m.meta][1]())return aviso(`Primeiro: ${METAS_PROF[m.meta][0]}.`);
    quiz(esc(m.t),esc(m.q),m.op.map(esc),'Leia a pergunta com calma.',()=>{m.ok=true;X.bonus+=30;salvar();premio('Missão cumprida!',esc(m.t));});});
  botao('Carregar missão',()=>{try{const d=JSON.parse(de64(document.getElementById('cm').value));
    if(!d.t||!d.q||!Array.isArray(d.op)||d.op.length!==3||!METAS_PROF[d.meta])throw 0;
    X.missao={t:String(d.t),q:String(d.q),op:d.op.map(String),meta:d.meta,ok:false};salvar();missaoProf();}catch{aviso('Código de missão inválido.');}});
  botao('Sou professor: criar missão',criarMissao);botao('Fechar',fechar);caixa.classList.add('longo');
}
function criarMissao(){
  const campo_=(id,rot)=>`<input id="${id}" placeholder="${rot}" value="${esc(rascunho[id]||'')}" maxlength="140">`;
  mostrar(`<h2>Criar missão</h2><div class="form">${campo_('t','Título')}${campo_('q','Pergunta')}${campo_('a','Resposta certa')}${campo_('b','Resposta errada 1')}${campo_('c','Resposta errada 2')}</div>`,[]);
  const guardar=()=>{for(const id of ['t','q','a','b','c'])rascunho[id]=document.getElementById(id).value.trim();};
  botao(`Tarefa: ${METAS_PROF[rascunho.meta][0]}`,()=>{guardar();const k=Object.keys(METAS_PROF);rascunho.meta=k[(k.indexOf(rascunho.meta)+1)%k.length];criarMissao();});
  botao('Gerar código para a turma',()=>{guardar();const r=rascunho;if(!r.t||!r.q||!r.a||!r.b||!r.c)return aviso('Preencha todos os campos.');
    const txt=para64(JSON.stringify({t:r.t,q:r.q,op:[r.a,r.b,r.c],meta:r.meta}));
    mostrar('<h2>Código da missão</h2><p>Envie este código aos alunos.</p><textarea id="cm" rows="6" readonly></textarea>',[['Copiar',()=>{const a=document.getElementById('cm');a.select();(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).catch(()=>document.execCommand('copy'));aviso('Código copiado');}],['Voltar',criarMissao]]);
    document.getElementById('cm').value=txt;});
  botao('Voltar',missaoProf);caixa.classList.add('longo');
}

/* ---------- visitar o mapa de um colega ---------- */
function visitarMapa(txt,daSala){
  let d;
  try{d=JSON.parse(de64(txt));if(!d.p||!d.inv||!d.X||typeof d.edicoes!=='object')throw 0;}catch{return aviso('Código inválido.');}
  const num=v=>Number(v)||0,x=d.X;
  for(const k in d.inv)d.inv[k]=num(d.inv[k]);
  for(const k in x.com||{})x.com[k]=num(x.com[k]);
  x.obras=(Array.isArray(x.obras)?x.obras:[]).filter(o=>OBRAS[o.t]&&o.i>=0&&o.i<6&&o.k>=0&&o.k<6&&Number.isInteger(o.i)&&Number.isInteger(o.k));
  x.moveis=(Array.isArray(x.moveis)?x.moveis:[]).filter(m=>MOVEIS[m.k]);x.moedas=num(x.moedas);x.missao=null;
  if(!['ig','tata','sheldon'].includes(d.guia))delete d.guia;
  salvar();visita=true;limparDesafio();tirarRobo();barco=carro=false;
  const meu=nome,dono=String(d.nome||'um colega').slice(0,30);
  abrirSalvo(JSON.stringify(d));nome=meu;reiniciar();irTerreno();atualizarPedacos(999);
  document.getElementById('visita').style.display='flex';document.getElementById('visita-nome').textContent=daSala?'Sala':'Visitando o mapa de '+dono;
}
function sairVisita(){
  if(sala)return sairSala();
  if(!visita)return;visita=false;document.getElementById('visita').style.display='none';
  limparDesafio();tirarRobo();barco=carro=false;const n=nome;abrirSalvo();nome=nome||n;reiniciar();atualizarPedacos(999);aviso('Você voltou ao seu mapa.');
}
function painelVisita(){
  mostrar('<h2>Visitar um colega</h2><p>Cole o código de progresso dele. O seu mapa fica guardado.</p><textarea id="cv" rows="5" placeholder="Código do colega"></textarea>',[['Visitar',()=>visitarMapa(document.getElementById('cv').value)],['Voltar',ajustes]]);
  caixa.classList.add('longo');
}
function extras(dt){
  andarRobo(dt);
  if(desafio==='lixo')for(const a of pecas)if(!a.feito&&longe([a.x,a.z])<1.1){resolver(a);break;}
  if(desafio==='seca'&&!ARTE.murcha)for(const a of pecas)a.o.material.color.multiply(corSeca);
}
const corSeca=new THREE.Color('#c08a4a');

/* ---------- trilha por disciplina ---------- */
// [pergunta, certa, errada, errada, explicação]
const DISC={por:'Português',mat:'Matemática',cie:'Ciências',his:'História',geo:'Geografia'};
const VALOR=[0,5,10,15];                         // pontos por dificuldade: fácil, média, difícil
const idMissao=k=>`${ANO}-m-${k}`;
const BANCO={},INFO={};                          // INFO: disciplina e tema de cada questão, para o relatório
for(const d in DISC){
  BANCO[d]=(TRILHA[d]||[]).flatMap(t=>t.questoes.map(([id,dif,p,certa,e1,e2,e3,exp])=>({id,dif,p,op:[certa,e1,e2,e3],exp,tema:t.tema})));
  for(const q of BANCO[d])INFO[q.id]={d,tema:q.tema};
}
for(const [k,m] of Object.entries(MISSOES))INFO[idMissao(k)]={d:m.d,tema:m.tema};
const chaveTrilha=()=>CHAVE+'trilha:'+perfil;
function lerTrilha(){try{const t=JSON.parse(localStorage.getItem(chaveTrilha()));if(t&&t.q)return t;}catch{}return {q:{}};}
const gravarTrilha=t=>{try{localStorage.setItem(chaveTrilha(),JSON.stringify(t));}catch{}};
// q['a6-mat-07'] = [vezes respondida, acertou de primeira (0/1), já acertou (0/1)]
// op = posição da opção no arquivo de conteúdo (0 é a certa); vai para a fila de envio ao professor
function registrar(id,ok,op=null){
  enfileirar({id:novoId(),q:id,c:ok,o:op,t:new Date().toISOString()});
  const t=lerTrilha(),e=t.q[id]||[0,ok?1:0,0],nova=ok&&!e[2];
  e[0]++;if(ok)e[2]=1;t.q[id]=e;gravarTrilha(t);return nova;
}
/* ---------- envio das respostas ao professor ---------- */
// perfis[i].cod = código dado pela escola; .foco = temas pedidos pelo professor; .codRuim = código recusado
const chaveFila=id=>CHAVE+'fila:'+id;
const novoId=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;return [...b].map((v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join('');};
const lerFila=id=>{try{const f=JSON.parse(localStorage.getItem(chaveFila(id)));if(Array.isArray(f))return f;}catch{}return [];};
const gravarFila=(id,f)=>{try{localStorage.setItem(chaveFila(id),JSON.stringify(f.slice(-2000)));}catch{}};
const euMesmo=()=>perfis.find(q=>q.id===perfil);
let esperaEnvio=0,enviando=false;
function enfileirar(r){gravarFila(perfil,[...lerFila(perfil),r]);clearTimeout(esperaEnvio);esperaEnvio=setTimeout(enviarTudo,3000);}
// manda a fila de todos os alunos do aparelho; sem internet, fica guardada para a próxima vez
async function enviarTudo(){
  if(enviando||!window.NUVEM)return;enviando=true;
  try{
    for(const q of [...perfis])while(q.cod&&!q.codRuim){
      const cod=q.cod,lote=lerFila(q.id).slice(0,100);if(!lote.length)break;
      const r=await NUVEM.chamar('bb_enviar',{codigo:cod,respostas:lote});
      if(q.cod!==cod)break;
      if(!r.ok){q.codRuim=true;gravarPerfis();if(q.id===perfil)aviso('O seu código da escola não vale mais. Peça outro ao professor.',6000);break;}
      const foram=new Set(lote.map(x=>x.id));gravarFila(q.id,lerFila(q.id).filter(x=>!foram.has(x.id)));
      q.foco=r.foco;gravarPerfis();
    }
  }catch{}
  enviando=false;
}
async function ligarCodigo(q,txt){
  const cod=txt.toUpperCase().replace(/[^A-Z0-9]/g,'');
  try{
    const r=cod.length===8?await NUVEM.chamar('bb_aluno',{codigo:cod}):{ok:false};
    if(!r.ok)return 'Código não encontrado. Confira as 8 letras e números com o professor.';
    q.cod=cod;q.foco=r.foco;delete q.codRuim;gravarPerfis();enviarTudo();return '';
  }catch{return 'Sem internet agora. Tente de novo mais tarde.';}
}
// ao abrir, busca a tarefa mais recente do professor
async function atualizarFoco(q){
  if(!q?.cod||q.codRuim)return;
  try{const r=await NUVEM.chamar('bb_aluno',{codigo:q.cod});if(r.ok)q.foco=r.foco;else q.codRuim=true;gravarPerfis();}catch{}
}
function painelCodigo(volta){
  const q=euMesmo();if(!q)return;
  const falta=lerFila(q.id).length;
  mostrar(`<h2>Código da escola</h2><p>${q.codRuim?'O código antigo não vale mais. Peça outro ao professor.':q.cod?`Este jogo está ligado ao código <b>${q.cod.slice(0,4)}-${q.cod.slice(4)}</b>.<br>${falta?`${falta} resposta(s) esperando internet para seguir.`:'As respostas já foram enviadas.'}`:'Digite o código que o professor entregou a você.'}</p><p><small>O professor vê as suas respostas para saber em que ajudar. O jogo envia só o código e as respostas, nunca o seu nome.</small></p><input id="codaluno" maxlength="12" placeholder="Ex.: ABCD-2345" autocapitalize="characters" autocomplete="off">`,[]);
  botao('Salvar código',async()=>{const e=await ligarCodigo(q,document.getElementById('codaluno')?.value||'');aviso(e||'Pronto! O professor vai receber as suas respostas.',5000);if(!e)volta();});
  if(q.cod&&falta)botao('Enviar agora',async()=>{await enviarTudo();painelCodigo(volta);});
  if(q.cod)botao('Parar de enviar neste aparelho',()=>{delete q.cod;delete q.foco;delete q.codRuim;gravarPerfis();painelCodigo(volta);});
  botao('Voltar',volta);caixa.classList.add('longo');
}
addEventListener('online',enviarTudo);
function resumo(t,d){
  const r={resp:0,prim:0,dom:0,total:BANCO[d].length};
  for(const {id} of BANCO[d]){const e=t.q[id];if(e){r.resp++;r.prim+=e[1];r.dom+=e[2];}}
  return r;
}
// temas respondidos (trilha e missões), do mais errado para o menos errado
function temas(t){
  const m={};
  for(const [id,e] of Object.entries(t.q)){const i=INFO[id];if(!i)continue;const a=m[i.d+i.tema]??={d:i.d,tema:i.tema,resp:0,prim:0};a.resp++;a.prim+=e[1];}
  return Object.values(m).sort((a,b)=>a.prim/a.resp-b.prim/b.resp||b.resp-a.resp);
}
function estudar(){
  if(visita&&!sala)sairVisita();
  const t=lerTrilha();
  mostrar(`<h2>Estudar · ${NOME_ANO}</h2><p>Escolha a disciplina. Cada rodada tem 5 perguntas.</p>`,[]);
  const foco=euMesmo()?.foco||[],pedidas=Object.keys(DISC).flatMap(d=>BANCO[d].filter(q=>foco.includes(d+':'+q.tema)));
  if(pedidas.length)botao(`⭐ Tarefa do professor · ${pedidas.filter(q=>t.q[q.id]?.[2]).length}/${pedidas.length}`,()=>rodada('',pedidas,'Tarefa do professor'));
  for(const [d,n] of Object.entries(DISC)){if(!BANCO[d].length)continue;const r=resumo(t,d);botao(`${n} · ${r.dom}/${r.total}${r.dom===r.total?' ★':''}`,()=>rodada(d));}
  botao('Meu relatório',relatorioAluno);botao('Voltar ao jogo',fechar);caixa.classList.add('longo');
}
function rodada(d,banco=BANCO[d],titulo=DISC[d]){
  const t=lerTrilha(),ja=q=>t.q[q.id]?.[2]||0;
  const ordem=embaralhar(banco).sort((a,b)=>ja(a)-ja(b)).slice(0,5).sort((a,b)=>a.dif-b.dif);
  let k=0,certas=0;
  const proxima=()=>{
    if(k>=ordem.length){mostrar(`<h2>${titulo}</h2><p>Você acertou ${certas} de ${ordem.length}.</p>`,[['Jogar outra rodada',()=>rodada(d,banco,titulo)],['Outra disciplina',estudar],['Voltar ao jogo',fechar]]);caixa.classList.add('longo');return;}
    const q=ordem[k];
    const responder=i=>{
      const ok=!i,nova=registrar(q.id,ok,i);
      if(nova){X.bonus+=VALOR[q.dif];salvar();}
      if(ok)certas++;k++;tocar(ok?'acerto':'erro');
      mostrar(`<h2>${ok?'Certo!'+(nova?` +${VALOR[q.dif]} pontos`:''):'Não foi desta vez'}</h2><p>${ok?'':`A resposta é <b>${q.op[0]}</b>.<br>`}${q.exp}</p>`,[[k<ordem.length?'Próxima':'Ver resultado',proxima]]);caixa.classList.add('longo');
    };
    mostrar(`<h2>${titulo} ${k+1}/${ordem.length}</h2><p>${q.p}</p>`,embaralhar(q.op.map((o,i)=>[o,()=>responder(i)])));
    caixa.classList.add('longo');
  };
  proxima();
}
function textoRelatorio(){
  const t=lerTrilha(),l=['RELATÓRIO DO ALUNO - Beberibe em Blocos',`Aluno: ${nome||'(sem nome)'}`,`Ano: ${NOME_ANO}`,`Data: ${new Date().toLocaleDateString('pt-BR')}`,''],n0=l.length;
  for(const [d,nd] of Object.entries(DISC)){const r=resumo(t,d);if(r.resp)l.push(`- ${nd}: perguntas respondidas: ${r.resp}; certas na primeira vez: ${r.prim}; dominadas: ${r.dom} de ${r.total}`);}
  if(l.length===n0)l.push('Ainda não respondeu perguntas na trilha.');
  const fracos=temas(t).filter(a=>a.prim<a.resp).slice(0,6);
  if(fracos.length)l.push('','Temas com mais dificuldade (trilha e missões):',...fracos.map(a=>`- ${DISC[a.d]}, ${a.tema}: acertou ${a.prim} de ${a.resp} na primeira vez`));
  l.push('',`No modo ${criativo?'criativo':'aventura'}: ${medalhas()} de ${TOTAL} medalhas, ${X.obras.length} construções, ${Math.round(minutos)} minutos de jogo, ${acertos} acertos e ${erros} erros nas missões.`,`Moedas: ${X.moedas}`,`Missão do professor: ${X.missao?X.missao.t+(X.missao.ok?' (concluída)':' (pendente)'):'nenhuma'}`,`Município: ${nivel(indicadores())} (${indicadores().map(i=>i[0]+' '+i[1]+'%').join(', ')})`,`Lugares: ${LUGARES.filter(l=>visitados.includes(l.k)).map(l=>l.nome).join(', ')||'nenhum ainda'}`,'','Registro feito pelo próprio jogo neste aparelho.');
  return l.join('\n');
}
function relatorioAluno(){
  const txt=textoRelatorio();
  mostrar(`<h2>Meu relatório</h2><textarea id="rel" rows="9" readonly>${esc(txt)}</textarea>`,[
    ['Copiar',()=>{const a=document.getElementById('rel');a.select();(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).catch(()=>document.execCommand('copy'));aviso('Relatório copiado.');}]]);
  if(navigator.share)botao('Enviar ao professor',()=>navigator.share({title:'Relatório do aluno',text:txt}).catch(()=>{}));
  botao('Imprimir ou salvar em PDF',()=>{document.getElementById('impressao').textContent=txt;window.print();});
  botao('Voltar',estudar);caixa.classList.add('longo');
}

/* ---------- jogar juntos: sala por código ---------- */
const {url:SB_URL,chave:SB_CHAVE}=window.NUVEM;
const SB_LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const FRASES=['Oi!','Vem cá!','Preciso de ajuda','Vamos construir juntos?','Ficou ótimo!','Obrigado!','Já vou!','Até mais!'];
const MAXIMO=6;
let sala=null,clienteSB=null;
// apelidos só de lista: ninguém digita texto que os outros vão ler
const AP_A=['Jangada','Caju','Coqueiro','Falésia','Iguana','Tatu','Gaivota','Duna','Concha','Farol'],AP_B=['Azul','Verde','Feliz','Veloz','Gentil','Valente','Brilhante','Forte'];
const limpo=t=>{const [a,b,...r]=String(t||'').split(' ');return !r.length&&AP_A.includes(a)&&AP_B.includes(b)?a+' '+b:'';};
const novoCodigo=()=>Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');
const manda=m=>sala?.canal.send({type:'broadcast',event:'m',payload:{...m,id:sala.id}});
const obrasValidas=l=>(Array.isArray(l)?l:[]).filter(o=>OBRAS[o?.t]&&Number.isInteger(o.i)&&Number.isInteger(o.k)&&o.i>=0&&o.i<6&&o.k>=0&&o.k<6).slice(0,36).map(o=>({t:o.t,i:o.i,k:o.k}));
const moveisValidos=l=>(Array.isArray(l)?l:[]).filter(m=>MOVEIS[m?.k]&&[m.x,m.y,m.z].every(Number.isFinite)).slice(0,60);
const blocoValido=(i,v)=>Number.isInteger(i)&&i>=0&&i<mundo.length&&(v===0||!!B[v]);
const bauValido=c=>Object.fromEntries(Object.entries(c&&typeof c==='object'?c:{}).filter(([id,q])=>B[id]&&Number.isInteger(q)&&q>0&&q<=99999).slice(0,200));
const bausValidos=l=>Object.fromEntries(Object.entries(l&&typeof l==='object'?l:{}).filter(([i])=>blocoValido(+i,153)).slice(0,100).map(([i,c])=>[i,bauValido(c)]));
const marcaObras=()=>JSON.stringify([X.obras,X.moveis]);
function painelSala(){
  if(sala)return mostrar(`<h2>Sala ${sala.cod}</h2><p>Jogadores: ${[esc(sala.apelido)+' (você)',...[...sala.outros.values()].map(o=>esc(o.n))].join(', ')}<br>${sala.dono?'Passe o código para os colegas e deixe o jogo aberto.':'Você está no mapa de quem criou a sala.'}</p>`,[['Falar',falar],
    ...(sala.dono?[...sala.outros].map(([id,o])=>[`Tirar ${o.n} da sala`,()=>{manda({t:'fora',para:id});sala.banidos.add(id);tirarJogador(id);painelSala();}]):[]),
    ['Sair da sala',()=>{fechar();sairSala();}],['Fechar',fechar]]),void caixa.classList.add('longo');
  const sorteia=l=>l[Math.random()*l.length|0],lista=(id,l)=>{const v=sorteia(l);return `<select id="${id}">${l.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('')}</select>`;};
  mostrar(`<h2>Jogar juntos</h2><p>Até ${MAXIMO} jogadores no mesmo mapa. Jogue só com quem você conhece e não passe o código a estranhos.</p><p>Seu apelido: ${lista('ap1',AP_A)} ${lista('ap2',AP_B)}</p><input id="codsala" maxlength="5" placeholder="Código da sala (para entrar)" autocapitalize="characters">`,[]);
  const ap=()=>limpo(document.getElementById('ap1').value+' '+document.getElementById('ap2').value);
  botao('Entrar na sala',()=>{const c=document.getElementById('codsala').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!ap())return aviso('Escreva um apelido.');if(c.length!==5)return aviso('O código tem 5 letras ou números.');abrirSala(c,false,ap());});
  botao('Criar uma sala no meu mapa',()=>{if(!ap())return aviso('Escreva um apelido.');abrirSala(novoCodigo(),true,ap());});
  botao('Fechar',fechar);caixa.classList.add('longo');
}
function falar(){mostrar('<h2>Falar</h2>',FRASES.map((f,i)=>[f,()=>{fechar();manda({t:'frase',f:i});aviso(`Você: ${f}`);}]).concat([['Fechar',fechar]]));caixa.classList.add('longo');}
function faixa_(){
  const el=document.getElementById('visita');document.getElementById('visita-falar').style.display=sala?'block':'none';
  if(!sala){el.style.display='none';return;}
  el.style.display='flex';document.getElementById('visita-nome').textContent=`Sala ${sala.cod} · ${sala.outros.size+1} jogador(es)`;
  document.getElementById('visita-sair').textContent='Sair da sala';
}
async function abrirSala(cod,dono,apelido){
  if(visita)sairVisita();
  mostrar('<h2>Conectando…</h2>',[['Cancelar',()=>{sairSala();fechar();}]]);
  const s=sala={cod,dono,apelido,banidos:new Set(),id:Math.random().toString(36).slice(2,10),outros:new Map(),fila:[],t:0,parado:0,ult:'',obras:'',pronto:false,remoto:false,modo:criativo};
  try{
    if(!clienteSB){const {createClient}=await import(SB_LIB);clienteSB=createClient(SB_URL,SB_CHAVE,{auth:{persistSession:false}});}
    if(sala!==s)return;
    s.canal=clienteSB.channel('beberibe-'+cod,{config:{broadcast:{self:false}}});
    s.canal.on('broadcast',{event:'m'},({payload})=>{if(sala===s&&payload&&typeof payload.id==='string')receber(payload);});
    s.canal.subscribe(status=>{
      if(sala!==s)return;
      if(status==='SUBSCRIBED'){
        clearTimeout(s.espera);
        if(s.dono){s.pronto=true;s.obras=marcaObras();fechar();faixa_();aviso(`Sala criada! Código: ${s.cod}`,6000);}
        else{manda({t:'ola',n:s.apelido,g:guia});s.espera=setTimeout(()=>{if(sala===s&&!s.pronto){sairSala();mostrar('<h2>Sala não encontrada</h2><p>Confira o código e veja se quem criou está com o jogo aberto.</p>',[['Tentar de novo',painelSala],['Fechar',fechar]]);}},8000);}
      }else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')falhou(s);
    });
    s.espera=setTimeout(()=>falhou(s),12000);
  }catch{falhou(s);}
}
function falhou(s){
  if(sala!==s||s.pronto)return;sairSala();
  mostrar('<h2>Sem conexão</h2><p>Não consegui conectar à sala. Verifique a internet. Jogar juntos funciona no endereço do jogo na internet.</p>',[['Fechar',fechar]]);
}
function sairSala(){
  const s=sala;if(!s)return;
  if(s.canal){try{s.canal.send({type:'broadcast',event:'m',payload:{t:'tchau',id:s.id}});}catch{}setTimeout(()=>clienteSB?.removeChannel(s.canal),300);}
  clearTimeout(s.espera);for(const id of [...s.outros.keys()])tirarJogador(id);sala=null;faixa_();
  document.getElementById('visita-sair').textContent='Voltar ao meu mapa';
  if(!s.dono&&visita){sairVisita();if(criativo!==s.modo)trocarModo(s.modo);}
}
function jogador(m){
  let o=sala.outros.get(m.id);
  if(!o){
    if(sala.outros.size>=MAXIMO-1)return null;
    const el=document.createElement('div');el.className='ui nomej';document.body.appendChild(el);
    o={el,n:limpo(m.n)||'Colega',g:GUIAS[m.g]?m.g:'ig',pos:null,s:null,fala:'',ate:0};sala.outros.set(m.id,o);
    const meu=o;sprite(GUIAS[o.g].parado,0,-99,0,GUIAS[o.g].alt*1.2).then(sp=>{if(sala?.outros.get(m.id)===meu)meu.s=sp;else{cena.remove(sp);const k=quadros.indexOf(sp);if(k>=0)quadros.splice(k,1);}});
    aviso(`${o.n} entrou na sala.`);faixa_();
  }
  o.visto=performance.now();return o;
}
function tirarJogador(id){
  const o=sala?.outros.get(id);if(!o)return;
  if(o.s){cena.remove(o.s);const k=quadros.indexOf(o.s);if(k>=0)quadros.splice(k,1);}o.el.remove();sala.outros.delete(id);faixa_();
}
function enviarEstado(para){
  const e={};for(const [i,v] of Object.entries(edicoes))e[i]=v;
  manda({t:'estado',para,n:sala.apelido,g:guia,pos:[p.x,p.y,p.z,p.giro],e,o:X.obras,m:X.moveis,b:X.baus||{},saldo:saldo(),criativo});
}
function entrarNoMapa(m){
  const s=sala;clearTimeout(s.espera);
  if(!!m.criativo!==criativo)trocarModo(!!m.criativo);
  s.pronto=true;
  const e={};for(const [i,v] of Object.entries(m.e||{}))if(blocoValido(+i,v))e[i]=v;
  const [x,y,z,g]=(Array.isArray(m.pos)?m.pos:[]).map(Number),obras=obrasValidas(m.o);
  const gasto_=obras.reduce((a,o)=>a+OBRAS[o.t][2],0);
  const d={p:{x:x||24.5,y:y||4,z:z||29.5,vy:0,giro:g||0,incl:0,chao:false},inv:{10:40,16:20,18:30,19:30,22:20,23:4,24:6,25:4,26:2,4:10},sel:10,feito:false,edicoes:e,pegos:[],feito2:false,visitados:[],casaFeita:false,acertos:0,erros:0,minutos:0,guia,nome:s.apelido,barco:false,
    X:{...estadoNovo(),obras,moveis:moveisValidos(m.m),baus:bausValidos(m.b),bonus:(Number(m.saldo)||0)+gasto_-150}};
  visitarMapa(para64(JSON.stringify(d)),true);
  Object.assign(p,d.p);atualizarPedacos(999);s.obras=marcaObras();fechar();faixa_();aviso('Você entrou na sala!',4000);
}
function aplicarObras(o,m){
  const obras=obrasValidas(o),mov=moveisValidos(m);
  for(const n of obras)if(!X.obras.some(a=>a.i===n.i&&a.k===n.k&&a.t===n.t)){const [x,z]=origem(n);
    for(const id of Object.keys(edicoes)){const [ex,ey,ez]=pos3(+id);if(ex>=x&&ex<x+5&&ez>=z&&ez<z+5&&ey>=1)delete edicoes[id];}}
  const mudou=JSON.stringify(obras)!==JSON.stringify(X.obras);
  if(mudou){X.obras=obras;sincronizar();gerar();for(const [i,v] of Object.entries(edicoes))mundo[i]=v;circuitos();redesenhar();montarObras();}
  if(JSON.stringify(mov)!==JSON.stringify(X.moveis)){X.moveis=mov;montarMoveis();}
  sala.obras=marcaObras();salvar();
}
function receber(m){
  const s=sala;
  if(s.banidos.has(m.id))return;
  if(m.t==='fora'){if(m.para===s.id&&m.id===s.donoId){sairSala();mostrar('<h2>Você saiu da sala</h2><p>Quem criou a sala tirou você dela.</p>',[['Fechar',fechar]]);}return;}
  if(m.t==='tchau'){const o=s.outros.get(m.id);if(!s.dono&&m.id===s.donoId){sairSala();return mostrar('<h2>Sala encerrada</h2><p>Quem criou a sala saiu. Você voltou ao seu mapa.</p>',[['Fechar',fechar]]);}
    if(o){aviso(`${o.n} saiu.`);tirarJogador(m.id);}return;}
  if(m.t==='estado'){if(!s.dono&&m.para===s.id&&!s.pronto){s.donoId=m.id;entrarNoMapa(m);if(sala===s){const o=jogador(m);if(o)o.pos=(Array.isArray(m.pos)?m.pos:[]).slice(0,3).map(Number);}}return;}
  if(m.t==='cheio'){if(m.para===s.id&&!s.pronto){sairSala();mostrar('<h2>Sala cheia</h2><p>Essa sala já tem o máximo de jogadores.</p>',[['Fechar',fechar]]);}return;}
  if(!s.pronto)return;
  if(m.t==='ola'&&s.dono&&s.outros.size>=MAXIMO-1&&!s.outros.has(m.id))return manda({t:'cheio',para:m.id});
  const o=jogador(m);if(!o)return;
  if(m.t==='ola'){if(s.dono)enviarEstado(m.id);s.ult='';}
  if(m.t==='pos'){const a=(Array.isArray(m.p)?m.p:[]).map(Number);if(a.length===3&&a.every(Number.isFinite))o.pos=a;}
  if(m.t==='frase'&&FRASES[m.f]){o.fala=FRASES[m.f];o.ate=performance.now()+5000;aviso(`${o.n}: ${FRASES[m.f]}`);tocar('clique');}
  if(m.t==='edit'&&Array.isArray(m.e)){s.remoto=true;for(const par of m.e.slice(0,100)){const [i,v]=par||[];if(blocoValido(i,v)&&mundo[i]!==v)mudar(...pos3(i),v);}s.remoto=false;}
  if(m.t==='obras')aplicarObras(m.o,m.m);
  if(m.t==='bau'&&blocoValido(m.i,153)&&mundo[m.i]===153){X.baus??={};X.baus[m.i]=bauValido(m.c);salvar();}
}
const projetado=new THREE.Vector3();
function rede(dt){
  const s=sala;if(!s||!s.pronto)return;
  const agora=performance.now(),n=s.outros.size+1;
  if((s.t+=dt)>=Math.max(.4,n*n/60)){
    s.parado+=s.t;s.t=0;
    const atual=[p.x,p.y,p.z].map(v=>+v.toFixed(1)),txt=atual.join();
    if(txt!==s.ult||s.parado>4){s.ult=txt;s.parado=0;manda({t:'pos',n:s.apelido,g:guia,p:atual});}
    if(s.fila.length)manda({t:'edit',n:s.apelido,g:guia,e:s.fila.splice(0,100)});
    const marca=marcaObras();if(marca!==s.obras){s.obras=marca;manda({t:'obras',n:s.apelido,g:guia,o:X.obras,m:X.moveis});}
  }
  for(const [id,o] of s.outros){
    if(agora-o.visto>30000){if(!s.dono&&id===s.donoId){sairSala();mostrar('<h2>Sala encerrada</h2><p>Perdemos o contato com quem criou a sala.</p>',[['Fechar',fechar]]);return;}tirarJogador(id);continue;}
    if(!o.s||!o.pos){o.el.style.display='none';continue;}
    const q=o.s.position;if(q.y<-50)q.set(...o.pos);else q.lerp(projetado.set(...o.pos),Math.min(1,dt*6));
    projetado.set(q.x,q.y+2,q.z).project(cam);
    const ve=!alto&&painel.style.display==='none'&&projetado.z<1&&Math.abs(projetado.x)<1&&Math.abs(projetado.y)<1;
    o.el.style.display=ve?'block':'none';
    if(ve){o.el.style.left=(projetado.x+1)/2*innerWidth+'px';o.el.style.top=(1-projetado.y)/2*innerHeight+'px';o.el.textContent=agora<o.ate?`${o.n}: ${o.fala}`:o.n;}
  }
}
addEventListener('pagehide',()=>sairSala());

/* ---------- campo, laboratório e móveis ---------- */
const figc=(k,emoji,c='ico')=>ARTE[k]?fig(k,c):`<span>${emoji}</span>`;
const CULTURAS={mandioca:['Mandioca',2],cajueiro:['Cajueiro',3],milho:['Milho',3],feijao:['Feijão',3]};
const galinhaPerto=()=>bichosVivos.some(b=>b.n==='galinha'&&b.s.visible&&longe([b.s.position.x,b.s.position.z])<1.8);
function alimentar(){
  if(X.com.milho<1)return aviso('Plante e colha milho para alimentar as galinhas.');
  X.com.milho--;X.gal=45;tocar('coletar');salvar();aviso('Galinhas alimentadas! Volte daqui a pouco para pegar os ovos.');
}
function ovos(){
  X.com.ovo+=2;X.gal=-1;X.bonus+=5;tocar('coletar');salvar();aviso('2 ovos na mochila!');
  if(!X.feitos.galinhas)setTimeout(()=>medalhar('galinhas','Criador'),600);
}
function receita(html,pode,fazer){const b=botao('',fazer);b.className='receita';b.innerHTML=html;b.disabled=!pode;return b;}
function laboratorio(){
  mostrar(`<h2>Laboratório</h2><p>Transforme o que você colheu.${X.turbo>0?' Você está veloz!':''}</p>`,[]);
  const tem=(k,n)=>criativo||X.com[k]>=n,gasta=(k,n)=>{if(!criativo)X.com[k]-=n;},pronto=()=>{tocar('coletar');salvar();laboratorio();};
  receita(`${X.com.caju}/2 Caju → ${fig(26)}<b>Suco de caju (${X.com.suco})</b>`,tem('caju',2),()=>{gasta('caju',2);X.com.suco++;pronto();
    if(!X.feitos.laboratorio)medalhar('laboratorio','Cientista');});
  receita(`<b>Beber suco: correr mais rápido por 1 minuto</b>`,X.com.suco>0&&X.turbo<=0,()=>{X.com.suco--;X.turbo=60;tocar('agua');salvar();fechar();aviso('Você está veloz por 1 minuto!');});
  const areia=inv[4]||0;
  receita(`${areia}/2 Areia branca + ${X.com.peixe}/1 Peixe → <b>Máscara de mergulho</b>${X.mascara?' ✔':''}`,!X.mascara&&(criativo||(areia>=2&&X.com.peixe>=1)),()=>{if(!criativo){inv[4]-=2;X.com.peixe--;}X.mascara=true;barra();pronto();aviso('Mergulhe no mar para achar conchas!',4000);});
  const ped=inv[16]||0,mad=inv[10]||0;
  if(!X.pa)receita(`${ped}/2 Pedra + ${mad}/2 Madeira → <b>Pá reforçada</b>`,criativo||(ped>=2&&mad>=2),()=>{if(!criativo){inv[16]-=2;inv[10]-=2;}X.pa=X.paLigada=true;barra();pronto();});
  else receita(`<b>Pá reforçada: ${X.paLigada?'ligada (cava vários blocos)':'desligada'}</b>`,true,()=>{X.paLigada=!X.paLigada;pronto();});
  botao('Voltar',oficina);botao('Fechar',fechar);
}
const MOVEIS={rede:['Rede de dormir',{20:2,10:2},1.4],lixeira:['Lixeira',{10:3},1.2],banco:['Banco de praça',{10:3},1],mesa:['Mesa',{10:4},1],estante:['Estante',{10:5},1.8],cama:['Cama de madeira',{10:3,67:2},1.1]};
let movelSprites=[],vezMoveis=0;
async function montarMoveis(){
  const vez=++vezMoveis,novos=[];
  for(const m of X.moveis)if(ARTE[m.k])novos.push(await sprite(m.k,m.x,m.y,m.z,MOVEIS[m.k][2]));
  const tira=l=>l.forEach(s=>{cena.remove(s);const k=quadros.indexOf(s);if(k>=0)quadros.splice(k,1);});
  if(vez!==vezMoveis)return tira(novos);
  tira(movelSprites);movelSprites=novos;
}
function moveis(){
  mostrar('<h2>Móveis</h2><p>O móvel é colocado na sua frente.</p>',[]);
  for(const [k,[n,g]] of Object.entries(MOVEIS)){
    if(!ARTE[k])continue;
    const pode=criativo||Object.entries(g).every(([i,q])=>(inv[i]||0)>=q);
    receita(Object.entries(g).map(([i,q])=>`${ico(i)}${inv[i]||0}/${q}`).join(' + ')+` → <b>${n}</b>`,pode,()=>{
      if(!criativo)for(const [i,q] of Object.entries(g))inv[i]-=q;
      const x=p.x-Math.sin(p.giro)*2,z=p.z-Math.cos(p.giro)*2;X.moveis.push({k,x,y:chaoEm(x,z),z});
      tocar('colocar');barra();salvar();fechar();montarMoveis();});
  }
  if(X.moveis.length)botao('Retirar o último móvel',()=>{X.moveis.pop();salvar();fechar();montarMoveis();});
  botao('Voltar',oficina);botao('Fechar',fechar);caixa.classList.add('longo');
}
let mergulho=0;
function campo(dt){
  if(X.gal>0)X.gal=Math.max(0,X.gal-dt);
  if(X.turbo>0){X.turbo-=dt;if(X.turbo<=0)aviso('O efeito do suco passou.');}
  if(X.mascara&&!barco&&ler(Math.floor(p.x),Math.floor(p.y+1.55),Math.floor(p.z))===7){
    if((mergulho+=dt)>8){mergulho=0;X.com.concha++;X.bonus+=3;tocar('coletar');salvar();aviso(`Você achou uma concha no fundo! Total: ${X.com.concha}`);}
  }
  for(const [x,y,z] of bombas)PLOTS.forEach(([a,c],i)=>{const q=X.plots[i];if(q&&q.s===1&&Math.hypot(a-x,c-z)<=4){q.s=2;q.t=0;salvar();}});
}

/* ---------- vista de cima ---------- */
let alto=null,euAlto=null,arrasto=null;
const INCL_ALTO=.96;
const distAlto=()=>{const t=Math.tan(cam.fov*Math.PI/360),r=alto.tudo?124:23;return Math.max(r/(t*cam.aspect),r*(alto.tudo?.6:1)*Math.sin(INCL_ALTO)/t)/alto.zoom;};
function focoAlto(tudo){alto.tudo=tudo;alto.zoom=1;alto.giro=0;alto.x=tudo?W/2:CX+18;alto.z=tudo?Z0+PROF/2:CZ+18;document.getElementById('alto-qual').textContent=tudo?'Meu município':'Mapa todo';}
async function verDeCima(tudo=false){
  fechar();document.exitPointerLock?.();Object.keys(tecla).forEach(k=>tecla[k]=false);largar();soltar();
  alto={};focoAlto(tudo);document.body.classList.add('alto');
  cam.far=1500;cam.updateProjectionMatrix();cena.fog.near=1000;cena.fog.far=2000;
  if(ceuMesh)ceuMesh.visible=false;if(solS)solS.visible=false;nuvens.forEach(n=>n.visible=false);contorno.visible=false;
  if(!euAlto){const s=await sprite(GUIAS[guia].parado,p.x,p.y,p.z,4);s.userData.im=texturas[GUIAS[guia].parado].image;euAlto=s;}
  euAlto.visible=!!alto;atualizarPedacos(999);
  aviso('Arraste para passear. Use Girar, + e − para ver melhor.',3500);
}
function sairDeCima(){
  if(!alto)return;alto=null;arrasto=null;document.body.classList.remove('alto');
  cam.far=200;cam.updateProjectionMatrix();cena.fog.near=30;cena.fog.far=70;
  if(ceuMesh)ceuMesh.visible=true;if(solS)solS.visible=true;nuvens.forEach(n=>n.visible=true);if(euAlto)euAlto.visible=false;
}
const zoomAlto=k=>alto.zoom=Math.max(.7,Math.min(alto.tudo?6:2.5,alto.zoom*k));
function arrastar(dx,dy){
  const u=2*distAlto()*Math.tan(cam.fov*Math.PI/360)/innerHeight,c=Math.cos(alto.giro),n=Math.sin(alto.giro),v=dy*u/Math.sin(INCL_ALTO);
  alto.x=Math.max(0,Math.min(W,alto.x-c*dx*u-n*v));alto.z=Math.max(Z0,Math.min(D,alto.z+n*dx*u-c*v));
}
function camaraDeCima(dt){
  const lado=(tecla.r||tecla.er?1:0)-(tecla.l||tecla.el?1:0),frente=(tecla.f?1:0)-(tecla.b?1:0);
  if(lado||frente)arrastar(-lado*dt*innerHeight*.5,frente*dt*innerHeight*.5);
  const d=distAlto(),h=d*Math.cos(INCL_ALTO);
  cam.position.set(alto.x+Math.sin(alto.giro)*h,4+d*Math.sin(INCL_ALTO),alto.z+Math.cos(alto.giro)*h);cam.lookAt(alto.x,4,alto.z);
  if(euAlto){const e=alto.tudo?12/Math.sqrt(alto.zoom):3,im=euAlto.userData.im;euAlto.scale.set(e*im.width/im.height,e,1);euAlto.position.set(p.x,Math.max(4,p.y),p.z);}
}

/* ---------- meu município: construções e ecossistema ---------- */
const OBRAS={
 casa:['Casa','Cidade',10,19],escola:['Escola','Cidade',30,'escola'],posto:['Posto de saúde','Cidade',30,'posto'],mercado:['Feira','Cidade',15,38],igreja:['Igreja','Cidade',40,36],praca:['Praça','Cidade',15,'praca'],
 horta:['Horta','Campo',20,'mandioca'],cajueiro:['Cajueiro','Campo',8,'cajueiro'],galinheiro:['Galinheiro','Campo',10,'galinha'],jumento:['Jumento','Campo',12,'jumento'],
 coqueiral:['Coqueiral','Natureza',8,9],lagoa:['Lagoa','Natureza',20,7],
 poco:['Cisterna','Água e energia',15,'cisterna'],torre:['Torre eólica','Água e energia',35,35],lixeira:['Coleta seletiva','Água e energia',10,'lixeira']};
const BASE_PLOTS=PLOTS.length,BASE_CAJU=CAJUEIROS.length;
const origem=o=>[CX+o.i*6+1,CZ+o.k*6+1];
function blocosObra(o){
  const [x,z]=origem(o);
  if(o.t==='casa')casa(x,z,19,18);
  if(o.t==='praca')for(let a=0;a<5;a++)for(let b=0;b<5;b++)por(x+a,3,z+b,16);
  if(o.t==='horta'){for(const [a,b] of [[1,1],[3,1],[1,3],[3,3]])por(x+a,3,z+b,21);}
  if(o.t==='lagoa'){for(let a=0;a<5;a++)for(let b=0;b<5;b++){const meio=a>0&&a<4&&b>0&&b<4;por(x+a,3,z+b,meio?7:1);if(meio){por(x+a,2,z+b,7);por(x+a,1,z+b,13);}}}
  if(o.t==='coqueiral'){palmeira(x+1,z+1);palmeira(x+3,z+3);}
}
function sincronizar(){
  PLOTS.length=BASE_PLOTS;CAJUEIROS.length=BASE_CAJU;
  for(const o of X.obras){const [x,z]=origem(o);
    if(o.t==='horta')for(const [a,b] of [[1,1],[3,1],[1,3],[3,3]])PLOTS.push([x+a,z+b]);
    if(o.t==='cajueiro')CAJUEIROS.push([x+2.5,z+2.5,0]);}
  while(X.plots.length<PLOTS.length)X.plots.push({s:0,tipo:'',t:0});
  X.plots.length=PLOTS.length;
}
let obraSprites=[],vezObras=0;
async function montarObras(){
  const vez=++vezObras,novos=[];
  for(const b of bichosVivos.filter(b=>b.obra)){obraSprites.push(b.s);}
  for(let i=bichosVivos.length-1;i>=0;i--)if(bichosVivos[i].obra)bichosVivos.splice(i,1);
  for(const s of obraSprites){cena.remove(s);const k=quadros.indexOf(s);if(k>=0)quadros.splice(k,1);}
  obraSprites=[];
  while(plantas.length<PLOTS.length){const [x,z]=PLOTS[plantas.length];plantas.push(await sprite('muda',x+.5,4,z+.5,.6));}
  plantas.forEach((s,i)=>{if(PLOTS[i])s.position.set(PLOTS[i][0]+.5,4,PLOTS[i][1]+.5);else s.visible=false;});
  const sp=async(n,x,z,alt)=>{const s=await sprite(n,x,4,z,alt);novos.push(s);return s;};
  const bicho=async(n,x,z,alt,direita)=>bichosVivos.push({obra:true,n,x,z,r:1.2,alt,direita,fato:'',s:await sprite(n,x,4,z,alt),f:x+z,antes:x,disse:false});
  for(const o of [...X.obras]){
    const [x,z]=origem(o),mx=x+2.5,mz=z+2.5;
    if(o.t==='mercado')await sp(38,mx,mz,3.2);
    if(o.t==='igreja')await sp(36,mx,mz,6.5);
    if(o.t==='torre')await sp(35,mx,mz,9);
    if(o.t==='lixeira')await sp('lixeira',mx,mz,1.5);
    if(o.t==='cajueiro')await sp('cajueiro',mx,mz,3.8);
    if(o.t==='praca')await sp('praca',mx,mz,3.6);
    if(o.t==='escola')await sp('escola',mx,mz,2.9);
    if(o.t==='posto')await sp('posto',mx,mz,3.8);
    if(o.t==='poco')await sp('cisterna',mx,mz,2.6);
    if(o.t==='galinheiro'){await bicho('galinha',mx-1,mz,.6,true);await bicho('galinha',mx+1,mz+1,.6,true);}
    if(o.t==='jumento')await bicho('jumento',mx,mz,1.5,false);
  }
  if(vez===vezObras)obraSprites.push(...novos);else novos.forEach(s=>{cena.remove(s);quadros.splice(quadros.indexOf(s),1);});
}
const gasto=()=>X.obras.reduce((a,o)=>a+OBRAS[o.t][2],0);
const saldo=()=>150+25*medalhas()+X.bonus-gasto();
function indicadores(){
  const n=t=>X.obras.filter(o=>o.t===t).length,c=n('casa'),lim=v=>Math.round(Math.max(0,Math.min(100,v)));
  const por_=(tem,cada)=>tem*100/Math.max(1,Math.ceil(c/cada));
  const verde=n('cajueiro')+n('coqueiral')+n('lagoa')+n('praca'),obra=c+n('escola')+n('posto')+n('mercado')+n('igreja')+n('torre');
  return [['Moradia',lim(c*20),'Construa casas (5 completam).'],
   ['Água',lim(por_(n('poco')+n('lagoa'),3)),'Faça cisternas ou lagoas: uma para cada 3 casas.'],
   ['Alimento',lim((n('horta')*30+n('cajueiro')*12+n('galinheiro')*20+n('mercado')*15+n('coqueiral')*8)*4/Math.max(4,c)),'Plante hortas e cajueiros, crie galinhas ou abra uma feira.'],
   ['Escola e saúde',lim(n('escola')*50+n('posto')*50),'A cidade precisa de uma escola e de um posto de saúde.'],
   ['Energia limpa',lim(por_(n('torre'),4)),'Instale torres eólicas: uma para cada 4 casas.'],
   ['Coleta de lixo',lim(por_(n('lixeira'),3)),'Coloque coleta seletiva: uma para cada 3 casas.'],
   ['Área verde',lim(verde*100/Math.max(3,obra*.6)),'Plante coqueirais e cajueiros, faça lagoas e praças.'],
   ['Animais',lim(n('lagoa')*40+verde*8+(n('galinheiro')+n('jumento'))*20),'Os animais precisam de água, sombra e lugar para viver.']];
}
const nivel=ind=>{const m=Math.min(...ind.map(i=>i[1])),media=ind.reduce((a,i)=>a+i[1],0)/ind.length,c=X.obras.filter(o=>o.t==='casa').length;
  return m>=90?'Ecossistema completo':m>=60?'Cidade sustentável':c>=4&&media>=40?'Vila':c>=2?'Povoado':'Terreno vazio';};
const noTerreno=()=>p.x>CX-4&&p.x<CX+40&&p.z>CZ-4&&p.z<CZ+40;
function loteNaFrente(){const i=Math.floor((p.x-Math.sin(p.giro)*5-CX)/6),k=Math.floor((p.z-Math.cos(p.giro)*5-CZ)/6);return i>=0&&i<6&&k>=0&&k<6?[i,k]:null;}
function redesenharLote(o){const [x,z]=origem(o);for(const a of [-3,2,8])for(const b of [-3,2,8])redesenhar(Math.max(0,Math.min(W-1,x+a)),Math.max(Z0,z+b));}
function construir(t){
  const l=loteNaFrente();
  if(!l){aviso('Olhe para um lote do seu terreno.');return fechar();}
  if(X.obras.some(o=>o.i===l[0]&&o.k===l[1])){aviso('Esse lote já tem uma construção. Vire para outro.');return fechar();}
  if(!criativo&&saldo()<OBRAS[t][2])return;
  const o={t,i:l[0],k:l[1]},[x,z]=origem(o);
  if(p.x>x-.4&&p.x<x+5.4&&p.z>z-.4&&p.z<z+5.4){aviso('Saia de cima do lote para construir.');return fechar();}
  for(const id of Object.keys(edicoes)){const n=+id,ex=n%W,ez=Math.floor(n/W)%PROF+Z0,ey=Math.floor(n/(W*PROF));if(ex>=x&&ex<x+5&&ez>=z&&ez<z+5&&ey>=1)delete edicoes[id];}
  X.obras.push(o);sincronizar();blocosObra(o);redesenharLote(o);montarObras();tocar('colocar');salvar();fechar();
  const ind=indicadores(),fraco=[...ind].sort((a,b)=>a[1]-b[1])[0];
  aviso(`${OBRAS[t][0]} pronta! ${fraco[1]<60?GUIAS[parceiro()].nome+': '+fraco[2]:nivel(ind)}`,4500);
  premiarCidade();
}
function desfazer(){
  if(!X.obras.pop())return;
  sincronizar();gerar();for(const [i,v] of Object.entries(edicoes))mundo[i]=v;redesenhar();montarObras();salvar();projetos();
}
function premiarCidade(){
  if(criativo)return;
  const m=Math.min(...indicadores().map(i=>i[1]));
  setTimeout(()=>{
    if(painel.style.display!=='none')return;
    if(m>=60&&!X.feitos.cidade)medalhar('cidade','Cidade sustentável');
    else if(m>=90&&!X.feitos.ecossistema)medalhar('ecossistema','Ecossistema completo');
  },900);
}
const icoObra=v=>typeof v==='number'&&v<=21?ico(v):fig(v);
function irTerreno(){barco=carro=false;Object.assign(p,{x:201,y:4,z:-34.5,vy:0,giro:0,incl:-.15});atualizarPedacos(999);fechar();aviso('Este é o seu terreno. Olhe para um lote e toque em Construir.',4500);}
let aba='Cidade';
function projetos(){
  const ind=indicadores();
  mostrar(`<h2>Meu município</h2><p><b>${nivel(ind)}</b> · ${criativo?'construção livre':saldo()+' pontos'}</p>`,[]);
  caixa.classList.add('longo');
  if(noTerreno()){
    const abas=document.createElement('div');abas.className='abas';caixa.appendChild(abas);
    for(const a of [...new Set(Object.values(OBRAS).map(o=>o[1])),'Ecossistema']){const b=document.createElement('button');b.textContent=a;b.className=a===aba?'sel':'';b.onclick=()=>{aba=a;projetos();};abas.appendChild(b);}
    if(aba==='Ecossistema'){
      const d=document.createElement('div');d.className='barras';
      d.innerHTML=ind.map(([n,v,dica])=>`<div><span>${n}: ${v}%</span><i><b style="width:${v}%"></b></i>${v<90?`<small>${dica}</small>`:''}</div>`).join('')+'<p>Meta: todas em 60% para Cidade sustentável e em 90% para Ecossistema completo.</p>';
      caixa.appendChild(d);
    }else for(const [t,[n,g,custo,img]] of Object.entries(OBRAS)){
      if(g!==aba)continue;
      const b=botao('',()=>construir(t));b.className='receita';b.innerHTML=`${icoObra(img)} ${n}${criativo?'':` · ${custo} pontos`}`;b.disabled=!criativo&&saldo()<custo;
    }
    botao('Ver de cima',()=>verDeCima());
    botao('Desafios',desafios);botao('Robô programável',painelRobo);botao('Jogar juntos (sala)',painelSala);
    if(X.obras.length)botao('Desfazer a última construção',desfazer);
  }else{
    const d=document.createElement('p');d.innerHTML='Você ganhou um terreno para criar o seu município. Construa casas e serviços, plante, cuide da água, da energia, do lixo e dos animais até formar um ecossistema completo.<br><br>Ganhe pontos com medalhas, colheitas, pesca e coleta de lixo.';caixa.appendChild(d);
    botao('Ir para o meu terreno',irTerreno);
    botao('Ver meu município de cima',()=>verDeCima());
    botao('Robô programável',painelRobo);
  }
  botao('Fechar',fechar);
}

/* ---------- guardar e carregar o progresso ---------- */
function codigo(){
  salvar();const txt=btoa(unescape(encodeURIComponent(JSON.stringify({...JSON.parse(localStorage.getItem(chaveModo())||'{}'),trilha:lerTrilha()}))));
  mostrar('<h2>Guardar progresso</h2><p>Copie o código e guarde. Para continuar em outro aparelho, cole aqui e toque em Carregar.</p><textarea id="cod" rows="5"></textarea>',[['Copiar o meu código',()=>{
    const a=document.getElementById('cod');a.value=txt;a.select();(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).catch(()=>document.execCommand('copy'));aviso('Código copiado');
  }],['Carregar o código colado',()=>{
    try{
      if(visita||sala)return aviso('Saia da sala ou da visita antes de carregar um código.');
      const j=decodeURIComponent(escape(atob(document.getElementById('cod').value.trim()))),d=JSON.parse(j);
      if(!d.p||!d.inv||!d.X)throw 0;
      if(d.trilha&&d.trilha.q){const q={};for(const [k,v] of Object.entries(d.trilha.q))if(/^[a-z0-9-]{1,40}$/.test(k)&&Array.isArray(v))q[k]=[0,1,2].map(i=>Number(v[i])||0);gravarTrilha({q});}
      delete d.trilha;const meu=nome;d.nome=meu;localStorage.setItem(chaveModo(),JSON.stringify(d));abrirSalvo();reiniciar();atualizarPedacos(999);fechar();aviso('Progresso carregado!');
    }catch{aviso('Código inválido.');}
  }],['Voltar',ajustes]]);
  caixa.classList.add('longo');
}

/* ---------- painéis ---------- */
const painel=document.getElementById('painel'),caixa=document.getElementById('caixa');
function botao(rot,fn){const b=document.createElement('button');b.textContent=rot;b.onclick=fn;caixa.appendChild(b);ajustarCaixa();return b;}
function ajustarCaixa(){caixa.classList.remove('longo');const semFigura=!caixa.querySelector(':scope>img');if(caixa.scrollHeight>innerHeight*.9||(semFigura&&caixa.scrollHeight>360))caixa.classList.add('longo');}
function mostrar(html,botoes){
  if(document.body.classList.contains('livro'))livro(false);
  caixa.innerHTML=html;
  for(const [rot,fn] of botoes) botao(rot,fn);
  caixa.scrollTop=0;
  document.exitPointerLock?.();Object.keys(tecla).forEach(k=>tecla[k]=false);largar();soltar();painel.style.display='flex';ajustarCaixa();
}
const fechar=()=>painel.style.display='none';
const figura=n=>`<img src="${ARTE[n]}" alt="">`;
function conferir(){if(!criativo&&!feito&&METAS.every(i=>(inv[i]||0)>=3))pergunta();}
function pergunta(){
  const m=MISSOES.garrafinha;
  quiz('Desafio das falésias',m.p,m.op,m.dica,()=>{METAS.forEach(i=>inv[i]-=3);feito=true;premio('Garrafinha pronta!','A areia colorida é matéria-prima do artesanato de Beberibe.');},'garrafinha');
}

/* ---------- sons ---------- */
let audio,mestre,gMus,gFx,mudo=false,passoEm=0,molhado=false;
const cfg={musica:.5,efeitos:.8,giro:1};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('beberibeCfg')));}catch{}
function aplicarCfg(){if(gMus){gMus.gain.value=cfg.musica;gFx.gain.value=cfg.efeitos;}try{localStorage.setItem('beberibeCfg',JSON.stringify(cfg));}catch{}}
const buffers={};
try{mudo=localStorage.getItem(CHAVE+'mudo')==='1';}catch{}
async function ligarSom(){
  if(audio){audio.resume();return;}
  audio=new (window.AudioContext||window.webkitAudioContext)();
  audio.resume();
  mestre=audio.createGain();mestre.gain.value=mudo?0:1;mestre.connect(audio.destination);
  gMus=audio.createGain();gFx=audio.createGain();gMus.connect(mestre);gFx.connect(mestre);aplicarCfg();
  for(const [k,url] of Object.entries(window.SONS)){
    const bin=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
    audio.decodeAudioData(bin.buffer).then(b=>{
      buffers[k]=b;
      if(k==='mar')tocar(k,.36,true);
    }).catch(()=>{});
  }
  musicaDeFundo(audio,gMus,.6,()=>tocar('musica',.6,true));
}
function tocar(k,vol=.8,repetir=false){
  if(!buffers[k]||(mudo&&!repetir))return;
  const f=audio.createBufferSource(),g=audio.createGain();
  f.buffer=buffers[k];f.loop=repetir;g.gain.value=vol;f.connect(g).connect(repetir?gMus:gFx);f.start();
}
let somCorrida=null;
function tocarFonte(k,vol){
  if(!buffers[k]||mudo)return null;
  const f=audio.createBufferSource(),g=audio.createGain();f.buffer=buffers[k];g.gain.value=vol;f.connect(g).connect(gFx);f.start();return f;
}
function alternarSom(){
  mudo=!mudo;try{localStorage.setItem(CHAVE+'mudo',mudo?'1':'0');}catch{}
  ligarSom();if(mestre)mestre.gain.value=mudo?0:1;
}
let ronco=null;
function motor(){
  if(!carro||alto||painel.style.display!=='none'||!buffers.motor){if(ronco){ronco.f.stop();ronco=null;}return;}
  if(!ronco){const f=audio.createBufferSource(),g=audio.createGain();f.buffer=buffers.motor;f.loop=true;g.gain.value=0;f.connect(g).connect(gFx);f.start();ronco={f,g};}
  const a=Math.min(1,Math.abs((tecla.f?1:0)-(tecla.b?1:0)-(Math.abs(eixo.y)<.35?0:eixo.y)));
  ronco.f.playbackRate.setTargetAtTime(.8+.8*a,audio.currentTime,.12);ronco.g.gain.setTargetAtTime(.1+.2*a,audio.currentTime,.1);
}
let rio=null;
function riacho(){
  const dx=Math.max(52-p.x,0,p.x-65),dz=Math.max(18-p.z,0,p.z-33),v=alto||painel.style.display!=='none'?0:Math.max(0,1-Math.hypot(dx,dz)/16)*.8;
  if(!v||!buffers.riacho){if(rio){rio.f.stop();rio=null;}return;}
  if(!rio){const f=audio.createBufferSource(),g=audio.createGain();f.buffer=buffers.riacho;f.loop=true;f.loopStart=.06;f.loopEnd=f.buffer.duration-.08;g.gain.value=0;f.connect(g).connect(gFx);f.start(0,.06);rio={f,g};}
  rio.g.gain.setTargetAtTime(v,audio.currentTime,.2);
}
let correndoAgora=false;
function maoBate(){const pa=document.getElementById('pa');pa.classList.remove('bate');void pa.offsetWidth;pa.classList.add('bate','cava');clearTimeout(baixar);baixar=setTimeout(()=>pa.classList.remove('cava'),650);}
function sonsDoPasso(dt){
  if(correndoAgora){if((passoEm-=dt)<=0){passoEm=2.2;somCorrida=tocarFonte('corrida',.5);}}
  else if(somCorrida){try{somCorrida.stop();}catch{}somCorrida=null;passoEm=0;}
  const agua=ler(Math.floor(p.x),Math.floor(p.y+.4),Math.floor(p.z))===7;
  if(agua&&!molhado)tocar('agua');molhado=agua;
  const andando=tecla.f||tecla.b||tecla.el||tecla.er||Math.abs(eixo.y)>=.35;
  if(!correndoAgora&&andando&&p.chao&&!agua&&(passoEm-=dt)<=0){passoEm=.36;tocar('passo',.45);}
}
document.addEventListener('click',e=>{const bt=e.target.closest('button');if(bt){bt.blur();ligarSom();tocar('clique',.4);}},true);
document.addEventListener('visibilitychange',()=>{if(audio)document.hidden?audio.suspend():audio.resume();});

/* ---------- controles ---------- */
const tecla={};
const MAPA={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'el',ArrowLeft:'l',KeyD:'er',KeyR:'x',ArrowRight:'r',Space:'j',ShiftLeft:'c',ShiftRight:'c'};
let janela=null;
addEventListener('keydown',e=>{
  if(painel.style.display!=='none'){
    if(janela&&!e.repeat&&(e.code===janela||e.code==='Escape')){janela=null;fechar();}
    return;
  }
  janela=null;
  if(alto){
    if(e.code==='Escape'||e.code==='KeyT')sairDeCima();
    if(e.code==='Equal'||e.code==='NumpadAdd')zoomAlto(1.25);
    if(e.code==='Minus'||e.code==='NumpadSubtract')zoomAlto(.8);
    if(MAPA[e.code]){tecla[MAPA[e.code]]=true;e.preventDefault();}
    return;
  }
  if(e.code==='KeyT'){verDeCima();return;}
  if(e.code==='Space'&&!e.repeat)toquePulo(e);
  if(e.code==='Backspace'){e.preventDefault();if(!e.repeat)bvoo.click();return;}
  if(!e.repeat){
    if(e.code==='Space')toquePulo();
    if(e.code==='KeyW'){const t=performance.now();if(t-ultW<300)corrida2=true;ultW=t;}
    if(e.code==='KeyE'){mochila();janela='KeyE';}
    if(e.code==='KeyF')agir();
    if(e.code==='KeyG'){projetos();janela='KeyG';}
    if(e.code==='KeyM'){mapa();janela='KeyM';}
  }
  if(MAPA[e.code]){tecla[MAPA[e.code]]=true;e.preventDefault();}
});
addEventListener('keyup',e=>{if(MAPA[e.code])tecla[MAPA[e.code]]=false;if(e.code==='KeyW')corrida2=false;});
addEventListener('blur',()=>Object.keys(tecla).forEach(k=>tecla[k]=false));
function segurar(el,k){
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);tecla[k]=true});
  for(const ev of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(ev,()=>tecla[k]=false);
}
/* botões Voar e Som sempre à mão */
const bvoo=document.getElementById('bvoo'),bsom=document.getElementById('bsom');
bvoo.onclick=()=>{if(carro||barco){aviso('Saia do carro ou do barco para voar.');return;}
  voando=!voando;p.vy=0;aviso(voando?'Voando. Subir: Espaço ou Pular. Descer: Shift ou Descer. Pousar: Backspace ou Pousar.':'Pousando.');botoesRapidos();};
bsom.onclick=()=>{alternarSom();botoesRapidos();};
function botoesRapidos(){
  if(document.body.classList.contains('voando')!==voando){document.body.classList.toggle('voando',voando);bvoo.classList.toggle('sel',voando);bvoo.textContent=voando?'Pousar':'Voar';}
  const i=mudo?'🔇':'🔊';if(bsom.textContent!==i)bsom.textContent=i;
}
/* alavanca analógica */
const eixo={x:0,y:0};
let empurrou=false,corrida2=false,voando=false,ultW=0,ultPulo=0;
function toquePulo(e){const t=e?.timeStamp??performance.now();
  if(!carro&&!barco&&t-ultPulo<350){voando=!voando;p.vy=0;ultPulo=0;botoesRapidos();aviso(voando?'Voando. Espaço ou Pular sobe, Shift ou Descer desce. Dois toques para pousar.':'Pousando.');}
  else ultPulo=t;}
const base=document.getElementById('dpad'),pino=document.getElementById('pino');
let dedoAndar=null;
function mover(e){
  const r=base.getBoundingClientRect(),m=r.width/2;
  let x=(e.clientX-r.left-m)/(m*.7),y=(e.clientY-r.top-m)/(m*.7);
  const n=Math.hypot(x,y);empurrou=n>1.3&&y<-n*.8; // puxar além do topo = correr
  if(n>1){x/=n;y/=n;}
  eixo.x=n<.18?0:x;eixo.y=n<.18?0:y;
  pino.style.transform=`translate(${x*m*.55}px,${y*m*.55}px)`;
}
const soltar=()=>{dedoAndar=null;eixo.x=eixo.y=0;empurrou=false;pino.style.transform='';};
base.addEventListener('pointerdown',e=>{e.preventDefault();dedoAndar=e.pointerId;base.setPointerCapture(e.pointerId);mover(e);});
base.addEventListener('pointermove',e=>{if(e.pointerId===dedoAndar)mover(e);});
for(const ev of ['pointerup','pointercancel','lostpointercapture']) base.addEventListener(ev,soltar);
segurar(document.getElementById('bp'),'j');
document.getElementById('bp').addEventListener('pointerdown',toquePulo);
document.getElementById('bm').onclick=mochila;
document.getElementById('est').onclick=()=>estudar();
document.getElementById('aj').onclick=ajustes;
document.getElementById('of').onclick=oficina;
segurar(document.getElementById('desce'),'c');
const livro=abrir=>{const m=document.getElementById('missao');m.style.display=abrir?'block':'none';document.body.classList.toggle('livro',abrir);m.scrollTop=0;};
document.getElementById('bd').onclick=()=>livro(document.getElementById('missao').style.display!=='block');
document.getElementById('missao').onclick=()=>livro(false);
document.getElementById('missao').addEventListener('wheel',e=>e.stopPropagation());
document.getElementById('dia').onclick=diario;
document.getElementById('mp').onclick=mapa;
document.getElementById('vol').onclick=volume;
document.getElementById('con').onclick=projetos;
document.getElementById('visita-sair').onclick=()=>sala?sairSala():sairVisita();
document.getElementById('visita-nome').onclick=()=>sala&&painelSala();
document.getElementById('visita-falar').onclick=()=>sala&&falar();
document.getElementById('alto-girar').onclick=()=>alto.giro+=Math.PI/4;
document.getElementById('alto-mais').onclick=()=>zoomAlto(1.3);
document.getElementById('alto-menos').onclick=()=>zoomAlto(1/1.3);
document.getElementById('alto-qual').onclick=()=>focoAlto(!alto.tudo);
document.getElementById('alto-sair').onclick=sairDeCima;
document.getElementById('acao').onclick=agir;
document.getElementById('energia').onclick=comer;

/* toque: arrastar olha, tocar coloca, segurar quebra. mouse: olhar livre */
let toque=null;
const tela=render.domElement;
const girar=(dx,dy,k)=>{k*=cfg.giro;p.giro-=dx*k;p.incl=Math.max(-1.5,Math.min(1.5,p.incl-dy*k));};
const preso=()=>document.pointerLockElement===tela;
let repete=0;const pararMouse=()=>{clearInterval(repete);repete=0;};
for(const ev of ['pointerup','mouseup','blur','pointercancel'])addEventListener(ev,pararMouse);
document.addEventListener('pointerlockchange',pararMouse);
function largar(){if(toque){clearTimeout(toque.t);clearInterval(toque.r);toque=null;}}
tela.addEventListener('contextmenu',e=>e.preventDefault());
tela.addEventListener('pointerdown',e=>{
  if(alto){arrasto={id:e.pointerId,x:e.clientX,y:e.clientY};tela.setPointerCapture?.(e.pointerId);return;}
  if(e.pointerType==='mouse'){
    if(!preso()){
      try{const r=tela.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch{}
    }else{
      const faz=e.button===2?colocar:quebrar;faz();pararMouse();repete=setInterval(()=>{if(preso()&&painel.style.display==='none')faz();else pararMouse();},e.button===2?320:280);return;}
  }else document.body.classList.add('toque');
  largar();
  const d={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,ini:performance.now(),andou:false,quebrou:false,mouse:e.pointerType==='mouse'};
  if(!d.mouse)d.t=setTimeout(()=>{if(!d.andou){d.quebrou=true;quebrar(d);d.r=setInterval(()=>quebrar(d),400);}},320);
  toque=d;tela.setPointerCapture?.(e.pointerId);
});
tela.addEventListener('pointermove',e=>{
  if(preso()||!toque||toque.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-toque.x0,e.clientY-toque.y0)>12&&!toque.quebrou){toque.andou=true;clearTimeout(toque.t);}
  girar(e.clientX-toque.x,e.clientY-toque.y,toque.mouse?.0055:.0072);
  toque.x=e.clientX;toque.y=e.clientY;
});
tela.addEventListener('pointerup',e=>{
  if(!toque||toque.id!==e.pointerId)return;
  if(!toque.mouse&&!toque.andou&&!toque.quebrou&&performance.now()-toque.ini<320)colocar(toque);
  if(toque.mouse&&!toque.andou&&!preso())e.button===2?colocar(toque):quebrar(toque);
  largar();
});
tela.addEventListener('pointercancel',largar);
tela.addEventListener('pointermove',e=>{if(!alto||!arrasto||arrasto.id!==e.pointerId)return;arrastar(e.clientX-arrasto.x,e.clientY-arrasto.y);arrasto.x=e.clientX;arrasto.y=e.clientY;});
for(const ev of ['pointerup','pointercancel'])tela.addEventListener(ev,()=>arrasto=null);
document.addEventListener('mousemove',e=>{if(preso()&&painel.style.display==='none')girar(e.movementX,e.movementY,.0025);});
addEventListener('keydown',e=>{
  if(painel.style.display!=='none'||!/^Digit[1-9]$/.test(e.code))return;
  const id=naBarra()[+e.code[5]-1];
  if(id){sel=id;barra();salvar();}
});
addEventListener('wheel',e=>{
  if(painel.style.display!=='none')return;
  if(alto){zoomAlto(e.deltaY>0?.87:1.15);return;}
  const ids=naBarra();if(!ids.length)return;
  sel=ids[(ids.indexOf(sel)+(e.deltaY>0?1:-1)+ids.length)%ids.length];barra();
});

/* ---------- inimigos e combate ---------- */
// usa a arte própria (mcaranguejo, mfogo, mlixo) quando existir
const TIPOS=[
  {k:'caranguejo',art:'mcaranguejo',n:'Caranguejo bravo',alt:1.2,vida:3,v:2.1,cor:'#ff8a80'},
  {k:'fogo',art:'mfogo',n:'Fogo da queimada',alt:1.6,vida:2,v:1.7,cor:'#ffffff',dica:'Queimada destrói o solo e polui o ar.'},
  {k:'lata',art:'mlixo',n:'Monstro do lixo',alt:1.3,vida:2,v:1.5,cor:'#9ccc65',dica:'Lixo no lugar certo protege o rio e o mar.'}];
const inimigos=[];
let nasceEm=3,nascendo=false,protegido=0,vezInimigos=0;
const noite=()=>hora>.64&&hora<.93;
const podeTer=()=>!criativo&&!sala&&!visita&&!desafio&&cfg.inimigos!=='nunca'&&(cfg.inimigos==='sempre'||noite());
function tirarInimigo(m){cena.remove(m.s);const k=quadros.indexOf(m.s);if(k>=0)quadros.splice(k,1);const j=inimigos.indexOf(m);if(j>=0)inimigos.splice(j,1);}
function limparInimigos(){vezInimigos++;while(inimigos.length)tirarInimigo(inimigos[0]);nasceEm=4;}
async function nascer(){
  for(let i=0;i<12;i++){
    const a=Math.random()*6.283,d=9+Math.random()*7,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
    if(x<2||x>W-2||z<Z0+2||z>D-2)continue;
    const y=chaoEm(x,z);if(Math.abs(y-p.y)>3||temAgua(x,z))continue;
    const t=TIPOS[Math.random()*TIPOS.length|0],vez=vezInimigos;nascendo=true;
    const sp=await sprite(ARTE[t.art]?t.art:t.k,x,y,z,t.alt);nascendo=false;
    if(vez!==vezInimigos){cena.remove(sp);quadros.splice(quadros.indexOf(sp),1);return;}
    inimigos.push({t,s:sp,vida:t.vida,bateu:0,dor:0});
    if(inimigos.length===1)aviso(`Cuidado: ${t.n}! Toque ou clique nele para se defender.`,3500);
    return;
  }
}
function moverInimigos(dt){
  const agora=performance.now(),ativo=painel.style.display==='none'&&!alto;
  if(!podeTer()){if(inimigos.length)limparInimigos();return;}
  if(ativo&&!nascendo&&inimigos.length<3&&(nasceEm-=dt)<=0){nasceEm=6;nascer();}
  for(const m of [...inimigos]){
    const q=m.s.position,dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);
    m.s.material.color.set(agora<m.dor?'#ff2020':ARTE[m.t.art]?'#ffffff':m.t.cor);
    if(!ativo)continue;
    if(d>30){tirarInimigo(m);continue;}
    if(d>1.35){
      const nx=q.x+dx/d*m.t.v*dt,nz=q.z+dz/d*m.t.v*dt,ny=chaoEm(nx,nz);
      if(ny-q.y<1.2&&!temAgua(nx,nz))q.set(nx,ny,nz); // parede alta protege o jogador
    }else if(Math.abs(q.y-p.y)<1.6&&agora>m.bateu&&agora>protegido){m.bateu=agora+1600;protegido=agora+900;levar(dx/d,dz/d);if(!inimigos.length)return;}
  }
}
function levar(ex,ez){
  X.en=Math.max(0,X.en-2);tocar('dano',.8);
  for(const [a,b] of [[ex*.7,0],[0,ez*.7]])if(!bate(p.x+a,p.y,p.z+b)){p.x+=a;p.z+=b;}
  if(X.en>0)return aviso('Ai! Defenda-se ou fuja.',1200);
  limparInimigos();X.en=10;Object.assign(p,{x:24.5,y:4,z:29.5,vy:0});barco=carro=false;salvar();
  mostrar('<h2>Você desmaiou</h2><p>Voltou ao ponto de partida com a energia completa. Nada foi perdido.</p>',[['Continuar',fechar]]);
}
function atacar(tela){
  if(!inimigos.length||painel.style.display!=='none')return false;
  const d=new THREE.Vector3();cam.getWorldDirection(d);
  if(tela)d.set(tela.x/innerWidth*2-1,1-tela.y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize();
  const c=new THREE.Vector3(),raio=new THREE.Ray(cam.position.clone(),d);
  let alvoI=null,perto=4.5;
  for(const m of inimigos){
    c.copy(m.s.position);c.y+=m.t.alt*.45;
    const dist=c.distanceTo(cam.position);
    if(dist<perto&&raio.distanceToPoint(c)<m.t.alt*.65){alvoI=m;perto=dist;}
  }
  if(!alvoI)return false;
  const m=alvoI,agora=performance.now();
  if(agora<m.dor)return true;
  maoBate();m.vida--;m.dor=agora+260;tocar('golpe',.8);
  const q=m.s.position,dx=q.x-p.x,dz=q.z-p.z,n=Math.hypot(dx,dz)||1,nx=q.x+dx/n*1.2,nz=q.z+dz/n*1.2;
  if(chaoEm(nx,nz)-q.y<1.2)q.set(nx,chaoEm(nx,nz),nz);
  if(m.vida<=0){tirarInimigo(m);X.bonus+=5;X.derrotados=(X.derrotados||0)+1;tocar('coletar');salvar();aviso(`${m.t.n} derrotado! +5 pontos. ${m.t.dica||''}`,3000);}
  return true;
}

/* ---------- física e laço ---------- */
function passo(dt){
  const zona=v=>Math.abs(v)<.22?0:v;
  const lateral=cfg.alavanca!=='girar'&&!carro&&!barco;
  const frente=(tecla.f?1:0)-(tecla.b?1:0)-zona(eixo.y),lado=carro||barco?0:(tecla.er?1:0)-(tecla.el?1:0)+(lateral?zona(eixo.x):0);
  botoesRapidos();
  const voa=voando&&!carro&&!barco,agacha=tecla.c&&!voa&&!carro&&!barco;
  const correndo=frente>0&&!agacha&&(tecla.x||corrida2||empurrou)&&!carro&&!barco&&(criativo||X.en>=2);
  p.giro-=((tecla.r?1:0)-(tecla.l?1:0)+(lateral?0:zona(eixo.x)))*1.8*cfg.giro*dt;
  const n=Math.max(1,Math.hypot(frente,lado)),v=(barco?7:carro?11:X.en<2&&!criativo?2.6:agacha?1.7:correndo?(voa?9:6.4):X.turbo>0?6.5:4.3)*dt/n;
  correndoAgora=correndo&&p.chao;
  const dx=(-Math.sin(p.giro)*frente+Math.cos(p.giro)*lado)*v;
  const dz=(-Math.cos(p.giro)*frente-Math.sin(p.giro)*lado)*v;
  if(barco){
    const livre=(x,z)=>x>1&&x<W-1&&z<D-1&&temAgua(x,z);
    if(livre(p.x+dx,p.z))p.x+=dx;if(livre(p.x,p.z+dz))p.z+=dz;p.y=3.6;p.vy=0;p.chao=false;return;
  }
  const naAgua=ler(Math.floor(p.x),Math.floor(p.y+.4),Math.floor(p.z))===7;
  if(carro&&temAgua(p.x+dx*4,p.z+dz*4)&&!CORRE.has(idx(Math.floor(p.x+dx*4),3,Math.floor(p.z+dz*4))))return;
  if(p.chao&&(dx||dz)){
    const ax=dx?Math.sign(dx)*.3:0,az=dz?Math.sign(dz)*.3:0;
    if((bate(p.x+dx+ax,p.y,p.z)&&!bate(p.x+dx+ax,p.y+1.05,p.z))||(bate(p.x,p.y,p.z+dz+az)&&!bate(p.x,p.y+1.05,p.z+dz+az))){p.vy=7.6;p.chao=false;tocar('pulo',.35);}
  }
  if(naAgua&&(dx||dz)&&(bate(p.x+dx*4,p.y,p.z)||bate(p.x,p.y,p.z+dz*4)))p.vy=Math.max(p.vy,8.5);
  const beira=(x,z)=>agacha&&p.chao&&!bate(x,p.y-.2,z); // agachado não cai da beirada
  if(!bate(p.x+dx,p.y,p.z)&&!beira(p.x+dx,p.z))p.x+=dx;
  if(!bate(p.x,p.y,p.z+dz)&&!beira(p.x,p.z+dz))p.z+=dz;
  if(tecla.j&&(p.chao||naAgua)){if(p.chao&&!naAgua)tocar('pulo',.6);p.vy=naAgua?Math.max(p.vy,4):7.6;}
  if(voa) p.vy=(tecla.j?6:0)-(tecla.c?6:0);
  else p.vy=Math.max(p.vy-(naAgua&&p.vy<=0?8:22)*dt,naAgua?-2:-18);
  if(voa&&p.y+p.vy*dt>H+4)p.vy=0;
  p.chao=false;
  if(!bate(p.x,p.y+p.vy*dt,p.z))p.y+=p.vy*dt;
  else{if(p.vy<-11)tocar('queda',.7);if(p.vy<0){p.chao=true;p.y=Math.min(p.y,toca(p.x,p.y+p.vy*dt,p.z));}p.vy=0;}
}
let antes=performance.now(),relogio=0;
function laco(t){
  const dt=Math.min((t-antes)/1000,.05);antes=t;
  if(alto){tesouros(dt,t);}
  else if(painel.style.display==='none'){passo(dt);sonsDoPasso(dt);if((relogio+=dt)>3){relogio=0;salvar();}tesouros(dt,t);guias(t);explorar(t);viver(dt,t);minutos+=dt/60;}
  motor();riacho();correnteza(dt);rede(dt);animarPesca();
  if((painel.style.display!=='none'||alto)&&somCorrida){try{somCorrida.stop();}catch{}somCorrida=null;passoEm=0;}
  diaNoite(painel.style.display==='none'?dt:0);iluminar(dt);moverInimigos(dt);if(ceuMesh)ceuMesh.position.set(p.x,0,p.z);
  if(alto)camaraDeCima(dt);else{cam.position.set(p.x,p.y+(tecla.c&&!voando?1.3:1.55),p.z);cam.rotation.set(p.incl,p.giro,0,'YXZ');}
  const a=!alto&&painel.style.display==='none'?alvo(toque&&!toque.mouse?toque:undefined):null;
  contorno.visible=!!a;if(a)contorno.position.set(a.c[0]+.5,a.c[1]+.5,a.c[2]+.5);
  atualizarPedacos(alto?6:2);
  if(solS)solS.position.set(p.x+18,26,p.z-55);
  for(const q of quadros){if(alto){q.rotation.order='YXZ';q.rotation.set(-INCL_ALTO,alto.giro,0);}else q.rotation.set(0,Math.atan2(cam.position.x-q.position.x,cam.position.z-q.position.z),0);}
  render.render(cena,cam);
  requestAnimationFrame(laco);
}

/* ---------- início ---------- */
mostrar('<h2>Carregando…</h2>',[]);
await materiais();
for(const b of document.querySelectorAll('[data-img]')){
  b.setAttribute('aria-label',b.textContent);b.innerHTML=`<img src="${ARTE[b.dataset.img]}" alt="">`;b.classList.add('arte');
}
document.getElementById('dpad').style.backgroundImage=`url(${ARTE[44]})`;
document.getElementById('pa').src=ARTE.mao;
document.getElementById('energia').innerHTML=`<img src="${ARTE.coracao}" alt="">`.repeat(5);
document.getElementById('bm').innerHTML=`<img src="${ARTE[24]}" alt="Mochila">`;
document.getElementById('bd').innerHTML=`<img src="${ARTE[30]}" alt="Missões">`;
document.documentElement.style.setProperty('--slot',`url(${ARTE[48]})`);
document.documentElement.style.setProperty('--painel',`url(${ARTE[49]})`);
painel.style.backgroundImage=`linear-gradient(#0005,#0005),url(${ARTE[42]})`;
const ceu=await carregar(31);
{const t=new THREE.CanvasTexture(reduzir(ceu,1024));t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.repeat.x=3;
  ceuMesh=new THREE.Mesh(new THREE.SphereGeometry(150,24,16,0,Math.PI*2,0,Math.PI*.62),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false,depthWrite:false}));
  ceuMesh.renderOrder=-1;cena.add(ceuMesh);cena.background=new THREE.Color('#bfe4f7');}
abrirSalvo();redesenhar();await montarCenario();await montarGuias();await montarVida();await sprite(38,FEIRA[0],4,FEIRA[1],2.2);await montarObras();await montarMoveis();barra();missao();
requestAnimationFrame(laco);
const TEXTO_AJUDA='<p><b>Comece por aqui:</b> toque em <b>Estudar</b> para responder perguntas por disciplina, ou em <b>Missões</b> para explorar Beberibe. Se a escola deu um código, digite em <b>Ajustes, Código da escola</b>: as respostas vão sozinhas para o professor. Cada aluno tem o seu nome e o seu progresso neste aparelho.</p><p><b>Celular:</b> a alavanca anda para frente, para trás e de lado; puxe o dedo além do topo para correr. Arraste a tela para olhar, toque coloca ou ataca, segure quebra. No criativo, toque duas vezes em pular para voar.<br><br><b>Inimigos:</b> aparecem de noite no modo aventura. Toque ou clique neles para se defender. Em Ajustes dá para desligar.<br><br><b>Computador:</b> clique no jogo para olhar com o mouse (Esc solta).<br><b>W A S D</b> andam, <b>W duas vezes</b> (ou segurar <b>R</b>) corre, <b>Espaço</b> pula, <b>Shift</b> agacha. No criativo, <b>Espaço duas vezes</b> voa.<br><b>Botão esquerdo</b> quebra e ataca (segure), <b>direito</b> coloca, <b>1 a 9</b> ou a rodinha escolhem o bloco.<br><b>E</b> mochila, <b>F</b> ação, <b>M</b> mapa, <b>G</b> construir, <b>T</b> ver de cima. As setas do teclado também andam e giram.<br><br><b>Corações:</b> toque neles para comer. O botão do lado direito muda conforme o lugar: conversar, pescar, plantar, dormir ou subir na jangada.<br><br>Siga a seta do alto para achar os lugares. O caderno mostra as missões.</p>';
function ajuda(voltar){mostrar('<h2>Como jogar</h2>'+TEXTO_AJUDA,[['Entendi',voltar||fechar]]);caixa.classList.add('longo');}
function usarPerfil(id,n){perfil=id;abrirSalvo();nome=n;X.en=10;reiniciar();atualizarPedacos(999);}
let novato=false;
function quem(){
  mostrar(figura(41)+`<h2>Quem vai jogar?</h2><p><small>(versão 51)</small></p>`,[]);
  for(const q of perfis)botao(q.n,()=>{usarPerfil(q.id,q.n);atualizarFoco(q);inicio(q);});
  botao('Sou outro aluno',()=>inicio());caixa.classList.add('longo');
}
function inicio(q){
  mostrar(figura(41)+`<p>${q?`Olá, <b>${esc(q.n)}</b>! `:''}Explore Beberibe, estude, construa e conquiste ${TOTAL} medalhas. <small>(versão 51)</small></p>${q?'':'<input id="nome" maxlength="30" placeholder="Seu nome"><input id="codnovo" maxlength="12" placeholder="Código da escola (se tiver)" autocapitalize="characters" autocomplete="off">'}`,[]);
  const lerNome=()=>q?q.n:(document.getElementById('nome')?.value.trim()||`Aluno ${perfis.length+1}`);
  const entrar=()=>{
    if(q)return q;
    const cod=document.getElementById('codnovo')?.value.trim(),n=lerNome(),id=perfis.length?Math.random().toString(36).slice(2,8):'';
    const novo_={id,n};perfis.push(novo_);gravarPerfis();novato=true;usarPerfil(id,n);if(cod)ligarCodigo(novo_,cod).then(e=>aviso(e?e+' Dá para corrigir em Ajustes.':'Código aceito! O professor vai receber as suas respostas.',7000));return novo_;
  };
  caixa.insertAdjacentHTML('beforeend','<p style="text-align:center;font-weight:700">Criador: Prof. Carlos Tavares</p>');
  for(const [k,g] of Object.entries(GUIAS)) botao(`Jogar como ${g.nome}`,()=>{entrar();escolher(k);if(novato){novato=false;ajuda();}});
  botao('🏗️ Construtor: cidade, fazenda, vila e castelo',()=>{location.href='construtor.html';});
  botao('⚡ Mundo da Energia',()=>{location.href='energia.html';});
  botao('Estudar por disciplina',()=>{const e=entrar();if(novato){novato=false;escolher('ig');}estudar();});
  botao(criativo?'Modo: criativo (tocar para mudar)':'Modo: aventura (tocar para mudar)',()=>{trocarModo(!criativo);inicio(q);});
  botao('Como jogar',()=>ajuda(()=>inicio(q)));
  if(perfis.length)botao(q?'Não sou eu':'Voltar',quem);
}
document.body.classList.toggle('criativo',criativo);
if(perfis.length)quem();else inicio();
enviarTudo();
window.__jogo={oficina,get sel(){return sel},get inv(){return inv},pescar,puxar,quebrar2:quebrar,get pescando(){return pescando},inimigos,atacar,set hora(v){hora=v},get voando(){return voando},estudar,rodada,relatorioAluno,textoRelatorio,quem,get perfis(){return perfis},painelSala,abrirSala,sairSala,falar,construir2:construir,get sala(){return sala},feira,desafios,novoDesafio,painelRobo,executar,missaoProf,criarMissao,visitarMapa,sairVisita,programa,get visita(){return visita},get desafio(){return desafio},get pecas(){return pecas},get robo(){return robo},set vezes(v){vezes=v},get balde(){return balde},salvar,FEIRA,oficina,laboratorio,moveis,campo,circuitos,CIRC,mudar,plantar,alvo,get bombas(){return bombas},get movel(){return movelSprites.length},bichos:bichosVivos,get rio(){return rio&&rio.g.gain.value},verDeCima,sairDeCima,get alto(){return alto},CORRE,get ronco(){return ronco&&ronco.g.gain.value},get fluxo(){return chaoT&&chaoT.offset.y},construir,desfazer,projetos,indicadores,saldo,irTerreno,codigo,OBRAS,volume,get carro(){return carro},quadros,pedacos,borda,get X(){return X},get barco(){return barco},PLOTS,PONTOS,LIXOS,agir,mapa,comer,viver,oficina,get acao(){return acaoAtual&&acaoAtual[0]},LUGARES,ler,solido,chaoEm,passo,tecla,oficina,diario,ajustes,trocarModo,medalhas,get pegos(){return pegos},get p(){return p},get inv(){return inv},quebrar,colocar,conferir,fechar};
})().catch(e=>{console.error(e);window.falhaAoAbrir();});
