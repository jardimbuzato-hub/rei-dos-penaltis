// O placar decide a história. A campanha guarda o último lance, inclusive se
// a página for recarregada entre a cobrança e a entrega da taça.
function registrarFinal(lance){
 if(!titleGame()||!career.kicks||career.decisao)return;
 const vencedor=won(career.kicks);
 if(vencedor<0)return;
 const [nos,eles]=career.kicks,atacou=nos.length>eles.length;
 const slot=(atacou?nos:eles).length-1;
 const tipo=vencedor===0
  ?atacou?'gol':lance==='save'?'defesa':'desperdicio'
  :atacou?'erro':'sofrido';
 let tristeza=null;
 if(vencedor===1){
  const memoria=get('finais73',{});
  tristeza=proximoGesto(memoria,'derrota',['choro','cabeca','rosto']);
  put('finais73',memoria)
 }
 const lado=lance&&gloveX<.5?-1:1;
 career.decisao={tipo,slot,lado,tristeza}
}
function duracoesFinal(d){
 const derrota=d.tipo==='erro'||d.tipo==='sofrido';
 const inicio=derrota?2420:2070;
 const taca=derrota?inicio:inicio+(d.tipo==='defesa'?3120:2640);
 return {derrota,inicio,taca,fim:taca+(derrota?3660:2180)}
}
let batidaFinal=0,tempoNaTaca=0;
function abrirFinal(){
 // Campanhas antigas guardavam os gols, mas não distinguiam trave e defesa.
 if(!career.decisao){registrarFinal(null);saveGame()}
 const d=career.decisao;
 jersey=d.slot;
 attacking=d.tipo==='gol'||d.tipo==='erro';
 batidaFinal=0;tempoNaTaca=0
}
function avancarFinal(){
 const d=career.decisao;
 if(!d||won(career.kicks)<0)return;
 if(reducedMotion){if(elapsed>=1600)skipScene();return}
 const {inicio,taca,derrota,fim}=duracoesFinal(d);
 if(elapsed>=inicio&&batidaFinal===0){
  batidaFinal=1;
  if(derrota){volume(canto,.18,.4);volume(samba,.035,.34)}
  else entranceRoar()
 }
 if(elapsed>=taca+690&&batidaFinal===1){
  batidaFinal=2;
  if(derrota){
   if(decoded&&sound)playTrack('gol',.22,false,ac.currentTime,.87)
  }else{
   fx([659,784,1047,1319]);crowdReaction('goal',true)
  }
 }
 tempoNaTaca=derrota?0:Math.max(0,elapsed-taca)*.001;
 if(elapsed>=fim)skipScene()
}

// Um salto lateral já termina no gramado. Se ficou no meio ou subiu reto,
// o goleiro cede sobre os joelhos só depois que a bola entrou.
function cederOsJoelhos(pose,ms){
 const {rig,size}=pose;
 const cai=easeKeeper((ms-420)/390)*(1-easeKeeper(Math.abs(rig.angle)/1.08));
 if(!cai)return;
 for(const m of rig.parts){
  m.fy-=18*cai;m.fx*=1+.24*cai;
  m.ey+=4*cai;m.wy+=10*cai;m.wx*=1-.23*cai
 }
 const sn=Math.sin(rig.angle),cs=Math.cos(rig.angle);
 rig.support=Math.max(...rig.parts.flatMap(m=>[m.fx*sn+m.fy*cs+4,m.kx*sn+m.ky*cs+4,m.wx*sn+m.wy*cs+4]));
 pose.y=B-(rig.support+pose.clearance)*size/67
}

