// Apenas uma defesa ou um gol consome um gesto desta lista. A escolha acontece
// em record(), nunca no desenho ou no replay.
const repertorioGoleiro={
 save:['salto','peito','dedo','muralha','palmas'],
 goal:['cabeca','gramado','indignado','rosto','rede']
};

// t vai de 0 a 1 a partir do instante em que o goleiro já recuperou o apoio.
// Os cotovelos, luvas, joelhos e pés usam a mesma escala do mergulho.
function animarGoleiro(pose,nome,t){
 const {rig,size}=pose,un=size/67;
 const lado=pose.x<=C?1:-1;
 const curva=(a,b)=>easeKeeper((t-a)/(b-a));
 const arco=(a,b)=>{const u=clamp((t-a)/(b-a));return 4*u*(1-u)};
 const onda=(periodo,inicio=0)=>Math.sin((t-inicio)*Math.PI*2/periodo);
 const entra=curva(0,.29);
 const gesto=rig.reacao={nome,lado};
 const parte=s=>rig.parts[s>0?1:0];
 function braco(s,ex,ey,wx,wy,frente=false,peso=entra){
  const m=parte(s);
  m.ex=mix(m.ex,s*ex,peso);m.ey=mix(m.ey,ey,peso);
  m.wx=mix(m.wx,s*wx,peso);m.wy=mix(m.wy,wy,peso);
  m.front=frente&&peso>.12
 }
 function par(ex,ey,wx,wy,frente){
  for(const s of [-1,1])braco(s,ex,ey,wx,wy,frente)
 }
 function flexao(f){
  for(const s of [-1,1]){
   const perna=parte(s);
   perna.kx+=s*4*f;perna.ky-=3*f;perna.fy-=7*f
  }
 }
 let altura=0,passo=0;
 switch(nome){
  case 'desafia':{
   const chama=arco(.22,.54)+arco(.56,.89);
   gesto.face=t>.22?'joy':null;gesto.chest=2*entra;gesto.nod=-1.6*chama;
   braco(lado,21,-9,14,-21,true);
   braco(-lado,21,-10-6*chama,27,-13-16*chama);
   rig.angle=lado*.103*entra;flexao(chama*.28);
   break
  }
  case 'salto':{
   // Pequeno agachamento, impulso, arco balístico e flexão na aterrissagem.
   const salto=arco(.19,.75),dobra=arco(0,.19)+.8*arco(.75,.98);
   const punho=curva(.1,.41)-.42*curva(.73,.99);
   flexao(dobra);
   altura=13*salto;
   passo=lado*4*curva(.2,.74);
   parte(-lado).ky-=8*salto;parte(-lado).fy-=12*salto;
   parte(lado).fx-=lado*5*salto;
   rig.angle=lado*.1*salto;
   braco(lado,14,-3-20*punho,14+4*punho,-5-33*punho,true);
   braco(-lado,17,-4-7*punho,12,3-5*punho,true);
   if(t>.16)gesto.face='joy';
   break
  }
  case 'peito':{
   // Duas batidas curtas com a luva sobre o peito.
   const toque=arco(.18,.5)+arco(.55,.87);
   const batida=curva(.12,.32)-curva(.38,.51)+curva(.55,.7);
   braco(lado,17,-6,14-17*batida,-10+4*toque,true);
   braco(-lado,18,-11,26,-18-3*toque);
   gesto.chest=2*entra-1.8*toque;gesto.nod=-2*entra+1.5*toque;
   rig.angle=lado*.07*toque;
   gesto.impacto=arco(.31,.46)+arco(.69,.84);
   if(t>.2)gesto.face='joy';
   break
  }
  case 'dedo':{
   const nao=onda(.34,.27)*entra;
   braco(lado,16,-4,18+nao*2,-17,true);
   braco(-lado,16,-3,9,3,true);
   gesto.dedo=curva(.18,.32);
   gesto.inclinacao=.38*nao;
   gesto.look={tilt:-.12*nao,grin:.82*entra,dir:lado,wink:t>.5&&t<.65};
   break
  }
  case 'muralha':{
   const fecha=curva(.2,.49),forca=arco(.41,.76);
   par(21,-8-3*fecha,30-13*fecha,-9-13*fecha-3*forca);
   for(const s of [-1,1]){
    parte(s).fx+=s*4*entra;parte(s).kx+=s*3*entra
   }
   gesto.chest=fecha*(2+forca);gesto.nod=-1.6*fecha;
   gesto.look={tilt:0,grin:.64*fecha,dir:1};
   break
  }
  case 'palmas':{
   const bater=arco(.24,.48)+arco(.49,.73)+arco(.74,.98);
   const cima=curva(.03,.31);
   par(15-3*bater,-10-14*cima,19-15*bater,-15-24*cima,true);
   gesto.bateLuvas=bater;gesto.nod=-2*cima;
   flexao(.23*bater);
   if(t>.16)gesto.face='joy';
   break
  }
  case 'cabeca':{
   const susto=arco(.14,.53),baixa=curva(.4,.85);
   gesto.nod=3*baixa-2*susto;gesto.face=t>.14?'susto':null;
   par(20,-14,8,-29+gesto.nod,true);
   flexao(.52*baixa);rig.angle=.055*onda(.78,.31)*baixa;
   break
  }
  case 'gramado':{
   // Apoia um joelho, bate no chão uma vez e deixa o punho voltar.
   const ajoelha=curva(.02,.44),golpe=curva(.32,.55)-.32*curva(.56,.8);
   const base=parte(lado),outra=parte(-lado);
   base.ky+=ajoelha;base.fy-=17*ajoelha;base.fx+=lado*5*ajoelha;
   outra.ky-=14*ajoelha;outra.fy-=12*ajoelha;
   gesto.nod=5*ajoelha;gesto.chest=-4*ajoelha;
   rig.angle=lado*.13*golpe;
   braco(lado,18,-9+13*golpe,18,-12+28*golpe,true);
   braco(-lado,14,-1,10,3,true);
   gesto.terra=clamp((t-.53)/.29);
   if(t>.19)gesto.face='frustrado';
   break
  }
  case 'indignado':{
   const pergunta=arco(.18,.54)+.7*arco(.55,.99);
   par(18,-5,29,-10-4*pergunta);
   gesto.chest=2*pergunta;gesto.nod=-entra;
   gesto.cabeca=2*lado*entra*(1-2*curva(.36,.7));
   rig.angle=.04*gesto.cabeca;
   if(t>.14)gesto.face='susto';
   break
  }
  case 'rosto':{
   const desanimo=curva(.24,.82);
   gesto.nod=4*desanimo;gesto.chest=-2*desanimo;
   par(12,-6+3*desanimo,4,-21+6*desanimo,true);
   flexao(.5*desanimo);
   rig.angle=.07*desanimo*onda(.83,.32);
   if(t>.1)gesto.face='frustrado';
   break
  }
  case 'rede':{
   // Acompanha o canto com a cabeça, mantendo o peito voltado ao cobrador.
   const direcao=(L+shotX*G)<pose.x?-1:1;
   const ombros=curva(.42,.86);
   if(t>.14)gesto.face='frustrado';
   gesto.cabeca=direcao*(3*entra-ombros);
   gesto.nod=4*ombros;gesto.chest=-2.5*ombros;
   passo=direcao*5*curva(0,.51);
   parte(direcao).fy-=9*arco(0,.24);
   parte(-direcao).fy-=8*arco(.22,.51);
   par(15,-2+ombros*4,12,5+ombros*7);
   rig.angle=.045*direcao*ombros;
   break
  }
 }
 // Projeta os pontos de contato depois da rotação para manter o sprite no chão.
 const sn=Math.sin(rig.angle),cs=Math.cos(rig.angle);
 let apoio=0;
 for(const m of rig.parts){
  apoio=Math.max(apoio,m.fx*sn+m.fy*cs+4,m.kx*sn+m.ky*cs+4,m.wx*sn+m.wy*cs+4)
 }
 rig.support=apoio;
 pose.clearance=altura;
 pose.y=B-(apoio+altura)*un;
 if(!stayCenter)pose.x+=passo*un
}

