// IDs estáveis para que os clubes conquistados nas versões antigas continuem liberados.
const tagOf=i=>teams[i][1];
const classesClubes={
 starter:[18,10,12,8],
 green:[4,11,19,14],
 blue:[9,0,2,SPORT,CEARA],
 purple:[5,7,17,1,BOTAFOGO,INTER],
 gold:[15,16,3,13,6],
 lion:[SPECIAL],goat:[BRAZIL]
};
const rarities={
 starter:['Inicial','#8bf59e'],green:['Incomum','#3ef2ce',60],
 blue:['Raro','#53c9ff',30],purple:['Épico','#d69aff',9],
 gold:['Lendário','#ffce38',1],lion:['Especial','#ffb768'],goat:['GOAT','#fff376']
};
const tiers=['green','blue','purple','gold'];
const classById=new Map(Object.entries(classesClubes).flatMap(([key,ids])=>ids.map(id=>[id,key])));
const tier=i=>classById.get(i);
const labelTier=i=>rarities[tier(i)][0];
const wheelClubs=tiers.flatMap(key=>classesClubes[key]);
const albums=[...classesClubes.starter,...wheelClubs];
const teamOrder=[...albums,SPECIAL,BRAZIL];
function playable(i){
 if(!classById.has(i))return false;
 if(i===SPECIAL)return unlocked();
 if(i===BRAZIL)return profile.bestRun>=20;
 return tier(i)==='starter'||profile.draws.includes(i)
}
function startingClub(preference,except=null){
 if(playable(preference)&&preference!==except)return preference;
 return albums.find(i=>i!==except)
}
const remaining=()=>albums.filter(i=>!playable(i));
const spinCount=()=>remaining().length?profile.titleSpins:0;
const spinsText=()=>spinCount()+' giro'+(spinCount()===1?'':'s');
// A posse nunca exclui um clube do sorteio. Sorteie a raridade e depois
// um dos clubes daquele grupo, com chances iguais dentro da raridade.
function spinChances(){
 return tiers.map(key=>({key,ids:classesClubes[key],percent:rarities[key][2]}))
}
function sampleClub(groups,random=Math.random){
 let n=random()*100,chosen=groups.at(-1);
 for(const g of groups)if((n-=g.percent)<0){chosen=g;break}
 return chosen.ids[Math.floor(random()*chosen.ids.length)]
}
function drawClub(random=Math.random){
 if(!spinCount())return null;
 const id=sampleClub(spinChances(),random);
 // A animação só revela o prêmio. Interrompê-la nunca consome um segundo giro.
 profile.titleSpins--;
 if(!profile.draws.includes(id))profile.draws.push(id);
 put('perfil',profile);
 return id
}
const ticket=`<svg class="ticket" aria-hidden="true" viewBox="0 0 32 26" shape-rendering="crispEdges">
 <g transform="translate(2 6) rotate(-10 14 8)">
 <path d="M0 0H28V6H25V11H28V17H0V11H3V6H0Z" fill="#ef8512" stroke="#061734" stroke-width="4"/>
 <path d="M0 0H28V5H25V10H28V15H0V10H3V5H0Z" fill="#ffcd11"/>
 <path d="M0 0H28V2H2V5H0ZM4 3H16V4H4Z" fill="#fff78c"/>
 <path d="M21 1V4M21 6V9M21 11V14" stroke="#92460d" stroke-width="2"/>
 <path d="M11 3H13V6H17V8H15V10H16V13H14V12H10V13H8V10H9V8H7V6H11Z" fill="#7c3e12"/></g></svg>`;
