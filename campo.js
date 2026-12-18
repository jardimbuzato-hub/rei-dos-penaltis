// As coordenadas dos chutes são proporcionais à largura e à altura da meta.
const ctx=field.getContext('2d'), bg=new Image();
bg.src='estadio.png';
const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),mix=(a,b,t)=>a+(b-a)*t;
let jersey,W,H,G,L,T,B,GH,C,spot,R,pixel;
let mode='off',attacking,clock=0,elapsed=0,last=0,press=null,aimX,aimY,gloveX,gloveY,shotX,shotY,result,foe,loopId,hover=null,aiTarget,phase;
const tapLimit=200;
const defenseLimit=6000;
let defenseLeft=0,defenseUntil=null,stayCenter=false;
function layout(){
 W=innerWidth;H=innerHeight;C=W/2;// Uma grade para a bola, a trave, a mira e os personagens. O toque continua em pixels CSS.
 pixel=clamp((aula?815:540)/Math.min(W,H*1.35),.52,1);
 field.width=Math.round(W*pixel);field.height=Math.round(H*pixel);ctx.setTransform(field.width/W,0,0,field.height/H,0,0);ctx.imageSmoothingEnabled=false;
 G=Math.min(W*(W<H?.9:.77),H*1.065);GH=G*.345;L=C-G/2;B=Math.max(.49*H,.572*H-(H-G)*.16);T=B-GH;
 if(T<Math.min(150,H*.223)){T=Math.min(150,H*.223);B=T+GH}
 // Preserve o espaço de leitura acima da trave em tablets e janelas quase quadradas.
 if(aula&&H>=415&&W/H<1.33){
  const livre=Math.min(.635*H-GH,topoPlacarAula()+104);
  if(T<livre){T=livre;B=T+GH}
 }
 spot=.804*H;R=Math.min(H*.032,Math.max(15,G*.035));
}
window.addEventListener('resize',()=>{if(screen==='match'){layout();projectStadium()}});
let decisive=false, replaying=false, woodwork=false, strikeClock=0, beatAt=0;
const placeTime=1530;
function startMatch(){
 if(!career||career.awaitDraw||career.pending)return;
 foe=rival();career.kicks??=[[],[]];career.xpStart??=currentXP();saveGame();
 derby=rivalry(career.player,foe);tension=false;replaying=false;press=null;gesture=null;
 clock=elapsed=0;decisive=false;attacking=true;jersey=0;
 show('match',`<header class="scoreboard" id="board"></header>
 <div class="instructions box" role="status" id="hint"></div>
 <div id="handoff" hidden></div>
 <button id="sceneSkip" class="alt" onclick="skipScene()" hidden>PULAR</button>
 <button id="skip" class="alt" onclick="skipReplay()" hidden>PULAR REPLAY</button>${aula?controlesAula():''}`);
 clearMatchSelection();
 layout();prepareArena();cancelAnimationFrame(loopId);
 if(won(career.kicks)!==-1)endKick();
 else if(!aula&&needsEntrance())openScene('entry');
 else turn();
 if(screen==='match'){last=performance.now();loopId=requestAnimationFrame(frame)}
}
function board(){
 if(aula){$('board').hidden=true;return}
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
 const badge=decisive?'<em class="pressure"><span>♥</span> DECISÃO</em>':'';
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
 gesture=null;reacao=null;reacaoGoleiro=null;
 stayCenter=false;defenseLeft=0;defenseUntil=null;
 attacking=career.kicks[0].length===career.kicks[1].length;
 jersey=career.kicks[attacking?0:1].length;hover=null;press=null;clock=0;elapsed=0;phase=Math.random()>.5?0:Math.PI;
 decisive=matchPoint(career.kicks);replaying=false;woodwork=false;beatAt=0;result=null;
 $('skip').hidden=true;$('handoff').hidden=true;$('board').hidden=false;
 setTension(decisive);
 aimX=.5;aimY=.88;
 board();tone(975,.12,.01,.04);
 if(localGame()&&career.dive){
  // Duplas salvas anteriormente guardavam apenas as duas coordenadas.
  [gloveX,gloveY,stayCenter=false]=career.dive;return handoff()
 }
 if(aula)return prepararJogadaAula();
 if(!localGame())planTurn();
 if(decisive){
  mode='place';field.style.cursor='default';hint('<b>Vale a partida!</b>','cup')
 }else readyKick()
}
function readyKick(){
 if(!localGame()&&!aula)chooseGesture();
 const shooter=localGame()?false:attacking;
 mode=shooter?'aim':'defend';elapsed=0;field.style.cursor=shooter?'pointer':'crosshair';
 if(shooter)return aimHint();
 defenseLeft=defenseLimit;defenseUntil=performance.now()+defenseLeft;
 if(localGame())hint('<b>J'+(attacking?2:1)+' defende</b> Escolha em segredo • 6 s','target');
 else hint('<b>Defenda!</b> Toque no gol em até 6 s','target')
}
function chooseDefense(x,y,timedOut=false){
 if(mode!=='defend')return;
 defenseUntil=null;hover=null;
 gloveX=x;gloveY=y;stayCenter=timedOut;
 if(localGame()){
  // A tela de troca não revela nem o canto nem o fim do tempo.
  career.dive=[x,y,stayCenter];saveGame();handoff()
 }else{
  launch();
  if(stayCenter)hint('<b>Tempo esgotado!</b> Goleiro no meio','target')
 }
}
// O prazo usa tempo real de jogo, independentemente da taxa de quadros.
// Também é verificado no toque para não aceitar uma escolha atrasada.
function defenseOpen(){
 const now=performance.now();
 if(defenseUntil===null)defenseUntil=now+defenseLeft;
 defenseLeft=Math.max(0,defenseUntil-now);
 if(defenseLeft>0)return true;
 chooseDefense(.5,.6,true);
 return false
}
function pauseDefense(){
 if(mode!=='defend')return;
 defenseOpen();
 defenseUntil=null
}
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
 return .5+.545*Math.sin(ms*(decisive?1.14:1)/(515-22*career.stage)+phase)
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
  aimX=press.x;aimY=press.y;press=null;return launch()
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
 return touches(0,-34,10,7)||touches(9,-9,16,1)||touches(14,-1,22,7)||
  touches(3,6,11,18)||touches(7,18,16,33)
}
function resolveShot(){
 const edge=Math.min(shotX,1-shotX);
 const outside=edge<-.026||shotY<-.069;
 const post=edge<.026||shotY<.069;
 // Contato na face interna da trave desvia a bola para dentro.
 const inside=edge>.008&&shotY>.022;
 const cpu=attacking&&!localGame();
 const reach=cpu?1+.048*strength(foe):1;
 const save=stayCenter?hitsStandingKeeper():Math.hypot((shotX-gloveX)/(cpu?.183:.215),(shotY-gloveY)/(cpu?.42:.495))<=reach;
 result=outside?'out':post&&!inside?'post':save?'save':'goal';
 woodwork=post&&result==='goal'
}
function launch(){
 if(attacking||localGame()){
  shotX=aimX;shotY=aimY;
 }else [shotX,shotY]=aiTarget;
 resolveShot();strikeClock=clock;
 if(decisive)pulse();
 mode='run';elapsed=0;$('hint').style.visibility='hidden';field.style.cursor='default'
}
function record(){
 if(aula)return registrarAula();
 const goal=result==='goal',good=localGame()?goal:goal===attacking;
 const msg=woodwork?'TRAVE E GOL!':{goal:attacking||localGame()?'GOOOOL!':'GOL DELES!',out:'PRA FORA!',post:'NA TRAVE!',save:!attacking||localGame()?'DEFESAÇA!':'PEGOU!'}[result];
 career.kicks[attacking?0:1].push(goal);delete career.dive;
 // A decisão substitui as reações comuns apenas no lance que fechou a final.
 if(titleGame()&&won(career.kicks)!==-1){
  registrarFinal(result);
  reacao=reacaoGoleiro=null
 }else [reacao,reacaoGoleiro]=sortearReacoes(result);
 rememberChoice();trackKick(attacking,result);saveGame();board();setTension(false);
 hint(msg,null);$('hint').style.color=good?'#6aff97':'#ffcb4a';
 if(woodwork||result==='post'){tone(1440,.36,0,.15);tone(930,.31,.025,.12)}
 crowdReaction(result,localGame()?goal:attacking);mode='result';elapsed=0
}
function startReplay(){
 // Reutiliza chute, defesa e relógio do lance. Nenhum novo sorteio ou registro.
 replaying=true;mode='run';elapsed=0;clock=strikeClock;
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
  press={id:e.pointerId,start:inputTime(e),x:aimX,y:aimY,holding:false};
  field.setPointerCapture(e.pointerId);mode='rise';tone(530,.08)
 }else if(mode==='locked')launch();
 else if(mode==='defend'){
  if(!defenseOpen())return;
  const x=(e.clientX-L)/G,y=(e.clientY-T)/GH;
  if(x<-.04||x>1.04||y<-.1||y>1.1){if(aula)avisoAula('DENTRO DO GOL');hint('<b>Toque dentro do gol</b> para pular','target');return}
  chooseDefense(clamp(x,.035,.965),clamp(y,.08,.93))
 }
});
field.addEventListener('pointerup',e=>{
 if(e.pointerId!==press?.id||e.button!==0)return;
 if(modal.open||document.hidden||screen!=='match')return cancelAim();
 release(e)
});
for(const type of ['pointercancel','lostpointercapture']){
 field.addEventListener(type,e=>{if(e.pointerId===press?.id)cancelAim()})
}
field.addEventListener('pointermove',e=>{if(!localGame()&&mode==='defend'&&e.pointerType==='mouse')hover=[e.clientX,e.clientY]});
field.addEventListener('pointerleave',()=>hover=null);
function advance(dt){
 clock+=dt;elapsed+=dt;
 if(derby)derbyDrums();
 if(mode==='entry'||mode==='scene'){advanceScene();return}
 if(['aim','rise','locked','defend'].includes(mode))gloveAudio(dt);
 if(decisive&&!replaying&&clock>=beatAt&&['place','defend','aim','rise','locked'].includes(mode)){
  pressureBeat()
 }
 if(mode==='place'&&elapsed>=placeTime)readyKick();
 if(mode==='defend'&&!defenseOpen())return;
 // Um único relógio mantém o vaivém contínuo. Soltar fixa apenas a altura.
 if(mode==='aim'||mode==='rise'||mode==='locked')aimX=horizontalAim(clock);
 if(mode==='rise'){
  const held=performance.now()-press.start;
  aimY=heightAfter(held);
  if(!press.holding&&held>tapLimit){
   press.holding=true;hint('<b>Solte</b> para fixar a altura')
  }
 }
 if(mode==='run'&&elapsed>=410){mode='fly';elapsed=0;if(!replaying)kickSound()}
 if(mode==='fly'&&elapsed>=435){
  if(replaying){mode='result';elapsed=0}
  else record()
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
 if(modal.open||document.hidden||mode==='handoff'){loopId=requestAnimationFrame(frame);return}
 advance(dt*(replaying?.4:1));
 if(screen!=='match')return;
 if(mode!=='handoff')draw();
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
 oval(C,spot+R,G*.048,R*.24,'#ffffefa8');
}
function net(){
 const mesh=G/42,bar=Math.max(5,G*.015),top=T+bar*1.4,bot=B-bar*1.5;
 ctx.fillStyle='#031b46ad';ctx.fillRect(L,T,G,GH);
 ctx.save();ctx.beginPath();ctx.rect(L,T,G,GH);ctx.clip();
 let flex=mode==='result'&&result==='goal'?Math.sin(elapsed/65)*Math.exp(-elapsed/370):0;
 let bend=(u,v)=>Math.max(0,1-Math.hypot(u-shotX,v*.345-shotY*.345)*4);
 for(let i=0;i<=42;i++){
  const x=L+i*mesh;
  line(x,T,x+(.5-i/42)*bar*3,top,'#ffffffad',1.2);
  line(x+(.5-i/42)*bar*3,bot,x,B,'#ffffffad',1.2);
 }
 for(let s=0;s<2;s++)for(let i=0;i<=(s?14:42);i++){
  ctx.beginPath();
  for(let j=0;j<=(s?42:14);j++){
   let a=(s?j:i)/42,b=(s?i:j)/14,k=flex?bend(a,b)*flex:0;
   let x=L+bar*1.5+(G-bar*3)*a+G*k*.024,y=mix(top,bot,b)-G*k*.036;
   ctx.lineTo(x,y)
  }
  ctx.strokeStyle='#b8e3ff9e';ctx.lineWidth=Math.max(1,G*.0018);ctx.stroke()
 }
 for(let j=0;j<=14;j++){
  let t=j/14;
  for(let x of [L,L+G])line(x,mix(T,B,t),x+(x===L?1:-1)*bar*1.5,mix(top,bot,t),'#c6e8ffb5',1.5)
 }
 ctx.restore();
 for(let [color,w,d] of [['#0b1a45',1.22,2],['#a6bfde',1,0],['#fff',.69,-bar*.14]]){
  ctx.strokeStyle=color;ctx.lineWidth=w*bar;ctx.beginPath();ctx.moveTo(L+d,B+2);ctx.lineTo(L+d,T+d);ctx.lineTo(L+G+d,T+d);ctx.lineTo(L+G+d,B+2);ctx.stroke()
 }
}
// Sprites articulados em uma grade de pixels, com paleta do clube.
const sprite=document.createElement('canvas');sprite.width=sprite.height=112;
const p=sprite.getContext('2d');
const ink='#0a1431';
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
function kitNumber(n,bottom,id,gk=false){
 const digits=String(n).split(''),x0=digits.length===1?-3:-7;
 const light=!gk&&(id===BRAZIL||id===11||teams[id][2]==='ffffff');
 const color=!gk&&id===BRAZIL?'#006343':light?ink:'#fff';
 const edge=light?'#ffffffba':ink;
 for(const outline of [1,0]){
  if(outline&&id===BRAZIL&&!gk)continue;
  digits.forEach((d,k)=>kitDigits[+d].forEach((bits,y)=>{
   for(let x=0;x<3;x++)if(bits&(4>>x)){
    px(x0+k*8+x*2-outline,bottom-10+y*2-outline,2+2*outline,2+2*outline,outline?edge:color)
   }
  }))
 }
}
function poly(coords,c,border=0){
 p.beginPath();for(let i=0;i<coords.length;i+=2)p.lineTo(Math.round(coords[i]),Math.round(coords[i+1]));
 p.closePath();if(border){p.lineJoin='round';p.lineWidth=border;p.strokeStyle=ink;p.stroke()}p.fillStyle=c;p.fill()
}
function limb(x,y,u,v,w,c){
 p.lineCap='round';
 for(let [color,d,ax] of [[ink,w+2.6,0],[c,w,0],['#030a373d',w*.34,w*.24]]){
 p.beginPath();p.moveTo(x+ax,y);p.lineTo(u+ax,v);p.lineWidth=d;p.strokeStyle=color;p.stroke()
 }
}
function head(front,y,skin,hair,style,q=null){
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
 poly([-8,-6,-9,-11,-8,-16,-5,-16,-6,-19,-1,-18,4,-20,4,-18,8,-17,9,-12,8,-6,6,-6,5,-12,1,-11,-4,-12,-6,-10,-6,-6],hair,2.6);
 if(!front){
 px(-7,-12,14,9,hair);px(-5,-4,10,3,hair);px(-7,-6,14,2,'#090c3060');
 px(3,-5,4,1,'#99b0df88');px(4,-7,3,1,'#99b0df88')
 }
 px(-6,-15,8,2,'#ffffff36');px(-5,-17,4,2,'#ffffff2a');
 if(style===2){px(-8,-15,16,3,'#332322');px(-6,-17,12,4,'#302229');px(-3,-18,6,2,'#312127')}
 p.restore()
}
function athlete(isGK,x,y,size,angle,move,follow,rig=null,placing=null,act=null,destino=ctx){
 const id=act?.team??(isGK?(attacking?foe:career.player):(attacking?career.player:foe));
 let [name,abbr,a,b,c,style]=teams[id];a='#'+a;b='#'+b;c='#'+c;
 let styleID=(id+(act?.slot??jersey))%4;
 let skin=['#ec925a','#a95836','#75402d','#f3ad7d'][styleID],hair=['#372036','#20182d','#20182d','#d9963e'][styleID];
 let shorts=a==='#ffffff'?b:b==='#ffffff'?b:'#131932';
 if(id===15)shorts='#ffffff';
 const special=id===SPECIAL&&!isGK;
 if(special)shorts='#081c47';
 let socks=attacking||!isGK?a:b;
 if(id===BRAZIL){shorts=c;socks='#ffffff'}
 if(isGK||act?.goalie){
  const rivalGK=act?.rivalGK??(act?.goalie?id!==career.player:attacking);
  a=rivalGK?'#ff8c11':'#22f4ec';b=rivalGK?'#ffeb42':'#0a92c1';style='g';socks=a;shorts=ink
 }
 let idle=act||rig?.stationary?0:Math.sin(clock*.005)*1.15*(1-move)+(rig?.gesture?.bob||0);
 p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,112,112);p.translate(56,56);
 const crouch=placing?.crouch||0;
 let hy=Math.round(4+idle*(1-crouch)+14*crouch),sy=hy-15+Math.round(4*crouch);
 if(act){hy=4+Math.round(act.hip||0);sy=hy-15-Math.round(act.chest||0)}
 let stride=Math.sin(move*7)*Math.sin(move*3.14159);
 for(let s of [-1,1]){
  const leg=(rig?.parts??act?.legs)?.[s===-1?0:1];
  const kneeX=leg?leg.kx:s*(6+stride*2+crouch*5)+follow*3;
  const kneeY=leg?leg.ky:hy+12-Math.max(0,s*stride)*6-(s===1?follow*9+crouch*11:crouch*3);
  const footX=leg?leg.fx:s*(8-stride*2+crouch*4)+follow*(s===1?11:0);
  const footY=leg?leg.fy:29-Math.max(0,stride*s)*12-(s===1?follow*19:0);
  limb(s*4,hy,kneeX,kneeY,6,skin);limb(kneeX,kneeY,footX,footY,5,socks);
  px(kneeX-3,kneeY,6,2,isGK?ink:b);if(special)px(kneeX-3,kneeY+4,6,1,b);px(kneeX-2,kneeY+2,5,1,'#fff7');
  poly([footX-3,footY-2,footX+3,footY-2,footX+3+s*3,footY+1,footX+3+s*3,footY+3,footX-3+s*2,footY+3,footX-3,footY+2],ink,2);
  px(footX-2,footY,5,2,isGK?'#ffdf22':special?'white':'#fc5731');px(footX-3,footY+2,7,1,'#eeeefa');
  limb(s*4,hy-1,mix(s*4,kneeX,.54),mix(hy,kneeY,.5),8,shorts)
 }
 px(-8,hy-2,16,7,shorts);px(-8,hy,16,2,'#06072944');
 for(let s of [-1,1]){
  const arm=(rig?.parts??act?.arms)?.[s===-1?0:1];
  const ax=s*8,ay=sy+2,elbowX=arm?arm.ex:s*(13+follow*3);
  const elbowY=arm?arm.ey:ay+9-stride*s*3-follow*6;
  const wristX=arm?arm.wx:placing&&s===1?placing.x:s*(12+stride*s*2+follow*11);
  const wristY=arm?arm.wy:placing&&s===1?placing.y:elbowY+7-follow*6;
  limb(ax,ay,elbowX,elbowY,6,a);
  limb(elbowX,elbowY,wristX,wristY,4.5,isGK||act?.kitGloves?a:skin);
  if(isGK){
   if(!arm.front)paintGlove(arm)
  }else if(!act?.kitGloves){
   px(wristX-2,wristY-4,5,2,'white');px(wristX-2,wristY-1,5,3,skin);px(elbowX-3,elbowY-3,6,2,special?'white':b)
  }
 }
 poly([-10,sy,-5,sy-2,5,sy-2,10,sy,8,hy+1,-8,hy+1],a,2.5);
 if(style==='h'||style==='b'){px(-9,sy+3,18,4,b);px(-8,sy+(style==='h'?11:7),16,4,style==='b'?c:b)}
 if(style==='v'){for(let k=-1;k<=1;k++){px(k*7-2,sy,4,16,b);if(c==='#ffffff'&&!special)px(k*7+2,sy,1,15,c)}}
 if(style==='d')poly([-8,sy,-4,sy-1,9,hy-3,8,hy+1,5,hy+1,-9,sy+4],b);
 const frente=isGK?!act?.costas:!!act?.front;
 if((isGK||act?.goalie)&&frente){px(-8,sy+3,16,3,b);px(-7,sy+7,14,2,b)}
 px(-8,hy-2,16,3,'#01173b47');px(6,sy+1,2,13,'#02154647');px(-8,sy+1,2,12,'#ffffff42');
 px(-4,sy-2,8,3,special?'white':b);
 if(special){
  px(-9,hy+1,1,6,b);px(8,hy+1,1,6,b);
  for(let s of [-1,1])px(s*7-2,sy-1,4,1,'white')
 }
 if(frente)escudoNoPeito(id,sy+3);
 else{
  const n=act?.number??(isGK?1:(special?[7,10,9,11,8,5,6,2,3,4,1]:[10,9,7,11,8,5,6,2,3,4,1])[jersey%11]);
  kitNumber(n,hy-2,id,isGK||act?.goalie)
 }
 const neck=sy-4+crouch*5+Math.round(act?.nod||0);
 if(act?.cabeca){p.save();p.translate(Math.round(act.cabeca),0)}
 head(frente,neck,skin,hair,styleID,rig?.gesture??act?.look);
 if(act?.cabeca)p.restore();
 if(act)detailsPlayer(act,skin,neck,sy);
 if(isGK){
  if(rig.reacao)detalhesGoleiro(rig,a);
  else keeperDetails(rig,a)
 }
 destino.save();destino.translate(x,y);destino.rotate(angle);destino.scale((act?.largura??1)*size/67,size/67);destino.imageSmoothingEnabled=false;destino.drawImage(sprite,-56,-56);destino.restore()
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
function keeperPose(flight,ms){
 const size=GH*.75,unit=size/67;
 if(stayCenter&&(mode==='run'||mode==='fly'||mode==='result')){
  const rig=keeperRig(0,0,0,0,0,0);
  rig.stationary=true;
  return {x:C,y:B-rig.support*unit,size,rig,stretch:0,clearance:0,recuperadoEm:0}
 }
 const idle=C+Math.sin(clock*.0033)*G*.022;
 if(!flight){
  const q=gesturePose();
  const bend=(mode==='run'?Math.sin(Math.PI*clamp(elapsed/410))*.42:0)+(q?.bend||0);
  const rig=keeperRig(0,0,0,bend,0,0);
  if(q)animateGesture(rig,q);
  const clearance=q?.lift||0;
  const x=mix(idle,C,q?.fade||0)+(q?.shift||0)*unit;
  return {x,y:B-(rig.support+clearance)*unit,size,rig,stretch:0,clearance}
 }
 const tx=result==='save'?mix(gloveX,shotX,.92):gloveX;
 const ty=result==='save'?mix(gloveY,shotY,.92):gloveY;
 return mergulho(flight,ms,tx,ty,C,B,G,GH,idle,mode==='result'&&career.decisao?.tipo==='sofrido')
}
function mergulho(flight,ms,tx,ty,C,B,G,GH,idle,ficaCaido=false){
 const size=GH*.75,unit=size/67;
 const dx=tx-.5,dir=Math.sign(dx),side=easeKeeper((Math.abs(dx)-.025)/.15);
 const low=(1-side)*easeKeeper((ty-.49)/.35);
 const reach=mix(easeKeeper((.66-ty)/.30),1,side);
 const rotation=dir*side*(1.08+ty*.49);
 const hit=keeperRig(rotation,reach,side*.78,low,low,0);
 const hands=(hit.parts[0].wy+hit.parts[1].wy)/2;
 const contact=Math.max(hit.support,(1-ty)*GH/unit+hands*Math.cos(rotation));
 const extend=Math.min(Math.abs(dx)*G*.83,Math.abs(hands*Math.sin(rotation))*unit);
 const targetX=C+dx*G-dir*extend;
 const lateral=flight*(1.38-.38*flight);
 let x=mix(idle,targetX,lateral);
 const apex=side*7+reach*4;
 // Uma bola alta pede mais tempo de queda. A bola rasteira termina com um mergulho curto.
 const drop=contact-mix(33,12,side);
 const duration=clamp(140+4.9*drop,120,435);
 const fall=clamp(ms/duration),landed=Math.max(0,ms-duration);
 const slide=clamp(ms/(duration+185));
 const noChao=160,levantar=515;
 // Se sofreu o gol do título, o goleiro completa a queda e permanece no chão.
 const recover=ficaCaido?0:easeKeeper((landed-noChao)/levantar);
 const impact=Math.sin(Math.PI*clamp(landed/180));
 const bend=clamp(low*flight*(1-fall)+impact*.54+Math.sin(Math.PI*recover)*.83);
 const turn=mix(rotation*easeKeeper(flight),dir*side*Math.PI/2,fall);
 const fold=side*mix(.78*flight,1,fall)*(1-recover);
 const stretch=reach*easeKeeper(flight)*(1-easeKeeper((ms-duration*.55)/310));
 const brace=side*easeKeeper((ms-duration*.58)/215)*(1-recover);
 const rig=keeperRig(turn*(1-recover),stretch,fold,bend,low*flight*(1-fall),brace);
 x+=dir*side*unit*(9*slide*(2-slide)-7*recover);
 let elevation=mix(33,contact,flight)+apex*4*flight*(1-flight);
 if(ms>0){
  const end=mix(33,12,side);
  elevation=contact-(contact-end)*fall*fall;
 }
 const clearance=fall===1?0:Math.max(0,elevation-rig.support);
 return {x,y:B-(rig.support+clearance)*unit,size,rig,stretch,clearance,recuperadoEm:duration+noChao+levantar}
}
function goalie(flight){
 const pose=keeperPose(flight,mode==='result'?elapsed:0);
 if(mode==='result'){
  keeperReaction(pose,elapsed);
  if(career.decisao?.tipo==='sofrido')cederOsJoelhos(pose,elapsed)
 }
 const {x,y,size,rig,stretch,clearance}=pose;
 const spread=Math.abs(Math.sin(rig.angle)),lift=clamp(clearance/45);
 oval(x,B+2,size*(.34+.19*spread-.075*lift),size*.043,'rgba(3,18,34,'+(.49-.29*lift)+')');
 athlete(true,x,y,size,rig.angle,stretch,0,rig,null,rig.reacao)
}
function football(x,y,r,spin,g=ctx){
 g.save();g.translate(x,y);g.rotate(spin);g.scale(r,r);
 oval(0,0,1,1,'#fff',g);g.clip();g.strokeStyle=ink;g.lineWidth=.09;g.stroke();
 for(let i=0;i<5;i++){
  g.rotate(2*Math.PI/5);line(0,-.35,0,-.78,ink,.045,g);
  g.beginPath();g.moveTo(-.32,-1);g.lineTo(-.24,-.81);g.lineTo(0,-.71);g.lineTo(.24,-.81);g.lineTo(.32,-1);g.fillStyle=ink;g.fill()
 }
 g.beginPath();for(let i=0;i<5;i++)g.lineTo(Math.sin(i*1.257)*.394,-Math.cos(i*1.257)*.394);g.fill();
 let shade=g.createRadialGradient(-.33,-.45,.16,-.18,-.35,1.3);shade.addColorStop(0,'#ffffff33');shade.addColorStop(.55,'#a6d0ff00');shade.addColorStop(1,'#1021539c');oval(0,0,1,1,shade,g);g.restore()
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
 // O relógio do lance pausa junto com o jogo. A faixa sai do centro antes do contato aos 410 ms.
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
// Cronômetro na faixa de grama entre a linha do gol e a pequena área.
function drawDefenseTimer(){
 const remaining=defenseLeft/1000;
 const color=remaining<=2?'#ff6863':remaining<=3?'#ffcf32':'#59ffd6';
 const scale=Math.min(1.65,W/320,H/510);
 ctx.save();ctx.translate(C,B+.052*H);ctx.scale(scale,scale);
 const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)};
 // Moldura de cantos escalonados, no mesmo estilo do placar.
 rect(-76,-13,152,29,'#041026');rect(-79,-10,158,23,'#041026');
 rect(-75,-11,150,23,'#3776c1');rect(-77,-9,154,19,'#3776c1');
 rect(-74,-9,148,19,'#091f48');rect(-75,-8,150,17,'#091f48');
 rect(-68,-4,13,10,color);rect(-66,-6,9,14,color);
 rect(-66,-4,9,10,'#091f48');rect(-64,-9,5,2,color);
 rect(-62,-3,2,5,color);rect(-60,0,3,2,color);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 19px Arquibancada,Barlow,sans-serif';
 ctx.fillStyle='#fff';ctx.fillText(String(Math.ceil(remaining)),-43,1);
 ctx.font='700 12px Arquibancada,Barlow,sans-serif';ctx.fillText('s',-31,3);
 for(let i=0;i<6;i++){
  const x=-20+i*15,fill=clamp(remaining-i);
  rect(x,-5,12,11,'#030e29');
  if(fill>0){
   rect(x,-5,12*fill,11,color);
   rect(x,-5,12*fill,2,'#ffffff8c');rect(x,4,12*fill,2,'#061d4566')
  }
 }
 ctx.restore()
}
function aimGuide(){
 const x=L+G*aimX,y=T+GH*aimY;
 let good=aimX>.026&&aimX<.974&&aimY>.069;
 let color=good?(mode==='locked'?'#40ff98':'#ffe228'):'#ff5b47';
 desenharSeta(ctx,C,spot,R,x,y,clamp(G*.018,9,17),color,clock)
}
function desenharSeta(ctx,C,spot,R,x,y,r,color,clock){
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(x-C,spot-y));
 let dist=Math.hypot(x-C,spot-y)-R*1.22;
 for(let i=r*4.5+(clock*.04)%(r*1.4);i<dist;i+=r*1.4){
 oval(0,i,r*.24,r*.24,'#041632c0',ctx);oval(0,i,r*.155,r*.155,'#fffce9',ctx)
 }
 ctx.beginPath();ctx.moveTo(0,.55*r);ctx.lineTo(1.24*r,2.5*r);ctx.lineTo(.54*r,2.26*r);ctx.lineTo(.54*r,3.98*r);ctx.lineTo(-.54*r,3.98*r);ctx.lineTo(-.54*r,2.26*r);ctx.lineTo(-1.24*r,2.5*r);ctx.closePath();
 ctx.lineJoin='round';ctx.strokeStyle='#07132a';ctx.lineWidth=7;ctx.stroke();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fff8ad';ctx.lineWidth=1.7;ctx.stroke();ctx.restore();
 target(x,y,color,r*.72,ctx)
}
function placeBall(){
 const t=elapsed/placeTime;
 const approach=easeKeeper(t/.25),back=easeKeeper((t-.59)/.41);
 const crouch=easeKeeper((t-.19)/.27)*(1-easeKeeper((t-.56)/.24));
 const size=Math.min(H*.272,G*.408)*.95,unit=size/67;
 const ground=spot+R;
 const reach=16,walk=Math.sin(Math.PI*2*approach)+Math.sin(Math.PI*2*back);
 const x=C-reach*unit-(1-approach)*unit*14-back*(G*.235-reach*unit);
 const y=ground-32*unit+R*.75*back-Math.abs(walk)*unit;
 const by=t>=.46?spot:mix(y+unit*4,spot,crouch);
 const bx=t>=.46?C:x+reach*unit;
 const release=easeKeeper((t-.54)/.24);
 const hand={crouch,x:mix(reach,12,release),y:mix((by-y-R*.63)/unit,7,release)};
 oval(x,ground+R*.75*back,size*.285,size*.042,'#06222b6b');
 oval(bx,ground,R*.93,R*.21,'#031e3659');
 athlete(false,x,y,size,-.075*back,walk*.16,0,null,hand);
 football(bx,by,R,.23);
 if(!release)oval(bx,by-R*.85,unit*2.6,unit*1.8,'#ffbd8f')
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
 stadium();net();
 let moving=mode==='run'||mode==='fly'||mode==='result',flight=mode==='result'?1:mode==='fly'?clamp(elapsed/435):0;
 let approach=mode==='run'?clamp(elapsed/410):moving?1:0;
 let after=mode==='result'?clamp(elapsed/650):0;
 goalie(flight);
 if(mode==='place'){placeBall();weatherOverlay();return}
 if(mode==='defend'){
  ctx.save();ctx.strokeStyle='#42f6ed';ctx.lineWidth=3;ctx.setLineDash([11,9]);ctx.lineDashOffset=-clock*.022;ctx.strokeRect(L+8,T+8,G-16,GH-14);ctx.restore();
  if(hover&&hover[0]>L&&hover[0]<L+G&&hover[1]>T&&hover[1]<B)target(...hover,'#44ffcf',16);
 }
 let h=Math.min(H*.272,G*.408),sX=C-mix(G*.235,h*.214,approach),sY=spot+R*1.75-approach*R*.7;
 let swing=clamp(flight*5)*(1-clamp((flight-.3)*1.7));
 const reacting=mode==='result'&&reacao&&elapsed>=inicioDoGesto;
 if(!reacting){
  oval(sX,sY,h*.285,h*.042,'#06222b6b');
  const breath=!moving?deepBreath():mode==='run'&&approach<.4?{chest:2*Math.sin(approach*Math.PI/.4),nod:-1}:null;
  athlete(false,sX,sY-h*.47-h*.035*Math.abs(Math.sin(approach*Math.PI*2)),h*.95,-.075+Math.sin(approach*6)*.04-swing*.17,approach,swing,null,null,breath)
 }
 let x=C,y=spot,r=R,ground=spot+R;
 if(moving){
  x=mix(C,L+shotX*G,flight);ground=mix(ground,B,flight);
  y=mix(spot,T+shotY*GH,flight)-Math.sin(Math.PI*flight)*GH*.17;
  r=mix(R,G*.016,flight);
  if(mode==='result'){
   if(result==='goal'){
    if(woodwork){
     const inward=shotX<.026?1:shotX>.974?-1:0;
     x+=G*(inward||(.5-shotX)*.62)*.164*(1-(1-after)**2);
     y=mix(y,B-r,shotY<.069?after:after**1.7)-Math.sin(after*Math.PI)*Math.min(y-T,.1*GH)*.6;
     r*=1-.12*after
    }else{
     y=mix(y,B-r,after**1.65)-Math.abs(Math.sin(after*7))*GH*.075;
     x=mix(x,C,.055*after)
    }
   }else if(result==='save'||result==='post'){
    x+=after*G*(shotX>.5?-.22:.22);ground+=after*H*.14;
    y=mix(y,ground-r,after)-Math.sin(after*Math.PI)*GH*.27;r*=1+after*.52
   }else{y-=after*GH*.43;x+=after*G*(shotX-.5)*.55;r*=1-.48*after}
  }
 }
 oval(x,ground,r*.93,r*.21,'#031e3659');
 if(mode==='fly')line(x+(C-x)*.14,y+(spot-y)*.14,x,y,'#ffffff77',r*.93);
 football(x,y,r,flight*8+after*4+.23);
 // O rebote fica atrás do cobrador, inclusive em celulares deitados.
 if(reacting)shotReaction(sX,sY,h*.95);
 weatherOverlay();
 if(mode==='defend')drawDefenseTimer();
 if(['aim','rise','locked'].includes(mode))aimGuide();
 if(replaying)replayOverlay();
 if(!localGame()&&!attacking&&!stayCenter&&mode==='run'&&!replaying)target(L+gloveX*G,T+gloveY*GH,'#26ffdf',14);
}
