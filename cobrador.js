// Reações pós-cobrança. O resultado já foi calculado quando este sorteio ocorre.
const repertorio={
 gol:['pulo','bracos','torcida','marra','ouvido','aviao','deslize','samba','soco','coracao'],
 erro:['cabeca','rosto','cintura','incredulo','grama','curvado']
};
// A cobrança tem uma única decisão de mostrar ou pular os gestos.
// As quatro filas são independentes e ficam salvas junto com a sequência.
let reacao=null,reacaoGoleiro=null;
const inicioDoGesto=185;
const tempoDoGestoGoleiro=850;
function tempoDeResultado(){
 // Dá ao goleiro a mesma janela de reação depois de saltos altos ou baixos.
 if(reacaoGoleiro)return reacaoGoleiro.inicio+tempoDoGestoGoleiro;
 if(replaying)return 1030;
 if(!reacao)return 1180;
 return result==='save'||woodwork?1780:1450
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
  const animacoes=gol?['silencio','escudo','ouvido','deslize','torcida']:['desaba','cabeca','incredulo','rosto'];
  cobrador=derby?proximoGesto(memoria,'classico-'+tipo,animacoes):proximoGesto(memoria,tipo,repertorio[tipo]);
  const opcoes=derby?(gol?['indignado','gramado','rosto','cabeca']:['desafia','muralha','dedo','salto']):repertorioGoleiro[resultado];
  if(opcoes&&lance?.tipo!=='encaixe'){
   const nome=proximoGesto(memoria,derby?'classico-gk-'+(gol?'gol':'erro'):resultado,opcoes);
   const inicio=Math.max(780,keeperPose(1,0).recuperadoEm,woodwork?960:0);
   goleiro={nome,inicio}
  }
 }
 put('reacoes71',memoria);
 return [cobrador,goleiro]
}


