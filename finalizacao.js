// Movimento do cobrador. Coordenadas relativas ao centro da bola, em unidades
// do sprite. A física e o relógio do jogo são as únicas fontes do instante do chute.
const gestoChute={
 // recuo, altura do balanço, tempo do ápice, retorno, giro, braço de apoio
 colocada:{recuo:10,alto:10,pico:116,fim:320,giro:.83,abre:1.03},
 meia:{recuo:13,alto:15,pico:106,fim:345,giro:1,abre:1.16},
 rasteira:{recuo:5,alto:5.8,pico:66,fim:240,giro:.52,abre:.78},
 cavadinha:{recuo:6.4,alto:9,pico:104,fim:312,giro:.46,abre:.88}
};
// Mesmo índice de corridas82. Defasagem, inclinação, abertura do cotovelo e
// cadência pertencem ao cobrador, não são sorteadas a cada quadro ou replay.
const assinaturaChute=[
 // antecipação, tronco, cotovelo, passos de aproximação, altura do punho
 [.03,1,1,3,.05], [.11,1.17,1.1,3,.21],[-.06,.92,1.07,3,-.24],
 [.14,.78,.88,1,-.12],[.08,1.06,1.12,3,.28],[.01,.98,.94,5,-.05],[-.04,1.12,1.03,3,.32]
];
function passada(r,t,voo=0,raio=8){
 const estilo=r.estilo82??0,lado=r.pe??(r.corrida<0?-1:1);
 const [cedo,torso,cotovelo,passos,pulso]=assinaturaChute[estilo];
 const [,tamanho,arco,bracos,carga,extensao]=corridas82[estilo];
 const tipo=r.batida?.tipo??(r.cava?'cavadinha':'meia'),g=gestoChute[tipo];
 const perfil=perfisChuteira[tipo],contato=contatoChuteira(tipo,raio);
 const antes=r.preparo?clamp(t/r.preparo):1,run=clamp((t-r.preparo)/r.percurso);
 const q=1-(r.total-t)/r.final,ms=voo*(r.batida?.duracao??(tipo==='cavadinha'?615:410));
 const smooth=(a,b,v)=>easeKeeper((v-a)/(b-a));
 const onda=(a,b,c,d,v)=>smooth(a,b,v)*(1-smooth(c,d,v));
 let c=run,salto=0;
 switch(estilo){
  case 1:c*=.45+.55*c;break;
  case 2:c=c<.34?1.34*c:c<.60?.4556+.09*(c-.34):.479+(c-.6)*1.3025;break;
  case 3:c=1-(1-c)**1.38;break;
  case 4:salto=(reducedMotion?1.5:5.8)*Math.sin(Math.PI*clamp((c-.39)/.51))**2;c+=.048*Math.sin(Math.PI*2*c);break;
  case 5:c+=.058*Math.sin(c*4*Math.PI);break;
  case 6:c*=1.42-.42*c;break
 }
 if(r.finta==='freio'||r.estilo==='Nervoso'){
  const pausa=c<.38?1.28*c:c<.63?.4864+.08*(c-.38):.5064+(c-.63)*.4936/.37;
  c=mix(c,pausa,r.finta==='freio'?.93:.45)
 }
 if(r.estilo==='Explosivo'||r.finta==='arranque')c=mix(c,c*c,.67);
 const ultimo=smooth(.56,1,c),parado=1-smooth(0,.24,c);
 const rit=c*passos*Math.PI,passo=Math.sin(rit)*(1-ultimo);
 const respiracao=Math.sin(Math.PI*antes)**2*parado;
 const amplitude=r.amplitude??.75,olhar=(r.olhar||0)*smooth(.05,.45,antes)*parado;
 const finta=r.finta==='quadril'?2*smooth(.01,.47,q)-1:1;
 const pista=(r.quadril||0)*amplitude*finta*smooth(.26,.89,c)*(1-smooth(.24,.99,q));
 const vertical=(r.altura||0)*amplitude*ultimo*(1-smooth(.35,1,q));
 // O último passo se sobrepõe ao recuo. Cada articulação acelera no seu tempo.
 const u=q+ms/150,apoio=smooth(-.61,.2,q);
 const fim=Math.min(g.fim*(.9+.1*extensao),r.batida?.duracao??g.fim);
 const repouso=smooth(g.pico*.8,fim,ms);
 const recuo=onda(-.47,.38,.4,1,q);
 const flexao=onda(-.16,.29,.32,1.18,u);
 const rotacao=smooth(.26,1.31,u)*(1-smooth(g.pico*.66,fim,ms));
 const passa=Math.sin(Math.PI*.5*clamp(ms/g.pico))*(1-smooth(g.pico,fim,ms));
 const retorno=onda(g.pico,g.fim*.74,g.fim*.74,fim,ms);
 const vento=(!reducedMotion && r.batida?.chuva) ? .48*passa : 0;
 const peso=g.giro*torso,carrega=ultimo*(1-repouso);
 const centro=raio+eixoCobrador;
 const distancia=r.distancia??(raio+17+(r.corrida?21*amplitude:12)*tamanho);
 const caminho=mix(distancia,centro+2.6,easeKeeper(c))+(arco+2*(r.corrida||0)*lado)*Math.sin(Math.PI*c)**2;
 const dx=lado*(-caminho+.85*passo-1.2*flexao+2.6*repouso+3.85*rotacao+1.3*passa+vento);
 const dy=raio+mix(r.recuo??7,1,easeKeeper(c))-salto;
 // Os ombros torcem em sentido contrário à bacia. A cabeça acompanha a
 // gola e compensa parte da inclinação, sem denunciar a direção da bola.
 const inclina=lado*(-.075*parado+.085*passo-.045*carrega-.13*peso*flexao-.089*peso*rotacao+.076*passa+.035*retorno)+.066*pista;
 const ombroX=lado*(.96*passo-1.7*flexao*torso-.83*carrega+2.35*peso*passa);
 const quadril=.8*pista+lado*(.34*passo+.65*recuo-.74*rotacao-.28*passa);
 const largura=1-.096*Math.abs(quadril)-.052*passa;
 const hip=-1.65*passo**2+2.8*flexao-1.6*passa+.9*retorno+.42*vertical;
 const chest=2.4*respiracao-.65*passo**2-1.12*vertical-1.35*flexao-(tipo==='cavadinha'?-.9:2.1*peso)*passa;
 const sy=4+Math.round(hip)-15-Math.round(chest);
 const cos=Math.cos(inclina),sin=Math.sin(inclina);
 const local=(x,y)=>{const X=x-dx,Y=y-dy+32;return [(X*cos+Y*sin)/largura,Y*cos-X*sin]};
 // Levar primeiro o ombro de apoio para fora, depois o cotovelo e o punho.
 // O braço de chute fica dobrado e abre só quando a perna passa pela bola.
 const abrir=(atras,soltar)=>smooth(-1.22-cedo+atras,.46-cedo+atras,q)*(1-smooth(soltar,fim*.73+soltar*.35,ms));
 const arms=bothSides(s=>{
  const apoioLateral=s!==lado,contra=s*lado;
  const oscilacao=contra*bracos*passo;
  const punho=contra*bracos*Math.sin(rit-.48)*smooth(0,.25,c)*(1-ultimo);
  const alavanca=abrir(0,0),distal=abrir(.33,28);
  const sup=apoioLateral?
    .5+.28*oscilacao+alavanca*(.81*g.abre+.25*cotovelo-.15*vertical)-.23*retorno:
    .5+.28*oscilacao+.49*recuo+.52*passa*cotovelo-.17*flexao;
  const inf=apoioLateral?
    -.13+.91*punho+distal*(1.49*g.abre+.28+pulso-.2*vertical)-.36*retorno:
    -.13+.87*punho-.27*flexao-.14*rotacao+.73*passa+.56*retorno;
  const ex=8+9.3*Math.sin(sup),ey=sy+2+9.3*Math.cos(sup);
  const arm=armPose(s,ex,ey,ex+8.1*Math.sin(inf),ey+8.1*Math.cos(inf));
  arm.ex+=ombroX;arm.wx+=ombroX;
  return arm
 });
 const legs=bothSides(s=>{
  const bate=s===lado,levanta=Math.max(0,s*lado*passo)*(r.finta==='curta'?.66:1);
  const fase=rit/Math.PI+(bate?0:1),fracao=fase-Math.floor(fase);
  const noChao=Math.floor(fase)%2===1;
  const passadaX=Math.min(5.1,Math.max(0,distancia-centro-2.6)/passos*.49);
  const compensacao=(noChao?1-2*fracao:2*easeKeeper(fracao)-1)*passadaX*
   Math.sin(Math.PI*c)*(1-ultimo);
  let x=dx+s*(8-2.2*levanta)+lado*compensacao,y=dy-3-10*levanta;
  let ang=.46*levanta,sx=1,sy=1;
  if(bate){
   // Canela atrasada em relação à coxa. A curva entra tangente na bola e
   // fecha para o eixo do corpo depois do contato, sem abrir a perna para fora.
   const golpe=clamp((q-(tipo==='rasteira'?.48:.25))/(tipo==='rasteira'?.52:.75));
   const aceleracao=golpe*golpe;
   const atras=centro-2.3+.68*recuo;
   const alvoX=mix(-atras,-contato.x,aceleracao);
   const alvoY=mix(raio-2.85,contato.y,smooth(.53,1,q))-g.recuo*(.85+.15*carga)*recuo;
   const fecha=smooth(.12,1,ms/g.pico)*(1-repouso);
   const passaX=(tipo==='rasteira'?1.22:2.4)*Math.sin(Math.PI*clamp(ms/(g.pico*1.22)));
   const fecho=(tipo==='meia'?1.7:tipo==='colocada'?1.3:.35)*fecha;
   x=mix(x,lado*(mix(alvoX,-centro+6.5,repouso)+passaX-fecho),smooth(.62,.98,c));
   y=mix(y,mix(alvoY,raio-2.65,repouso)-g.alto*passa*(.83+.17*extensao),smooth(.62,.98,c));
   const abre=smooth(.42,1,q);
   ang=mix(ang,.73*recuo+perfil.ang*abre,ultimo);
   ang=mix(ang,-.12,repouso)-(tipo==='cavadinha'?.57:.24)*passa;
   sx=mix(1,perfil.sx,abre*(1-repouso));sy=mix(1,perfil.sy,abre*(1-repouso))
  }else{
   const estica=onda(-.94,-.42,-.42,.18,q);
   x=mix(x,-lado*(centro+4.35),apoio);
   y=mix(y,raio-3.35,apoio)-5.8*estica;
   ang=mix(ang,-.21+s*(r.apoio||0)*amplitude*.25*(1-repouso)+.15*passa,apoio)
  }
  const [fx,fy]=local(x,y);
  const avanca=onda(.22,.83,1.28,2.51,u);
  const kx=mix(s*4,fx,.43)+s*(1.1+.65*levanta-(bate?.75*avanca:1.4*flexao));
  const ky=mix(4+hip,fy,.48)+(bate?3.1*recuo-3.2*avanca-1.8*passa:-1.6*flexao);
  return {fx,fy,kx,ky,tecnica:bate?tipo:null,angulo:inclina,largura,
   plantado:bate?0:apoio,angChute:ang,sxChute:sx,syChute:sy}
 });
 const act={peDeChute:lado,front:false,hip,chest,quadril,largura,ombroX,arms,legs,
  look:{tilt:-.53*inclina+.04*olhar},cabeca:olhar*1.14+.45*passo,
  nod:1.7*flexao+.76*passa-1.5*respiracao+vertical,olhar:.4*olhar};
 return {act,dx,dy,inclina,salto}
}
