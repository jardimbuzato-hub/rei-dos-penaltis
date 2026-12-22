// A demonstração tem relógio e superfície próprios e usa os sprites da partida.
let guia=null;
Object.assign(graphics,{
 toque:'<path d="M8 11V5a2 2 0 0 1 4 0v6-2l6 2a3 3 0 0 1 2 3l-1 7H9l-6-7q-1-3 2-2l3 2zM3 6l-2-1M16 5l2-2"/>',
 duplo:'<path d="M2 7V5h8v6H2v7h8m5-11 7 10m0-10-7 10"/>',
 altura:'<path d="M12 21V4m-7 7 7-7 7 7M5 19H2m20 0h-3"/>',
 lados:'<path d="M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5"/>',
 tempo:'<circle cx="12" cy="13" r="8.5"/><path d="M12 8v5l4 2M9 2h6"/>'
});
function passosGuia(defesa,mouse){
 const toque=mouse?'Clique':'Toque';
 // Início, quadro de referência para movimento reduzido, ícone e legenda.
 return defesa?[
  [0,1.49,'lados','Leia o corpo','Quadril e pé sugerem o lado. Braços abertos sugerem bola alta.'],
  [1.85,2.48,mouse?'mouse':'toque','Último passo',toque+' no gol antes do chute. O primeiro toque vale.'],
  [4.55,7.69,'target','Sem salto','Sem tocar, você fica no meio. Depois do chute, a defesa trava.']
 ]:[
  [0,1.78,mouse?'mouse':'toque','Chute rasteiro',toque+' rápido quando a seta mirar no canto.'],
  [3.6,4.94,'altura','Altura',mouse?'Segure o botão esquerdo. Solte na altura desejada.':'Segure para subir. Solte na altura desejada.'],
  [5.18,6.85,'lados','Direção','A seta segue de lado. '+toque+' de novo para chutar.'],
  [8.8,9.86,'duplo','Cavadinha',mouse?'Dê dois cliques rápidos na ponta da seta.':'Dê dois toques rápidos na ponta da seta.']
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
 <button id="praticar" class="alt" onclick="iniciarTutorial(true)" hidden>Treinar defesas</button>
 <details><summary>Regras e modos</summary>
 <p><b>Finalizações</b> · A altura, o canto e o pé do cobrador definem se a bola sai rasteira, a meia altura ou colocada.</p>
 <p><b>Cavadinha</b> · Dê dois toques rápidos na ponta da seta. O primeiro fixa a mira e o segundo confirma a cavadinha. Se tocar fora da mira, sai um chute normal na direção da seta.</p>
 <p><b>Defesa perfeita</b> · Toque de 150 a 350 milésimos de segundo antes da batida e defenda. Saltar cedo ou tarde reduz o alcance. Desconfie do olhar e espere o pé de apoio.</p>
 <p><b>Defesa em X</b> · Toque baixo, perto do centro, para abrir a base. A bola pode bater na perna, desviar para o gol ou passar por baixo. Na chuva, o goleiro desliza mais ao cair.</p>
 <p><b>Placar</b> · Verde é gol. Vermelho é erro. Cada time bate até cinco vezes. A disputa acaba quando o time atrás já não pode empatar. Se empatar após cinco, vence quem terminar um par de cobranças na frente.</p>
 <p><b>Decisão</b> · A seta acelera e o coração dispara. Na competição, só a última cobrança tem replay.</p>
 <p><b>Leitura de jogo</b> · A máquina lê seus últimos dez chutes e saltos na campanha e escolhe antes de você agir. Varie os cantos.</p>
 <p><b>Clássico</b> · Após cada fase do mata-mata, os classificados voltam ao sorteio. O primeiro título libera o time Especial e dá um giro na roleta enquanto houver clubes para ganhar.</p>
 <p><b>Coleção</b> · Vila Nova, Juventude, Novorizontino e Fortaleza começam liberados. Cada giro pode revelar um novo time ou repetir um que você já possui. Repetidos não dão outro giro. Veja o nível e as dez faixas no balão Minha carreira.</p>
 <p><b>Multiplayer local</b> · Quem cobra mira em segredo e passa o aparelho a quem defende. O Jogador 1 fica com as estatísticas.</p>
 <p><b>Invencível</b> · Vença 20 seguidas para liberar o time GOAT. Seu recorde anterior também conta. Escolha o Grêmio para poder encontrar o Inter. Os clássicos têm torcida e apresentação próprias.</p>
 </details></section>`);
 guia={canvas:$('demoGuia'),pausa:reducedMotion,mouse:usaMouse()};
 trocarGuia(0)
}
function trocarGuia(indice){
 if(!guia)return;
 guia.defesa=indice===1;
 $('praticar').hidden=!guia.defesa;
 guia.passos=passosGuia(guia.defesa,guia.mouse);
 for(let i=0;i<2;i++)$('aba'+i).setAttribute('aria-pressed',String(i===indice));
 guia.canvas.setAttribute('aria-label',guia.defesa?'Leia o pé de apoio e toque na última passada. Sem toque, o goleiro fica no centro.':'A seta indica a direção. Segurar eleva a mira, soltar fixa a altura e outro toque chuta. Para dar uma cavadinha, toque duas vezes rápido na ponta da seta.');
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
 const t=guia.tempo=(guia.tempo+dt*.001)%(guia.defesa?9.1:12.6);
 let k=0;
 while(k+1<guia.passos.length&&t>=guia.passos[k+1][0])k++;
 if(guia.atual!==k){
  guia.atual=k;
  for(let i=0;i<guia.passos.length;i++)$('passo'+i).setAttribute('aria-pressed',String(k===i))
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
 oval(176,163,7,1.5,'#fff9',g)
}
function demonstrarDefesa(g,t){
 const segundo=t>=4.55,seg=t%4.55;
 const lado=segundo?1:-1;
 const r={total:3050,preparo:2700-Math.round(1200/ritmoAproximacao),percurso:Math.round(1200/ritmoAproximacao),final:350,estilo:'Técnico',
  amplitude:1,olhar:lado,quadril:lado,corrida:lado,apoio:lado,altura:lado};
 const tempo=Math.min(3050,seg*1100);
 const u=segundo?.81:.18,v=segundo?.82:.32;
 const x=68+216*u,y=21+72*v;
 const desde=seg*1100-3050,voo=clamp(desde/400),apos=Math.max(0,desde-400);
 g.save();g.imageSmoothingEnabled=false;estadioGuia(g);
 const pose=mergulho(segundo?0:voo,segundo?0:apos,u,v,176,93,216,72,176);
 oval(pose.x,95,19,2,'#04163387',g);
 athlete(true,pose.x,pose.y,pose.size,pose.rig.angle,pose.stretch,0,pose.rig,null,{team:18,oponente:10},g);
 const rebate=segundo?0:clamp(apos/550);
 const b=vooDaBatida({pe:lado,estilo82:0},u,v,false);
 const p=posicaoBola(b,voo,216,72,176,156,x,y);
 const raio=desde<0?6:5;
 football(p.x-rebate*121,p.y-rebate*31+(segundo?clamp(apos/480)*8:0),raio,.23+p.giro,g,lado,2*raio);
 desenharCobrador(r,tempo,voo,176,156,58,10,6,g);
 if(!segundo&&desde<0&&desde>-1020){
  const cor=desde<-350?'#63fff1':'#ffe34b';
  destaqueCanto(g,x,y,14,cor,seg);target(x,y,cor,8,g);maoAula(g,x,y,seg+.2,1.7)
 }
 g.restore()
}
function quadroGuia(g,defesa,t){
 if(defesa)return demonstrarDefesa(g,t);
 if(t>=8.8)return demonstrarCavadinha(g,t-8.8);
 const segundo=t>=3.6;
 const disparo=segundo?7.05:1.86;
 const desde=t-disparo,tempoCorrida=duracaoCorrida/1000,corrida=clamp(desde/tempoCorrida);
 const voo=clamp((desde-tempoCorrida)/.435),apos=Math.max(0,desde-tempoCorrida-.435);
 const altura=segundo?.88-.58*clamp((t-4.45)/.73):.88;
 const mira=.5+(segundo?-.39:.39)*Math.cos(Math.min(desde,0)*2.25);
 const u=mira,v=altura;
 const x=68+216*u,y=21+72*v;
 g.save();g.imageSmoothingEnabled=false;estadioGuia(g);
 const pose=mergulho(voo,apos*1000,.5,.6,176,93,216,72,176);
 const {rig,size,stretch}=pose;
 oval(pose.x,95,18+Math.abs(rig.angle)*5,2,'#04163387',g);
 athlete(true,pose.x,pose.y,size,rig.angle,stretch,0,rig,null,{team:10,oponente:18,slot:1,number:1,rivalGK:true},g);
 const b=vooDaBatida(perfilDoPe(18,0),u,v,false);
 const p=posicaoBola(b,voo,216,72,176,157,x,y);
 const raio=corrida<1?6:5;
 football(p.x,p.y,raio,.23+p.giro,g,b.pe,2*raio);
 batidaManual(corrida,voo,176,157,65,18,6,55,2,g,b,[u,v]);
 if(desde<0){
  const fixo=t>=5.18,cor=fixo?'#44ff9c':'#ffe132';
  if(!segundo||fixo)destaqueCanto(g,68+(segundo?.11:.89)*216,y,10,cor,t);
  desenharSeta(g,176,157,6,x,y,7,cor,t*1000);
  if(segundo&&t<5.18){
   indicarAltura(g,251,132,5,t);maoAula(g,251,132,t,1.65,t<4.98?'segure':'solte')
  }else if(desde>-.92)maoAula(g,251,130,1.38+desde,1.7)
 }
 g.restore()
}

// Dois pulsos no ponto de chegada e a mesma trajetória usada na partida.
function demonstrarCavadinha(g,t){
 const u=.76,v=.88,x=68+216*u,y=21+72*v;
 const b=vooDaBatida(perfilDoPe(18,0),u,v,true);
 const desde=t-.8,corrida=clamp(desde/.5);
 const voo=clamp((desde-.5)/1.15),apos=Math.max(0,desde-1.65);
 g.save();g.imageSmoothingEnabled=false;estadioGuia(g);
 const pose=mergulho(voo,apos*1000,.18,.81,176,93,216,72,176);
 const {rig,size,stretch}=pose;
 oval(pose.x,95,18+Math.abs(rig.angle)*5,2,'#04163387',g);
 athlete(true,pose.x,pose.y,size,rig.angle,stretch,0,rig,null,{team:10,oponente:18,slot:1,number:1,rivalGK:true},g);
 const pos=f=>posicaoBola(b,f,216,72,176,157,x,y);
 if(apos===0){
  const cor=t<1.03?'#ffdf36':'#5affdb';
  const ponta=x-101*easeKeeper(1-t/.72);
  if(t<.8||reducedMotion)desenharSeta(g,176,157,6,ponta,y,6,cor,t*1000);
  else target(x,y,cor,t<1.03?13:8,g);
  if(t>=.72)destaqueCanto(g,x,y,14,cor,t);
  if(t>1.03||reducedMotion){
   g.fillStyle='#ffe459';
   for(let i=1;i<14;i++){
    const f=i/14;
    if(f<voo)continue;
    const {x:a,y:h}=pos(f);
    g.fillRect(Math.round(a)-1,Math.round(h)-1,3,3)
   }
  }
 }
 const {x:bx,y:by,giro}=pos(voo);
 const raio=corrida<1?6:5;
 football(bx,by+clamp(apos/.56)*(88-y),raio,.23+giro,g,b.pe,2*raio);
 batidaManual(corrida,voo,176,157,65,18,6,55,2,g,b,[u,v]);
 if(t>.45&&t<1.16){
  g.fillStyle='#051639';g.fillRect(x+19,y-13,36,23);
  g.font='700 17px Arquibancada';g.fillStyle='#ffe143';g.textAlign='center';
  g.fillText('2x',x+37,y+4);
  // Cada ciclo da mão encosta uma vez. O segundo confirma a mira.
  maoDupla(g,x,y,t,1.85)
 }
 g.restore()
}
