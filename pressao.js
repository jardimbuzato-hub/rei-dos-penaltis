// Sob pressão • Rivalidades, leitura dos lances anteriores e ambiente da partida.
const rivalidades=[
 ['PAL','COR','Derby Paulista','VERDÃO','TIMÃO'],
 ['FLA','FLU','Fla-Flu','MENGÃO','FLU'],
 ['GRE','INT','Gre-Nal','IMORTAL','COLORADO'],
 ['CAM','CRU','Clássico Mineiro','GALO','RAPOSA'],
 ['SAO','COR','Majestoso','TRICOLOR','TIMÃO'],
 ['FLA','VAS','Clássico dos Milhões','MENGÃO','GIGANTE'],
 ['SAN','PAL','Clássico da Saudade','PEIXE','VERDÃO'],
 ['PAL','SAO','Choque-Rei','VERDÃO','TRICOLOR'],
 ['COR','SAN','Clássico Alvinegro','TIMÃO','PEIXE'],
 ['SAN','SAO','San-São','PEIXE','TRICOLOR'],
 ['FLA','BOT','Clássico da Rivalidade','MENGÃO','FOGÃO'],
 ['FLU','BOT','Clássico Vovô','FLU','FOGÃO'],
 ['VAS','BOT','Clássico da Amizade','GIGANTE','FOGÃO'],
 ['VAS','FLU','Clássico dos Gigantes','GIGANTE','FLU'],
 ['BAH','VIT','Ba-Vi','ESQUADRÃO','LEÃO'],
 ['CAP','CFC','Atletiba','FURACÃO','COXA'],
 ['FOR','CEA','Clássico-Rei','LEÃO','VOZÃO'],
 ['MIR','NOV','Dérbi da Selva','LEÃO','TIGRE'],
 // Só se torna elegível quando houver um Náutico no elenco.
 ['SPT','NAU','Clássico dos Clássicos','LEÃO','TIMBU']
];
function rivalry(a,b){
 const left=tagOf(a),right=tagOf(b);
 for(const [u,v,name,s,t] of rivalidades){
  if(left===u&&right===v)return {name,chants:[s,t]};
  if(left===v&&right===u)return {name,chants:[t,s]}
 }
 return null
}
function gameLabel(a,b){
 const derby=rivalry(a,b);
 return derby?`<div class="rivalName">${derby.name}</div>`:''
}
let derby=null;
const titleGame=()=>gameType==='copa'&&career?.stage===4;

