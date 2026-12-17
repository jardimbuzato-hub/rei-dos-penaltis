// Sob pressão • Rivalidades, leitura dos lances anteriores e ambiente da partida.
const rivalidades=[
 ['PAL','COR','Derby Paulista','VERDÃO','TIMÃO'],
 ['FLA','FLU','Fla-Flu','MENGÃO','FLU'],
 ['GRE','INT','Gre-Nal','IMORTAL','COLORADO'],
 ['CAM','CRU','Clássico Mineiro','GALO','RAPOSA'],
 ['SAO','COR','Majestoso','TRICOLOR','TIMÃO'],
 ['FLA','VAS','Clássico dos Milhões','MENGÃO','GIGANTE'],
 ['SAN','PAL','Clássico da Saudade','PEIXE','VERDÃO']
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
function anticipate(shooting,book,stage,power,rnd=Math.random){
 const pattern=habit(shooting?book?.dives:book?.shots);
 const adapt=pattern&&rnd()<pattern.confidence*(.47+.016*stage+.028*power);
 if(!shooting){
  if(adapt)return [clamp(pattern.x+(rnd()-.5)*.26,.07,.93),clamp(pattern.y+(rnd()-.5)*.34,.12,.88)];
  return [.13+rnd()*.74,.25+rnd()*.52]
 }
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
function planTurn(){
 // A decisão é gravada antes de habilitar a mira ou abrir a defesa.
 const step=career.kicks[0].length+career.kicks[1].length;
 if(!career.plan||career.plan.step!==step||career.plan.foe!==foe){
  career.plan={step,foe,xy:anticipate(!attacking,career.reads,career.stage,strength(foe))};
  saveGame()
 }
 if(attacking)[gloveX,gloveY]=career.plan.xy;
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
  beatAt=clock+mix(775,515,t)-(mode==='locked'?40:0)
 }else beatAt=clock+700
}
// Zoom na preparação. A câmera já voltou ao enquadramento normal quando a área de toque abre.
function cameraMove(){
 if(reducedMotion||mode!=='place')return 0;
 return .125*Math.sin(Math.PI*clamp(elapsed/placeTime))**2
}
function vignette(){
 if(!tension||replaying||reducedMotion)return;
 const g=ctx.createRadialGradient(C,H*.57,Math.min(W,H)*.22,C,H*.57,Math.max(W,H)*.65);
 g.addColorStop(0,'#04092800');g.addColorStop(1,'#13042ab5');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
}
