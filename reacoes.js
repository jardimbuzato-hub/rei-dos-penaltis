// Poses em coordenadas locais do uniforme. Cada braço tem cotovelo e punho,
// cada perna tem joelho e pé. O ponto de contato com a grama é o pé de apoio.
const bothSides=fn=>[-1,1].map(fn);
function armPose(s,ex,ey,wx,wy,front=false){return {ex:ex*s,ey,wx:wx*s,wy,front}}
function deepBreath(){
 const phase=(clock%1670)/1670,inhale=Math.sin(Math.PI*phase)**2;
 const h=reducedMotion?0:inhale*(decisive?3:2.1);
 return {chest:h,nod:-h*.47,arms:bothSides(s=>armPose(s,13+h,-1-h,12+h*.7,6-h))}
}
function detailsPlayer(act,skin,y,sy,a,b){
 const {face}=act;
 if(act.captain){px(-15,sy+4,7,3,'#ffcf27');px(-15,sy+4,7,1,'#ffffb2')}
 if(face==='joy'){
  for(let s of [-1,1]){
   px(4*s-2,y-8,4,4,skin);px(4*s-2,y-7,4,2,ink);px(4*s-1,y-8,2,2,ink);
   px(5*s-1,y-5,2,1,'#ed6148')
  }
  px(-4,y-3,8,3,ink);px(-3,y-2,6,4,ink);px(-3,y-3,6,1,'#fff');px(-2,y,4,1,'#ee5b63')
 }else if(face==='kiss'){
  px(-3,y-3,7,3,skin);px(2,y-2,3,2,ink);
  for(let s of [-1,1]){px(4*s-2,y-8,4,4,skin);px(4*s-2,y-6,4,1,ink)}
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
  limb(arm.ex,arm.ey,arm.wx,arm.wy,4.6,skin);
  px(arm.wx-3,arm.wy-3,6,6,ink);px(arm.wx-2,arm.wy-2,4,4,skin);
  px(arm.wx-2,arm.wy-2,3,1,'#ffd7a578')
 }
 if(act.badge){
  // O cobrador ergue o escudo até a boca.
  const y0=Math.round(sy+4-act.badge*5);
  poly([-3,sy+6,2,y0-3,7,y0-2,11,sy+7],a,1.5);
  px(2,y0-3,6,6,ink);px(3,y0-2,4,4,b);px(4,y0-1,2,3,a);
  px(3,y0-3,3,1,'#fff8ac')
 }
 if(act.kitGloves)for(const arm of act.arms)paintGlove(arm)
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
 return {team,slot,front,number:[10,9,7,11,8,5,6,2,3,4,1][slot%11],captain:slot===0,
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
function shotReaction(x,ground,h){
 const t=elapsed-185,goal=result==='goal';
 const lift=easeKeeper(t/390);
 const bob=Math.sin(t*.012);
 const status=goal?{front:t>132,turn:Math.max(.45,Math.abs(Math.cos(Math.PI*clamp(t/270)))),
  chest:lift,face:t>530?'kiss':t>140?'joy':'',badge:easeKeeper((t-280)/340),nod:lift*6,
  arms:bothSides(s=>s===1?armPose(s,14,-2-lift*2,12-5*lift,6-14*lift,true):
    armPose(s,14,-2-lift*3,12-11*lift,6-12*lift,true))}:
  {hip:lift*2,nod:lift*3,arms:bothSides(s=>armPose(s,14+lift*6,-1-16*lift,12-5*lift,6-32*lift,true))};
 figure(x+(goal?lift*h*.09:0),ground,h,status,goal?.03*bob:-.035*lift)
}
function keeperReaction(pose,ms){
 if(stayCenter&&result!=='save')return;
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
 }else if(result==='save'&&ms>985){
  const t=ms-985,q=easeKeeper(t/250),kick=clamp((t-175)/405);
  const air=4*kick*(1-kick);
  rig.cheer=q>.4;
  for(const [j,a] of rig.parts.entries()){
   const s=j===0?-1:1,h=Math.sin(2*Math.PI*t/455+s)*3;
   a.ex=mix(a.ex,s*17,q);a.ey=mix(a.ey,-17+h,q);
   a.wx=mix(a.wx,s*17,q);a.wy=mix(a.wy,-30+h,q);
   a.fx+=s*air*2;a.fy-=air*4
  }
  pose.y-=air*unit*6;pose.clearance+=air*6
 }
}

// Na final o herói é o último jogador do time campeão a marcar.
// Se o lance final foi uma defesa, o goleiro chega junto e também celebra.
function embrace(winner,team,t,x,floor,h){
 const scores=career.kicks[winner];
 const index=Math.max(0,scores.lastIndexOf(true));
 const n=(team===SPECIAL?[7,10,9,11,8,5,6,2,3,4,1]:[10,9,7,11,8,5,6,2,3,4,1])[index%11];
 const at=easeKeeper((t-.12)/1.53);
 const groupJump=Math.max(0,Math.sin(Math.max(0,t-1.64)*7))*h*.052*at;
 const hero={team,slot:index,number:n,front:true,face:'joy',captain:true,
  arms:bothSides(s=>armPose(s,16,-16+at*5,21+at*5,-30+at*19))};
 function colleague(side,j){
  const a=easeKeeper((t-.11*j)/1.46),beat=t*16+side+j*2;
  const shift=(1-a)*(W*.58+h*.32)+h*(.298+j*.254)*a;
  const dx=side*shift;
  const runner=walkingPlayer(team,j*2+(side<0?2:3),beat,true,true);
  if(runner.number===n)runner.number=4;
  if(j===1&&side===1&&result==='save'){runner.number=1;runner.kitGloves=true;runner.goalie=true}
  runner.face='joy';
  for(let l=0;l<2;l++){
   const s=l?1:-1,outward=s===side;
   const arm=runner.arms[l],pose=outward&&j===1?armPose(s,16,-18,21,-29+3*Math.sin(beat*.48)):armPose(s,16,-14,24,-12,true);
   for(const key of ['ex','ey','wx','wy'])arm[key]=mix(arm[key],pose[key],a);
   if(a>.8)arm.front=!outward
  }
  if(a>.79)runner.legs=null;
  figure(x+dx,floor-(j?.11:.025)*h,h*(j?.846:.962),runner,-side*(.18-.055*a),groupJump*(1+j*.12))
 }
 for(const j of [1,0])for(const s of [-1,1])colleague(s,j);
 figure(x,floor,h,hero,Math.sin(t*6)*.046,groupJump);
 if(at>.92){
  // Mãos dos companheiros sobre os ombros do autor do gol.
  for(const s of [-1,1]){
   const px=x+s*h*.137,py=floor-h*.66-groupJump;
   line(px+s*h*.055,py+h*.018,px,py,'#07142d',h*.096);
   line(px+s*h*.053,py+h*.018,px,py,s===1?'#f4a66d':'#9f5d3c',h*.067)
  }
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
 const final=titleGame(),t=reducedMotion?2.2:elapsed/1000;
 const wonCup=final&&winner===0;
 const score=career.kicks.map(row=>row.filter(Boolean).length);
 paintArena();
 line(0,horizon+.08*H,W,horizon+.08*H,'#fffddbbb',H*.005);
 const mainSize=Math.min(W*.6,H*.377);
 const focus=wonCup?C:C+Math.min(W*.15,H*.19);
 if(wonCup){
  embrace(0,career.player,t,C,H*.839,mainSize);
  confetti(t,118)
 }else{
  if(final)embrace(1,foe,t,C-Math.min(W*.24,H*.36),horizon+H*.132,Math.min(W*.182,H*.16));
  const shade=ctx.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#04092699');shade.addColorStop(.65,'#0615324c');shade.addColorStop(1,'#040926a6');
  box(0,0,W,H,shade);
  eliminated(career.player,t,final?focus:C,H*.84,Math.min(W*.71,H*.403),final)
 }
 const h=Math.min(H*.088,W*.095);
 const tag=wonCup?'É CAMPEÃO!':final?'VICE-CAMPEÃO':gameType==='copa'?'ELIMINADO':'FIM DA SEQUÊNCIA';
 textPixel(final?'GRANDE FINAL':gameType==='invencivel'?'INVENCÍVEL':phaseNames[career.stage],C,H*.094,h*.48,'#fff',.63*W);
 textPixel(tag,C,H*.094+h*.92,h,wonCup?'#ffe343':'#ffd8ba',W*.94);
 const w=Math.min(W*.72,H*.83),sy=H*.094+h*1.98;
 box(C-w*.5,sy-h*.42,w,h*.85,'#06152aeb');
 textPixel(tagOf(career.player)+'  '+score.join(' × ')+'  '+tagOf(foe),C,sy,h*.55,'#fff',w*.92,false)
}
