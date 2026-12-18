// Distância lateral entre o centro da bacia e a borda da bola, em pixels do sprite.
const eixoCobrador=9.4;
// O mesmo esqueleto conduz a corrida no campo, no guia e no replay.
// Retorna uma pose em unidades de sprite, independente da resolução da tela.
function passada(r,t,voo=0,raio=8){
 const restante=r.total-t,antes=r.preparo?clamp(t/r.preparo):1;
 let c=clamp((t-r.preparo)/r.percurso);
 const parado=1-easeKeeper(c/.22);
 const ultima=clamp(1-restante/r.final);
 const relaxa=1-easeKeeper(voo*1.4);

 const estilo=r.estilo82??0,lado=r.pe??(r.corrida<0?-1:1);
 const [,tamanho,arco,bracos,carga,extensao]=corridas82[estilo];
 const tipo=r.batida?.tipo??(r.cava?'cavadinha':'meia');
 // A coxa inicia o gesto antes da extensão da canela.
 const chapa=tipo==='colocada', bico=tipo==='rasteira', forte=tipo==='meia';
 const cava=tipo==='cavadinha';
 const inicioGolpe=bico?.48:forte?.21:.29;
 const fase=clamp((ultima-inicioGolpe)/(1-inicioGolpe));
 const prepara=easeKeeper(ultima/.59);
 // Tempo de balanço em milissegundos. A perna não muda de velocidade
 // quando varia a duração do voo (chuva, potência ou cavadinha).
 const ms=voo*(r.batida?.duracao??(cava?615:410));
 const pico=forte?132:chapa?110:bico?72:96;
 const volta=easeKeeper((ms-pico)/(bico?158:forte?207:184));
 const impulso=(1-(1-clamp(ms/pico))**2)*(1-volta);
 const giro=prepara*(1-volta);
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
 const rotacao=chapa?.24:forte?.29:bico?.09:.12;
 const antecipacao=easeKeeper((ultima-.28)/.72);
 const quadril=(r.amplitude*r.quadril*troca*easeKeeper((c-.24)/.68)+lado*rotacao*(antecipacao-.52*prepara+impulso))*relaxa;
 const direcao=r.apoio*r.amplitude*firme;
 const cabeca=r.olhar*easeKeeper((antes-.05)/.4)*parado;
 const vertical=r.altura*r.amplitude*firme*relaxa;
 const passos=c*(estilo===3?2:estilo===5?6:4)*Math.PI;
 const ritmo=Math.sin(passos)*lado*(1-firme);
 const folego=Math.sin(antes*Math.PI)**2*parado;
 const deslize=r.batida?.chuva&&!reducedMotion?2.2*Math.sin(Math.PI*voo):0;
 const tri=r.finta==='curta'?1-.36*Math.sin(Math.PI*c):1;
 const olhar=nervoso?Math.sin(t*.018)*.9*parado:0;
 const vigor=forte?1:chapa?.78:bico?.44:.53;
 const peso=vigor*giro;
 // Flexão breve no plantio, extensão no golpe e amortecimento na descida.
 const flexao=vigor*(.94*prepara*(1-antecipacao)+.72*Math.sin(Math.PI*volta));
 const inclina=quadril*.115+cabeca*.014+ritmo*.057-lado*(.11*peso+.055*firme*relaxa+.079*vigor*impulso+.04*deslize);
 const a=Math.cos(inclina),b=Math.sin(inclina),largura=1-.085*Math.abs(quadril);
 const avanco=easeKeeper(c),fim=raio+eixoCobrador;
 const inicio=r.distancia??(raio+17+(r.corrida?21*r.amplitude:12)*tamanho);
 const desvio=(arco+2*r.corrida*lado)*Math.sin(Math.PI*c)**2;
 // O apoio para junto à bola. A partir daí o corpo se desloca sobre o pé fixo.
 const transferencia=lado*(2.8*antecipacao*(1-volta)+vigor*2.15*impulso+deslize*.4);
 const dx=transferencia-lado*(mix(inicio,fim+2.8*firme*(1-volta),avanco)+desvio);
 const dy=raio+mix(r.recuo??7,1,avanco)-salto;
 const local=(x,y)=>[(x*a+y*b)/largura,y*a-x*b];
 const hip=flexao+.93*peso-1.55*impulso-1.45*Math.abs(ritmo)+vertical*.7+deslize*.35;
 const chest=-1.05*peso-1.12*vigor*impulso+folego*2.6-vertical*2.3+salto*.28;
 const ombro=hip-chest-9;
 const act={front:false,hip,chest,
  look:{tilt:-inclina*.58+cabeca*.052+olhar*.025},cabeca:cabeca*1.2+olhar*.45+quadril*.6,
  nod:1.5*peso+vertical*1.8-folego*1.5+deslize*.58,
  largura,olhar:cabeca*.4,quadril,
  arms:bothSides(s=>{
   // Abertura pelo ombro e flexão independente do cotovelo. O braço
   // oposto equilibra o apoio e fecha enquanto o pé passa pela bola.
   const oposto=s!==lado;
   const passo=s*ritmo*bracos;
   const abre=firme*relaxa*bracos*(1-.13*vertical);
   const contra=oposto?.27*peso-.46*vigor*impulso:-.3*peso+.53*vigor*impulso;
   const superior=.48+.23*passo+abre*(oposto?.37:.27)+contra+.05*salto+.05*deslize;
   const inferior=-.1+.68*passo+abre*(oposto?1.45:1.09)+contra*1.34+.09*s*quadril;
   const ex=8+9.2*Math.sin(superior),ey=ombro+9.2*Math.cos(superior);
   return armPose(s,ex,ey,ex+7.8*Math.sin(inferior),ey+7.8*Math.cos(inferior))
  }),
  legs:bothSides(s=>{
   const levanta=Math.max(0,s*ritmo)*tri;
   const bate=s===lado;
   const escala=mix(1,extensao,.54);
   const solta=impulso*escala;
   const recuo=firme*(1-easeKeeper(fase))*(.76+.24*carga);
   let x=s*(8-2*levanta),y=29-10*levanta-salto*(bate?.7:.3);
   let joelho=s*(6+levanta),altura=16-5*levanta;
   if(bate){
    // O calcanhar sobe atrás da coxa. O joelho avança antes da ponta
    // e a canela desce por baixo da bacia, sem varrer o campo de lado.
    const arma=mix(9.8,forte?13:chapa?10:bico?6.5:8.5,easeKeeper(ultima/.29));
    const recolhe=forte?13.2:chapa?10.5:bico?6.5:9;
    const avanca=easeKeeper((ultima-.09)/.84)*(1-volta);
    const contato=contatoChuteira(tipo,raio);
    const alvo=fim-contato.x, nivel=31-raio+contato.y;
    const acerta=fase*fase;
    const passagem=fase*fase*(1-fase)*6;
    const cruza=forte?3.2:chapa?2.2:bico?1.1:1.45;
    x=s*mix(mix(Math.abs(x),3.15,firme),alvo,acerta);
    y=mix(y-arma*recuo,nivel,easeKeeper(fase))+passagem*2;
    // Primeiro o pé atravessa o ponto de contato. Só depois acompanha a
    // rotação da bacia. O joelho não abre com a extensão do tornozelo.
    const arraste=impulso*escala*easeKeeper(ms/(pico*.87));
    x=mix(x,s*6.2,volta)-s*cruza*arraste;
    y=mix(y,29,volta)-recolhe*solta;
    const perna=4.8+(chapa?1.6:.55)*avanca-1.7*solta;
    joelho=mix(joelho,s*perna,firme);
    altura=mix(altura,16.6-1.8*recuo-2.7*avanca-2.15*solta+.44*flexao,firme)
   }else{
    // O pé de apoio não desliza enquanto a bacia gira.
    x=mix(x,s*(3.8+2.8*volta),firme)-transferencia;
    joelho=mix(joelho,s*(5.3+.72*peso)-transferencia*.43+quadril*.52,firme);
    altura+=hip*.45
   }
   const [fx,fy]=local(x,y),[kx,ky]=local(joelho,altura);
   return {fx,fy,kx,ky,tecnica:bate?tipo:null,
    abre:giro,angulo:inclina,largura,recuo,solta,apoio:direcao,plantado:bate?0:firme*relaxa}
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
// Chuteira local. Cada técnica tem orientação, projeção e altura próprias.
// O contato é calculado com a mesma silhueta utilizada no desenho.
const perfisChuteira={
 colocada:{ang:-.32,sx:1,sy:1,nivel:.46},
 meia:{ang:-1.22,sx:.93,sy:1,nivel:.73},
 rasteira:{ang:-.89,sx:.87,sy:.9,nivel:.65},
 cavadinha:{ang:-.64,sx:1,sy:1,nivel:.83}
};
const contornoPe=[-3,-2,3,-2,6,0,6,2,-3,3];
function contatoChuteira(tipo,raio){
 const {ang,sx,sy,nivel}=perfisChuteira[tipo];
 const y=raio*nivel+1;
 const a=Math.cos(ang),b=Math.sin(ang);
 let x=0;
 for(let i=0;i<contornoPe.length;i+=2){
  const u=contornoPe[i]*sx,v=contornoPe[i+1]*sy;
  const h=y+u*b+v*a;
  x=Math.max(x,u*a-v*b+Math.sqrt(Math.max(0,(raio+.92)**2-h*h)))
 }
 return {x,y}
}
function chuteiraCobrador(x,y,s,leg,cor){
 p.save();
 // Desfaz a inclinação do tronco para manter a sola de apoio no gramado.
 p.translate(x,y);p.scale(1/leg.largura,1);p.rotate(-leg.angulo);p.scale(s,1);
 if(leg.tecnica){
  const f=leg.abre;
  const {ang,sx,sy}=perfisChuteira[leg.tecnica];
  p.rotate(ang*f+.59*leg.recuo-.32*leg.solta);
  p.scale(mix(1,sx,f),mix(1,sy,f));
  poly(contornoPe,ink,2);
  px(-2,-1,6,3,cor);px(4,0,2,2,cor);
  px(1,-1,1,2,'#fff');px(-3,2,8,1,'#eeeefa')
 }else{
  p.rotate(leg.plantado*(s*leg.apoio*.27-.13));
  poly([-3,-2,3,-2,6,1,6,3,-3,3],ink,2);
  px(-2,0,6,2,leg.plantado>.45?'#ffdd36':cor);
  px(-3,2,8,1,'#eeeefa')
 }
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
