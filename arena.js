// O fundo, as arquibancadas e o gramado são preparados uma vez por partida.
// A curva de cada anel acompanha a projeção da arte original.
let panorama=null,level=0,climate='day',fans=[],horizon,arenaWidth;
const reducedMotion=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const sectorColor=(id)=>teams[id].slice(2,4).map(c=>'#'+c);
function projectStadium(){
 horizon=B-H*.035;arenaWidth=Math.max(W,H*1.01)
}
let ultimaLuz=null;
function prepareArena(){
 level=derby?Math.max(career.stage,3):career.stage;
 const skies=['day','sunset','rain','night','gala'];
 climate=localGame()?['day','night','rain'][career.weather]:
  gameType==='invencivel'&&career.wins>4?['gala','rain','day','night'][(career.wins-4)%4]:skies[career.stage];
 if(gameType==='copa'&&level===1&&career.bye?.includes(career.player))climate='day';
 projectStadium();
 fans=[sectorColor(career.player),sectorColor(foe)];
 panorama=null;fundoMovel=null;painelArena=null;
 // Na arte nova, a imagem grande com tratamento de luz só aparece no túnel.
 if(arteNova&&(aula||reducedMotion||!needsEntrance())){panorama=bg;return}
 if(!bg.naturalWidth){bg.onload=()=>{if(screen==='match')prepareArena()};return}
 const pic=document.createElement('canvas');pic.width=bg.width;pic.height=bg.height;
 const g=pic.getContext('2d');
 if(ultimaLuz?.clima!==climate){
  const luz=document.createElement('canvas');luz.width=bg.width;luz.height=bg.height;
  const gl=luz.getContext('2d',{willReadFrequently:true});
  gl.drawImage(bg,0,0);
  if(climate!=='sunset')lightSky(gl,luz);
  ultimaLuz={clima:climate,pic:luz}
 }
 g.drawImage(ultimaLuz.pic,0,0);
 stand(g,pic.width);
 mosaico(g,pic.width);
 const grass=g.createLinearGradient(0,672,0,pic.height);
 const shade=climate==='rain'?'#143b62':climate==='day'?'#005032':'#00183e';
 grass.addColorStop(0,shade+(climate==='day'?'05':'32'));
 grass.addColorStop(1,shade+(climate==='rain'?'80':'42'));
 g.fillStyle=grass;g.fillRect(0,672,pic.width,269);
 panorama=pic
}
// Altura da cobertura e das torres no desenho do estádio.
const roof=[[0,82],[29,98],[54,115],[78,131],[91,141],[115,166],[131,177],[153,187],[178,195],[206,201],[238,205],[281,208],[335,209]];
function roofLine(d){
 for(let i=1;i<roof.length;i++){
  const [x,y]=roof[i],[lastX,lastY]=roof[i-1];
  if(d<=x)return mix(lastY,y,(d-lastX)/(x-lastX))
 }
 return 209
}
function lightSky(g,pic){
 const w=pic.width;
 const day=climate==='day',rain=climate==='rain';
 let im;
 try{im=g.getImageData(0,0,w,672)}catch{
  // O arquivo aberto diretamente no computador pode limitar a leitura do canvas.
  g.fillStyle=day?'#3ecaff80':rain?'#213e65bb':'#081136b8';g.fillRect(0,0,w,672);return
 }
 const rgb=im.data;
 for(let x=0;x<w;x++){
  const d=Math.min(x,w-x)*670/w,top=roofLine(d);
  const lampTop=d<24?Math.max(24-.4*d,92-5*d):14+(d-24)*.56;
  const lampBase=Math.min(58+(d-8)*.36,81-(d-72)*2.9);
  for(let y=0;y<672;y++){
   const k=4*(y*w+x),r=rgb[k],green=rgb[k+1],b=rgb[k+2];
   const yv=y/532;
   const row=y*270/672;
   const lamp=d>=8&&d<=84&&row>lampTop&&row<lampBase;
   const post=d>15&&d<55&&row>=lampBase&&(green>95||r<110);
   if(row>=top||lamp||post){
    const shade=day?1.05:rain?.76:.88;
    rgb[k]*=shade;rgb[k+1]*=shade;rgb[k+2]*=rain?.87:1;
    continue
   }
   const cloud=clamp((green-48*yv-22)/135);
   const city=y>393&&r<185&&b>green;
   if(city){
    const a=day?.8:rain?.52:.33;
    rgb[k]=r*a;rgb[k+1]=green*a+18;rgb[k+2]=b*a+40
   }else if(day){
    rgb[k]=mix(12+128*yv+12*r/255,255,cloud);
    rgb[k+1]=mix(133+95*yv,255,cloud);rgb[k+2]=mix(246,255,cloud)
   }else if(rain){
    rgb[k]=27+52*yv+cloud*35;rgb[k+1]=40+70*yv+cloud*45;rgb[k+2]=77+66*yv+cloud*58
   }else{
    rgb[k]=6+r*.08+cloud*25;rgb[k+1]=8+green*.14+12*yv;
    rgb[k+2]=28+70*yv+b*.17+cloud*45
   }
  }
 }
 g.putImageData(im,0,0);
 if(!rain&&!day){
  for(let n=0;n<186;n++){
   const x=n*211.31%w,y=(n*139.83)%401;
   if(y>515-329*Math.abs(2*x/w-1)**3||Math.abs(2*x/w-1)>.78)continue;
   g.fillStyle=n%4?'#ddecffb0':'#fffcef';g.fillRect(x|0,y|0,n%4?2:4,n%4?2:4)
  }
 }
}
function stand(g,width){
 const p=level;
 for(let x=0;x<width;x+=6){
  const edge=Math.abs(2*x/width-1),a=edge**3.25;
  const top=562-212*a,rail=596-145*a,bottom=643-14*a;
  const colors=fans[x<width/2?0:1];
  g.fillStyle=colors[0]+'8a';g.fillRect(x,top,6,bottom-top);
  for(let y=bottom-3;y>top;y-=8){
   const v=Math.sin(x*7.832+y*22.51)*420,rand=v-Math.floor(v);
   if(rand<.34-.055*p)continue;
   g.fillStyle=rand>.85?'#eeb58a':rand>.64?'#773e31':'#1a1730';
   g.fillRect(x+1,y-6,3,4);
   g.fillStyle=colors[rand<.74?0:1];g.fillRect(x,y-2,5,5);
   if(rand>.73)g.fillRect(x-1,y-5,1,6);
   if(rand>.95){g.fillStyle='white';g.fillRect(x,y-11,7,2)}
  }
  g.fillStyle='#050e2d';g.fillRect(x,rail-6,6,16);
  g.fillStyle=colors[(x/6|0)%26>20?1:0];g.fillRect(x,rail-4,6,11);
  g.fillStyle=p>=3?'#ffdf72':'#fff';g.fillRect(x,rail-5,6,2);
  if(p>=1){
   g.fillStyle=colors[(x/6|0)%16>9?1:0];g.fillRect(x,bottom+3,6,18);
   g.fillStyle='#fff9';g.fillRect(x,bottom+3,6,2)
  }
 }
}
// Guardar só o recorte visível do estádio na resolução do campo.
// Em telas verticais isso evita redesenhar as laterais fora do enquadramento.
let painelArena=null;
function estadioVisivel(){
 if(painelArena?.original===panorama&&painelArena.teto===T&&painelArena.arte===arteNova&&painelArena.clima===climate&&painelArena.w===field.width&&painelArena.h===field.height&&painelArena.linha===horizon)return painelArena.canvas;
 const canvas=document.createElement('canvas');
 const w=canvas.width=field.width,h=canvas.height=field.height;
 const g=canvas.getContext('2d',{alpha:false});g.setTransform(w/W,0,0,h/H,0,0);
 g.imageSmoothingEnabled=false;
 if(arteNova)pintarPanorama(g,w,h);else{
 g.drawImage(panorama,0,0,1672,672,C-arenaWidth/2,0,arenaWidth,horizon+1);
 g.drawImage(panorama,0,672,1672,269,C-arenaWidth/2,horizon,arenaWidth,H-horizon);
 }
 painelArena={arte:arteNova,teto:T,nivel:qualidade,clima:climate,original:panorama,w,h,linha:horizon,canvas};return canvas
}
// Um único quadro de fundo reutilizável. Os atores, a bola, a mira, as marcas,
// a chuva próxima e a rede continuam sendo desenhados em todo quadro.
let fundoMovel=null;
function paintArena(){
 if(!automatico||aula||mode==='entry'||mode==='scene'||!panorama)return pintarEstadio();
 // O estádio ao fundo tem uma grade de pixels própria em telas grandes.
 // A bola, a rede, os atletas e a mira continuam na resolução do campo.
 const k=Math.min(1,Math.sqrt([166400,218400,298600][qualidade]/(field.width*field.height)));
 const w=Math.round(field.width*k),h=Math.round(field.height*k);
 if(!fundoMovel||fundoMovel.w!==w||fundoMovel.h!==h){
  const tela=document.createElement('canvas');tela.width=w;tela.height=h;
  const g=tela.getContext('2d',{alpha:false});
  if(!g)return pintarEstadio();
  g.imageSmoothingEnabled=false;
  fundoMovel={tela,g,w,h,tempo:-Infinity}
 }
 const f=fundoMovel;
 const t=mode==='result'?elapsed:tempoAmbiente*1000;
 const intervalo=1000/[15,20,30][qualidade];
 if(f.modo!==mode||f.nivel!==qualidade||f.flashes!==menosFlashes||f.topo!==T||
    f.vez!==attacking||f.tempo>t||t-f.tempo>=intervalo-.6){
  const principal=ctx;
  try{
   ctx=f.g;
   ctx.setTransform(w/W,0,0,h/H,0,0);
   pintarEstadio()
  }finally{ctx=principal}
  f.tempo=t;f.nivel=qualidade;f.modo=mode;f.flashes=menosFlashes;f.topo=T;f.vez=attacking
 }
 ctx.drawImage(f.tela,0,0,W,H)
}
function pintarEstadio(){
 const t=reducedMotion?0:tempoAmbiente;
 if(panorama){
  ctx.drawImage(estadioVisivel(),0,0,W,H)
 }else{ctx.fillStyle='#163566';ctx.fillRect(0,0,W,B);ctx.fillStyle='#157e38';ctx.fillRect(0,B,W,H-B)}
 ceuDaArena(t);torcidaViva(t);
 const flashCount=menosFlashes?0:quantidade(3+level*3+(derby||mode==='entry'?8:0));
 for(let i=0;i<flashCount;i++){
  const a=.5+.5*Math.sin(t*4+i*2.83);
  if(a<.973)continue;
  const x=((i*79.43)%100)*W/100,edge=Math.abs((x-C)*2/arenaWidth);
  const y=horizon*(.86-.26*edge**3.25+.08*((i*13)%31)/31);
  ctx.fillStyle='#e9faffb0';ctx.fillRect(x-1,y-3,2,6);ctx.fillRect(x-3,y-1,6,2)
 }
 if(arteNova)reflexoTorres(t);else if(level>=2)spotlights(t);
 const count=Math.max(2,quantidade(2+level));
 for(const s of [-1,1])for(let j=0;j<count;j++){
  const u=.94-.85*j/count;
  const x=C+s*u*W*.5,edge=Math.abs((x-C)*2/arenaWidth);
  const size=Math.min(W*.082,horizon*.16)*(1+level*.075)*(.65+.38*u);
  const y=horizon*(.888-.21*edge**3.25+.02*Math.sin(j*97+t*3));
  flyFlag(x,y,size,s,t+j*4)
 }
 if(level>=3)terraceShow(t);
 if(derby||mode==='entry'||titleGame())standParty(t);
 if(level===4){
  for(let i=0;i<quantidade(84);i++){
   const x=(i*173+Math.cos(i*17+2*t)*16+W)%W,y=(i*91+t*(29+i%30))%horizon;
   const shade=i%3?'#ffdb38':fans[x<C?0:1][i%2];
   ctx.fillStyle=shade;ctx.fillRect(x,y,2+Math.sin(i+t*5)*1.7,4)
  }
 }
}
function flyFlag(x,y,w,side,t){
 const [a,b]=fans[side===-1?0:1];
 const vento=ventoDaArena(tempoAmbiente),onda=pressaoDoPublico();
 const wave=(Math.sin(t*4)*(.04+.055*onda)+.13*vento)*w;
 line(x,y,x+wave,y-w,'#eae6d4',Math.max(1,w*.031));
 ctx.save();ctx.translate(x+wave,y-w);ctx.scale(-side,1);
 for(let i=0;i<12;i++){
  const h=Math.sin(i*.47-t*5+vento*1.7)*w*(.054+.024*onda+.029*Math.abs(vento));
  ctx.fillStyle=a;ctx.fillRect(i*w/12,h,w/12+.7,w*.57);
  ctx.fillStyle=b;ctx.fillRect(i*w/12,h+w*.16,w/12+.7,w*.22);
  if(i%6>=4){ctx.fillStyle='#02062930';ctx.fillRect(i*w/12,h,w/12+.7,w*.57)}
 }
 ctx.restore()
}
function spotlights(t){
 ctx.save();ctx.globalCompositeOperation='lighter';
 const count=quantidade(level===2?1:level===3?2:4);
 for(const s of [-1,1])for(let i=0;i<count;i++){
  const x=C+s*(.465-.063*i)*W;
  const d=335*(1-2*Math.abs(x-C)/arenaWidth),y=horizon*(roofLine(d)+7)/270;
  const target=x+W*s*(-.17-.14*Math.sin(i*2+t*.97)-i*.05);
  const beam=ctx.createLinearGradient(x,y,target,0);
  beam.addColorStop(0,i%2?'#ffcb7969':'#acdfff65');beam.addColorStop(1,'#789dff00');
  ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(target-W*.055,0);ctx.lineTo(target+W*.055,0);ctx.closePath();ctx.fill();
  const glow=ctx.createRadialGradient(x,y,0,x,y,W*.045);
  glow.addColorStop(0,'#fff9d7dd');glow.addColorStop(.16,'#ffe87d62');glow.addColorStop(1,'#ffdb7e00');
  oval(x,y,W*.045,W*.045,glow)
 }
 ctx.restore()
}
function weatherOverlay(){chuvaNaCamera()}
// O anel de LEDs percorre as laterais. Na grande final há cascatas douradas.
function terraceShow(t){
 ctx.save();
 const block=Math.max(4,W/140),base=horizon*.98;
 for(const s of [-1,1]){
  const x0=s===-1?0:W;
  const rgb=fans[s<0?0:1];
  for(let i=0;i<25;i++){
   const x=x0-s*block*i;
   ctx.fillStyle=(i+Math.floor(t*18))%11<3?'#ffe656':rgb[i%2];
   ctx.fillRect(x,base,block*.9,Math.max(2,horizon*.012))
  }
  if(level<4||reducedMotion)continue;
  const fountain=.65+.25*Math.cos(4*t)+.25*(mode==='result'?1:0);
  const cx=x0-s*Math.max(7,L*.45);
  const halo=ctx.createRadialGradient(cx,base,0,cx,base,horizon*.26);
  halo.addColorStop(0,'#fff88fbc');halo.addColorStop(1,'#ff671200');
  oval(cx,base,horizon*.26,horizon*.26,halo);
  for(let i=0;i<quantidade(55);i++){
   const a=(i*.83+t*1.7)%1;
   const y=base-(a*1.5-.5*a*a)*horizon*fountain*(.11+.32*((i*17)%29)/29);
   const x=cx+a*L*.69*Math.sin(i*49);
   ctx.globalAlpha=clamp(2-a*2);ctx.fillStyle=i%3?'#ffcf24':'#fffcd6';
   ctx.fillRect(x,y,1.9,1+(1-a)*5)
  }
  ctx.globalAlpha=1
 }
 ctx.restore()
}