// Cada lista usa no máximo 10 lances da campanha. As partidas em dupla não entram aqui.
function rememberChoice(){
 if(localGame())return;
 const book=career.reads??={shots:[],dives:[]};
 if(attacking){
  book.descanso=plano.tipo!=='normal';
  book.abalado=!!plano.pressao
 }
 const series=attacking?book.shots:book.dives;
 series.push(attacking?[clamp(shotX),clamp(shotY)]:[gloveX,gloveY]);
 if(series.length>10)series.shift();
 delete career.plan
}
function habit(list){
 if(!list||list.length<2)return null;
 const lanes=[[0,0,0],[0,0,0],[0,0,0]];
 let total=0;
 list.forEach(([x,y],i)=>{
  const lane=lanes[x<.36?0:x>.64?2:1],w=.78**(list.length-i-1);
  lane[0]+=w;lane[1]+=x*w;lane[2]+=y*w;total+=w
 });
 const [w,sumX,sumY]=lanes.sort((a,b)=>b[0]-a[0])[0];
 // O limite de confiança mantém o blefe possível mesmo após dez cobranças idênticas.
 const confidence=clamp((w/total-.42)/.58)*clamp((list.length-1)/3);
 return {x:sumX/w,y:sumY/w,confidence}
}
// Somente o cobrador da CPU utiliza os saltos anteriores do jogador.
function chuteRival(book,stage,power,rnd=Math.random){
 const pattern=habit(book?.dives);
 const adapt=pattern&&rnd()<pattern.confidence*(.47+.016*stage+.028*power);
 let x=.07+.86*rnd(),y=.11+.79*rnd();
 if(adapt){
  const aimRight=pattern.x<.36||pattern.x<=.64&&rnd()<.5;
  x=.07+.25*rnd();if(aimRight)x=1-x;
  y=clamp(.68*y+.32*(1-pattern.y),.1,.9)
 }
 if(rnd()<.13-.016*stage-.022*power)x=x<.5?-.04:1.04;
 else if(rnd()<.04)x=x<.5?.016:.984;
 return [x,y]
}
let plano={},lance=null;
function perfilNaMeta(){
 return titulares[attacking?foe:career.player][2]
}
// Escolha única antes do primeiro toque. Cada surpresa dá uma cobrança de descanso.
// O único dado do jogador acessível aqui é o histórico de cobranças encerradas.
function prepararGoleiro(book,perfil,rnd=Math.random){
 const padrao=habit(book?.shots);
 const sorte=book?.descanso?1:rnd();
 let tipo='normal',x=.13+rnd()*.74,y=.25+rnd()*.52,deslocamento=0,tempo=0;
 if(sorte<.04){
  tipo='erro';deslocamento=(x<.5?-1:1)*.055;
  x=clamp(x+deslocamento,.07,.93);y=clamp(y+.095,.18,.9)
 }else if(sorte<.105){
  tipo='finta';deslocamento=(x<.5?1:-1)*.061
 }else if(sorte<.165){
  tipo='reacao';tempo=rnd()<.5?-.072:.086
 }else if(padrao&&sorte<.165+.11*padrao.confidence){
  tipo='leitura';
  x=clamp(padrao.x+(rnd()-.5)*.26,.07,.93);y=clamp(padrao.y+(rnd()-.5)*.34,.12,.88)
 }
 const pressao=perfil==='Provocador'&&!book?.abalado&&rnd()<.30;
 return {xy:[x,y],keeper:{tipo,deslocamento,tempo,pressao}}
}
function planTurn(){
 // A decisão é gravada antes de habilitar a mira ou abrir a defesa.
 const step=career.kicks[0].length+career.kicks[1].length;
 if(!career.plan||career.plan.step!==step||career.plan.foe!==foe){
  const planoDaVez=attacking&&!aula?prepararGoleiro(career.reads,perfilNaMeta()):
   {xy:attacking?[.13+Math.random()*.74,.25+Math.random()*.52]:chuteRival(career.reads,career.stage,strength(foe))};
  career.plan={step,foe,...planoDaVez};
  saveGame()
 }
 if(attacking){
  [gloveX,gloveY]=career.plan.xy;
  if(!aula&&career.plan.keeper)plano=career.plan.keeper;
  if(plano.pressao){setTension(true);board()}
 }
 else aiTarget=career.plan.xy
}

let tension=false;
function setTension(enabled){
 tension=enabled;
 mixStadium()
}
function pulse(){
 if(reducedMotion||document.hidden||modal.open||!get('vibrar',true))return;
 try{navigator.vibrate?.([29,95,18])}catch{}
}
function hapticToggle(){
 if(!window.navigator?.vibrate||reducedMotion)return '';
 return `<button class="alt" id="haptics" onclick="toggleHaptics()">Vibração ${get('vibrar',true)?'ligada':'desligada'}</button>`
}
function toggleHaptics(){
 put('vibrar',!get('vibrar',true));$('haptics').outerHTML=hapticToggle()
}
function pressureBeat(){
 heartbeat();
 if(!reducedMotion){
  const t=clamp((clock-300)/3200);
  beatAt=clock+mix(775,515,t)-(plano.pressao?80:0)-(mode==='locked'?40:0)
 }else beatAt=clock+700
}
// Zoom na preparação. A câmera já voltou ao enquadramento normal quando a área de toque abre.
function cameraMove(){
 if(reducedMotion)return 0;
 if(mode==='defend'&&decisive&&!aula&&leitura){
  return .143*Math.sin(Math.PI*clamp(leitura.t/leitura.r.preparo))**2
 }
 if(mode!=='place')return 0;
 return .125*Math.sin(Math.PI*clamp(elapsed/placeTime))**2
}
function vignette(){
 if(!tension||replaying||reducedMotion)return;
 const g=ctx.createRadialGradient(C,H*.57,Math.min(W,H)*.22,C,H*.57,Math.max(W,H)*.65);
 g.addColorStop(0,'#04092800');g.addColorStop(1,'#13042ab5');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
}
