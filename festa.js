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
 if(cycle>5.15)lift=clamp((5.8-cycle)/.65);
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
function partyPlayer(g,x,y,z,id,index,phase,lift,jump,rivalGK,oponente){
 const cap=index===0,which=index+3;
 let skin=['#b76d43','#80452e','#f5ae74','#d88552','#965232','#ee9c5b','#713f2d'][which];
 let hair=['#312039','#15152b','#bb652e','#211526','#16122c','#ebac46','#1f172b'][which];
 let [,,a,b,c,style]=teams[id];a='#'+a;b='#'+b;c='#'+c;
 let special=id===SPECIAL,shorts=id===BRAZIL?c:special?'#091f51':id===15?'#fff':a==='#ffffff'||b==='#ffffff'?b:ink;
 const keeper=index===-2,kit=keeper?kitGoleiro(id,oponente):null;
 const pessoa=genteNova?perfilAtleta(id,[4,10,5,0,1,2,3][index+3],kit):null;
 if(keeper){
  special=false;({a,b,skin,hair}=kit);
  style='g';shorts=ink
 }
 if(pessoa)({skin,hair}=pessoa);
 p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,112,112);p.translate(56,56);
 for(let s of [-1,1]){
  let foot=s*(8+Math.round(jump*.6)),fy=29-Math.round((s===Math.sign(index)?jump*.7:0));
  limb(s*4,5,s*7,17,6,skin);limb(s*7,17,foot,fy,5,!keeper&&id===BRAZIL?'white':a);
  px(s*7-3,16,6,2,b);px(s*7-3,19,6,1,'white');
  limb(foot,fy,foot+3*s,fy+1,4,ink);px(foot-2,fy,5,2,special?'white':'#ff651b');
  limb(s*4,4,s*5,10,8,shorts);
  px(s*8-1,5,2,6,special?b:a);
 }
 px(-8,3,16,6,shorts);px(-8,3,16,2,'#0004');
 const trophyBottom=Math.round(-1-lift*36);
 for(let s of [-1,1]){
  let cheer=Math.sin(phase+s*.5),elX=s*(cap?Math.round(20-5*lift):17);
  let elY=cap?Math.round(1-lift*22):Math.round(-16+cheer*4);
  let handX=cap?s*9:s*(19+4*Math.sin(phase+s));
  let handY=cap?trophyBottom-4:Math.round(-27+cheer*5);
  limb(8*s,-10,elX,elY,6,a);
  limb(elX,elY,handX,handY,4,keeper?a:skin);
  px(elX-3,elY,6,2,special?'white':b);
  if(keeper)paintGlove({wx:handX,wy:handY});
  else if(!cap){
   px(handX-4,handY-4,8,8,ink);px(handX-3,handY-3,6,6,skin);px(handX-3,handY+3,6,2,'white');
  }
 }
 poly([-10,-12,-5,-14,5,-14,10,-12,8,4,-8,4],a,2.4);
 if(style==='v')for(let k=-1;k<=1;k++){px(k*7-2,-12,4,16,b);if(c==='#ffffff'&&!special)px(k*7+2,-12,1,15,c)}
 if(style==='h'||style==='b'){px(-9,-9,18,4,b);px(-8,style==='b'?-5:-1,16,4,style==='b'?c:b)}
 if(style==='d')poly([-9,-12,-5,-13,9,0,8,4,4,4,-9,-8],b);
 px(-8,2,16,2,'#01163855');px(6,-10,2,13,'#02154945');
 px(-4,-13,8,3,special?'#fff':b);
 if(keeper){desenhoCamisa(kit,-12);sujarKit(id,-12,4,null,null)}
 escudoNoPeito(id,-9);
 if(pessoa)retrato(true,-16,pessoa,null,{face:'joy'},keeper);else{
 head(true,-16,skin,hair,which%4,null,kit);
 // Olhos sorrindo, bochechas e boca aberta.
 for(let s of [-1,1]){
  px(s*4-2,-25,4,6,skin);px(s*4-2,-23,4,2,ink);px(s*4-1,-24,2,1,ink);
  px(s*4-3,-22,1,2,ink);px(s*4+2,-22,1,2,ink);px(s*5-1,-20,2,1,'#f5805d');
 }
 const open=cap||Math.sin(phase)>.12;
 px(-4,-19,8,3,ink);px(-3,-18,6,open?5:3,ink);px(-3,-19,6,1,'#fff');
 px(-2,-18,4,1,'white');if(open)px(-2,-16,4,2,'#fc5475');
 if(which===1||which===5){px(-7,-29,14,2,b);px(-6,-31,12,2,a)}
 if(cap&&special){px(-6,-33,12,1,'#4e3b40');px(-3,-37,6,3,hair)}
 }
 g.drawImage(sprite,x-Math.round(56*z),y-Math.round(56*z),Math.round(112*z),Math.round(112*z));
 if(cap)goldCup(g,x,y+trophyBottom,skin,phase)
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
  rect(s*10-4,-8,8,9,ink);rect(s*10-3,-7,6,6,skin);rect(s*10-2,-6,4,1,'#ffcf9a')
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
