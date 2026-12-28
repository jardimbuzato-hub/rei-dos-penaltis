// Aproximação a 90% da velocidade anterior. O gesto de contato mantém 132 ms.
const ritmoAproximacao=.90;
const percursoManual=Math.round(278/ritmoAproximacao);
const duracaoCorrida=percursoManual+132;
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
// A duração é o relógio da defesa. O ponto apontado pela seta continua sendo
// o ponto final. As duas amplitudes são frações da altura e largura da meta.
const voosArcade={
 // ms, elevação, efeito lateral máximo, giro (rad), desaceleração
 rasteira:  [407,.015,.001, 8.6,.105],
 meia:      [403,.060,.003, 6.3,.078],
 colocada:  [447,.102,.020, 7.4,.108],
 cavadinha: [615,.502,   0,-2.2,.144]
};
function vooDaBatida(p,x,y,cava){
 const tipo=tipoDeBatida(p,x,y,cava);
 const [base,arco,limite,giro,freio]=voosArcade[tipo];
 const molhado=climate==='rain',desliza=molhado&&tipo==='rasteira';
 const ajuste=p.estilo82===1?-23:p.estilo82===3?12:0;
 const duracao=cava?base:base+ajuste-(desliza?24:0);
 // Evita o gancho no meio do gol e reduz o efeito na pancada.
 const curva=Math.min(limite*(ajuste<0?.88:1),Math.abs(x-.5)*.115);
 return {...p,tipo,arco,curva:curva*p.pe,giro:giro*(desliza?.8:1),
  freio:desliza?.052:freio,duracao,cava,fraca:cava||duracao>=447,chuva:molhado}
}
function curvaDaBola(b,f,g,gh,profundidade=0){
 // O avanço perde um pouco de velocidade. A sombra segue a profundidade
 // sem alterar o tamanho do sprite. Não há integração por quadro.
 const d=f+(b.freio??.09)*f*(1-f),arco=4*d*(1-d);
 const altura=b.cava?Math.max(b.arco*gh,.338*profundidade):gh*(b.arco??.06);
 const rasante=b.chuva&&b.tipo==='rasteira'?.52:1;
 return {d,x:g*(b.curva??0)*arco,y:-altura*arco*rasante,
  giro:(b.giro??6.3)*(f+.042*f*(1-f))}
}
// Uma só amostragem para o campo, demonstrações e replay.
function posicaoBola(b,f,g,gh,cx,cy,tx,ty){
 const {d,x,y,giro}=curvaDaBola(b,f,g,gh,cy-ty);
 return {d,x:mix(cx,tx,d)+x,y:mix(cy,ty,d)+y,giro}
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
// a corrida de imediato. O segundo ainda cabe antes do contato com a bola.
let batidaManualAtual=null,parDeToques=null;
const intervaloCava=280;
// A seta é a única fonte de direção. Medimos só a distância do toque
// ao centro da mira, em pixels CSS, independentemente da resolução do canvas.
function raioDaMira(dispositivo){
 return dispositivo==='mouse'?clamp(G*.025,10,15):clamp(G*.05,18,24)
}
function naPonta(mira,e){
 if(!mira||!e||mira.dispositivo!==e.pointerType)return false;
 const {clientX:x,clientY:y}=e;
 return x>=L&&x<=L+G&&y>=T&&y<=B&&
  Math.hypot(x-(L+G*mira.x),y-(T+GH*mira.y))<=raioDaMira(mira.dispositivo)
}
function miraDoPrimeiroToque(e){
 if((aula&&jersey<2)||aimX<0||aimX>1||aimY<0||aimY>1)return null;
 const mira={x:aimX,y:aimY,dispositivo:e.pointerType};
 return naPonta(mira,e)?mira:null
}
function abrirSegundoToque(mira,e){
 if(!naPonta(mira,e))return;
 parDeToques={...mira,quando:inputTime(e),segundo:null}
}
function segundoToque(e){
 const p=parDeToques;
 if(!p||p.primeiro!=null||p.segundo||replaying)return;
 const quando=inputTime(e);
 if(quando<p.quando||quando-p.quando>intervaloCava||!naPonta(p,e))return fecharToques();
 p.segundo={id:e.pointerId,quando};
 field.setPointerCapture(e.pointerId)
}
function soltarSegundo(e){
 const p=parDeToques,s=p?.segundo;
 if(!s||s.id!==e.pointerId)return;
 const agora=inputTime(e);
 const valido=agora>=s.quando&&agora-s.quando<=tapLimit&&agora-p.quando<=395&&naPonta(p,e);
 fecharToques(valido)
}
function fecharToques(cava=false){
 const mira=parDeToques;
 if(!mira)return;
 parDeToques=null;
 if(replaying||(mode!=='passar'&&mode!=='run'))return;
 aimX=mira.x;aimY=mira.y;
 if(mode==='passar')return prepararDupla(cava);
 shotX=mira.x;shotY=mira.y;
 batidaManualAtual=vooDaBatida(perfilNaMarca(),shotX,shotY,cava);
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
