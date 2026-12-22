// A corrida é simulada em milissegundos de jogo. Apenas as duas primeiras
// defesas do treino dilatam o tempo, inclusive a janela de salto perfeito.
let leitura=null;
const batedores=['Técnico','Potente','Frio','Malandro','Nervoso','Ousado','Explosivo'];
const setor=x=>x<.36?-1:x>.64?1:0;
const andar=y=>y<.38?-1:y>.64?1:0;
function dificuldadeDaMeta(){
 if(aula)return 0;
 if(localGame())return .5;
 return gameType==='invencivel'?clamp(career.wins/19):clamp(career.stage/4)
}
function chanceDeFinta(){
 const d=dificuldadeDaMeta();
 if(aula)return aula.pratica&&jersey>=2?.15:0;
 if(localGame())return .1;
 return gameType==='invencivel'?mix(.03,.20,d):[.03,.05,.10,.15,.20][career.stage]
}
// O pé indica o lado mais vezes que o olhar. O nível e as fintas modulam
// as pistas. Tudo é gravado ANTES de abrir a defesa, inclusive o alvo.
function montarCorrida(xy,rand=Math.random,manualCava=false){
 const guiado=!!aula&&jersey<2;
 const d=dificuldadeDaMeta(),forca=aula||localGame()?0:clamp(strength(foe),-.5,1);
 const amostra=lista=>lista[Math.floor(rand()*lista.length)];
 const taxa=chanceDeFinta();
 const finta=manualCava?'cavadinha':career.ultimaFinta||rand()>=(career.ultimaFinta===undefined?taxa:taxa/(1-taxa))?'':amostra(localGame()?
  ['freio','olhar','quadril','arranque']:['freio','curta','olhar','quadril','arranque','cavadinha']);
 let estilo=guiado?'Técnico':amostra(batedores.filter(n=>n!==career.ultimoBatedor));
 if(finta==='cavadinha')estilo='Ousado';
 else if(finta==='quadril'||finta==='olhar')estilo='Malandro';
 else if(finta==='arranque')estilo='Explosivo';
 let [x,y]=xy;
 const cava=finta==='cavadinha';
 if(!localGame()&&(!aula||aula.pratica&&!guiado)){
  if(cava){x=.425+rand()*.15;y=.4+rand()*.2}
  else if(estilo==='Nervoso'&&rand()<.12)x=x<.5?-.04:1.04;
  else if(estilo==='Técnico'&&x>.06&&x<.94)x=clamp(x+Math.sign(x-.5)*.043,.055,.945)
 }
 const lado=setor(x),vertical=andar(y);
 const disfarce=(estilo==='Frio'?.044:estilo==='Malandro'?.026:0)+forca*.044;
 const clareza=.085-d*.15-disfarce;
 const pista=(valor,p)=>guiado||rand()<p+clareza?valor:valor?-valor:rand()<.5?-1:1;
 const olhar=finta==='olhar'?(lado?-lado:1):pista(lado,.55);
 const corrida=pista(lado,.60),quadril=pista(lado,.75),apoio=pista(lado,.80);
 const altura=cava?1:pista(vertical,.7);
 const espera=guiado?1450:1500+(decisive?240:0);
 const ritmo={Técnico:0,Potente:-115,Frio:40,Malandro:35,Nervoso:170,Ousado:55,Explosivo:-75};
 const trecho=guiado?1200:Math.round(1200+ritmo[estilo]+(finta==='freio'?245:0)+(rand()-.5)*100);
 // Inicia a corrida um pouco antes para preservar o prazo de defesa e o último passo.
 const percurso=Math.round(trecho/ritmoAproximacao);
 const preparo=espera-(percurso-trecho);
 const final=350;
 const fraca=cava||estilo!=='Potente'&&estilo!=='Explosivo'&&rand()<(estilo==='Nervoso'?.31:.15);
 const voo=cava?500:fraca?480:estilo==='Potente'?315:estilo==='Explosivo'?335:estilo==='Técnico'?395:370;
 return acertarCorrida({xy:[x,y],estilo,olhar,corrida,quadril,apoio,altura,preparo,percurso,final,
  total:preparo+percurso+final,escala:guiado?2.25:1,finta,cava,fraca,voo,
  amplitude:guiado?1.15:clamp(1-.19*d-.08*forca-(estilo==='Frio'?.12:0),.65,1.1)},perfilNaMarca(),cava)
}
function iniciarLeitura(roteiro){
 const r=roteiro;
 // Retoma cobranças antigas com uma finalização válida, mantendo o alvo.
 if(!r.batida||!Object.hasOwn(nomesBatida,r.batida.tipo)){
  if(r.batida)r.voo=403;
  acertarCorrida(r,perfilNaMarca(),!!r.cava)
 }
 mode='defend';elapsed=0;hover=null;field.style.cursor='crosshair';
 aiTarget=r.xy.slice();
 leitura={r,t:0,escolha:null,fase:'',prazo:performance.now()+r.total*r.escala};
 gesture=null;
 atualizarAviso()
}
function atualizarAviso(){
 const {r,t,escolha}=leitura;
 if(aula)return;
 const fase=escolha?'fixo':t<r.preparo?'olhe':t<r.total-r.final?'leia':'passo';
 if(leitura.fase===fase)return;
 leitura.fase=fase;
 const nome=localGame()?'J'+(attacking?2:1)+' defende':corridas82[r.estilo82][0];
 const comando=usaMouse()?'Clique':'Toque';
 if(fase==='olhe')hint('<b>'+nome+'</b> • Leia o cobrador','target');
 if(fase==='leia')hint('<b>'+comando+' no gol</b> antes do chute','target');
 if(fase==='passo')hint('<b>Último passo!</b>','target');
 if(fase==='fixo')hint('<b>Salto definido</b>','target')
}
function tempoDaLeitura(agora=performance.now()){
 if(leitura.prazo===null)return leitura.t;
 const {r,prazo}=leitura;
 return clamp(r.total-(prazo-agora)/r.escala,0,r.total)
}
function pauseDefense(){
 if(mode!=='defend'||!leitura||leitura.prazo===null)return;
 avancarLeitura();
 if(mode==='defend')leitura.prazo=null
}
modal.addEventListener('close',()=>{
 if(screen==='match'&&mode==='defend'&&leitura&&leitura.prazo===null&&!modal.open){
  const {r,t}=leitura;leitura.prazo=performance.now()+(r.total-t)*r.escala
 }
});
function avaliarSalto(ms){
 if(ms>=150&&ms<=350)return {faixa:'perfeito',alcance:1.13,impulso:1};
 if(ms>350&&ms<=780){
  const f=(ms-350)/430;
  return {faixa:'bom',alcance:1.02-.14*f,impulso:1-.06*f}
 }
 if(ms>780){
  const f=clamp((ms-780)/700);
  return {faixa:'cedo',alcance:.88-.28*f,impulso:.94-.22*f}
 }
 const f=clamp(ms/150);
 return {faixa:'tarde',alcance:.46+.54*f,impulso:.53+.47*f}
}
function escolherSalto(x,y,quando){
 if(mode!=='defend'||!leitura||leitura.escolha||leitura.prazo===null)return;
 // O limite vale também entre dois quadros, inclusive se o celular perder um frame.
 if(quando>=leitura.prazo)return avancarLeitura();
 const {r}=leitura,ms=(leitura.prazo-quando)/r.escala;
 if(ms>r.total)return;
 const salto=avaliarSalto(ms);
 leitura.escolha={x,y,ms,...salto};
 hover=null;field.style.cursor='default';
 tone(735,.06,0,.045);atualizarAviso()
}
function avancarLeitura(){
 const {r,escolha}=leitura;
 const anterior=leitura.t;
 leitura.t=tempoDaLeitura();elapsed=leitura.t;
 if(leitura.t>=r.total){
  stayCenter=!escolha;
  gloveX=escolha?.x??.5;gloveY=escolha?.y??.6;
  [shotX,shotY]=r.xy;
  finalizarChute(true);
  return
 }
 atualizarAviso();
 const passos=[.14,.42,.7,1];
 for(let i=0;i<passos.length;i++){
  const marca=r.preparo+passos[i]*r.percurso;
  if(anterior<marca&&leitura.t>=marca)somPasso(i,decisive)
 }
}
function miraEfetiva(){
 const s=leitura?.escolha;
 if(!s)return [gloveX,gloveY];
 return [mix(.5,s.x,s.impulso),mix(.57,s.y,s.impulso)]
}
function defesaDeOuro(){
 return leitura?.escolha?.faixa==='perfeito'&&result==='save'
}
function feedbackDefesa(){
 if(!leitura)return '';
 if(defesaDeOuro())return 'DEFESA PERFEITA!';
 if(result!=='goal')return '';
 if(!leitura.escolha)return 'GOL! SEM SALTO';
 if(lance.tipo==='raspao')return lance.mensagem;
 if(setor(shotX)!==setor(gloveX))return '';
 if(leitura.escolha.faixa==='tarde')return 'GOL! FOI TARDE';
 if(leitura.escolha.faixa==='cedo')return 'GOL! MUITO CEDO';
 return ''
}
function prepararDupla(cava=false){
 // O cobrador entrega o aparelho sem revelar a mira. Ambos passam pela
 // mesma leitura corporal, sempre com o destino fixado pelo toque anterior.
 career.segredo=montarCorrida([aimX,aimY],Math.random,cava);saveGame();trocarParaDefesa()
}
function trocarParaDefesa(){
 mode='handoff';field.style.cursor='none';$('hint').hidden=true;
 const id=attacking?foe:career.player;
 const h=$('handoff');
 ctx.clearRect(0,0,W,H);
 h.innerHTML=`<div class="box"><div class="level">Mira definida</div>${crest(id)}
 <h2>Passe ao Jogador ${attacking?2:1}</h2><p>Observe a corrida e toque no gol antes do chute.</p>
 ${action('VOU DEFENDER','assumirDefesa()',false)}</div>`;
 h.hidden=false
}
function assumirDefesa(){
 if(mode!=='handoff'||!career.segredo)return;
 $('handoff').hidden=true;gesture=null;clock=beatAt=0;
 iniciarLeitura(career.segredo);draw()
}
