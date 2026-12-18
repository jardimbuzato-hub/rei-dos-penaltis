// O árbitro determina o placar. A animação escolhe uma única interpretação
// daquele resultado. A mesma descrição é reutilizada durante todo o replay.
function prepararLance(rnd=Math.random){
 const lateral=Math.abs(shotX-.5),dir=Math.sign(shotX-.5)||1;
 const fraca=leitura?.r.fraca??(!aula&&rnd()<(lateral<.25?.24:.14));
 const duracao=leitura?.r.voo??(fraca?520:435);
 const cpu=attacking&&!localGame();
 const alcance=distanciaDefesa(cpu);
 let tipo='livre';
 if(stayCenter){
  if(result==='save')tipo='bloqueio'
 }else if(result==='save'){
  if(shotY<.23&&lateral>.33)tipo='dedos';
  else if(fraca&&alcance<.87&&shotY<.92)tipo='encaixe';
  else if(shotY>.745&&lateral<.25&&rnd()<.48)tipo='pe';
  else if((lateral>.312||shotY<.24)&&rnd()<.21)tipo='trave';
  else if(alcance>.80||shotY<.16||lateral>.415)tipo='dedos';
  else tipo='espalma'
 }else if(result==='goal'&&!woodwork&&alcance<1.15&&rnd()<.68)tipo='raspao';
 const contato=tipo!=='livre'&&tipo!=='bloqueio';
 const mensagem={encaixe:'ENCAIXOU!',pe:'COM O PÉ!',dedos:'NA PONTA DOS DEDOS!',trave:'DEFESA E TRAVE!',raspao:'TOCOU E ENTROU!',espalma:'ESPALMOU!'}[tipo];
 return {tipo,dir,duracao,fraca,contato,mensagem,traves:shotY<.24&&lateral<.39}
}
// Posição do apoio no referencial da linha do gol, inclusive quando o corpo gira.
function apoioDaPose(rig){
 const sn=Math.sin(rig.angle),cs=Math.cos(rig.angle);
 let h=Math.max(10,Math.abs(sn)*10-cs*23,Math.abs(sn)*7-cs*34);
 for(const m of rig.parts){
  h=Math.max(h,m.fx*sn+m.fy*cs+4,m.kx*sn+m.ky*cs+4,m.ex*sn+m.ey*cs+4,m.wx*sn+m.wy*cs+6)
 }
 rig.support=h;
 return rig
}
function prepararPostura(fase,perfil,passos,flexao){
 const agitado=perfil==='Agitado',muralha=perfil==='Muralha';
 const ritmo=fase*(agitado?.012:.008);
 const apoio=Math.sin(ritmo);
 const rig=keeperRig(0,0,0,flexao+passos*Math.abs(apoio)*(agitado?.26:.12),0,0);
 for(let i=0;i<2;i++){
  const a=rig.parts[i],s=i?1:-1;
  const sobe=Math.max(0,apoio*s)*passos;
  a.fy-=sobe*(agitado?4:2.2);a.ky-=sobe*2;a.fx+=sobe*s*2;
  a.kx+=s*(1.5+flexao*1.6);
  a.wx+=s*(muralha?5:agitado?2:0)+apoio*passos*1.7;
  a.wy-=(muralha?5:1)+sobe*(agitado?5:2);
  a.ex+=s*(muralha?3:1.4);a.ey-=2;
 }
 return apoioDaPose(rig)
}
function keeperPose(flight,ms){
 const size=GH*.75,unit=size/67;
 const perfil=perfilNaMeta();
 if(leitura&&!flight&&(mode==='defend'||mode==='run'||mode==='fly'))return posicaoAntecipada();
 if(stayCenter&&['run','fly','result'].includes(mode)){
  const rig=keeperRig(0,0,0,0,0,0);
  rig.stationary=true;
  return {x:C,y:B-rig.support*unit,size,rig,stretch:0,clearance:0,recuperadoEm:0}
 }
 const desvio=plano.deslocamento||0;
 const finta=plano.tipo==='finta',erro=plano.tipo==='erro';
 const s=leitura?.escolha;
 const inicio=C+G*(s?.ms?(.047*(s.x*2-1)*easeKeeper(s.ms/150)):desvio);
 if(!flight){
  const q=gesturePose(),run=mode==='run'?clamp(elapsed/410):mode==='fly'?1:0;
  const passos=(1-easeKeeper(run/.72))*(reducedMotion?.24:1);
  const agitado=perfil==='Agitado';
  const amplitude={Agitado:.046,Frio:.010,Muralha:.017,Provocador:.024}[perfil];
  const balanco=amplitude*Math.sin(clock*(agitado?.0056:.0037))*passos;
  const desloca=erro?desvio:finta?desvio*easeKeeper((run-.18)/.68):0;
  const flexao=.32+.57*easeKeeper((run-.38)/.62)+(q?.bend||0);
  const rig=prepararPostura(clock,perfil,passos,flexao);
  if(q)animateGesture(rig,q);
  apoioDaPose(rig);
  const clearance=q?.lift||0;
  const x=C+(desloca+balanco*(1-(q?.fade||0)*.73))*G+(q?.shift||0)*unit;
  return {x,y:B-(rig.support+clearance)*unit,size,rig,stretch:0,clearance}
 }
 const [mx,my]=miraEfetiva();
 const tx=lance?.contato?shotX:mx,ty=lance?.contato?shotY:my;
 return mergulho(flight,ms,tx,ty,C,B,G,GH,inicio,mode==='result'&&career.decisao?.tipo==='sofrido',
  {tipo:lance?.tipo,tempo:s?(s.faixa==='tarde'?.11:s.faixa==='perfeito'?-.07:0):plano.tempo||0,perfil})
}
// Um ponto do esqueleto, em coordenadas de tela, serve tanto ao atleta
// quanto à bola. O pé, a ponta da luva e o meio das palmas são alvos distintos.
function pontoDeContato(rig,tipo,dir){
 const a=rig.parts[dir>0?1:0],b=rig.parts[dir>0?0:1];
 let x=a.wx,y=a.wy;
 if(tipo==='pe'){x=a.fx+dir*3;y=a.fy-1}
 else if(tipo==='encaixe'){x=(a.wx+b.wx)/2;y=(a.wy+b.wy)/2}
 else if(tipo==='dedos'||tipo==='raspao')y+=a.baixa?6:-6;
 const sn=Math.sin(rig.angle),cs=Math.cos(rig.angle);
 return [x*cs-y*sn,y*cs+x*sn]
}
function misturarPose(a,b,f){
 f=clamp(f);
 const parts=a.parts.map((orig,i)=>{
  const m={};
  for(const k of ['kx','ky','fx','fy','ex','ey','wx','wy'])m[k]=mix(orig[k],b.parts[i][k],f);
  for(const k of ['front','baixa'])m[k]=(f>.5?b: a).parts[i][k];
  return m
 });
 return apoioDaPose({angle:mix(a.angle,b.angle,f),parts})
}
function mergulho(flight,ms,tx,ty,C,B,G,GH,idle,ficaCaido=false,info={}){
 const size=GH*.75,unit=size/67,dx=tx-.5,dir=Math.sign(dx)||1;
 const pe=info.tipo==='pe',encaixe=info.tipo==='encaixe';
 const lado=pe?0:easeKeeper((Math.abs(dx)-.027)/.166);
 const baixo=easeKeeper((ty-.5)/.38),alto=easeKeeper((.56-ty)/.29);
 const alcance=mix(easeKeeper((.46-ty)/.24),1,lado);
 const ang=pe?-dir*.23:dir*lado*(.83+.86*ty);
 const impulso=prepararPostura(0,info.perfil,0,.89);
 const alvo=keeperRig(ang,alcance,0,baixo*(1-lado)*1.45,0,0);
 const guarda=prepararPostura(0,info.perfil,0,.32);
 const abaixa=baixo*(1-lado);
 for(let i=0;i<2;i++){
  const a=alvo.parts[i],s=i?1:-1;
  if(pe){
   if(s===dir){
    const estica=clamp(Math.abs(dx)/.13);
    a.kx=s*(7+6*estica);a.ky=12;a.fx=s*(10+15*estica);a.fy=26-estica*4+6*easeKeeper((ty-.76)/.14)
   }else{a.fx=s*9;a.fy=25;a.kx=s*11;a.ky=14}
   a.ex=s*16;a.ey=-6;a.wx=s*23;a.wy=s===dir?-15:0;
   continue
  }
  // Tração da perna de apoio, perna livre em extensão. O braço distante
  // fica um pouco atrás nas espalmadas com uma só mão.
  const lider=dir===s;
  a.fx=mix(a.fx,s*(lider?4:10),lado);a.fy=mix(a.fy,lider?32:27,lado);
  a.kx=mix(a.kx,s*(lider?4:9),lado);a.ky=mix(a.ky,lider?18:14,lado);
  a.ex=s*mix(14,11,alcance);a.ey=mix(-2+abaixa*7,-22,alcance);
  a.wx=s*mix(encaixe?5:10,encaixe?5:7,alcance);
  a.wy=mix(-6+abaixa*20,-39,alcance);
  if(!lider&&!encaixe){a.wx+=s*6*lado;a.wy+=lado*10;a.ey+=lado*5}
  a.front=alcance<.52;a.baixa=abaixa>.44
 }
 // Se a chuteira de apoio impede o alcance, flexiona o joelho e baixa a
 // luva no eixo vertical da tela. Evita puxar chutes rasteiros para cima.
 apoioDaPose(alvo);
 const sn=Math.sin(ang),cs=Math.cos(ang),alturaBola=(1-ty)*GH/unit;
 const falta=()=>Math.max(0,alvo.support-alturaBola-pontoDeContato(alvo,info.tipo,dir)[1]);
 if(!pe&&falta()>.1){
  const agacha=Math.min(10,falta()*.58);
  for(const m of alvo.parts){
   m.fy-=agacha*cs;m.ky-=agacha*.46*cs;
   m.fx-=agacha*sn*.55;m.kx-=agacha*sn*.42
  }
  apoioDaPose(alvo);
  const d=falta();
  for(const m of alvo.parts){
   const estender=encaixe||Math.sign(m.wx)===dir?d:0;
   m.wx+=estender*sn;m.wy+=estender*cs;
   m.ex+=estender*sn*.54;m.ey+=estender*cs*.52;
   if(estender>0&&m.wy>-14)m.front=true
  }
  apoioDaPose(alvo)
 }
 const [mx,my]=pontoDeContato(alvo,info.tipo,dir);
 const alvoX=C+dx*G-mx*unit;
 const alvoH=Math.max(alvo.support,(1-ty)*GH/unit+my);
 const t=clamp((flight-.084-(info.tempo||0))/(.916-(info.tempo||0)));
 const arranque=easeKeeper(t/.28);
 const estica=easeKeeper((t-.08)/.92);
 const salto=4*t*(1-t)*(pe?0:lado*(2+11*(1-ty))+alto*3);
 const chao=150+lado*72+Math.max(0,alvoH-alvo.support)*2.3;
 const queda=clamp(ms/chao);
 const rola=lado*(pe||ficaCaido||reducedMotion?0:1);
 const encolhe=easeKeeper((ms-chao*.65)/215);
 const giro=Math.sin(Math.PI*clamp((ms-chao*.72)/390))*rola;
 const levanta=ficaCaido?0:easeKeeper((ms-chao-145-rola*115)/336);
 const finaliza=ficaCaido?0:easeKeeper((ms-chao-240-rola*109)/356);
 const tempo=chao+596+rola*109;
 let rig;
 if(ms===0){
  const saltoRig=misturarPose(impulso,alvo,estica);
  // A perna de impulso se estende antes dos braços alcançarem a bola.
  for(const [i,a] of saltoRig.parts.entries()){
   const f=arranque*(1-estica);
   a.fy=mix(a.fy,31,f);a.ky=mix(a.ky,16,f);a.kx=mix(a.kx,i?7:-7,f)
  }
  rig=apoioDaPose(saltoRig)
 }else{
  // O ombro encontra a grama, os joelhos se fecham durante o rolamento,
  // depois a mão inferior serve de apoio para voltar à posição de guarda.
  const angChao=dir*lado*1.49;
  const angulo=mix(ang,angChao,easeKeeper(queda))+dir*.44*giro;
  const aterra=keeperRig(angulo,0,lado,.64,0,lado);
  for(let i=0;i<2;i++){
   const s=i?1:-1,m=aterra.parts[i];
   m.kx+=s*4*giro;m.ky-=7*giro;m.fy-=11*giro;m.fx-=s*3*giro;
   if(s===dir&&lado>.25){m.wx=dir*11;m.wy=-6;m.ex=dir*8;m.ey=-3}
   if(encaixe){m.wx=s*5;m.wy=-5;m.ey=-3;m.front=true}
  }
  rig=misturarPose(alvo,aterra,encolhe);
  rig.angle=angulo;
  const deJoelhos=keeperRig(dir*lado*.42,0,lado,1.04,0,0);
  for(const [i,m] of deJoelhos.parts.entries()){
   const s=i?1:-1;
   if(s===dir){m.ky=16;m.kx=s*9;m.fx=s*3;m.fy=18;m.wx=s*16;m.wy=13}
   if(encaixe){
    for(const parte of [m,guarda.parts[i]]){parte.wx=s*5;parte.wy=-5;parte.ey=-2;parte.front=true}
   }
  }
  rig=misturarPose(misturarPose(rig,deJoelhos,levanta),guarda,finaliza);
  rig.costas=!encaixe&&giro>.72;
  rig.largura=1-.25*giro
 }
 const progresso=t*(1.46-.46*t);
 const x=mix(idle,alvoX,progresso)+dir*unit*lado*(10*easeKeeper(ms/340)+6*encolhe-8*finaliza);
 const altura=ms>0?mix(alvoH,rig.support,queda**2):mix(impulso.support,alvoH,progresso)+salto;
 const clearance=queda===1?0:Math.max(0,altura-rig.support);
 if(estica>.46&&ms<chao)rig.expressao={esforco:true,tilt:0};
 return {x,y:B-(rig.support+clearance)*unit,size,rig,stretch:alcance*estica*(1-encolhe),clearance,recuperadoEm:tempo}
}
// A bola muda de trajetória só depois do contato. A âncora do rebote
// é a pose no impacto e não a posição atual das mãos em recuperação.
function bolaNaDefesa(pose,flight,inicial){
 const {tipo,dir,traves}=lance;
 const ms=mode==='result'?elapsed:0;
 const segura=tipo==='encaixe';
 const impacto=segura||ms===0?pose:keeperPose(1,0);
 const [u,v]=pontoDeContato(impacto.rig,tipo,dir);
 const x0=impacto.x+u*impacto.size/67,y0=impacto.y+v*impacto.size/67;
 const raio=.016*G;
 if(ms===0){
  const fim=easeKeeper((flight-.78)/.22);
  const x=mix(inicial.x,x0,fim),y=mix(inicial.y,y0,fim);
  return {...inicial,x,y}
 }
 if(segura)return {x:x0,y:y0,r:raio,ground:B};
 let x=x0,y=y0,r=raio,ground=B;
 if(tipo==='raspao'){
  const f=clamp(ms/680);
  x=mix(x0,clamp(x0+dir*G*.065,L+raio,L+G-raio),1-(1-f)**2);
  y=mix(y0,B-r,f**1.6)-Math.abs(Math.sin(f*Math.PI*2))*GH*.062;r*=1-.13*f
 }else if(tipo==='trave'){
  const posteX=traves?L+shotX*G:L+(dir>0?G-raio:raio);
  const posteY=traves?T+raio:clamp(y0-GH*.09,T+raio,B-raio);
  const f=clamp(ms/180),volta=clamp((ms-180)/575);
  x=mix(x0,posteX,f)-dir*G*.27*volta;
  ground+=H*.17*volta;r*=1+.66*volta;
  y=mix(y0,posteY,f)+volta**1.65*(ground-posteY-r)-Math.sin(volta*Math.PI)*GH*.16
 }else{
  const f=clamp(ms/610);
  const cima=tipo==='dedos'&&shotY<.54||tipo==='espalma'&&shotY<.37;
  if(cima){
   x+=dir*G*f*.23;y-=GH*(1.85*f-.65*f*f);r*=1-.52*f;
  }else{
   const saida=dir>0?W+G*.12:-G*.12;
   x=mix(x0,saida,f*(1.42-.42*f));ground+=f*H*.105;
   r*=1+.54*f;y=mix(y0,ground-r,f*f)-Math.sin(f*Math.PI)*GH*(tipo==='pe'?.14:.39)
  }
 }
 return {x,y,r,ground}
}
