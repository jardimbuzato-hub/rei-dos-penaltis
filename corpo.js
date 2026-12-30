// A mesma projeção orienta o desenho e o apoio no gramado.
function joelhoNoGiro(x,c,s,lado){return x*c+s*3.5+lado*2.4*Math.abs(s)}
function tornozeloNoGiro(x,c,s,lado){return x*c+lado*4.6*Math.abs(s)-s*.7}
function athlete(isGK,x,y,size,angle,move,follow,rig=null,placing=null,act=null,destino=ctx){
 if(isGK&&!act&&rig?.gesture)act=rig.gesture;
 const id=act?.team??(isGK?(attacking?foe:career.player):(attacking?career.player:foe));
 let [name,abbr,a,b,c,style]=teams[id];a='#'+a;b='#'+b;c='#'+c;
 let styleID=(id+(act?.slot??jersey))%4;
 let skin=['#ec925a','#a95836','#75402d','#f3ad7d'][styleID],hair=['#372036','#20182d','#20182d','#d9963e'][styleID];
 let shorts=a==='#ffffff'?b:b==='#ffffff'?b:'#131932';
 if(id===15)shorts='#ffffff';
 const kit=isGK||act?.goalie?kitGoleiro(id,act?.oponente):null;
 const special=id===SPECIAL&&!kit;
 if(special)shorts='#081c47';
 let socks=attacking||!isGK?a:b;
 if(id===BRAZIL){shorts=c;socks='#ffffff'}
 if(kit){
  ({a,b,skin,hair}=kit);style='g';socks=a;shorts=ink
 }
 const identidade=genteNova?perfilAtleta(id,act?.slot??jersey??0,kit):null;
 if(identidade)({skin,hair}=identidade);
 const idle=rig?rig.gesture?.bob||0:act?0:Math.sin(clock*.005)*1.15*(1-move);
 p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,112,112);p.translate(56,56);
 const crouch=placing?.crouch||0;
 let hy=Math.round(4+idle*(1-crouch)+14*crouch),sy=hy-15+Math.round(4*crouch);
 if(act){hy=4+Math.round(act.hip||0);sy=hy-15-Math.round(act.chest||0)}
 let stride=Math.sin(move*7)*Math.sin(move*3.14159);
 const ombroX=act?.ombroX||0,roda=Number.isFinite(act?.giroCorpo);
 const frente=roda?Math.cos(act.giroCorpo)>0:isGK?!(act?.costas||rig?.costas):!!act?.front;
 const torso=roda?act.giroCorpo:0,bacia=act?.giroQuadril??torso;
 const ct=Math.cos(torso),st=Math.sin(torso),perfil=Math.abs(st);
 const cp=Math.cos(bacia),sp=Math.sin(bacia);
 // Visto de lado o quadril afunila, mas a canela e a mão mantêm o volume.
 const perto=Math.abs(sp)>.04?-Math.sign(sp):act?.peDeChute||1;
 const bota=isGK?'#ffdf22':special?'white':(identidade?.calcado??'#fc5731');
 for(let i=0;i<2;i++){
  const s=i?perto:-perto;
  const leg=(rig?.parts??act?.legs)?.[s<0?0:1];
  let kx=leg?leg.kx:s*(6+stride*2+crouch*5)+follow*3;
  const ky=leg?leg.ky:hy+12-Math.max(0,s*stride)*6-(s===1?follow*9+crouch*11:crouch*3);
  let fx=leg?leg.fx:s*(8-stride*2+crouch*4)+follow*(s===1?11:0);
  const fy=leg?leg.fy:29-Math.max(0,stride*s)*12-(s===1?follow*19:0);
  if(roda){
   kx=joelhoNoGiro(kx,cp,sp,s);
   fx=tornozeloNoGiro(fx,cp,sp,s);
  }
  const raiz=s*4*cp;
  limb(raiz,hy,kx,ky,6,skin);
  limb(kx,ky,fx,fy,5,socks);
  // A barra do meião fica perpendicular à canela inclusive no mergulho.
  p.save();p.translate(kx,ky);p.rotate(Math.atan2(kx-fx,fy-ky));
  px(-3,-1,6,2,kit?ink:b);px(-2,1,4,1,'#ffffff75');
  if(special)px(-3,4,6,1,b);p.restore();
  if(leg?.plantado!=null)chuteiraCobrador(fx,fy,s,leg,bota);
  else{
   const ponta=s*cp+sp;
   p.save();p.translate(Math.round(fx),Math.round(fy));p.scale(ponta<0?-1:1,1);
   const end=3+Math.round(3*Math.min(1,Math.abs(ponta)));
   poly([-3,-2,2,-2,end,0,end,3,-3,3],ink,1.65);
   px(-2,0,end+1,2,bota);px(-1,-1,2,1,'#ffffffbb');px(-3,2,end+3,1,'#e4ebff');
   p.restore()
  }
  limb(raiz,hy-1,mix(raiz,kx,.54),mix(hy,ky,.52),8,shorts);
  if(i===0&&Math.abs(sp)>.38){limb(raiz,hy,mix(raiz,kx,.54),mix(hy,ky,.52),7,'#08103325')}
 }
 const ancho=Math.round(8-2.2*Math.abs(sp));
 p.save();p.translate(0,hy);if(act?.quadril)p.rotate(act.quadril*.25);
 px(-ancho,-2,ancho*2,7,shorts);px(-ancho,0,ancho*2,2,'#06072955');
 px(-ancho+1,2,1,3,'#ffffff38');p.restore();
 const luva=isGK||act?.kitGloves;
 const primeiroPlano=perfil>.44?-Math.sign(st):0;
 const bracos=rig?.parts??act?.arms;
 function projetar(s){
  const aponta=placing&&s===(placing.lado??1);
  const arm=bracos?.[s<0?0:1]??{ex:s*(13+follow*3),ey:sy+11-stride*s*3-follow*6,
    wx:aponta?placing.x:s*(12+stride*s*2+follow*11),wy:aponta?placing.y:sy+18-stride*s*3-follow*12};
  if(!roda||ct>.9999)return arm;
  const ex=ombroX+ct*(arm.ex-ombroX)-st*4+s*perfil*2;
  const wx=ombroX+ct*(arm.wx-ombroX)+st*2.9+s*perfil*4.8;
  const ey=arm.ey-s*st*.9,wy=arm.wy-s*st-1.8*perfil;
  const direcao=Number.isFinite(arm.direcao)?Math.atan2(Math.sin(arm.direcao),ct*Math.cos(arm.direcao)+st*perfil*.76):undefined;
  return {...arm,ex,ey,wx,wy,direcao}
 }
 const esq=projetar(-1),dir=projetar(1);
 function antebraco(arm,s){
  limb(arm.ex,arm.ey,arm.wx,arm.wy,luva?4.8:4.4,luva?a:skin);
  maoPixel(arm,s,skin,!frente,luva)
 }
 function manga(arm,s){
  const ax=s*8*ct+ombroX,ay=sy+2-s*st;
  limb(ax,ay,arm.ex,arm.ey,6,a);
  if(act?.captain&&s===-1){
   p.save();p.translate(mix(ax,arm.ex,.64),mix(ay,arm.ey,.64));p.rotate(Math.atan2(ay-arm.ey,ax-arm.ex));
   px(-1,-3,3,6,'#ffc124');px(-1,-2,3,1,'#fff593');p.restore()
  }
  if(!arm.front)antebraco(arm,s)
 }
 if(primeiroPlano!==-1)manga(esq,-1);
 if(primeiroPlano!==1)manga(dir,1);
 // A estampa acompanha a costura. O número desaparece por trás da lateral.
 p.save();
 const shear=ombroX/(sy-hy-1);
 p.transform(1-.31*perfil,0,shear,1,-shear*(hy+1),0);
 const ombro=identidade?.ombro??10;
 poly([-ombro,sy,-5,sy-2,5,sy-2,ombro,sy,8,hy+1,-8,hy+1],a,2.5);
 p.clip();
 if(style==='h'||style==='b'){px(-10,sy+3,20,4,b);px(-10,sy+(style==='h'?11:7),20,4,style==='b'?c:b)}
 if(style==='v'){for(let k=-2;k<=2;k++){const vx=k*7-2+st*4;px(vx,sy,4,hy-sy+1,b);if(c==='#ffffff'&&!special)px(vx+4,sy,1,hy-sy,c)}}
 if(style==='d')poly([-8,sy,-4,sy-1,9,hy-3,8,hy+1,5,hy+1,-9,sy+4],b);
 if(kit&&frente)desenhoCamisa(kit,sy);
 px(-10,hy-2,20,3,'#01173b47');px(6,sy,3,17,'#02154647');px(-9,sy,3,15,'#ffffff35');
 px(-4+st*2,sy-2,8,3,special?'white':b);
 if(special){px(-9,sy,4,1,'white');px(5,sy,4,1,'white')}
 if(frente){
  if(ct>.16){
   p.translate(5*st-(act?.beijo||0)*2,0);
   p.scale(.21+.79*ct,1);
   escudoNoPeito(id,sy+3-Math.round(4*(act?.beijo||0)))
  }
 }
 p.restore();
 const neck=sy-4+crouch*5+Math.round(clamp((act?.nod||0)*.48,-1,2));
 // Estampar fora do recorte e da deformação das faixas, antes dos braços e da cabeça.
 if(!frente&&(!roda||ct<-.17)){
  const n=act?.number??(kit?1:numeroCamisa(id,act?.slot??jersey));
  p.save();p.imageSmoothingEnabled=false;
  kitNumber(n,id,!!kit,hy,sy,neck,shear,ct,st);
  p.restore()
 }
 if(primeiroPlano)manga(primeiroPlano<0?esq:dir,primeiroPlano);
 if(kit)sujarKit(id,sy,hy,rig,act);
 const headX=ombroX+Math.round(act?.cabeca||0);
 limb(ombroX,sy-1,headX,neck,5.7,skin);
 p.save();p.translate(headX,0);
 const q=rig?.gesture??act?.look??rig?.expressao;
 if(identidade)retrato(frente,neck,identidade,q,act,isGK);else head(frente,neck,skin,hair,styleID,q,kit);
 p.restore();
 if(isGK){
  if(rig.reacao)detalhesGoleiro(rig,a);
  else keeperDetails(rig,a)
 }else{
  if(esq.front)antebraco(esq,-1);
  if(dir.front)antebraco(dir,1);
  if(act?.gesto)detalhesDoGesto(act,skin)
 }
 destino.save();destino.translate(x,y);destino.rotate(angle);destino.scale((act?.largura??rig?.largura??1)*size/67,size/67);
 destino.imageSmoothingEnabled=false;destino.drawImage(sprite,-56,-56);destino.restore()
}

