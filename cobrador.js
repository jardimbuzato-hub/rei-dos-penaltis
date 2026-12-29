// Durações em segundos. A escolha ocorre uma vez após o resultado, jamais no desenho.
const temposGesto={
 pulo:1.66,bracos:1.49,torcida:1.65,marra:1.61,ouvido:1.68,aviao:1.85,
 deslize:1.89,samba:1.85,soco:1.57,coracao:1.65,silencio:1.59,escudo:1.65,
 beijo:1.79,apontar:1.57,ceu:1.63,alivio:1.68,grupo:1.92,
 cabeca:1.48,rosto:1.52,cintura:1.44,incredulo:1.52,grama:1.4,curvado:1.53,desaba:1.74
};
function duracaoGesto(gesto){return temposGesto[gesto]||1.55}
const repertorio={
 gol:['pulo','bracos','torcida','marra','ouvido','aviao','deslize','samba','soco','coracao','silencio','escudo','beijo','apontar','ceu','alivio','grupo'],
 erro:['cabeca','rosto','cintura','incredulo','grama','curvado','desaba']
};
let reacao=null,reacaoGoleiro=null;
const inicioDoGesto=185;
const tempoDoGestoGoleiro=1120;
function tempoDeResultado(){
 const fimGoleiro=reacaoGoleiro?reacaoGoleiro.inicio+tempoDoGestoGoleiro:0;
 if(replaying)return Math.max(1030,fimGoleiro);
 if(!reacao)return Math.max(1180,fimGoleiro);
 return Math.max(inicioDoGesto+1000*duracaoGesto(reacao),fimGoleiro)
}
function proximoGesto(memoria,tipo,opcoes){
 const fila=memoria[tipo]??={restantes:[],ultimo:null};
 if(!fila.restantes.length){
  const lista=shuffle(opcoes.slice());
  if(lista[0]===fila.ultimo)[lista[0],lista[1]]=[lista[1],lista[0]];
  fila.restantes=lista
 }
 return fila.ultimo=fila.restantes.shift()
}
function sortearReacoes(resultado){
 if(reducedMotion)return [null,null];
 const memoria=get('reacoes71',{serie:0});
 const n=memoria.serie,gol=resultado==='goal';
 const animar=!!derby||n<=-2||(n<2&&Math.random()<(gol ? .55 : .40));
 memoria.serie=animar?Math.max(n,0)+1:Math.min(n,0)-1;
 let cobrador=null,goleiro=null;
 if(animar){
  const tipo=gol?'gol':'erro';
  // A fila original continua consumindo exatamente os mesmos sorteios.
  // Um rodízio de variações visuais não interfere no próximo adversário ou na roleta.
  const classicos=gol?['silencio','escudo','ouvido','deslize','torcida']:['desaba','cabeca','incredulo','rosto'];
  const base=derby?classicos:repertorio[tipo].slice(0,gol?10:6);
  const chave=derby?'classico-'+tipo:tipo;
  const sorteado=proximoGesto(memoria,chave,base);
  const lista=derby?(gol?[...base,'beijo','apontar','marra','grupo']:[...base,'grama']):repertorio[tipo];
  const vezes=memoria.variantes??={};
  const indice=vezes[chave]||0;
  const deslocamento=Math.floor(indice/base.length)*base.length;
  let j=(base.indexOf(sorteado)+deslocamento)%lista.length;
  if(lista[j]===memoria.ultimoCobrador)j=(j+1)%lista.length;
  cobrador=lista[j];vezes[chave]=indice+1;
  const opcoes=derby?(gol?['indignado','gramado','rosto','cabeca']:['desafia','muralha','dedo','salto']):repertorioGoleiro[resultado];
  if(opcoes&&lance?.tipo!=='encaixe'){
   const nome=proximoGesto(memoria,derby?'classico-gk-'+(gol?'gol':'erro'):resultado,opcoes);
   const inicio=Math.max(780,keeperPose(1,0).recuperadoEm,woodwork?960:0);
   goleiro={nome,inicio}
  }
 }
 if(decisive){
  const opcoes=gol?['alivio','grupo','ceu','beijo','pulo','deslize']:['desaba','rosto','curvado','cabeca'];
  const chave=gol?'decisivosGol':'decisivosErro';
  let i=memoria[chave]||0;
  if(opcoes[i%opcoes.length]===memoria.ultimoCobrador)i++;
  cobrador=opcoes[i%opcoes.length];memoria[chave]=i+1
 }
 if(cobrador)memoria.ultimoCobrador=cobrador;
 put('reacoes71',memoria);
 return [cobrador,goleiro]
}