function escurecerFinal(amount){
 if(amount<=0)return;
 ctx.save();ctx.globalAlpha=easeKeeper(amount);box(0,0,W,H,'#03091c');ctx.restore()
}
function gramadoFinal(linha,zoom=1,deslocamento=0){
 const escalaY=Math.max(linha/horizon,(H-linha)/(H-horizon));
 ctx.save();
 ctx.translate(C,linha);ctx.scale(zoom,escalaY);
 ctx.translate(-C-deslocamento,-horizon);
 paintArena();
 ctx.restore()
}
function sombraFinal(perdeu){
 const sombra=ctx.createLinearGradient(0,0,0,H);
 sombra.addColorStop(0,'#020521ee');sombra.addColorStop(.36,perdeu?'#07143249':'#03133412');
 sombra.addColorStop(.6,perdeu?'#0b1c403d':'#060a2500');
 sombra.addColorStop(1,perdeu?'#000b2cbf':'#02071c85');box(0,0,W,H,sombra)
}
function placarFinal(){
 const score=career.kicks.map(row=>row.filter(Boolean).length);
 const w=Math.min(W*.53,H*.49),u=w/192,y=Math.max(H*.057,25);
 ctx.save();ctx.translate(C,y);ctx.scale(u,u);
 box(-94,-15,188,30,'#03091c');box(-96,-12,192,24,'#03091c');
 box(-92,-13,184,26,'#102755');box(-91,-12,182,2,'#38799b');
 box(-33,-13,66,26,'#051535');
 for(let j=0;j<2;j++){
  const s=j?1:-1;
  box(87*s-4,-10,8,20,fans[j][0]);box(87*s-4,2,8,8,fans[j][1]);
  textPixel(tagOf(j?foe:career.player),s*58,0,15,'#eff7ff',43,false)
 }
 textPixel(score.join(' × '),0,0,17,'#ffdc48',58,false);
 ctx.restore()
}
function desenharFinal(d){
 if(!d||replaying||!titleGame()||won(career.kicks)<0)return;
 const {derrota,inicio,taca,fim}=duracoesFinal(d);
 const ms=reducedMotion?taca+1580:elapsed;
 const t=ms*.001;
 if(ms<inicio){
  if(derrota)desolacao(d,t);
  else corridaDoTitulo(d,t)
 }else if(ms<taca)rodaDoTitulo(d,(ms-inicio)*.001);
 else levantarTaca(d,(ms-taca)*.001,derrota);
 const margem=Math.min(14,H*.019);
 box(0,0,W,margem,'#02071a');box(0,H-margem,W,margem,'#02071a');
 placarFinal();
 if(reducedMotion)return;
 // Um escurecimento breve e uma entrada mais lenta separam os dois planos.
 // O corte do grupo para a taça acompanha o impulso dos jogadores.
 escurecerFinal(Math.max(1-ms/180,ms<inicio?1-(inicio-ms)/195:1-(ms-inicio)/330,
  derrota?1-(fim-ms)/290:0))
}

