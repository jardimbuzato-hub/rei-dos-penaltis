// O treino usa o relógio, o campo, os gestos e o árbitro da partida.
// Só a marca de primeira visita fica salva. As cobranças pertencem ao treino.
function iniciarJogo(){
 if(primeiraVisita&&!get('tutorial',false))iniciarTutorial();
 else menu()
}
const usaMouse=()=>!!window.matchMedia?.('(hover:hover) and (pointer:fine)').matches;
function controlesAula(){
 return `<div id="treino">
  <div id="vozTreino" role="status" aria-live="polite" aria-atomic="true"></div>
  <button id="aulaAvancar" class="action" onclick="avancarAula()" hidden></button>
  <button id="aulaSair" class="alt" onclick="sairDaAula()">Pular tutorial<svg viewBox="0 0 14 12" aria-hidden="true"><path fill="currentColor" d="M0 0h3v2h2v2h2v4H5v2H3v2H0V9h2V7h2V5H2V3H0zm7 0h3v2h2v2h2v4h-2v2h-2v2H7V9h2V7h2V5H9V3H7z"/></svg></button>
 </div>`
}
function iniciarTutorial(pratica=false){
 if(aula||screen==='match')return;
 fecharGuia();
 if(modal.open)closeModal();
 aula={pratica,tentativas:0,defesas:0,volta:{career,gameType,selected,firstClub,weatherChoice},mouse:usaMouse()};
 gameType='tutorial';
 career={kind:'tutorial',stage:0,player:18,other:10,kicks:[[],[]]};
 if(pratica)career.kicks=[[false],[]];
 startMatch();
 if(pratica)$('aulaSair').innerHTML='Sair do treino';
 field.setAttribute('aria-label',pratica?'Treino de defesas. Toque no gol na última passada.':'Tutorial de pênaltis. Você joga de vermelho, à esquerda no placar.');
 $('aulaSair').hidden=false;
 draw();put('tutorial',true)
}
function sairDaAula(){
 if(!aula)return;
 if(modal.open)closeModal();
 cancelAnimationFrame(loopId);
 press=gesture=hover=leitura=parDeToques=batidaManualAtual=null;
 mode='off';replaying=decisive=false;
 stopReactions();setTension(false);
 field.setAttribute('aria-label','Campo de jogo');
 ({career,gameType,selected,firstClub,weatherChoice}=aula.volta);
 aula=null;menu()
}
function pausarAula(){
 if(mode==='rise')cancelAim();
 pauseDefense();
 dialog('<h2>'+(aula.pratica?'Treino pausado':'Tutorial pausado')+'</h2>'+action('CONTINUAR','closeModal()')+alt(aula.pratica?'SAIR DO TREINO':'PULAR TUTORIAL','sairDaAula()'))
}
function prepararJogadaAula(){
 aula.aviso='';aula.pagina=null;aula.fala='';
 $('aulaAvancar').hidden=true;
 $('hint').hidden=true;$('board').hidden=true;
 // As duas primeiras defesas treinam uma bola alta e uma rasteira.
 if(aula.pratica){jersey=aula.tentativas;decisive=false}
 if(jersey<2){
  if(attacking){gloveX=.5;gloveY=jersey?.77:.6}
  else aiTarget=jersey?[.81,.82]:[.18,.32]
 }else planTurn();
 if(decisive){mode='place';field.style.cursor='default'}
 else readyKick()
}
function avisoAula(texto){aula.aviso=texto;aula.ate=clock+1900}
function gestoDaAula(tempo){
 // O jogador pode repetir o gesto ensinado sem gastar uma cobrança por engano.
 if(jersey===0&&tempo>tapLimit){avisoAula('SÓ UM TOQUE RÁPIDO');return false}
 if(jersey===1){
  if(tempo<=tapLimit){avisoAula('SEGURE MAIS UM POUCO');return false}
  if(heightAfter(tempo)<.069){avisoAula('SOLTE MAIS CEDO');return false}
 }
 return true
}
function registrarAula(){
 if(aula.pratica){
  if(result==='save')aula.defesas++;
  career.ultimaFinta=!!leitura.r.finta;
  career.ultimoBatedor=leitura.r.estilo
 }
 career.kicks[attacking?0:1].push(result==='goal');
 rememberChoice();setTension(false);
 if(woodwork||result==='post'){tone(1440,.36,0,.15);tone(930,.31,.025,.12)}
 crowdReaction(result,attacking);
 mode='result';elapsed=0;aula.aviso=''
}
function aposJogadaAula(){
 if(aula.pratica){
  aula.tentativas++;career.kicks=[[false],[]];return turn()
 }
 const [a,b]=career.kicks;
 let pagina='';
 if(won(career.kicks)!==-1)pagina='fim';
 else if(a.length===1&&b.length===0)pagina='placar';
 else if(a.length===2&&b.length===2)pagina='regras';
 else if(a.length===5&&b.length===5)pagina='empate';
 if(!pagina)return turn();
 aula.pagina=pagina;
 mode='licao';elapsed=0;gesture=hover=press=leitura=null;field.style.cursor='default';
 const botao=$('aulaAvancar');
 botao.innerHTML=icon('play')+({placar:'VOU DEFENDER',regras:'JOGAR',empate:'DESEMPATAR',fim:'IR AO MENU'})[pagina];
 botao.hidden=false;
 if(pagina==='fim'){
  $('aulaSair').hidden=true;
  fx(won(career.kicks)===0?[523,659,784,1047]:[392,523,659])
 }
}
function avancarAula(){
 if(!aula||mode!=='licao'||modal.open)return;
 if(aula.pagina==='fim')return sairDaAula();
 turn()
}
function recadoAula(){
 const clique=aula.mouse?'Clique':'Toque';
 const aviso=clock<aula.ate?aula.aviso:'';
 if(mode==='licao'){
  if(aula.pagina==='placar')return ['O PLACAR','Seu time fica à esquerda.','Cada quadrado é um chute.','Agora você vai defender.'];
  if(aula.pagina==='regras')return ['QUEM VENCE?','Até 5 chutes por time.','Ganha quem abrir vantagem','que o rival não pode tirar.','Empatou? Um chute por lado.'];
  if(aula.pagina==='empate')return ['ALTERNADAS','Um chute para cada time.','Vence quem terminar o par','com mais gols.','Se empatar, tem outro par.'];
  return won(career.kicks)===0
   ?['VOCÊ VENCEU!','O rival já não pode empatar.','Tutorial concluído!','Para treinar de novo, use','o botão ? no menu.']
   :['VITÓRIA DO RIVAL','Você perdeu a disputa.','Não dava mais para empatar.','Tutorial concluído!','Repita pelo botão ? no menu.']
 }
 if(mode==='result'){
  if(!attacking&&stayCenter)return ['SEM SALTO',result==='save'?'Bloqueio no meio!':'Toque antes da batida.'];
  if(defesaDeOuro())return ['DEFESA PERFEITA!','Você saltou na hora certa.'];
  if(!attacking&&leitura?.escolha){
   const {faixa}=leitura.escolha;
   if(faixa==='cedo'||faixa==='tarde')return [result==='save'?'DEFENDEU!':'SALTOU '+(faixa==='cedo'?'CEDO':'TARDE'),faixa==='cedo'?'Espere o último passo.':'Antecipe um pouco mais.']
  }
  if(result==='goal')return [woodwork?'TRAVE E GOL!':attacking?'GOOOL!':'GOL DO RIVAL',attacking?'Você marcou! Veja o placar.':'O rival marcou. Veja o placar.'];
  if(result==='save')return attacking?['ELE PEGOU!','Tente o canto na próxima.']:['DEFESAÇA!','Você acertou o salto.'];
  return [result==='post'?'NA TRAVE!':'PARA FORA!',attacking?'Seu chute não entrou.':'O rival perdeu o chute.']
 }
 if(mode==='run'||mode==='fly')return null;
 if(mode==='place')return ['PODE DECIDIR!',attacking?'A seta fica mais rápida.':'Prepare a defesa.'];
 if(mode==='defend'){
  const {r,t,escolha}=leitura;
  if(escolha)return ['SALTO DEFINIDO','Um toque fixa a defesa.'];
  if(jersey<2){
   if(t<r.preparo)return [aviso||'CÂMERA LENTA','Observe o pé de apoio.','Espere o último passo.'];
   if(t<r.total-380)return [aviso||'LEIA O CORPO',jersey?'Tronco inclinado. Bola baixa!':'Peito aberto. Bola alta!',jersey?'Pé para a direita.':'Pé para a esquerda.'];
   return ['AGORA!',clique+' no alvo antes do chute.']
  }
  return [aviso||'DEFENDA!',clique+' no gol no último passo.','Sem toque, fica no meio.']
 }
 if(mode==='locked'&&jersey===2)return ['ALTURA FIXA',aula.mouse?'Dê dois cliques rápidos':'Dê dois toques rápidos','na ponta da seta.'];
 if(mode==='locked')return ['ALTURA FIXA',clique+' de novo quando a seta','apontar para um canto.'];
 if(mode==='rise'&&press?.holding){
  if(jersey===0)return ['SOLTE E TENTE DE NOVO','O chute rasteiro é rápido.'];
  if(aimY<.069)return ['ALTO DEMAIS!',jersey===1?'Solte e tente outra vez.':'A bola vai sair do gol.'];
  return ['SOLTE AGORA','A seta mantém a altura.']
 }
 if(jersey===0)return [aviso||'CHUTE RASTEIRO','Espere a seta mirar no canto.',clique+' rápido para chutar.'];
 if(jersey===1)return [aviso||'CHUTE ALTO',aula.mouse?'Segure o botão esquerdo.':'Segure o dedo na tela.','Solte na altura desejada.'];
 if(jersey===2)return ['TENTE A CAVADINHA',aula.mouse?'Dê dois cliques rápidos':'Dê dois toques rápidos','na ponta da seta.'];
 return [jersey>=5?'ALTERNADAS':'SUA COBRANÇA',clique+' para chutar ou segure','para ajustar a altura.']
}
function anunciarAula(linhas){
 const placar=career.kicks.map(l=>l.filter(Boolean).length).join(' a ');
 const dica=aula.pagina==='placar'?' Verde indica gol. Vermelho indica erro.':mode==='defend'&&jersey<2?(jersey?' Canto direito.':' Canto esquerdo.'):'';
 const fala=(aula.pratica?'Treino de defesas':placar)+'. '+linhas.join(' ')+dica;
 if(aula.fala===fala)return;
 aula.fala=fala;$('vozTreino').textContent=fala
}
// A ponta da luva é o ponto de toque. Manter o desenho na grade do jogo.
const luvaAula=[
 '....###.........','...#www#........','...#www#........','...#wwb#........',
 '...#wwb###......','...#www#ww###...','...#www#ww#ww##.','.###www#ww#ww#w#',
 '#ww#wwwwww#ww#b#','#wwwbwwwwwwwwwb#','.#wwwwwwwwwwwbb#','..#wwwwwwwwwwbb#',
 '..#bwwwwwwwwbbb#','...#bwwwwwwbbb#.','....#bbbbbbbbb#.','....##########..',
 '....#yyyyyyyo#..','....#cccccccb#..','....#cccccccb#..','....##########..'
];
const luvaCores={'#':'#07112d',w:'#fffdf6',b:'#9fcdff',y:'#ffdf47',o:'#ff9a29',c:'#256ad9'};
function maoAula(g,x,y,t,pixel,tipo='toque',espelho=1){
 const u=reducedMotion?.36:t%1;
 const trava=tipo==='segure'||tipo==='solte';
 const aperta=trava?1:Math.max(0,1-Math.abs(u-.38)/.25);
 const solta=tipo==='solte'?easeKeeper((u-.09)/.6):0;
 const dy=reducedMotion?0:pixel*((1-aperta)*6+solta*7);
 g.save();g.translate(Math.round(x),Math.round(y));
 g.lineWidth=Math.max(1.8,pixel);g.strokeStyle=trava?'#5affdb':'#ffdf36';
 const raio=trava?6+Math.sin(2*Math.PI*u)*.86:4+u*6;
 g.globalAlpha=reducedMotion?.88:trava?.94:1-u*.84;
 g.beginPath();g.arc(0,0,pixel*raio,0,Math.PI*2);g.stroke();
 g.globalAlpha=1;g.translate(0,dy);
 const k=pixel*(1-.075*aperta);
 g.scale(k*espelho,k);
 for(let j=0;j<luvaAula.length;j++){
  const row=luvaAula[j];
  for(let i=0;i<row.length;i++){
   const cor=luvaCores[row[i]];
   if(cor){g.fillStyle=cor;g.fillRect(i-5+Math.floor(j/5),j,1.1,1.1)}
  }
 }
 g.restore()
}
function molduraAula(x,y,w,h,cor='#66beff',cauda=false){
 const placa=(m,c)=>{
  box(x+m+5,y+m,w-m*2-10,h-2*m,c);
  box(x+m,y+m+5,w-m*2,h-m*2-10,c)
 };
 box(x+4,y+5,w-8,h,'#031029');
 placa(0,'#030d26');placa(3,cor);placa(5,'#0d2453');
 box(x+7,y+6,w-14,3,'#ffffff1e');
 if(cauda)for(let i=0;i<3;i++){
  const k=11-i*3;
  box(x+w/2-k,y+h-1+i*4,k*2,5,'#030d26');
  box(x+w/2-k+3,y+h-4+i*4,k*2-6,5,cor)
 }
}
function camisaAula(x,y,cor){
 const forma=[-8,-12,-4,-12,-3,-9,3,-9,4,-12,8,-12,14,-6,14,-3,10,0,8,-1,8,12,-8,12,-8,-1,-10,0,-14,-3,-14,-6];
 ctx.save();ctx.translate(x,y);
 surface(forma,cor);ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke();
 box(-6,-8,2,18,'#ffffff27');box(-4,-3,8,2,'#fff');box(-3,0,6,2,'#fff');
 box(-6,8,12,3,'#020a3145');ctx.restore()
}
function escalaPlacarAula(){
 return clamp(Math.min((W-111)/234,H/540),.73,1.46)
}
function topoPlacarAula(){
 const s=escalaPlacarAula();
 return Math.max(24*s+8,H*.047)+45*s
}
function placarAula(){
 const s=escalaPlacarAula(),y=topoPlacarAula()-45*s;
 if(aula.pratica){
  ctx.save();ctx.translate(C,y);ctx.scale(s,s);molduraAula(-113,-23,226,46);
  textPixel('Treino de defesas',0,-8,15,'#ffdb39',204,false);
  textPixel('Defesas • '+aula.defesas+' / '+(aula.tentativas+(mode==='result'?1:0)),0,9,13,'#fff',202,false);
  ctx.restore();return y+30*s
 }
 const [a,b]=career.kicks,placar=[a,b].map(r=>r.filter(Boolean).length);
 const primeira=Math.max(a.length-5,0);
 ctx.save();ctx.translate(C,y);ctx.scale(s,s);
 molduraAula(-116,-24,232,48,aula.pagina==='placar'?'#ffe45a':'#70bdff');
 box(-30,-17,60,35,'#041739');
 camisaAula(-94,0,'#fa3346');camisaAula(94,0,'#03b366');
 textPixel(placar.join(' × '),0,0,21,'#ffdb39',54,false);
 for(let j=0;j<2;j++){
  const x=j?56:-56;
  textPixel(j?'RIVAL':'VOCÊ',x,-6,14,'#fff',47,false);
  for(let k=0;k<5;k++){
   const item=career.kicks[j][primeira+k],xx=x-21+k*9;
   box(xx-1,5,8,8,item==null?'#5381b1':'#071337');
   box(xx,6,6,6,item==null?'#041433':item?'#41ef95':'#ff5267')
  }
 }
 const rodada=a.length>5||jersey>=5?'ALTERNADAS':(jersey+1)+'ª COBRANÇA';
 box(-80,23,160,20,'#040f2c');box(-76,43,152,2,'#0b234c');
 textPixel('TUTORIAL • '+rodada,0,33,12,'#ffdb48',149,false);
 ctx.restore();
 return y+s*45
}
function balaoAula(textos,topo){
 // Nas telas verticais o balão fica no céu. Em paisagem ele vai para a lateral.
 const espaco=T-topo;
 const porCima=espaco>=(W/H>1.33?118:77);
 const w=porCima?Math.min(W*.90,500):Math.min(W*.39,410);
 const h=porCima?Math.min(espaco-12,w*.30,126):Math.min(.262*H,116);
 const x=porCima?C:W-w*.5-Math.max(7,W*.027);
 const y=porCima?(topo+T-5)/2:H*(mode==='defend'?.801:.766);
 const cor=mode==='result'?(attacking===(result==='goal')?'#5af79b':'#ffab7c'):mode==='locked'||mode==='defend'?'#63ffe0':'#ffdf4e';
 molduraAula(x-w*.5,y-h*.5,w,h,'#75bfff',porCima);
 const titulo=Math.min(w*.079,h*.27);
 textPixel(textos[0],x,y-h*(textos.length===2?.146:.221),titulo,cor,w-20);
 for(let k=1;k<textos.length;k++)textPixel(textos[k],x,y+h*(textos.length===2?.151:.034+.212*(k-1)),Math.min(w*.071,h*.19),'#fff',w-20,false);
 return porCima
}
function cartaoAula(textos,topo){
 const placar=aula.pagina==='placar',fim=aula.pagina==='fim';
 const fundo=H-Math.max(54,H*.106);
 const altura=Math.min(fundo-topo-10,W*.83,334);
 const w=Math.min(.91*W,Math.max(330,altura*1.97),485),y=(fundo+topo)*.5;
 box(0,topo+1,W,H-topo,'#010b2873');
 molduraAula(C-w*.5,y-altura*.5,w,altura,fim?'#ffda39':'#7dceff');
 const escala=Math.min(w/338,altura/232);
 textPixel(textos[0],C,y-altura*.352,26*escala,'#ffe255',w-25);
 const p=y-altura*.178,linha=altura*.108;
 for(let i=1;i<textos.length;i++){
  const py=p+linha*(i-1)+(placar&&i===3?linha*.66:0);
  textPixel(textos[i],C,py,17*escala,i===textos.length-1?'#79ffe3':'#ffffff',w-26,false)
 }
 if(placar){
  const yc=p+1.80*linha;
  for(let k=0;k<2;k++){
   const xx=C+(k?1:-1)*w*.164;
   box(xx-w*.102,yc-5*escala,10*escala,10*escala,k?'#ff5267':'#41ef95');
   textPixel(k?'ERRO':'GOL',xx+8*escala,yc,15*escala,'#fff',w*.15,false)
  }
 }
 const botao=$('aulaAvancar'),local=Math.round(y+altura*.319);
 if(aula.local!==local||aula.largura!==W||aula.altura!==H){
  aula.local=local;aula.largura=W;aula.altura=H;
  botao.style.top=local+'px';botao.style.width=Math.min(w*.66,282)+'px';
  botao.style.height=Math.min(56,Math.max(38,altura*.207))+'px'
 }
 if(placar)maoAula(ctx,C-Math.min(w*.365,166),local-6,clock/1000,Math.max(1.45,2.05*escala),'toque',-1)
}
function destaqueCanto(g,x,y,r,cor,t){
 const z=r+(reducedMotion?0:Math.round(Math.sin(t*5)*2));
 for(const s of [-1,1])for(const v of [-1,1])for(const k of [5,2.5]){
  const c=k===5?'#091533':cor;
  line(x+z*s,y+(z*.48)*v,x+z*s,y+z*v,c,k,g);
  line(x+z*.48*s,y+z*v,x+z*s,y+z*v,c,k,g)
 }
}
function indicarAltura(g,x,y,f,t){
 for(let j=0;j<3;j++){
  const dy=y-f*(3.2+j*1.3),cor=(Math.floor(t*5)%3===j)?'#fff799':'#ffa719';
  for(const s of [-1,1])line(x,dy,x+s*f*.86,dy+f*.7,cor,Math.max(2,f*.58),g)
 }
}
function maoDupla(g,x,y,t,pixel,espelho=1){
 maoAula(g,x,y,clamp((t-.63)/.24,0,1.98),pixel,'toque',espelho)
}
function desenharAula(){
 const t=reducedMotion?.35:clock*.001;
 const topo=placarAula(),dica=recadoAula();
 if(!dica)return;
 anunciarAula(dica);
 if(mode==='licao')return cartaoAula(dica,topo);
 const cima=balaoAula(dica,topo);
 const tamanho=clamp(Math.min(W/146,H/268),1.65,3.5);
 if(mode==='defend'&&jersey<2&&!leitura.escolha&&leitura.t>=leitura.r.total-380){
  const [u,v]=aiTarget,x=L+u*G,y=T+v*GH,r=Math.min(G*.071,GH*.185);
  destaqueCanto(ctx,x,y,r,'#62ffd3',t);
  target(x,y,'#59ffda',r*.59);
  maoAula(ctx,x,y+4,t,tamanho,'toque',u<.5?1:-1);
  return
 }
 if((mode==='aim'||mode==='locked')&&jersey===2){
  if(aimX<0||aimX>1||aimY<0||aimY>1)return;
  const x=L+G*aimX,y=T+GH*aimY;
  destaqueCanto(ctx,x,y,raioDaMira(aula.mouse?'mouse':'touch'),'#ffdf36',t);
  maoDupla(ctx,x,y,t%1.72,tamanho,aimX>.78?-1:1);
  return
 }
 if(!['aim','rise','locked'].includes(mode)||jersey>=2)return;
 const subir=jersey===1&&mode!=='locked';
 if(!subir)for(const x of [.142,.858]){
  destaqueCanto(ctx,L+x*G,T+GH*aimY,Math.min(G*.052,GH*.126),mode==='locked'?'#55ffad':'#ffe341',t)
 }
 const x=cima?C+G*.249:C-Math.min(G*.455,.395*W),y=cima?spot-.086*H:H*.71;
 const acao=subir?(press?.holding?'solte':'segure'):'toque';
 if(subir)indicarAltura(ctx,x,y,tamanho*2.4,t);
 // O toque da luva coincide com a passagem da mira por um dos cantos.
 const distancia=Math.abs(Math.abs(aimX-.5)-.358);
 const instante=subir?t:.38+.5*clamp(distancia/.32);
 maoAula(ctx,x,y,instante,tamanho,acao)
}
