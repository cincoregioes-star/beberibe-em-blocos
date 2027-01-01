/* as três músicas de fundo, uma depois da outra (null = a música anterior do jogo, que está em sons.js) */
window.MUSICAS=['musica1_blue_horizon_dash.mp3',null,'musica2_apex_momentum.mp3'];
window.musicaDeFundo=function(audio,destino,vol,reserva){
  const g=audio.createGain();g.gain.value=vol;g.connect(destino);
  let falhas=0;
  (function tocar(i){
    fetch(MUSICAS[i]||SONS.musica).then(r=>{if(!r.ok&&r.status)throw 0;return r.arrayBuffer();}).then(a=>audio.decodeAudioData(a)).then(b=>{
      falhas=0;const f=audio.createBufferSource();f.buffer=b;f.connect(g);f.onended=()=>tocar((i+1)%MUSICAS.length);f.start();
    }).catch(()=>{if(++falhas<MUSICAS.length)tocar((i+1)%MUSICAS.length);else reserva?.(g);});
  })(0);
};
