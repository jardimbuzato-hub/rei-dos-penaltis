// Tempos do estádio independentes da seta. O clima não escolhe alvos ou defesas.
function ventoDaArena(t){
 return .52*Math.sin(t*.69+.38)+.29*Math.sin(t*1.62)+.18*Math.cos(t*2.31)
}
function intensidadeChuva(t){
 return .67+.23*Math.sin(.48*t+.6)+.10*Math.cos(t*1.2)
}
function pressaoDoPublico(){
 if(aula)return .22;
 const rodada=career.kicks?.[0]?.length||0;
 const acao=mode==='fly'?.16:mode==='run'?.11:0;
 return clamp(.16+.05*level+.055*Math.min(5,rodada)+(derby?.17:0)+(titleGame()?.1:0)+
  (decisive?.20:0)+acao+(mode==='entry'||mode==='scene'?.32:0))
}
function pulsoDaTorcida(k){
 const base=pressaoDoPublico();
 if(mode!=='result')return {vibra:base,triste:0,susto:0};
 const torcidaDoGol=attacking?0:1;
 const vence=(k===torcidaDoGol)===(result==='goal');
 const ms=elapsed-(result==='post'||woodwork?110:0);
 const vibra=easeKeeper((ms-38)/155)*(1-easeKeeper((ms-920)/720));
 const susto=(result==='post'||woodwork||lance?.tipo==='trave')?Math.sin(Math.PI*clamp(elapsed/396)):0;
 return {vibra:mix(base,vence?1.18:.05,vibra),triste:vence?0:vibra,susto}
}
// Atlas de 4 poses e 4 paletas por setor. O desenho de cada torcedor é reutilizado.
let cacheTorcida;
function montarAtlas(){
 const atlas=document.createElement('canvas');
 atlas.width=4*12;atlas.height=8*14;
 const g=atlas.getContext('2d');
 for(let r=0;r<8;r++)for(let pose=0;pose<4;pose++){
  const [a,b]=fans[r>>2],camisa=r%2?b:a;
  const pele=['#eea777','#9b573c','#ffca95','#68372b'][r%4];
  g.save();g.translate(12*pose+6,14*r+14);
  const cor=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  cor(-3,-5,6,5,ink);cor(-2,-5,4,5,camisa);
  cor(-2,-9,4,4,pele);cor(-2,-10,4,2,ink);
  for(let s of [-1,1]){
   const cima=pose===2||pose===1&&s===1;
   const y=cima?-8:pose===3?-7:-3;
   cor(s<0?-4:2,-5,2,2,camisa);cor(s<0?-5:3,y,2,4,pele);
   if(cima)cor(s<0?-5:4,-10,1,3,pele);
   if(pose===3)cor(s<0?-4:2,-9,2,3,pele)
  }
  if(pose===2){cor(-5,-13,10,3,r%2?a:b);cor(-3,-12,6,1,camisa)}
  g.restore()
 }
 cacheTorcida={atlas,fans}
}
function torcidaViva(t){
 if(genteNova)return torcidaNova(t);
 if(!cacheTorcida||cacheTorcida.fans!==fans)montarAtlas();
 const total=[17,28,40][qualidade],fileiras=qualidade===2?3:2;
 const passo=W/(2*total),h=Math.min(horizon*.075,passo*1.7);
 for(let k=0;k<2;k++){
  const s=k?1:-1,{vibra,triste,susto}=pulsoDaTorcida(k);
  for(let row=0;row<fileiras;row++)for(let i=0;i<total;i++){
   const n=i+row*total+k*97,seed=(n*17.8483)%1;
   const x=C+s*(i+.4+(row%2)*.38)*passo;
   const edge=Math.abs(2*(x-C)/arenaWidth);
   const base=horizon*(.901-.145*edge**3.25)+h*.49*row;
   const salto=Math.max(0,Math.sin(t*(5.7+3.4*seed)+n*7.145+Math.sin(.78*t+n)));
   const ola=clamp((Math.cos(i*.23-2.4*t+row*.38)-.66)*3);
   const forca=vibra*(.7*salto+.6*ola);
   const pose=triste>.32||susto>.5?3:forca>.59||vibra>1&&seed>.39?2:forca>.19||seed<vibra*.37?1:0;
   const y=base+h*(.18*triste-.38*forca-.3*susto);
   const w=h*(.73+.22*seed);
   ctx.drawImage(cacheTorcida.atlas,pose*12,(k*4+(n%4))*14,12,14,Math.round(x-w/2),Math.round(y-h),Math.ceil(w),Math.ceil(h))
  }
 }
}
function mosaico(g,width){
 for(let k=0;k<2;k++){
  const [a,b]=fans[k];
  for(let i=0;i<110;i++){
   const x=(k?width/2:0)+i*width/220;
   const edge=Math.abs(2*x/width-1);
   for(let j=0;j<4;j++){
    const y=556-191*edge**3.25+j*7;
    const faixa=(i+Math.abs(j-1.5)*2)%18;
    g.fillStyle=(faixa<8?a:faixa<10?'#fff':b)+'d8';
    g.fillRect(x,y,6.85,6);g.fillStyle='#06132869';g.fillRect(x,y+5,7,1)
   }
  }
 }
}
function ceuDaArena(t){
 const chove=climate==='rain',vento=ventoDaArena(t);
 if(chove){
  const nevoa=ctx.createLinearGradient(0,horizon*.26,0,horizon*1.1);
  nevoa.addColorStop(0,'#97b5d100');nevoa.addColorStop(.72,'#c0dff633');nevoa.addColorStop(1,'#c0dff600');
  ctx.save();ctx.globalAlpha=.63+.26*Math.sin(t*.42);
  box(0,horizon*.26,W,horizon*.85,nevoa);
  for(let i=0;i<quantidade(8);i++){
   const x=((t*11+1.66*W*i)%(W*1.6))-.28*W;
   glow(x,horizon*.74+Math.sin(t*.51+i)*horizon*.046,horizon*.34,'#b0cce321')
  }
  ctx.restore();
  // Relâmpago restrito ao céu. Nunca durante a janela de defesa ou a mira.
  const pulso=t%12.7;
  if(!menosFlashes&&['entry','result','place','scene'].includes(mode)&&pulso>1.06&&pulso<1.46){
   const x=W*(Math.floor(t/12.7)%2?.24:.76),a=horizon*.135;
   ctx.save();ctx.globalAlpha=.44*Math.sin(Math.PI*(pulso-1.06)/.40);
   glow(x,a,W*.18,'#c7dbffcb');
   for(const [dx,dy,xx,yy] of [[0,0,-.21,.65],[-.21,.65,.02,.6],[.02,.6,-.35,1.32],[-.18,.63,-.4,.86]]){
    line(x+dx*a,dy*a,x+xx*a,yy*a,'#e4ecff',2)
   }
   ctx.restore()
  }
  for(const s of [-1,1]){
   const origen=C+s*W*.43;
   const haz=ctx.createLinearGradient(0,horizon,0,H);
   haz.addColorStop(0,'#d3f5ff40');haz.addColorStop(.65,'#96daff16');haz.addColorStop(1,'#bed7ff00');
   surface([origen-W*.034,horizon,origen+W*.034,horizon,origen+W*.103,H,origen-W*.103,H],haz);
   for(let j=0;j<quantidade(43);j++){
    const u=(j*.7123)%1,y=horizon+u*(H-horizon);
    const x=origen+W*(.016+.055*u)*Math.sin(353*j+Math.sin(t+8*j)*.18);
    box(x,y,(.006+.023*u)*W,1+u*1.3,j%3?'#cbedff46':'#fff5d856')
   }
  }
 }else if(qualidade>0&&climate==='day'){
  const x=C-W*.36+W*.015*vento;
  glow(x,horizon*.25,horizon*.43,'#fff7b843')
 }else if(climate==='night'||climate==='gala'){
  for(const s of [-1,1])glow(C+s*W*.436,horizon*.22,horizon*.34,'#81cfff32')
 }
}
function chuvaNaCamera(){
 if(climate!=='rain')return;
 const t=reducedMotion?0:tempoAmbiente;
 const intensidade=intensidadeChuva(t),vento=.17+.29*ventoDaArena(t);
 ctx.save();
 for(let camada=0;camada<2;camada++){
  ctx.beginPath();
  const n=quantidade((camada?75:154)*intensidade);
  for(let i=0;i<n;i++){
   const altura=(camada?14:8)*(1+(i%5)*.11);
   const y=((i+camada*3.83)*1267.213+t*((camada?765:568)+i%9*15))%(H+26)-26;
   const x=(i*385.29-y*vento+W+H*.48)%W;
   ctx.moveTo(x,y);ctx.lineTo(x-altura*vento,y+altura)
  }
  ctx.lineWidth=camada?1.35:.9;ctx.strokeStyle=camada?'#e5faff85':'#bfedff62';ctx.stroke()
 }
 for(let i=0;i<quantidade(42*intensidade);i++){
  const u=(t*2+i*.81)%1;
  if(u<.35)oval((i*47.93)%W,B+(H-B)*((i*1.757)%1),u*14,.86,'#d5f4ff93')
 }
 ctx.restore()
}
