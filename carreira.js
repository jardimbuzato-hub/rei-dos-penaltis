// Estatísticas no aparelho. O jogador da esquerda é o dono da carreira.
graphics.stats='<path d="M3 3V21H21M8 16V11M13 16V5M18 16V8" stroke-width="2.8"/>';
graphics.medal='<path d="M4 2H9L12 7L15 2H20L15 10H9Z"/><circle cx="12" cy="15" r="7"/><path d="M12 12L13 14L16 14L14 16L14.5 19L12 17L9.5 19L10 16L8 14L11 14Z" fill="currentColor" stroke="none"/>';
graphics.lock='<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7A5 5 0 0 1 17 7V10M12 15V17"/>';
const profile=Object.assign({
 win:0,loss:0,shots:0,goals:0,against:0,saves:0,streak:0,longest:0,hot:0,bestShots:0,
 perfeitas:0,ladosSeguidos:0,recordeLados:0,cavas:0,paradinhas:0,milagres:0,predestinado:0,
 bestSaves:0,extraWins:0,bestRun:0,draws:[],spinWins:0,clubs:{},finals:[],badges:[]
},get('perfil',{}));
// O recorde da versão anterior também vale para o desafio da Seleção.
profile.bestRun=Math.max(profile.bestRun,get('invencivel',null)?.wins||0);
const titleCount=()=>Object.values(titles).reduce((a,b)=>a+b,0);
// Antes da 6.1.2 qualquer vitória dava giro. Preserve os clubes já sorteados
// e só mantenha giros pendentes cobertos por títulos que ainda não viraram clubes.
profile.titleSpins??=Math.max(0,Math.min(titleCount(),profile.spinWins)-profile.draws.length);
const baseClubs=teams.slice(0,SPECIAL).map((_,i)=>i);
const outsiders=baseClubs.slice().sort((a,b)=>strength(a)-strength(b)).slice(0,5);
function achievements(){
 return [
  ['wall','Muralha','Defenda 3 pênaltis na mesma partida.',profile.bestSaves,3],
  ['reflexo','Reflexo de Gato','Faça 5 defesas perfeitas.',profile.perfeitas,5],
  ['leitor','Leitor de Mentes','Acerte o lado de 5 cobranças seguidas.',profile.recordeLados,5],
  ['cava','Aqui Não!','Defenda uma cavadinha.',profile.cavas,1],
  ['blefe','Não Caio Nessa','Defenda depois de uma paradinha.',profile.paradinhas,1],
  ['cem','Especialista em Pênaltis','Defenda 100 cobranças.',profile.saves,100],
  ['dedos','Milagre','Defenda no ângulo com a ponta dos dedos.',profile.milagres,1],
  ['decisivo','O Predestinado','Ganhe a taça com uma defesa perfeita.',profile.predestinado,1],
  ['sniper','Cirúrgico','Converta 10 cobranças seguidas.',profile.bestShots,10],
  ['king','Rei dos Pênaltis','Vença 10 copas no Clássico.',titleCount(),10],
  ['zebra','Zebra','Ganhe a copa com '+outsiders.map(i=>playable(i)?teams[i][0]:'time '+labelTier(i)+' bloqueado').join(', ').replace(/, ([^,]+)$/,' ou $1')+'.',Number(outsiders.some(i=>titles[i]>0)),1],
  ['lion',playable(SPECIAL)?'Fragmentado':'Especial',playable(SPECIAL)?'Seja campeão com o Fragmentado FC.':'Seja campeão com o time Especial.',titles[SPECIAL]||0,1],
  ['cold','Frio e calculista','Vença 5 disputas nas alternadas.',profile.extraWins,5],
  ['goat','GOAT','Vença 20 partidas seguidas no Invencível para liberar o time GOAT.',profile.bestRun,20],
  ['br','Rei do Brasileirão','Seja campeão com os 20 clubes da Série A.',baseClubs.filter(i=>titles[i]>0).length,20]
 ]
}
let toastTimer;
function updateBadges(announce=true,dailyRewards=[]){
 const earned=achievements().filter(([id,,,count,target])=>count>=target&&!profile.badges.includes(id));
 profile.badges.push(...earned.map(item=>item[0]));
 put('perfil',profile);
 if(!announce||(!earned.length&&!dailyRewards.length))return;
 const notice=$('toast');
 const reward=dailyRewards.length?'DESAFIO DIÁRIO • +'+dailyRewards.reduce((sum,t)=>sum+t.xp,0)+' XP':'';
 const medals=earned.map(item=>item[1]).join(' • ');
 notice.innerHTML=icon(dailyRewards.length?'daily':'medal')+'<div><small>'+(reward||'CONQUISTA LIBERADA')+'</small>'+
  (dailyRewards.length?dailyRewards.map(t=>t.name).join(' • '):medals)+(reward&&medals?' • '+medals:'')+'</div>';
 notice.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{notice.hidden=true},2900)
}
function trackKick(ours,outcome){
 if(ours){
  profile.shots++;
  if(outcome==='goal'){
   profile.hot++;profile.goals++;profile.bestShots=Math.max(profile.hot,profile.bestShots)
  }else profile.hot=0
 }else{
  profile.against++;
  const acertou=!stayCenter&&setor(gloveX)===setor(shotX);
  profile.ladosSeguidos=acertou?profile.ladosSeguidos+1:0;
  profile.recordeLados=Math.max(profile.recordeLados,profile.ladosSeguidos);
  if(outcome==='save'){
   if(defesaDeOuro()){
    profile.perfeitas++;
    if(titleGame()&&won(career.kicks)===0)profile.predestinado++
   }
   if(leitura?.r.cava)profile.cavas++;
   if(leitura?.r.finta==='freio')profile.paradinhas++;
   if(lance?.tipo==='dedos'&&shotY<.23&&Math.abs(shotX-.5)>.33)profile.milagres++
   profile.saves++;career.saves=(career.saves||0)+1;
   profile.bestSaves=Math.max(profile.bestSaves,career.saves)
  }
 }
 updateBadges(true,dailyKick(ours,outcome))
}
function trackMatch(team,other,kicks,score,win,final){
 gravarConfronto(team,other,score,win,final);
 profile.clubs[team]=(profile.clubs[team]||0)+1;
 if(win){
  profile.win++;profile.streak++;
  profile.longest=Math.max(profile.longest,profile.streak);
  if(kicks[1].length>5)profile.extraWins++
 }else{profile.loss++;profile.streak=0}
 if(final)profile.finals.unshift({team,other,score,win,day:Date.now()});
 updateBadges(true,dailyMatch(team,other,win,final))
}
function profileStats(){
 const games=profile.win+profile.loss;
 const pct=(n,m)=>m?Math.round(100*n/m)+'%':'—';
 const fav=Object.keys(profile.clubs).sort((a,b)=>profile.clubs[b]-profile.clubs[a])[0];
 const club=fav==null?'Nenhuma partida concluída':fichaClube(+fav)+' • '+profile.clubs[fav];
 const tile=(value,label)=>`<div><b>${value}</b><span>${label}</span></div>`;
 return rankPanel()+`<div class="numbers">
 ${tile(games,'Partidas')+tile(profile.win,'Vitórias')+tile(profile.loss,'Derrotas')}
 ${tile(pct(profile.goals,profile.shots),'Conversão')+tile(profile.goals+' / '+profile.shots,'Gols / chutes')+tile(profile.saves,'Defesas')}
 ${tile(profile.longest,'Melhor sequência')+tile(profile.bestRun,'Recorde Invencível')+tile(titleCount(),'Títulos')}
 ${tile(profile.perfeitas,'Defesas perfeitas')+tile(profile.recordeLados,'Lados seguidos')+tile(pct(profile.saves,profile.against),'Aproveitamento no gol')}
 </div><div class="careerWheel">${wheelButton()}</div>${goatProgress(profile.bestRun,'Recorde')}<h3>Clube mais usado</h3><div class="fav">${club}</div>
 <p class="minor">A carreira conta as partidas a partir da versão 5.0. No modo local, vale o desempenho do Jogador 1. Títulos antigos também contam.</p>`
}
function profileBadges(){
 return `<div class="badgeProgress">${profile.badges.length} de ${achievements().length} conquistas</div>`+achievements().map(([id,name,task,n,total])=>{
  const earned=profile.badges.includes(id);
  const missing=id==='br'&&!earned?`<details><summary>Times que faltam</summary>${baseClubs.filter(i=>!titles[i]).map(i=>playable(i)?teams[i][0]:'🔒 '+labelTier(i)).join(' • ')}</details>`:'';
  return `<div class="award ${earned?'earned':''}">${icon(earned?'medal':'lock')}<div><strong>${name}</strong><span>${task}</span>${missing}</div><b>${earned?'✓':n+' / '+total}</b></div>`
 }).join('')
}
function profileFinals(page){
 const finals=profile.finals;
 if(!finals.length)return '<p>Chegue à final do Clássico para registrar o primeiro placar aqui. O histórico começa na versão 5.0.</p>';
 const perPage=8;
 const pages=Math.ceil(finals.length/perPage);
 const rows=finals.slice(page*perPage,(page+1)*perPage).map(({team,other,score,win,day})=>
  `<div class="historic"><div>${new Date(day).toLocaleDateString('pt-BR')} • <b>${win?'Campeão':'Vice'}</b></div>
  <div>${fichaClube(team,true)} <strong>${score.join(' × ')}</strong> ${fichaClube(other,true)}</div></div>`).join('');
 return rows+(pages>1?`<div class="pages">${page?`<button onclick="showProfile('finals',${page-1})">Anteriores</button>`:''} ${page+1} / ${pages} ${page<pages-1?`<button onclick="showProfile('finals',${page+1})">Próximas</button>`:''}</div>`:'')
}
function gallery(){
 if(!titleCount())return '<p>Vença a copa no Clássico para levantar a primeira taça!</p>';
 return '<h3>Galeria de títulos</h3>'+Object.entries(titles).map(([i,n])=>
  `<button class="round replay" ${playable(+i)?`onclick="closeModal();party(${Number(i)})"`:'disabled'}>${fichaClube(+i)}<b>${n} × 🏆</b><span>${playable(+i)?'Rever festa':'Bloqueado'}</span></button>`).join('')
}
function showProfile(tab='stats',page=0){
 const tabs={stats:'Resumo',history:'Confrontos',badges:'Conquistas',finals:'Finais',gallery:'Títulos'};
 const nav=Object.entries(tabs).map(([key,label])=>`<button aria-pressed="${tab===key}" onclick="showProfile('${key}')">${label}</button>`).join('');
 const area={stats:profileStats,history:historicoClubes,badges:profileBadges,finals:profileFinals,gallery}[tab];
 dialog(`<section class="profile"><h2>Minha carreira</h2><div class="tabs">${nav}</div>${area(page)}${alt('VOLTAR','closeModal()')}</section>`)
}

