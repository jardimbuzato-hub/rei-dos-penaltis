// Cenas da transmissão. Entrada, partida, replay e desfecho usam o mesmo relógio.
// O relógio para com a pausa e o prazo da defesa só começa na vez do goleiro.
const openingId=()=>[gameType,career.stage,career.wins||0,career.player,foe].join('-');
function needsEntrance(){
 return (titleGame()||derby||gameType==='copa'&&career.stage===3||gameType==='invencivel'&&career.wins===19)&&!career.dive&&!career.segredo&&!career.kicks.some(row=>row.length)&&career.intro!==openingId()
}
function openScene(which){
 if(which==='scene'){
  if(won(career.kicks)===-1||replaying)return;
  if(titleGame())abrirFinal()
 }
 arrivalSound=false;mode=which;elapsed=clock=0;replaying=false;setTension(false);
 $('board').hidden=true;$('hint').hidden=true;$('skip').hidden=true;
 const button=$('sceneSkip');
 button.hidden=false;button.textContent=which==='entry'?'PULAR':'CONTINUAR';
 field.style.cursor='default';
 const resultText=()=>{
  const winner=won(career.kicks);
  return teams[winner===0?career.player:foe][0]+' venceu por '+[winner,1-winner].map(i=>career.kicks[i].filter(Boolean).length).join(' a ')
 };
 field.setAttribute('aria-label',which==='entry'?(titleGame()?'Final • ':'')+(derby?.name||'Entrada dos times')+' • '+teams[career.player][0]+' x '+teams[foe][0]:resultText());
 if(which==='entry'){
  const ribbon=$('cartazClassico');
  ribbon.innerHTML=placaDeEntrada();
  ribbon.hidden=false;
  fx(titleGame()?[262,392,523,659,784]:[294,392,587]);
  volume(canto,derby?.34:.17,.08);volume(samba,.07,.09)
 }else if(won(career.kicks)===0){fx([523,659,784,1047]);entranceRoar()}
 else{volume(canto,.11,.19);volume(samba,.07,.22);fx([330,294,220])}
}
function entranceRoar(){
 if(!decoded||!sound||!canto)return;
 playTrack('gol',.39,false,ac.currentTime,.87);
 volume(canto,derby?.69:.54,.23);volume(samba,.19,.18)
}
function skipScene(){
 if(screen!=='match'||modal.open||!['entry','scene'].includes(mode))return;
 $('cartazClassico').hidden=true;$('sceneSkip').hidden=true;field.setAttribute('aria-label','Campo de jogo');
 if(mode==='entry'){
  career.intro=openingId();saveGame();turn()
 }else if(won(career.kicks)!==-1){
  mode='off';finishMatch()
 }
}
const walkTime=3150;
const tempoTunel=()=>titleGame()?walkTime:1750;
function placaDeEntrada(){
 const fase=titleGame()?'Grande final':gameType==='copa'?phaseNames[career.stage]:
  localGame()?'Multiplayer local':'Invencível • '+(career.wins+1);
 const nome=derby?.name||(titleGame()?'Vale a taça':gameType==='invencivel'?'Pelo GOAT':'Vale uma vaga na final');
 return `<span>${fase}</span><strong>${nome}</strong><div>
  ${crest(career.player)}<b>${tagOf(career.player)}</b><i>×</i><b>${tagOf(foe)}</b>${crest(foe)}</div>`
}
function advanceScene(){
 const ending=mode==='scene';
 if(ending&&titleGame())return avancarFinal();
 const duration=ending?2850:tempoTunel()+2100;
 if(!ending&&clock>=tempoTunel()&&!arrivalSound){
  arrivalSound=true;entranceRoar()
 }
 if(elapsed>=(reducedMotion?1600:duration))skipScene()
}
let arrivalSound=false;
function box(x,y,w,h,color){
 ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function surface(coords,fill){
 ctx.fillStyle=fill;ctx.beginPath();
 for(let i=0;i<coords.length;i+=2)ctx.lineTo(Math.round(coords[i]),Math.round(coords[i+1]));
 ctx.closePath();ctx.fill()
}
// A fumaça, a neblina e os sinalizadores reutilizam a mesma luz por cor.
const luzesSuaves=new Map();
function glow(x,y,r,color){
 if(automatico&&r>0){
  let spriteLuz=luzesSuaves.get(color);
  if(!spriteLuz){
   if(luzesSuaves.size>=20)luzesSuaves.delete(luzesSuaves.keys().next().value);
   spriteLuz=document.createElement('canvas');spriteLuz.width=spriteLuz.height=96;
   const alvo=spriteLuz.getContext('2d'),l=alvo.createRadialGradient(48,48,0,48,48,48);
   l.addColorStop(0,color);l.addColorStop(1,color.slice(0,7)+'00');
   alvo.fillStyle=l;alvo.fillRect(0,0,96,96);luzesSuaves.set(color,spriteLuz)
  }
  ctx.drawImage(spriteLuz,x-r,y-r,r*2,r*2);return
 }
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 box(x-r,y-r,r*2,r*2,g)
}
function textPixel(text,x,y,size,col,width=W*.94,outline=true,ctxDestino=ctx){
 const g=ctxDestino;
 g.save();g.textAlign='center';g.textBaseline='middle';
 g.font='700 '+Math.round(size)+'px Arquibancada,Barlow,sans-serif';
 const label=text.toUpperCase();
 if(outline){
  g.lineWidth=Math.max(2,size*.16);g.strokeStyle='#040b23';g.lineJoin='round';
  g.strokeText(label,x,y+size*.09,width);g.strokeText(label,x,y,width)
 }
 g.fillStyle=col;g.fillText(label,x,y,width);g.restore()
}
function twinkle(x,y,r){
 box(x-r,y-1,2*r,2,'#fffde7');box(x-1,y-r,2,2*r,'#fffde7');
 box(x-2,y-2,4,4,'#fff')
}
function pedestal(x,y,width,height,t){
 // A taça é a mesma da festa, agora solta sobre uma base laqueada.
 const w=width,h=height;
 ctx.save();ctx.translate(x,y);
 oval(0,h,w*.91,w*.16,'#030e27a3');
 surface([-w*.5,0,w*.5,0,w*.43,h,-w*.43,h],'#030b23');
 box(-w*.45,4,w*.9,h-7,'#102858');
 box(-w*.37,3,w*.74,h-7,'#08173b');
 box(-w*.48,1,w*.04,h-3,'#759dd0');box(w*.44,1,w*.04,h-3,'#6793c6');
 for(let i=0;i<3;i++){
  for(const s of [-1,1])line(0,h*.84-i*5,s*w*.39,h*.84-i*5-w*.12,'#274686',2)
 }
 box(-w*.55,-2,w*1.10,8,'#020c21');box(-w*.55,-2,w*1.1,3,'#ffd443');
 box(-w*.5,h-5,w,5,'#030d24');box(-w*.46,h-5,w*.92,2,'#e6ac26');
 textPixel('2027',0,h*.37,Math.min(h*.38,w*.32),'#ffe474',w*.79,false);
 const z=w/37;
 ctx.translate(0,-2);ctx.scale(z,z);
 glow(0,-21,39,'#fff19b65');
 goldCup(ctx,0,0,null,t*4);
 if(Math.cos(t*5)>.2)twinkle(9,-20,3+3*Math.cos(t*5));
 ctx.restore()
}
function tunnel(t){
 const f=clamp(t/(walkTime/1000)),vy=H*.38;
 const width=Math.min(W,H*1.45),half=width*(.256+.046*f);
 const bottom=H*(.454+.02*f),top=H*(.222-.013*f);
 const floor=y=>C+half*(y-vy)/(bottom-vy);
 const btmWidth=floor(H)-C;
 const blue=ctx.createLinearGradient(0,0,0,H);
 blue.addColorStop(0,'#061129');blue.addColorStop(.5,'#1b3862');blue.addColorStop(1,'#07112d');
 box(0,0,W,H,blue);
 const floorG=ctx.createLinearGradient(0,bottom,0,H);
 floorG.addColorStop(0,'#82a7c0');floorG.addColorStop(.3,'#395377');floorG.addColorStop(1,'#0a173a');
 surface([C-half,bottom,C+half,bottom,C+btmWidth,H,C-btmWidth,H],floorG);
 // Juntas do piso e vigas do teto com fuga no centro do portão.
 for(let i=-8;i<=8;i++){
  const u=i/8;
  line(C+half*u,bottom,C+btmWidth*u,H,'#07183097',1.6);
  line(C+half*u,top,C+half*u*vy/(vy-top),0,'#2b4a72',1.4)
 }
 for(let i=0;i<16;i++){
  const z=1/Math.max(.09,1-(i+(f*.96)%1)/16);
  const y=vy+(bottom-vy)*z,dy=vy+(top-vy)*z;
  line(C-half*z,y,C+half*z,y,'#06182e99',2);
  line(C-half*z,y+2,C+half*z,y+2,'#d9ffff45',1);
  box(C-half*z,dy,2*half*z,4*z,'#05102a');
  for(const s of [-1,1]){
   const lamp=C+s*.65*half*z;
   box(lamp-half*.19*z,dy,half*.38*z,3.8*z,'#50c9ff');
   box(lamp-half*.16*z,dy,half*.32*z,2.2*z,'#eeffff');
   if(dy>0)glow(lamp,dy,half*.18*z,'#89daff56')
  }
 }
 for(let k=0;k<2;k++){
  const s=k?1:-1,[a,b]=fans[k];
  const wallX=C+s*half,farX=C+s*btmWidth;
  const wallY=u=>vy+(u-vy)*btmWidth/half;
  const stripe=(y1,y2,col)=>surface([wallX,y1,wallX,y2,farX,wallY(y2),farX,wallY(y1)],col);
  stripe(top,bottom,'#0a1538');
  stripe(top+.013*H,bottom-.021*H,a);
  stripe(top+.013*H,bottom-.021*H,'#0318396b');
  stripe(top+.04*H,top+.053*H,b);
  stripe(vy+.009*H,vy+.019*H,b);
  stripe(vy+.024*H,vy+.027*H,'#fff');
  stripe(top+.005*H,top+.01*H,'#acfcff');
  stripe(bottom-.016*H,bottom-.011*H,'#50e6ff');
  for(let i=0;i<10;i++){
   const z=1/(1-(i+f*.92)/10),x=C+s*half*z;
   if(x<-5||x>W+5)continue;
   const edgeY=vy+(bottom-vy)*z;
   box(x,vy+(top-vy)*z,4*z,(bottom-top)*z,'#05102ab5');
   box(x,vy+(top-vy)*z,2*z,(bottom-top)*z,'#bee8fe36');
   box(x,edgeY-9*z,3*z,9*z,'#daf7ff');
   if(i%3===1)glow(x,edgeY,half*.21,'#79deff97')
  }
  // Reflexo das luzes, faixas do tapete e marcas de acesso ao gramado.
  for(const u of [.68,.71,.89]){
   line(C+s*half*u,bottom,C+s*btmWidth*u,H,u===.68?'#f4f4ffb5':a,Math.max(2,width*.009))
  }
  line(C+s*half*.13,bottom,C+s*btmWidth*.13,H,'#93bcde77',2);
  surface([wallX,bottom,C+s*half*.44,bottom,C+s*width*.36,H,farX,H],a+'20')
 }
 // Gramado iluminado ao fundo.
 box(C-half-6,top-10,2*half+12,bottom-top+10,'#030d25');
 if(panorama){
  ctx.drawImage(panorama,200,260,1272,592,C-half,top,half*2,bottom-top)
 }else box(C-half,top,2*half,bottom-top,'#5daa5b');
 box(C-half,top,2*half,(bottom-top)*.68,'#9bdcff44');
 box(C-half,top,2*half,4,'#f8ffff');
 for(let s of [-1,1]){
  box(C+s*half-2,top,4,bottom-top,'#dfffff');
  glow(C+s*half*.89,top+H*.034,width*.32,'#f0ffffcb');
  for(let j=0;j<5;j++){
   const x=C+s*half*(.14+j*.176);
   box(x-3,top+H*.033,6,5,'#fff');
   glow(x,top+H*.033,width*.087,'#dcffffca')
  }
 }
 for(let i=0;i<quantidade(45);i++){
  const x=C+Math.sin(i*604)*half,y=top+((t*.19+i*.27)%1)*(bottom-top);
  box(x,y,2,3,i%3?'#fff':'#ffda4c')
 }
 glow(C,bottom,width*.46,'#dbeeff75');
 const span=Math.min(width*.31,H*.32);
 const size=Math.min(width*.44,H*.33);
 // Os dois elencos avançam em fileiras paralelas. Os números e os uniformes são os do jogo.
 for(let i=[3,6,10][qualidade];i>=0;i--){
  const z=1/(1+.335*i+.85*f),phase=t*7.6+i*1.73;
  const depth=.88*z+.12,foot=bottom+(H*.936-bottom)*z;
  for(let k=0;k<2;k++){
   const u=phase+k*.86,side=k?1:-1;
   const x=C+side*(half*.34+(span-half*.34)*z)+Math.sin(u)*size*.012*z;
   const h=size*depth;
   line(x,foot,x+side*.095*h,foot+.19*h,'#04091d40',h*.17);
   figure(x,foot,h,walkingPlayer(k?foe:career.player,i,u),Math.sin(u)*.034)
  }
 }
 const standW=Math.min(width*.177,H*.133)*(1+.11*f);
 if(titleGame())pedestal(C,H*(.658+.068*f),standW,standW*1.23,t);
 const vign=ctx.createLinearGradient(0,0,0,H);
 vign.addColorStop(0,'#020621cc');vign.addColorStop(.21,'#03062500');vign.addColorStop(.8,'#03062500');vign.addColorStop(1,'#02092186');
 box(0,0,W,H,vign);
}

// O tecido, as faixas e o bordado compartilham a mesma deformação.
const paineisTorcida=[null,null];
function giantFlag(k,x,y,w,t){
 const [a,b]=fans[k],height=w*.39;
 const nome=derby?derby.chants[k]:tagOf(k?foe:career.player);
 const chave=a+b+nome+(document.fonts?.status||'');
 if(paineisTorcida[k]?.chave!==chave){
  const tela=document.createElement('canvas');tela.width=480;tela.height=196;
  const g=tela.getContext('2d');
  const faixa=(top,h,cor)=>{g.fillStyle=cor;g.fillRect(0,top,480,h)};
  faixa(0,196,ink);faixa(8,178,a);faixa(17,19,b);faixa(156,19,b);
  faixa(36,120,'#02082c4d');
  for(let i=0;i<8;i++){g.fillStyle=i%2?'#00183529':'#fff2';g.fillRect(i*60,13,60,169)}
  textPixel(nome,240,98,90,'#fff',413,true,g);
  paineisTorcida[k]={chave,tela}
 }
 const vento=ventoDaArena(t);
 const amp=height*(.076+.053*Math.abs(vento));
 ctx.save();ctx.translate(x,y);ctx.rotate((k?1:-1)*-.056);
 const n=[16,24,40][qualidade],passo=480/n;
 for(let i=0;i<n;i++){
  const u=(i+.5)/n;
  const dy=Math.sin(t*4+u*4+k*3+vento*1.8)*amp;
  ctx.drawImage(paineisTorcida[k].tela,i*passo,0,passo,196,(i/n-.5)*w,dy-height*.525,w/n+.65,height*1.05)
 }
 ctx.restore()
}
function standParty(t){
 const intro=mode==='entry',live=!intro&&mode!=='scene';
 const strip=horizon*.87;
 for(let k=0;k<2;k++){
  const s=k?1:-1;
  const x=C+s*W*.404,y=strip-horizon*.12;
  const color=fans[k][0]==='#ffffff'?fans[k][1]:fans[k][0];
  const scale=Math.min(H*.18,W*.24);
  for(let i=0;i<quantidade(9);i++){
   const q=(i*.317+t*.58)%1;
   const xx=x+s*scale*(q*.21+.105*Math.sin(i+t*2+q*4)+.17*ventoDaArena(t)*q);
   ctx.save();ctx.globalAlpha=(1-q)*.42;
   glow(xx,y-scale*q,.32*scale*(1+q),color+'ef');ctx.restore()
  }
  glow(x,y,scale*.57,'#ff672b85');glow(x,y,scale*.21,'#ffe977ef');
  box(x-2,y-5,4,13,'#fffad1');
  for(let i=0;i<quantidade(14);i++){
   const u=(t*1.23+i*.782)%1;
   box(x+scale*.15*u*Math.cos(i*6.77),y-u*scale*.54,2,3,i%2?'#ffcc49':'#fff5be')
  }
  const wide=intro?Math.min(W*.395,H*.51):Math.min(W*.246,H*.31);
  const flagY=live&&L>wide*.94?Math.min(strip*.72,Math.max(T*.7,50+wide*.29)):live?Math.min(strip*.79,T-wide*.25-3):strip*.79;
  // Mantém as extremidades dentro do quadro durante o zoom da festa.
  let faixaX=C+s*(W*.5-wide*.55);
  if(mode==='scene'){
   const m=ctx.getTransform(),margem=wide*.56;
   faixaX=clamp(faixaX,-m.e/m.a+margem,(field.width-m.e)/m.a-margem)
  }
  if(!live||flagY>wide*.21)giantFlag(k,faixaX,flagY,wide,t);
  // Flashes curtos nas arquibancadas, sem iluminar a tela inteira.
  if(!menosFlashes)for(let j=0;j<quantidade(6);j++){
   if(Math.sin(4.7*t+j*49.1+k)<.962)continue;
   twinkle(C+s*W*(.03+(j*.388)% .45),strip+Math.sin(j*164)*horizon*.06,4+j%5)
  }
 }
}
function confetti(t,density){
 for(let i=0;i<quantidade(density);i++){
  const x=((i*71.417+Math.sin(i+t*3)*W*.047)%W+W)%W;
  const y=(i*132.67+t*(53+i%60))%H;
  const col=i%3?fans[x<C?0:1][i%2]:'#ffdb49';
  box(x,y,2+Math.sin(i+t*8)*1.7,3+i%3,col)
 }
}
function showcase(t){
 const z=reducedMotion?0:.105*(1-easeKeeper(t/2.1));
 ctx.save();ctx.translate(C,horizon);ctx.scale(1+z,1+z);ctx.translate(-C-z*.36*W,-horizon);
 paintArena();ctx.restore();
 line(0,horizon+.09*H,W,horizon+.09*H,'#ebffebaf',H*.005);
 oval(C,H*.88,Math.min(W*.46,H*.51),H*.18,'#153c221c');
 ctx.lineWidth=3;ctx.strokeStyle='#eefff7a9';ctx.stroke();
 const w=Math.min(W,H*1.5),f=clamp(t/2.4);
 for(let i=qualidade?5:3;i>=0;i--)for(let k=0;k<2;k++){
  const phase=i*1.4+k+t*9;
  const x=C+(k?1:-1)*w*(.229+.037*i+.022*f);
  const foot=horizon+H*(.244-.026*i+.14*f);
  const h=Math.min(w*.282,H*.225)*(1-.085*i+.18*f);
  figure(x,foot,h,walkingPlayer(k?foe:career.player,i,phase,true),Math.sin(phase)*.036)
 }
 if(titleGame()){
  const stand=Math.min(w*.138,H*.103);
  pedestal(C,horizon+.21*H,stand,stand*1.22,t)
 }else{
  football(C,horizon+.234*H,Math.min(w*.038,H*.054),.4)
 }
 if(titleGame()||derby)confetti(t,88);
 weatherOverlay()
}
function drawEntrance(){
 const corte=tempoTunel(),ms=reducedMotion?corte+1250:elapsed;
 if(ms<corte)tunnel(ms*.001*walkTime/corte);
 else showcase((ms-corte)*.001);
 if(!reducedMotion&&Math.abs(ms-corte)<190){
  ctx.save();ctx.globalAlpha=easeKeeper(1-Math.abs(ms-corte)/190);
  box(0,0,W,H,'#03091c');ctx.restore()
 }
}
