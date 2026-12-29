// Poses em coordenadas locais do uniforme. Cada braço tem cotovelo e punho,
// cada perna tem joelho e pé. O ponto de contato com a grama é o pé de apoio.
const bothSides=fn=>[-1,1].map(fn);
function armPose(s,ex,ey,wx,wy,front=false){return {ex:ex*s,ey,wx:wx*s,wy,front}}
function deepBreath(){
 const forte=decisive||derby;
 const fase=clock*(forte?.00374:.00285);
 const ritmo=reducedMotion?0:1;
 const h=(.5-.5*Math.cos(fase))*(forte?2.05:1.58)*ritmo;
 const peso=.84*Math.sin(fase*.53)*ritmo;
 const pulso=.5*(1-Math.cos(fase-.56))*ritmo;
 return {chest:h,nod:-h*.52+.45*peso,ombroX:peso,cabeca:-.46*peso,
  look:{tilt:.034*peso},face:forte?'determinado':'foco',
  arms:bothSides(s=>{
   const a=armPose(s,12.45+.74*h+s*peso,-.72-h+s*peso*.44,
    11.58+1.45*pulso+s*peso,7.18-h+.46*pulso+s*peso*.64);
   a.direcao=Math.PI*.5+s*(.13-.11*pulso);
   return a
  })}
}
function figure(x,ground,h,act,angle=0,jump=0){
 const scale=h/67;
 oval(x,ground,h*.267,h*.042,'#041d36a1');
 ctx.save();ctx.translate(x,ground-33*scale-jump);

 athlete(false,0,0,h,angle,0,0,null,null,act);
 ctx.restore()
}
function walkingPlayer(team,slot,phase,front=false,run=false){
 const stride=Math.sin(phase),speed=run?1.55:1;
 const hip=-Math.abs(stride)*1.5*speed,ombroX=.91*stride*speed;
 const giro=.13*Math.sin(phase*.5+slot*1.3)+.069*stride;
 const oscilacao=Math.cos(phase-.36);
 return {team,slot,front,goalie:slot===10,kitGloves:slot===10,number:[10,9,7,11,8,5,6,2,3,4,1][slot%11],captain:slot===0,
  hip,ombroX,cabeca:-.42*ombroX,chest:.56*stride*stride,nod:.63*oscilacao,
  giroRosto:front?giro:(giro<0?-Math.PI:Math.PI)-giro,look:{tilt:-.024*stride},
  face:slot%3===0?'determinado':slot%3===1?'confianca':'foco',
  arms:bothSides(s=>{
   const puxa=-s*oscilacao;
   const vem=Math.max(0,puxa),vai=Math.max(0,-puxa);
   const sup=.51+.14*speed*stride*s+.08*vai;
   const inf=-.15-.67*vem*speed+.36*vai-(run?.4:0);
   const ex=8+8.9*Math.sin(sup),ey=hip-9+8.9*Math.cos(sup)-2.2*vem*speed;
   const braco=8.24-2.6*vem-1.65*vai;
   const a=armPose(s,ex,ey,ex+braco*Math.sin(inf),ey+braco*Math.cos(inf),front===(puxa>.08));
   a.ex+=ombroX;a.wx+=ombroX;
   a.direcao=Math.PI*.5-s*(inf+.16*stride*s);
   a.mao=run?'punho':'relaxada';
   return a
  }),
  legs:bothSides(s=>{
   const strideSide=s*stride*speed,lift=Math.max(0,s*Math.cos(phase));
   return {kx:s*(5.5+strideSide),ky:16-4*lift*speed,fx:s*(6-strideSide*2),fy:29-10*lift*speed}
  })}
}
function keeperReaction(pose,ms){
 if(reacaoGoleiro&&ms>=reacaoGoleiro.inicio){
  animarGoleiro(pose,reacaoGoleiro.nome,(ms-reacaoGoleiro.inicio)/tempoDoGestoGoleiro);
  return
 }
 if(stayCenter)return;
 const {rig,size}=pose;
 const unit=size/67;
 if(woodwork||result==='post'){
  // Após a bola desviar para dentro, a luva ainda tenta alcançá-la.
  const toward=Math.sign(shotX-.5)||1;
  const lunge=easeKeeper((ms-35)/230)*(1-easeKeeper((ms-480)/480));
  const lateral=Math.sign((L+G*shotX)-pose.x)||toward;
  const hand=rig.parts[lateral>0?1:0];
  const theta=rig.angle,cos=Math.cos(theta),sin=Math.sin(theta);
  const u=26*lateral,v=-15+23*clamp(ms/550);
  const ex=cos*u+sin*v,ey=-sin*u+cos*v;
  hand.ex=mix(hand.ex,ex*.68,lunge);hand.ey=mix(hand.ey,ey*.68-3,lunge);
  hand.wx=mix(hand.wx,ex,lunge);hand.wy=mix(hand.wy,ey,lunge);
  pose.x+=lateral*unit*6*lunge;
 }
}

function eliminated(team,t,x,y,h,final){
 const down=final?easeKeeper((t-.1)/.64):0;
 const sob=easeKeeper((t-.52)/.47);
 const tremor=Math.sin(t*23)*sob;
 const hip=down*13+tremor*.85;
 const act={team,slot:jersey,front:true,face:sob>.18?'cry':'',tears:Math.max(0,t-.78)*1000,
  hip,nod:3+sob*3,arms:bothSides(s=>armPose(s,13+3*sob,hip-1,12-4*sob,hip+6-12*sob+tremor,true)),
  legs:bothSides(s=>({kx:s*(6+down*3),ky:16+down*13,fx:s*(9+down*6),fy:29-5*down}))};
 // Leva uma mão ao rosto para enxugar as lágrimas.
 const wipe=Math.sin(clamp((t-1.38)/1.05)*Math.PI);
 act.arms[0].wy-=wipe*12;act.arms[0].wx+=wipe*2;
 figure(x,y,h,act,-.04+Math.sin(t*6)*.023*sob)
}
function drawDecision(){
 const winner=won(career.kicks);
 if(winner===-1)return;
 if(titleGame())return desenharFinal(career.decisao);
 const t=reducedMotion?2.2:elapsed/1000;
 const score=career.kicks.map(row=>row.filter(Boolean).length);
 paintArena();
 line(0,horizon+.08*H,W,horizon+.08*H,'#fffddbbb',H*.005);
 const shade=ctx.createLinearGradient(0,0,0,H);
 shade.addColorStop(0,'#04092699');shade.addColorStop(.65,'#0615324c');shade.addColorStop(1,'#040926a6');
 box(0,0,W,H,shade);
 eliminated(career.player,t,C,H*.84,Math.min(W*.71,H*.403),false);
 const h=Math.min(H*.088,W*.095);
 textPixel(gameType==='invencivel'?'INVENCÍVEL':phaseNames[career.stage],C,H*.094,h*.48,'#fff',.63*W);
 textPixel(gameType==='copa'?'ELIMINADO':'FIM DA SEQUÊNCIA',C,H*.094+h*.92,h,'#ffd8ba',W*.94);
 const w=Math.min(W*.72,H*.83),sy=H*.094+h*1.98;
 box(C-w*.5,sy-h*.42,w,h*.85,'#06152aeb');
 textPixel(tagOf(career.player)+'  '+score.join(' × ')+'  '+tagOf(foe),C,sy,h*.55,'#fff',w*.92,false)
}
