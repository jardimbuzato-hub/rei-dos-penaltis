// Seleção de modo, clubes, revezamento local e sequência de adversários.
let gameType='copa', firstClub=null, weatherChoice=0;
const localGame=()=>gameType==='dupla';
const saveGame=()=>{if(!aula)put(gameType,career)};
const modes={
 copa:['Clássico','Mata-mata até a taça'],
 dupla:['Multiplayer local','Duas pessoas no mesmo aparelho'],
 invencivel:['Invencível','Vença 20 seguidas e libere o GOAT']
};
const conditions=['Dia','Noite','Chuva'];
const brand=()=>{
 const s='<svg aria-hidden="true" viewBox="0 0 11 11" shape-rendering="crispEdges"><path fill="#ffce1a" d="M5 0H6V2H7V4H11V5H10V6H9V7H8V9H9V11H8V10H6V9H5V10H3V11H2V9H3V7H2V6H1V5H0V4H4V2H5Z"/><path fill="#fff7ad" d="M4 4H6V5H4Z"/></svg>';
 return '<div class="brand"><img src="title.svg?v=7.0.1" width="326" height="74" alt="Rei dos Pênaltis"><div class="ribbon">'+s+' BRASILEIRÃO <span>2027</span> '+s+'</div></div>'
};
// Ilustrações do menu em pixels inteiros.
function modeArt(key){
 const sprite=$('art-'+key),g=sprite.getContext('2d');
 g.imageSmoothingEnabled=false;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const draw=(x,y,rows,colors,scale=1)=>{
  rows.forEach((r,j)=>[...r].forEach((k,i)=>{if(colors[k])rect(x+i*scale,y+j*scale,scale,scale,colors[k])}))
 };
 const glint=(x,y,c)=>{rect(x-3,y,7,1,c);rect(x,y-3,1,7,c);rect(x-1,y-1,3,3,'white')};
 g.fillStyle='#06163977';g.beginPath();g.ellipse(60,65,35,3,0,0,Math.PI*2);g.fill();
 if(key==='copa'){
  const cup=['......##################......','.....#wwwwwwwwwwwwwwwwww#.....','..####yyyyyyyyyyyyyyyyyy####..',
 '.#www#wwywwwwyyyyyyyooyy#wwy#.','#yoooy#wywwyyyyyyyyyoyo#yooyy#','#yy###wywyyyyywwyyyyyoo###yyo#',
 '#yo#..#wywyyyywwyyyyyoo#..#yo#','#yo#..#wywyyywoowyyyyoo#..#yo#','#yo#..#wywyyyyoooyyyyoo#..#yo#',
 '.#yo#..#wywyooooooyyoo#..#yo#.','.#yoo#.#wyyyyooooyyyoo#.#yoo#.','..#yoo##wwyyyooyooyooo##yoo#..',
 '...##yoo#wyyyyyyyyooo#ooy##...','.....##yo#wyyyyyyooo#oy##.....','.......####wyyooooo####.......',
 '...........##yooo##...........','............#wyyoo#...........','............#wyyo#............',
 '...........#wwyyyo#...........','..........#wwwyyyyo#..........','.........############.........',
 '.........#laaaaaaaab#.........','........#laawwwwwaaab#........','........#laayyyyyaaab#........','.......################.......','.......#aaaaaaaaaaaabb#.......','.......################.......'];
  draw(30,8,cup,{'#':'#071332',w:'#fffaca',y:'#ffd022',o:'#ec7d04',a:'#7d3330',l:'#ff9151',b:'#4e1f31'},2);
  glint(43,16,'#fffaba');glint(90,38,'#ffdd36')
 }else if(key==='dupla'){
  const shirt=['.....#########.....','...###wwbbbww###...','..#ahhwwwwwwwhha#..','.#ahhhhaaaaahhhha#.','#ahhhhhaaaaahhhhha#',
 '#aaaaaaawwwaaaaaaa#','#wwabaaaaaaaaabaww#','##bb#aaaaaaaaa#bb##','..###aaaaaaaaa###..',
 '....#aaaaaaaaa#....','....#aaaaaaaaa#....','....#aaaaaaaaa#....','....#aaaaaaaaa#....','....#aaaaaaaaa#....','....#baaaaaaab#....','....#bbbbbbbbb#....','....###########....'];
  [[11,6,'#0082fd','#47deff','#103baa'],[57,13,'#ef2446','#ff765c','#991447']].forEach(([x,y,a,h,b],i)=>{
   draw(x,y,shirt,{'#':'#061438',a,h,b,w:'#fff4d8'},3);
   draw(x+21,y+22,i?['wwwww','....w','wwwww','w....','wwwww']:['..ww.','.www.','..ww.','..ww.','.wwww'],{w:'#fff'},3)
  });
  glint(91,8,'#a3fbff')
 }else{
  const fire=['.....r..........','...rrr...r......','....rrr.rr......','r...rorrroor....','rr..roorroyor...','ror.rrooooyorr..','.rorroroyyyoorr.','.rooroooyyyyyoor','..rooyyoyyyyyoor','..rooyyyyyyyyoor','...rooyyyyyyyoor','...rrooyyyyyoorr','.....rrooooorr..','........rrrr....'];
  draw(13,5,fire,{r:'#f73a04',o:'#ff8b06',y:'#ffef47'},4);
  const ball=['......#####......','....##wwwba##....','...#bbwwwbbbb#...','..#bbbwwllbbbw#..','.#wbbwwwwllbwww#.','.#wwlwwwwwwwlww#.','#wwwllwwbbwwllww#','#wwwwlbbbbbbwwww#','#bbwwlbbbbbbwwbb#','#bbbwlbbbbblwbbb#','#bbbwwlbbbllwbbb#','.#bbwwlwwwllwbb#.','.#llwwlwwwwllll#.','..#llllbbbblll#..','...#lllbbbbla#...','....##abbbb##....','......#####......'];
  draw(44,12,ball,{'#':'#0a0e32',w:'#fffbe7',l:'#a5dafa',a:'#5074bc',b:'#0b1837'},3);glint(39,49,'#ffd831')
 }
 glint(16,26,'#fff9a2');glint(107,42,'#fff9a2')
}
function menu(){
 if(aula)return sairDaAula();
 cancelAnimationFrame(loopId);
 const cards=Object.entries(modes).map(([key,[name,sub]])=>{
  const save=get(key,null);
  const flag=save?'Continuar'+(playable(save.player)?' • '+teams[save.player][1]:''):
   key==='invencivel'?'Recorde • '+profile.bestRun:key==='dupla'?'2 jogadores':'1 jogador';
  return `<button class="playMode ${key}" onclick="selectMode('${key}')">
   <canvas width="120" height="72" id="art-${key}" aria-hidden="true"></canvas>
   <span class="modeCopy"><strong>${name}</strong><span>${sub}</span>
   <small class="${save?'resume':''}">${flag}</small></span></button>`
 }).join('');
 show('home',brand()+'<h1>Escolha o modo</h1><div class="playModes">'+cards+'</div><div class="homeExtras">'+wheelButton()+dailyButton()+'</div>');
 for(const key of Object.keys(modes))modeArt(key)
}
function selectMode(key){
 gameType=key;career=get(gameType,null);firstClub=null;
 selected=startingClub(career?.player??get('clube',18));
 weatherChoice=career?.weather??0;
 picker()
}
function leavePicker(){
 if(firstClub==null)return menu();
 selected=firstClub;firstClub=null;career=get(gameType,null);picker()
}
function picker(){
 const who=localGame()?'Jogador '+(firstClub==null?1:2):modes[gameType][0];
 const clubs=albums.map(selectTile).join('');
 const special=[SPECIAL,BRAZIL].map(selectTile).join('');
 const label=firstClub===null?'Escolha seu time':'Contra '+teams[firstClub][0];
 // Um clube de um save antigo pode concluir a partida, sem furar o bloqueio em jogos novos.
 const old=career&&!playable(career.player)?alt('CONTINUAR PARTIDA','continueSaved()'):'';
 show('menu',`<section class="picker box"><header class="pickerHeader"><div><div class="level">${who} • ${albums.length-remaining().length}/${albums.length}</div><h1>${label}</h1></div>${wheelButton(true)}</header>
 <div class="teams">${clubs}</div><div class="specials">${special}</div></section>
 <div class="go">${button('Sortear time','dice','randomClub()')}<div id="start"></div>${old}</div>`);
 updateStart()
}
function continueSaved(){
 if(career){selected=career.player;play()}
}
function pick(i){
 if(!teams[i]||i===firstClub)return;
 if(!playable(i))return lockedInfo(i);
 selected=i;
 document.querySelectorAll('.team').forEach(el=>el.setAttribute('aria-pressed',el.dataset.team===String(selected)));updateStart()
}
function randomClub(){
 const list=teamOrder.filter(i=>i!==selected&&i!==firstClub&&playable(i));
 pick(shuffle(list)[0]);fx([450,600,850])
}
function updateStart(){
 const resume=career&&career.player===selected&&firstClub===null;
 let label=resume?'CONTINUAR':!localGame()?'JOGAR':firstClub==null?'ESCOLHER J2':'CONFIRMAR';
 $('start').innerHTML=action(label,'play()')+(resume&&localGame()?alt('NOVA DUPLA','confirmNew()'):'')
}
function play(){
 if(career){
  if(selected!==career.player)return confirmNew();
  if(career.kicks)return startMatch();
  if(gameType==='copa')return bracket();
  if(career.pending)return nextRival();
  return quickIntro()
 }
 startSelection()
}
function confirmNew(){
 dialog('<h2>Começar de novo?</h2><p>Você vai encerrar o jogo em andamento com o '+(playable(career.player)?teams[career.player][0]:'time anterior')+' neste modo.</p>'+action('NOVO JOGO','closeModal();startSelection()',false)+alt('VOLTAR','closeModal()'))
}
function startSelection(){
 if(!playable(selected))return selectMode(gameType);
 if(localGame()&&firstClub==null){
  firstClub=selected;selected=startingClub(null,firstClub);
  // Uma partida em andamento só é trocada depois de confirmar a nova dupla.
  career=null;picker();return
 }
 put('clube',firstClub??selected);
 if(gameType==='copa')return newCup();
 if(localGame())return newDuel(firstClub,selected);
 startRun()
}
function newDuel(player,other){
 if(!playable(player)||!playable(other)||other===player)return selectMode('dupla');
 career={kind:'dupla',player,other,stage:3,weather:weatherChoice,kicks:null};
 saveGame();quickIntro()
}
function chooseWeather(i){
 weatherChoice=career.weather=i;saveGame();quickIntro()
}
function startRun(){
 if(!playable(selected))return selectMode('invencivel');
 career={kind:'invencivel',player:selected,wins:0,pool:[]};
 nextRival()
}
function nextRival(){
 const run=career;
 if(!run.pool.length){
  const pool=baseClubs.filter(i=>i!==run.player);
  if(tagOf(run.player)==='GRE')pool.push(INTER);
  run.pool=shuffle(pool);
  if(run.pool.at(-1)===run.other)run.pool.reverse()
 }
 run.other=run.pool.pop();run.stage=Math.min(run.wins,4);
 run.saves=0;run.kicks=null;run.pending=false;
 saveGame();quickIntro()
}
function quickIntro(){
 const local=localGame();
 const detail=local?`<div class="weatherOptions">${conditions.map((w,i)=>`<button aria-pressed="${career.weather===i}" onclick="chooseWeather(${i})">${w}</button>`).join('')}</div>
 <p><b>Jogador 1</b>, mire em segredo. Passe o aparelho ao Jogador 2 para ler a corrida e defender. Depois, ele cobra.</p><p>As estatísticas contam para o Jogador 1.</p>`:
 `<div class="runFacts">${winsText(career.wins)} • Recorde ${profile.bestRun}</div>${goatProgress(career.wins)}<p>Continue vencendo. A primeira derrota encerra a sequência.</p>`;
 show('quick',`<section class="box tour quickBox"><div class="level">${modes[gameType][0]}</div><h1>${local?'J1 contra J2':'Desafio '+(career.wins+1)}</h1>${matchup(career.player,career.other)}${detail}</section>`+action('INICIAR PARTIDA','startMatch()'))
}
function winsText(n){return n+' vitória'+(n===1?'':'s')}
function finishQuickGame(cup,win,score){
 const {player,other,kicks}=cup,local=localGame();
 const best=profile.bestRun;
 if(!local&&win){
  cup.wins++;profile.bestRun=Math.max(best,cup.wins);
  // O próximo adversário só será escolhido após a disputa.
  cup.kicks=null;cup.pending=true
 }else career=null;
 trackMatch(player,other,kicks,score,win,false);matchXP(cup);saveGame();
 fx(local||win?[530,660,780,1060]:[370,285,200]);
 const heading=local?'Jogador '+(win?1:2)+' venceu!':win?'Segue invencível!':'Fim da sequência';
 const detail=local?'':`<div class="runFacts">${winsText(cup.wins)} • ${cup.wins>best?'Novo recorde!':'Recorde '+profile.bestRun}</div>${goatProgress(cup.wins)}`;
 const next=local?action('REVANCHE',`newDuel(${player},${other})`):
  win?action('PRÓXIMO RIVAL','nextRival()'):action('TENTAR DE NOVO','startRun()');
 show('quick',`<section class="box tour quickBox"><div class="level">${modes[gameType][0]}</div><h1>${heading}</h1>${matchup(player,other,score.join(' × '))}${lastXP}${detail}</section>`+next+alt('VOLTAR AO MENU','menu()'))
 if(!local&&win&&cup.wins===20&&best<20){prizeId=BRAZIL;revealPrize()}
}
