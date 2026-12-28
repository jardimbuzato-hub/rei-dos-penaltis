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
function gesturePose(){
 if(!gesture||!['aim','defend','rise','locked','run'].includes(mode))return null;
 const {kind,dir,start}=gesture;
 const run=mode==='run';
 const t=(run?strikeClock:clock)-start;
 const duration={chamar:1570,apontar:1510,luvas:1270,pulinhos:1180,sorriso:1530,danca:1900,ouvido:1840}[kind];
 const fade=easeKeeper(t/185)*easeKeeper((duration-t)/260)*(run?1-easeKeeper(elapsed/240):1);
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
  const dt=Math.min(...clapTimes.map(ms=>Math.abs(t-ms)));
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
 rig.parts.forEach((a,i)=>{
  const s=i?1:-1,lead=s===dir;
  function arm(ex,ey,wx,wy){
   a.ex=mix(a.ex,s*ex,fade);a.ey=mix(a.ey,ey,fade);
   a.wx=mix(a.wx,s*wx,fade);a.wy=mix(a.wy,wy,fade)
  }
  // Os pés de apoio ficam sobre a linha mesmo quando o tronco balança.
  a.fx-=q.shift;a.kx-=q.shift*.45;
  if(kind==='ouvido'){
   if(lead){arm(22,-11,14,-20);a.front=true}
   else arm(19,-8,24,-15-6*q.beat)
  }else if(kind==='chamar'){
   if(lead){
    arm(18,-7,22-6*q.curl,-17-5*q.curl);
    if(fade>.56)a.curl=q.curl
   }else arm(16,-2,10,3)
  }else if(kind==='apontar'){
   if(lead){
    arm(15+4*q.reach,-8,14+15*q.reach,-9+Math.sin(t*.012));
    if(fade>.55&&q.reach>.72)a.point=dir
   }else arm(16,-3,10,1)
  }else if(kind==='luvas'){
   arm(17-4*q.close,-3,20-16*q.close,-8);
   a.front=fade>.1
  }else if(kind==='pulinhos'){
   arm(14+q.lift*.35,-2-q.lift*.55,18+q.lift*.71,3-1.02*q.lift);
   a.fx-=s*q.lift*.32;a.kx+=s*q.lift*.14
  }else if(kind==='sorriso'){
   arm(17,-5,10,1);a.front=true
  }else if(kind==='danca'){
   const step=Math.max(0,-s*q.beat)*fade;
   a.ky-=step*10;a.kx+=s*step*2;a.fy-=step*12;a.fx+=s*step*2.6;
   arm(16,-8-s*q.beat*6,20-5*s*q.beat,-11-14*s*q.beat)
  }
 })
}
function paintGlove(a){
 const x=a.wx,y=a.wy,bordaLuva=genteNova?bordaAtleta:ink;
 if(a.point){
  const s=a.point;
  px(s>0?x:x-11,y-4,12,5,bordaLuva);px(s>0?x:x-10,y-3,11,3,'#fff');
  px(x-3,y-6,5,4,bordaLuva);px(x-2,y-5,3,3,'#fff')
 }
 // Dedos acolchoados, polegar, palma e cinta. As luvas acompanham o antebraço.
 const lado=Math.sign(x)||1;
 p.save();p.translate(Math.round(x),Math.round(y));
 if(a.baixa)p.rotate(Math.PI);
 p.scale(lado,1);
 px(-5,-5,10,10,bordaLuva);px(-4,-6,8,3,bordaLuva);px(-3,-7,5,2,bordaLuva);
 px(-7,-1,4,5,bordaLuva);px(-6,0,3,3,'#a7d5ff');
 px(-4,-4,8,7,'#d6eeff');px(-3,-5,6,7,'#fff');px(-2,-6,4,2,'#fff');
 for(let j=-2;j<=2;j+=2)px(j,-4,1,3,'#92c1ed');
 px(-3,1,6,2,'#5493d2');px(-4,3,8,3,bordaLuva);px(-3,3,6,2,'#ffcb24');px(-3,3,3,1,'#fff');
 p.restore();
 if(a.curl!=null){
  const d=Math.round(5*(1-a.curl));
  px(x-4,y-4-d,8,5+d,bordaLuva);px(x-3,y-3-d,6,4+d,'#fff');
  px(x-2,y-2-d,1,2+d,'#86b8ed');px(x,y-2-d,1,2+d,'#86b8ed');
  if(a.curl>.6)px(x-3,y-1,6,2,'#6396cc')
 }
}
function keeperDetails(rig,gloveColor){
 const q=rig.gesture;
 for(const arm of rig.parts){
  if(!arm.front)continue;
  limb(arm.ex,arm.ey,arm.wx,arm.wy,4.5,gloveColor);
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