// As rotações são em torno do eixo vertical. O olhar parte primeiro, o apoio por último.
// Os tempos de giro são absolutos para que uma dança mais longa não adie a virada.
function poseCobrador(gesto,t){
 const tempo=duracaoGesto(gesto),u=clamp(t/tempo),pi=Math.PI;
 const ease=(a,b,x=u)=>easeKeeper((x-a)/(b-a));
 const janela=(a,b,c,d,x=u)=>ease(a,b,x)*(1-ease(c,d,x));
 const pulso=(a,b,c,x=u)=>janela(a,b,b,c,x);
 const voo=(a,b)=>{const w=clamp((u-a)/(b-a));return 4*w*(1-w)};
 const balanco=(n,fase=0)=>Math.sin(2*pi*(u*n+fase));
 const costas=gesto==='torcida'||gesto==='grama';
 const erro=repertorio.erro.includes(gesto);
 const lado=(jersey||0)%2?-1:1;
 const ativa=janela(.20,.40,.70,.97),retorno=ease(.77,1);
 const pose={
  gesto,faseGesto:u,x:0,hip:0,chest:0,angulo:0,salto:0,nod:0,cabeca:0,ombroX:0,
  face:erro?'frustrado':'alegria',
  giroRosto:lado*pi*(costas?1:1-ease(.012,.348,t)),
  giroCorpo:lado*pi*(costas?1:1-ease(.054,.46,t)),
  giroQuadril:lado*pi*(costas?1:1-ease(.095,.52,t))
 };
 const pivota=costas?0:pulso(.02,.22,.51,t),pisa=costas?0:pulso(.34,.42,.55,t);
 pose.angulo=-.064*(1-ease(0,.16,t))+lado*.048*pivota;
 pose.hip=2*pivota+1.15*pisa;
 pose.ombroX=lado*1.6*pivota;pose.cabeca=lado*.8*pivota;
 pose.x=lado*2.6*pivota;pose.nod=-1.4*pivota;
 const respira=.42*Math.sin(t*5.1)*janela(.16,.35,.88,1);
 pose.chest=respira;
 const passo=(kx,ky,fx,fy)=>({kx,ky,fx,fy});
 pose.legs=bothSides(s=>{
  const livre=s===lado;
  const alto=costas?0:livre?pulso(.072,.246,.374,t):pulso(.32,.418,.528,t);
  return passo(s*(6+alto*1.5),16+pose.hip*.44-3*alto,s*(8+1.7*alto),29-(livre?9:5.5)*alto)
 });
 // Ângulos dos dois segmentos medidos da vertical, para fora do corpo.
 // Interpolar os ângulos preserva o comprimento e desenha arcos, inclusive no retorno.
 const rad=pi/180;
 const braco=(s,a,b,forca,mao='relaxada',direcao=null,frente=false,superior=9.35,inferior=8.65)=>{
  const peso=clamp(forca),gira=s*lado*pivota;
  const A=rad*mix(21+19*pivota-9*gira,a,peso);
  const B=rad*mix(-7-28*gira,b,peso);
  const l1=mix(9.35,superior,peso),l2=mix(8.65,inferior,peso);
  const ex=8+l1*Math.sin(A),ey=-9+l1*Math.cos(A);
  const m=armPose(s,ex,ey,ex+l2*Math.sin(B),ey+l2*Math.cos(B),frente&&peso>.18);
  m.mao=peso>.34?mao:'relaxada';
  const natural=pi*.5-s*B;
  m.direcao=natural;
  if(direcao!==null){
   const d=direcao-natural;
   m.direcao+=Math.atan2(Math.sin(d),Math.cos(d))*ease(.34,.88,peso)
  }
  return m
 };
 const par=fn=>{pose.arms=bothSides(fn)};
 // Pequeno passo de apoio. Desloca só a perna que está sem carga.
 const pisar=(s,w,altura=6,abertura=2)=>{
  const perna=pose.legs[s>0?1:0];
  perna.fx+=s*abertura*w;perna.fy-=altura*w;perna.ky-=altura*.62*w;perna.kx+=s*1.3*w
 };
 switch(gesto){
  case 'pulo':{
   const carga=pulso(.22,.33,.405),ar=voo(.402,.688),chegada=pulso(.686,.748,.935);
   const impulso=janela(.30,.48,.645,.93);
   pose.salto=14.2*ar;pose.hip+=5.6*carga+5*chegada-1.2*ar;
   pose.chest+=1.7*ar-2*carga-1.3*chegada;pose.nod+=3*carga-2*ar+2*chegada;
   pose.angulo+=lado*(.08*ar-.034*chegada);pose.face=ar>.07?'euforia':'alegria';
   pose.x+=lado*4*ease(.402,.688);
   for(const s of [-1,1]){
    const perna=pose.legs[s>0?1:0];
    perna.kx+=s*(3.2*(carga+chegada)+ar*3);perna.ky+=3*(carga+chegada);
    pisar(s,ar,s===lado?10:6,3)
   }
   par(s=>braco(s,145+s*9,169-s*9,impulso,'punho'));
   break
  }
  case 'bracos':{
   const peito=janela(.24,.45,.69,.93),onda=balanco(3.1)*peito;
   pose.chest+=1.8*peito;pose.nod-=1.85*peito;pose.ombroX+=.85*onda;
   pose.face=peito>.67?'euforia':'alegria';
   par(s=>braco(s,147+s*5*onda,163+s*7*onda,janela(.20+.025*s,.436+.025*s,.70+.038*s,.95+.025*s),'aberta',-pi/2+s*.18));
   break
  }
  case 'torcida':{
   const chama=janela(.025,.23,.74,.993),onda=.5+.5*balanco(2.8,.32);
   pose.hip+=2.5*(1-onda)*chama;pose.angulo+=.068*balanco(1.55)*chama;
   pose.chest+=1.6*onda*chama;pose.nod-=1.7*onda*chama;pose.giroRosto-=lado*.72*chama;
   pose.palmas=chama*onda;
   par(s=>braco(s,56+63*onda,84+75*onda,chama,'palma',-pi/2+.34*s));
   break
  }
  case 'marra':{
   const cruza=janela(.26,.46,.735,.962);
   pose.chest+=1.5*cruza;pose.nod-=2*cruza;pose.angulo-=.035*cruza;
   pose.giroRosto+=.26*cruza;pose.giroCorpo-=.135*cruza;
   pose.face=cruza>.64?'deboche':'confianca';
   pose.look={tilt:-.054*cruza,grin:.74*cruza,dir:1,wink:u>.565&&u<.646};
   par(s=>braco(s,3+s*4,-109-s*8,janela(.265+s*.032,.456+s*.032,.743-s*.023,.95-s*.023),'peito',s>0?pi:0,true,s<0?9:7.6,9.7));
   break
  }
  case 'ouvido':{
   const escuta=janela(.225,.445,.715,.95),espera=pulso(.48,.605,.79);
   pose.angulo+=.126*escuta+.048*espera;pose.ombroX+=1.7*escuta;
   pose.nod+=1.3*espera;pose.giroRosto-=.3*escuta;
   pose.hip+=2*escuta;pose.face=escuta>.5?'deboche':'confianca';
   pose.escuta=escuta;pose.pulso=espera;
   par(s=>s>0?braco(s,86+7*espera,217-5*espera,escuta,'concha',-pi/2,true,8.8,8.55):
    braco(s,49,-58,janela(.26,.44,.71,.915),'punho',.19,true));
   break
  }
  case 'aviao':{
   const corre=janela(.245,.36,.78,.95),onda=balanco(1.12,-.30);
   pose.angulo+=.164*onda*corre;pose.chest+=.84*corre;
   pose.giroCorpo+=.32*corre;pose.giroRosto+=.38*onda*corre;
   pose.x+=lado*16*ease(.26,.87);pose.nod-=.72*corre;
   const passada=balanco(3.45,.04);
   for(const s of [-1,1]){
    const alto=Math.max(0,s*passada)*corre;
    pisar(s,alto,9,1);pose.legs[s>0?1:0].fx+=s*2.4*Math.cos(2*pi*(u*3.45+.04))*corre
   }
   pose.hip-=1.9*Math.abs(passada)*corre;
   par(s=>braco(s,92+8*onda*s,98+5*onda*s,janela(.17,.368,.74,.965),'aberta',s>0?0:pi));
   break
  }
  case 'deslize':
  case 'desaba':{
   const feliz=gesto==='deslize',cai=janela(.245,.415,.697,.966),choque=pulso(.386,.448,.54);
   const distancia=clamp((u-.34)/.38),inicio=1-(1-distancia)**2;
   pose.hip+=11.3*cai+1.5*choque;pose.nod+=(feliz?-2:4)*cai+1.4*choque;
   pose.chest+=(feliz?1.5:-3.5)*cai-choque;pose.angulo+=(feliz?-.113:.046)*cai;
   pose.face=feliz?'euforia':'tristeza';pose.baixo=!feliz&&cai>.4;
   if(feliz){pose.x+=18*inicio;pose.relva=distancia;pose.rastro=true}
   for(const s of [-1,1]){
    const dobra=janela(.249+.019*s,.415+.011*s,.715-.027*s,.94-.027*s);
    const m=pose.legs[s>0?1:0];
    m.kx+=s*1.5*dobra;m.ky=mix(m.ky,29,dobra);
    m.fx+=s*6*dobra;m.fy-=6*dobra*pulso(.27,.55,.884)
   }
   if(feliz)par(s=>braco(s,104+s*3,136+s*7,janela(.25,.46,.695,.94),'punho'));
   else par(s=>braco(s,55,211,janela(.30,.49,.725,.97),'aberta',-pi/2,true));
   break
  }
  case 'samba':{
   const base=janela(.22,.34,.78,.978),gingado=balanco(2.72,.34)*base;
   const resposta=balanco(2.72,.22)*base;
   pose.ombroX+=1.6*resposta;pose.x+=3.3*gingado;pose.angulo-=.13*resposta;
   pose.hip+=2.3*(base-Math.abs(gingado));pose.giroCorpo+=.29*gingado;
   pose.giroQuadril-=.34*resposta;pose.nod-=1.35*Math.abs(gingado);
   for(const s of [-1,1])pisar(s,Math.max(0,s*gingado),9,-2);
   par(s=>braco(s,69+s*17*gingado,146+s*31*resposta,base,'punho'));
   pose.ritmo=base;pose.pulso=gingado;
   break
  }
  case 'soco':{
   const soco=pulso(.26,.399,.538)+pulso(.53,.659,.855);
   pose.ombroX+=1.5*soco;pose.angulo-=.076*soco;pose.nod-=1.9*soco;
   pose.chest+=2*soco;pose.face=soco>.22?'euforia':'determinado';
   pisar(-1,soco,6);
   par(s=>s===1?braco(s,74+56*soco,190-15*soco,ativa,'punho'):
    braco(s,56,-70,ativa,'punho',0,true));
   break
  }
  case 'coracao':{
   const junta=janela(.23,.466,.713,.94),batida=pulso(.464,.53,.62)+pulso(.628,.697,.762);
   pose.chest+=.98*junta+.56*batida;pose.nod+=.89*junta;
   pose.coracao=junta;pose.pulso=batida;
   par(s=>{
    const m=braco(s,19,-107,junta,'coracao',-pi/2,true);
    const pega=ease(.76,1,junta);
    m.wx=mix(m.wx,s*3,pega);m.wy=mix(m.wy,-3,pega);return m
   });
   break
  }
  case 'silencio':{
   const pede=janela(.245,.45,.721,.962);pose.silencio=pede;
   pose.chest+=.95*pede;pose.face=pede>.45?'deboche':'confianca';
   pose.angulo-=.028*pede;pose.nod+=1.2*pede;
   par(s=>s===1?braco(s,-7,-136,pede,'silencio',-pi/2,true,5,8.85):
    braco(s,82,112,ativa,'aberta',-pi+.22));
   break
  }
  case 'escudo':{
   const bate=pulso(.30,.423,.546)+pulso(.533,.652,.797);
   pose.chest+=1.3*ativa-1.8*bate;pose.angulo+=.049*bate;
   pose.nod-=1.6*ativa-1.7*bate;pose.face=bate>.27?'euforia':'determinado';
   par(s=>s>0?braco(s,58,-51-63*bate,janela(.22,.34,.73,.965),'peito',-pi,true):
    braco(s,125,166,janela(.27,.485,.73,.968),'punho'));
   break
  }
  case 'beijo':{
   const segura=janela(.20,.39,.759,.96),beija=janela(.37,.502,.657,.814);
   pose.beijo=beija;pose.nod+=4.9*beija;pose.cabeca+=1.6*beija;
   pose.chest-=1.56*beija;pose.face=beija>.25?'alivio':'alegria';
   par(s=>s>0?braco(s,48+25*beija,-110,segura,'beijo',-2.68,true,8.4,8.1):
    braco(s,37,-58,segura,'peito',-.49,true));
   break
  }
  case 'apontar':{
   const alvo=janela(.205,.432,.73,.982),destaca=pulso(.482,.582,.717);
   pose.face=alvo>.54?'confianca':'alegria';
   pose.giroRosto+=.43*alvo;pose.giroCorpo+=.22*alvo;
   pose.ombroX+=1.44*alvo;pose.nod-=1.6*alvo;pose.angulo+=.062*destaca;
   par(s=>s>0?braco(s,108+7*destaca,115+5*destaca,alvo,'apontar',-.44):
    braco(s,47,-66,ativa,'punho',.18,true));
   break
  }
  case 'ceu':{
   const alto=janela(.26,.48,.77,.96);
   pose.face=alto>.47?'alivio':'confianca';pose.chest+=1.58*alto;pose.nod-=2.25*alto;
   par(s=>braco(s,142-7*s,179-3*s,janela(.20+.044*s,.44+.031*s,.711+.039*s,.938+.029*s),'apontar',-pi/2));
   break
  }
  case 'alivio':{
   const folego=janela(.192,.38,.408,.659),solta=pulso(.39,.67,.947);
   pose.hip+=2.55*solta;pose.chest+=2.8*folego-1.4*solta;pose.nod+=3*solta-2*folego;
   pose.angulo+=.037*solta;pose.face=folego>.55?'nervoso':'alivio';
   par(s=>s>0?braco(s,52,-112,ativa,'peito',-pi,true):
    braco(s,67-18*solta,-39-38*solta,ativa,'palma',.23,true));
   break
  }
  case 'grupo':{
   const abraco=janela(.224,.416,.735,.959),pula=voo(.46,.58)+voo(.58,.70);
   pose.face=abraco>.52?'euforia':'alegria';
   pose.chest+=1.15*abraco;pose.salto=3.5*pula;pose.hip+=1.26*(pulso(.37,.453,.50)+pulso(.69,.731,.84));
   pose.nod-=1.12*pula;pose.giroRosto+=.33*abraco*balanco(1.27,-.167);
   par(s=>braco(s,113,89,abraco,'aberta',s>0?.38:pi-.38));
   break
  }
  case 'cabeca':{
   const ergue=janela(.18,.417,.704,.96);pose.nod+=3*ergue;pose.chest-=1.42*ergue;
   pose.angulo-=.037*ergue;pose.face=u<.51?'susto':'frustrado';
   par(s=>braco(s,124,219,ergue,'aberta',-pi/2-.53*s,true));
   break
  }
  case 'rosto':{
   const cobre=janela(.24,.434,.674,.935),respira=balanco(3.25)*cobre;
   pose.face=u<.36?'susto':'tristeza';
   pose.cobre=cobre;pose.nod+=4.6*cobre;pose.chest-=2*cobre;pose.hip+=2*cobre+.45*respira;
   par(s=>braco(s,21,-143,cobre,'aberta',-pi/2,true,6.7,9));
   break
  }
  case 'cintura':{
   const baixa=janela(.23,.39,.71,.94);
   pose.nod+=3.4*baixa;pose.ombroX+=.78*baixa;pose.cabeca+=1.5*balanco(2.17)*baixa;
   pose.giroRosto+=.37*balanco(2.17)*baixa;pose.hip+=1.32*baixa;
   pose.angulo+=.067*baixa;
   par(s=>braco(s,63,-56,baixa,'peito',s>0?2.53:.61,true));
   break
  }
  case 'incredulo':{
   const pergunta=pulso(.232,.39,.538)+.74*pulso(.524,.663,.82);
   pose.face=u<.67?'susto':'frustrado';pose.nod-=1.8*pergunta;
   pose.chest+=1.67*pergunta;pose.angulo-=.04*ativa;
   pose.giroRosto+=.51*balanco(1.48)*ativa;
   par(s=>braco(s,61+23*pergunta,102+14*pergunta,ativa,'palma',s>0?-.32:-pi+.32));
   break
  }
  case 'grama':{
   const recua=pulso(.112,.32,.557),chuta=pulso(.326,.55,.824);
   pose.face='raiva';pose.angulo+=-.097*recua+.092*chuta;pose.x-=1.5*recua;
   pose.giroRosto-=lado*1.25*ativa;pose.giroCorpo-=lado*.65*ativa;
   pose.nod+=3.3*ativa;pose.ombroX+=1.4*chuta;
   const m=pose.legs[1];m.fx+=-5*recua+9*chuta;m.fy-=9*recua+4*chuta;
   m.ky-=3*chuta;m.kx+=5*chuta;pose.relva=clamp((u-.448)/.35);
   par(s=>braco(s,33+s*13*recua,8-s*41*chuta,ativa,'punho'));
   break
  }
  default:{
   const baixa=janela(.225,.429,.689,.964);
   pose.chest-=4.27*baixa;pose.nod+=5.66*baixa;pose.hip+=5.75*baixa;
   pose.angulo+=.057*baixa;pose.face='frustrado';
   for(const s of [-1,1])pose.legs[s>0?1:0].kx+=s*3*baixa;
   par(s=>braco(s,40,-34,baixa,'peito',pi/2,true));
  }
 }
 pose.front=Math.cos(pose.giroCorpo)>0;
 if(!pose.front&&!costas)pose.face=erro?'susto':'determinado';
 if(retorno>.76)pose.face=erro?'frustrado':'confianca';
 for(const m of pose.arms){
  m.ex+=pose.ombroX;m.wx+=pose.ombroX;
  m.ey+=pose.hip-pose.chest;m.wy+=pose.hip-pose.chest
 }
 return pose
}

