// Um registro por adversário, independente do clube que o jogador escolheu.
// Não inferir a ordem de vitórias a partir dos totais antigos ou de finais isoladas.
function gravarConfronto(team,other,score,win,final){
 const entries=profile.confrontos??={};
 const h=entries[other]??={jogos:0,v:0,d:0,eliminado:0,eliminou:0,finais:0,serie:0,recorde:0,forma:[]};
 h.jogos++;
 h[win?'v':'d']++;
 h.serie=win?Math.max(0,h.serie)+1:Math.min(0,h.serie)-1;
 h.recorde=Math.max(h.recorde,h.serie);
 if(gameType==='copa'){
  h[win?'eliminou':'eliminado']++;
  if(final)h.finais++
 }
 h.ultimo={team,score:score.slice(),win,final,modo:gameType,dia:Date.now()};
 h.forma.push(win);
 if(h.forma.length>5)h.forma.shift()
}
function chamadaConfronto(team,other){
 const h=profile.confrontos?.[other];
 if(!h?.jogos||aula)return '';
 const u=h.ultimo,mesmo=u.team===team;
 if(titleGame()&&!u.win)return 'Uma revanche valendo o título!';
 if(u.final&&mesmo)return 'Os finalistas voltam a se enfrentar!';
 if(h.serie>=3)return 'Você está invicto há '+h.serie+' jogos contra este clube.';
 if(h.serie<=-3)return 'Hoje acaba a sequência de '+(-h.serie)+' derrotas?';
 if(!u.win&&u.modo==='copa')return 'Seu algoz está de volta!';
 if(u.win)return 'Reencontro! O rival busca a revanche.';
 return 'Hora da revanche! Você perdeu por '+u.score.join(' × ')+'.'
}
function historiaAntes(team,other){
 const frase=chamadaConfronto(team,other);
 return frase?'<div class="reencontro">'+frase+'</div>':''
}
// Só o histórico e a coleção usam a máscara. O placar ao vivo identifica os participantes.
function fichaClube(id,compact=false){
 if(playable(+id))return crest(+id)+teams[id][compact?1:0];
 const rotulo=labelTier(+id);
 return '<span class="sigilo" style="color:'+rarities[tier(+id)][1]+'" aria-label="Clube bloqueado, '+rotulo+'">'+lockArt+(compact?'':rotulo)+'</span>'
}
function historicoClubes(){
 const itens=Object.entries(profile.confrontos||{}).filter(([id,h])=>teams[id]&&h.jogos)
  .sort((a,b)=>b[1].ultimo.dia-a[1].ultimo.dia);
 let html='<h3>Histórico de confrontos</h3>';
 if(!itens.length)return html+'<p>Termine uma disputa para registrar o primeiro confronto. No multiplayer, vale o resultado do Jogador 1.</p>';
 const total=itens.reduce((n,[,h])=>n+h.jogos,0);
 html+='<div class="somaDuelo">'+total+' '+(total===1?'jogo':'jogos')+' • '+itens.length+' '+(itens.length===1?'adversário':'adversários')+'</div>';
 html+=itens.map(([id,h],i)=>{
  const u=h.ultimo,ganhou=u.win;
  const serie=Math.abs(h.serie)+(h.serie>0?' V':' D');
  const sequencia=h.forma.map(v=>'<i class="'+(v?'vitoria':'derrota')+'">'+(v?'V':'D')+'</i>').join('');
  const num=(nome,n)=>'<div><dt>'+nome+'</dt><dd>'+n+'</dd></div>';
  const ultima=new Date(u.dia).toLocaleDateString('pt-BR')+' • '+(u.final?'Final':modes[u.modo][0]);
  return `<details class="duelo" ${i===0?'open':''}>
   <summary><span>${fichaClube(+id)}</span><b>${Math.round(h.v*100/h.jogos)}%</b></summary>
   <div class="placarDuelo"><span>${h.jogos} ${h.jogos===1?'jogo':'jogos'}</span><span>${h.v} V</span><span>${h.d} D</span><div aria-label="Últimos resultados">${sequencia}</div></div>
   <div class="ultimoDuelo">${ultima}<strong class="${ganhou?'ganhou':''}">${ganhou?'Vitória':'Derrota'} ${u.score.join(' × ')}</strong></div>
   <dl>${num('Sequência atual',serie)+num('Maior série invicta',h.recorde)+num('Finais',h.finais)+num('Você eliminou',h.eliminou)+num('Você foi eliminado',h.eliminado)}</dl>
  </details>`
 }).join('');
 return html+'<p class="minor">Desde a 9.0 • Percentual de vitórias e até cinco resultados recentes. A última partida fica à direita. No multiplayer, conta o Jogador 1. As finais anteriores continuam na aba Finais.</p>'
}
// Só considerar o que já está no placar. Não antecipar a escolha do goleiro ou o resultado.
function recadoDecisivo(){
 const k=career.kicks,atacante=attacking?0:1;
 const venceComGol=won(k.map((row,i)=>i===atacante?row.concat(true):row))===atacante;
 if(localGame())return venceComGol?'J'+(atacante+1)+' pode vencer!':'J'+(atacante+1)+' precisa marcar!';
 if(venceComGol){
  if(attacking)return titleGame()?'O gol vale a taça!':derby?'O gol decide o clássico!':'Marque para vencer!';
  return titleGame()?'Defenda para seguir na final!':'Se entrar, acaba!'
 }
 if(attacking)return derby?'Marque ou perca o clássico!':'Marque para continuar!';
 return titleGame()?'A defesa vale a taça!':derby?'Decida o clássico na defesa!':'Defenda para vencer!'
}
