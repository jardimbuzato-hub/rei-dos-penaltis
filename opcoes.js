// O campo usa pixels CSS para os controles, mesmo na resolução mais baixa.
const niveis=['Baixa','Média','Alta'];
const grafico=get('graficos90',{});
let qualidade=[0,1,2].includes(grafico.nivel)?grafico.nivel:
 (navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2?0:innerWidth<850?1:2);
let menosFlashes=reducedMotion||!!grafico.reduzir;
const quantidade=n=>Math.ceil(n*[.32,.62,1][qualidade]);
graphics.video='<path d="M2 6h6m4 0h10M2 12h11m4 0h5M2 18h5m4 0h11M8 4h4v4H8zm5 6h4v4h-4zm-6 6h4v4H7z" stroke-linecap="square" stroke-linejoin="miter"/>';
function painelGrafico(){
 return `<div id="qualidade"><h3>Qualidade gráfica</h3>
 <div class="weatherOptions">${niveis.map((v,i)=>`<button aria-pressed="${qualidade===i}" onclick="configurarJogo(${i})">${v}</button>`).join('')}</div>
 <button class="flashes" aria-pressed="${menosFlashes}" onclick="configurarJogo(qualidade,!menosFlashes)" ${reducedMotion?'disabled':''}>Reduzir flashes <b>${menosFlashes?'Sim':'Não'}</b></button>
 ${reducedMotion?'<small>Movimento reduzido no aparelho</small>':''}</div>`
}
function opcoesVideo(){
 dialog('<h2>Imagem e efeitos</h2>'+painelGrafico()+action('VOLTAR','closeModal()',false))
}
function configurarJogo(nivel,reduzir=menosFlashes){
 if(!niveis[nivel])return;
 qualidade=nivel;menosFlashes=reducedMotion||reduzir;
 put('graficos90',{nivel,reduzir:menosFlashes});
 $('qualidade').outerHTML=painelGrafico();
 if(screen==='match'){
  layout();projectStadium();
  if(mode!=='handoff')draw()
 }
}
