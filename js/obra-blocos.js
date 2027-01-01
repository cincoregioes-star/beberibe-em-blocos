/* lista de blocos (a mesma do jogo principal) */
(()=>{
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
window.LISTA_BLOCOS={B,NOVOS};
})();