function numeroFinal(team,slot){
 return (team===SPECIAL?[7,10,9,11,8,5,6,2,3,4,1]:[10,9,7,11,8,5,6,2,3,4,1])[slot%11]
}
function uniformeFinal(slot,goleiro=false){
 const team=career.player;
 return {team,slot,number:goleiro?1:numeroFinal(team,slot),
  goalie:goleiro,kitGloves:goleiro,front:true,captain:!goleiro&&slot%11===0}
}
// As mesmas chuteiras dão o impulso, voam e voltam à grama em cada passada.
function corridaDoTitulo(d,t){
 const defesa=d.tipo==='defesa',capitao=d.tipo==='desperdicio';
 const sentido=d.lado;
 const avanco=clamp(t/2.07),z=easeKeeper(avanco);
 const x=C+sentido*(avanco-.5)*Math.min(.58*W,.85*H);
 const y=.779*H+.025*H*z;
 const h=Math.min(W*.52,H*.375)*(1+z*.11);
 const linha=H*.454;
 gramadoFinal(linha,1.33,(avanco-.5)*W*.22*sentido);
 const eixo=C+sentido*(.34-avanco*1.58)*W;
 line(0,linha+.06*H,W,linha+.06*H,'#ffffffa6',H*.004);
 line(eixo,linha+.06*H,C+(eixo-C)*2.6,H,'#f0ffdf96',H*.009);
 sombraFinal(false);
 const fase=t*15.8,passada=Math.sin(fase),pulso=Math.abs(passada);
 const hero=uniformeFinal(capitao?0:d.slot,defesa);
 hero.face='joy';hero.cabeca=sentido*2;
 hero.legs=bothSides(s=>{
  const vai=passada*s,frente=Math.max(0,vai),tras=Math.max(0,-vai);
  const dobra=Math.max(0,s*Math.cos(fase));
  return {kx:sentido*(2+14*frente-7*tras)+s*3,ky:16-9*frente-2*dobra,
   fx:sentido*(14*vai-12*dobra)+s*4,fy:29-10*frente-8*tras-12*dobra}
 });
 const impulso=easeKeeper((t-.05)/.41);
 hero.arms=bothSides(s=>{
  const alto=s===sentido;
  if(defesa&&alto){
   const m=armPose(s,16,-9-11*impulso,20+1.5*passada,-16-23*impulso,true);
   m.indice=true;return m
  }
  if(defesa)return armPose(s,16+passada*2,-3+6*passada,18+passada*9,-8+13*passada,true);
  const abre=impulso*(capitao?1:.48+.52*easeKeeper((t-.64)/.78));
  return armPose(s,20,-6-10*abre+3*passada*s,31-10*abre,-4-25*abre+4*passada*s,true)
 });
 const ang=sentido*(.126-.082*z+.04*passada);
 const ponto=Math.max(...hero.legs.map(m=>Math.sin(ang)*m.fx+Math.cos(ang)*m.fy+4));
 const voo=h*(.074*pulso*pulso);
 for(let j=0;j<9;j++){
  const u=(j*.39+t*3.4)%1;
  const xx=x-sentido*h*(.11+.5*u),yy=y-h*(4*u*(1-u)*(.02+.016*(j%4)));
  box(xx,yy,Math.max(2,h*.026*(1-u)),h*.014,j%2?'#5bc725':'#d2f65f')
 }
 figure(x,y,h,hero,ang,voo+(ponto-33)*h/67);
 if(defesa&&t<.82){
  const m=hero.arms[sentido===1?1:0];
  const a=m.wx,b=m.wy-16,r=h/67;
  twinkle(x+(a*Math.cos(ang)-b*Math.sin(ang))*r,y-voo+(-ponto+a*Math.sin(ang)+b*Math.cos(ang))*r,h*.046*Math.sin(t*3.8))
 }
 confetti(t,38)
}

