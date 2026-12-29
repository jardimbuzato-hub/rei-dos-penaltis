// Perfis com repertório próprio. A direção de cada gesto é independente da defesa.
const gestosPorPerfil={
 Provocador:['chamar','apontar','sorriso','ouvido','danca'],
 Agitado:['pulinhos','danca','luvas','chamar'],
 Muralha:['luvas','apontar','chamar'],
 Frio:['luvas','pulinhos']
};
const gestureBags={},lastGestures={};
let gesture=null;
function chooseGesture(){
 const perfil=perfilNaMeta(),key=(attacking?'rival':'meu')+perfil;
 const bag=gestureBags[key]??=[];
 if(derby&&!reducedMotion&&(jersey===0||decisive)){
  const kind=jersey===0?'ouvido':jersey%2?'chamar':'sorriso';
  gesture={kind,dir:(jersey+foe)%2?1:-1,start:clock};
  if(!decisive)vaias(.43);
  return
 }
 if(!plano.pressao&&Math.random()<{Frio:.76,Muralha:.33,Agitado:.08,Provocador:.10}[perfil]){
  gesture=null;return
 }
 if(!bag.length){
  bag.push(...shuffle(gestosPorPerfil[perfil].slice()));
  if(bag.at(-1)===lastGestures[key]){
   const last=bag.length-1;
   [bag[0],bag[last]]=[bag[last],bag[0]]
  }
 }
 // Nos clássicos, a provocação de pedir mais barulho abre a disputa.
 const kind=derby&&perfil!=='Frio'&&jersey===0?'ouvido':bag.pop();
 lastGestures[key]=kind;
 // Direção cênica independente da escolha da defesa, inclusive no jogo em dupla.
 gesture={kind,dir:Math.random()<.5?-1:1,start:clock}
}
const clapTimes=[370,815];
let gloveSample;
function gloveAudio(dt){
 if(gesture?.kind!=='luvas'||mode==='run'||replaying||!sound||!ac||
    ac.state!=='running'||document.hidden||modal.open)return;
 const t=clock-gesture.start;
 if(!clapTimes.some(ms=>t-dt<ms&&t>=ms))return;
 // Impacto seco com duas superfícies de látex. O mesmo som serve para as duas batidas.
 if(!gloveSample){
  gloveSample=ac.createBuffer(1,Math.round(ac.sampleRate*.115),ac.sampleRate);
  const data=gloveSample.getChannelData(0);
  let seed=301,prev=0;
  for(let i=0;i<data.length;i++){
   seed=seed*16807%2147483647;
   const sec=i/ac.sampleRate,n=seed/1073741824-1;
   const noise=(n+prev)*.5;prev=n;
   const envelope=Math.exp(-sec*52)+.53*Math.exp(-Math.abs(sec-.014)*340);
   data[i]=(.52*noise+.19*Math.sin(sec*1256))*envelope
  }
 }
 const src=ac.createBufferSource();src.buffer=gloveSample;src.connect(master);
 src.onended=()=>src.disconnect();src.start()
}
// t começa quando o cobrador recebe a mira. No arranque, o gesto dá lugar à defesa.
const tempoProvocacao={chamar:1570,apontar:1510,luvas:1270,pulinhos:1180,sorriso:1530,danca:1900,ouvido:1840};
function gesturePose(){
 if(!gesture||!['aim','defend','rise','locked','run'].includes(mode))return null;
 const {kind,dir,start}=gesture;
 const run=mode==='run';
 const t=(run?strikeClock:clock)-start;
 const duration=tempoProvocacao[kind];
 const fade=easeKeeper(t/(kind==='danca'?305:214))*easeKeeper((duration-t)/283)*(run?1-easeKeeper(elapsed/240):1);
 if(fade<=0)return null;
 const pose={kind,dir,t,fade,shift:0,lift:0,bend:0,tilt:0,grin:0,bob:0,flash:0};
 if(kind==='ouvido'){
  pose.beat=Math.sin(t*.012);
  pose.shift=dir*4;pose.tilt=dir*.24;pose.bend=.33;pose.grin=1;pose.bob=pose.beat*1.3
 }else if(kind==='chamar'){
  pose.curl=(1-Math.cos((t-170)*Math.PI*2/460))*.5;
  pose.bend=.15*pose.curl;pose.tilt=-dir*.085;pose.shift=dir*1.1
 }else if(kind==='apontar'){
  pose.reach=easeKeeper((t-105)/160);
  pose.shift=dir*3.4*pose.reach;pose.tilt=dir*.16
 }else if(kind==='luvas'){
  const dt=Math.min(Math.abs(t-clapTimes[0]),Math.abs(t-clapTimes[1]));
  pose.close=1-easeKeeper((dt-29)/157);
  pose.flash=1-easeKeeper(dt/112);
  pose.bend=.13*pose.close
 }else if(kind==='pulinhos'){
  // Dois arcos separados por uma aterrissagem, com flexão antes e depois.
  for(const [launch,length,height] of [[165,290,8],[574,324,10]]){
   const u=clamp((t-launch)/length);
   pose.lift+=4*height*u*(1-u)
  }
  pose.bend=.48*Math.max(...[112,515,957].map(t0=>1-easeKeeper(Math.abs(t-t0)/109)))
 }else if(kind==='sorriso'){
  pose.grin=easeKeeper((t-85)/170);pose.wink=t>=480&&t<=745;
  pose.shift=dir*2;pose.tilt=-dir*.18;pose.bob=-1.6*Math.abs(Math.sin(t*.012))
 }else{
  // Passos alternados com troca de apoio, quadril e ombros em contratempo.
  pose.beat=dir*Math.sin(t*Math.PI*2/770);
  pose.shift=5.4*pose.beat;pose.bend=.36*(1-Math.abs(pose.beat));
  pose.tilt=-.22*pose.beat;pose.bob=Math.cos(t*Math.PI*4/770)*1.55
 }
 for(const k of ['shift','lift','bend','tilt','grin','bob','flash'])pose[k]*=fade;
 return pose
}
function animateGesture(rig,q){
 rig.gesture=q;
 const {kind,dir,t,fade}=q;
 const ciclo=Math.sin(t*.009),batida=Math.sin((t-60)*Math.PI*2/770);
 q.faseGesto=clamp(t/tempoProvocacao[kind]);
 q.hip=q.bob;q.chest=.58*fade*ciclo;
 if(kind==='ouvido'){
  q.giroRosto=-dir*.35*fade;q.ombroX=1.2*dir*fade;
  q.nod=-1.21*fade;q.face=fade>.32?'deboche':null
 }else if(kind==='chamar'){
  q.chest+=.9*fade*q.curl;q.nod=1.35*fade*(1-2*q.curl);
  q.face=fade>.32?'confianca':null
 }else if(kind==='apontar'){
  q.giroRosto=dir*.52*fade*(1-easeKeeper((t-590)/295));
  q.ombroX=dir*fade*(1.12*q.reach-.74*(1-q.reach));
  q.face=fade>.38?'confianca':null
 }else if(kind==='luvas'){
  q.nod=fade*(1.9*q.close-.6);q.chest-=1.3*q.close*fade;
  q.face=fade>.32?'determinado':null
 }else if(kind==='pulinhos'){
  q.nod=2.3*q.bend-.14*q.lift;
  q.chest+=.14*q.lift-1.5*q.bend
 }else if(kind==='sorriso'){
  q.ombroX=dir*1.26*fade;q.nod=-1.55*fade;
  q.face=fade>.32?'deboche':null
 }else{
  q.face=fade>.35?'alegria':null;
  q.giroRosto=-.35*dir*batida*fade;q.ombroX=-1.6*q.beat*fade;
  q.nod=1.7*Math.sin(t*.016)*fade
 }
 for(let i=0;i<2;i++){
  const a=rig.parts[i],s=i?1:-1,lead=s===dir;
  const arm=(A,D,mao,pulso,frente=false,l1,l2)=>articulaLuva(a,s,q,fade,A,D,mao,pulso,frente,l1,l2);
  // Compensa o deslocamento do quadril na perna de apoio.
  a.fx-=q.shift;a.kx-=q.shift*.48;
  if(kind==='ouvido'){
   if(lead)arm(-2+4*q.beat,119,'concha',115,true,10.8,11.2);
   else arm(9+9*q.beat,26+22*q.beat,'aberta',53+24*q.beat)
  }else if(kind==='chamar'){
   if(lead){
    arm(-11+18*q.curl,47+53*q.curl,'chamar',63+62*q.curl,true);
    if(fade>.55)a.curl=q.curl
   }else arm(-47,-127,'punho',-100,true,10,7)
  }else if(kind==='apontar'){
   if(lead){
    arm(-32+35*q.reach,-75+78*q.reach+3*ciclo,'apontar',-43+43*q.reach);
    if(fade>.58&&q.reach>.72)a.point=dir;
    else a.mao='concha'
   }else arm(-42,-136,'punho',-120,true,10,7.1)
  }else if(kind==='luvas'){
   arm(-30-13*q.close,48+105*q.close,'palma',81+7*q.close,true,9.75,11.8);
  }else if(kind==='pulinhos'){
   const h=q.lift/10;
   arm(-58+49*h,-19+79*h,'punho',19+65*h);
   a.fx-=s*q.lift*.32;a.kx+=s*q.lift*.14;
   a.fy-=Math.max(0,s*dir)*q.lift*.24
  }else if(kind==='sorriso'){
   arm(-41+4*dir*s*ciclo,-138,'punho',-120,true,10,7.2)
  }else if(kind==='danca'){
   const step=Math.max(0,-s*q.beat)*fade;
   a.ky-=step*7.8;a.kx+=s*step*2;a.fy-=step*10;a.fx+=s*step*2.6;
   const balanco=s*dir*batida;
   arm(-9+41*s*q.beat,55+58*balanco,balanco>.31?'apontar':'punho',56+51*balanco)
  }
 }
}
function paintGlove(a){maoPixel(a,Math.sign(a.wx)||1,null,false,true)}
function keeperDetails(rig,gloveColor){
 const q=rig.gesture;
 for(const arm of rig.parts){
  if(!arm.front)continue;
  limb(arm.ex,arm.ey,arm.wx,arm.wy,4.8,gloveColor);
  paintGlove(arm)
 }
 if(!q)return;
 p.save();p.globalAlpha=q.fade;
 const yellow='#ffe945';
 if(q.flash>0&&!menosFlashes){
  p.globalAlpha=q.flash;
  for(const s of [-1,1]){
   px(s*8-1,-16,2,3,yellow);px(s*10-1,-18,2,2,'#fff');
   px(s*7-1,-2,2,3,yellow);px(s*9-1,1,2,2,'#fff')
  }
 }else if(q.kind==='ouvido'){
  for(let j=0;j<3;j++){
   const x=q.dir*(23+j*3),y=-23+j*6;
   px(x,y,4,2,yellow);px(x+q.dir*4,y-1,2,2,'#fff')
  }
 }else if(q.kind==='sorriso'&&q.t>=450&&q.t<1090){
  const x=q.dir*15,y=-24;
  px(x-3,y,7,1,yellow);px(x,y-3,1,7,yellow);px(x-1,y-1,3,3,'#fff')
 }else if(q.kind==='danca'){
  for(let s of [-1,1]){
   const u=(q.t/770+(s===1?.5:0))%1;
   p.globalAlpha=q.fade*Math.sin(Math.PI*u);
   const x=s*(26+u*6),y=-18-14*u;
   px(x-3,y,5,4,ink);px(x,y-7,2,9,ink);px(x+1,y-7,4,4,ink);
   px(x-2,y+1,4,2,yellow);px(x+1,y-6,1,8,yellow);px(x+2,y-6,2,2,yellow)
  }
 }
 p.restore()
}
