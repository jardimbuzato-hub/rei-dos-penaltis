// O resultado já está fechado. O relógio do lance reconstrói cada quique
// inclusive em câmera lenta, sem acumular erros quando o FPS varia.
function foiPraLua(){
 return result==='out'&&shotY<=-.09&&shotX>=0&&shotX<=1&&!dadosNaMarca()?.cava
}
function bolaSolta(ms,x0,y0,vx,vz,profundidade,piso=B,raio=R,alturaGol=GH){
 const t=ms/1000,g=9.6*alturaGol,chuva=climate==='rain';
 const perda=chuva?.32:.43;
 let z=Math.max(0,piso-raio-y0),v=vz,resta=t,dist=0,ritmo=1,quiques=0;
 // z é a altura sobre o piso. A raiz positiva dá o instante exato
 // de contato, mesmo se o quadro atual atravessar mais de um impacto.
 while(quiques<5){
  const choque=Math.sqrt(v*v+2*g*z),dt=(v+choque)/g;
  if(resta<dt){
   z=Math.max(0,z+v*resta-g*resta*resta*.5);
   dist+=ritmo*resta;resta=0;break
  }
  dist+=ritmo*dt;resta-=dt;z=0;v=choque*perda;
  ritmo*=chuva?.86:.76;quiques++;
  if(v*v/(2*g)<.75)break
 }
 // Ao tocar no chão a bola perde energia e termina rolando.
 const freio=(chuva?1.65:2.15),dt=Math.min(resta,ritmo/freio);
 dist+=dt*(ritmo-.5*freio*dt);
 const ground=piso+profundidade*dist;
 return {x:x0+vx*dist,y:ground-raio-z,ground,giro:dist*(vx<0?-1:1)*clamp(Math.abs(vx)/raio,6,21),quiques}
}
function aposTrave(ms,x,y,dir,alta){
 return bolaSolta(ms,x,y,-dir*G*(alta?.24:.44),GH*(alta?-1.5:.64),GH*.91)
}
function aposLuva(ms,x,y,tipo,dir,traves){
 if(tipo==='trave'){
  const px=traves?L+shotX*G:L+(dir>0?G-R:R);
  const py=traves?T+R:Math.max(T+R,y-GH*.09);
  if(ms<180){
   const f=ms/180;
   return {x:mix(x,px,f),y:mix(y,py,f)-GH*.055*4*f*(1-f),ground:B,giro:f*2}
  }
  const p=aposTrave(ms-180,px,py,dir,traves);p.giro+=2;return p
 }
 const alta=tipo==='dedos'?shotY<.54:shotY<.37;
 return espalmadaLivre(ms,x,y,dir,alta,lance.duracao,W,G,GH,B,R)
}
function espalmadaLivre(ms,x,y,dir,alta,duracao,largura,g,gh,piso,raio){
 const forca=clamp(430/(duracao||430),.76,1.18);
 const lateral=Math.abs((dir>0?largura:0)-x);
 const vx=dir*Math.max(g*(alta?.49:.64)*forca,lateral/(alta?.92:.79));
 return bolaSolta(ms,x,y,vx,(alta?2.28:.77)*gh*forca,gh*(alta?.26:.65),piso,raio,gh)
}
function depoisDaLinha(ms,x,y,b){
 const dir=shotX<.5?-1:1;
 if(result==='post')return aposTrave(ms,x,y,dir,shotY<.069);
 if(result==='save')return bolaSolta(ms,x,y,-dir*G*.29,GH*.88,GH*.96);
 const t=ms/1000;
 if(foiPraLua()){
  // A bola só encolhe depois de ultrapassar a meta. O último pixel e
  // o centro da estrela compartilham exatamente o mesmo destino.
  const u=clamp(ms/385),f=u*(1.63-.63*u);
  const margem=Math.min(W*.3,Math.max(42,Math.min(116,76-T*.19)));
  const ex=clamp(x+(x-C)*.24,margem,W-margem),ey=Math.max(38,T*.36);
  return {x:mix(x,ex,f),y:mix(y,ey,f),ground:B,giro:t*16,
   escala:1-.93*u,opacidade:1-easeKeeper((u-.86)/.14),sombra:1-easeKeeper(u*3),estrela:ms-385}
 }
 const segundos=(lance?.duracao||430)*.001;
 const vx=((x-C)-4*G*(b.curva||0))*(1-(b.freio||0))/segundos;
 if(shotY<-.069){
  // Erro por cima, perto do travessão. A bola se perde atrás da meta.
  const f=clamp(ms/330),voo=f*.33;
  return {x:x+vx*voo,y:y-GH*voo*(1.91-2.45*voo),ground:B,giro:t*15,
   opacidade:1-easeKeeper((f-.54)/.46),sombra:1-easeKeeper(f*2)}
 }
 const vz=GH*clamp((1-shotY-4*(b.arco||0))/segundos,-.65,1.25);
 return bolaSolta(ms,x,y,dir*Math.max(.68*G,Math.abs(vx)),vz,-.12*GH)
}
function estrelaDaLua(x,y,ms){
 if(ms<0||ms>=530)return;
 const suave=menosFlashes||reducedMotion,t=ms/530;
 const fase=easeKeeper(t/.22)*(1-easeKeeper((t-.26)/.74));
 const un=Math.max(1,Math.round(Math.min(G/157,H/290)));
 const raio=suave?4:Math.round(2+fase*7);
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(un,un);
 ctx.globalAlpha=(suave?.72:1)*Math.min(1,fase*2.25);
 if(!suave){
  const halo=ctx.createRadialGradient(0,0,0,0,0,raio*1.95);
  halo.addColorStop(0,'#ffef96d9');halo.addColorStop(.48,'#ffd96454');halo.addColorStop(1,'#ffb32600');
  ctx.fillStyle=halo;ctx.fillRect(-20,-20,40,40)
 }
 // Estrela de quatro pontas na grade do jogo.
 for(let borda=1;borda>=0;borda--){
  ctx.fillStyle=borda?'#75400d':'#ffe254';
  for(let i=-raio;i<=raio;i++){
   const a=Math.abs(i),n=a===0?Math.ceil(.82*raio):Math.floor(.43*raio/(a+.4));
   ctx.fillRect(-n-borda,i-borda,2*(n+borda)+1,1+2*borda)
  }
 }
 ctx.fillStyle='#fff';ctx.fillRect(-1,-1,3,3);
 ctx.fillRect(0,-Math.ceil(raio*.6),1,1+2*Math.ceil(raio*.6));
 ctx.fillRect(-Math.floor(raio*.5),0,1+2*Math.floor(raio*.5),1);
 if(!suave&&t>.15&&t<.81){
  const d=Math.round(4+t*9);
  ctx.fillStyle='#fff0a0';
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])ctx.fillRect(a*d,b*(d-2),1,1)
 }
 ctx.restore()
}
