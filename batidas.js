// Cada posição da fila tem seu pé e sua corrida. Os mesmos jogadores
// reaparecem com a mesma técnica nas fases seguintes e nas alternadas.
const corridas82=[
 // nome, distância de partida, largura do arco, balanço dos braços, recuo, balanço final
 ['Clássico',      1,     1, 1,    1,    1],
 ['Potente',       1.17,  3, 1.14, 1.24, 1.19],
 ['Imprevisível',  1.06,  5, .94,  .97,  .86],
 ['Cirúrgico',      .82,  1, .73,  .79,  .76],
 ['Saltitante',    1.01,  2, 1.1,  .91,  .96],
 ['Cadenciado',    1.11,  3, .86,  1.1,  1.03],
 ['Ousado',         .93,  6, 1.13, .93,  .91]
];
const nomesBatida={rasteira:'Rasteira',colocada:'Colocada',meia:'Meia altura',cavadinha:'Cavadinha'};
function perfilDoPe(time,ordem){
 const slot=ordem%11;
 return {estilo82:(time*5+slot*3)%7,pe:(time+slot*3)%10<3?-1:1}
}
function perfilNaMarca(){
 return perfilDoPe(attacking?career.player:foe,jersey)
}
function tipoDeBatida(p,x,y,cava){
 if(cava)return 'cavadinha';
 if(y>=.78)return 'rasteira';
 if(y<.40||p.estilo82===3||Math.abs(x-.5)>.21&&(x-.5)*p.pe<0)return 'colocada';
 return 'meia'
}
function vooDaBatida(p,x,y,cava){
 const tipo=tipoDeBatida(p,x,y,cava);
 // Curvatura lateral em frações da largura do gol. A bola sempre chega
 // ao alvo comprometido antes da defesa, mesmo com chuva e efeito.
 const valores={
  rasteira:[407,.023,0,14],meia:[403,.14,0,10],
  colocada:[447,.19,.092,14],
  cavadinha:[615,.77,0,4]
 };
 const [base,arco,curva,giro]=valores[tipo];
 const molhado=climate==='rain';
 const ajuste=p.estilo82===1?-23:p.estilo82===3?12:0;
 const duracao=cava?base:base+ajuste-(molhado&&tipo==='rasteira'?24:0);
 return {...p,tipo,arco,curva:curva*p.pe,giro:giro*p.pe,duracao,cava,
  fraca:cava||duracao>=447,chuva:molhado}
}
function curvaDaBola(b,f,g,gh,profundidade=0){
 const arco=4*f*(1-f);
 const efeito=(b.curva??0)*arco*(.58+.84*f);
 const altura=b.cava?Math.max(b.arco*gh,.46*profundidade):gh*(b.arco??.14);
 return {x:g*efeito,y:-altura*arco,giro:f*(b.giro??10)}
}
function acertarCorrida(r,perfil,cava){
 const [x,y]=r.xy;
 const batida=vooDaBatida(perfil,x,y,cava);
 // A CPU conserva a variação de potência de cada cobrança planejada.
 if(!localGame()&&!cava){
  batida.duracao=r.fraca?480:Math.round(.63*batida.duracao+.37*r.voo);
  batida.fraca=r.fraca
 }
 return Object.assign(r,perfil,{cava,batida,voo:batida.duracao,fraca:batida.fraca})
}
function dadosNaMarca(){
 return leitura?.r?.batida??batidaManualAtual??perfilNaMarca()
}
function distanciaInicial(p,g,un,raio){
 return Math.max(raio+un*22,g*.235*corridas82[p.estilo82][1])
}
// O relógio e os alvos são locais à cobrança. O primeiro toque dispara
// a corrida de imediato. O segundo ainda cabe antes do contato aos 410 ms.
let batidaManualAtual=null,parDeToques=null;
const intervaloCava=280;
function pontoNoGol(e){
 if(!e)return null;
 const x=(e.clientX-L)/G,y=(e.clientY-T)/GH;
 return x>=0&&x<=1&&y>=0&&y<=1?{x,y}:null
}
function pertoDoToque(a,b){
 return a&&b&&Math.hypot((a.x-b.x)*G,(a.y-b.y)*GH)<=clamp(G*.105,27,55)
}
function abrirSegundoToque(ini,e){
 if(!e||!ini||aula&&jersey<2||!pertoDoToque(ini,pontoNoGol(e)))return;
 parDeToques={ini,quando:inputTime(e),dispositivo:e.pointerType,segundo:null}
}
function segundoToque(e){
 const p=parDeToques;
 if(!p||p.primeiro!=null||p.segundo||replaying)return;
 const alvo=pontoNoGol(e),quando=inputTime(e);
 if(quando<p.quando||quando-p.quando>intervaloCava||p.dispositivo!==e.pointerType||!pertoDoToque(p.ini,alvo))return fecharToques();
 p.segundo={id:e.pointerId,quando,alvo};
 field.setPointerCapture(e.pointerId)
}
function soltarSegundo(e){
 const p=parDeToques,s=p?.segundo;
 if(!s||s.id!==e.pointerId)return;
 const agora=inputTime(e);
 const valido=agora>=s.quando&&agora-s.quando<=tapLimit&&agora-p.quando<=395&&pertoDoToque(s.alvo,pontoNoGol(e));
 fecharToques(valido?s.alvo:null)
}
function fecharToques(alvo=null){
 if(!parDeToques)return;
 parDeToques=null;
 if(alvo){
  // Respeite inclusive a linha da trave. A colisão usa as regras normais.
  aimX=alvo.x;aimY=alvo.y;
 }
 if(mode==='passar')return prepararDupla(!!alvo);
 if(mode!=='run'||replaying)return;
 shotX=aimX;shotY=aimY;
 batidaManualAtual=vooDaBatida(perfilNaMarca(),shotX,shotY,!!alvo);
 confirmarBatida()
}
function verificarToques(){
 if(!parDeToques)return;
 const limite=parDeToques.segundo?395:intervaloCava;
 if(performance.now()-parDeToques.quando>limite||elapsed>=400)fecharToques()
}
function confirmarBatida(){
 resolveShot();
 lance=prepararLance();
 const b=leitura?.r.batida??batidaManualAtual;
 if(!aula&&b){
  hint('<b>'+nomesBatida[b.tipo]+'</b> • '+corridas82[b.estilo82][0],b.cava?'target':'play')
 }
}