function wheelButton(small=false){
 const left=remaining().length;
 return `<button class="wheelEntry ${spinCount()?'hasSpin':''} ${small?'compact':''}" onclick="openWheel()">
 ${ticket}<span>${small?'Roleta':'Roleta de clubes'}</span><b>${left?spinsText():'Completa'}</b>${small?'':`<em>${albums.length-left}/${albums.length}</em>`}</button>`
}
function earnedSpin(){
 if(!spinCount())return '';
 return `<button class="prizeEntry" onclick="openWheel()">${ticket} <span>Giro de campeão</span><b>Abrir roleta</b></button>`
}
// Um único cadeado em pixel art, sem elementos específicos do clube.
const lockArt=`<svg class="clubLock" viewBox="0 0 32 34" shape-rendering="crispEdges" aria-hidden="true">
 <path fill="#040d25" d="M10 0H22V3H26V7H28V13H31V32H28V34H4V32H1V13H4V7H6V3H10Z"/>
 <path fill="#cedff7" d="M11 2H21V5H25V8H26V15H21V9H19V7H13V9H11V15H6V8H7V5H11Z"/>
 <path fill="#fff" d="M11 2H21V4H11ZM7 5H11V7H7ZM6 8H8V13H6Z"/>
 <path fill="#6078aa" d="M23 5H25V8H26V14H23ZM9 9H11V14H9Z"/>
 <path fill="currentColor" d="M3 15H29V31H3Z"/>
 <path fill="#fff" opacity=".6" d="M3 15H29V17H5V21H3Z"/>
 <path fill="#040b38" opacity=".4" d="M26 17H29V31H3V28H26Z"/>
 <path fill="#061433" d="M14 18H18V20H20V24H18V28H14V24H12V20H14Z"/>
</svg>`;
function selectTile(i){
 const special=i===SPECIAL||i===BRAZIL,free=playable(i),used=i===firstClub;
 const label=labelTier(i),name=free?teams[i][0]:'Time bloqueado';
 return `<button class="team albumTile ${special?'specialTile':''} ${free?'owned':'sealed'}" ${free?'data-team="'+i+'"':''} data-tier="${tier(i)}" style="--rarity:${rarities[tier(i)][1]}"
 aria-label="${name}, ${label}${free?'':'. Ver como liberar'}" aria-pressed="${i===selected&&!used&&free}" ${used?'disabled':''} onclick="pick(${i})">
 ${free?crest(i):lockArt}<span class="tileText">${free?'<strong>'+name+'</strong>':''}<small>${label}</small></span></button>`
}
function lockedInfo(i){
 const key=tier(i),group=spinChances().find(g=>g.key===key);
 const task=i===BRAZIL?'Vença 20 partidas seguidas no Invencível.':
 i===SPECIAL?'Conquiste seu primeiro título no Clássico.':
 `Seja campeão no Clássico para ganhar um giro. A chance de sair um time desta raridade é de <b>${percent(group.percent)}</b> por giro.`;
 dialog(`<div class="lockedDetails" data-tier="${key}" style="--rarity:${rarities[key][1]}">
 ${lockArt}<h2>Time bloqueado</h2><strong>${labelTier(i)}</strong><p>${task}</p>
 ${i===BRAZIL?goatProgress(profile.bestRun,'Recorde'):''}
 ${group?action('VER ROLETA','openWheel()',false):''}${alt('VOLTAR','closeModal()')}</div>`)
}
function goatProgress(n,label='Vitórias seguidas'){
 const earned=playable(BRAZIL);
 return `<div class="goatGoal">${earned?crest(BRAZIL):lockArt}<div><strong>${earned?'Brasil ':''}<b>GOAT</b></strong>
 <span>${earned?'Seleção desbloqueada':`${label} • ${n} de 20`}</span>
 <div class="steps" aria-hidden="true"><i style="width:${Math.min(100,earned?100:n*5)}%"></i></div></div></div>`
}
function percent(p){
 return p.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%'
}
function oddsPanel(){
 const rows=spinChances().map(({key,ids,percent:chance})=>
 `<tr style="--rarity:${rarities[key][1]}"><td>${rarities[key][0]}</td><td>${ids.filter(playable).length} / ${ids.length}</td><td>${percent(chance)}</td></tr>`).join('');
 dialog(`<section class="oddsPanel"><h2>Chances por giro</h2>
 <p>Um título no Clássico vale um giro. As chances de cada raridade são fixas.</p>
 <table><thead><tr><th>Raridade</th><th>Liberados</th><th>Chance</th></tr></thead><tbody>${rows}</tbody></table>
 <p>Todos os times da mesma raridade têm a mesma chance de sair, inclusive os que você já tem. Um repetido consome o giro.</p>
 ${alt('VOLTAR À ROLETA','openWheel()')}</section>`)
}
function shirtArt(id){
 const [,,a,b,c,style]=teams[id];
 const stripes=style==='v'?'<path d="M12 4H15V26H12ZM18 4H21V26H18ZM24 4H27V26H24Z"/>':
 style==='d'?'<path d="M9 6H13L29 20V25H25L9 11Z"/>':
 style==='b'||style==='h'?`<path d="M9 10H31V14H9Z"/><path d="M9 ${style==='b'?14:19}H31v4H9Z" fill="#${style==='b'?c:b}"/>`:'';
 const color=a==='ffffff'||a==='ffdf19'||id===BRAZIL?'#071938':'white';
 return `<svg class="kit" viewBox="0 0 40 32" shape-rendering="crispEdges" aria-hidden="true">
 <path d="M12 3H16V1H24V3H28V5H32V7H35V11H37V15H34V17H30V15H29V28H27V29H13V28H11V15H10V17H6V15H3V11H5V7H8V5H12Z" fill="#${a}" stroke="#061331" stroke-width="3"/>
 <g fill="#${b}">${stripes}<path d="M4 11H6V13H9V15H6V14H4ZM36 11H34V13H31V15H34V14H36ZM15 3H17V5H23V3H25V6H23V7H17V6H15Z"/></g>
 <path fill="#fff" opacity=".32" d="M8 6H13V4H15V6H13V8H8ZM11 11H14V24H11ZM25 4H28V6H25Z"/>
 <path fill="#031542" opacity=".35" d="M11 25H29V28H11ZM26 8H29V25H26ZM17 2H23V5H17Z"/>
 <text x="20" y="21" text-anchor="middle" font-size="13" font-family="Arquibancada,Barlow" stroke="${color==='white'?'#051635':'white'}" stroke-width="1.5" paint-order="stroke" fill="${color}">10</text>
 </svg>`
}
function card(i,award=false){
 const key=tier(i),[label,color]=rarities[key];
 // Nem a carta sorteada nem as de passagem antecipam a revelação.
 if(!award||!playable(i))return `<div class="drawCard blindCard" style="--rarity:${color}">${lockArt}<small>${label}</small></div>`;
 return `<div class="drawCard ${award?'prizeCard':''}" data-tier="${key}" style="--rarity:${color}">
 <div class="shine"></div><small>${label}</small>
 <div class="drawArt">${award?shirtArt(i):''}${crest(i)}</div>
 <strong>${teams[i][0]}</strong></div>`
}
function sparkles(){
 return `<div class="sparks" aria-hidden="true">${Array.from({length:27},(_,i)=>`<i style="--i:${i};left:${(i*37)%100}%;top:${(i*29)%79+10}%;animation-delay:-${(i%10)*.17}s"></i>`).join('')}</div>`
}
function band(items){
 return `<div class="machine" aria-hidden="true"><div class="belt">${items.map(i=>`<div class="slot">${card(i)}</div>`).join('')}</div><i class="pin"></i></div>`
}
function centerBand(belt,index){
 belt.style.transform=`translate3d(calc(var(--step) * ${-index-.5}),0,0)`
}
function oddsStrip(){
 return spinChances().map(g=>`<span style="--rarity:${rarities[g.key][1]}">${rarities[g.key][0]} <b>${percent(g.percent)}</b></span>`).join('')
}
const exitWheel=()=>`<button aria-label="Fechar" class="closeWheel" onclick="closeModal()">${icon('back')}</button>`;
let spinFrame=0,prizeId=null,prizeRepeat=false;
function openWheel(){
 if(spinFrame)return;
 const pool=remaining(),passes=spinCount(),complete=!pool.length;
 const display=shuffle(wheelClubs.slice());
 const samples=Array.from({length:9},(_,i)=>display[i%display.length]);
 const control=complete?alt('VOLTAR','closeModal()'):passes?
 `<button class="action spinNow" onclick="spinWheel()">${ticket} GIRAR</button>`:
 screen==='home'?action('JOGAR CLÁSSICO',`closeModal();selectMode('copa')`):alt('VOLTAR','closeModal()');
 dialog(`<section class="wheel">${exitWheel()}<div class="wheelTop">${albums.length-pool.length} / ${albums.length} CLUBES</div>
 <h2>${complete?'Coleção completa!':'Roleta de clubes'}</h2>
 ${band(samples)}
 <div class="oddRow">${oddsStrip()}</div>
 <div class="wheelHelp">${complete?'Você liberou todos os clubes da roleta.':passes?`<b>${spinsText()}</b> • Podem sair times repetidos.`:'Seja campeão no Clássico para ganhar um giro.'}</div>
 ${control}<button class="oddsLink" onclick="oddsPanel()">Ver chances por raridade</button></section>`);
 centerBand(modal.querySelector('.belt'),4)
}
function spinWheel(){
 if(spinFrame||!modal.open||!modal.querySelector('.spinNow'))return;
 const pool=wheelClubs,groups=spinChances(),before=profile.draws.length,winner=drawClub();
 if(winner===null)return;
 prizeRepeat=profile.draws.length===before;
 prizeId=winner;
 const items=[],end=35;
 // As cartas de passagem também seguem a distribuição de raridades do giro.
 while(items.length<end+6){
  let id=sampleClub(groups);
  if(id===items.at(-1)&&pool.length>1)id=sampleClub(groups);
  items.push(id)
 }
 items[end]=winner;
 if(pool.length>1)for(const i of [end-1,end+1])if(items[i]===winner)items[i]=pool.find(id=>id!==winner);
 dialog(`<section class="wheel rolling">
 <div class="wheelTop">ROLETA DE CLUBES</div><h2 aria-live="polite">Quem vem aí?</h2>
 ${band(items.slice(0,end+6))}${alt('PULAR ANIMAÇÃO','revealPrize()')}</section>`);
 const belt=modal.querySelector('.belt');
 centerBand(belt,4);
 const start=performance.now();let lastSlot=4;
 function animate(now){
  if(!modal.open||prizeId===null||!belt.isConnected)return;
  const t=clamp((now-start)/4250);
  const x=4+(end-4)*(1-(1-t)**3.4);
  centerBand(belt,x);
  if(lastSlot!==Math.round(x)){lastSlot=Math.round(x);tone(640+t*300,.06,0,.11)}
  if(t>=1){revealPrize();return}
  spinFrame=requestAnimationFrame(animate)
 }
 if(reducedMotion)revealPrize();else spinFrame=requestAnimationFrame(animate)
}
function revealPrize(){
 if(prizeId===null)return;
 const i=prizeId;prizeId=null;
 cancelAnimationFrame(spinFrame);spinFrame=0;
 const goat=i===BRAZIL,repeat=!goat&&prizeRepeat;prizeRepeat=false;
 const left=remaining().length;
 const use=!goat&&!repeat&&screen==='menu'&&i!==firstClub;
 if(repeat)tone(295,.14);
 else fx(goat||tier(i)==='gold'?[392,523,659,784,1047,1319,1568,2093]:[440,554,659,880,1109]);
 const main=goat?'CONTINUAR':use?'SELECIONAR TIME':'CONTINUAR';
 const note=goat?'20 vitórias seguidas no Invencível':repeat?'Giro usado. '+(spinCount()?'Saldo restante • '+spinsText():'Nenhum giro restante.'):`${albums.length-left} de ${albums.length} clubes liberados`;
 dialog(`<section class="wheel reveal ${goat?'brPrize':''}" aria-live="polite" style="--light:${rarities[tier(i)][1]}">${repeat?'':sparkles()}
 <div class="wheelTop">${goat?'DESAFIO CONCLUÍDO':'ROLETA DE CLUBES'}</div>
 <h2>${goat?'Seleção Brasileira!':repeat?'Você já possui este time!':'Time liberado!'}</h2>
 ${card(i,true)}
 <div class="wheelHelp">${note}</div>
 ${action(main,use?`pickAfterSpin(${i})`:'closeModal()',false)}
 ${!repeat&&!goat&&spinCount()?alt('MAIS UM GIRO','openWheel()'):''}</section>`)
}
function pickAfterSpin(i){selected=i;closeModal()}
modal.addEventListener('cancel',e=>{
 if(prizeId!==null&&spinFrame){e.preventDefault();revealPrize()}
});
modal.addEventListener('close',()=>{
 if(modal.open||!modal.querySelector('.wheel,.oddsPanel,.lockedDetails'))return;
 cancelAnimationFrame(spinFrame);spinFrame=0;prizeId=null;prizeRepeat=false;
 if(screen==='menu'){picker();return}
 const entry=ui.querySelector('.wheelEntry');
 if(entry)entry.outerHTML=wheelButton();
 const reward=ui.querySelector('.prizeEntry');
 if(reward)reward.outerHTML=earnedSpin()
})

// As descrições das conquistas consultam os clubes disponíveis.
updateBadges(false);
