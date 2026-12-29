// Medir o relógio real do navegador, independente do tempo da física e do replay.
function criarMedidor(){
 let anterior=null,tempo=0,quadros=0,custo=0,lentos=0,estouros=0;
 let ruins=0,bons=0,espera=0,retomar=0;
 const limpar=()=>{tempo=quadros=custo=lentos=estouros=0};
 const m={fps:null,pendente:null,
  interromper(){
   anterior=null;limpar();bons=ruins=0;m.pendente=null
  },
  iniciar(){
   m.interromper();espera=retomar=0;m.fps=null
  },
  amostrar(agora,trabalho,nivel,auto){
   const intervalo=anterior===null?0:agora-anterior;
   anterior=agora;
   if(intervalo<=0)return false;
   if(intervalo>500){m.interromper();return false}
   tempo+=intervalo;quadros++;custo+=trabalho;
   if(intervalo>22)lentos++;
   if(trabalho>1000/60)estouros++;
   if(tempo<999)return false;
   const taxa=1000*quadros/tempo,media=custo/quadros,atrasados=lentos/quadros,pesados=estouros/quadros;
   m.fps=Math.round(taxa);
   limpar();
   if(!auto||m.pendente!==null)return true;
   if(retomar>0)retomar--;
   if(espera>0){espera--;return true}
   // Uma travada isolada não deve trocar o nível. A recuperação é conservadora.
   // Em telas rápidas a média pode ocultar quadros caros alternados.
   // Reagir também ao custo do desenho sem reduzir o relógio da partida.
   ruins=taxa<54||atrasados>=.12||pesados>=.2?ruins+1:0;
   bons=taxa>=58&&atrasados<=.035&&pesados<.05&&media<11?bons+1:0;
   if(nivel>0&&ruins>=2)m.pendente=nivel-1;
   if(nivel<2&&bons>=8&&!retomar)m.pendente=nivel+1;
   return true
  },
  aplicar(atual){
   const alvo=m.pendente;
   if(alvo===null)return atual;
   m.interromper();espera=2;
   if(alvo<atual)retomar=15;
   return alvo
  }
 };
 return m
}
const desempenho=criarMedidor();
function atualizarContador(){
 const el=$('contadorFPS');
 if(!el)return;
 el.hidden=!mostrarFPS||!!aula||mode==='handoff';
 if(!el.hidden)el.textContent=(desempenho.fps??'–')+' FPS · '+niveis[qualidade]
}
function adaptarImagem(){
 if(!automatico||desempenho.pendente===null||aula||replaying)return;
 // A troca é feita antes do próximo desenho, longe da corrida, do voo e da defesa.
 if(press||parDeToques||!(mode==='aim'||mode==='place'||(mode==='result'&&elapsed>1450)))return;
 qualidade=desempenho.aplicar(qualidade);
 // Os efeitos mudam agora. A resolução só é recalculada na próxima cobrança.
 atualizarContador()
}
document.addEventListener('visibilitychange',()=>desempenho.interromper());
window.addEventListener('resize',()=>desempenho.interromper());
