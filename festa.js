// Cerimônia de entrega da taça. Replays não alteram o histórico de títulos.
function specialCup(){
 selected=SPECIAL;put('clube',selected);newCup()
}
function party(team,other=null,score=null,first=false){
 const replay=other===null;
 const strip=replay?'★  '+titles[team]+' '+(titles[team]===1?'TÍTULO':'TÍTULOS')+'  ★':teams[team][1]+'  '+score.join(' × ')+'  '+teams[other][1];
 let reward=first?'<div class="unlock">'+lionBadge()+'<div><small>TIME ESPECIAL LIBERADO</small>Fragmentado FC</div></div>':'';
 const next=replay?'':first?action('JOGAR COM O FRAGMENTADO','specialCup()'):action('JOGAR DE NOVO','newCup()');
 show('party','<canvas id="fires" aria-hidden="true"></canvas><div class="podiumTitle"><h2>É CAMPEÃO!</h2><div class="winner">'+crest(team)+'<span>'+teams[team][0]+'</span><b>'+strip+'</b></div>'+(!replay?lastXP:'')+'</div><canvas id="celebration" width="306" height="132" role="img" aria-label="Jogadores do '+teams[team][0]+' sorrindo e pulando enquanto o capitão ergue a taça"></canvas><section class="partyFooter">'+reward+(!replay?earnedSpin():'')+'<div class="partyButtons">'+next+alt(replay?'VOLTAR AO MENU':'ESCOLHER TIME',replay?'menu()':"selectMode('copa')")+'</div></section>');
 const canvas=$('celebration'),g=canvas.getContext('2d'),start=performance.now();
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const colors=['#fff4a0','#ffcc19','#fff','#'+teams[team][2],'#'+teams[team][3]];
 // Continua o mesmo levantamento quando aparecem o placar e os prêmios.
 const continuacao=replay?0:tempoNaTaca;
 let shout=continuacao>.75;
 function tick(now){
  if(screen!=='party'||canvas!==$('celebration'))return;
  const time=reduce?1.6:continuacao+(now-start)/1000;
  victoryFrame(g,team,time,colors,false,other);
  fireworks($('fires'),time,colors);
  if(time>.75&&!shout){shout=true;crowdReaction('goal',true)}
  if(!reduce)requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick);
}
function victoryFrame(g,team,t,colors,rivalGK=false,oponente){
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,306,132);g.imageSmoothingEnabled=false;
 let cycle=t%5.8;
 const prog=clamp((cycle-.18)/.68);
 let lift=prog*prog*(3-2*prog);
 if(cycle>5.15)lift=easeKeeper((5.8-cycle)/.65);
 const light=g.createRadialGradient(153,48,6,153,48,120);
 light.addColorStop(0,'#fff5a378');light.addColorStop(.5,'#ffad3540');light.addColorStop(1,'#ffc00000');
 g.fillStyle=light;g.fillRect(0,0,306,132);
 for(let s of [-1,1]){
  let u=(t+(s+1)*.35)%1.9;
  let cx=s<0?43:263,cy=30;
  if(!menosFlashes&&u<1.25)for(let i=0;i<23;i++){
   let a=i*2*Math.PI/23,r=(1-Math.exp(-u*3.4))*(i%2?24:37);
   g.fillStyle=colors[i%5];g.globalAlpha=1-u/1.25;
   g.fillRect(Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r*.68+u*u*13),2,2)
  }
  g.globalAlpha=1
 }
 for(let i=0;i<quantidade(125);i++){
  const x=(i*57.9+8*Math.sin(i+t*3))%306,y=(i*15.13+t*(23+(i%7)*4))%132;
  g.fillStyle=colors[i%5];g.fillRect(Math.floor(x),Math.floor(y),i%2?1:3,i%2?3:1)
 }
 for(let i of [-3,3,-2,2,-1,1,0]){
  const cap=i===0,side=Math.abs(i),scale=cap?1:.97-.065*side;
  const phase=t*6.6+i*2.79;
  const jump=Math.pow(Math.max(0,Math.sin(phase+1.5)),.83)*(cap?5*lift:6+side);
  const x=Math.round(153+i*40+(cap?0:2*Math.sin(phase*.5))),floor=125-side*4;
  const y=Math.round(floor-jump-33*scale);
  g.fillStyle='#062a33a8';g.beginPath();g.ellipse(x,floor,17*scale-jump*.22,3,0,0,2*Math.PI);g.fill();
  partyPlayer(g,x,y,scale,team,i,phase,lift,jump,rivalGK,oponente);
 }
}
// No pódio, o mesmo esqueleto da partida é desenhado no canvas da taça.
// O capitão mantém os pulsos na base. Os demais olham para ele antes de pular.
const filaDaTaca=[4,10,5,0,1,2,3];
function partyPlayer(g,x,y,z,id,index,phase,lift,jump,rivalGK,oponente){
 const slot=filaDaTaca[index+3],cap=index===0,keeper=index===-2;
 const lado=Math.sign(index),dist=Math.abs(index);
 const ritmo=Math.sin(phase),voo=clamp(jump/(cap?5:6+dist));
 const agacha=Math.max(0,-Math.cos(phase))**3*(cap?lift:1);
 const alonga=Math.sin(Math.PI*lift);
 const base=Math.round(16-54*lift);
 const ator={team:id,slot,oponente,front:true,captain:cap,goalie:keeper,kitGloves:keeper,
  face:cap?(lift<.34?'determinado':'euforia'):voo>.28||keeper?'euforia':'alegria',
  faseGesto:.5+.32*ritmo,hip:2.2*agacha+(cap?1.6*alonga:0),
  chest:cap?4.2*lift:voo*1.6+.51*ritmo,
  giroRosto:cap?.22*ritmo*lift:-lado*(.54-.23*lift+.14*ritmo),
  look:{tilt:cap?.032*ritmo:-lado*.074+.055*ritmo},
  nod:cap?1-3*lift:.81*ritmo-1.1*voo,
  ombroX:cap?0:.76*ritmo};
 ator.legs=bothSides(s=>{
  const livre=(cap?s>0:s===lado)?voo:0;
  return {kx:s*(6+agacha*2+livre),ky:16+agacha-2*livre,
   fx:s*(8+2*livre),fy:29-livre*(cap?2:5)}
 });
 ator.arms=bothSides(s=>{
  if(cap){
   const m=armPose(s,14+4*alonga,2-27*lift,11,base-1,true);
   m.mao='concha';m.direcao=-Math.PI/2-s*.4;
   return m
  }
  const balanco=Math.sin(phase+s*.44);
  const bracoAlto=s===lado||dist===1;
  const forca=clamp(.43+.27*balanco+.29*voo+.12*lift);
  const abre=bracoAlto?forca:.41+.3*balanco;
  const m=armPose(s,14+2*balanco,-11-8*abre,16+2*balanco,-13-16*abre,true);
  m.mao=dist===1?'aberta':dist===3&&bracoAlto?'apontar':'punho';
  m.direcao=-Math.PI/2+s*(.26+.18*balanco);
  return m
 });
 athlete(false,x,y,z*67,cap?0:.038*ritmo,0,0,null,null,ator,g);
 if(cap)goldCup(g,x,y+base,perfilAtleta(id,slot,null).skin,phase)
}
function goldCup(g,x,y,skin,phase){
 g.save();g.translate(x,y);g.lineJoin='round';
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 const edges=ink,amber='#e78808',gold='#ffcd13',lemon='#fff386';
 for(let s of [-1,1]){
  g.save();g.scale(s,1);
  for(let [col,l] of [[edges,7],[amber,4],[lemon,2]]){
   g.beginPath();g.moveTo(10,-29);g.lineTo(19,-29);g.lineTo(19,-24);g.lineTo(15,-19);g.lineTo(8,-16);
   g.strokeStyle=col;g.lineWidth=l;g.stroke()
  }
  g.restore()
 }
 rect(-4,-17,8,14,edges);rect(-3,-14,6,8,amber);rect(-2,-15,3,9,lemon);
 rect(-8,-9,16,7,edges);rect(-6,-8,12,4,gold);rect(-10,-6,20,7,edges);rect(-7,-4,14,3,'#59321f');rect(-4,-4,8,3,gold);
 const grad=g.createLinearGradient(-13,0,13,0);
 ['#e68d0b','#ffdd20','#ffffbf','#ffc60b','#ea9203','#ffe85f'].forEach((s,i)=>grad.addColorStop(i/5,s));
 g.beginPath();g.moveTo(-13,-32);g.lineTo(-11,-21);g.quadraticCurveTo(-8,-13,0,-13);g.quadraticCurveTo(8,-13,11,-21);g.lineTo(13,-32);g.closePath();g.strokeStyle=edges;g.lineWidth=3;g.stroke();g.fillStyle=grad;g.fill();
 rect(-15,-35,30,5,edges);rect(-14,-34,28,3,gold);rect(-13,-34,24,1,'#ffffc2');
 g.beginPath();for(let i=0;i<10;i++){let theta=i*Math.PI/5,r=i%2?2.4:5.5;g.lineTo(r*Math.sin(theta),-23-r*Math.cos(theta))}g.fillStyle='#b36b07';g.fill();
 if(skin)for(let s of [-1,1]){
  // Só a ponta dos dedos cobre a frente do pedestal.
  g.save();g.scale(s,1);
  rect(7,-6,4,5,skin);rect(6,-6,4,2,skin);rect(6,-3,4,2,skin);
  rect(6,-6,4,1,'#ffdda480');rect(6,-4,4,1,'#43082f85');rect(7,-1,3,1,'#43082f85');
  g.restore()
 }
 let k=Math.round(2+2*Math.sin(phase));rect(-10,-32-k,1,1+2*k,'white');rect(-10-k,-32,1+2*k,1,'white');g.restore()
}
// Foguetes, rastros e explosões atrás do título. A tela reduzida recebe um quadro fixo.
function fireworks(canvas,t,colors){
 const g=canvas.getContext('2d');
 const scale=Math.min(1,1450/innerWidth);
 const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*.61*scale);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 g.clearRect(0,0,w,h);
 g.globalCompositeOperation='source-over';
 const dusk=g.createLinearGradient(0,0,0,h);
 dusk.addColorStop(0,'#03052eba');dusk.addColorStop(.46,'#0c0d4f95');dusk.addColorStop(1,'#040d2200');
 g.fillStyle=dusk;g.fillRect(0,0,w,h);
 g.globalCompositeOperation='lighter';
 const spread=Math.min(w*.24,h*.33);
 const palette=['#ffc32c','#83f6ff',colors[3],'#fc72bc','#fff1bb'];
 for(let j=0;j<quantidade(6);j++){
  const u=(t+j*.49)%2.94,round=Math.floor((t+j*.49)/2.94);
  const x=w*([.18,.81,.27,.74,.12,.9][j]+.039*Math.sin(round*29+j));
  const y=h*(.21+.29*(.5+.5*Math.cos(j*8+round*3)));
  const color=palette[(j+round)%5];
  if(u<.64){
   const py=y+(h-y)*(1-u/.64)**1.55;
   const grad=g.createLinearGradient(x,py,x,py+h*.31);
   grad.addColorStop(0,'#fff7bd');grad.addColorStop(1,'#ff933300');
   g.fillStyle=grad;g.fillRect(x,py,2,h*.31);g.fillStyle='white';g.fillRect(x-1,py,4,5);continue
  }
  const v=u-.64;
  if(v>1.85)continue;
  const glow=g.createRadialGradient(x,y,0,x,y,spread);
  glow.addColorStop(0,'#fff9ba');glow.addColorStop(.29,color);glow.addColorStop(1,color+'00');
  g.globalAlpha=(menosFlashes?0:.36)*Math.exp(-v*4);g.fillStyle=glow;
  g.fillRect(x-spread,y-spread,spread*2,spread*2);
  for(let k=0;k<quantidade(54);k++){
   const angle=k*2.39996+j,speed=spread*(.53+.47*Math.sin(k*6.92)**2);
   const fade=clamp(1-v/(1.3+(k%8)*.08));
   const head=speed*(1-Math.exp(-v*3)),tailV=Math.max(0,v-.28);
   const tail=speed*(1-Math.exp(-tailV*3));
   const dx=Math.cos(angle),dy=Math.sin(angle);
   g.globalAlpha=fade*(menosFlashes?.26:.88);
   g.lineWidth=Math.min(2.6,Math.max(1.5,w/480));
   g.strokeStyle=k%4?color:'#fff';
   g.beginPath();g.moveTo(x+tail*dx,y+tail*dy+spread*tailV*tailV*.28);
   g.lineTo(x+head*dx,y+head*dy+spread*v*v*.28);g.stroke();
   for(let n=0;n<4;n++){
    const a=Math.max(0,v-n*.044),r=speed*(1-Math.exp(-a*3));
    const px=x+Math.cos(angle)*r,py=y+Math.sin(angle)*r+spread*a*a*.28;
    g.globalAlpha=fade*(1-n*.21)*(menosFlashes?.26:1);
    g.fillStyle=n||k%3?color:'#fffadd';
    const dim=(n?1.9:3.2)*Math.min(1.5,Math.max(.92,w/750));
    g.fillRect(Math.floor(px),Math.floor(py),dim,dim)
   }
  }
  g.globalAlpha=1
 }
}
