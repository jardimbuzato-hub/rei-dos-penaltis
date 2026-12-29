// A seleção é feita uma vez, em record(). O replay usa o mesmo gesto.
const repertorioGoleiro={
 save:['salto','peito','dedo','muralha','palmas'],
 goal:['cabeca','gramado','indignado','rosto','rede']
};

// Vetores em graus a partir da horizontal externa. Interpolar ângulos evita
// que o antebraço encolha quando a luva atravessa o peito ou alcança a orelha.
function articulaLuva(m,s,g,peso,A,D,mao,pulso,frente=false,braco=10.5,radio=10.7){
 if(peso<=0)return;
 const rad=Math.PI/180;
 const a0=Math.atan2(-9-m.ey,s*m.ex-8),d0=Math.atan2(m.ey-m.wy,s*(m.wx-m.ex));
 const l1=mix(Math.hypot(s*m.ex-8,m.ey+9),braco,peso);
 const l2=mix(Math.hypot(m.wx-m.ex,m.wy-m.ey),radio,peso);
 const a=mix(a0,A*rad,peso),d=mix(d0,D*rad,peso);
 const x=s*8+(g.ombroX||0),y=-9+(g.hip||0)-(g.chest||0);
 m.ex=x+s*l1*Math.cos(a);m.ey=y-l1*Math.sin(a);
 m.wx=m.ex+s*l2*Math.cos(d);m.wy=m.ey-l2*Math.sin(d);
 m.front=frente&&peso>.12;
 m.mao=peso>.46?mao:'concha';
 const ang=s*(90-pulso)*rad;
 m.direcao=-Math.PI/2+mix(s*.40,Math.atan2(Math.sin(ang),Math.cos(ang)),easeKeeper(peso));
}

