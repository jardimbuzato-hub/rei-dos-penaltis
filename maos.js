// A grade de cada palma segue o pulso. Uma coluna de pixels separa as falanges.
// h = luz, p = pele, s = penumbra, d = dobra. A última linha chega ao punho.
const moldeDaMao={
 aberta:[
  '....h....','..h.p.h..','..p.p.p.h','h.pspspsp','phpppppps','.ppphpps.','..ppppss.','...ppss..'],
 palma:[
  '....h....','..h.p.h..','..pspspph','..phphpsp','h.pppppps','phppppps.','.pppppss.','..sppss..'],
 relaxada:[
  '...hp....','..hpsp...','..ppsp...','.hphpps..','.psppss..','..ppps...'],
 apontar:[
  '...h.....','...p.....','...p.....','...ph....','...pphph.','.hhpspsp.','.phpppps.','..ppppss.','...ppss..'],
 silencio:[
  '...h.....','...p.....','...p.....','...p.....','...ph....','..hppph..','..phpsps.','..spppps.','...ppss..'],
 punho:[
  '..hhhhh..','.hpspsps.','.phpppps.','.phhsdps.','..ppppss.','..sppss..'],
 concha:[
  '...hh....','..hpsph..','..phpsph.','.hpppsps.','.ppsspps.','.hsdppps.','.ppppps..','..sppss..'],
 peito:[
  '....hp...','..hppsh..','..psppph.','.hphphps.','.phpppps.','..ppppss.','...ppss..'],
 beijo:[
  '...hh....','..hpss...','..pdphh..','.hhpppps.','.psdspps.','..pppss..','...ppss..'],
 coracao:[
  '..hhp....','.hp.sph..','.p...psh.','.....hps.','....hpp..','...hppps.','..hpppss.','.hpppss..']
};
// A luva de jogo conserva o mesmo punho, a ponta dos dedos em wy ± 6
// e a cinta amarela. Nas comemorações, o indicador pode esticar livremente.
const moldeDaLuva={
 aberta:[
  '....hhhp....','...hphphp...','..hshphshp..','..hshphshp..',
  '..ppppppps..','.hhpppppps..','hpspppppps..','sppsssssps..','.ssdddddds..',
  '...yyyttt...','...yyttoo...'],
 punho:[
  '...hhhhhh...','..hphphphp..','..pspspsps..','.hhpppppps..',
  '.hpppddsss..','.sshppppps..','..ppppppps..','..psssssps..','..sdddddds..',
  '...yyyttt...','...yyttoo...'],
 apontar:[
  '....hh......','....hp......','....hp......','....hp......','....hp......',
  '....hph.....','...hhphph...','..hhpspsph..','..hpddpsps..','..spppppps..',
  '..spppppps..','..spppppps..','..psssssps..','..sdddddds..','...yyyttt...','...yyttoo...'],
 concha:[
  '...hhhhp....','..hhphshp...','..pspshsps..','.hhpppppps..',
  '.hpsssssps..','.hpsdsspps..','..psppppps..','..psssssps..','..sdddddds..',
  '...yyyttt...','...yyttoo...'],
 palma:[
  '....hhhp....','...hphphp...','...hshphsp..','...pshphss..',
  '...pppppps..','..hphpppps..','..psppppps..','..spssssps..','..sdddddds..',
  '...yyyttt...','...yyttoo...'],
 chamar:[
  '...h.h.h....','..hp.hp.hp..','..hphpsphp..','..hspspsps..','..hspspsps..',
  '..hspspsps..','..ppppppps..','.hhpppppps..','.hppppppps..','.spsppppps..',
  '..psssssps..','..sdddddds..','...yyyttt...','...yyttoo...']
};
// Só o primeiro uso de cada pose/ângulo cria pixels. Deixar a rotação
// para o canvas principal fazia sumir dedos finos e borrava os punhos.
const maoPixel=(()=>{
 const paletas=new Map(),mascaras=new Map();
 const tipos=Object.keys(moldeDaMao),tiposLuva=Object.keys(moldeDaLuva);
 const coresLuva={h:'#fff',p:'#e0f4ff',s:'#86bfee',d:'#3e70b7',y:'#ffed91',t:'#ffcb25',o:'#df8628'};
 function tons(skin){
  const cor=parseInt(skin.slice(1),16);
  const tinta=(v,r,g,b)=>'rgb('+[r,g,b].map((c,i)=>Math.round(((cor>>((2-i)*8))&255)*(1-v)+v*c)).join(',')+')';
  return {p:skin,h:tinta(.38,255,227,176),s:tinta(.40,57,15,38),d:tinta(.70,23,12,39)}
 }
 function atlas(skin,luva){
  const chave=luva?'luva':skin;
  if(paletas.has(chave))return paletas.get(chave);
  const tela=document.createElement('canvas'),n=luva?24:20;
  tela.width=n*16;tela.height=n*(luva?tiposLuva:tipos).length;
  const dados={tela,n,g:tela.getContext('2d'),cores:luva?coresLuva:tons(skin),prontas:new Set()};
  paletas.set(chave,dados);
  return dados
 }
 // As máscaras são compartilhadas por todos os tons de pele do elenco.
 function forma(molde,passo,n,luva){
  let banco=mascaras.get(molde);
  if(!banco){banco=new Map();mascaras.set(molde,banco)}
  if(banco.has(passo))return banco.get(passo);
  const c=Math.cos(passo*Math.PI/8),s=Math.sin(passo*Math.PI/8);
  const ox=luva?6:4,oy=molde.length-(luva?5:1),meio=n/2;
  const pixels=new Array(n*n),spans=[];
  for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
   const dx=x+.5-meio,dy=y+.5-meio,u=c*dx+s*dy+ox,v=c*dy-s*dx+oy;
   const i=Math.floor(u),j=Math.floor(v);
   let cor=molde[j]?.[i];
   // Cobrir as pontas nas diagonais sem antialiasing nem duplicar a palma.
   if((passo&3)&&(!cor||cor==='.')){
    const px=u-i<.5?-1:1,py=v-j<.5?-1:1;
    const a=Math.abs(u-i-.5),b=Math.abs(v-j-.5);
    if(Math.max(a,b)>.36)cor=a>b?molde[j]?.[i+px]:molde[j+py]?.[i]
   }
   if(cor&&cor!=='.')pixels[y*n+x]=cor
  }
  for(let y=0;y<n;y++){
   let anterior=null;
   for(let x=0;x<n;x++){
    const i=y*n+x;
    let cor=pixels[i];
    if(!cor&&(pixels[i+1]||pixels[i-1]||pixels[i+n]||pixels[i-n])){
     if(luva||c*(y+.5-meio)-s*(x+.5-meio)<1)cor='b'
    }
    if(cor&&cor===anterior)spans[spans.length-1][2]++;
    else if(cor)spans.push([x,y,1,cor]);
    anterior=cor
   }
  }
  banco.set(passo,spans);
  return spans
 }
 return function maoPixel(arm,lado,skin,costas=false,luva=false){
  const {wx,wy,ex,ey}=arm;
  let tipo=arm.mao||'relaxada',dir=arm.direcao;
  if(luva){
   if(arm.point||arm.indice){tipo='apontar';if(arm.point)dir=arm.point>0?0:Math.PI}
   else if(arm.curl!=null)tipo=arm.curl<.32?'chamar':arm.curl<.67?'concha':'punho';
   else if(tipo==='silencio')tipo='apontar';
   else if(tipo==='peito'||tipo==='beijo')tipo='punho';
   if(!Number.isFinite(dir))dir=arm.baixa?Math.PI/2:-Math.PI/2;
   if(!moldeDaLuva[tipo])tipo='aberta'
  }else{
   if(!moldeDaMao[tipo])tipo='relaxada';
   if(!Number.isFinite(dir))dir=Number.isFinite(ex)&&Number.isFinite(ey)?Math.atan2(wy-ey,wx-ex):Math.PI/2
  }
  const m=atlas(skin,luva),espelho=(lado<0?-1:1)*(costas?-1:1);
  const passo=(Math.round(espelho*(dir+Math.PI/2)*8/Math.PI)+16)&15;
  const linha=(luva?tiposLuva:tipos).indexOf(tipo),idx=linha*16+passo;
  const {n,g,cores}=m;
  const x=passo*n,y=linha*n;
  if(!m.prontas.has(idx)){
   const molde=(luva?moldeDaLuva:moldeDaMao)[tipo];
   for(const [u,v,w,cor] of forma(molde,passo,n,luva)){
    g.fillStyle=cor==='b'?(luva?bordaAtleta:'#0a14318c'):cores[cor];
    g.fillRect(x+u,y+v,w,1)
   }
   m.prontas.add(idx)
  }
  p.save();p.imageSmoothingEnabled=false;
  p.translate(Math.round(wx),Math.round(wy));p.scale(espelho,1);
  p.drawImage(m.tela,x,y,n,n,-n/2,-n/2,n,n);p.restore()
 }
})();
