// O mesmo esqueleto conduz a corrida no campo, no guia e no replay.
// Retorna uma pose em unidades de sprite, independente da resolução da tela.
function passada(r,t,voo=0,raio=8){
 const restante=r.total-t,antes=r.preparo?clamp(t/r.preparo):1;
 let c=clamp((t-r.preparo)/r.percurso);
 const parado=1-easeKeeper(c/.22);
 const ultima=clamp(1-restante/r.final);
 const relaxa=1-easeKeeper(voo*1.4);
 const chute=easeKeeper((ultima-.42)/.58);
 const nervoso=r.estilo==='Nervoso',forte=r.estilo==='Potente'||r.cava;
 if(r.finta==='freio'||nervoso){
  const f=r.finta==='freio'?.93:.48;
  const quebra=c<.38?c*1.28:c<.63?.4864+.08*(c-.38):.5064+(c-.63)*.4936/.37;
  c=mix(c,quebra,f)
 }
 if(r.estilo==='Explosivo'||r.finta==='arranque')c=mix(c,c*c,.67);
 const firme=easeKeeper((c-.60)/.40);
 const troca=r.finta==='quadril'?(2*easeKeeper((ultima-.01)/.46)-1):1;
 const quadril=r.amplitude*r.quadril*troca*easeKeeper((c-.24)/.68)*relaxa;
 const direcao=r.apoio*r.amplitude*firme;
 const cabeca=r.olhar*easeKeeper((antes-.05)/.4)*parado;
 const vertical=r.altura*r.amplitude*firme*relaxa;
 const passos=c*4*Math.PI,ritmo=Math.sin(passos)*(1-firme);
 const folego=Math.sin(antes*Math.PI)**2*parado;
 const estende=forte?1.25:1;
 const recuo=(firme*(1-chute))*estende;
 const finaliza=Math.sin(Math.PI*clamp(voo*1.45))*(r.cava?.38:1);
 const tri=(r.finta==='curta'?1-.36*Math.sin(Math.PI*c):1);
 const olhar=nervoso?Math.sin(t*.018)*.9*parado:0;
 const inclina=quadril*.202+cabeca*.055+ritmo*.069-finaliza*.16;
 // Quem vem pela direita bate com a esquerda. No meio, conserva
 // uma aproximação curta por fora da bola, mesmo na cavadinha.
 const lado=r.corrida<0?-1:1;
 const a=Math.cos(inclina),b=Math.sin(inclina),largura=1-.10*Math.abs(quadril);
 const avanco=easeKeeper(c),fim=raio+17;
 const inicio=r.distancia??(fim+(r.corrida?21*r.amplitude:12));
 const dx=-lado*mix(inicio,fim,avanco);
 const dy=raio+mix(r.recuo??7,1,avanco);
 // A base dos pés fica no gramado mesmo com o tronco inclinado.
 // Desfaz rotação e escala do sprite antes de posicionar cada articulação.
 const local=(x,y)=>[(x*a+y*b)/largura,y*a-x*b];
 const act={front:false,hip:-1.5*Math.abs(ritmo)+vertical*1.2,
  look:{tilt:cabeca*.22+olhar*.07},cabeca:cabeca*4+olhar+quadril*1.6,
  chest:folego*2.6-vertical*3.6,nod:vertical*3.6-folego*1.5,
  largura,olhar:cabeca,quadril,
  arms:bothSides(s=>{
   const abre=firme*relaxa*(1-vertical*.46);
   const balanco=ritmo*s;
   return armPose(s,13+abre*4+balanco*3,-1-abre*4-balanco*4,13+abre*10+s*quadril*2+balanco*5,
    Math.min(8-4*firme,6-abre*11+vertical*6+s*(quadril*5+recuo*4)-balanco*9))
  }),
  legs:bothSides(s=>{
   const levanta=Math.max(0,s*ritmo)*tri;
   const bate=s===lado;
   const solta=finaliza*(r.cava?.6:1);
   let x=s*(8+2*levanta),y=29-11*levanta;
   let joelho=s*(6+3*levanta),altura=16-6*levanta;
   if(bate){
    // Só a ponta da chuteira encontra a circunferência. O calcanhar
    // recua antes do balanço e segue para cima com a saída da bola.
    const contatoY=32-dy-6.5*largura*s*b-1.4*a+raio*.12;
    x=s*(8+2*levanta-3*recuo);
    y-=11*recuo;
    const ponta=17-6.5*largura*a+1.4*s*b;
    x=mix(x,s*(ponta+solta*8),chute);
    y=mix(y,contatoY-14*solta,chute);
    joelho+=s*(3*recuo+chute*2+solta*4);
    altura-=3*recuo+solta*9
   }else{
    x-=s*1.5*firme;
    joelho+=s*firme*2+quadril
   }
   const [fx,fy]=local(x,y),[kx,ky]=local(joelho,altura);
   return {fx,fy,kx,ky,apoio:direcao,plantado:bate?0:firme}
  })
 };
 return {act,inclina,dx,dy}
}
function desenharCobrador(r,t,voo,meio,bolaY,tamanho,team,raio,g=ctx){
 const un=tamanho/67;
 const {act,inclina,dx,dy}=passada(r,t,voo,raio/un);
 act.team=team;
 if(g!==ctx){act.slot=0;act.number=10}
 const x=meio+dx*un,base=bolaY+dy*un;
 oval(x,base,tamanho*.263,tamanho*.04,'#02102d6b',g);
 athlete(false,x,base-32*un,tamanho,inclina,0,0,null,null,act,g)
}
// Os chutes controlados pelo usuário usam a mesma geometria de contato.
// A trajetória da mira e os 410 ms de corrida permanecem os mesmos.
function batidaManual(avanco,voo,meio,bolaY,tamanho,team,raio,distancia,altura,g=ctx){
 const un=tamanho/67;
 const r={total:410,preparo:0,percurso:278,final:132,amplitude:.75,
  corrida:1,apoio:0,quadril:0,olhar:0,altura:0,estilo:'Técnico',
  distancia:distancia/un,recuo:altura/un};
 desenharCobrador(r,410*avanco,voo,meio,bolaY,tamanho,team,raio,g)
}
function peDeApoio(x,y,leg){
 const d=leg.apoio;
 const ponta=Math.round(9*d);
 const altura=Math.round(5*leg.plantado);
 const px1=x+ponta;
 poly([x-3,y+2,x-4,y-2,px1-3,y-altura-1,px1+3,y-altura-1,x+4,y-1,x+3,y+3],ink,2);
 px(px1-2,y-altura,6,2,'#ffdd36');px(px1-1,y-altura,3,1,'white');
 px(x-2,y+1,5,1,'#fff')
}
function tempoVisual(){
 if(mode==='defend')return leitura.t;
 if(mode==='run')return leitura.r.total-410+elapsed;
 return leitura.r.total
}
function ajusteDeLuvas(rig,t){
 // Aperto alternado das munhequeiras durante a preparação de uma decisão.
 const f=easeKeeper(t/180)*(1-easeKeeper((t-920)/270));
 if(!f)return;
 for(const [i,m] of rig.parts.entries()){
  const s=i?1:-1,aperta=Math.sin(t*.011)*s;
  m.wx=mix(m.wx,s*(4+aperta*3),f);m.wy=mix(m.wy,-5+aperta*3,f);
  m.ex=mix(m.ex,s*14,f);m.ey=mix(m.ey,-3,f);m.front=f>.1
 }
}
function posicaoAntecipada(){
 const {r,escolha:s}=leitura;
 const t=tempoVisual(),resto=r.total-t;
 const peso=s?easeKeeper((s.ms-resto)/150):0;
 const lado=s?2*s.x-1:0;
 const carga=easeKeeper((415-resto)/415);
 const passos=(1-carga)*(1-peso);
 const rig=prepararPostura(t,perfilNaMeta(),passos,.32+carga*.57+peso*.15*(1-carga));
 if(!s){
  const centro=easeKeeper((270-resto)/270);
  if(centro>0){
   const firme=misturarPose(rig,keeperRig(0,0,0,0,0,0),centro);
   rig.parts=firme.parts
  }
 }
 if(decisive&&!reducedMotion)ajusteDeLuvas(rig,t);
 rig.angle=lado*peso*.18;
 for(const [i,m] of rig.parts.entries()){
  const dir=i?1:-1;
  m.wx+=lado*peso*3;m.wy-=Math.max(0,dir*lado)*peso*6;
  m.kx+=lado*peso*3
 }
 apoioDaPose(rig);
 const size=GH*.75;
 const x=C+G*(.014*passos*Math.sin(t*.004)+.047*lado*peso);
 return {x,y:B-rig.support*size/67,rig,size,stretch:0,clearance:0}
}
function marcarSalto(){
 const {escolha:s,r,t}=leitura;
 if(!s)return;
 const pulso=clamp((s.ms-r.total+t)/290);
 const x=L+s.x*G,y=T+s.y*GH;
 const cor=s.faixa==='perfeito'?'#ffe146':'#60ffe1';
 ctx.save();ctx.globalAlpha=1-.43*pulso;
 target(x,y,cor,clamp(G*.038,8,21)+(reducedMotion?0:6*(1-pulso)));
 ctx.restore()
}
function brilhoDefesa(pose){
 if(elapsed>850||reducedMotion)return;
 const t=elapsed/850;
 const r=pose.size;
 ctx.save();ctx.globalAlpha=Math.sin(Math.PI*t);
 for(let i=0;i<11;i++){
  const f=i*2.4,d=r*(.21+.52*t);
  const x=pose.x+d*Math.cos(f),y=pose.y+d*Math.sin(f)-r*.16*t;
  twinkle(x,y,Math.max(2,G*.012)*(1-t*.35))
 }
 ctx.restore()
}
