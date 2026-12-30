// As coordenadas dos chutes são proporcionais à largura e à altura da meta.
let ctx=field.getContext('2d');
const bg=new Image();
bg.src='estadio.png';
const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),mix=(a,b,t)=>a+(b-a)*t;
let jersey,W,H,G,L,T,B,GH,C,spot,R,pixel,raioMarca,diametroMarca,diametroVoo;
let mode='off',attacking,clock=0,elapsed=0,last=0,press=null,aimX,aimY,gloveX,gloveY,shotX,shotY,result,foe,loopId,hover=null,aiTarget,phase;
const tapLimit=200;
let stayCenter=false;
// A bola em repouso é 20% maior. R continua sendo o raio em jogo.
const fatorMarca=1.2;
// A escala do goleiro equivale a cerca de 2/3 da do cobrador na tela vertical.
function raioDaBola(larguraGol,alturaTela){
 return Math.min(alturaTela*.032,Math.max(15,larguraGol*.035))*2/3
}
function layout(){
 W=innerWidth;H=innerHeight;C=W/2;// Uma grade para a bola, a trave, a mira e os personagens. O toque continua em pixels CSS.
 pixel=clamp((aula?815:[400,540,775][qualidade])/Math.min(W,H*1.35),[.32,.43,.52][qualidade],1);
 const largura=Math.round(W*pixel),altura=Math.round(H*pixel);
 if(field.width!==largura)field.width=largura;
 if(field.height!==altura)field.height=altura;
 ctx.setTransform(field.width/W,0,0,field.height/H,0,0);ctx.imageSmoothingEnabled=false;
 G=Math.min(W*(W<H?.9:.77),H*1.065)*(aula?1:.91);GH=G*.345;L=C-G/2;B=Math.max(.49*H,.572*H-(H-G)*.16);T=B-GH;
 if(T<Math.min(150,H*.223)){T=Math.min(150,H*.223);B=T+GH}
 // Preserve o espaço de leitura acima da trave em tablets e janelas quase quadradas.
 if(aula&&H>=415&&W/H<1.33){
  const livre=Math.min(.635*H-GH,topoPlacarAula()+104);
  if(T<livre){T=livre;B=T+GH}
 }
 R=raioDaBola(G,H);
 raioMarca=R*fatorMarca;
 // A base permanece no mesmo ponto do gramado.
 spot=.804*H+R*1.5-raioMarca;
 // Medida da bola parada na grade do campo, inclusive na qualidade baixa.
 diametroVoo=Math.max(1,Math.round(2*R*field.width/W));
 diametroMarca=Math.max(1,Math.round(2*raioMarca*field.width/W));
}
window.addEventListener('resize',()=>{if(screen==='match'){layout();projectStadium()}});
let decisive=false, replaying=false, woodwork=false, strikeClock=0, beatAt=0;
const placeTime=1530;
function startMatch(){
 if(!career||career.awaitDraw||career.pending)return;
 foe=rival();career.kicks??=[[],[]];career.xpStart??=currentXP();iniciarGramado();saveGame();
 derby=rivalry(career.player,foe);tension=false;replaying=false;press=null;gesture=null;
 result=lance=leitura=batidaManualAtual=parDeToques=null;plano={tipo:'normal'};
 fimDaBatida=null;
 clock=elapsed=0;decisive=false;attacking=true;jersey=0;
 desempenho.interromper();desempenho.fps=null;
 show('match',`<div id="contadorFPS" aria-hidden="true" hidden></div><header class="scoreboard" id="board"></header>
 <div class="instructions box" role="status" id="hint"></div>
 <div id="cartazClassico" hidden></div>
 <div id="handoff" hidden></div>
 <button id="sceneSkip" class="alt" onclick="skipScene()" hidden>PULAR</button>
 <button id="skip" class="alt" onclick="skipReplay()" hidden>PULAR REPLAY</button>${aula?controlesAula():''}`);
 clearMatchSelection();
 atualizarContador();layout();prepareArena();cancelAnimationFrame(loopId);
 if(won(career.kicks)!==-1)endKick();
 else if(!aula&&needsEntrance())openScene('entry');
 else turn();
 if(screen==='match'){last=performance.now();loopId=requestAnimationFrame(frame)}
}
function board(){
 if(aula||foiPraLua()){$('board').hidden=true;return}
 if(replaying){
  $('board').innerHTML='<span role="status" style="position:absolute;clip-path:inset(50%)">REPLAY • 0,4×</span>';
  return
 }
 const k=career.kicks,offset=Math.max(0,k[0].length-5);
 function stats(n,i){
  let dots=Array.from({length:5},(_,j)=>'<i class="'+(['no','yes'][+k[n][j+offset]]||'')+'"></i>').join('');
  return '<div class="club" title="'+teams[i][0]+'">'+teams[i][1]+'<div class="dots">'+dots+'</div></div>';
 }
 const stage=localGame()?'J1 × J2':gameType==='invencivel'?'Invencível • '+(career.wins+1):stages[career.stage];
 const penalty=jersey>=5?'Alternadas':(jersey+1)+'ª cobrança';
 const badge=plano.pressao&&!decisive&&!result?'<em class="pressure"><span>♥</span> PRESSÃO</em>':decisive?'<em class="pressure"><span>♥</span> DECISÃO</em>':'';
 $('board').innerHTML=`<div class="score box">${crest(career.player)}${stats(0,career.player)}<strong>${k[0].filter(Boolean).length} × ${k[1].filter(Boolean).length}</strong>${stats(1,foe)}${crest(foe)}</div>
 <div class="count">${badge}${stage} • ${penalty}</div>`
}
// A cobrança vale a decisão se ao menos um resultado possível encerrar a disputa.
function matchPoint(kicks){
 const n=kicks[0].length===kicks[1].length?0:1;
 return [true,false].some(goal=>won(kicks.map((list,i)=>i===n?list.concat(goal):list))!==-1)
}
function hint(label,ico='mouse'){
 if(aula){$('hint').hidden=true;return}
 const h=$('hint');h.className='instructions box'+(!ico?' result':'');
 h.innerHTML=(ico?icon(ico):'')+'<span>'+label+'</span>';h.style.visibility='';h.style.color='';h.hidden=false
}
function turn(){
 if(automatico&&!aula){layout();projectStadium()}
 marcaAtual=null;
 plano={tipo:'normal'};lance=null;parDeToques=null;batidaManualAtual=null;
 gesture=null;reacao=null;reacaoGoleiro=null;fimDaBatida=null;
 stayCenter=false;leitura=null;
 attacking=career.kicks[0].length===career.kicks[1].length;
 jersey=career.kicks[attacking?0:1].length;hover=null;press=null;clock=0;elapsed=0;phase=Math.random()>.5?0:Math.PI;
 decisive=matchPoint(career.kicks);replaying=false;woodwork=false;beatAt=0;result=null;
 $('skip').hidden=true;$('handoff').hidden=true;$('board').hidden=false;
 setTension(decisive);
 aimX=.5;aimY=.88;
 board();tone(975,.12,.01,.04);
 if(localGame()&&career.segredo)return trocarParaDefesa();
 if(localGame()&&career.dive){
  // Duplas salvas anteriormente guardavam apenas as duas coordenadas.
  [gloveX,gloveY,stayCenter=false]=career.dive;return handoff()
 }
 if(aula)return prepararJogadaAula();
 if(!localGame())planTurn();
 if(decisive){
  mode='place';field.style.cursor='default';hint('<b>'+recadoDecisivo()+'</b>','cup')
 }else readyKick()
}
function readyKick(){
 if(!localGame()&&!aula&&attacking)chooseGesture();
 if(attacking||localGame()){
  mode='aim';elapsed=0;field.style.cursor='pointer';
  if(localGame())chooseGesture();
  return aimHint()
 }
 // O plano da CPU permanece igual ao retomar uma cobrança pausada.
 if(!aula&&!career.plan.corrida){
  career.plan.corrida=montarCorrida(aiTarget);
  career.plan.xy=career.plan.corrida.xy.slice();saveGame()
 }
 iniciarLeitura(aula?montarCorrida(aiTarget):career.plan.corrida)
}
// Compatibilidade com o último salto já escolhido em uma dupla da 7.5.
function handoff(){
 mode='handoff';hover=null;field.style.cursor='none';$('hint').hidden=true;
 const h=$('handoff'),id=attacking?career.player:foe;
 h.innerHTML=`<div class="box"><div class="level">Defesa definida</div>${crest(id)}
 <h2>Passe ao Jogador ${attacking?1:2}</h2><p>${teams[id][0]} vai cobrar.</p>
 ${action('ESTOU PRONTO','takeControl()',false)}</div>`;
 h.hidden=false
}
function takeControl(){
 if(mode!=='handoff')return;
 chooseGesture();
 $('handoff').hidden=true;field.style.cursor='pointer';mode='aim';elapsed=0;beatAt=0;
 aimHint()
}
function aimHint(){
 const player=localGame()?'J'+(attacking?1:2)+' • ':'';
 hint(player+'<b>Toque</b> para chutar ou <b>segure</b> para mirar')
}
function horizontalAim(ms){
 return .5+.545*Math.sin(ms*(1+(decisive?.14:0)+(plano.pressao?(decisive?.06:.08):0))/(515-22*career.stage)+phase)
}
// Use o instante do evento mesmo se um quadro demorado atrasar seu processamento.
function inputTime(e){
 const now=performance.now();
 return e?.timeStamp>0&&e.timeStamp<=now?e.timeStamp:now
}
function heightAfter(ms){
 return Math.max(-.1,press.y-ms/1180)
}
function cancelAim(){
 if(mode!=='rise')return;
 aimY=press.y;press=null;mode='aim';aimHint()
}
function release(e){
 if(mode!=='rise')return;
 const held=inputTime(e)-press.start;
 if(aula&&e&&!gestoDaAula(held))return cancelAim();
 if(held<=tapLimit){
  // A pausa pode interromper o gesto, mas nunca deve disparar um chute.
  if(!e)return cancelAim();
  // No toque rápido vale a posição exibida ao apertar, antes que a seta avance.
  aimX=press.x;aimY=press.y;
  abrirSegundoToque(press.mira,e);press=null;return launch()
 }
 aimY=heightAfter(held);press=null;mode='locked';tone(710,.09);
 hint('<b>Altura fixa!</b> Toque para chutar')
}
function hitsStandingKeeper(){
 // Sem salto, só há defesa se a bola alcançar o corpo ou as luvas.
 // Converte a trajetória em unidades do sprite, incluindo o raio da bola.
 const unit=.75*.345/67,dx=Math.abs(shotX-.5)/unit,y=33-(1-shotY)*67/.75;
 const radius=.016/unit;
 const touches=(x0,y0,x1,y1)=>Math.hypot(dx-clamp(dx,x0,x1),y-clamp(y,y0,y1))<=radius;
 // O contato abaixo do quadril é medido diretamente no esqueleto.
 return touches(0,-34,10,7)||touches(9,-9,16,1)||touches(14,-1,22,7)
}
function distanciaDefesa(cpu){
 const alcance=cpu?(1+.048*strength(foe))*(1-(plano.tempo||0)*.5):1;
 const [x,y]=miraEfetiva();
 // A cavadinha é lenta. O goleiro ganha alcance se tiver escolhido bem o canto.
 const ajuste=(leitura?.escolha?.alcance??1)*((leitura?.r.cava||batidaManualAtual?.cava)?1.13:1);
 return Math.hypot((shotX-x)/(cpu?.183:.215),(shotY-y)/(cpu?.42:.495))/(alcance*ajuste)
}
function resolveShot(){
 const edge=Math.min(shotX,1-shotX);
 const outside=edge<-.026||shotY<-.069;
 const post=edge<.026||shotY<.069;
 // Contato na face interna da trave desvia a bola para dentro.
 const inside=edge>.008&&shotY>.022;
 const cpu=attacking&&!localGame();
 const save=stayCenter?hitsStandingKeeper():distanciaDefesa(cpu)<=1;
 result=outside?'out':post&&!inside?'post':save?'save':'goal';
 woodwork=post&&result==='goal'
}
function launch(){
 if(localGame()&&!career.dive){
  if(!parDeToques)return prepararDupla();
  mode='passar';elapsed=0;$('hint').style.visibility='hidden';return
 }
 batidaManualAtual=vooDaBatida(perfilNaMarca(),aimX,aimY,false);
 shotX=aimX;shotY=aimY;
 finalizarChute(false)
}
function finalizarChute(emMovimento){
 strikeClock=clock-(emMovimento?duracaoCorrida:0);
 if(decisive||plano.pressao)pulse();
 mode=emMovimento?'fly':'run';elapsed=0;hover=null;
 $('hint').style.visibility='hidden';field.style.cursor='default';
 if(!parDeToques)confirmarBatida();
 if(emMovimento)kickSound()
}
function record(){
 if(aula)return registrarAula();
 const goal=result==='goal',good=localGame()?goal:goal===attacking;
 const msg=woodwork?'TRAVE E GOL!':{goal:attacking||localGame()?'GOOOOL!':'GOL DELES!',out:'PRA FORA!',post:'NA TRAVE!',save:!attacking||localGame()?'DEFESAÇA!':'PEGOU!'}[result];
 career.kicks[attacking?0:1].push(goal);delete career.dive;delete career.segredo;
 if(leitura){
  career.ultimaFinta=!!leitura.r.finta;
  career.ultimoBatedor=leitura.r.estilo
 }
 // A decisão substitui as reações comuns apenas no lance que fechou a final.
 if(titleGame()&&won(career.kicks)!==-1){
  registrarFinal(result);
  reacao=reacaoGoleiro=null
 }else [reacao,reacaoGoleiro]=sortearReacoes(result);
 registrarPiso();rememberChoice();trackKick(attacking,result);saveGame();board();setTension(false);
 hint(((lance?.impacto||lance?.vazada)&&lance.mensagem)||feedbackDefesa()||lance?.mensagem||msg,null);
 $('hint').style.color=defesaDeOuro()?'#ffe24a':good?'#6aff97':'#ffcb4a';
 if(defesaDeOuro()){fx([659,831,988,1319]);pulse()}
 if(woodwork||result==='post'){tone(1440,.36,0,.15);tone(930,.31,.025,.12)}
 crowdReaction(result,localGame()?goal:attacking);mode='result';elapsed=0
}
function startReplay(){
 parDeToques=null;
 // Reutiliza chute, defesa e relógio do lance. Nenhum novo sorteio ou registro.
 replaying=true;fimDaBatida=null;mode='run';elapsed=0;clock=strikeClock;
 $('hint').hidden=true;$('skip').hidden=false;board()
}
function endKick(){
 replaying=false;$('skip').hidden=true;
 const winner=won(career.kicks);
 if(winner<0)return turn();
 if(titleGame()||winner===1&&!localGame())openScene('scene');
 else finishMatch()
}
function skipReplay(){
 if(replaying&&!modal.open&&screen==='match')endKick()
}
// A mira usa os eventos de ponteiro. No campo, cancele o gesto nativo de
// toque longo sem bloquear os cliques nos controles nem a rolagem dos menus.
function preventMatchSelection(e){
 if(screen==='match'&&!modal.open&&e.cancelable)e.preventDefault()
}
function clearMatchSelection(){
 if(screen!=='match'||modal.open)return;
 const selection=window.getSelection?.();
 if(selection&&!selection.isCollapsed)selection.removeAllRanges()
}
for(const type of ['selectstart','contextmenu','dragstart']){
 document.addEventListener(type,preventMatchSelection,true)
}
document.addEventListener('selectionchange',clearMatchSelection);
field.addEventListener('touchstart',preventMatchSelection,{passive:false});
field.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||modal.open||document.hidden||screen!=='match'||replaying)return;
 e.preventDefault();readyAudio();
 if(mode==='aim'){
  press={id:e.pointerId,start:inputTime(e),mira:miraDoPrimeiroToque(e),x:aimX,y:aimY,holding:false};
  field.setPointerCapture(e.pointerId);mode='rise';tone(530,.08)
 }else if(mode==='locked'){
  abrirSegundoToque(miraDoPrimeiroToque(e),e);
  if(parDeToques){
   parDeToques.primeiro=e.pointerId;
   field.setPointerCapture(e.pointerId)
  }
  launch()
 }else if(mode==='run'||mode==='passar')segundoToque(e);
 else if(mode==='defend'){
  if(!leitura||leitura.escolha||leitura.prazo===null)return;
  const quando=inputTime(e);
  if(quando>=leitura.prazo)return avancarLeitura();
  const x=(e.clientX-L)/G,y=(e.clientY-T)/GH;
  if(x<-.04||x>1.04||y<-.1||y>1.1){if(aula)avisoAula('DENTRO DO GOL');hint('<b>Toque dentro do gol</b> para pular','target');return}
  escolherSalto(clamp(x,.035,.965),clamp(y,.08,.93),quando)
 }
});
field.addEventListener('pointerup',e=>{
 if(e.button!==0)return;
 if(parDeToques&&!replaying&&!modal.open&&!document.hidden&&screen==='match'){
  if(parDeToques.primeiro===e.pointerId){
   if(inputTime(e)-parDeToques.quando>tapLimit||!naPonta(parDeToques,e))fecharToques();
   else delete parDeToques.primeiro
  }else soltarSegundo(e);
  return
 }
 if(e.pointerId!==press?.id)return;
 if(modal.open||document.hidden||screen!=='match')return cancelAim();
 release(e)
});
for(const type of ['pointercancel','lostpointercapture']){
 field.addEventListener(type,e=>{
  if(e.pointerId===press?.id)cancelAim();
  if(e.pointerId===parDeToques?.segundo?.id||e.pointerId===parDeToques?.primeiro)fecharToques()
 })
}
field.addEventListener('pointermove',e=>{if(mode==='defend'&&!leitura?.escolha&&e.pointerType==='mouse')hover=[e.clientX,e.clientY]});
field.addEventListener('pointerleave',()=>hover=null);
function advance(dt){
 clock+=dt;elapsed+=dt;
 if(!replaying&&mode!=='handoff'&&!reducedMotion)tempoAmbiente+=dt*.001;
 verificarToques();
 if(mode==='handoff')return;
 if(derby)derbyDrums();
 if(mode==='entry'||mode==='scene'){advanceScene();return}
 if(['aim','rise','locked','defend'].includes(mode))gloveAudio(dt);
 if((decisive||plano.pressao)&&!replaying&&clock>=beatAt&&['place','defend','aim','rise','locked'].includes(mode)){
  pressureBeat()
 }
 if(mode==='place'&&elapsed>=placeTime)readyKick();
 if(mode==='defend')return avancarLeitura();
 // Um único relógio mantém o vaivém contínuo. Soltar fixa apenas a altura.
 // No toque rápido, mantenha a ponta sob o dedo. Segurar continua ajustando a altura.
 if(mode==='aim'||mode==='rise'||mode==='locked'){
  const fixar=mode==='rise'&&press.mira&&performance.now()-press.start<=tapLimit;
  aimX=fixar?press.x:horizontalAim(clock)
 }
 if(mode==='rise'){
  const held=performance.now()-press.start;
  aimY=heightAfter(held);
  if(!press.holding&&held>tapLimit){
   press.holding=true;hint('<b>Solte</b> para fixar a altura')
  }
 }
 if(mode==='run'&&elapsed>=duracaoCorrida){mode='fly';elapsed=0;if(!replaying)kickSound()}
 if(mode==='fly'&&elapsed>=(lance?.duracao||435)){
  if(replaying){mode='result';elapsed=0}
  else record()
 }
 if(mode==='result'&&lance?.tipo==='trave'&&!replaying&&elapsed>=180&&elapsed-dt<180){
  tone(1440,.33,0,.13);tone(930,.28,.025,.12)
 }
 if(aula&&mode==='result'){if(elapsed>=1540)aposJogadaAula();return}
 if(mode==='result'&&elapsed>=tempoDeResultado()){
  // A pressão é calculada antes da batida. Só o placar fechado autoriza o replay.
  if(!replaying&&won(career.kicks)!==-1)startReplay();
  else endKick()
 }
}
function frame(now){
 if(screen!=='match')return;
 const dt=clamp(now-last,0,60);last=now;
 if(modal.open||document.hidden||mode==='handoff'){
  desempenho.interromper();loopId=requestAnimationFrame(frame);return
 }
 const medir=!aula&&(automatico||mostrarFPS);
 const inicio=medir?performance.now():0;
 advance(dt*(replaying?.4:1));
 if(screen!=='match')return;
 if(mode!=='handoff'){
  adaptarImagem();draw();
  if(medir&&desempenho.amostrar(now,performance.now()-inicio,qualidade,automatico))atualizarContador()
 }
 loopId=requestAnimationFrame(frame)
}
function line(x,y,u,v,color,width,g=ctx){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function oval(x,y,a,b,color,g=ctx){g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=color;g.fill()}
function stadium(){
 paintArena();
 line(0,B,W,B,'#efffdde0',Math.max(2,H*.004));
 line(0,B+.103*H,W,B+.103*H,'#eeffddd9',H*.005);
 oval(C,spot+raioMarca,Math.min(G*.048,1.35*R),R*.24,'#ffffefa8');
}
// Sprites articulados em uma grade de pixels, com paleta do clube.
const sprite=document.createElement('canvas');sprite.width=sprite.height=112;
const p=sprite.getContext('2d');
const ink='#0a1431';
// A borda recebe transparência própria, sem desbotar as cores internas.
const bordaAtleta='#0a1431ad';
function px(x,y,w,h,c){p.fillStyle=c;p.fillRect(Math.round(x),Math.round(y),w,h)}
// Emblema de 5 pixels no lado esquerdo de quem veste a camisa.
// Usa a paleta do clube mesmo no uniforme alternativo do goleiro.
function escudoNoPeito(id,top){
 const [,,primaria,secundaria,terceira]=teams[id];
 const redondo=[2,4,5,9,10,13,INTER].includes(id);
 const a='#'+primaria,b='#'+secundaria;
 if(redondo){
  px(3,top,3,5,ink);px(2,top+1,5,3,ink);
  px(3,top+1,3,3,a==='#ffffff'?b:a);
  px(3,top+1,3,1,'#fff');px(4,top+2,1,1,'#fff')
 }else{
  px(2,top,5,4,ink);px(3,top+4,3,1,ink);px(4,top+5,1,1,ink);
  px(3,top+1,3,1,id===SPECIAL?b:'#fff');
  px(3,top+2,3,2,a);px(4,top+4,1,1,b);
  px(4,top+2,1,2,b);
  if(id===8||id===16||id===BRAZIL||id===7)px(5,top+2,1,2,'#'+terceira)
 }
}
// Números desenhados no próprio sprite para se manterem nítidos durante o salto.
const kitDigits=[
 [7,5,5,5,7],[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],
 [7,4,7,1,7],[7,4,7,5,7],[7,1,1,2,2],[7,5,7,5,7],[7,5,7,1,7]
];
const numerosPadrao=[10,9,7,11,8,5,6,2,3,4,1],numerosFFC=[7,10,9,11,8,5,6,2,3,4,1];
function numeroCamisa(team,slot=0){
 return (team===SPECIAL?numerosFFC:numerosPadrao)[slot%11]
}
// Cada combinação de algarismo e contraste é pintada uma vez na grade original.
// A inclinação do tecido nunca interpola os retângulos internos de um algarismo.
const estampasCamisa=new Map();
// O espaço disponível diminui quando o jogador se abaixa. Preserva as cinco linhas.
const linhasCamisa=[
 [0,2,3,4,5,6],[0,2,3,4,5,7],[0,2,3,5,6,8],[0,2,4,5,7,9]
];
function estampaNumero(n,id,gk,altura){
 const claro=!gk&&(id===BRAZIL||id===11||teams[id][2]==='ffffff');
 const estilo=!gk&&id===BRAZIL?2:claro?1:0;
 const chave=altura*1000+estilo*100+n;
 let tela=estampasCamisa.get(chave);
 if(tela)return tela;
 const algarismos=String(n);
 tela=document.createElement('canvas');
 // Grade de 5 × 9 com borda de um pixel. O 1 mantém a haste de dois pixels.
 const colunas=[0,2,3,5],um=[0,1,3,5],faixas=linhasCamisa[altura-8];
 tela.width=7*algarismos.length;tela.height=altura;
 const g=tela.getContext('2d');
 for(let borda=1;borda>=0;borda--){
  g.fillStyle=borda?(claro?'#fff':ink):(estilo===2?'#006343':claro?ink:'#fff');
  for(let i=0;i<algarismos.length;i++){
   const linhas=kitDigits[+algarismos[i]],cols=algarismos[i]==='1'?um:colunas;
   for(let y=0;y<5;y++)for(let x=0;x<3;x++)if(linhas[y]&(4>>x)){
    g.fillRect(i*7+1+cols[x]-borda,1+faixas[y]-borda,
     cols[x+1]-cols[x]+2*borda,faixas[y+1]-faixas[y]+2*borda)
   }
  }
 }
 estampasCamisa.set(chave,tela);
 return tela
}
function kitNumber(n,id,gk,hy,sy,neck,shear,ct,st){

 // Reserva a nuca e a barra mesmo quando o atleta se curva para colocar a bola.
 const topo=Math.min(hy-6,Math.max(hy-12,sy+3,Math.round(neck)+6));
 const altura=clamp(hy+1-topo,8,11);
 const tela=estampaNumero(n,id,gk,altura);
 const perfil=Math.abs(st);
 const largura=Math.max(1,Math.round(tela.width*Math.abs(ct)*(1-.23*perfil)));
 const desloca=-4.6*st*perfil;
 // O número segue a linha central das costas, na mesma grade do sprite.
 // Os limites inteiros mantêm o contorno opaco durante todo o movimento.
 const centro=topo+altura*.5;
 const x=Math.round((centro-hy-1)*shear+desloca-largura*.5);
 p.drawImage(tela,x,topo,largura,altura)
}
function poly(coords,c,border=0){
 p.beginPath();for(let i=0;i<coords.length;i+=2)p.lineTo(Math.round(coords[i]),Math.round(coords[i+1]));
 p.closePath();if(border){p.lineJoin='round';p.lineWidth=genteNova?border*.62:border;p.strokeStyle=genteNova?bordaAtleta:ink;p.stroke()}p.fillStyle=c;p.fill()
}
function limb(x,y,u,v,w,c){
 p.lineCap='round';
 // Reutiliza o traçado da borda no preenchimento. Só a sombra tem outro eixo.
 p.beginPath();p.moveTo(x,y);p.lineTo(u,v);
 p.lineWidth=w+(genteNova?1.55:2.6);p.strokeStyle=genteNova?bordaAtleta:ink;p.stroke();
 p.lineWidth=w;p.strokeStyle=c;p.stroke();
 const dx=w*.24;
 p.beginPath();p.moveTo(x+dx,y);p.lineTo(u+dx,v);
 p.lineWidth=w*.34;p.strokeStyle='#030a373d';p.stroke()
}
function head(front,y,skin,hair,style,q=null,visual=null){
 p.save();p.translate(0,Math.round(y));
 if(q){
  p.rotate(q.tilt);
  if(q.grin)p.scale(1+.18*q.grin,1+.18*q.grin)
 }
 px(-4,-2,8,7,ink);px(-3,-2,6,7,skin);px(-3,-2,6,5,'#53132b66');
 poly([-8,-13,-5,-16,5,-16,8,-13,8,-6,10,-6,10,-3,7,-2,5,1,-4,1,-7,-2,-9,-2,-9,-6,-8,-6],skin,2.8);
 px(4,-11,3,10,'#71133351');px(-9,-6,2,3,'#ffd39c88');px(-6,-3,12,3,'#63123233');
 if(front){
  const grin=q&&q.grin>.42;
  for(let s of [-1,1]){
   if(grin&&q.wink&&s===q.dir){
    px(s*4-2,-6,4,2,ink)
   }else{
    px(s*4-2,-7,4,3,'white');px(s*3-1,-7,2,3,ink)
   }
   px(s*4-2,grin&&s===q.dir?-11:-9,4,2,ink)
  }
  px(-1,-5,2,2,'#ab5337');
  if(grin){
   p.save();p.scale(q.dir,1);
   px(-4,-3,9,4,ink);px(4,-4,2,3,ink);px(-3,-2,7,2,'white');px(3,-3,2,2,'white');
   p.restore()
  }else px(-2,-2,4,1,ink)
 }
 if(visual)visualGoleiro(visual,front,q);
 else{
 poly([-8,-6,-9,-11,-8,-16,-5,-16,-6,-19,-1,-18,4,-20,4,-18,8,-17,9,-12,8,-6,6,-6,5,-12,1,-11,-4,-12,-6,-10,-6,-6],hair,2.6);
 if(!front){
 px(-7,-12,14,9,hair);px(-5,-4,10,3,hair);px(-7,-6,14,2,'#090c3060');
 px(3,-5,4,1,'#99b0df88');px(4,-7,3,1,'#99b0df88')
 }
 px(-6,-15,8,2,'#ffffff36');px(-5,-17,4,2,'#ffffff2a');
 if(style===2){px(-8,-15,16,3,'#332322');px(-6,-17,12,4,'#302229');px(-3,-18,6,2,'#312127')}
 }
 p.restore()
}
// Posições das articulações no espaço do sprite (67 unidades de altura).
// A projeção da chuteira, do joelho ou do braço mais baixo define o apoio.
function easeKeeper(t){t=clamp(t);return t*t*(3-2*t)}
function keeperRig(angle,reach,fold,bend,low,lean){
 const sn=Math.sin(angle),cs=Math.cos(angle);
 let support=11;
 const parts=[-1,1].map(s=>{
  const bottom=sn*s>0;
  const kx=s*mix(9+3*bend,bottom?5:13,fold);
  const ky=16-5*bend-(bottom?0:4)*fold;
  const fx=s*mix(13+2*bend,bottom?5:16,fold);
  const fy=29-9*bend-(bottom?0:7)*fold;
  const ex=s*mix(mix(13,10,reach),bottom?8:14,lean);
  const ey=mix(mix(-2,-17,reach),bottom?-3:-8,lean);
  const wx=s*mix(mix(18,6,reach),bottom?8:13,lean)*(1-low*.68);
  const wy=mix(mix(mix(3,-32,reach),12,low),bottom?-13:-18,lean);
  support=Math.max(support,fx*sn+fy*cs+4,kx*sn+ky*cs+4,ex*sn+ey*cs+4,wx*sn+wy*cs+4);
  return {kx,ky,fx,fy,ex,ey,wx,wy}
 });
 return {angle,support,parts}
}
function goalie(flight){
 const pose=keeperPose(flight,mode==='result'?elapsed:0);
 if(mode==='result'){
  keeperReaction(pose,elapsed);
  if(career.decisao?.tipo==='sofrido')cederOsJoelhos(pose,elapsed)
 }
 return pose
}
function pintarGoleiro(pose){
 const {x,y,size,rig,stretch,clearance}=pose;
 const spread=Math.abs(Math.sin(rig.angle)),lift=clamp(clearance/45);
 sombraDoAtleta(x,B+2,size,lift,ctx);
 oval(x,B+2,size*(.34+.19*spread-.075*lift),size*.043,'rgba(3,18,34,'+(.49-.29*lift)+')');
 const desenho=posturaDeDefesa(pose);
 athlete(true,x,y,size,rig.angle,stretch,0,desenho.rig,null,desenho.act);
 return pose
}
// Vinheta do replay: letras do título, bola do jogo e chamas animadas.
// A coordenada (0,0) é o centro da palavra. Os elementos laterais não deslocam o texto.
let replayLetters;
function drawReplayMark(t){
 if(!replayLetters)replayLetters=new Path2D(
  'M0 100V0H61L75 14V54L62 67L78 100H48L34 70H27V100ZM27 22V48H47V22Z'+
  'M84 0H150V23H111V38H144V60H111V77H150V100H84Z'+
  'M159 100V0H219L233 14V57L219 71H187V100ZM187 22V49H206V22Z'+
  'M241 0H269V77H302V100H241Z'+
  'M306 100L327 0H369L390 100H361L358 83H337L334 100ZM341 62H354L348 22Z'+
  'M383 0H413L427 35L442 0H472L441 63V100H413V63Z');
 ctx.save();
 ctx.lineJoin='round';
 // Faixa inclinada com contorno duplo.
 const band=new Path2D('M-358 -76H335L305 76H-388Z');
 const navy=ctx.createLinearGradient(0,-76,0,76);
 navy.addColorStop(0,'#164b9f');navy.addColorStop(.54,'#102c64');navy.addColorStop(.55,'#091e4a');navy.addColorStop(1,'#071432');
 ctx.strokeStyle='#030f29';ctx.lineWidth=18;ctx.stroke(band);
 ctx.strokeStyle='#65d2ff';ctx.lineWidth=6;ctx.stroke(band);
 ctx.fillStyle=navy;ctx.fill(band);
 ctx.save();ctx.transform(1,0,-.2,1,0,0);
 ctx.fillStyle='#65d2ff';ctx.fillRect(-350,-39,86,5);ctx.fillRect(-350,36,86,5);
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 42px Arquibancada, Barlow, sans-serif';
 ctx.fillText('0,4×',-307,0,87);
 ctx.translate(-236,-50);
 const gold=ctx.createLinearGradient(0,0,0,100);
 gold.addColorStop(0,'#fffba7');gold.addColorStop(.46,'#ffe645');gold.addColorStop(.47,'#ffcd0a');gold.addColorStop(1,'#ff9e05');
 ctx.translate(0,7);ctx.strokeStyle='#040c23';ctx.lineWidth=11;ctx.stroke(replayLetters);
 ctx.fillStyle='#c84b04';ctx.fill(replayLetters,'evenodd');ctx.translate(0,-7);
 ctx.fillStyle=gold;ctx.fill(replayLetters,'evenodd');
 ctx.restore();
 // Três camadas de fogo acompanham a borda da bola.
 ctx.translate(311,5);
 const glow=ctx.createRadialGradient(0,-16,16,0,-16,95);
 glow.addColorStop(0,'#ffe332');glow.addColorStop(.6,'#ff6b00ba');glow.addColorStop(1,'#ff340000');
 oval(0,-16,95,95,glow);
 for(let i=0;i<3;i++){
  const a=Math.sin(t*13+i),b=Math.cos(t*19+i);
  ctx.save();ctx.scale(1-i*.12,1-i*.17);
  ctx.beginPath();ctx.moveTo(-50,42);
  ctx.bezierCurveTo(-90,3,-59,-51,-74,-79+9*a);
  ctx.quadraticCurveTo(-49,-70,-46,-49);
  ctx.bezierCurveTo(-45,-98,-10+12*a,-102,-14+9*b,-147+8*a);
  ctx.quadraticCurveTo(18,-124,14,-89);
  ctx.quadraticCurveTo(56,-109,51+9*b,-139+8*b);
  ctx.bezierCurveTo(84,-94,36,-77,55,-48);
  ctx.lineTo(76,-81+10*a);ctx.bezierCurveTo(77,-51,93,13,45,46);
  ctx.quadraticCurveTo(-6,95,-50,42);ctx.closePath();
  if(i===0){ctx.lineWidth=8;ctx.strokeStyle='#490e1c';ctx.stroke()}
  ctx.fillStyle=['#f4320b','#ff8c06','#ffed38'][i];ctx.fill();ctx.restore()
 }
 for(let i=0;i<8;i++){
  const u=(i*.37+t*1.6)%1;
  ctx.globalAlpha=1-u;ctx.fillStyle=i%2?'#ff9423':'#ffed76';
  ctx.fillRect((i%2?1:-1)*(42+35*Math.sin(i*2.54+u)),-65-95*u,6,11)
 }
 ctx.globalAlpha=1;oval(0,0,58,58,'#fff89a');football(0,0,53,t*1.7+.28);ctx.restore()
}
function replayOverlay(){
 if(mode==='result'&&foiPraLua())return;
 // O relógio do lance pausa junto com o jogo. A faixa sai do centro antes do contato.
 const ms=clock-strikeClock;
 const up=reducedMotion?Number(ms>=350):easeKeeper((ms-280)/118);
 const intro=Math.min(W*.91/810,H*.68/254,1.06);
 const room=T-Math.max(8,G*.018);
 const small=Math.min(Math.max(0,W-134)/810,room/288,.54);
 const scale=mix(intro,small,up);
 ctx.save();
 if(up<1){ctx.fillStyle='rgba(2,9,31,'+(.35*(1-up))+')';ctx.fillRect(0,0,W,H)}
 ctx.translate(C,mix(H*.5,room*.61,up));ctx.scale(scale,scale);
 drawReplayMark(reducedMotion?0:ms/400);
 ctx.restore()
}
function target(x,y,col,r,g=ctx){
 oval(x,y,r,r,'#06143575',g);g.strokeStyle=ink;g.lineWidth=6;g.stroke();g.lineWidth=3;g.strokeStyle=col;g.stroke();oval(x,y,r*.25,r*.25,col,g)
}
function aimGuide(){
 const x=L+G*aimX,y=T+GH*aimY;
 let good=aimX>.026&&aimX<.974&&aimY>.069;
 let color=good?(mode==='locked'?'#40ff98':'#ffe228'):'#ff5b47';
 desenharSeta(ctx,C,spot,raioMarca,x,y,clamp(G*.018,9,17),color,clock)
}
function desenharSeta(ctx,C,spot,R,x,y,r,color,clock){
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(x-C,spot-y));
 let dist=Math.hypot(x-C,spot-y)-R*1.22;
 for(let i=r*4.5+(clock*.04)%(r*1.4);i<dist;i+=r*1.4){
 oval(0,i,r*.24,r*.24,'#041632c0',ctx);oval(0,i,r*.155,r*.155,'#fffce9',ctx)
 }
 ctx.beginPath();ctx.moveTo(0,.55*r);ctx.lineTo(1.24*r,2.5*r);ctx.lineTo(.54*r,2.26*r);ctx.lineTo(.54*r,3.98*r);ctx.lineTo(-.54*r,3.98*r);ctx.lineTo(-.54*r,2.26*r);ctx.lineTo(-1.24*r,2.5*r);ctx.closePath();
 ctx.lineJoin='round';ctx.strokeStyle='#07132a';ctx.lineWidth=7;ctx.stroke();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fff8ad';ctx.lineWidth=1.7;ctx.stroke();ctx.restore();
 target(x,y,color,r*.72,ctx);
 if(arteNova&&mode==='locked'&&ctx===field.getContext('2d'))for(const lado of [-1,1]){
   line(x+lado*1.2*r,y,x+lado*2*r,y,'#091530',5,ctx);line(x+lado*1.2*r,y,x+lado*2*r,y,color,2,ctx)
 }
}
function placeBall(){
 const t=elapsed/placeTime;
 const approach=easeKeeper(t/.25),back=easeKeeper((t-.59)/.41);
 const crouch=easeKeeper((t-.19)/.27)*(1-easeKeeper((t-.56)/.24));
 const size=Math.min(H*.272,G*.408)*.95,unit=size/67;
 const ground=spot+raioMarca;
 const reach=16+raioMarca/unit,walk=Math.sin(Math.PI*2*approach)+Math.sin(Math.PI*2*back);
 const p=perfilNaMarca(),lado=p.pe;
 const x=C-lado*(reach*unit+(1-approach)*unit*14+back*(distanciaInicial(p,G,unit,raioMarca)-reach*unit));
 const y=ground-32*unit+raioMarca*.75*back-Math.abs(walk)*unit;
 const by=t>=.46?spot:mix(y+unit*4,spot,crouch);
 const bx=t>=.46?C:x+lado*reach*unit;
 const release=easeKeeper((t-.54)/.24);
 const hand={crouch,lado,x:lado*mix(reach,12,release),y:mix((by-y-raioMarca*.63)/unit,7,release)};
 oval(x,ground+raioMarca*.75*back,size*.285,size*.042,'#06222b6b');
 oval(bx,ground,raioMarca*.93,raioMarca*.21,'#031e3659');
 football(bx,by,raioMarca,.23,ctx,lado,diametroMarca);
 athlete(false,x,y,size,-.075*back*lado,walk*.16*lado,0,null,hand);
 if(!release)oval(bx,by-raioMarca*.85,unit*2.6,unit*1.8,'#ffbd8f')
}
function draw(){
 if(mode==='entry')return drawEntrance();
 if(mode==='scene')return drawDecision();
 ctx.save();
 const z=cameraMove();
 if(z){ctx.translate(C,spot);ctx.scale(1+z,1+z);ctx.translate(-C,-spot)}
 drawField();ctx.restore();vignette();
 if(aula)desenharAula();
 if(replaying&&mode==='result'&&career.decisao&&!reducedMotion){
  escurecerFinal(1-(tempoDeResultado()-elapsed)/140)
 }
}
function drawField(){
 const impactoRede=contatoDaRede();

 let moving=mode==='run'||mode==='fly'||mode==='result',flight=mode==='result'?1:mode==='fly'?clamp(elapsed/(lance?.duracao||435)):0;
 let approach=mode==='run'?clamp(elapsed/duracaoCorrida):moving?1:0;
 let after=mode==='result'?clamp(elapsed/650):0,livre=null;
 const pose=goalie(flight);
 const h=Math.min(H*.272,G*.408),un=h*.95/67;
 const b=dadosNaMarca(),lado=b.pe;
 const distancia=distanciaInicial(b,G,un,raioMarca);
 const sX=C-lado*mix(distancia,raioMarca+eixoCobrador*un,approach),sY=spot+raioMarca*1.75-approach*raioMarca*.7;
 stadium();desenharMarcas();net(impactoRede);
 const atras=mode==='result'&&result==='goal'&&elapsed>32;
 if(!atras)pintarGoleiro(pose);
 if(mode==='place'){placeBall();weatherOverlay();return}
 if(mode==='defend'&&!leitura.escolha){
  ctx.save();ctx.strokeStyle='#42f6ed';ctx.lineWidth=3;ctx.setLineDash([11,9]);ctx.lineDashOffset=-clock*.022;ctx.strokeRect(L+8,T+8,G-16,GH-14);ctx.restore();
  if(hover&&hover[0]>L&&hover[0]<L+G&&hover[1]>T&&hover[1]<B)target(...hover,'#44ffcf',16);
 }
 const reacting=mode==='result'&&reacao&&elapsed>=inicioDoGesto;
 // O tamanho muda uma única vez, no primeiro quadro do chute.
 const emJogo=mode==='fly'||mode==='result';
 const r=emJogo?R:raioMarca;
 let x=C,y=spot,ground=spot+raioMarca,giro=0,tx=L+shotX*G,ty=T+shotY*GH;
 if(flight>0){
  if(result==='goal')({x:tx,y:ty}=golNaLinha(tx,ty,r));
  const ponto=posicaoBola(b,flight,G,GH,C,spot,tx,ty);
  ({x,y,giro}=ponto);
  ground=mix(ground,B,ponto.d);
  if(mode==='result'){
   if(impactoRede){
    const presa=bolaNaRede(impactoRede);
    ({x,y,ground}=presa);giro+=presa.giro
   }else if(!lance?.contato){
    livre=depoisDaLinha(elapsed,x,y,b)
   }
  }
 }
 if(flight>0&&lance?.contato&&!impactoRede){
  livre=bolaNaDefesa(pose,flight,{x,y,r,ground})
 }
 if(livre)({x,y,ground}=livre);
 y=Math.min(y,ground-r);
 const alpha=livre?.opacidade??1;
 if(alpha>0){
  const sombra=livre?.sombra??1;
  if(sombra>0){
   const z=arteNova?clamp((ground-y-r)/GH):0;
   oval(x,ground,r*.93*sombra*(1-.24*z),r*.21*sombra,arteNova?'rgba(1,18,32,'+(.58-.43*z)+')':'#031e3659')
  }
  const spin=giro+(livre?.giro??(impactoRede||lance?.tipo==='encaixe'?0:after*4))+.23;
  if(alpha<1){ctx.save();ctx.globalAlpha*=alpha}
  if(livre?.escala!=null&&livre.escala<1){
   football(x,y,r*livre.escala,spin,ctx,lado)
  }else football(x,y,r,spin,ctx,lado,emJogo?diametroVoo:diametroMarca);
  if(alpha<1)ctx.restore()
 }
 if(livre?.estrela>=0)estrelaDaLua(x,y,livre.estrela);
 if(atras)pintarGoleiro(pose);
 // A câmera está atrás do cobrador. Bola e sombra passam
 // sempre ao fundo, inclusive quando o chute cruza a silhueta.
 if(!reacting){
  const time=attacking?career.player:foe;
  if(leitura&&mode!=='licao'){
   desenharCobrador(leitura.r,tempoVisual(),flight,C,spot,h*.95,time,raioMarca)
  }else if(moving){
   batidaManual(approach,flight,C,spot,h*.95,time,raioMarca,distancia,raioMarca*.75,ctx,b,[shotX,shotY])
  }else{
   sombraDoAtleta(sX,sY,h,0,ctx);
   oval(sX,sY,h*.285,h*.042,'#06222b6b');
   athlete(false,sX,sY-h*.47,h*.95,-.075*lado,0,0,null,null,deepBreath())
  }
 }
 if(reacting)shotReaction(sX,sY,h*.95);
 weatherOverlay();
 if(mode==='defend')marcarSalto();
 // O anel permanece no ponto que recebe o segundo toque.
 if(parDeToques&&!replaying&&(mode==='run'||mode==='passar')){
  const m=parDeToques;
  target(L+m.x*G,T+m.y*GH,'#ffe228',raioDaMira(m.dispositivo))
 }
 if(mode==='run'&&!replaying&&batidaManualAtual?.cava)target(L+shotX*G,T+shotY*GH,'#6fffea',clamp(G*.028,9,17));
 if(mode==='result'&&defesaDeOuro())brilhoDefesa(pose);
 if(['aim','rise','locked'].includes(mode))aimGuide();
 if(replaying)replayOverlay();

}
