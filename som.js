// Os MP3 estão em sons.js para funcionar inclusive ao abrir index.html offline.
let ac, master,decoded, samba, canto, responseNodes=[];
function volume(node,amount,fade=.09){
 if(!node)return;
 const now=ac.currentTime;
 node.gain.cancelScheduledValues(now);
 node.gain.setTargetAtTime(amount,now,fade);
}
function mixStadium(){
 if(!master)return;
 const match=screen==='match',silent=!sound||document.hidden||(match&&modal.open);
 volume(master,silent?0:.88,.012);
 const hush=match&&tension;
 volume(samba,hush?.025:match?.22:.54,hush?.24:.15);
 volume(canto,hush?cantoDaVez()*.24:cantoDaVez(),hush?.36:.22);
}
function playTrack(key,level,loop=false,at=ac.currentTime,rate=1){
 const src=ac.createBufferSource(),g=ac.createGain();
 src.buffer=decoded[key];src.loop=loop;src.playbackRate.value=rate;
 if(loop)src.loopEnd=Math.min(src.buffer.duration,(key==='samba'?64:32)*60/112.5);
 g.gain.value=level;src.connect(g);g.connect(master);
 src.onended=()=>{src.disconnect();g.disconnect()};
 src.start(at);
 if(!loop)responseNodes.push(src);
 return g
}
async function prepareTracks(){
 const tracks=await Promise.all(Object.entries(soundsMP3).map(async ([key,data])=>{
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  const buffer=await ac.decodeAudioData(bytes.buffer);
  return [key,buffer]
 }));
 decoded=Object.fromEntries(tracks);
 const start=ac.currentTime+.04;bandStart=start;
 samba=playTrack('samba',0,true,start);
 canto=playTrack('canto',0,true,start);
 mixStadium();
}
function audioPlaying(){
 return sound&&ac?.state==='running'&&!!samba
}
function refreshSpeaker(){
 const control=document.querySelector('.audioControl');
 if(!control)return;
 const active=audioPlaying();
 const label=active?'Desligar som':'Ligar som';
 if(control.title===label)return;
 control.title=label;control.setAttribute('aria-label',label);
 control.innerHTML=icon(active?'sound':'mute')
}
function readyAudio(){
 if(!sound||document.hidden)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   master=ac.createGain();master.connect(ac.destination);mixStadium();
   ac.onstatechange=refreshSpeaker;
   prepareTracks().then(refreshSpeaker).catch(err=>console.warn('Trilha indisponível',err));
  }
  if(ac.state!=='running')ac.resume().then(refreshSpeaker).catch(refreshSpeaker);
 }catch{}
}
function stopReactions(){
 for(const src of responseNodes){try{src.stop()}catch{}}
 responseNodes=[]
}
function crowdReaction(outcome,ourShot){
 if(!sound||!decoded||!samba||!canto)return;
 stopReactions();
 const now=ac.currentTime;
 const positive=defesaDeOuro()||ourShot===(outcome==='goal');
 const kind=outcome==='goal'?'gol':outcome==='save'?'defesa':'erro';
 const speed=.96+Math.random()*.08;
 const big=screen==='match'&&(derby||decisive||defesaDeOuro());
 // A torcida do adversário soa mais distante.
 if(positive){
  playTrack(kind==='gol'?'gol':'defesa',kind==='gol'?.86:.74,false,now,speed);
  if(kind==='erro')playTrack('erro',.22,false,now,speed);
 }else{
  playTrack('erro',.77,false,now,speed);
  if(kind!=='erro')playTrack(kind,.25,false,now+.11,.95);
 }
 if(big)playTrack(positive?'gol':'erro',.34,false,now+.14,.89);
 volume(samba,.075,.03);volume(canto,.045,.04);
 samba.gain.setTargetAtTime(screen==='match'?.22:.54,now+1.22,.33);
 canto.gain.setTargetAtTime(cantoDaVez(),now+1.35,.4);
 if(screen==='match'&&derby){
  if(kind==='erro'||!positive)vaias(kind==='erro'?.88:.63);
  else playTrack('gol',.17,false,now+.29,1.045)
 }
}
function toggleSound(){
 // Se o navegador aguardava um gesto, este clique inicia a música.
 sound=!audioPlaying();
 if(sound)readyAudio();
 else stopReactions();
 mixStadium();refreshSpeaker()
}
function unlockOnInteraction(event){
 // O botão do som trata seu próprio clique para não ligar e desligar no mesmo toque.
 if(event.target?.closest?.('.audioControl'))return;
 if(sound&&ac?.state!=='running')readyAudio()
}
document.addEventListener('DOMContentLoaded',readyAudio,{once:true});
for(const type of ['pointerdown','pointerup','touchend','click','keydown']){
 document.addEventListener(type,unlockOnInteraction,{capture:true,passive:true});
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)readyAudio();
 mixStadium();refreshSpeaker()
});
window.addEventListener('pageshow',()=>{if(ac)readyAudio()});
// Batida dupla com ataque e queda curtos para destacar a decisão.
function heartbeat(){
 if(!sound||!ac||ac.state!=='running'||document.hidden||modal.open)return;
 for(const [delay,level,hz] of [[0,.45,125],[.145,.31,104]]){
  const at=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
  o.type='sine';o.frequency.setValueAtTime(hz,at);
  o.frequency.exponentialRampToValueAtTime(49,at+.13);
  g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(level,at+.012);
  g.gain.exponentialRampToValueAtTime(.001,at+.18);
  o.connect(g);g.connect(master);o.start(at);o.stop(at+.2)
 }
}
// A bateria de cada lado responde à outra a cada dois compassos do samba.
// 1 é o contratempo, 2 é o surdo. A bateria dá lugar aos batimentos na decisão.
const batuques={
 VERDÃO:'20102011',TIMÃO:'20112001',MENGÃO:'21102010',FLU:'20012011',
 IMORTAL:'21012001',COLORADO:'20112101',GALO:'21102001',RAPOSA:'20102110',
 TRICOLOR:'21002101',GIGANTE:'20102101',PEIXE:'21102011',
 FOGÃO:'21101021',ESQUADRÃO:'20102101',LEÃO:'21012011',FURACÃO:'21102021',
 COXA:'20112011',VOZÃO:'21012010',TIGRE:'21201011',TIMBU:'20112101'
};
let drumTick=-1,bandStart=0;
function derbyDrums(){
 if(!sound||!samba||ac?.state!=='running'||replaying||tension||document.hidden||modal.open)return;
 if(mode==='entry'&&!arrivalSound)return;
 if(!['entry','aim','rise','locked','defend'].includes(mode))return;
 const tick=Math.floor((ac.currentTime-bandStart)*112.5/30);
 if(tick<0||drumTick===tick)return;
 drumTick=tick;
 const side=Math.floor(tick/8)%2,pattern=batuques[derby.chants[side]],beat=pattern?.[tick%8];
 if(beat==='2'){
  tone(side?82:74,.244,0,.152);tone(143,.066,0,.07)
 }else if(beat==='1'){
  tone(side?187:167,.09,0,.085);tone(405,.034,0,.029)
 }
}
// Som da chuteira na grama. Ruído curto filtrado, sem faixa externa.
let sola;
function somPasso(i,decide){
 if(!sound||!master||ac?.state!=='running'||replaying||modal.open||document.hidden)return;
 if(!sola){
  sola=ac.createBuffer(1,Math.ceil(ac.sampleRate*.105),ac.sampleRate);
  const onda=sola.getChannelData(0);
  let s=841;
  for(let j=0;j<onda.length;j++){
   s=s*16807%2147483647;
   const t=j/ac.sampleRate;
   onda[j]=.75*Math.sin(2*Math.PI*(120-255*t)*t)*Math.exp(-46*t)+
     (s/1073741824-1)*(.27*Math.exp(-29*t)+.12*Math.exp(-220*Math.abs(t-.024)))
  }
 }
 const src=ac.createBufferSource(),gain=ac.createGain();
 src.buffer=sola;src.playbackRate.value=i%2?.91:1.06;
 gain.gain.value=(decide?.52:.27)*(.68+i*.11);src.connect(gain);gain.connect(master);
 src.onended=()=>{src.disconnect();gain.disconnect()};src.start()
}

