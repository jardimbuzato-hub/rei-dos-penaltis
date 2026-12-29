const arteNova=true;
const luzesDaArena={
 day:['#1674de','#79d7ff','#fff3bb','#def5ff','#fffbe4','#6da8c3','#458697','#285570','#8ed84c','#40b649','#066044'],
 sunset:['#39238d','#fa647e','#ffcb74','#cd6291','#ffae85','#bb6084','#763f82','#372958','#acd651','#45ad52','#0c4945'],
 rain:['#101f47','#35577e','#9cbed1','#284264','#6885a3','#4c6783','#324d6a','#162b48','#55ba91','#218574','#072e41'],
 night:['#070e32','#232473','#bc68af','#282960','#5c52a4','#664696','#3a3175','#111738','#55cd9b','#219772','#062842'],
 gala:['#090a35','#33257b','#ff9a66','#432567','#965590','#8c4782','#4c306c','#17193e','#87db77','#23a16b','#072840']
};
function pintarPanorama(g,w,h){
 const [topo,meio,fim,nuvem,borda,morro,serra,predio,longe,centro,perto]=luzesDaArena[climate]||luzesDaArena.day;
 const noite=climate==='night'||climate==='gala',chuva=climate==='rain',tarde=climate==='sunset';
 const u=Math.max(1,Math.round(Math.min(w/205,h/350))),ww=Math.ceil(w/u),hh=Math.ceil(h/u);
 const base=Math.round(horizon*h/H/u),barra=Math.round(T*h/H/u),meia=ww/2;
 let seed=37639;function sorte(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 g.save();g.setTransform(u,0,0,u,0,0);
 const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(b)))};
 const grad=(y,z,a,b,c,m=.56)=>{const l=g.createLinearGradient(0,y,0,z);l.addColorStop(0,a);l.addColorStop(m,b);l.addColorStop(1,c);return l};
 const halo=(x,y,r,a,b)=>{const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,a);l.addColorStop(.44,b);l.addColorStop(1,'#ffffff00');rect(x-r,y-r,2*r,2*r,l)};
 rect(0,0,ww,base,grad(0,barra,topo,meio,fim,.58));
 if(noite)for(let i=0;i<ww*.6;i++)rect(sorte()*ww,sorte()*barra*.76,1,1,i%4?'#BBD6FF77':'#fff6cb');
 const sx=Math.round(ww*(tarde?.38:.71)),sy=Math.round(barra*(tarde?.79:.62)),r=Math.max(3,Math.round(Math.min(ww*.052,barra*.09)));
 if(!chuva){
  halo(sx,sy,r*4,noite?'#aed7ff69':'#fffba6d9',noite?'#6272df37':'#ffb53d44');
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r&&(!noite||(i+.42*r)**2+(j+.35*r)**2>(r-.5)**2))rect(sx+i,sy+j,1,1,noite?'#fff2be':'#fff8ad')
 }
 for(let i=0;i<17;i++){
  const lado=i%2?1:-1,x=meia+lado*ww*(.12+sorte()*.48),y=barra*(.14+sorte()*.68);
  const a=Math.round((.04+sorte()*.105)*ww),b=Math.min(.38*a,barra*.12);
  if(Math.abs(x-sx)<a+r&&Math.abs(y-sy)<b+r&&!chuva)continue;
  g.globalAlpha=noite?.54:chuva?.78:.87;
  for(let j=-a;j<=a;j++){
   const t=j/a,d=Math.max(0,1-t*t),z=Math.round(b*d*(.65+.18*Math.sin(t*8+i)+.15*Math.cos(t*13-1)+.08*sorte()));
   if(z>0){rect(x+j,y-z,1,z,nuvem);rect(x+j,y-z,1,Math.ceil(z*.21),borda);if(z>3)rect(x+j,y-1,1,1,topo+'34')}
  }
  rect(x-a*.56,y+2,a*.75,1,borda);rect(x-a*.76,y+4,a*.38,1,borda);g.globalAlpha=1
 }
 for(let k=0;k<2;k++)for(let x=0;x<ww;x++){
  const t=x/ww,altura=barra*(.84+.047*k+.035*Math.sin(t*22+k*4)+.028*Math.sin(t*43+k)+.049*Math.sin(t*11+1+k)-.11*Math.abs(t-.5));
  rect(x,altura,1,base-altura,k?serra:morro)
 }
 for(let x=0;x<ww;){
  const a=3+Math.floor(sorte()*7),y=Math.round(barra*(.98-sorte()*.17));
  rect(x,y,a,base-y,predio);rect(x+1,y-1,a*.53,1,predio);rect(x,y,1,base-y,'#93b7ff42');
  for(let i=x+2;i<x+a-1;i+=2)for(let j=y+2;j<barra;j+=3)if(sorte()>.47)rect(i,j,1,1,noite||tarde?sorte()>.38?'#ffce73':'#91e6ff':'#c4f1fc84');
  if(sorte()<.23){rect(x+2,y-5,1,5,predio);rect(x+2,y-5,1,1,'#ff8c77')}
  x+=a+Math.round(sorte()*2)
 }
 for(let x=0;x<ww;x++){
  const lateral=Math.abs(x/meia-1),y=Math.round(barra*(.994-.218*lateral**2.8)),cores=fans[x<meia?0:1];
  rect(x,y,1,base-y,'#0b1633');rect(x,y,1,1,'#86b2cf');rect(x,y+2,1,2,cores[(x%9)<5?0:1]);
  for(let j=y+6;j<base-4;j+=2){const c=sorte();if(c>.32)rect(x,j+(x%2),1,1,c>.87?'#ffdda3':cores[c>.66?1:0])}
  rect(x,base-5,1,5,'#081633');rect(x,base-4,1,2,x%14?cores[x%25<17?0:1]:'#a3ffff')
 }
 for(let s of [-1,1]){
  const x=Math.round(meia+s*ww*.436),y=Math.round(barra*.53),a=Math.max(3,Math.floor(Math.min(ww*.047,barra*.127))),b=Math.max(2,Math.round(a*.44));
  for(let k=0;k<barra*.34;k++){rect(x-2,y+k,1,1,predio);rect(x+2,y+k,1,1,predio);rect(x+Math.abs(k%8-4)-2,y+k,1,1,predio)}
  rect(x-a-2,y-b-2,a*2+5,b*2+5,'#101b3b');rect(x-a-1,y-b-1,a*2+3,b*2+3,'#3a5987');
  if(climate!=='day')halo(x,y,a*2.5,'#ddfaffee','#a4ceff50');
  for(let j=-b;j<=b;j+=3)for(let i=-a;i<=a;i+=3)rect(x+i,y+j,2,2,climate==='day'?'#cde4ec':'#fffce3');
  if(climate!=='day'){rect(x-a-3,y,a*2+7,1,'#fffde9ad');halo(x,y,a*1.8,'#fffeddaa','#d4f7ff2e')}
 }
 const altura=hh-base;rect(0,base,ww,altura,grad(base,hh,longe,centro,perto,.42));
 for(let y=0;y<altura;y++){
  const p=y/altura,d=ww*(.078+.125*p);
  for(let k=-8;k<8;k+=2)rect(meia+(k-.5)*d,base+y,d,1,'#012f3a27');
  if(y%4===1)rect(0,base+y,ww,1,'#032b4710');
  for(let j=0;j<ww*(.14+.13*p);j++)rect(sorte()*ww,base+y,sorte()*(1.25+p*1.38),1,sorte()>.52?'#e4ffad24':'#031f3724')
 }
 const sombra=g.createLinearGradient(0,0,ww,0);
 for(const [p,c] of [[0,'#00163c59'],[.25,'#00133008'],[.5,'#dcff9408'],[.75,'#00133008'],[1,'#00163c59']])sombra.addColorStop(p,c);
 rect(0,base,ww,altura,sombra);
 if(noite||chuva)for(const s of [-1,1])halo(meia+s*ww*.36,base+altura*.12,Math.min(ww*.43,altura*.45),'#c8ffdd3a','#73ffeb12');
 for(let i=0;i<ww*4;i++){
  const x=sorte()*ww,y=hh-sorte()**2*altura*.15,z=(.018+.056*sorte())*altura*(.44+Math.abs(x/meia-1));
  const c=['#06233cbb','#06434eb5','#5ec57b76','#a3f69b50'][i%4];
  for(let j=0;j<z;j++)rect(x+(i%2?1:-1)*j*.27,y+j,1,1,c)
 }
 g.restore()
}
function sombraDoAtleta(x,y,tam,ar,g){
 if(!arteNova||qualidade===0||g!==ctx)return;
 g.save();g.translate(x,y);g.scale(tam/67,tam/67);g.globalAlpha=.26*(1-.5*ar);
 for(let j=0;j<2;j++){
  g.fillStyle='#011a33';g.beginPath();g.moveTo(-12,0);g.lineTo(11,0);g.lineTo(21,5);g.lineTo(33,9);g.lineTo(36,11);g.lineTo(20,11);g.lineTo(17,9);g.lineTo(5,7);g.closePath();g.fill();
  if(climate==='day'||climate==='sunset')break;
  g.scale(-.84,.86);g.globalAlpha*=.72
 }
 g.restore()
}
function reflexoTorres(t){
 if(qualidade===0||climate==='day'||climate==='sunset'||reducedMotion)return;
 ctx.save();
 for(const s of [-1,1]){
  const x=C+W*.436*s,y=T*.53,a=x-s*W*(.21+.077*Math.sin(.78*t+s)),b=Math.min(T*.28,W*.1);
  const f=ctx.createLinearGradient(0,0,0,y);f.addColorStop(0,'#80aeff00');f.addColorStop(.72,'#b8eeff17');f.addColorStop(1,'#e7ffff33');
  ctx.fillStyle=f;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a-b,0);ctx.lineTo(a+b,0);ctx.closePath();ctx.fill()
 }
 ctx.restore()
}