// Coordenadas locais dos jogadores. O gesto parte do fim da passada de chute.
// Todos os tempos vêm do lance gravado, inclusive no replay a 0,4×.
function poseCobrador(gesto,t){
 const ease=(inicio,fim)=>easeKeeper((t-inicio)/(fim-inicio));
 const arco=(inicio,fim)=>{const v=clamp((t-inicio)/(fim-inicio));return 4*v*(1-v)};
 const a=ease(.04,.35),b=ease(.22,.5);
 const pos={x:0,salto:0,angulo:0,hip:0,chest:0,nod:0,frente:false};
 const pernas=(faz)=>pos.legs=bothSides(faz);
 const bracos=(faz)=>pos.arms=bothSides(faz);
 const abrir=(ex,ey,wx,wy,frente=false)=>bracos(s=>armPose(s,ex,ey,wx,wy,frente));
 const passo=(s,kx,ky,fx,fy)=>({kx:s*kx,ky,fx:s*fx,fy});
 const sorrir=()=>{pos.frente=true;pos.face='joy'};
 const balanco=(periodo,atraso=0)=>Math.sin(2*Math.PI*(t-atraso)/periodo);

 switch(gesto){
  case 'silencio':{
   pos.frente=true;
   const fala=ease(.2,.51),caminha=arco(.07,.44);
   pos.x=5*a;pos.angulo=.045*a;pos.chest=1.4*a;pos.silencio=fala;
   pos.look={tilt:.08*fala,grin:.55*fala,dir:-1};
   pernas(s=>passo(s,6,16-(s>0?6*caminha:0),9,29-(s>0?8*caminha:0)));
   bracos(s=>s>0?armPose(s,13,-3,12-12*fala,5-16*fala,true):armPose(s,18,-7,28,-11-8*b));
   break
  }
  case 'escudo':{
   sorrir();
   const bate=arco(.25,.53)+arco(.57,.85),pisa=arco(.03,.34);
   pos.hip=-2*pisa;pos.chest=1.8*b-1.6*bate;pos.nod=-2*b;
   pos.angulo=-.065*bate;pos.x=-5*a;
   bracos(s=>s>0?armPose(s,15,-5,10-6*bate,-11+5*bate,true):armPose(s,17,-12-7*b,21,-12-21*b));
   pernas(s=>passo(s,7,16,s>0?7:11,29-(s<0?7*pisa:0)));
   break
  }
  case 'desaba':{
   pos.frente=true;pos.face='frustrado';pos.baixo=true;
   const cai=ease(.11,.54),balanca=balanco(.42,.47)*cai;
   pos.hip=11*cai;pos.chest=-4*cai;pos.nod=5*cai;
   pos.cabeca=1.8*balanca;pos.angulo=.048*balanca;
   pernas(s=>passo(s,7,16+13*cai,10,29-6*cai));
   abrir(14,-7-6*cai,6,-4-16*cai,true);
   break
  }
  case 'pulo':{
   // Agacha, salta com impulso das duas pernas e amortece a aterrissagem.
   sorrir();
   const voo=arco(.28,.83),flex=arco(.06,.28)+arco(.83,1.08);
   const alto=ease(.13,.42)-.72*ease(.77,1.09);
   pos.salto=14*voo;pos.hip=5*flex;pos.chest=1.5*voo;
   pos.x=7*ease(.22,.83);pos.angulo=.09*voo;
   pernas(s=>passo(s,6+flex*4+voo*6,16+flex*2-voo*(s===1?10:5),8+7*voo,29-voo*(s===1?12:7)));
   abrir(15+3*alto,-2-15*alto,16+8*alto,7-36*alto);
   break
  }
  case 'bracos':{
   sorrir();
   const estica=ease(.05,.49),respira=balanco(.65,.31);
   pos.chest=1.6*estica;pos.nod=-1.5*estica;
   abrir(14,-16-7*estica,12+3*respira,-32-7*estica+respira);
   pernas(s=>passo(s,7,16,8+3*a,29));
   break
  }
  case 'torcida':{
   // De costas para a câmera, pede mais barulho às arquibancadas com as duas palmas.
   const onda=.5+.5*balanco(.43,.18);
   pos.hip=3*(1-onda)*a;pos.x=3*balanco(.86)*a;
   pos.angulo=.07*balanco(.86)*a;pos.nod=-2*onda*a;
   abrir(18,-5-13*onda,29-10*onda,-6-25*onda);
   pos.palmas=onda*a;
   break
  }
  case 'marra':{
   pos.frente=true;
   const cruzar=ease(.2,.52);
   pos.nod=-2*cruzar;pos.chest=1.8*cruzar;
   pos.look={tilt:-.10*cruzar,grin:.55*cruzar,dir:1,wink:t>.56&&t<.72};
   pos.angulo=-.048*b;
   pernas(s=>passo(s,7+s*2,16,8+b*(s>0?5:1),29));
   bracos(s=>armPose(s,14,-2+s*1.5,13-21*cruzar,4-(10-s*2)*cruzar,true));
   break
  }
  case 'ouvido':{
   // Mantém o olhar no goleiro. A mão direita fica em concha junto à orelha.
   const escuta=ease(.12,.41),inclina=escuta*(.16+.043*balanco(.57));
   pos.angulo=inclina;pos.look={tilt:inclina*.4};
   pos.hip=1.7*b;pos.x=4*escuta;
   bracos(s=>s>0?armPose(s,20,-11,10,-20,true):armPose(s,14,-1,8,4,true));
   pos.escuta=escuta;pos.pulso=.5+.5*balanco(.41);
   break
  }
  case 'aviao':{
   sorrir();
   const curva=balanco(1.02,.19),corrida=balanco(.38);
   pos.x=-7*arco(0,.35)+32*ease(.17,1.32);
   pos.angulo=.24*curva*a;
   pos.hip=-1.2*Math.abs(corrida)*a;
   pernas(s=>{
    const passoAlto=Math.max(0,s*corrida)*a;
    return passo(s,6+3*passoAlto,16-6*passoAlto,8+4*passoAlto,29-12*passoAlto)
   });
   abrir(20,-10,32,-11-2*balanco(.61));
   break
  }
  case 'deslize':{
   sorrir();
   const cai=ease(.12,.47),pista=clamp((t-.25)/.88);
   pos.hip=13*cai;pos.x=6*a+33*(1-(1-pista)**2);
   pos.angulo=-.16*cai;pos.chest=cai;pos.nod=-1.3*cai;
   pernas(s=>passo(s,6+3*cai,16+13*cai,8+7*cai,29-(s<0?8:5)*cai));
   abrir(18,-6-7*cai,27,-1-20*cai);
   pos.relva=clamp((t-.32)/.74);pos.rastro=true;
   break
  }
  case 'samba':{
   sorrir();
   const gingado=balanco(.54,.12)*a,batida=Math.abs(gingado);
   pos.x=6*gingado;pos.angulo=-.145*gingado;pos.hip=3*(1-batida)*a;
   bracos(s=>armPose(s,16,-7+s*gingado*5,18-6*s*gingado,-17+8*s*gingado));
   pernas(s=>{const joelho=Math.max(0,s*gingado);return passo(s,6+4*joelho,16-10*joelho,9-4*joelho,29-11*joelho)});
   pos.ritmo=a;pos.pulso=gingado;
   break
  }
  case 'soco':{
   sorrir();
   const punho=ease(.15,.39)-.8*ease(.44,.64)+.8*ease(.65,.86)-.38*ease(.9,1.2);
   const impulso=arco(.15,.52)+arco(.65,1.02);
   pos.x=4*punho;pos.angulo=.11*punho;pos.chest=2*punho;
   bracos(s=>s===1?armPose(s,14,-5-18*punho,11+6*punho,-12-26*punho,true):armPose(s,14,-2,9,3,true));
   pernas(s=>s<0?passo(s,7,16-9*impulso,8,29-10*impulso):passo(s,6,16,9,29));
   break
  }
  case 'coracao':{
   sorrir();
   const junta=ease(.17,.44);
   pos.chest=b;pos.nod=1.3*b;
   abrir(14,-2,12-9*junta,6-13*junta,true);
   pos.coracao=ease(.36,.5);pos.pulso=arco(.46,.69)+arco(.76,.99);
   break
  }
  case 'cabeca':{
   pos.nod=3*a;pos.hip=2*a;pos.angulo=-.065*b;
   abrir(19,-14,7,-26,true);
   break
  }
  case 'rosto':{
   pos.frente=true;pos.face='susto';
   pos.hip=2*b;pos.nod=4*b;pos.angulo=.047*balanco(.7)*b;
   abrir(11,-6,4,-17,true);pos.cobre=b;
   break
  }
  case 'cintura':{
   pos.frente=true;pos.face='frustrado';
   pos.nod=3*b;pos.angulo=.063*b;
   pos.cabeca=2.5*b*balanco(.55);
   abrir(16,-3,9,3,true);
   pernas(s=>passo(s,7,17,8+4*a,29));
   break
  }
  case 'incredulo':{
   pos.frente=true;pos.face='susto';
   const ombros=arco(.22,.63)+arco(.64,1.12)*.65;
   pos.chest=2.2*ombros;pos.nod=-a;pos.angulo=-.08*b;
   abrir(17,-4,25,-11-5*ombros);
   pos.duvida=b;
   break
  }
  case 'grama':{
   const recuo=arco(.05,.37),chute=arco(.37,.81);
   pos.nod=2.7*a;pos.angulo=-.1*chute;
   pernas(s=>s<0?passo(s,7,16,8,29):passo(s,6-recuo*4+chute*8,16-6*chute,8-recuo*9+15*chute,29-11*recuo-8*chute));
   bracos(s=>armPose(s,14+chute*3,-2,14+8*chute,6-13*chute));
   pos.relva=clamp((t-.39)/.43);
   break
  }
  case 'curvado':{
   pos.frente=true;pos.face='frustrado';
   const abaixa=ease(.18,.59);
   pos.hip=6*abaixa;pos.chest=-6*abaixa;pos.nod=6*abaixa;
   pernas(s=>passo(s,6+4*abaixa,16-abaixa,8+5*abaixa,29));
   abrir(13,1,10,5,true);
   break
  }
 }
 // O corpo gira no eixo dos pés. Os braços partem da postura do chute.
 pos.front=pos.frente&&t>=.125;
 if(pos.frente)pos.turn=1-.58*arco(.015,.235);
 if(!pos.front)pos.face=null;
 if(genteNova&&pos.front&&!reducedMotion){
  if(pos.face==='joy'){pos.nod-=1.8*arco(.2,.48);pos.chest+=.78*arco(.22,.61)}
  if(pos.face==='frustrado'){if(t<.53)pos.face='susto';pos.nod+=1.55*ease(.36,.95);pos.chest-=.78*ease(.45,1)}
 }
 const juntar=ease(.025,pos.frente ? .31 : .26);
 pos.angulo=mix(-.086,pos.angulo,ease(0,.19));
 for(const [i,m] of pos.arms.entries()){
  const lado=i?1:-1,altura=pos.hip-pos.chest;
  m.ex=mix(lado*13,m.ex,juntar);m.ey=mix(0,m.ey+altura,juntar);
  m.wx=mix(lado*12,m.wx,juntar);m.wy=mix(7,m.wy+altura,juntar)
 }
 return pos
}

