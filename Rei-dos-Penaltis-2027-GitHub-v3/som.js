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
 volume(samba,match?.22:.54,.17);
 volume(canto,match?.34:.055,.18);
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
 const start=ac.currentTime+.04;
 samba=playTrack('samba',0,true,start);
 canto=playTrack('canto',0,true,start);
 mixStadium();
}
function readyAudio(){
 if(!sound)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   master=ac.createGain();master.connect(ac.destination);mixStadium();
   prepareTracks().catch(err=>console.warn('Trilha indisponível',err));
  }
  if(ac.state!=='running')ac.resume().catch(()=>{});
 }catch{}
}
function stopReactions(){
 for(const src of responseNodes){try{src.stop()}catch{}}
 responseNodes=[]
}
function crowdReaction(outcome,ourShot){
 if(!sound||!decoded)return;
 stopReactions();
 const now=ac.currentTime;
 const positive=ourShot===(outcome==='goal');
 const kind=outcome==='goal'?'gol':outcome==='save'?'defesa':'erro';
 const speed=.96+Math.random()*.08;
 // A torcida do adversário soa mais distante.
 if(positive){
  playTrack(kind==='gol'?'gol':'defesa',kind==='gol'?.86:.74,false,now,speed);
  if(kind==='erro')playTrack('erro',.22,false,now,speed);
 }else{
  playTrack('erro',.77,false,now,speed);
  if(kind!=='erro')playTrack(kind,.25,false,now+.11,.95);
 }
 volume(samba,.075,.03);volume(canto,.045,.04);
 samba.gain.setTargetAtTime(.22,now+1.22,.33);
 canto.gain.setTargetAtTime(.34,now+1.35,.4);
}
function toggleSound(){
 sound=!sound;put('som',sound);
 if(!sound)stopReactions();
 readyAudio();mixStadium();tone();toolbar()
}
document.addEventListener('pointerdown',readyAudio);
document.addEventListener('click',readyAudio,true);
document.addEventListener('visibilitychange',mixStadium);