// A profundidade determina a ordem dos atletas. A fileira mais próxima dá
// as costas à câmera. O autor do gol e o goleiro ficam de frente, no fundo.
function rodaDoTitulo(d,t){
 const defesa=d.tipo==='defesa';
 const r=Math.min(W*.374,H*.316),cy=H*(defesa?.69:.675);
 const giro=.13*Math.sin(t*2.25)-.13,fecha=easeKeeper(t/.5);
 const elenco=Array.from({length:10},(_,i)=>i);
 if(!defesa){
  const heroi=d.tipo==='gol'?d.slot:0;
  if(heroi%11===10)elenco.unshift(-1);
  else{
   elenco.splice(heroi%11,1);elenco.unshift(heroi);elenco.push(-1)
  }
 }
 const linha=H*.40;
 gramadoFinal(linha,1.08+.08*fecha);
 line(0,linha+.043*H,W,linha+.043*H,'#ffffffa6',H*.004);
 oval(C,cy,r*1.29,r*.675,'#0b371d1f');
 ctx.strokeStyle='#f8ffcf9c';ctx.lineWidth=Math.max(2,r*.02);ctx.stroke();
 sombraFinal(false);
 const relogio=Math.max(0,t-.24);
 const volta=clamp(relogio/1.31,0,2),fase=volta%1;
 // Flexionam os joelhos, estendem os braços, soltam o goleiro e o recebem.
 const u=clamp((fase-.19)/.64),ar=4*u*(1-u);
 const forca=easeKeeper((fase-.035)/.16)-easeKeeper((fase-.81)/.18);
 const pico=Math.min(1.47*r,cy-Math.max(25,H*.057)-Math.min(W*.53,H*.49)*.106-.45*r);
 const altura=r*(.462+.25*forca)+ar*(pico-.712*r)*(volta<1?1:.84);
 const centroGK=C+.04*r*Math.sin(5*t);
 const grupo=elenco.map((slot,i)=>{
  const a=giro+2*Math.PI*i/elenco.length;
  const z=-Math.cos(a),lado=Math.sin(a);
  const x=C+lado*r*((defesa?.90:.884)+.21*(1-fecha));
  const y=cy+z*r*(defesa?.323:.559);
  const h=r*((defesa?.723:.808)+z*.079);
  const saltar=(relogio*1.85+i*.013)%1;
  const salto=clamp((saltar-.15)/.71);
  const pulo=defesa?0:h*.155*4*salto*(1-salto)*fecha;
  const dobra=defesa?1-forca:Math.max(0,1-Math.min(saltar,1-saltar)/.17)*fecha;
  const atleta=uniformeFinal(slot===-1?d.slot:slot,slot===-1);
  atleta.front=z<.1;
  if(atleta.front)atleta.face='joy';
  atleta.nod=defesa?-2*forca:Math.sin(t*14+i);
  atleta.cabeca=-Math.round(1.7*lado);
  atleta.legs=bothSides(s=>({
   kx:s*(7+4*dobra),ky:16-3*dobra,
   fx:s*(9+pulo/h*19),fy:29-6*dobra-(s*lado>0?pulo/h*36:0)
  }));
  atleta.arms=bothSides(s=>{
   if(!defesa){
    const alcanca=.76+.24*Math.abs(z);
    return armPose(s,15*alcanca,-15+2*dobra,23*alcanca,-11+6*lado*s,z<.36)
   }
   const levantar=Math.abs(lado)>.85?.72+.23*Math.sin(t*12+i):z>0?.6+.4*forca:forca;
   return armPose(s,15-lado*s*3,-6-13*levantar,16-lado*s*7,-11-24*levantar,true)
  });
  const ang=-lado*(.09+.035*Math.cos(t*8));
  const base=Math.max(...atleta.legs.map(m=>Math.sin(ang)*m.fx+Math.cos(ang)*m.fy+4));
  return {x,y,h,z,atleta,ang,lift:pulo+(base-33)*h/67}
 }).sort((a,b)=>a.y-b.y);
 function desenhar(j){figure(j.x,j.y,j.h,j.atleta,j.ang,j.lift)}
 if(defesa){
  for(const j of grupo)if(j.z<=0)desenhar(j);
  const gk=uniformeFinal(d.slot,true);
  gk.face='joy';gk.nod=-2;
  gk.arms=bothSides(s=>armPose(s,16,-6-10*ar,25,-6-19*ar+4*s,true));
  gk.legs=bothSides(s=>({kx:s*(6+5*ar),ky:14-4*ar,fx:s*(9+8*ar),fy:27+Math.sin(8*t)*s*5}));
  const a=-1.51+.28*ar+.085*Math.sin(t*6);
  // No celular deitado, a parábola se encurta para deixar o placar livre.
  athlete(false,centroGK,cy-altura,r*.78,a,0,0,null,null,gk);
  for(const j of grupo)if(j.z>0)desenhar(j);
 }else for(const j of grupo)desenhar(j);
 confetti(t+2,86)
}