// Elenco determinístico. As escolhas visuais não consomem o gerador da partida.
const genteNova=true;
const tonsElenco=['#a45435','#f8b576','#784028','#dd8151','#995334','#ffc18a','#673625','#c27445'];
const coresCabelo=['#272038','#402035','#1a1831','#292039','#382237','#151930','#301c29','#542b25'];
const perfisElenco=new Map();
function perfilAtleta(id,ordem,kit){
 const slot=kit?10:((ordem%11)+11)%11,key=id*11+slot;
 if(perfisElenco.has(key))return perfisElenco.get(key);
 const n=slot+id*3,corte=n%8;
 const obj={perfil:slot===10?titulares[id]?.[2]:null,skin:tonsElenco[(slot*5+id*7+Math.floor(slot/8)*2)%8],hair:coresCabelo[(slot*3+id)%8],
  corte,barba:[1,0,2,0,3,1,0,2,3,0,1][(slot+2*id)%11],ombro:slot===10?11:9+(slot+id)%3,
  calcado:['#fa602f','#5cf3cf','#ffffe3','#fcb429','#ff527b'][(id+slot*3)%5],fase:key*547%3203};
 perfisElenco.set(key,obj);return obj
}
// Cada linha descreve uma vista da cabeça, de frente até a nuca.
// Têmpora, orelha, queixo, olho próximo e distante, nariz, centro e largura da boca.
const vistasRosto=[
 [-7,-10,0,-6,4, 2,4, 0,0,8],
 [-6, -9,1,-4,4, 4,3, 2,2,8],
 [-4, -7,1,-2,4, 5,2, 5,4,6],
 [-2, -5,2, 1,4, 7,1, 7,5,5],
 [ 0, -3,2, 3,4, 0,0, 8,6,4],
 [ 2, -1,2, 5,3, 0,0, 8,7,3],
 [ 4,  1,2, 7,1, 0,0, 8,7,2],
 [ 6,  3,1, 0,0, 0,0, 0,0,0],
 [ 7,  5,0, 0,0, 0,0, 0,0,0],
 [ 8,  7,0, 0,0, 0,0, 0,0,0]
];
const alturaCorte=[-15,-18,-15,-16,-16,-17,-14,-16];
// Canto interno da sobrancelha (-1 elevado), nível, abertura do olho, inclinação da cabeça.
const fisionomias={
 alegria:[-1,-9,3,0], confianca:[0,-9,3,-.04], foco:[1,-9,3,0],
 nervoso:[-1,-9,3,.025], raiva:[2,-10,2,.03], frustrado:[1,-9,2,.07],
 tristeza:[-2,-8,2,.08], susto:[-1,-10,4,-.05], alivio:[0,-9,0,0],
 deboche:[1,-9,2,-.08], determinado:[1,-9,2,0], euforia:[1,-10,3,-.04]
};
function lerEmocao(m,q,act,isGK){
 const nome=act?.face;
 if(nome==='cry')return 'tristeza';
 if(nome==='joy')return derby||decisive||titleGame()?'euforia':'alegria';
 if(Object.hasOwn(fisionomias,nome))return nome;
 if(q?.grin>.42)return 'deboche';
 // Sem consultar resultado, destino do chute ou decisão da IA.
 if(isGK){
  if(mode==='fly'||q?.esforco||mode==='run')return 'determinado';
  if(decisive||titleGame()){
   if(m.perfil==='Agitado')return 'nervoso';
   if(m.perfil==='Muralha'||derby)return 'determinado'
  }
  if(m.perfil==='Provocador'&&mode==='aim')return 'confianca'
 }
 return 'foco'
}
// A rotação é aplicada depois de pintar a grade. Assim preservamos olhos e boca
// mesmo no close. O mesmo recorte é reutilizado, sem criar uma tela por atleta.
const telaCabeca=document.createElement('canvas');
telaCabeca.width=28;telaCabeca.height=34;
const detalheCabeca=telaCabeca.getContext('2d');
function retrato(front,y,m,q,act,isGK){
 const {skin,hair,corte,barba}=m;
 const t=reducedMotion?0:(clock||0),f=reducedMotion?.62:(act?.faseGesto??.6);
 const ritmo=t*.004+m.fase*.018,forca=Math.sin(Math.PI*clamp(f));
 const angulo=Number.isFinite(act?.giroRosto)?act.giroRosto:front?0:
  (Math.abs(act?.olhar)>.45?Math.sign(act.olhar)*2.17:Math.PI);
 const vista=Math.min(9,Math.round(Math.abs(angulo)*9/Math.PI)),lado=angulo<0?-1:1;
 const [tampa,orelha,queixo,perto,wPerto,longe,wLonge,nariz,boca,wBoca]=vistasRosto[vista];
 const nome=lerEmocao(m,q,act,isGK),[slope,nivel,abertura,tombo]=fisionomias[nome];
 const chora=act?.face==='cry',alivio=nome==='alivio',euforia=nome==='euforia';
 const ri=nome==='alegria'||euforia,deboche=nome==='deboche',irritado=nome==='raiva';
 const nervo=nome==='nervoso',surpresa=nome==='susto',triste=nome==='tristeza';
 const firme=nome==='determinado',frustrado=nome==='frustrado';
 const lateral=Math.round(Math.sin(Math.PI*vista/9)*5);
 const acento=ri?.032*Math.sin(ritmo*3):nervo?.021*Math.sin(ritmo*4):0;
 const giro=(q?.tilt||0)+(vista>5||reducedMotion?0:((q?.dir||1)*tombo+acento)*forca);
 const inclinacao=Math.round(clamp(giro,-.42,.42)*20)/20;
 const sombra='#4b112750',luz='#ffedba47',claro='#fffbea',pelo='#1e1024';
 p.save();p.translate(0,Math.round(y));
 px(-4,-2,8,7,bordaAtleta);px(-3,-2,6,7,skin);px(-3,-2,6,5,sombra);
 const g=inclinacao?detalheCabeca:p;
 if(inclinacao){
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,28,34);
  g.translate(14,25)
 }
 const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const bloco=(x,y,w,h,c)=>{r(x-1,y-1,w+2,h+2,bordaAtleta);r(x,y,w,h,c)};
 g.save();if(lado<0)g.scale(-1,1);
 // O maxilar avança durante o perfil enquanto o pescoço permanece sobre a gola.
 bloco(-8,-13,16,11,skin);bloco(queixo-5,-6,10,8,skin);
 r(-7,-9,14,9,skin);r(queixo-6,-4,12,5,skin);
 r(-7,-11,2,8,luz);r(6,-11,2,9,sombra);
 r(queixo-6,-2,12,2,sombra);r(queixo-5,0,10,2,sombra);
 if(vista===0||vista===9){
  bloco(vista===0?7:-10,-6,3,4,skin);
  r(vista===0?8:-9,-5,1,2,sombra)
 }else if(vista===1||vista===8)bloco(vista===1?8:-9,-6,1,4,skin);
 if(vista<7){
  const escuro=barba===1?hair:'#290e3759';
  if(barba===1||barba===3){
   r(tampa,-4,2,4,escuro);
   if(vista<3)r(6,-4,2,4,escuro);
   r(queixo-5,-1,10,3,escuro);
   if(vista>0)r(queixo-6,-2,12,2,escuro)
  }
  if(barba===2){
   const x=boca-Math.ceil(wBoca/2);
   r(x,-3,wBoca,2,hair);r(x,-2,1,2,hair);
   if(vista<3)r(x+wBoca-1,-2,1,2,hair)
  }
  const ciclo=(t+m.fase)%(nervo?1680:3160);
  const pisca=!reducedMotion&&!surpresa&&!firme&&ciclo<83;
  const fecha=chora||pisca||alivio||(ri&&(!euforia||Math.cos(ritmo*2)>.3))||
   (frustrado&&forca>.9&&Math.sin(ritmo)>.1);
  const mira=nervo&&!reducedMotion?Math.round(Math.sin(ritmo*2.5)):deboche?-1:0;
  const arqueado=deboche||nome==='confianca';
  for(let i=0;i<=1;i++){
   const x=i?longe:perto,w=i?wLonge:wPerto;
   if(w===0)continue;
   if(w===1){r(x,-7,1,3,ink);continue}
   const sinal=(i?1:-1)*lado,destaque=arqueado&&sinal===(q?.dir||1);
   const ySobrancelha=destaque?-10:nivel;
   const grau=destaque?-1:slope;
   const altura=irritado||firme?2:1;
   const meio=w>>1;
   r(i?x+meio:x,ySobrancelha,w-meio,altura,pelo);
   r(i?x:x+w-meio,ySobrancelha+grau,meio,altura,pelo);
   if(Math.abs(grau)===2)r(x+meio-1,ySobrancelha+Math.sign(grau),2,1,pelo);
   const piscarUm=deboche&&sinal===(q?.dir||1)&&(q?.wink||(!reducedMotion&&f>.54&&f<.64));
   const yOlho=surpresa?-8:abertura===2?-6:-7;
   if(fecha||piscarUm){
    r(x,-6,w,1,ink);r(x+1,ri||piscarUm?-7:-5,Math.max(1,w-2),1,ink)
   }else{
    r(x,yOlho,w,abertura,claro);
    const pupila=clamp(x+meio-1+(vista===0?lado*mira:+!i),x,x+w-2);
    r(pupila,yOlho,2,abertura,ink);
    if(abertura>2&&w>=3)r(pupila,yOlho,1,1,'#aae2ff')
   }
   if(ri||alivio)r(x,-4,Math.min(3,w),1,'#ff635a91');
   if(chora&&act.tears>0){
    const d=reducedMotion?.4:(act.tears/605+i*.48)%1;
    r(x+meio-1,-5,2,3+Math.floor(d*4),'#50bffe');
    r(x+meio-1,-5,1,3,'#e2faff')
   }
  }
  if(nervo&&vista<2){
   const gota=-10+Math.floor(6*((t+m.fase)%1050)/1050);
   r(-7,gota,2,3,'#1b5389');r(-7,gota,1,2,'#7ccaf9');r(-7,gota,1,1,'#f1faff')
  }
  if(vista>=3){
   bloco(nariz-1,-6,2,2,skin);r(nariz,-6,1,1,luz);r(nariz-1,-5,2,1,sombra)
  }else{
   r(nariz-1,-5,2,2,sombra);r(nariz-1,-5,1,1,luz)
  }
  // O bigode e a barba contornam a boca sem apagar o desenho dos lábios.
  const cx=boca,a=Math.max(1,wBoca>>1),b=Math.max(1,a-1),c=Math.max(1,b-1);
  if(barba&&vista<=3){
   r(cx-b,-2,b*2,2,skin);r(cx-b,-2,b*2,2,sombra);
   if(barba===1)r(cx-c,0,c*2,1,'#fdba795a')
  }
  const aberta=Math.cos(ritmo*2)>.13;
  const grito=euforia&&(aberta||forca>.92);
  if(ri){
   r(cx-a,-3,a*2,2,ink);r(cx-b,-2,b*2,grito?4:3,ink);
   r(cx-b,-3,b*2,1,claro);
   if(grito)r(cx-c,0,c*2,1,'#ff6080');
   else if(!euforia)r(cx-c,-2,c*2,1,claro)
  }else if(arqueado){
   const l=b,dir=lado*(q?.dir||1);
   r(cx-l,-2,l*2,deboche?2:1,ink);
   r(dir>0?cx+l-1:cx-l-1,-3,2,1,ink);
   if(deboche)r(cx-l+1,-2,Math.max(1,l*2-2),1,claro)
  }else if(surpresa||chora||alivio){
   const h=alivio?2:surpresa&&forca>.7||chora?4:3;
   r(cx-c,-3,c*2,h,ink);
   if(alivio)r(cx-c,-1,c*2,1,'#fc977c');
   if(!alivio&&h===4)r(cx-c+1,0,Math.max(1,2*c-2),1,'#fc7190')
  }else if(triste||frustrado||nervo){
   r(cx-c,-2,c*2,1,ink);r(cx-b,-1,1,1,ink);r(cx+b-1,-1,1,1,ink);
   if(nervo){r(cx-b,-2,b*2,2,ink);r(cx-c,-2,c*2,1,claro)}
   if(frustrado)r(cx-c,-1,c*2,1,ink)
  }else if(irritado||firme){
   const berra=irritado&&forca>.52;
   r(cx-b,-3,b*2,berra?5:3,ink);r(cx-c,berra?-3:-2,c*2,1,claro);
   if(berra)r(cx-c,0,c*2,1,'#e15560')
  }else r(cx-c,-2,c*2,1,pelo)
 }
 // Massas de cabelo que passam da têmpora até a nuca sem comprimir o crânio.
 const topo=alturaCorte[corte],base=corte===6?'#776052':hair;
 bloco(-8,topo+2,16,-12-topo,base);bloco(-6,topo,12,4,base);r(-7,topo+2,14,3,base);
 r(-8,-12,2,6,base);
 if(vista<=1||vista>=7)r(6,-12,2,6,base);
 if(vista>0){
  const n=Math.min(7,tampa);
  r(-8,-12,n+8,8,base);r(-7,-5,n+7,3,base);
  r(-6,-3,Math.max(1,n+5),2,sombra);
  r(-7,-6,n+7,2,'#0c142b4d')
 }
 if(corte===0){
  r(-6,-14,9,1,luz);r(-8,-9,2,2,'#77594a');r(-8,-10,2,1,skin);
  if(vista>0){
   const w=Math.min(14,tampa+7);
   r(-7,-6,w,4,'#7a5b52');r(-7,-7,Math.min(w,3),1,skin);r(-5,-8,Math.min(w,3),1,skin)
  }
 }
 if(vista>=7){
  r(-6,-3,12,2,corte===0?'#7a5b52':base);r(-5,-1,10,1,sombra)
 }
 if(corte===2&&vista>2){
  const x=-3-lateral;
  r(x,-13,6,9,'#be7d2d');r(x+1,-14,4,8,'#f5c963')
 }
 if(corte===4&&vista>0)r(-7,-12,Math.min(14,tampa+7),4,'#bd783a');
 if(corte===5){
  for(let i=-3;i<=3;i++){
   const x=i*3-1,fin=x<tampa?-2+(i&1):Math.abs(i)===3?-5:-11+(i&1);
   if(i===3&&vista>1&&vista<7)continue;
   r(x,-16,3,16+fin,ink);r(x,-16,2,15+fin,hair);r(x,-16,1,4,luz);
   if(Math.abs(i)===3)r(x,fin-2,2,1,'#ffcb4a')
  }
 }
 bloco(orelha,-6,3,4,skin);r(orelha,-5,2,2,sombra);r(orelha+1,-6,2,1,luz);
 g.restore();
 // O coque é preso atrás. A franja passa à frente e volta com a desaceleração.
 const desloca=lado*lateral;
 const balanco=!reducedMotion&&act?.faseGesto!=null?Math.round(Math.sin(f*9)*forca):0;
 switch(corte){
  case 1:
   for(const [x,y] of [[-10,-14],[5,-14],[-8,-18],[2,-19],[-4,-20]]){
    bloco(x,y,5,5,hair);r(x+1,y,3,1,luz)
   }
   r(-8,-15,16,4,hair);
   if(vista<5){r(-5+Math.round(desloca*.5),-12,3,2,hair);r(1+Math.round(desloca*.5),-12,3,2,hair)}
   break;
  case 2:
   bloco(-4,-18,8,6,'#e6ae49');bloco(-2,-20,5,5,'#ffe996');r(-3,-16,7,3,'#e6ae49');
   break;
  case 3:
   r(-2-desloca,-19,4,6,hair);
   bloco(-4-desloca,-22+balanco,8,5,hair);r(-2-desloca,-22+balanco,4,1,luz);r(-3-desloca,-18,6,1,'#f96542');
   r(-6,-14,3,1,luz);r(-4,-15,3,1,luz);break;
  case 4:{
   const a=Math.round(desloca*.35);
   bloco(-7+a,-16,13,4,'#ce8845');bloco(-4+a,-18,11,4,'#f5b85f');
   r(-6+a,-15,8,3,'#f5b85f');r(-3+a,-17,7,1,'#fff299');
   if(vista<5)r(-7+a,-12,4,2,'#ce8845');break
  }
  case 6:r(-5,-14,10,1,'#927462');r(-6,-12,12,1,'#62463e');break;
  case 7:
   bloco(-7,-19,10,5,hair);bloco(1,-18,6,5,hair);
   r(-6,-17,12,5,hair);r(-5,-18,6,1,luz);r(1,-17,4,1,luz);
   if(vista<6)r(-5+Math.round(desloca*.7),-12,5,2,hair);break
 }
 if(inclinacao){
  p.rotate(inclinacao);p.imageSmoothingEnabled=false;
  p.drawImage(telaCabeca,-14,-25)
 }
 p.restore()
}
let bancada;
function atlasSetores(){
 if(bancada?.cores===fans)return bancada.img;
 // Oito blocos pequenos mantêm as 432 combinações no mesmo total de pixels.
 const img=Array.from({length:8},()=>{
  const tela=document.createElement('canvas');tela.width=9*20;tela.height=6*24;
  return tela
 });
 let g;
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(let r=0;r<48;r++)for(let pose=0;pose<9;pose++){
  const k=r>=24?1:0,n=r%24,pele=tonsElenco[(n*3+k*5)%8],cabelo=n%11===1?'#c7b9aa':n%7===0?'#ea984c':coresCabelo[(n+k)%8];
  const [a,b]=fans[k],camisa=n%3===0?b:a,faixa=n%3===0?a:b;
  if(!pose)g=img[Math.floor(r/6)].getContext('2d');
  g.save();g.translate(pose*20+10,24*(r%6+1));
  const h=pose===7?2:n%7===2?1:0;
  box(-5,-9,10,9,ink);box(-4,-8,8,8,camisa);
  if(n%4===0)box(-2,-8,3,8,faixa);
  if(n%4===2)box(-4,-6,8,2,faixa);
  box(-4,-2,8,2,'#0004');box(-3,-8,6,1,faixa);
  g.save();g.translate(0,h);
  box(-4,-16,8,9,ink);box(-3,-15,6,7,pele);
  box(-4,-16,8,3,cabelo);
  switch(n%6){
   case 0:box(-4,-17,8,3,camisa);box(-4,-15,10,1,faixa);break;
   case 1:box(-5,-16,10,3,cabelo);box(-3,-18,6,3,cabelo);box(-3,-17,3,1,'#fff4');break;
   case 2:box(-4,-14,1,8,cabelo);box(3,-14,2,7,cabelo);box(-4,-14,8,1,faixa);break;
   case 3:box(-2,-19,4,3,cabelo);box(-2,-16,4,1,faixa);break;
   case 4:box(-4,-17,8,3,faixa);box(-3,-18,6,2,camisa);box(-1,-20,2,2,faixa);break;
   case 5:box(-3,-15,6,2,pele);box(-3,-10,6,2,cabelo);break
  }
  if(n%5===0){box(-4,-12,8,1,ink);box(-3,-11,2,1,ink);box(1,-11,2,1,ink)}
  else{box(-2,-12,1,pose===7?1:2,ink);box(1,-12,1,pose===7?1:2,ink)}
  if(n%4===0){box(-3,-10,2,1,camisa);box(1,-10,2,1,faixa)}
  if(pose!==7&&pose!==0){box(-1,-10,2,2,ink);if(pose!==6)box(-1,-10,2,1,'#fff6d1')}
  g.restore();
  for(const s of [-1,1]){
   const block=(x,y,w,h,c)=>box(s<0?-x-w:x,y,w,h,c);
   block(4,-8,3,4,ink);block(4,-8,2,3,camisa);
   if(pose===5||pose===4||pose===1&&s===(n%2?1:-1)){
    const dy=pose===5?0:pose===4?2:3;
    block(6,-16+dy,2,10-dy,pele);block(5,-19+dy,4,4,ink);block(6,-18+dy,2,3,pele)
   }else if(pose===6){
    block(6,-14,2,8,pele);block(4,-15,3,2,pele);block(2,-17,3,3,pele)
   }else if(pose===2||pose===3||pose===8){
    const dx=pose===2?3:0;block(2+dx,-5,5-dx,2,pele);block(dx,-8,3,4,pele)
   }else block(5,-5,2,5,pele)
  }
  if(pose===5||pose===8){
   const y=pose===5?-23:-7;
   box(-10,y,20,5,ink);box(-9,y+1,18,3,camisa);box(-6,y+2,12,1,faixa);
   for(let x of [-8,7]){box(x,y+1,1,3,faixa);box(x,y+4,2,2,camisa)}
  }
  g.restore()
 }
 bancada={cores:fans,img};return img
}
function fileiraElenco(k,t,x0,base,largura,total,filas,h,vitrine=false){
 const img=atlasSetores(),passo=largura/total;
 const {vibra}=pulsoDaTorcida(k),venceu=(k===(attacking?0:1))===(result==='goal');
 for(let row=0;row<filas;row++)for(let i=0;i<total;i++){
  const n=i+row*41+k*317,seed=((Math.imul(n+73,2654435761)>>>0)%10007)/10007;
  const r=(i*7+11*row+5*k+(k?foe:career.player))%24;
  const time=reducedMotion?0:t,batida=time*(4.6+seed*3.3)+seed*13;
  const atraso=reducedMotion?0:48+seed*140+row*31+Math.floor(i/4)*12;
  const ms=mode==='result'?elapsed-atraso:-1;
  const susto=ms>=0&&ms<325&&(result==='post'||woodwork||lance?.tipo==='trave');
  const onda=Math.sin(time*3.8+row*.42+i*.46);
  const canta=Math.sin(batida*.58)>.58;
  let pose=r%5===0?8:r%5===1?1:r%5===2?2:0;
  if(!reducedMotion&&canta)pose=[1,8,2,4,5,0][r%6];
  if(ms>=0){
   if(susto)pose=6;
   else if(!venceu)pose=r%3&&ms<820+seed*1500?6:(r%4===0?0:r%4===1?8:7);
   else pose=[4,5,2,1,5,4,2,8][r%8]
  }
  if(!reducedMotion&&pose===2&&Math.cos(batida*2.3)>.04)pose=3;
  if(venceu&&ms>530&&r%3===1&&Math.cos(batida)>.24)pose=pose===5?8:1;
  const jump=reducedMotion?0:Math.max(0,Math.sin(batida)*.77+onda*.23)*(ms>=0?(venceu?.15:0):vibra*.07);
  const x=x0+passo*(i+.5),y=base-(filas-row-1)*h*(vitrine?.92:.54)-jump*h;
  const hh=Math.floor(h*(.95+.08*seed)),ww=Math.min(Math.round(hh*20/24),Math.ceil(passo*1.04));
  ctx.drawImage(img[4*k+Math.floor(r/6)],pose*20,(r%6)*24,20,24,Math.round(x-ww/2),Math.round(y)-hh,ww,hh)
 }
}
function torcidaNova(t){
 ctx.save();ctx.imageSmoothingEnabled=false;
 const h=Math.max(7,Math.min(22,Math.floor(T*.084))),total=Math.min([16,26,40][qualidade],Math.max(6,Math.ceil(C/(h*.83))));
 ctx.fillStyle='#0b1832';ctx.fillRect(0,T-h*.6,W,h*.66);
 for(let k=0;k<2;k++){
  fileiraElenco(k,t,k*C,T-2,C,total,qualidade===0?1:2,h);
  fileiraElenco(k,t,k*C,horizon*.952,C,total,qualidade===2?3:2,h*.79)
 }
 ctx.fillStyle='#121938';ctx.fillRect(0,T-3,W,3);
 ctx.restore()
}
