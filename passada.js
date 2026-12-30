// Distância lateral entre o centro da bacia e a borda da bola, em pixels do sprite.
const eixoCobrador=9.4;
function desenharCobrador(r,t,voo,meio,bolaY,tamanho,team,raio,g=ctx){
 const un=tamanho/67;
 const {act,inclina,dx,dy,salto}=passada(r,t,voo,raio/un);
 act.team=team;
 if(g!==ctx){act.slot=0;act.number=numeroCamisa(team,0)}
 const x=meio+dx*un,base=bolaY+dy*un;
 if(g===ctx&&mode==="result"&&voo===1)fimDaBatida={act,inclina,dx,dy,raio:raio/un};
 sombraDoAtleta(x,base+salto*un,tamanho,clamp(salto/6),g);
 oval(x,base+salto*un,tamanho*(.263-salto*.006),tamanho*.04,'#02102d6b',g);
 athlete(false,x,base-32*un,tamanho,inclina,0,0,null,null,act,g)
 if(t>=r.total && voo<1 && !menosFlashes) faiscasChute(g,r,voo,meio,bolaY,raio,un)
}
// Os chutes controlados pelo usuário usam a mesma geometria de contato.
// A aproximação e o contato compartilham o relógio do campo.
function batidaManual(avanco,voo,meio,bolaY,tamanho,team,raio,distancia,altura,g=ctx,batida={estilo82:0,pe:1},xy=[.5,.88]){
 const un=tamanho/67;
 const r={total:duracaoCorrida,preparo:0,percurso:percursoManual,final:132,amplitude:.75,
  batida,estilo82:batida.estilo82,pe:batida.pe,cava:batida.cava,
  corrida:batida.pe,apoio:setor(xy[0]),quadril:setor(xy[0]),olhar:0,altura:andar(xy[1]),estilo:'Técnico',
  distancia:distancia/un,recuo:altura/un};
 desenharCobrador(r,duracaoCorrida*avanco,voo,meio,bolaY,tamanho,team,raio,g)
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
 let x=0,toqueY=0;
 for(let i=0;i<contornoPe.length;i+=2){
  const u=contornoPe[i]*sx,v=contornoPe[i+1]*sy;
  const h=y+u*b+v*a;
  const limite=u*a-v*b+Math.sqrt(Math.max(0,(raio+.92)**2-h*h));
  if(limite>x){x=limite;toqueY=h}
 }
 return {x,y,toqueY}
}
function chuteiraCobrador(x,y,s,leg,cor){
 p.save();
 // Desfaz a inclinação do tronco para manter a sola de apoio no gramado.
 p.translate(x,y);p.scale(1/leg.largura,1);p.rotate(-leg.angulo);p.scale(s,1);
 if(leg.tecnica){
  const f=leg.abre;
  const {ang,sx,sy}=perfisChuteira[leg.tecnica];
  p.rotate(leg.angChute??(ang*f+.59*leg.recuo-.32*leg.solta));
  p.scale(leg.sxChute??mix(1,sx,f),leg.syChute??mix(1,sy,f));
  poly(contornoPe,ink,2);
  px(-2,-1,6,3,cor);px(4,0,2,2,cor);
  px(1,-1,1,2,'#fff');px(-3,2,8,1,'#eeeefa')
 }else{
  p.rotate(leg.angChute??(leg.plantado*(s*leg.apoio*.27-.13)));
  poly([-3,-2,3,-2,6,1,6,3,-3,3],ink,2);
  px(-2,0,6,2,cor);
  px(-3,2,8,1,'#eeeefa')
 }
 p.restore()
}
function tempoVisual(){
 if(mode==='defend')return leitura.t;
 if(mode==='run')return leitura.r.total-duracaoCorrida+elapsed;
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
 if(elapsed>850||menosFlashes)return;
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

// Desenho em pixels no ponto de tangência. O relógio da bola também controla o replay.
const raiosChute=[[-.62,-1.14],[1.22,.42],[-.34,.99],[.67,-1.06],[-1.3,.06]];
function faiscasChute(g,r,voo,meio,y,raio,un){
 const tipo=r.batida?.tipo??(r.cava?'cavadinha':'meia');
 const forte=tipo==='meia',leve=tipo==='cavadinha';
 const p=voo*(r.batida?.duracao??(leve?615:410))/(forte?90:leve?55:72);
 if(p>=1||p<0)return;
 const pe=r.pe??(r.corrida<0?-1:1);
 const dy=clamp(contatoChuteira(tipo,raio/un).toqueY*un/(raio+.92*un),-.95,.95);
 const px=Math.max(1,Math.round(raio/7));
 const alcance=raio/px*(forte?.89:leve?.48:.69);
 const n=Math.min(3+qualidade,forte?5:leve?2:tipo==='rasteira'?3:4);
 g.save();
 g.translate(Math.round(meio-pe*raio*Math.sqrt(1-dy*dy)),Math.round(y+raio*dy));
 g.scale(pe*px,px);
 g.globalAlpha*=clamp((1-p)*2.2)*(leve?.78:1);
 for(let i=0;i<n;i++){
  const [dx,dy]=raiosChute[i];
  const inicio=alcance*(.06+1.57*p),fim=alcance*(.73+.9*(2*p-p*p));
  const passos=Math.ceil((fim-inicio)*1.6);
  for(let j=0;j<=passos;j++){
   const u=j/passos,d=mix(inicio,fim,u);
   const dobra=u>.48&&u<.76&&p<.65?1:0;
   g.fillStyle=u>.82?'#ff9625':u>.35?'#ffdf44':'#fffbe1';
   g.fillRect(Math.round(dx*d-dy*dobra),Math.round(dy*d+dx*dobra),1,1)
  }
 }
 if(p<.35){
  g.fillStyle='#fffde0';
  const a=forte&&p<.2?2:1;
  g.fillRect(-a,0,2*a+1,1);g.fillRect(0,-a,1,2*a+1)
 }
 g.restore()
}
