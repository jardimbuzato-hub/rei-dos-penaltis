// A linha do gol decide o placar. A partir dela, a bola e a malha compartilham
// o mesmo ponto de impacto. Tudo é reconstruído no relógio do lance, inclusive no replay.
const fibras={
 // atraso até tocar o fundo (ms), tensão, amortecimento (ms), direção vertical, quique
 meia:     [ 82,1.00,338,-.51,.115],
 rasteira: [ 91, .78,285, .25,.037],
 colocada: [109, .67,324,-.21,.082],
 cavadinha:[158, .36,226, .72,.057]
};
function quadroDaRede(){
 const bar=Math.max(5,G*.015),m=bar*1.5;
 return {bar,x:L+m,y:T+bar*1.4,w:G-2*m,h:GH-bar*1.4-m}
}
function golNaLinha(x,y,r){
 // Uma bola que resvala na face interna já começa a mudar de direção.
 const margem=r+quadroDaRede().bar*.42;
 return {x:clamp(x,L+margem,L+G-margem),y:clamp(y,T+margem,B-r)}
}
function contatoDaRede(ms=elapsed){
 if(mode!=='result'||result!=='goal')return null;
 const b=dadosNaMarca(),q=quadroDaRede();
 const [tempo,impulso,vida,angulo,quique]=fibras[b.tipo]||fibras.meia;
 const r=R;
 let x=L+shotX*G,y=T+shotY*GH;
 if(lance?.tipo==='raspao'){
  const pose=keeperPose(1,0);
  const [dx,dy]=pontoDeContato(pose.rig,lance.tipo,lance.dir);
  x=pose.x+dx*pose.size/67;y=pose.y+dy*pose.size/67
 }
 const inicio=golNaLinha(x,y,r);
 const lateral=shotX*2-1;
 let dir=clamp(lateral*.82-(b.curva||0)*4,-1,1);
 let vertical=angulo+(.51-shotY)*-.35;
 if(woodwork){
  if(shotX<.026||shotX>.974)dir=-Math.sign(lateral)*1.32;
  if(shotY<.069)vertical=1.48
 }else if(lance?.contato)dir=lance.dir*.84;
 const fraco=lance?.fraca&&!b.cava;
 const energia=impulso*clamp(410/(lance?.duracao||410),.82,1.17)*
  (woodwork?.8:lance?.contato?.65:fraco?.82:1);
 const atraso=tempo+(woodwork?21:lance?.contato?32:0);
 const u=clamp((inicio.x+dir*G*.064-q.x)/q.w,r/q.w,1-r/q.w);
 const v=clamp((inicio.y+vertical*GH*.105-q.y)/q.h,r/q.h,1-r/q.h);
 return {...q,inicio,u,v,dir,vertical,energia,vida,atraso,quique,idade:ms-atraso}
}
// O deslocamento chega às cordas vizinhas com um atraso proporcional
// à distância. O envelope vai a zero nos quatro lados da armação.
function ondular(a,b,p,out){
 const dx=a-p.u,dy=(b-p.v)*p.h/p.w;
 const d2=dx*dx+dy*dy;
 let x=p.x+a*p.w,y=p.y+b*p.h;
 if(d2<.178&&p.idade>0&&p.idade<1380){
  const d=Math.sqrt(d2),t=p.idade-d*740;
  if(t>0){
   const borda=Math.min(1,a*17,(1-a)*17,b*8,(1-b)*8);
   const onda=Math.sin(t*.0205)*Math.exp(-t/p.vida-9*d)*borda*p.energia*p.w;
   x+=onda*(.030*p.dir-.17*dx);
   y+=onda*(.021*p.vertical-.019-.17*dy)
  }
 }
 out[0]=x;out[1]=y;
 return out
}
function bolaNaRede(p){
 const f=clamp(1+p.idade/p.atraso);
 const age=Math.max(0,p.idade),u=clamp(age/560);
 const r=R;
 const [cx,cy]=ondular(p.u,p.v,p,[0,0]);
 const piso=p.y+p.h;
 const contatoY=clamp(cy,p.y+r,piso-r);
 const contatoX=clamp(cx,p.x+r,p.x+p.w-r);
 const volta=easeKeeper((age-65)/520);
 const altura=piso-r-contatoY;
 const queda=clamp((age-58)/(160+275*Math.sqrt(altura/GH)));
 const sobra=clamp((age-58-queda*(160+275*Math.sqrt(altura/GH)))/295);
 const bate=Math.sin(Math.PI*sobra)*Math.min(altura*.45,p.quique*GH)*(climate==='rain'?.56:1);
 const x=mix(p.inicio.x,contatoX,f)-G*.048*p.dir*volta*p.energia;
 const y=mix(p.inicio.y,contatoY+altura*queda*queda-bate,f);
 const margem=p.bar*.42+r;
 return {x:clamp(x,L+margem,L+G-margem),y:clamp(y,T+margem,B-r),r,ground:mix(B,piso,f),
  giro:(f+u*1.4)*p.energia}
}
let redeEmRepouso=null;
const verticesRede=new Float32Array(43*15*2);
function tecerRede(q,p){
 const cols=[30,36,42][qualidade],rows=cols/3;
 const path=new Path2D(),v=verticesRede;
 const tmp=[0,0];
 let k=0;
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  if(p){
   ondular(i/cols,j/rows,p,tmp);v[k++]=tmp[0];v[k++]=tmp[1]
  }else{v[k++]=q.x+q.w*i/cols;v[k++]=q.y+q.h*j/rows}
 }
 for(let s=0;s<2;s++){
  const passo=s?2*(cols+1):2;
  for(let i=0;i<=(s?cols:rows);i++){
   let o=s?2*i:2*i*(cols+1);
   path.moveTo(v[o],v[o+1]);
   for(let j=0;j<(s?rows:cols);j++){o+=passo;path.lineTo(v[o],v[o+1])}
  }
 }
 return path
}
// Rasterizar a armação em repouso uma vez por tamanho e qualidade.
// A deformação recalcula cada nó apenas uma vez, usado nas duas direções.
function net(p=null){
 if(p&&p.idade>=0&&p.idade<1380)return desenharRede(ctx,p);
 const f=field.width/W,d=field.height/H;
 const chave=[W,H,G,T,B,f,d,qualidade,arteNova,climate].join('/');
 if(redeEmRepouso?.chave!==chave){
  const borda=Math.ceil(G*.018+5),canvas=document.createElement('canvas');
  const x=Math.floor((L-borda)*f)/f,y=Math.floor((T-borda)*d)/d;
  canvas.width=Math.ceil((G+2*borda)*f+1);canvas.height=Math.ceil((GH+2*borda)*d+1);
  const g=canvas.getContext('2d');g.setTransform(f,0,0,d,-x*f,-y*d);
  desenharRede(g,null);
  redeEmRepouso={chave,canvas,x,y}
 }
 const {canvas,x,y}=redeEmRepouso;
 ctx.drawImage(canvas,x,y,canvas.width/f,canvas.height/d)
}
function desenharRede(g,p){
 const q=quadroDaRede(),{bar}=q;
 if(arteNova){
 const pano=g.createLinearGradient(0,T,0,B);
 pano.addColorStop(0,'#081a38cc');pano.addColorStop(.56,'#102c49c9');pano.addColorStop(.86,'#073246af');pano.addColorStop(1,'#061c358b');g.fillStyle=pano
 }else g.fillStyle='#031b46ab';
 g.fillRect(L,T,G,GH);
 g.save();g.beginPath();g.rect(L,T,G,GH);g.clip();
 g.strokeStyle=arteNova?'#abd8ef67':'#c5e5ffa3';g.lineWidth=arteNova?Math.max(.88,G*.00155):Math.max(1,G*.00185);
 g.stroke(tecerRede(q,p));
 const n=[30,36,42][qualidade];
 g.beginPath();
 for(let i=0;i<=n;i++){
  const u=i/n,x=L+u*G;
  g.moveTo(x,T);g.lineTo(q.x+q.w*u,q.y);
  g.moveTo(x,B);g.lineTo(q.x+q.w*u,q.y+q.h);
  if(i%3)continue;
  for(let lado=0;lado<2;lado++){
   g.moveTo(L+lado*G,T+GH*u);g.lineTo(q.x+q.w*lado,q.y+q.h*u)
  }
 }
 g.strokeStyle=arteNova?'#9cdcf4a1':'#c6e8ffae';g.stroke();g.restore();
 for(const [cor,largura,d] of [['#0b1a45',1.22,2],['#a6bfde',1,0],['#fff',.69,-bar*.14]]){
  g.strokeStyle=cor;g.lineWidth=largura*bar;g.beginPath();g.moveTo(L+d,B+2);g.lineTo(L+d,T+d);g.lineTo(L+G+d,T+d);g.lineTo(L+G+d,B+2);g.stroke()
 }
}
