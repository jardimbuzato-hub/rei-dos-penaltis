// Bola em pixel art. As pintas giram na superfície da esfera, enquanto
// o brilho e a sombra mantêm a direção da luz do estádio.
const fasesDaBola=48;
function criarBola(n){
 const tela=document.createElement('canvas');
 tela.width=n*fasesDaBola;tela.height=n;
 const g=tela.getContext('2d'),img=g.createImageData(tela.width,n);
 const tinta=[
  [5,14,40],[13,29,69],[32,64,132],[75,125,208],
  [83,150,235],[140,203,255],[198,234,255],[244,252,255],[255,255,255]
 ];
 // Normais dos doze pentágonos, em duas coroas e dois polos.
 const faces=[[0,0,1],[0,0,-1]];
 for(let i=0;i<10;i++){
  const a=(i+.5)*Math.PI/5;
  faces.push([Math.sin(a)*2/Math.sqrt(5),Math.cos(a)*2/Math.sqrt(5),(i%2?-1:1)/Math.sqrt(5)])
 }
 const pequeno=n<20;
 for(let k=0;k<fasesDaBola;k++){
  const ang=k*2*Math.PI/fasesDaBola-.23;
  const s=Math.sin(ang),c=Math.cos(ang);
  // Rotação em torno de um eixo levemente inclinado.
  const normais=faces.map(([u,v,w])=>{
   const a=u*.94-v*.341,b=(u*.341+v*.94)*c-w*s;
   return [a*.94+b*.341,b*.94-a*.341,(u*.341+v*.94)*s+w*c]
  });
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=(2*i+1-n)/n,y=(2*j+1-n)/n,q=x*x+y*y;
   if(q>1)continue;
   let cor=0;
   if(q<(1-(pequeno?1.8:2.5)/n)**2){
    const z=Math.sqrt(1-q);
    let a=-1,b=-1,h=-1,l=-1;
    for(const f of normais){
     const p=f[0]*x+f[1]*y+f[2]*z;
     if(p>a){l=h;h=b;b=a;a=p}
     else if(p>b){l=h;h=b;b=p}
     else if(p>h){l=h;h=p}
     else if(p>l)l=p
    }
    const luz=.65*z-.37*x-.69*y;
    if(a>b*1.264)cor=luz>.89?3:luz>.55?2:luz>.04?1:0;
    else if(!pequeno&&h-l<.057)cor=luz>.32?6:4;
    else cor=luz>.54?8:luz>.31?7:luz>.02?6:luz>-.23?5:4;
    if(!pequeno&&x>-.64&&x<-.29&&y>-.69&&y<-.43&&x+y>-1.19)cor=8
   }
   const off=4*(j*tela.width+k*n+i),rgb=tinta[cor];
   img.data[off]=rgb[0];img.data[off+1]=rgb[1];img.data[off+2]=rgb[2];img.data[off+3]=255
  }
 }
 g.putImageData(img,0,0);
 return tela
}
const bolaMaior=criarBola(24),bolaMenor=criarBola(12);
// Pré-calcular a amostragem de cada coluna impede que um quadro vizinho
// da faixa altere o recorte da bola quando o giro muda.
const gradesBola=new Map();
function bolaNaGrade(base,d){
 if(base.height===d)return base;
 if(gradesBola.has(d))return gradesBola.get(d);
 const n=base.height,tela=document.createElement('canvas');
 tela.width=d*fasesDaBola;tela.height=d;
 const g=tela.getContext('2d'),destino=g.createImageData(tela.width,d);
 const pixels=new Uint32Array(destino.data.buffer);
 const fonte=new Uint32Array(base.getContext('2d').getImageData(0,0,base.width,n).data.buffer);
 const mapa=Array.from({length:d},(_,i)=>{
  const j=Math.min(i,d-1-i),u=Math.floor((j+.5)*n/d);
  return i===j?u:n-1-u
 });
 for(let y=0;y<d;y++)for(let k=0;k<fasesDaBola;k++){
  const src=mapa[y]*base.width+k*n,dst=y*tela.width+k*d;
  for(let x=0;x<d;x++)pixels[dst+x]=fonte[src+mapa[x]]
 }
 g.putImageData(destino,0,0);
 if(gradesBola.size>=3)gradesBola.delete(gradesBola.keys().next().value);
 gradesBola.set(d,tela);
 return tela
}
function football(x,y,r,spin,g=ctx,pe=1,diametro=0){
 const faixa=r<8?bolaMenor:bolaMaior,n=faixa.height;
 const k=(Math.round(spin*fasesDaBola/(Math.PI*2))%fasesDaBola+fasesDaBola)%fasesDaBola;
 g.save();g.imageSmoothingEnabled=false;
 if(diametro){
  // A câmera projeta apenas o centro. Desenhe em uma caixa inteira e idêntica
  // à da marca para que as bordas não oscilem entre pixels durante o giro.
  const m=g.getTransform();
  const sx=Math.round(m.a*x+m.c*y+m.e-diametro/2);
  const sy=Math.round(m.b*x+m.d*y+m.f-diametro/2);
  g.setTransform(pe<0?-1:1,0,0,1,sx+(pe<0?diametro:0),sy);
  g.drawImage(bolaNaGrade(faixa,diametro),k*diametro,0,diametro,diametro,0,0,diametro,diametro)
 }else{
  g.translate(x,y);
  if(pe<0)g.scale(-1,1);
  g.drawImage(faixa,k*n,0,n,n,-r,-r,2*r,2*r)
 }
 g.restore()
}