// Um coro descendente, com vozes ligeiramente desafinadas e assobios dispersos.
// Não consome números aleatórios da simulação nem dispara outra vez no replay.
function vaias(forca){
 if(!sound||!ac||!master||ac.state!=='running'||replaying||document.hidden||modal.open||aula)return;
 const total=qualidade===0?7:13;
 for(let i=0;i<total;i++){
  const t=ac.currentTime+(i*73%183)*.001;
  const o=ac.createOscillator(),g=ac.createGain(),assobio=i<2;
  o.type=assobio?'sine':'triangle';
  const base=assobio?1370+i*397:166+((i*31)%91);
  const fim=t+(assobio?.44:.8)+(i*71%12)*.019;
  o.frequency.setValueAtTime(base,t);
  o.frequency.linearRampToValueAtTime(base*(assobio?1.18:1.06),t+.147);
  o.frequency.exponentialRampToValueAtTime(base*(i%2?.75:.84),fim);
  const volume=forca*(assobio?.011:.046)*Math.sqrt(13/total);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.13);
  g.gain.exponentialRampToValueAtTime(.0001,fim);
  o.connect(g);g.connect(master);o.start(t);o.stop(fim+.02);
  o.onended=()=>{o.disconnect();g.disconnect()};
  responseNodes.push(o)
 }
}
function cantoDaVez(){
 if(screen!=='match'||!career)return .055;
 return .22+pressaoDoPublico()*.42+(derby?.085:0)
}
