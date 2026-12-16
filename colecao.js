// O número da coleção é definido pelo jogo. O RNC é o da CBF de 2027.
// https://stcbfsiteprdimgbrs.blob.core.windows.net/img-site/cdn/RNC_2027_Masculino_Ranking_Nacional_dos_Clubes_4f2949c72a.pdf
const rankingCBF={
 FLA:[1,15832],PAL:[2,15480],COR:[3,14206],CAM:[4,13690],VAS:[5,12950],
 FLU:[6,12894],CRU:[7,12795],BAH:[8,12516],CAP:[9,12468],SAO:[10,12442],
 GRE:[12,11765],SAN:[14,10272],RBB:[15,10248],FOR:[16,9424],VIT:[17,9390],
 JUV:[18,8798],MIR:[19,7854],CFC:[20,7611],NOV:[30,5609],VIL:[33,5128]
};
const starters=['VIL','JUV','NOV','FOR'],legends=['SAN','PAL','FLA','SAO','COR'];
const tagOf=i=>teams[i][1],rankOf=i=>rankingCBF[tagOf(i)]?.[0];
const rarities={
 starter:['Inicial','#8bf59e'],green:['Incomum','#3ef2ce',60],
 blue:['Raro','#53c9ff',30],purple:['Épico','#d69aff',9],
 gold:['Lendário','#ffce38',1],lion:['Especial','#ffb768'],goat:['GOAT','#fff376']
};
function tier(i){
 if(i===BRAZIL)return 'goat';
 if(i===SPECIAL)return 'lion';
 if(starters.includes(tagOf(i)))return 'starter';
 if(legends.includes(tagOf(i)))return 'gold';
 return rankOf(i)<=7?'purple':rankOf(i)<=14?'blue':'green'
}
const labelTier=i=>rarities[tier(i)][0];
const tiers=['green','blue','purple','gold'];
const albums=starters.map(tag=>baseClubs.find(i=>tagOf(i)===tag)).concat(
 ...tiers.map(key=>baseClubs.filter(i=>tier(i)===key).sort((a,b)=>rankOf(b)-rankOf(a))));