// Luvas em primeiro plano, sempre depois da expressão do rosto.
function detalhesGoleiro(rig,cor){
 const g=rig.reacao;
 for(const m of rig.parts){
  if(!m.front)continue;
  limb(m.ex,m.ey,m.wx,m.wy,4.5,cor);
  if(g.dedo>0&&Math.sign(m.wx)===g.lado){
   p.save();p.translate(m.wx,m.wy);p.rotate(g.inclinacao);
   const h=Math.round(g.dedo*9);
   px(-2,-3-h,5,5+h,ink);px(-1,-2-h,3,4+h,'#fff');p.restore()
  }
  paintGlove(m)
 }
 if(g.impacto>.48||g.bateLuvas>.94){
  const palma=!!g.bateLuvas;
  const y=palma?-41:-6,x=palma?0:-g.lado*3;
  for(const s of [-1,1]){
   const a=x+(palma?10:6)*s;
   px(a-1,y-7,2,4,'#ffda31');px(a+s*3-1,y-4,3,2,'#fffdb4')
  }
 }
 if(g.terra>0&&g.terra<1){
  const f=g.terra,m=rig.parts[g.lado===1?1:0];
  for(let i=0;i<8;i++){
   const x=m.wx+g.lado*(i-2)*3*f,y=19-4*f*(1-f)*(4+i%4*2);
   px(x,y,3,2,['#a1ed3b','#397e19','#9e5329'][i%3])
  }
 }
}
