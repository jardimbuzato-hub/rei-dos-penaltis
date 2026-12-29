// A colisão com as pernas é avaliada antes do registro do placar.
function prepararLance(rnd=Math.random){
 const lateral=Math.abs(shotX-.5),dir=Math.sign(shotX-.5)||1;
 const fraca=leitura?.r.fraca??batidaManualAtual?.fraca??(!aula&&rnd()<(lateral<.25?.24:.14));
 const duracao=leitura?.r.voo??batidaManualAtual?.duracao??(fraca?520:435);
 const cpu=attacking&&!localGame();
 const alcance=distanciaDefesa(cpu);
 let tipo='livre';
 if(stayCenter){
  if(result==='save')tipo='bloqueio'
 }else if(result==='save'){
  if(shotY<.23&&lateral>.33)tipo='dedos';
  else if(fraca&&alcance<.87&&shotY<.92)tipo='encaixe';
  else if((lateral>.312||shotY<.24)&&rnd()<.21)tipo='trave';
  else if(alcance>.80||shotY<.16||lateral>.415)tipo='dedos';
  else tipo='espalma'
 }else if(result==='goal'&&!woodwork&&alcance<1.15&&rnd()<.68)tipo='raspao';
 const contato=tipo!=='livre'&&tipo!=='bloqueio';
 const mensagem={encaixe:'ENCAIXOU!',dedos:'NA PONTA DOS DEDOS!',trave:'DEFESA E TRAVE!',raspao:'TOCOU E ENTROU!',espalma:'ESPALMOU!'}[tipo];
 return resolverPernas({tipo,dir,duracao,fraca,contato,mensagem,traves:shotY<.24&&lateral<.39})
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
 const ritmo=fase*.008*baseGK(perfil).ritmo;
 const rig=keeperRig(0,0,0,flexao+passos*Math.abs(Math.sin(ritmo))*.12,0,0);
 rig.baseVisual={ritmo,passos,flexao,perfil};
 for(let i=0;i<2;i++)passoGK(rig.parts[i],i?1:-1,fase,perfil,flexao,passos);
 return apoioDaPose(rig)
}
function keeperPose(flight,ms,jogada=lance){
 const pose=movimentoGK(flight,ms,jogada);
 return recuoDaPerna(pose,ms,jogada?.impacto)
}
function movimentoGK(flight,ms,jogada){
 const size=GH*.75,unit=size/67;
 const perfil=perfilNaMeta();
 if(leitura&&!flight&&(mode==='defend'||mode==='run'||mode==='fly'))return posicaoAntecipada();
 if(stayCenter&&(flight||['run','fly','result'].includes(mode))){
  const rig=keeperRig(0,0,0,0,0,0);
  rig.stationary=true;
  return {x:C,y:B-rig.support*unit,size,rig,stretch:0,clearance:0,recuperadoEm:0}
 }
 const desvio=plano.deslocamento||0;
 const finta=plano.tipo==='finta',erro=plano.tipo==='erro';
 const s=leitura?.escolha;
 const inicio=C+G*(s?.ms?(.047*(s.x*2-1)*easeKeeper(s.ms/150)):desvio);
 if(!flight){
  const q=gesturePose(),run=mode==='run'?clamp(elapsed/duracaoCorrida):mode==='fly'?1:0;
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
 const tempo=s?(s.faixa==='tarde'?.11:s.faixa==='perfeito'?-.07:0):plano.tempo||0;
 if(jogada?.emX)return guardaX(flight,ms,mx,my,inicio,perfil,tempo);
 const maos=jogada?.contato&&!jogada.impacto;
 return mergulho(flight,ms,maos?shotX:mx,maos?shotY:my,C,B,G,GH,inicio,mode==='result'&&career.decisao?.tipo==='sofrido',
  {posturaInicial:s&&flight<1?posicaoAntecipada().rig:null,tipo:maos?jogada.tipo:'livre',tempo,perfil,molhado:climate==='rain',duracao:jogada?.duracao})
}
// Um ponto do esqueleto, em coordenadas de tela, serve tanto ao atleta
// quanto à bola nas defesas com as mãos.
function pontoDeContato(rig,tipo,dir){
 const a=rig.parts[dir>0?1:0],b=rig.parts[dir>0?0:1];
 let x=a.wx,y=a.wy;
 if(tipo==='encaixe'){x=(a.wx+b.wx)/2;y=(a.wy+b.wy)/2}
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
 const encaixe=info.tipo==='encaixe';
 const lado=easeKeeper((Math.abs(dx)-.027)/.166);
 const baixo=easeKeeper((ty-.5)/.38),alto=easeKeeper((.56-ty)/.29);
 const alcance=mix(easeKeeper((.46-ty)/.24),1,lado);
 const ang=dir*lado*(.83+.86*ty);
 const impulso=info.posturaInicial||prepararPostura(0,info.perfil,0,.89);
 const alvo=keeperRig(ang,alcance,0,baixo*(1-lado)*1.45,0,0);
 const guarda=prepararPostura(0,info.perfil,0,.32);
 const abaixa=baixo*(1-lado);
 for(let i=0;i<2;i++){
  const a=alvo.parts[i],s=i?1:-1;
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
 if(falta()>.1){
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
 const estica=easeKeeper((t-.05+.05*baixo)/(.95+.05*baixo));
 // A inclinação começa pelo tronco. As luvas ganham altura depois da saída lateral.
 const maos=easeKeeper((t-.24)/.76);
 // Trajetória balística em unidades do sprite, com tempo de voo em segundos.
 const segundos=(info.duracao||435)*.001*(.916-(info.tempo||0));
 const gravidade=500;
 const salto=.5*gravidade*segundos**2*t*(1-t)*baseGK(info.perfil).forca*(lado*(1.04-.82*ty)+alto*.27)*(1-.84*baixo+.14*alto);
 const chao=150+lado*72+Math.max(0,alvoH-alvo.support)*2.3;
 const queda=clamp(ms/chao);
 const rola=lado*(ficaCaido||reducedMotion?0:1);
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
   const inicio=impulso.parts[i],destino=alvo.parts[i];
   a.ey=mix(inicio.ey,destino.ey,mix(estica,maos,.55*lado));
   a.wy=mix(inicio.wy,destino.wy,mix(estica,maos,.88*lado));
   // Em bola baixa a luva desce para a grama no referencial da tela.
   const baixa=lado*baixo*8*Math.sin(Math.PI*t);
   const vx=baixa*Math.sin(saltoRig.angle),vy=baixa*Math.cos(saltoRig.angle);
   a.wx+=vx;a.wy+=vy;a.ex+=vx*.47;a.ey+=vy*.47;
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
  rig.largura=1-.25*giro
 }
 pernasSalto(rig,t,ms,chao,dir,lado,info.perfil,levanta);
 const progresso=t*(1+(.39+.34*baixo)*(1-t));
 // Atrito menor no gramado molhado. O deslizamento começa no pouso.
 const deslize=clamp((ms-chao)/(info.molhado?400:280));
 const distancia=(info.molhado?14:8)*deslize*(2-deslize);
 const x=mix(idle,alvoX,progresso)+dir*unit*lado*(6*easeKeeper(queda)+distancia-6*finaliza);
 const altura=ms>0?mix(alvoH,rig.support,queda**2):mix(impulso.support,alvoH,progresso)+salto;
 const clearance=queda===1?0:Math.max(0,altura-rig.support);
 if(estica>.46&&ms<chao)rig.expressao={esforco:true,tilt:0};
 return {x,y:B-(rig.support+clearance)*unit,size,rig,stretch:alcance*estica*(1-encolhe),clearance,pouso:chao,recuperadoEm:tempo,
   defesaVisual:{t,ms,dir,lado,baixo,alto,encaixe,encolhe,levanta,finaliza,ficaCaido,perfil:info.perfil}}
}
// A bola muda de trajetória só depois do contato. A âncora do rebote
// é a pose no impacto e não a posição atual das mãos em recuperação.
function bolaNaDefesa(pose,flight,inicial){
 const {tipo,dir,traves}=lance;
 const ms=mode==='result'?elapsed:0;
 if(lance.impacto)return desvioDaPerna(ms,inicial);
 const segura=tipo==='encaixe';
 // Antes do contato, as luvas em movimento não arrastam a bola.
 if(ms===0&&flight<=.78)return inicial;
 const impacto=(ms===0?flight===1:segura)?pose:keeperPose(1,0);
 const [u,v]=pontoDeContato(impacto.rig,tipo,dir);
 const x0=impacto.x+u*impacto.size/67,y0=impacto.y+v*impacto.size/67;
 const raio=R;
 if(ms===0){
  const fim=easeKeeper((flight-.78)/.22);
  const x=L+shotX*G,y=T+shotY*GH;
  const alvo=tipo==='raspao'?golNaLinha(x,y,raio):{x,y};
  const toque=tipo==='raspao'?golNaLinha(x0,y0,raio):{x:x0,y:y0};
  return {...inicial,x:inicial.x+(toque.x-alvo.x)*fim,y:inicial.y+(toque.y-alvo.y)*fim}
 }
 if(segura)return {x:x0,y:y0,r:raio,ground:B};
 const r=raio;
 let x=x0,y=y0,ground=B;
 if(tipo==='raspao'){
  const f=clamp(ms/680);
  x=mix(x0,clamp(x0+dir*G*.065,L+raio,L+G-raio),1-(1-f)**2);
  y=mix(y0,B-r,f**1.6)-Math.abs(Math.sin(f*Math.PI*2))*GH*.062
 }else return aposLuva(ms,x0,y0,tipo,dir,traves)
 return {x,y,r,ground}
}

// O desenho é uma cópia curta das articulações. O esqueleto de contato nunca
// recebe ajustes estéticos, mesmo que bolaNaDefesa seja chamada depois do desenho.
function posturaDeDefesa(pose){
 const origem=pose.rig,base=origem.baseVisual,d=pose.defesaVisual;
 if(reducedMotion||origem.gesture||origem.reacao||(!base&&!d))return {rig:origem,act:origem.reacao};
 const rig={...origem,parts:[{...origem.parts[0]},{...origem.parts[1]}]};
 const act={look:{tilt:0}};
 if(!d){
  // Contrapeso no lado do apoio. As duas mãos não sobem com o mesmo pé.
  const {ritmo,passos,perfil,flexao}=base;
  const ativo=perfil==='Agitado',peso=passos*baseGK(perfil).passo;
  const troca=Math.sin(ritmo)*peso,armar=easeKeeper((flexao-.3)/.6);
  const peito=Math.sin(ritmo*.42)*passos;
  act.ombroX=-troca*1.58;
  act.cabeca=troca*.88;
  act.nod=.95*armar+.64*peito;
  act.chest=.88*peito-armar*.83;
  act.look.tilt=.045*troca-.31*rig.angle;
  for(let i=0;i<2;i++){
   const m=rig.parts[i],s=i?1:-1;
   if(m.front)continue;
   const pisa=Math.max(0,-s*troca);
   m.kx-=troca*1.45;
   m.ex-=troca*1.9;m.ey+=pisa*.94;
   m.wx-=troca*2.5+s*.55*armar;m.wy-=pisa*1.1+1.3*armar;
   m.mao=armar>.45||ativo&&pisa>.6?'aberta':'concha';
   m.direcao=-Math.PI*.5+s*(.42+.27*pisa-.25*armar)
  }
  return {rig,act}
 }
 const {t,ms,dir,lado,baixo,perfil}=d;
 const u=dir*lado;
 if(d.emX){
  const f=d.abre;
  act.chest=-1.42*f;act.nod=2.3*baixo*f;act.ombroX=u*2*f;
  act.giroRosto=.31*u*f;act.look.tilt=-u*.11*f;
  for(let i=0;i<2;i++){
   const m=rig.parts[i],s=i?1:-1;
   m.mao=f>.2?'aberta':'concha';
   m.direcao=-Math.PI/2+s*(.4+.66*f);
   m.ey+=2*f;m.ex+=s*2*f
  }
  return {rig,act}
 }
 const {encolhe,levanta,finaliza,encaixe,alto}=d;
 const pouso=pose.pouso;
 const impulso=Math.sin(Math.PI*clamp(t/.65))*baseGK(perfil).forca;
 const estica=easeKeeper((t-.09)/.86)*(1-encolhe);
 const pressao=easeKeeper((ms-pouso+82)/168)*(1-easeKeeper((ms-pouso-352)/192))*lado;
 const amortecer=Math.sin(Math.PI*clamp((ms-pouso+56)/232));
 const sobe=Math.sin(Math.PI*finaliza),gira=rig.angle;
 const ar=Math.sin(Math.PI*t)*lado;
 // Primeiro o olhar, depois o ombro. Na queda a cabeça deixa a linha de
 // contato e o antebraço inferior toma o peso antes de empurrar o gramado.
 act.ombroX=u*(1.94*impulso-1.65*encolhe*(1-finaliza)-.9*sobe);
 act.chest=2.38*estica-.9*impulso-1.65*amortecer-1.25*sobe;
 act.nod=1.9*impulso-.95*alto*estica+2.65*amortecer+1.68*sobe;
 act.cabeca=-u*(1.74*estica+1.12*amortecer);
 act.giroRosto=u*(.58*impulso+.38*estica-.32*encolhe*(1-finaliza));
 act.look.tilt=-dir*(.16*ar+.22*lado*estica+.29*pressao+.10*lado*sobe);
 if(ms===0||ms<pouso*.76)act.face='determinado';
 else if(ms<pouso+90)act.face='determinado';
 else if(result==='goal')act.face=d.ficaCaido?'tristeza':'frustrado';
 else if(result==='save'&&ms>pouso+305)act.face='alivio';
 else act.face='foco';
 const sn=Math.sin(gira),cs=Math.cos(gira);
 const largura=rig.largura=1-((1-(rig.largura||1))*.46);
 const recuo=encaixe?0:Math.sin(Math.PI*clamp(ms/162));
 for(let i=0;i<2;i++){
  const s=i?1:-1,m=rig.parts[i],lider=s===dir;
  // A perna de impulsão termina de estender antes da livre abrir a tesoura.
  // Limitar a altura pela projeção impede atravessar a linha do gramado.
  if(ar>.001){
   const carga=ar*(lider?1:-1);
   m.ky-=carga*2.65;m.kx+=dir*carga*.84;
   m.fy-=carga*2.8;
   const excesso=Math.max(0,m.fx*sn+m.fy*cs+4-rig.support-pose.clearance);
   m.fx-=sn*excesso;m.fy-=cs*excesso
  }
  m.mao=encaixe&&estica+encolhe>.62?'concha':estica+impulso+pressao>.16?'aberta':'concha';
  const alvo=m.baixa?Math.PI/2:-Math.PI/2;
  m.direcao=alvo+s*(.42*(1-estica)-.22*ar+(lider?.4:-.3)*recuo);
  m.ex+=s*(2*impulso+2.65*estica+2*amortecer);
  m.ey+=lider?1.24*ar:-1.18*ar;
  if(encaixe)continue;
  if(!lider){
   // A segunda luva não toca a bola nas espalmadas laterais.
   m.wx+=s*(4.6*lado*estica+4*pressao);
   m.wy+=ar*5.6+7*pressao;
   m.ex+=s*(3.5*pressao+3.4*lado*estica);
   m.ey+=2*pressao;continue
  }
  m.wy+=2.85*recuo;m.ey+=1.65*recuo;
  if(pressao>0){
   const r=rig.support-6.1,apoioX=dir*(6+5.6*levanta);
   const x=(apoioX*cs+r*sn)/largura,y=r*cs-apoioX*sn;
   m.wx=mix(m.wx,x,pressao);m.wy=mix(m.wy,y,pressao);
   m.ex=mix(m.ex,dir*12.5,pressao);m.ey=mix(m.ey,m.wy*.42-5.8,pressao);
   const giraMao=dir>0?0:-Math.PI;
   m.direcao=mix(m.direcao,giraMao-gira,pressao);
   if(pressao>.24)m.front=true
  }
 }
 // Corrige a projeção da manga e da palma, sem mover uma luva de contato.
 const limite=rig.support+pose.clearance;
 for(const m of rig.parts){
  const cotovelo=sn*m.ex*largura+cs*m.ey+4-limite;
  if(cotovelo>0){m.ex-=sn*cotovelo/largura;m.ey-=cs*cotovelo}
  if(!encaixe){
   const palma=sn*m.wx*largura+cs*m.wy+6-limite;
   if(palma>.0001){m.wx-=sn*palma/largura;m.wy-=cs*palma}
  }
 }
 return {rig,act}
}