function desolacao(d,t){
 const sofreu=d.tipo==='sofrido';
 const foco=easeKeeper(t/2.42);
 const linha=H*(sofreu?.48:.437);
 const y=H*(sofreu?.748:.812);
 gramadoFinal(linha,1.10+foco*.24);
 if(sofreu){
  const largura=Math.max(W*1.28,H*.87);
  const chao=linha+H*.082;
  ctx.save();ctx.translate(C,chao);ctx.scale(largura/G,largura/G);ctx.translate(-C,-B);
  net();ctx.restore();
  const raio=Math.min(W*.047,H*.045);
  const bx=C-d.lado*Math.min(W*.32,H*.468);
  oval(bx,chao+2,raio*1.3,raio*.27,'#050915af');
  football(bx,chao-raio,raio,.22)
 }
 line(0,linha+.081*H,W,linha+.081*H,'#cbe8f2b5',.006*H);
 box(0,0,W,H,'#02133343');sombraFinal(true);
 if(sofreu){
  goleiroCaido(d,t,y,Math.min(W*.766,H*.45)*(1+foco*.105));
  return
 }
 const h=Math.min(W*.664,H*.415)*(1+.127*foco);
 if(d.tristeza==='choro')return eliminated(career.player,t,C,y,h,true);
 const m=uniformeFinal(d.slot);
 const abaixa=easeKeeper((t-.08)/.84),respira=Math.sin(t*5)*.87;
 m.face='frustrado';m.baixo=abaixa>.44;m.nod=1+6*abaixa;m.chest=-3*abaixa+respira;
 m.look={tilt:-.14*abaixa};
 m.arms=bothSides(s=>armPose(s,13,1+2*abaixa,10,10+3*abaixa,true));
 if(d.tristeza==='rosto'){
  const cobre=easeKeeper((t-.38)/.58);
  const a=m.arms[0];
  a.ey-=6*cobre;a.wx+=9*cobre;a.wy-=29*cobre;
  a.ex-=2*cobre
 }else{
  for(const a of m.arms)a.wx*=1-.32*abaixa
 }
 const curvar=.078*abaixa;
 figure(C,y,h,m,curvar,h*.009*abaixa)
}
function goleiroCaido(d,t,y,h){
 const s=d.lado,baixo=easeKeeper((t-.18)/1.26);
 const m=uniformeFinal(d.slot,true);
 const choro=d.tristeza==='choro';
 const enxuga=choro?Math.sin(clamp((t-.78)/1.33)*Math.PI):0;
 const cobre=d.tristeza==='rosto'?easeKeeper((t-.37)/.57):enxuga;
 if(choro&&t>.62){m.face='cry';m.tears=Math.max(0,t-.74)*1000}
 else m.face='frustrado';
 m.nod=1+2*baixo;
 m.look={tilt:-s*(.41-.25*baixo)};
 // O cotovelo, a luva e a perna inferior ficam apoiados durante toda a
 // inclinação. Invertemos a rotação para achar cada contato no sprite.
 const ang=s*(1.12+.29*baixo+(choro?.018:.006)*Math.sin(t*16));
 const apoio=15.3-2.9*baixo;
 const contato=v=>(apoio-4-v*Math.cos(ang))/Math.sin(ang);
 m.arms=bothSides(a=>a===s
  ?{ex:contato(1),ey:1,wx:contato(-14),wy:-14,front:true}
  :armPose(-s,14,0,3+2*cobre,-4-14*cobre,true));
 m.legs=bothSides(a=>a===s
  ?{kx:contato(15),ky:15,fx:contato(29),fy:29}
  :{kx:-s*(10-3*baixo),ky:12,fx:contato(26)-s*(7-3*baixo),fy:26});
 oval(C,y,h*.55,h*.058,'#041020b3');
 athlete(false,C,y-h*apoio/67,h,ang,0,0,null,null,m)
}

