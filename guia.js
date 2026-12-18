// A demonstração tem relógio e superfície próprios e usa os sprites da partida.
let guia=null;
Object.assign(graphics,{
 toque:'<path d="M8 11V5a2 2 0 0 1 4 0v6-2l6 2a3 3 0 0 1 2 3l-1 7H9l-6-7q-1-3 2-2l3 2zM3 6l-2-1M16 5l2-2"/>',
 altura:'<path d="M12 21V4m-7 7 7-7 7 7M5 19H2m20 0h-3"/>',
 lados:'<path d="M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5"/>',
 tempo:'<circle cx="12" cy="13" r="8.5"/><path d="M12 8v5l4 2M9 2h6"/>'
});
function passosGuia(defesa,mouse){
 const toque=mouse?'Clique':'Toque';
 // Início, quadro de referência para movimento reduzido, ícone e legenda.
 return defesa?[
  [0,1.27,'target','Escolha o canto','Mire em um ponto dentro do gol.'],
  [1.7,2.58,mouse?'mouse':'toque','Salto',toque+' nesse ponto para pular.'],
  [4.1,9.9,'tempo','6 segundos','Se o tempo acabar, você fica no meio.']
 ]:[
  [0,1.78,mouse?'mouse':'toque','Chute rasteiro',toque+' rápido quando a seta mirar no canto.'],
  [3.6,4.94,'altura','Altura',mouse?'Segure o botão esquerdo. Solte na altura desejada.':'Segure para subir. Solte na altura desejada.'],
  [5.18,6.85,'lados','Direção','A seta segue de lado. '+toque+' de novo para chutar.']
 ]
}
function fecharGuia(){
 if(!guia)return;
 cancelAnimationFrame(guia.frame);
 guia=null
}
modal.addEventListener('close',()=>{if(!modal.open)fecharGuia()});
function abrirGuia(){
 dialog(`<section class="guia" aria-label="Como jogar">
 <header><h2>Como jogar</h2>${button('Fechar','back','closeModal()')}</header>
 <nav aria-label="Controles">
 <button id="aba0" onclick="trocarGuia(0)">Cobrador</button>
 <button id="aba1" onclick="trocarGuia(1)">Goleiro</button>
 </nav>
 <div class="campoGuia">
 <canvas id="demoGuia" width="352" height="176" role="img"></canvas>
 <button class="playGuia" id="playGuia" onclick="pausarGuia()"></button>
 </div>
 <div id="passosGuia" role="group" aria-label="Escolha uma demonstração"></div>
 ${action('JOGAR TUTORIAL','iniciarTutorial()')}
 <details><summary>Regras e modos</summary>
 <p><b>Placar</b> · Verde é gol. Vermelho é erro. Cada time bate até cinco vezes. A disputa acaba quando o time atrás já não pode empatar. Se empatar após cinco, vence quem terminar um par de cobranças na frente.</p>
 <p><b>Decisão</b> · A seta acelera e o coração dispara. Na competição, só a última cobrança tem replay.</p>
 <p><b>Leitura de jogo</b> · A máquina lê seus últimos dez chutes e saltos na campanha e escolhe antes de você agir. Varie os cantos.</p>
 <p><b>Clássico</b> · Após cada fase do mata-mata, os classificados voltam ao sorteio. O título libera o Fragmentado FC e dá um giro na roleta enquanto houver clubes para ganhar.</p>
 <p><b>Coleção</b> · Vila Nova, Juventude, Novorizontino e Fortaleza começam liberados. Cada giro rende um clube novo. Veja o nível e as dez faixas no balão Minha carreira.</p>
 <p><b>Multiplayer local</b> · Quem defende escolhe em segredo e passa o aparelho a quem cobra. O Jogador 1 fica com as estatísticas.</p>
 <p><b>Invencível</b> · Vença 20 seguidas para liberar o Brasil de raridade GOAT. Seu recorde anterior também conta. Escolha o Grêmio para poder encontrar o Inter. Os clássicos têm torcida e apresentação próprias.</p>
 </details></section>`);
 guia={canvas:$('demoGuia'),pausa:reducedMotion,mouse:usaMouse()};
 trocarGuia(0)
}
function trocarGuia(indice){
 if(!guia)return;
 guia.defesa=indice===1;
 guia.passos=passosGuia(guia.defesa,guia.mouse);
 for(let i=0;i<2;i++)$('aba'+i).setAttribute('aria-pressed',String(i===indice));
 guia.canvas.setAttribute('aria-label',guia.defesa?'O goleiro pula para o alvo e, se o tempo acabar, fica no centro.':'A seta indica a direção. Segurar eleva a mira, soltar fixa a altura e um segundo toque chuta.');
 $('passosGuia').innerHTML=guia.passos.map(([,,ico,titulo,dica],k)=>
  `<button id="passo${k}" onclick="verPasso(${k})">${icon(ico)}<span><strong>${titulo}</strong>${dica}</span></button>`).join('');
 verPasso(0)
}
function verPasso(k){
 if(!guia)return;
 guia.atual=-1;
 guia.tempo=guia.passos[k][guia.pausa?1:0];
 atualizarGuia()
}
function pausarGuia(){
 if(!guia)return;
 guia.pausa=!guia.pausa;
 atualizarGuia()
}
function atualizarGuia(){
 const b=$('playGuia');
 b.setAttribute('aria-label',guia.pausa?'Reproduzir demonstração':'Pausar demonstração');
 b.innerHTML=icon(guia.pausa?'play':'pause');
 cancelAnimationFrame(guia.frame);
 guia.anterior=performance.now();
 animarGuia(guia.anterior)
}
function animarGuia(agora){
 if(!guia||!modal.open)return fecharGuia();
 const dt=clamp(agora-guia.anterior,0,100);
 guia.anterior=agora;
 const t=guia.tempo=(guia.tempo+dt*.001)%(guia.defesa?11.78:8.8);
 const k=t>=guia.passos[2][0]?2:t>=guia.passos[1][0]?1:0;
 if(guia.atual!==k){
  guia.atual=k;
  for(let i=0;i<3;i++)$('passo'+i).setAttribute('aria-pressed',String(k===i))
 }
 quadroGuia(guia.canvas.getContext('2d'),guia.defesa,t);
 if(!guia.pausa)guia.frame=requestAnimationFrame(animarGuia)
}
function estadioGuia(g){
 if(bg.naturalWidth){
  g.drawImage(bg,0,186,1672,486,0,0,352,89);
  g.drawImage(bg,0,672,1672,269,0,89,352,87)
 }else{
  g.fillStyle='#318aea';g.fillRect(0,0,352,89);
  g.fillStyle='#388e34';g.fillRect(0,89,352,87)
 }
 g.fillStyle='#061444b0';g.fillRect(68,21,216,72);
 for(let i=0;i<=216;i+=6)line(68+i,21,68+i,93,'#bccff386',.8,g);
 for(let i=0;i<=72;i+=6)line(68,21+i,284,21+i,'#bccff386',.8,g);
 for(const n of [7,4]){
  const cor=n===7?'#122952':'#f6fdff';
  for(const x of [68,284])line(x,19,x,95,cor,n,g);
  line(66,21,286,21,cor,n,g)
 }
 line(0,94,352,94,'#fff9',2,g);line(0,116,352,116,'#fff9',2,g);
 oval(176,163,10,2,'#fff9',g)
}
function relogioGuia(g,tempo){
 const cor=tempo<=2?'#ff786a':tempo<=3?'#ffdf48':'#5fffdc';
 g.fillStyle='#041634';g.fillRect(247,119,96,29);
 g.fillStyle='#417abd';g.fillRect(249,121,92,25);
 g.fillStyle='#0b214e';g.fillRect(250,122,90,23);
 g.fillStyle=cor;g.textAlign='center';g.textBaseline='middle';g.font='700 14px Arquibancada, Barlow, sans-serif';
 g.fillText(Math.ceil(tempo)+' S',268,134);
 for(let n=0;n<6;n++){
  g.fillStyle=n<tempo?cor:'#304879';g.fillRect(285+n*9,129,7,9)
 }
}
function quadroGuia(g,defesa,t){
 // Dois ciclos por posição. No segundo, a defesa espera os seis segundos reais.
 const segundo=t>=(defesa?4.1:3.6);
 const disparo=defesa?(segundo?10.1:1.86):(segundo?7.05:1.86);
 const desde=t-disparo,corrida=clamp(desde/.41);
 const voo=clamp((desde-.41)/.435),apos=Math.max(0,desde-.845);
 const altura=segundo?.88-.58*clamp((t-4.45)/.73):.88;
 const mira=.5+(segundo?-.39:.39)*Math.cos(Math.min(desde,0)*2.25);
 const u=defesa?(segundo?.78:.175):mira,v=defesa?(segundo?.71:.33):altura;
 const x=68+216*u,y=21+72*v;
 g.save();g.imageSmoothingEnabled=false;estadioGuia(g);
 const salto=defesa&&!segundo;
 const pose=mergulho(voo,apos*1000,salto?u:.5,salto?v:.6,176,93,216,72,176);
 const {rig,size,stretch}=pose;
 oval(pose.x,95,18+Math.abs(rig.angle)*5,2,'#04163387',g);
 athlete(true,pose.x,pose.y,size,rig.angle,stretch,0,rig,null,{team:defesa?18:10,oponente:defesa?10:18,slot:1,number:1,rivalGK:!defesa},g);
 const pe=mix(121,160,corrida),chute=easeKeeper((corrida-.58)/.42)*(1-easeKeeper(voo));
 oval(pe,163,20,3,'#0311326b',g);
 athlete(false,pe,133,65,-.08+.12*corrida,corrida,chute,null,null,{team:defesa?10:18,slot:0,number:10,front:false},g);
 const desvio=salto?clamp(apos/.58):0;
 const bx=mix(176,x,voo)-desvio*119,by=mix(156,y,voo)-12*Math.sin(voo*Math.PI)-desvio*48+desvio*45*desvio;
 football(bx,by,7-3*voo,t*voo*12,g);
 if(!defesa&&desde<0){
  const fixo=t>=5.18,cor=fixo?'#44ff9c':'#ffe132';
  if(!segundo||fixo)destaqueCanto(g,68+(segundo?.11:.89)*216,y,10,cor,t);
  desenharSeta(g,176,156,7,x,y,7,cor,t*1000);
  if(segundo&&t<5.18){
   indicarAltura(g,251,132,5,t);maoAula(g,251,132,t,1.65,t<4.98?'segure':'solte')
  }else if(desde>-.92)maoAula(g,251,130,1.38+desde,1.7)
 }
 if(defesa){
  if(!segundo&&desde<.22){
   destaqueCanto(g,x,y,15,'#66ffdb',t);target(x,y,'#66ffdb',8,g);
   if(t>1.04)maoAula(g,x,y,1.38+desde,1.7)
  }
  if(segundo||desde<0)relogioGuia(g,Math.max(0,6-(segundo?t-4.1:t)))
 }
 g.restore()
}
