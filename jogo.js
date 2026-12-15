const $=id=>document.getElementById(id), ui=$('ui'), modal=$('modal'), field=$('field');
const graphics={
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9a2.9 2.9 0 1 1 4.4 2.4Q12 12.2 12 14M12 17v.1"/>',
 sound:'<path d="M3 9H7L12 4V20L7 15H3Z" fill="currentColor"/><path d="M16 8Q20 12 16 16M19 4Q26 12 19 20"/>',
 mute:'<path d="M3 9H7L12 4V20L7 15H3Z" fill="currentColor"/><path d="M16 9L22 15M16 15L22 9"/>',
 dice:'<g transform="rotate(-15 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3.1" d="M8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1"/></g>',
 play:'<path d="M5 3Q5 1 7 2L21 11Q22 12 21 13L7 22Q5 23 5 21Z" stroke="#114c32" stroke-width="1.3" fill="white"/>',
 cup:'<path d="M6 5H2Q2 13 9 13M18 5H22Q22 13 15 13M12 15V20M8 21H16" stroke-width="2.6"/><path fill="#ffb314" d="M6 3H18V7Q18 15 12 16Q6 15 6 7Z"/><path d="M8 5V8L9 11" stroke="#fff99c"/>',
 pause:'<path stroke-width="5" d="M8 5V19M16 5V19"/>',
 back:'<path d="M5 5L19 19M19 5L5 19"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 3V10H6" fill="#ffdf24" stroke="#ffdf24"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1V5M12 19V23M1 12H5M19 12H23"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+graphics[k]+'</svg>';
const button=(title,ico,fn,cls='',more='')=>'<button class="icon '+cls+'" title="'+title+'" aria-label="'+title+'" onclick="'+fn+'">'+icon(ico)+more+'</button>';
const action=(label,fn,play=true)=>'<button class="action" onclick="'+fn+'">'+(play?icon('play'):'')+label+'</button>';
const alt=(label,fn)=>'<button class="alt" onclick="'+fn+'">'+label+'</button>';
const stages=['Preliminar','Oitavas','Quartas','Semifinal','Final'];
function get(key,fallback){try{return JSON.parse(localStorage.getItem('rdp27-'+key))??fallback}catch{return fallback}}
function put(key,data){try{localStorage.setItem('rdp27-'+key,JSON.stringify(data))}catch{}}
let career=get('copa',null),titles=get('titulos',{}),selected=career?.player??get('clube',13),sound=get('som',true),screen='',page=0;
function tone(f=530,t=.08,delay=0,v=.05){
 if(!ac||!sound)return;
 let o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+delay;
 o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.0001,at+t);o.connect(g);g.connect(master);o.start(at);o.stop(at+t+.01);
}
function fx(notes){notes.forEach((n,i)=>tone(n,.19,i*.082,.085))}
function kickSound(){tone(115,.16,0,.24);tone(65,.21,0,.3);tone(310,.06,0,.09)}
document.addEventListener('click',e=>{if(e.target.closest('button'))tone(670,.065)},true);
function toolbar(){
 let left=screen==='menu'?button('Meus títulos','cup','trophyRoom()','trophies',Object.values(titles).reduce((s,n)=>s+n,0)):screen==='match'?button('Pausar','pause','pauseGame()'):button('Voltar ao menu','back','menu()');
 $('tools').innerHTML='<div>'+left+'</div><div>'+(screen==='match'?'':button('Como jogar','help','help()'))+button(sound?'Desligar som':'Ligar som',sound?'sound':'mute','toggleSound()')+'</div>';
}
function show(name,html){
 screen=name;mixStadium();field.hidden=name!=='match';document.body.className=name;ui.className=name;ui.innerHTML=html;toolbar();window.scrollTo(0,0);
}
function dialog(html){modal.innerHTML=html;if(!modal.open)modal.showModal();mixStadium()}
modal.addEventListener("close",mixStadium);
function closeModal(){modal.close()}
function help(){
 dialog('<h2>Como jogar</h2><p><b>Para cobrar</b><br>Segure o botão esquerdo ou o dedo na tela. A seta sobe e continua indo de um lado para o outro. Solte para travar a mira e clique ou toque de novo para chutar.</p><p><b>Para defender</b><br>Clique uma vez no ponto do gol onde quer que seu goleiro pule.</p><p><b>Mata-mata</b><br>O sorteio define quem joga a preliminar e quem vai direto às oitavas. Vença uma copa para liberar o time especial. Cada time tem 5 cobranças. Se empatar, as cobranças seguem em pares até o desempate.</p>'+action('ENTENDI','closeModal()',false));
}
function unlocked(){return Object.values(titles).some(n=>n>0)}
function secretTeam(){
 if(!unlocked())return '<div class="bonus locked"><svg width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 10V7a5 5 0 1 1 10 0V10"/><rect x="2" y="10" width="14" height="10" rx="2"/><path d="M9 13V17"/></svg><b>TIME ESPECIAL</b> Vença uma copa para liberar</div>';
 return '<button class="team bonus" aria-pressed="'+(selected===SPECIAL)+'" onclick="pick(20)">'+lionBadge()+'<span>Fragmentado FC</span><small>TIME ESPECIAL</small></button>'
}
function trophyRoom(){
 dialog('<h2>Meus títulos</h2>'+(Object.keys(titles).length?Object.entries(titles).map(([i,n])=>'<button class="round replay" onclick="closeModal();party('+i+')">'+crest(+i)+teams[i][0]+'<b>'+n+' × 🏆</b><span>Rever festa</span></button>').join(''):'<p>Vença o mata-mata para conquistar sua primeira taça.</p>')+alt('VOLTAR','closeModal()'));
}
function menu(){
 if(selected===SPECIAL&&!unlocked())selected=13;
 const st='<svg viewBox="-10 -10 20 20">'+star(0,0,.97)+'</svg>';
 show('menu','<div class="brand"><img src="title.svg" alt="Rei dos Pênaltis"><div class="ribbon">'+st+' BRASILEIRÃO <span>2027</span> '+st+'</div></div><section class="picker box"><h1>Escolha seu time</h1><div class="teams">'+teams.slice(0,SPECIAL).map(([name],i)=>'<button class="team" aria-pressed="'+(i===selected)+'" onclick="pick('+i+')">'+crest(i)+'<span>'+name+'</span></button>').join('')+'</div>'+secretTeam()+'</section><div class="go">'+button('Sortear time','dice','randomClub()')+'<div id="start"></div></div>');
 updateStart();
}
function pick(i){
 if(i===SPECIAL&&!unlocked())return;
 selected=i;put('clube',selected);document.querySelectorAll('.team').forEach((el,k)=>el.setAttribute('aria-pressed',k===selected));updateStart()
}
function randomClub(){const count=unlocked()?teams.length:SPECIAL;pick((selected+1+Math.floor((count-1)*Math.random()))%count);fx([450,600,850])}
function updateStart(){
 $('start').innerHTML=action(career&&career.player===selected?'CONTINUAR':'JOGAR','play()')
}
function play(){
 if(career){
  if(selected===career.player)return career.kicks?startMatch():bracket();
  dialog('<h2>Começar outra copa?</h2><p>Isso encerra a campanha com o '+teams[career.player][0]+'.</p>'+action('NOVA COPA','newCup()',false)+alt('VOLTAR','closeModal()'));return;
 }
 newCup();
}
function shuffle(a){for(let i=a.length-1;i>0;i--){let n=Math.floor(Math.random()*(i+1));[a[i],a[n]]=[a[n],a[i]]}return a}
function pairs(list){let m=[];for(let i=0;i<list.length;i+=2)m.push({a:list[i],b:list[i+1]});return m}
function newCup(){
 if(selected===SPECIAL&&!unlocked())return;
 closeModal();
 // A equipe extra só participa quando escolhida. Sempre restam 16 nas oitavas.
 const all=shuffle(teams.slice(0,selected===SPECIAL?21:20).map((_,i)=>i));
 const prelim=2*(all.length-16);
 career={player:selected,stage:0,rounds:[pairs(all.slice(0,prelim))],bye:all.slice(prelim),kicks:null};
 if(!myGame())advance();
 put('copa',career);fx([400,490,650]);bracket()
}
function myGame(){return career.rounds[career.stage].find(m=>m.a===career.player||m.b===career.player)}
function rival(){let m=myGame();return m.a===career.player?m.b:m.a}
function settle(m){
 if(m.score)return;
 let a=0,b=0;
 for(let i=0;i<5;i++){
   a+=Math.random()<.71?1:0;if(a>b+5-i||b>a+4-i)break;
   b+=Math.random()<.71?1:0;if(a>b+4-i||b>a+4-i)break
 }
 while(a===b){a+=Math.random()<.7?1:0;b+=Math.random()<.7?1:0}
 m.score=[a,b];
}
function advance(){
 let round=career.rounds[career.stage];round.forEach(settle);
 let winners=round.map(m=>m.score[0]>m.score[1]?m.a:m.b);
 if(career.stage===0)winners=shuffle(winners.concat(career.bye));
 career.stage++;career.rounds.push(pairs(winners));career.kicks=null
}
function matchup(a,b,center='VS'){
 const side=i=>'<div class="side">'+crest(i)+teams[i][0]+'</div>';
 return '<div class="versus">'+side(a)+'<b>'+center+'</b>'+side(b)+'</div>'
}
function bracket(n=career.stage){
 const {player,stage,rounds}=career;
 let live=n===stage,other=rival(),bye=n===1&&career.bye.includes(player);
 let tabs=stages.map((s,i)=>'<button class="'+(i===n?'active':'')+'" '+(i>stage?'disabled':'')+' onclick="bracket('+i+')">'+s+'</button>').join('');
 let games=rounds[n].map(m=>{
 let mine=m.a===player||m.b===player;
 return '<div class="round '+(mine?'mine':'')+'">'+crest(m.a)+teams[m.a][1]+'<strong>'+(m.score?m.score.join(' × '):'×')+'</strong>'+teams[m.b][1]+crest(m.b)+'</div>'
 }).join('');
 show('cup','<section class="box tour"><div class="rail">'+tabs+'</div><h1>'+['Fase preliminar','Oitavas de final','Quartas de final','Semifinal','Grande final'][n]+'</h1>'+(live?'<div class="level">'+(bye?'Sorteio • Direto nas oitavas':'Mata-mata')+'</div>'+matchup(player,other):'')+(live&&n>2?'':'<div class="matches">'+games+'</div>')+(live&&n===3?'<div class="matches">'+games+'</div>':'')+'</section><div class="go">'+(live?action('INICIAR PARTIDA','startMatch()'):alt('FASE ATUAL','bracket()'))+'</div>')
}
function pauseGame(){
 if(screen!=='match'||modal.open)return;
 if(mode==='rise')release();
 dialog('<h2>Jogo pausado</h2><p>Seu progresso fica salvo neste navegador.</p>'+action('CONTINUAR','closeModal()')+alt('VOLTAR AO MENU','closeModal();menu()'))
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&screen==='match'){e.preventDefault();pauseGame()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='match'&&!modal.open&&['aim','locked','rise','defend'].includes(mode))pauseGame()});
function won(k){
 let a=k[0].filter(Boolean).length,b=k[1].filter(Boolean).length;
 if(k[0].length<=5&&k[1].length<=5){
 if(a>b+5-k[1].length)return 0;
 if(b>a+5-k[0].length)return 1
 }
 if(k[0].length>=5&&k[0].length===k[1].length&&a!==b)return a>b?0:1;
 return -1
}
function finishMatch(){
 let {player,stage,kicks}=career,other=rival(),score=kicks.map(k=>k.filter(Boolean).length);
 const first=!unlocked();
 let win=won(kicks)===0,champ=stage===4&&win,m=myGame();
 m.score=m.a===player?score.slice():score.slice().reverse();
 if(win&&!champ)advance();
 else{if(champ){titles[player]=(titles[player]||0)+1;put('titulos',titles)}career=null}
 put('copa',career);
 fx(champ?[523,659,784,1047,784,1047,1319,1568]:win?[530,660,780,1060]:[370,285,200]);
 if(champ){party(player,other,score,first);return}
 show('end','<div class="box summary">'+'<div class="level">'+stages[stage]+'</div><h2>'+(win?'Classificado!':'Eliminado')+'</h2>'+matchup(player,other,score.join('×'))+(win?action('PRÓXIMA FASE','bracket()'):action('JOGAR DE NOVO','newCup()')+alt('ESCOLHER TIME','menu()'))+'</div>');
}
menu();
