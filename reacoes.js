// Poses em coordenadas locais do uniforme. Cada braço tem cotovelo e punho,
// cada perna tem joelho e pé. O ponto de contato com a grama é o pé de apoio.
const bothSides=fn=>[-1,1].map(fn);
function armPose(s,ex,ey,wx,wy,front=false){return {ex:ex*s,ey,wx:wx*s,wy,front}}
function deepBreath(){
 const phase=(clock%1670)/1670,inhale=Math.sin(Math.PI*phase)**2;
 const h=reducedMotion?0:inhale*(decisive?3:2.1);
 return {chest:h,nod:-h*.47,arms:bothSides(s=>armPose(s,13+h,-1-h,12+h*.7,6-h))}
}
function detailsPlayer(act,skin,y,sy){
 const face=genteNova?null:act.face;
 if(act.captain&&!genteNova){px(-15,sy+4,7,3,'#ffcf27');px(-15,sy+4,7,1,'#ffffb2')}
 if(face==='joy'){
  p.save();p.translate(Math.round(act.cabeca||0),0);
  for(let s of [-1,1]){
   px(4*s-2,y-8,4,4,skin);px(4*s-2,y-7,4,2,ink);px(4*s-1,y-8,2,2,ink);
   px(5*s-1,y-5,2,1,'#ed6148')
  }
  px(-4,y-3,8,3,ink);px(-3,y-2,6,4,ink);px(-3,y-3,6,1,'#fff');px(-2,y,4,1,'#ee5b63')
  p.restore()
 }else if(face==='frustrado'||face==='susto'){
  const x=Math.round(act.cabeca||0);
  px(x-3,y-2,6,3,skin);
  if(face==='susto'){
   px(x-2,y-3,4,4,ink);px(x-1,y-1,2,1,'#ed7257')
  }else{
   for(const s of [-1,1]){
    px(x+4*s-2,y-8,4,4,skin);px(x+4*s-2,y-6,4,1,ink)
   }
   if(act.baixo){
    px(x-7,y-11,14,5,'#25122f50');px(x-7,y-11,14,2,ink)
   }
   px(x-3,y-2,6,1,ink);px(x-4,y-1,2,1,ink);px(x+2,y-1,2,1,ink)
  }
 }else if(face==='cry'){
  for(const s of [-1,1]){
   px(s*4-3,y-9,6,6,skin);
   px(s*4-2,y-6,4,2,ink);px(s*5-1,y-5,2,2,ink);
   px(2*s-1,y-10,3,2,ink);px(5*s-1,y-9,3,2,ink);
   if(act.tears>0){
    const f=(act.tears/670+(s===1?.46:0))%1,x=s*5;
    const stream=Math.floor(2+Math.min(1,act.tears/350)*4);
    px(x-1,y-4,2,stream,'#62c8ff');px(x-1,y-4,1,3,'#e7fcff');
    if(act.tears>300){
     const drop=y+1+Math.floor(f*f*18);
     px(x-1,drop,2,4,'#168cdb');px(x-2,drop+1,4,2,'#67dcff');px(x-1,drop+1,1,1,'#fff')
    }
   }
  }
  px(-4,y-1,8,2,skin);px(-3,y-2,6,3,ink);px(-4,y-1,8,2,ink);px(-2,y,4,1,'#ef5771')
 }
 if(act.arms)for(const arm of act.arms){
  if(!arm.front)continue;
  if(act.kitGloves){
   limb(arm.ex,arm.ey,arm.wx,arm.wy,4.6,kitGoleiro(act.team).a);
   continue
  }
  limb(arm.ex,arm.ey,arm.wx,arm.wy,4.6,skin);
  px(arm.wx-3,arm.wy-3,6,6,ink);px(arm.wx-2,arm.wy-2,4,4,skin);
  px(arm.wx-2,arm.wy-2,3,1,'#ffd7a578')
 }
 if(act.arms)detalhesDoGesto(act,skin);
 if(act.kitGloves)for(const arm of act.arms){
  if(arm.indice){
   px(arm.wx-2,arm.wy-14,5,14,ink);px(arm.wx-1,arm.wy-13,3,13,'#fff');
   px(arm.wx,arm.wy-9,2,1,'#7bbee9')
  }
  paintGlove(arm)
 }
}
function figure(x,ground,h,act,angle=0,jump=0){
 const scale=h/67;
 oval(x,ground,h*.267,h*.042,'#041d36a1');
 ctx.save();ctx.translate(x,ground-33*scale-jump);
 if(act.turn)ctx.scale(act.turn,1);
 athlete(false,0,0,h,angle,0,0,null,null,act);
 ctx.restore()
}
function walkingPlayer(team,slot,phase,front=false,run=false){
 const stride=Math.sin(phase),speed=run?1.55:1;
 return {team,slot,front,goalie:slot===10,kitGloves:slot===10,number:[10,9,7,11,8,5,6,2,3,4,1][slot%11],captain:slot===0,
  hip:-Math.abs(stride)*1.5*speed,
  arms:bothSides(s=>{
   const swing=s*stride*speed;
   return armPose(s,13+swing,-2-2*swing,12-4*swing,6-6*swing-(run?5:0),swing>.28)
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
