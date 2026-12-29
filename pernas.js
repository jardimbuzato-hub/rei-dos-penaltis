// Unidades do sprite (67 por goleiro). Cinemática e colisão compartilham
// o mesmo esqueleto. Todas as curvas dependem do tempo do lance, nunca do FPS.
const basesGK={
 Frio:{base:0,ritmo:.76,forca:.96,passo:.62},
 Agitado:{base:1,ritmo:1.48,forca:1.03,passo:1.25},
 Provocador:{base:1.6,ritmo:1,forca:1,passo:1.12},
 Muralha:{base:3,ritmo:.83,forca:1.09,passo:.72}
};
function baseGK(p){return basesGK[p]||basesGK.Frio}

// Interseção de dois círculos a partir do quadril e do tornozelo.
// A projeção das pernas encurta quando o joelho avança em direção à câmera.
function articular(m,s,abertura=1){
 const hx=s*4,hy=4,dx=m.fx-hx,dy=m.fy-hy;
 const dist=Math.max(.001,Math.hypot(dx,dy)),d=Math.min(29,dist);
 const ux=dx/dist,uy=dy/dist;
 m.fx=hx+ux*d;m.fy=hy+uy*d;
 const osso=Math.min(14.5,Math.hypot(d*.5,abertura*5.6));
 const dobra=Math.sqrt(Math.max(0,osso*osso-d*d*.25));
 m.kx=hx+.5*d*ux+s*uy*dobra;
 m.ky=hy+.5*d*uy-s*ux*dobra
}
function passoGK(m,s,t,p,carga,passos){
 const b=baseGK(p);
 const fase=t*.008*b.ritmo;
 const bal=Math.sin(fase),pisa=Math.max(0,bal*s)*passos;
 m.fx+=s*b.base+pisa*s*2.4*b.passo;
 m.fy-=pisa*3.1*b.passo;
 m.fy+=s*bal*passos*.65;
 articular(m,s,.56+.4*carga);
 m.wx+=s*(p==='Muralha'?5:p==='Agitado'?2:0)+bal*passos*1.7;
 m.wy-=(p==='Muralha'?5:1)+pisa*(p==='Agitado'?5:2);
 m.ex+=s*(p==='Muralha'?3:1.4);m.ey-=2
}
// A perna externa se estica primeiro. A livre atrasa, depois acompanha
// o eixo do corpo. A compressão após o pouso absorve o impacto.
function pernasSalto(rig,t,ms,chao,dir,lado,perfil,levanta){
 const b=baseGK(perfil),impulso=Math.sin(Math.PI*clamp(t/.55));
 const atraso=Math.sin(Math.PI*t)*lado;
 const recolhe=Math.sin(Math.PI*clamp((t-.1)/.55));
 const carga=Math.sin(Math.PI*clamp((ms-chao+45)/207));
 const livre=1-levanta;
 for(let i=0;i<2;i++){
  const m=rig.parts[i],s=i?1:-1;
  const apoio=s===-dir;
  m.fy+=(apoio?impulso*2.7:-4.3*mix(impulso,recolhe,lado))*b.forca;
  m.fx+=dir*atraso*(apoio?-5:5);
  m.fy-=atraso*(apoio?1:6);
  m.fy-=carga*livre*(apoio?3:5);
  m.fx+=s*livre*carga*2;
  const peso=1-easeKeeper((ms-chao-70)/132);
  if(peso>0){
   const kx=m.kx,ky=m.ky;
   articular(m,s,.56+.43*(1-t)+.38*carga+.27*atraso);
   m.kx=mix(kx,m.kx,peso);m.ky=mix(ky,m.ky,peso)
  }
 }
 return apoioDaPose(rig)
}
// Defesa em X orientada pelo ponto escolhido antes da batida.
// O goleiro não conhece a posição da bola para abrir ou fechar a base.
function guardaX(flight,ms,mx,my,inicio,perfil,tempo){
 const size=GH*.75,u=size/67,b=baseGK(perfil),dir=Math.sign(mx-.5);
 const t=clamp((flight-.07-tempo)/(.93-tempo));
 const carga=easeKeeper(t/.28),volta=easeKeeper((ms-145)/455);
 const abre=easeKeeper((t-.14)/.86)*(1-volta);
 const lado=clamp(Math.abs(mx-.5)/.145),baixo=easeKeeper((my-.5)/.4);
 const perfeito=leitura?.escolha?.faixa==='perfeito';
 const base=prepararPostura(0,perfil,0,.89);
 const guarda=prepararPostura(0,perfil,0,.32);
 const rig=misturarPose(base,guarda,volta);
 const desloca=dir*lado*lado*21*b.forca;
 for(const [i,m] of rig.parts.entries()){
  const s=i?1:-1,estende=s===dir?lado:0;
  const largura=16+b.base+(perfeito?-1:2)+6*estende;
  m.fx=mix(m.fx,s*largura,abre);
  m.fy=mix(m.fy,24-4*baixo-2*estende-(perfeito?3.6:0),abre)-2*carga*(1-abre)*(1-volta);
  m.wx=mix(m.wx,s*(22+4*estende),abre);m.wy=mix(m.wy,-12+7*baixo,abre);
  m.ex=mix(m.ex,s*17,abre);m.ey=mix(m.ey,-4,abre);
  articular(m,s,.78-.54*abre)
 }
 apoioDaPose(rig);
 const x=mix(inicio,C+desloca*u,easeKeeper(t))+(climate==='rain'?dir*lado*3*u*volta:0);
 return {x,y:B-rig.support*u,size,rig,stretch:0,clearance:0,recuperadoEm:600,
  defesaVisual:{t,ms,dir:dir||1,lado,baixo,emX:true,abre,volta,perfil}}
}
// A bola cruza o plano da linha de gol uma única vez. Cápsulas cobrem
// o joelho, a canela e a chuteira. Medir no referencial local evita
// alterar o resultado ao girar o telefone ou ao rever em câmera lenta.
function contatoInferior(pose,x,y){
 const {rig,size}=pose,u=size/67,r=.016*G/u;
 const cs=Math.cos(rig.angle),sn=Math.sin(rig.angle);
 const dx=(x-pose.x)/u,dy=(y-pose.y)/u;
 const bx=dx*cs+dy*sn,by=dy*cs-dx*sn;
 let contato=null;
 function segmento(i,tipo,ax,ay,cx,cy,esp){
  const vx=cx-ax,vy=cy-ay;
  const t=clamp(((bx-ax)*vx+(by-ay)*vy)/(vx*vx+vy*vy||1));
  const nx=bx-ax-t*vx,ny=by-ay-t*vy;
  const d=Math.hypot(nx,ny),prof=1-d/(r+esp);
  if(prof<0||(contato&&prof<=contato.prof))return;
  const horizontal=(nx*cs-ny*sn)/(d||1);
  contato={i,tipo,prof,horizontal}
 }
 const pernas=[];
 for(const [i,m] of rig.parts.entries()){
  const s=i?1:-1;
  segmento(i,'coxa',s*4,6,mix(s*4,m.kx,.74),mix(6,m.ky,.74),3.6);
  segmento(i,'joelho',m.kx,m.ky,m.kx,m.ky,4);
  segmento(i,'canela',m.kx,m.ky,m.fx,m.fy,2.9);
  segmento(i,'calcanhar',m.fx-s*2,m.fy+1,m.fx,m.fy+1,2.6);
  segmento(i,'pe',m.fx,m.fy+1,m.fx+s*4.8,m.fy+1,2.6);
  const alto=by<m.ky;
  const [ax,ay,cx,cy]=alto?[s*4,5,m.kx,m.ky]:[m.kx,m.ky,m.fx,m.fy];
  pernas.push(mix(ax,cx,clamp((by-ay)/(cy-ay||1))))
 }
 const entre=by>7&&by<=Math.min(rig.parts[0].fy,rig.parts[1].fy)+3&&bx>pernas[0]&&bx<pernas[1];
 const tronco=Math.hypot(bx-clamp(bx,-9,9),by-clamp(by,-30,7))<=r;
 return {contato,entre,tronco}
}
function resolverPernas(jogada){
 if(result==='out'||result==='post'||woodwork||(aula&&!aula.pratica&&jersey<2))return jogada;
 const [mx,my]=miraEfetiva();
 const emX=!stayCenter&&Math.abs(mx-.5)<.155&&my>=.56&&shotY>=.57;
 const teste={...jogada,emX,contato:false,tipo:'livre'};
 const pose=keeperPose(1,0,teste);
 const {contato,entre,tronco}=contatoInferior(pose,L+shotX*G,T+shotY*GH);
 if(tronco&&(stayCenter||emX)){
  result='save';
  return {...teste,tipo:'bloqueio',mensagem:emX?'BLOQUEIO EM X!':null}
 }
 // Acima da base, conserva o alcance das mãos.
 if(emX&&!entre&&shotY<.79&&result==='save')return jogada;
 if(contato&&!tronco){
  const {prof,horizontal,i}=contato;
  const potencia=clamp((535-jogada.duracao)/225,.12,1);
  const lado=i?1:-1;
  const contrape=(mx-.5)*(shotX-.5)<0;
  const tipo=contato.tipo==='calcanhar'&&!contrape?'pe':contato.tipo;
  const gol=prof<.04+.18*potencia;
  result=gol?'goal':'save';
  const nome={coxa:'COM A COXA!',pe:'COM O PÉ!',canela:'DE CANELA!',joelho:'DE JOELHO!',calcanhar:'DE CALCANHAR!'};
  const dir=Math.abs(horizontal)>.22?Math.sign(horizontal):lado;
  return {...teste,contato:true,tipo,dir,impacto:{i,potencia,prof,horizontal,gol},
   mensagem:gol?'DESVIO E GOL!':emX&&tipo==='pe'?'DEFESA EM X!':nome[tipo]}
 }
 if((entre&&!tronco)||emX||(stayCenter&&shotY>.74)){
  result='goal';
  return {...teste,mensagem:entre?'ENTRE AS PERNAS!':null,vazada:entre}
 }
 return jogada
}
function recuoDaPerna(pose,ms,impacto){
 if(!impacto||ms<=0||ms>=270)return pose;
 const m=pose.rig.parts[impacto.i],s=impacto.i?1:-1;
 const f=Math.sin(Math.PI*ms/270)*(1-ms/270)*(1+impacto.potencia*6)*(.65+impacto.prof*.35);
 m.fx-=s*f*.58;m.fy-=f;m.ky-=f*.56;m.kx-=s*f*.31;
 const apoio=pose.rig.support;
 apoioDaPose(pose.rig);
 pose.y-=(pose.rig.support-apoio)*pose.size/67;
 return pose
}
function desvioDaPerna(ms,inicial){
 if(!ms)return inicial;
 const {potencia,prof,horizontal,gol}=lance.impacto;
 const x0=L+shotX*G,y0=T+shotY*GH,raio=R;
 const velocidade=.33+.67*potencia;
 const lateral=lance.dir*G*velocidade*(.10+.19*Math.abs(horizontal)+.12*prof);
 if(!gol)return bolaSolta(ms,x0,y0,lateral*1.77,GH*(.53+1.28*prof)*velocidade,GH*1.22*velocidade);
 const t=clamp(ms/570),f=t*(1.6-.6*t);
 const x=clamp(x0+lateral*f*.42,L+raio,L+G-raio);
 return {x,y:mix(y0,B-raio,t*t)-4*t*(1-t)*GH*.035*velocidade,r:raio,ground:B}
}