// O histórico já salvo é a fonte única de XP. Rever uma partida não dá pontos.
const classesCarreira=[
 [1,'Amador','#8beab7'],[6,'Várzea','#4deab5'],[11,'Jogador de base','#73d2ff'],
 [21,'Promessa','#77b4ff'],[31,'Craque da bola','#dc9cff'],[41,'Ídolo','#ffabce'],
 [51,'Lenda','#ff966b'],[66,'Fenômeno','#ffbd49'],[86,'Rei dos Pênaltis','#ffdc47'],[100,'Goat','#fff289']
];
const currentXP=()=>profile.win*70+profile.loss*30+profile.goals*5+profile.saves*10+titleCount()*150+Math.max(0,Number(profile.dailyXP)||0);
// 100 XP para passar do primeiro nível. Cada degrau seguinte custa mais 4 XP.
const neededXP=n=>(n-1)*(100+2*(n-2));
function careerRank(xp=currentXP()){
 let n=1;
 while(n<100&&xp>=neededXP(n+1))n++;
 let tier=0;
 while(tier+1<classesCarreira.length&&n>=classesCarreira[tier+1][0])tier++;
 const [,name,color]=classesCarreira[tier];
 const progress=n===100?1:(xp-neededXP(n))/(neededXP(n+1)-neededXP(n));
 return {n,name,color,progress,xp,tier}
}
function medal(n,color){
 const stars=n>=86?3:n>=31?2:1;
 const crown=n>=86?'<path d="M11 17L9 6L17 11L23 3L29 11L37 6L35 17Z" fill="#ffdf40" stroke="#071129" stroke-width="2"/>':'';
 return `<svg aria-hidden="true" viewBox="0 0 46 54" class="rankMedal" shape-rendering="crispEdges">
 <path d="M2 22H44V29H39V35H32L23 48L14 35H7V29H2Z" fill="${color}" stroke="#04102a" stroke-width="2"/>
 <path d="M10 14H36V36L23 48L10 36Z" fill="#0c1b3f" stroke="${color}" stroke-width="3"/>
 <path d="M14 18H32V34L23 42L14 34Z" fill="${color}" opacity=".25"/>${crown}
 ${Array.from({length:stars},(_,j)=>star(23+8*(j-(stars-1)/2),27+(stars===3&&j!==1?4:0),stars===1?.87:.48,color)).join('')}</svg>`
}
function rankPanel(){
 const r=careerRank();
 const text=r.n===100?'Nível máximo':`${neededXP(r.n+1)-r.xp} XP para o nível ${r.n+1}`;
 const ranges=classesCarreira.map(([n,name,c],i)=>{
  const end=(classesCarreira[i+1]?.[0]??101)-1;
  return `<li ${r.tier===i?'aria-current="step"':''}><i style="background:${c}"></i><b>${n}${n!==end?'–'+end:''}</b><span>${name}</span>${r.tier===i?'◀':''}</li>`
 }).join('');
 return `<section class="myRank" style="--spark:${r.color}"><div class="rankLine">${medal(r.n,r.color)}<div><small>NÍVEL ${r.n}</small><strong>${r.name}</strong></div><b>${r.xp.toLocaleString('pt-BR')} XP</b></div>
 <div class="xpBar"><i style="width:${(100*r.progress).toFixed(2)}%"></i></div><div class="xpNext">${text}</div>
 <details><summary>Ver níveis e pontuação</summary><p>Ganhe 30 XP por partida, mais 40 por vitória, 5 por gol, 10 por defesa e 150 por título. Desafios diários dão XP extra. O histórico salvo também conta.</p><ol>${ranges}</ol></details></section>`
}
let lastXP='';
function matchXP(cup){
 const r=careerRank(),base=cup.xpStart??r.xp;
 delete cup.xpStart;
 cup.xpResult={xp:r.xp,base};
 lastXP=xpResult(cup);
 return lastXP
}
function xpResult(cup){
 if(!cup.xpResult)return '';
 const {xp,base}=cup.xpResult;
 const r=careerRank(xp),advanced=careerRank(base).n<r.n;
 return `<div class="xpGain" style="--spark:${r.color}"><b>+${Math.max(0,r.xp-base)} XP</b> ${advanced?'Subiu para o nível':'Nível'} ${r.n} • ${r.name}</div>`
}