// A cena do vice mantém o campeão ao fundo e o protagonista de costas,
// com dois companheiros em diferentes planos. Os três seguem a subida da taça.
function assistirTaca(d,t){
 const keeper=d.tipo==='sofrido';
 const base=keeper?0:d.slot%11;
 const f=easeKeeper(t/3.42),passo=easeKeeper((t-.5)/1.52);
 const cx=C-W*(.181-.032*f);
 const chao=H*.85;
 const h=Math.min(W*.485,H*.347)*(1.12-.12*f);
 const espera=(slot,principal=false)=>{
  const j=uniformeFinal(slot,principal&&keeper);
  j.front=false;j.captain=false;
  j.cabeca=principal?2:0;j.nod=(principal?3:2)+Math.sin(t*1.95+slot)*.83;
  j.chest=-2-Math.sin(t*2+slot);
  j.arms=bothSides(s=>principal?armPose(s,14,-.5,9,5):armPose(s,12,2,10,11));
  return j
 };
 const amigo=espera((base+1)%10);
 const x=cx-h*(.393+.021*(1-passo));
 amigo.arms[1]=armPose(1,16,-1-10*passo,11+14*passo,9-18*passo,true);
 const ombro=chao-h*.126-.01*h*Math.sin(2*t);
 figure(x,ombro,h*.8,amigo,.045,h*.009);
 const b=espera((base+2)%10);
 b.arms[0]=armPose(-1,17,-1,8,3);
 figure(C+W*(.393-.033*f),H*.798,h*.72,b,-.035,h*.006);
 const protagonista=espera(d.slot,true);
 figure(cx,chao,h,protagonista,-.027,h*.004);
 if(passo>.81){
  const px=cx-h*.118,py=chao-h*.605;
  ctx.save();ctx.globalAlpha=clamp((passo-.81)/.19);
  line(px-.065*h,py-.011*h,px,py,'#071124',h*.077);
  line(px-.065*h,py-.011*h,px,py,'#e09863',h*.047);ctx.restore()
 }
 const azul=ctx.createLinearGradient(0,H*.54,0,H*.95);
 azul.addColorStop(0,'#06153a00');azul.addColorStop(.8,'#010e2e50');azul.addColorStop(1,'#03071fba');
 box(0,.54*H,W,.46*H,azul)
}
const fogosFinal=document.createElement('canvas');
const palcoFinal=document.createElement('canvas');
palcoFinal.width=306;palcoFinal.height=132;
function levantarTaca(d,t,derrota){
 const time=derrota?foe:career.player;
 const pro=easeKeeper(t/2.25);
 const largura=derrota?Math.min(W*(.671-.053*pro),H*.894):Math.min(W*(.91+.068*pro),H*1.35);
 const x=derrota?C+W*.125:C;
 const chao=H*(derrota?.536:.778);
 const linha=derrota?.396*H:.46*H;
 gramadoFinal(linha,1.27-.12*pro);
 line(0,linha+.048*H,W,linha+.048*H,'#ffffff94',.004*H);
 sombraFinal(derrota);
 if(derrota)box(0,0,W,H,'#010e2860');
 const cores=['#fff6a8','#ffd21b','#fff',...sectorColor(time)];
 if(!reducedMotion){
  fireworks(fogosFinal,t,cores);
  ctx.save();ctx.globalAlpha=derrota?.42:.88;
  ctx.drawImage(fogosFinal,0,0,W,H*.61);ctx.restore()
 }

 const erguida=easeKeeper((t-.18)/.67);
 const altura=largura*132/306;
 const baseY=chao-altura*125/132;
 ctx.save();ctx.globalCompositeOperation='lighter';
 glow(x,chao-altura*.51,largura*.42,'#ffc3354d');
 for(const s of [-1,1]){
  const xx=x+s*largura*.419;
  const q=t%1.5;
  glow(xx,chao-altura*.21,largura*.131,'#ffa82760');
  for(let i=0;i<30;i++){
   const a=(q*1.6+i*.381)%1;
   const y=chao-(.25+.60*erguida)*altura*a*(1.5-.5*a)*(.44+.55*Math.sin(i*2)**2);
   const px=xx+largura*.068*a*Math.sin(i*33);
   box(px,y,1.6,1.5+(1-a)*4,i%3?'#ffcb52':'#fffae3')
  }
 }
 ctx.restore();
 victoryFrame(palcoFinal.getContext('2d'),time,t,cores,derrota);
 ctx.drawImage(palcoFinal,x-largura/2,baseY,largura,altura);
 if(derrota)assistirTaca(d,t);
 else confetti(t,83);
 const titulo=derrota?'VICE-CAMPEÃO':'É CAMPEÃO!';
 const tam=Math.min(W*(derrota?.064:.106),H*(derrota?.061:.098));
 const y=Math.min(H*.23,Math.max(H*.17,baseY-tam*.9));
 ctx.save();ctx.globalAlpha=easeKeeper((t-.38)/.48);
 textPixel(titulo,C,y,tam,derrota?'#e8efff':'#ffe335',Math.min(W*.88,H*1.08));
 ctx.restore()
}