// A pose armazenada é a última do mesmo lance, inclusive quando há replay.
// Antes do giro, os índices de esquerda e direita estão invertidos na tela.
let fimDaBatida=null;
function transicaoDoChute(pose,ms){
 if(ms>=155||!fimDaBatida)return pose;
 const {act,dx,inclina,raio}=fimDaBatida,t=easeKeeper(ms/155);
 pose.x=mix(dx+act.peDeChute*(raio+eixoCobrador),pose.x,t);
 pose.angulo=mix(inclina,pose.angulo,t);
 for(const chave of ['hip','chest','nod','cabeca','ombroX'])pose[chave]=mix(act[chave]||0,pose[chave]||0,t);
 for(let i=0;i<2;i++){
  const a=pose.arms[i],l=pose.legs[i],b=act.arms[1-i],m=act.legs[1-i];
  a.ex=mix(2*act.ombroX-b.ex,a.ex,t);a.wx=mix(2*act.ombroX-b.wx,a.wx,t);
  a.ey=mix(b.ey,a.ey,t);a.wy=mix(b.wy,a.wy,t);
  l.kx=mix(-m.kx,l.kx,t);l.fx=mix(-m.fx,l.fx,t);
  l.ky=mix(m.ky,l.ky,t);l.fy=mix(m.fy,l.fy,t)
 }
 return pose
}
function reunirEquipe(x,ground,h,pose){
 const u=pose.faseGesto,un=h/67,id=pose.team??(attacking?career.player:foe);
 const chega=easeKeeper((u-.033)/.37),abraco=easeKeeper((u-.22)/.21)*(1-easeKeeper((u-.74)/.24));
 for(let s=-1;s<=1;s+=2){
  const lado=s<0?0:1,slot=((pose.slot??jersey??0)+2+lado)%10;
  const fase=u*29+lado*.9,passos=(1-chega),pulo=pose.salto*(.9+.11*lado);
  const ator=walkingPlayer(id,slot,fase,true,true);
  ator.giroRosto=-s*(.5+passos*.67+.12*Math.sin(u*14));ator.giroCorpo=-s*(.34+.7*passos);
  ator.giroQuadril=-s*(.17+.72*passos);ator.face=u<.43?'alegria':'euforia';
  ator.hip*=passos;ator.faseGesto=u;ator.chest=.9*abraco;
  for(let i=0;i<2;i++){
   const l=ator.legs[i],a=ator.arms[i],k=i?1:-1,fora=k===s;
   l.ky=mix(16,l.ky,passos);l.fy=mix(29,l.fy,passos);
   l.kx=mix(k*6,l.kx,passos);l.fx=mix(k*8,l.fx,passos);
   a.ex=mix(a.ex,k*(fora?16:17),abraco);a.ey=mix(a.ey,fora?-16:-12,abraco);
   a.wx=mix(a.wx,k*(fora?17:25),abraco);a.wy=mix(a.wy,fora?-24-pulo:-11,abraco);
   a.front=false;a.direcao=Math.atan2(a.wy-a.ey,a.wx-a.ex);a.mao=fora?'punho':'aberta'
  }
  const pos=mix(lado?W+h*.5:-h*.5,x+s*un*(32+2*(1-abraco)),chega);
  figure(pos,ground-un*(Math.min(12,3.5+passos*14)),h*.94,ator,-s*.055*abraco,(pulo+Math.abs(Math.sin(fase))*2*passos)*un)
 }
}
