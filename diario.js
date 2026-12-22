// Desafios por dia civil de Brasília. Os IDs identificam metas estáveis no save.
const dailyTasks={
 cava:['Especialista em cavadinhas','Marque 3 gols de cavadinha.',3,150,'target'],
 classic:['Rei dos clássicos','Vença 2 partidas contra rivais.',2,200,'cup'],
 save:['Paredão','Defenda 5 cobranças.',5,100,'medal'],
 goal:['Artilheiro','Marque 10 gols.',10,100,'target'],
 win:['Camisa 10','Vença 3 partidas.',3,150,'cup'],
 perfect:['Reflexos de aço','Faça 3 defesas perfeitas.',3,150,'medal'],
 final:['Estrela da final','Vença uma final do Clássico.',1,200,'cup'],
 goals5:['Mira certeira','Marque 5 gols.',5,75,'target'],
 saves3:['Mãos de ouro','Defenda 3 cobranças.',3,75,'medal'],
 cava2:['Toque de classe','Marque 2 gols de cavadinha.',2,100,'target'],
 wins2:['Série de vitórias','Vença 2 partidas no dia.',2,100,'cup']
};
// Rotação de domingo a sábado, sem depender da ordem de abertura da tela.
const dailyRotation=[
 ['goals5','final','perfect'],['cava','classic','save'],['goal','win','saves3'],
 ['cava2','wins2','perfect'],['goals5','win','save'],['goal','classic','perfect'],['cava','final','saves3']
];
const dailyFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function dailyClock(now=Date.now()){
 const p=Object.fromEntries(dailyFormat.formatToParts(now).map(({type,value})=>[type,value]));
 return {day:p.year+'-'+p.month+'-'+p.day,seconds:86400-(Number(p.hour)*3600+Number(p.minute)*60+Number(p.second))}
}
function dailyIds(day){return dailyRotation[new Date(day+'T12:00:00Z').getUTCDay()]}
function activeDaily(now=Date.now()){
 const clock=dailyClock(now);
 let state=profile.daily;
 if(!state||!/^\d{4}-\d{2}-\d{2}$/.test(state.day)||!dailyIds(state.day)||state.day<clock.day){
  state=profile.daily={day:clock.day,progress:{}};
  put('perfil',profile)
 }
 state.progress??={};
 return {state,clock,ids:dailyIds(state.day),paused:state.day>clock.day}
}
function dailyCount(state,id){
 return Math.max(0,Math.min(dailyTasks[id][2],Math.trunc(Number(state.progress[id])||0)))
}
function dailyEvent(events){
 if(aula||replaying||localGame()||!['copa','invencivel'].includes(gameType)||!events.length)return [];
 const {state,ids,paused}=activeDaily();
 if(paused)return [];
 const earned=[];
 for(const id of ids){
  if(!events.includes(id))continue;
  const [name,,target,xp]=dailyTasks[id],before=dailyCount(state,id);
  if(before>=target)continue;
  state.progress[id]=before+1;
  if(before+1===target){
   profile.dailyXP=Math.max(0,Number(profile.dailyXP)||0)+xp;
   earned.push({name,xp})
  }
 }
 // Cada lance/resultado salva a progressão junto com as outras estatísticas em updateBadges.
 return earned
}
function dailyKick(ours,outcome){
 if(ours&&outcome==='goal')return dailyEvent(['goal','goals5',...(batidaManualAtual?.cava?['cava','cava2']:[])]);
 if(!ours&&outcome==='save')return dailyEvent(['save','saves3',...(defesaDeOuro()?['perfect']:[])]);
 return []
}
function dailyMatch(team,other,win,final){
 return win?dailyEvent(['win','wins2',...(rivalry(team,other)?['classic']:[]),...(gameType==='copa'&&final?['final']:[])]):[]
}
graphics.daily='<path fill="currentColor" stroke="none" shape-rendering="crispEdges" d="M5 2H7V5H17V2H19V5H21V22H3V5H5ZM5 10V20H19V10ZM7 13H10V16H7ZM12 13H17V15H12ZM12 17H17V19H12Z"/>';
function dailyButton(){
 const {state,ids}=activeDaily();
 const n=ids.filter(id=>dailyCount(state,id)===dailyTasks[id][2]).length;
 return '<button id="dailyEntry" class="wheelEntry dailyEntry" onclick="openDaily()">'+icon('daily')+'<span>Desafios diários</span><b id="dailyBadge">'+n+'/3</b></button>'
}
function dailyContent({state,ids,paused,clock}){
 const count=ids.filter(id=>dailyCount(state,id)===dailyTasks[id][2]).length;
 const won=ids.reduce((sum,id)=>sum+(dailyCount(state,id)===dailyTasks[id][2]?dailyTasks[id][3]:0),0);
 const max=ids.reduce((sum,id)=>sum+dailyTasks[id][3],0);
 const minutes=Math.ceil(clock.seconds/60);
 const left=paused?'Ajuste a data do aparelho para renovar.':'Renova em '+Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'min';
 const cards=ids.map(id=>{
  const [name,task,target,xp,symbol]=dailyTasks[id],n=dailyCount(state,id),done=n===target;
  return '<article class="dailyCard '+(done?'dailyDone':'')+'"><div class="dailyCardTop">'+icon(symbol)+'<div><strong>'+name+'</strong><span>'+task+'</span></div><b>+'+xp+' XP</b></div><div class="dailyProgress"><div class="dailyBar" role="progressbar" aria-label="'+name+'" aria-valuemin="0" aria-valuemax="'+target+'" aria-valuenow="'+n+'"><i style="width:'+100*n/target+'%"></i></div><span>'+n+'/'+target+'</span></div>'+(done?'<small>CONCLUÍDO • XP RECEBIDO</small>':'')+'</article>'
 }).join('');
 return '<div class="dailySummary"><div><strong>'+count+'/3</strong><span> concluídos</span></div><div><strong>+'+won+'/<span>'+max+'</span></strong> XP</div></div><p id="dailyTimer">'+left+'</p><div class="dailyCards">'+cards+'</div><p class="dailyHint">Clássico e Invencível • XP automático na carreira.<br>Renovação à meia-noite de Brasília.</p>'
}
function openDaily(){
 dialog('<section class="dailyPanel" aria-labelledby="dailyTitle"><h2 id="dailyTitle">Desafios diários</h2><div id="dailyContent">'+dailyContent(activeDaily())+'</div>'+alt('VOLTAR','closeModal()')+'</section>')
}
function refreshDailyMenu(){
 if(document.hidden||screen!=='home')return;
 const data=activeDaily();
 const complete=data.ids.filter(id=>dailyCount(data.state,id)===dailyTasks[id][2]).length;
 const badge=$('dailyBadge');
 if(badge)badge.textContent=complete+'/3';
 if(modal.open&&modal.querySelector('#dailyPanel,.dailyPanel')){
  const panel=$('dailyContent');
  if(panel)panel.innerHTML=dailyContent(data)
 }
}
function dailyTick(){refreshDailyMenu();setTimeout(dailyTick,15000)}
document.addEventListener('visibilitychange',refreshDailyMenu);
setTimeout(dailyTick,15000);