const teamOrder=[...albums,SPECIAL,BRAZIL];
function playable(i){
 if(!Number.isInteger(i)||!teams[i])return false;
 if(i===SPECIAL)return unlocked();
 if(i===BRAZIL)return profile.bestRun>=20;
 return tier(i)==='starter'||profile.draws.includes(i)
}
function startingClub(preference,except=null){
 if(playable(preference)&&preference!==except)return preference;
 return albums.find(i=>i!==except)
}
const remaining=()=>albums.filter(i=>!playable(i));
const spinCount=()=>Math.min(remaining().length,Math.max(0,profile.spinWins-profile.draws.length));
const spinsText=()=>spinCount()+' giro'+(spinCount()===1?'':'s');
function spinChances(){
 const pool=remaining();
 const groups=tiers.map(key=>({key,ids:pool.filter(i=>tier(i)===key),weight:rarities[key][2]})).filter(g=>g.ids.length);
 const ordinary=groups.reduce((sum,g)=>sum+(g.key==='gold'?0:g.weight),0);
 const reserve=groups.some(g=>g.key==='gold')?(ordinary?1:100):0;
 for(const g of groups)g.percent=g.key==='gold'?reserve:(100-reserve)*g.weight/ordinary;
 return groups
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
 profile.draws.push(id);put('perfil',profile);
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
 ${ticket}<span>${small?'Roleta':'Roleta de clubes'}</span><b>${left?spinsText():'Completa'}</b>${small?'':`<em>${20-left}/20</em>`}</button>`
}
function earnedSpin(){
 if(!spinCount())return '';
 return `<button class="prizeEntry" onclick="openWheel()">${ticket} <span>Giro disponível</span><b>Abrir roleta</b></button>`
}
function selectTile(i){
 const special=i>=SPECIAL,free=playable(i),used=i===firstClub;
 const info=free?labelTier(i):i===BRAZIL?'GOAT • '+profile.bestRun+'/20':i===SPECIAL?'Vença a copa':labelTier(i);
 const name=teams[i][0];
 return `<button class="team albumTile ${special?'specialTile':''} ${free?'owned':'sealed'}" data-team="${i}" data-tier="${tier(i)}" style="--rarity:${rarities[tier(i)][1]}"
 aria-label="${name}, ${labelTier(i)}${free?'':', bloqueado. Ver como liberar'}" aria-pressed="${i===selected&&!used&&free}" ${used?'disabled':''} onclick="pick(${i})">
 ${!special?`<i class="cardNum">${20-albums.indexOf(i)}</i>`:''}
 ${crest(i)}<span class="tileText"><strong>${name}</strong><small>${info}</small></span>
 ${free?'':`<i class="tileLock">${icon('lock')}</i>`}</button>`
}
function lockedInfo(i){
 const special=i>=SPECIAL;
 const g=special?null:spinChances().find(g=>g.key===tier(i));
 const task=i===BRAZIL?'Vença 20 partidas seguidas no Invencível. Uma derrota reinicia a sequência.':
 i===SPECIAL?'Conquiste o primeiro título no Clássico.':
 `Ganhe giros no Clássico ou no Invencível. A chance de sair este clube no próximo giro é de <b>${percent(g.percent/g.ids.length)}</b>.`;
 dialog(`<div class="lockedDetails" data-tier="${tier(i)}" style="--rarity:${rarities[tier(i)][1]}">
 ${crest(i)}<h2>${teams[i][0]}</h2><strong>${labelTier(i)}</strong>
 ${special?'':`<p>${rankOf(i)}º no ranking da CBF de 2027</p>`}<p>${task}</p>
 ${i===BRAZIL?goatProgress(profile.bestRun,'Recorde'):''}
 ${special?'':action('VER ROLETA','openWheel()',false)}${alt('VOLTAR','closeModal()')}</div>`)
}
function goatProgress(n,label='Vitórias seguidas'){
 const earned=playable(BRAZIL);
 return `<div class="goatGoal">${crest(BRAZIL)}<div><strong>Brasil <b>GOAT</b></strong>
 <span>${earned?'Seleção desbloqueada':`${label} • ${n} de 20`}</span>
 <div class="steps" aria-hidden="true"><i style="width:${Math.min(100,earned?100:n*5)}%"></i></div></div></div>`
}
function percent(p){
 return p.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%'
}
function oddsPanel(){
 const groups=spinChances(),odds=new Map();
 for(const g of groups)for(const i of g.ids)odds.set(i,g.percent/g.ids.length);
 const rows=baseClubs.slice().sort((a,b)=>rankOf(a)-rankOf(b)).map(i=>
 `<tr style="--rarity:${rarities[tier(i)][1]}"><td>${rankOf(i)}º</td><td>${teams[i][0]}</td>
 <td>${rankingCBF[tagOf(i)][1].toLocaleString('pt-BR')}</td><td>${labelTier(i)}</td><td>${playable(i)?'✓':percent(odds.get(i))}</td></tr>`).join('');
 dialog(`<section class="oddsPanel"><h2>Chances por clube</h2>
 <p>O ranking da CBF de 2027 orienta as raridades. O jogo reserva quatro clubes iniciais e cinco lendários.</p>
 <p>Com outros clubes por liberar, o grupo lendário tem 1% por giro. Quando só faltarem lendários, a chance passa a 100%. Cada giro libera um time novo.</p>
 <table><thead><tr><th>CBF</th><th>Clube</th><th>Pontos</th><th>Raridade</th><th>Giro</th></tr></thead><tbody>${rows}</tbody></table>
 <p>✓ Já liberado. Brasil e Fragmentado FC são recompensas de desafios.</p>${alt('VOLTAR À ROLETA','openWheel()')}</section>`)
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
let spinFrame=0,prizeId=null;
function openWheel(){
 if(spinFrame)return;
 const pool=remaining(),passes=spinCount(),complete=!pool.length;
 const preview=complete?profile.draws:pool;
 const display=shuffle(preview.slice());
 const samples=Array.from({length:9},(_,i)=>display[i%display.length]);
 const control=complete?alt('VOLTAR','closeModal()'):passes?
 `<button class="action spinNow" onclick="spinWheel()">${ticket} GIRAR</button>`:
 screen==='home'?action('JOGAR CLÁSSICO',`closeModal();selectMode('copa')`):alt('VOLTAR','closeModal()');
 dialog(`<section class="wheel">${exitWheel()}<div class="wheelTop">${20-pool.length} / 20 CLUBES</div>
 <h2>${complete?'Coleção completa!':'Roleta de clubes'}</h2>
 ${band(samples)}
 <div class="oddRow">${oddsStrip()}</div>
 <div class="wheelHelp">${complete?'Você liberou os 20 clubes da Série A.':passes?`<b>${spinsText()}</b> • ${pool.length===1?'Último clube garantido':'Um clube novo por giro'}`:'Vença no Clássico ou no Invencível para ganhar um giro.'}</div>
 ${control}<button class="oddsLink" onclick="oddsPanel()">Ver ranking da CBF e chances</button></section>`);
 centerBand(modal.querySelector('.belt'),4)
}
function spinWheel(){
 if(spinFrame||!modal.open||!modal.querySelector('.spinNow'))return;
 const pool=remaining(),groups=spinChances(),winner=drawClub();
 if(winner===null)return;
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
 const goat=i===BRAZIL;
 const left=remaining().length;
 const use=screen==='menu'&&i!==firstClub;
 fx(goat||tier(i)==='gold'?[392,523,659,784,1047,1319,1568,2093]:[440,554,659,880,1109]);
 const main=goat?'CONTINUAR':use?'SELECIONAR TIME':'CONTINUAR';
 const note=goat?'20 vitórias seguidas no Invencível':`${20-left} de 20 clubes liberados`;
 dialog(`<section class="wheel reveal ${goat?'brPrize':''}" aria-live="polite" style="--light:${rarities[tier(i)][1]}">${sparkles()}
 <div class="wheelTop">${goat?'DESAFIO CONCLUÍDO':'ROLETA DE CLUBES'}</div>
 <h2>${goat?'Seleção Brasileira!':'Time liberado!'}</h2>
 ${card(i,true)}
 <div class="wheelHelp">${note}</div>
 ${action(main,use?`pickAfterSpin(${i})`:'closeModal()',false)}
 ${!goat&&spinCount()?alt('MAIS UM GIRO','openWheel()'):''}</section>`)
}
function pickAfterSpin(i){selected=i;closeModal()}
modal.addEventListener('close',()=>{
 if(modal.open||!modal.querySelector('.wheel,.oddsPanel,.lockedDetails'))return;
 cancelAnimationFrame(spinFrame);spinFrame=0;prizeId=null;
 if(screen==='menu'){picker();return}
 const entry=ui.querySelector('.wheelEntry');
 if(entry)entry.outerHTML=wheelButton();
 const reward=ui.querySelector('.prizeEntry');
 if(reward)reward.outerHTML=earnedSpin()
})
