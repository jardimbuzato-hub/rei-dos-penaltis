// Marcas em unidades do campo e do uniforme, nunca nas coordenadas da janela.
// Um único registro por chute, no mesmo save do placar. O desenho não grava nada.
let marcaAtual=null,tempoAmbiente=0;
function iniciarGramado(){
 const chave=openingId();
 if(career.piso?.chave!==chave)career.piso={chave,marcas:[],sujeira:{},segundos:0};
 marcaAtual=null;
 tempoAmbiente=career.piso.segundos
}
function registrarPiso(){
 if(aula||replaying||marcaAtual)return;
 const piso=career.piso;
 const m=marcaAtual={pe:dadosNaMarca().pe,numero:career.kicks[0].length+career.kicks[1].length};
 const id=attacking?foe:career.player;
 if(!stayCenter){
  const contato=keeperPose(1,0);
  const quando=contato.pouso??150;
  const pouso=keeperPose(1,quando),fim=keeperPose(1,quando+225);
  const inclina=Math.sin(pouso.rig.angle);
  const lado=inclina<0?-1:1;
  const caiu=Math.abs(inclina)>.39;
  if(caiu||lance?.emX||result==='save'&&shotY>.68){
   const a=(pouso.x-C)/G,b=(fim.x-C)/G;
   m.deslize={quando,origem:a,fim:b,lado,caiu,id};
   const manchas=piso.sujeira[id]??=[0,0,0];
   m.antes=manchas.slice();
   const carga=climate==='rain'?2:1;
   const zona=caiu?(lado<0?0:1):2;
   manchas[zona]=Math.min(8,manchas[zona]+carga);
   if(caiu)manchas[2]=Math.min(8,manchas[2]+1)
  }
 }
 piso.marcas.push(m);
 if(piso.marcas.length>16)piso.marcas.shift();
 piso.segundos=tempoAmbiente
}
function sujeiraDe(id){
 if(aula||screen!=='match'||!career?.piso)return null;
 if(marcaAtual?.deslize?.id===id&&mode!=='scene'&&(mode!=='result'||elapsed<marcaAtual.deslize.quando))return marcaAtual.antes;
 return career.piso.sujeira[id]
}
// Desenha só no lado do tronco e nas articulações que tocaram o solo.
// O distintivo fica no peito, acima da barra e longe das manchas.
function sujarKit(id,sy,hy,rig,act){
 const niveis=sujeiraDe(id);
 if(!niveis)return;
 const chuva=climate==='rain';
 const terra=chuva?'#502911d9':'#334418ba',claro=chuva?'#a16b37cc':'#91a638b8';
 for(let i=0;i<2;i++){
  const lado=i?1:-1,carga=niveis[i];
  const perna=rig?.parts[i]||act?.legs?.[i],braco=rig?.parts[i]||act?.arms?.[i];
  if(niveis[2]&&perna){
   const x=mix(perna.kx,perna.fx,.28),y=mix(perna.ky,perna.fy,.28);
   px(x-1,y-1,3,2,terra);
   if(niveis[2]>=2)px(x-2,y,2,2,claro);
   if(niveis[2]>=4)px(mix(x,perna.fx,.52)-1,mix(y,perna.fy,.52),3,2,terra)
  }
  if(!carga)continue;
  const x=lado*6;
  px(x-1,hy-1,3,2,terra);px(x,hy+3,2,2,claro);
  if(carga>=2){px(x-2,hy,3,2,claro);px(x-1,hy+2,3,2,terra)}
  if(carga>=3)px(x,hy-3,2,2,claro);
  if(carga>=5){px(x-2,hy-2,2,3,terra);px(x-3,hy+2,2,1,claro)}
  if(!braco)continue;
  px(braco.ex-1,braco.ey-1,3,2,terra);
  if(carga>=2){
   px(braco.ex,braco.ey,2,2,claro);
   px(mix(lado*8,braco.ex,.46)-1,mix(sy+2,braco.ey,.46),3,2,terra)
  }
  if(carga>=4)px(mix(braco.ex,braco.wx,.33)-1,mix(braco.ey,braco.wy,.33),2,3,terra)
 }
}
function respingo(x,y,t,u,lado,semente){
 if(t<0||t>=1||reducedMotion)return;
 const chuva=climate==='rain';
 const n=quantidade(chuva?25:12);
 ctx.save();ctx.globalAlpha=clamp(1.55-1.55*t);
 for(let i=0;i<n;i++){
  const a=i*47.67+semente;
  const dx=(Math.sin(a)*17+lado*8)*t,dy=(6+14*Math.cos(a*.41)**2)*4*t*(1-t);
  const c=chuva?(i%3?'#c5f0fdcd':'#67341e'):(i%3?'#86bf42':'#26551d');
  const d=Math.max(1,u*(i%3?1:1.65));
  box(x+dx*u,y-dy*u,d,d*(i%2?1.6:1),c)
 }
 ctx.restore()
}
function rastroDeChute(pe,n){
 const u=Math.min(H*.272,G*.408)*.95/67;
 const x=C-pe*(raioMarca+(eixoCobrador+6)*u),y=spot+raioMarca;
 const chuva=climate==='rain';
 for(let i=0;i<3;i++){
  const a=Math.sin(n*13.1+i);
  const px=x-pe*u*(i*5+a*2),py=y+u*(i*2.2+Math.cos(3*n+i)*1.3);
  ctx.save();ctx.translate(px,py);ctx.rotate(pe*(.12*i+.25*a));
  ctx.fillStyle=chuva?'#48261085':'#13371675';ctx.fillRect(-3*u,-u,6*u,2*u);
  ctx.fillStyle=chuva?'#c0946080':'#aece6087';ctx.fillRect(-2*u,-1.2*u,2*u,.72*u);
  ctx.fillRect(u,0,u,.87*u);ctx.restore()
 }
}
function desenharMarcas(){
 if(aula||!career.piso)return;
 const chuva=climate==='rain',u=GH*.75/67;
 for(const m of career.piso.marcas){
  const atual=m===marcaAtual;
  if(atual&&mode!=='result')continue;
  rastroDeChute(m.pe,m.numero);
  if(!m.deslize)continue;
  const {quando,origem,fim,lado,caiu}=m.deslize;
  if(atual&&elapsed<quando)continue;
  const t=atual?clamp((elapsed-quando)/245):1;
  const x=C+G*origem,xx=C+G*fim;
  const y=B+u*(2+Math.sin(m.numero)*1.4);
  const dest=mix(x,xx+(caiu?13:6)*u*lado,t*(2-t));
  const inicio=x-lado*u*(caiu?11:5);
  for(let j=0;j<4;j++){
   const offset=(j-2)*u*1.3;
   const cor=chuva?['#69472d99','#372819b0','#74432d94','#aadfea7a']:['#214b2180','#11372aaa','#6481388a','#b3d75466'];
   line(inicio+u*Math.sin(j*18)*4,y+offset,dest+u*Math.cos(j*5)*3,y+offset+u*Math.sin(j*7),cor[j],Math.max(1,u*1.6))
  }
  if(atual)respingo(dest,y,(elapsed-quando)/390,1.15*u,lado,m.numero)
 }
 if(mode==='fly'){
  const pe=dadosNaMarca().pe;
  rastroDeChute(pe,career.kicks[0].length+career.kicks[1].length+(replaying?0:1));
  respingo(C-pe*raioMarca,spot+raioMarca,elapsed/280,Math.min(H*.272,G*.408)/76,-pe,jersey)
 }
}