// Detalhes na mesma grade de pixels da camisa e do rosto.
function detalhesDoGesto(act,skin){
 if(act.silencio>.35){
  const {wx,wy}=act.arms[1],l=Math.round(7*act.silencio);
  px(wx-2,wy-l,4,l+1,ink);px(wx-1,wy-l+1,2,l,skin)
 }
 if(act.coracao>.2){
  const z=act.pulso>.53?1.4:1;
  p.save();p.translate(0,-8);p.scale(z,z);
  const linhas=['.##.##.','#######','#######','.#####.','..###..','...#...'];
  for(const borda of [1,0])linhas.forEach((linha,y)=>{
   for(let j=0;j<linha.length;j++)if(linha[j]==='#')px(j-3-borda,y-3-borda,1+2*borda,1+2*borda,borda?ink:y>=3?'#d80c49':'#ff3168')
  });
  px(-2,-2,2,1,'#ffe6df');p.restore()
 }
 if(act.cobre>.4){
  for(const {wx,wy} of act.arms){
   px(wx-3,wy-5,6,7,ink);px(wx-2,wy-4,4,7,skin);
   px(wx-1,wy-4,1,4,'#fff4')
  }
 }
 if(act.escuta>.6){
  const m=act.arms[1];
  px(m.wx-1,m.wy-4,3,7,skin);px(m.wx,m.wy-4,2,2,'#ffce9e');
  const d=act.pulso>.5?2:0;
  for(let j=-1;j<=1;j++){
   px(17+d-Math.abs(j)*2,m.wy-2+j*5,5,2,'#ffcb28');
   px(20+d-Math.abs(j)*2,m.wy-2+j*6,3,2,'#ffffcc')
  }
 }
 if(act.palmas>.08||act.duvida>.25){
  for(const [i,m] of act.arms.entries()){
   const s=i?1:-1;
   px(m.wx+(s>0?-2:-5),m.wy-3,8,5,ink);
   px(m.wx+(s>0?-1:-4),m.wy-2,6,3,skin);
   if(act.palmas>.6){
    px(m.wx-1,m.wy-9,2,4,'#fffbd2');px(m.wx+4*s,m.wy-7,2,3,'#ffca15')
   }
  }
 }
 if(act.ritmo>.6){
  for(const s of [-1,1]){
   const x=26*s-2,y=-32+Math.round(s*act.pulso*4);
   px(x-2,y+6,6,5,ink);px(x+1,y-1,4,10,ink);px(x+1,y-1,7,5,ink);
   const cor=s>0?'#fff260':'#69faff';
   px(x-1,y+7,4,3,cor);px(x+2,y,2,9,cor);px(x+2,y,5,3,cor)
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
 const pose=poseCobrador(reacao,(elapsed-inicioDoGesto)/1000);
 const unidade=h/67;
 x+=unidade*pose.x;
 // O pé ou joelho mais baixo toca a grama quando o corpo se inclina.
 const sen=Math.sin(pose.angulo),cos=Math.cos(pose.angulo);
 let apoio=0;
 for(const perna of pose.legs||[{kx:-6,ky:16,fx:-8,fy:29},{kx:6,ky:16,fx:8,fy:29}]){
  const {kx,ky,fx,fy}=perna;
  apoio=Math.max(apoio,fx*sen+fy*cos+4,kx*sen+ky*cos+4)
 }
 const elevacao=pose.salto+(apoio-33)*(1-clamp(pose.salto/2));
 figure(x,ground,h,pose,pose.angulo,elevacao*unidade);
 gramaSolta(x,ground,unidade,pose)
}
