// O mesmo esqueleto conduz a corrida no campo, no guia e no replay.
// Retorna uma pose em unidades de sprite, independente da resolução da tela.
function passada(r,t,voo=0,raio=8){
 const restante=r.total-t,antes=r.preparo?clamp(t/r.preparo):1;
 let c=clamp((t-r.preparo)/r.percurso);
 const parado=1-easeKeeper(c/.22);
 const ultima=clamp(1-restante/r.final);
 const relaxa=1-easeKeeper(voo*1.4);
 const chute=easeKeeper((ultima-.42)/.58);
 const estilo=r.estilo82??0,lado=r.pe??(r.corrida<0?-1:1);
 const [,tamanho,arco,bracos,carga,extensao]=corridas82[estilo];
 const tipo=r.batida?.tipo??'meia';
 const nervoso=r.estilo==='Nervoso';
 // A última passada continua no mesmo instante para quem defende.
 // O ritmo anterior varia sem mexer no prazo nem no alvo.
 let salto=0;
 switch(estilo){
  case 1: c=c*(.45+.55*c);break;
  case 2: c=c<.34?1.34*c:c<.60?.4556+.09*(c-.34):.479+(c-.6)*1.3025;break;
  case 3: c=1-(1-c)**1.38;break;
  case 4:{
   const u=clamp((c-.47)/.41);
   salto=4*u*(1-u)*(reducedMotion?2:7);
   c+=.048*Math.sin(Math.PI*2*c);break
  }
  case 5: c+=.058*Math.sin(c*4*Math.PI);break;
  case 6: c=c*(1.42-.42*c);break
 }
 if(r.finta==='freio'||nervoso){
  const f=r.finta==='freio'?.93:.48;
  const quebra=c<.38?c*1.28:c<.63?.4864+.08*(c-.38):.5064+(c-.63)*.4936/.37;
  c=mix(c,quebra,f)
 }
 if(r.estilo==='Explosivo'||r.finta==='arranque')c=mix(c,c*c,.67);
 const firme=easeKeeper((c-.60)/.40);
 const troca=r.finta==='quadril'?(2*easeKeeper((ultima-.01)/.46)-1):1;
 const rotacao=tipo==='colocada'?.24:0;
 const quadril=(r.amplitude*r.quadril*troca*easeKeeper((c-.24)/.68)+lado*rotacao*chute)*relaxa;
 const direcao=r.apoio*r.amplitude*firme;
 const cabeca=r.olhar*easeKeeper((antes-.05)/.4)*parado;
 const vertical=r.altura*r.amplitude*firme*relaxa;
 const passos=c*(estilo===3?2:estilo===5?6:4)*Math.PI;
 const ritmo=Math.sin(passos)*lado*(1-firme);
 const folego=Math.sin(antes*Math.PI)**2*parado;
 const estende=carga*(r.cava?.76:1);
 const recuo=(firme*(1-chute))*estende;
 const finaliza=Math.sin(Math.PI*clamp(voo*1.43))*extensao;
 const recupera=easeKeeper((voo-.48)/.4);
 const deslize=r.batida?.chuva&&!reducedMotion?3.4*Math.sin(Math.PI*voo):0;
 const tri=(r.finta==='curta'?1-.36*Math.sin(Math.PI*c):1);
 const olhar=nervoso?Math.sin(t*.018)*.9*parado:0;
 const inclina=quadril*.172+cabeca*.014+ritmo*.062-lado*(finaliza*(r.cava?.06:.17)+.078*deslize);
 const a=Math.cos(inclina),b=Math.sin(inclina),largura=1-.10*Math.abs(quadril);
 const avanco=easeKeeper(c),fim=raio+17;
 const inicio=r.distancia??(fim+(r.corrida?21*r.amplitude:12)*tamanho);
 // O pé é uma característica do atleta. A pista lateral só altera
 // a curvatura da aproximação, sem trocar o pé durante a corrida.
 const desvio=(arco+2*r.corrida*lado)*Math.sin(Math.PI*c)**2;
 const dx=-lado*(mix(inicio,fim,avanco)+desvio-deslize*.4);
 const dy=raio+mix(r.recuo??7,1,avanco)-salto;
 // A base dos pés fica no gramado mesmo com o tronco inclinado.
 // Desfaz rotação e escala do sprite antes de posicionar cada articulação.
 const local=(x,y)=>[(x*a+y*b)/largura,y*a-x*b];
 const act={front:false,hip:-1.5*Math.abs(ritmo)+vertical*1.2+deslize*.45,
  look:{tilt:cabeca*.052+olhar*.025},cabeca:cabeca*1.2+olhar*.45+quadril*.85,
  chest:folego*2.6-vertical*3.6+salto*.28,nod:vertical*3.6-folego*1.5+deslize*.58,
  largura,olhar:cabeca*.4,quadril,
  arms:bothSides(s=>{
   const abre=bracos*firme*relaxa*(1-vertical*.46)+salto*.09+deslize*.15;
   const balanco=ritmo*s*bracos;
   return armPose(s,13+abre*4+balanco*3,-1-abre*4-balanco*4,13+abre*10+s*quadril*2+balanco*5,
    Math.min(8-4*firme,6-abre*11+vertical*6+s*(quadril*5+lado*recuo*4)-balanco*9))
  }),
  legs:bothSides(s=>{
   const levanta=Math.max(0,s*ritmo)*tri;
   const bate=s===lado;
   const solta=finaliza*(r.cava?.49:tipo==='rasteira'?.62:1);
   const cruza=tipo==='colocada'?11:6;
   let x=s*(8+2*levanta),y=29-11*levanta-salto*(bate?.7:.3);
   let joelho=s*(6+3*levanta),altura=16-6*levanta;
   if(bate){
    // Só a ponta da chuteira encontra a circunferência. O calcanhar
    // recua antes do balanço e segue para cima com a saída da bola.
    const nivel=r.cava?.34:tipo==='rasteira'?.035:.12;
    const contatoY=32-dy-6.5*largura*s*b-1.4*a+raio*nivel;
    x=s*(8+2*levanta-3*recuo);
    y-=11*recuo;
    const ponta=17-6.5*largura*a+1.4*s*b+raio*(1-Math.sqrt(1-nivel*nivel));
    x=mix(mix(x,s*(ponta+solta*cruza),chute),s*8,recupera);
    y=mix(mix(y,contatoY-14*solta,chute),29,recupera);
    joelho+=s*(3*recuo+chute*2+solta*4);
    altura-=3*recuo+solta*9
   }else{
    x-=s*(1.5*firme+deslize*1.4);
    joelho+=s*firme*2+quadril
   }
   // Em projeção frontal o joelho se dobra para acompanhar o tornozelo.
   // A chuteira de apoio fica no chão enquanto o quadril gira acima dela.
   const hx=s*4,hy=4+vertical*1.2,px=x-hx,py=y-hy;
   const d=Math.max(1,Math.hypot(px,py));
   const flex=Math.sqrt(Math.max(0,14.5**2-d*d*.25))*(bate?.48:.28);
   joelho=mix(joelho,hx+px*.5+s*py/d*flex,bate?.56:.70);
   altura=mix(altura,hy+py*.5-s*px/d*flex,.56);
   const [fx,fy]=local(x,y),[kx,ky]=local(joelho,altura);
   return {fx,fy,kx,ky,apoio:direcao,plantado:bate?0:firme*relaxa}
  })
 };
 return {act,inclina,dx,dy,salto}
}
function desenharCobrador(r,t,voo,meio,bolaY,tamanho,team,raio,g=ctx){
 const un=tamanho/67;
 const {act,inclina,dx,dy,salto}=passada(r,t,voo,raio/un);
 act.team=team;
 if(g!==ctx){act.slot=0;act.number=10}
 const x=meio+dx*un,base=bolaY+dy*un;
 oval(x,base+salto*un,tamanho*(.263-salto*.006),tamanho*.04,'#02102d6b',g);
 athlete(false,x,base-32*un,tamanho,inclina,0,0,null,null,act,g)
}
// Os chutes controlados pelo usuário usam a mesma geometria de contato.
// A trajetória da mira e os 410 ms de corrida permanecem os mesmos.
function batidaManual(avanco,voo,meio,bolaY,tamanho,team,raio,distancia,altura,g=ctx,batida={estilo82:0,pe:1},xy=[.5,.88]){
 const un=tamanho/67;
 const r={total:410,preparo:0,percurso:278,final:132,amplitude:.75,
  batida,estilo82:batida.estilo82,pe:batida.pe,cava:batida.cava,
  corrida:batida.pe,apoio:setor(xy[0]),quadril:setor(xy[0]),olhar:0,altura:andar(xy[1]),estilo:'Técnico',
  distancia:distancia/un,recuo:altura/un};
 desenharCobrador(r,410*avanco,voo,meio,bolaY,tamanho,team,raio,g)
}
// A chuteira gira inteira em torno do tornozelo e volta ao repouso
// na saída da bola. A pista de direção nunca altera o comprimento.
function chuteiraCobrador(x,y,s,leg,cor){
 const apoio=leg.plantado;
 p.save();
 p.translate(Math.round(x),Math.round(y));
 p.rotate(apoio*(leg.apoio*.42-s*.25));
 p.scale(s,1);
 poly([-3,-2,3,-2,6,1,6,3,-3,3],ink,2);
 px(-2,0,6,2,apoio>.45?'#ffdd36':cor);
 px(-3,2,8,1,'#eeeefa');
 p.restore()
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