// O gesto começa somente após recuperar os apoios. Antecipação, impulso e
// descanso têm tempos independentes, amostrados no relógio da partida.
function animarGoleiro(pose,nome,t){
 if(t<=0||t>=1)return;
 const {rig,size}=pose,un=size/67,lado=pose.x<=C?1:-1;
 const curva=(a,b)=>easeKeeper((t-a)/(b-a));
 const arco=(a,b)=>{const u=clamp((t-a)/(b-a));return 4*u*(1-u)};
 const onda=(periodo,inicio=0)=>Math.sin((t-inicio)*Math.PI*2/periodo);
 const volta=1-curva(.745,1),entra=curva(.04,.305)*volta;
 const gesto=rig.reacao={nome,lado,faseGesto:t,look:{dir:lado,tilt:0}};
 const parte=s=>rig.parts[s>0?1:0];
 const braco=(s,A,D,mao,pulso,frente=false,peso=entra,l1,l2)=>
  articulaLuva(parte(s),s,gesto,peso,A,D,mao,pulso,frente,l1,l2);
 const par=(...args)=>{braco(-1,...args);braco(1,...args)};
 function flexao(f){
  for(const s of [-1,1]){
   const perna=parte(s);
   perna.kx+=s*3.2*f;perna.ky-=3.2*f;perna.fy-=6.3*f
  }
 }
 const ativo=entra>.22,prepara=arco(0,.208);
 let altura=0,passo=0;
 gesto.chest=-.76*prepara+.52*entra;gesto.nod=1.3*prepara;
 switch(nome){
  case 'desafia':{
   const chama=arco(.23,.49)+arco(.51,.79);
   if(ativo)gesto.face='deboche';
   gesto.chest+=entra;gesto.nod-=1.6*chama;
   gesto.ombroX=1.2*lado*entra;gesto.giroRosto=-lado*.4*entra;
   gesto.look.tilt=lado*.11*entra;
   braco(lado,4,128,'concha',104,true);
   braco(-lado,8+14*chama,16+47*chama,'chamar',36+83*chama);
   if(entra>.68)parte(-lado).curl=.86*chama;
   rig.angle+=lado*.061*entra;flexao(chama*.28);
   break
  }
  case 'salto':{
   // Comprime, lança um dos punhos, recolhe a perna livre e amortece.
   const salto=arco(.19,.73),dobra=arco(0,.19)+.8*arco(.73,.97);
   const punho=curva(.105,.38)*(1-curva(.68,.963));
   flexao(dobra);altura=12.5*salto;passo=lado*3.5*salto;
   parte(-lado).ky-=7.5*salto;parte(-lado).fy-=12*salto;
   parte(lado).fx-=lado*4*salto;
   rig.angle-=lado*.092*salto;
   gesto.chest+=1.25*salto;gesto.nod+=1.34*dobra-1.75*salto;
   braco(lado,-46+116*punho,27+70*punho,'punho',93,true,curva(0,.28)*volta,11.2,11.8);
   braco(-lado,-40+23*salto,105+21*salto,'punho',124,true);
   if(ativo)gesto.face=salto>.15?'euforia':'alegria';
   break
  }
  case 'peito':{
   // Duas batidas curtas. A segunda começa com o cotovelo já recolhido.
   const impacto=arco(.31,.475)+arco(.622,.78);
   const carga=curva(.14,.345)-curva(.39,.525)+curva(.53,.643);
   gesto.chest+=1.2*entra-1.71*impacto;gesto.nod-=2*entra-1.72*impacto;
   gesto.ombroX=lado*(1-carga)*entra;
   braco(lado,-19-15*carga,104+61*carga,'punho',112+55*carga,true,entra,9.7,10.7+3.1*carga);
   braco(-lado,5,37+12*impacto,'punho',53);
   rig.angle+=lado*.06*impacto;
   gesto.impacto=impacto;
   if(ativo)gesto.face=derby?'determinado':'euforia';
   break
  }
  case 'dedo':{
   const nao=onda(.32,.245)*entra;
   gesto.giroRosto=-.26*nao;gesto.cabeca=-1.18*nao;
   braco(lado,-20,92-12*nao,'apontar',90,true);
   braco(-lado,-42,-131,'punho',-122,true,entra,10,7.4);
   gesto.inclinacao=.49*nao;
   const m=parte(lado);
   if(entra>.46){m.mao='apontar';m.direcao=-Math.PI/2+gesto.inclinacao}
   gesto.look.tilt=-.118*nao;gesto.look.wink=t>.46&&t<.59;
   if(ativo)gesto.face='deboche';
   break
  }
  case 'muralha':{
   const fecha=curva(.256,.477),forca=arco(.41,.73);
   flexao(.31*prepara+.28*forca);
   gesto.chest+=fecha*(1+forca)*entra;gesto.nod-=1.75*fecha*entra;
   par(4+6*fecha,16+78*fecha+6*forca,fecha>.48?'punho':'aberta',36+87*fecha);
   for(const s of [-1,1])parte(s).kx+=s*1.62*entra;
   if(ativo)gesto.face=forca>.35?'determinado':'confianca';
   break
  }
  case 'palmas':{
   const bate=arco(.219,.39)+arco(.432,.603)+arco(.645,.816);
   const cima=curva(.017,.236)*(1-curva(.789,1));
   gesto.chest+=.88*cima;gesto.nod-=1.6*cima;
   par(59+20*bate,88+30*bate,'palma',92,true,cima,12.75,13);
   gesto.bateLuvas=bate;flexao(.24*bate);
   if(ativo)gesto.face=decisive?'alivio':'alegria';
   break
  }
  case 'cabeca':{
   const susto=arco(.08,.49),baixa=curva(.4,.755)*volta;
   gesto.nod=3*baixa-1.8*susto;
   if(ativo)gesto.face=t<.42?'susto':'frustrado';
   par(60-9*baixa,112+5*baixa,'concha',125,true,entra,11.25,10.7);
   flexao(.55*baixa);rig.angle+=.052*onda(.78,.31)*baixa;
   break
  }
  case 'gramado':{
   // A base dobra até o joelho suportar o peso. O punho toca o mesmo plano.
   const joelho=curva(.015,.41)*(1-curva(.69,1));
   const golpe=curva(.326,.519)-.16*curva(.535,.674);
   const base=parte(lado),outra=parte(-lado);
   base.ky+=joelho;base.fy-=15.2*joelho;base.fx+=lado*3.6*joelho;
   outra.ky-=9.3*joelho;outra.fy-=10.2*joelho;
   gesto.nod=4.85*joelho;gesto.chest=-3.6*joelho;
   gesto.ombroX=lado*1.4*joelho;
   rig.angle+=lado*.104*golpe*entra;
   braco(lado,-9-50*golpe,41-128*golpe,'punho',31-105*golpe,true,entra,10.1,10.3);
   braco(-lado,-55,-142,'palma',-113,true,entra,10,8);
   gesto.terra=clamp((t-.5)/.238);
   if(ativo)gesto.face=t<.6?'raiva':'frustrado';
   break
  }
  case 'indignado':{
   const pergunta=arco(.16,.5)+.66*arco(.51,.84);
   gesto.chest+=1.4*pergunta;gesto.nod-=entra;
   gesto.giroRosto=lado*.96*entra*(1-2*curva(.36,.674));
   gesto.cabeca=gesto.giroRosto*1.6;gesto.ombroX=gesto.cabeca*.67;
   rig.angle+=.04*gesto.cabeca;
   par(-25+13*pergunta,23+16*pergunta,'aberta',52+14*pergunta);
   if(ativo)gesto.face=t<.48?'susto':'raiva';
   break
  }
  case 'rosto':{
   const desanimo=curva(.219,.695)*volta;
   gesto.nod=4*desanimo;gesto.chest=-2*desanimo;
   par(-12-9*desanimo,142-12*desanimo,'palma',93,true,entra,7,12.8);
   flexao(.5*desanimo);
   rig.angle+=.072*desanimo*onda(.83,.32);
   if(ativo)gesto.face=t>.57?'tristeza':'frustrado';
   break
  }
  case 'rede':{
   const direcao=(L+shotX*G)<pose.x?-1:1;
   const ombros=curva(.38,.735)*volta;
   if(ativo)gesto.face=t>.464?'tristeza':'susto';
   gesto.giroRosto=direcao*(1.37*entra-.66*ombros);
   gesto.cabeca=direcao*(2*entra-ombros);gesto.ombroX=direcao*entra;
   gesto.nod=3.9*ombros;gesto.chest=-2.42*ombros;
   passo=direcao*4.75*curva(0,.37)*(1-curva(.59,1));
   parte(direcao).fy-=6.5*arco(0,.225);
   parte(-direcao).fy-=6*arco(.22,.46);
   par(-50-19*ombros,-67-28*ombros,'concha',-90);
   rig.angle+=.043*direcao*ombros;
   break
  }
 }
 apoioDaPose(rig);
 pose.clearance=altura;
 pose.y=B-(rig.support+altura)*un;
 if(!stayCenter)pose.x+=passo*un
}

function detalhesGoleiro(rig,cor){
 const g=rig.reacao;
 for(const m of rig.parts){
  if(!m.front)continue;
  limb(m.ex,m.ey,m.wx,m.wy,4.8,cor);
  paintGlove(m)
 }
 if(!menosFlashes&&(g.impacto>.48||g.bateLuvas>.94)){
  const palma=!!g.bateLuvas;
  const m=rig.parts[g.lado===1?1:0],y=palma?m.wy-1:m.wy+1,x=palma?0:m.wx;
  for(const s of [-1,1]){
   const a=x+(palma?11:7)*s;
   px(a-1,y-7,2,4,'#ffda31');px(a+s*3-1,y-4,3,2,'#fffdb4')
  }
 }
 if(g.terra>0&&g.terra<1){
  const f=g.terra,m=rig.parts[g.lado===1?1:0];
  for(let i=0;i<7;i++){
   const x=m.wx+g.lado*(i-2)*3*f,y=rig.support-1-4*f*(1-f)*(4+i%4*2);
   px(x,y,2,2,['#a1ed3b','#397e19','#9e5329'][i%3])
  }
 }
}