function detalhesDoGesto(act){
 if(act.coracao>.91){
  // O coração aparece acima das mãos sem esconder os dedos.
  const x=14,y=-27-Math.round(3*act.pulso);
  px(x+1,y,2,2,'#ff4672');px(x+4,y,2,2,'#ff4672');
  px(x,y+1,7,2,'#e72151');px(x+1,y+3,5,1,'#e72151');px(x+2,y+4,3,1,'#be1035');px(x+3,y+5,1,1,'#be1035');
  px(x+1,y+1,2,1,'#ffdbd9')
 }
 if(act.ritmo>.7){
  for(const s of [-1,1]){
   const x=22*s-2,y=-32+Math.round(s*act.pulso*3);
   const cor=s>0?'#fff260':'#69faff';
   px(x,y,1,6,cor);px(x,y,4,1,cor);px(x-2,y+5,3,2,cor)
  }
 }
}
function gramaSolta(x,y,un,pose){
 const t=pose.relva;
 if(!(t>0&&t<1))return;
 const sentido=pose.rastro?-1:1;
 const origem=x+sentido*un*(pose.rastro?8:16);
 for(let i=0;i<10;i++){
  const f=clamp((t-.039*i)/.64);
  if(f===0||f===1)continue;
  const dx=sentido*(6+f*(11+i*2)),dy=4*f*(f-1)*(4+(i*7)%9);
  box(origem+un*dx,y+un*(dy-2),un*2.3,un*1.4,['#adf04b','#4eaa27','#914736'][i%3])
 }
}

function shotReaction(x,ground,h){
 const ms=elapsed-inicioDoGesto;
 const dt=replaying?Math.min(1,(tempoDeResultado()-inicioDoGesto)/(1000*duracaoGesto(reacao))):1;
 const pose=transicaoDoChute(poseCobrador(reacao,ms/(dt*1000)),ms);
 const unidade=h/67;
 x+=unidade*pose.x;
 // O pé ou joelho mais baixo toca a grama quando o corpo se inclina.
 const sen=Math.sin(pose.angulo),cos=Math.cos(pose.angulo);
 const cp=Math.cos(pose.giroQuadril),sp=Math.sin(pose.giroQuadril);
 let apoio=0;
 for(let i=0;i<2;i++){
  const {kx,ky,fx,fy}=pose.legs[i],lado=i?1:-1;
  apoio=Math.max(apoio,tornozeloNoGiro(fx,cp,sp,lado)*sen+fy*cos+4,joelhoNoGiro(kx,cp,sp,lado)*sen+ky*cos+4)
 }
 const elevacao=pose.salto+(apoio-33)*(1-clamp(pose.salto/2));
 if(reacao==='grupo')reunirEquipe(x,ground,h,pose);
 figure(x,ground,h,pose,pose.angulo,elevacao*unidade);
 gramaSolta(x,ground,unidade,pose)
}
