// Um titular por clube. Camisa, detalhes, estilo, pele, cabelo, corte e barba.
// A reserva só troca a paleta, preservando o desenho e o rosto do titular.
const titulares=[
 ['15ebd0','194f91','Agitado',1,0,2,3],     // CAP
 ['ff881e','392448','Muralha',2,1,0,2],     // CAM
 ['c2ff31','134685','Provocador',0,2,3,1],  // BAH
 ['aa53ff','44ffec','Frio',1,1,4,2],        // COR
 ['ff8843','542567','Frio',3,3,1,0],        // CFC
 ['ffcc20','362388','Agitado',2,1,3,0],     // CRU
 ['00e1a6','0b3776','Provocador',1,0,5,2],  // FLA
 ['34cbff','502270','Frio',3,1,2,3],        // FLU
 ['ff932e','392267','Muralha',0,1,1,1],     // FOR
 ['ef56a0','50279a','Provocador',3,3,4,2],  // GRE
 ['ffad24','793563','Agitado',1,2,2,1],     // JUV
 ['b46aff','231774','Frio',2,1,5,1],        // MIR
 ['20e7f8','223285','Provocador',0,0,4,3],  // NOV
 ['40b9ff','23227e','Muralha',2,1,1,2],     // PAL
 ['9bfd37','124c65','Agitado',1,1,3,0],     // RBB
 ['2ee2c0','254491','Frio',0,2,0,1],        // SAN
 ['ffbf25','482662','Muralha',3,0,5,2],     // SAO
 ['8ef93a','1a526c','Agitado',2,1,0,3],     // VAS
 ['25d0ff','202872','Frio',1,0,1,1],        // VIL
 ['a65dff','40faff','Provocador',2,2,2,0],  // VIT
 ['fe538e','38196b','Provocador',3,1,3,3],  // FFC
 ['fc7351','172977','Muralha',1,1,4,1],     // BRA
 ['46e9d4','252c80','Muralha',0,3,0,2],     // INT
 ['ff9b27','3f236a','Frio',2,0,5,1],        // BOT
 ['33e9c5','193178','Agitado',1,1,3,2],     // SPT
 ['a254ff','fdec49','Provocador',0,1,1,0]  // CEA
];
const reservas=['29dbfd','ff9220','bc68ff','bdfa2b','fd4996','20da92','595fff','ff5651'];
const elencoGoleiros=new Map();
function tomCamisa(hex){
 const [r,g,b]=hex.match(/../g).map(v=>parseInt(v,16));
 const max=Math.max(r,g,b),d=max-Math.min(r,g,b);
 const h=d<36?null:(360+60*(r===max?(g-b)/d:g===max?2+(b-r)/d:4+(r-g)/d))%360;
 return {r,g,b,h}
}
function contrastaUniforme(cor,outra){
 const a=tomCamisa(cor),b=tomCamisa(outra);
 const arco=Math.abs(a.h-b.h);
 return (b.h===null||Math.min(arco,360-arco)>35)&&Math.hypot(a.r-b.r,a.g-b.g,a.b-b.b)>104
}
function kitGoleiro(id,oponente=id===career?.player?foe:career?.player){
 const key=id+'-'+oponente;
 if(elencoGoleiros.has(key))return elencoGoleiros.get(key);
 const [base,detalhe,perfil,pele,fio,corte,barba]=titulares[id];
 const cores=teams[oponente]?.slice(2,5)||[];
 const opcoes=[base,...reservas.slice(id%8),...reservas.slice(0,id%8)];
 const lista=opcoes.filter(cor=>cores.every(c=>contrastaUniforme(cor,c)));
 const principal=lista.find(cor=>contrastaUniforme(cor,teams[id][2]))||lista[0];
 const kit={a:'#'+principal,b:'#'+(principal===base?detalhe:'15265d'),perfil,corte,barba,padrao:id%6,
  skin:['#ec9458','#b56841','#834730','#f7b181'][pele],
  hair:['#442536','#20182d','#f0b94b','#9d472e'][fio]};
 elencoGoleiros.set(key,kit);return kit
}
function desenhoCamisa(kit,y){
 const {padrao,b}=kit;
 for(const s of [-1,1]){
  px(s*7-2,y,4,2,b);
  px(s*7-2,y+2,4,1,'#ffffff9c')
 }
 switch(padrao){
  case 0:for(let j=0;j<4;j++)px(-8+j*2,y+6+2*j,16-4*j,3,b);break;
  case 1:for(let j=0;j<5;j++)px(-8+j*3,y+11-j*2,5,3,b);break;
  case 2:for(let j=0;j<4;j++)px(-7+j*4,y+9+(j%2)*2,3,4,b);break;
  case 3:px(-8,y+8,16,3,b);px(-7,y+12,14,1,b);break;
  case 4:px(-6,y+3,3,12,b);px(-2,y+4,1,10,b);break;
  case 5:for(let s of [-1,1])for(let j=0;j<3;j++)px(s*(7-j*2)-2,y+6+j*2,4,2,b)
 }
}
function visualGoleiro(kit,frente,q){
 const {hair,corte,barba,perfil}=kit;
 if(frente){
  if(barba){
   for(let s of [-1,1]){
    if(barba!==1){px(s*6-1,-5,2,5,hair);px(s*5-1,-2,2,4,hair)}
    if(barba!==3)px(s*3-2,-3,3,1,hair)
   }
   px(barba===1?-3:-5,0,barba===1?6:10,barba===2?3:2,hair);
   if(barba===2)px(-3,2,6,1,'#09092280')
  }
  if(!(q?.grin>.42)){
   const firme=perfil==='Muralha'||q?.esforco;
   for(const s of [-1,1]){
    px(s*5-2,-10,4,firme?3:2,ink);px(s*3-1,-9,2,2,ink);
    if(perfil==='Frio')px(s*4-2,-7,4,1,ink)
   }
   if(q?.esforco||perfil==='Agitado'){
    px(-3,-3,6,3,ink);px(-2,-3,4,1,'white');px(-1,-1,2,1,'#e75452')
   }else if(perfil==='Provocador'){px(1,-3,3,2,ink);px(-1,-2,3,1,'white')}
  }
 }
 // Raspado, topete, moicano, crespo, coque e risca lateral.
 const altura=[-15,-20,-21,-20,-18,-17][corte];
 px(-9,-15,18,5,ink);px(-7,-17,14,5,ink);px(-8,-14,16,3,hair);px(-6,-16,12,4,hair);
 if(corte===1||corte===5){
  poly([-8,-13,-9,altura+2,-4,altura+2,-3,altura,7,altura+1,9,-14,6,-11,-1,-13,-6,-11],hair,2);
  px(-6,altura+3,8,2,'#ffffff50')
 }
 if(corte===2){px(-4,-21,8,9,ink);px(-3,-20,6,10,hair);px(-1,-20,3,2,'#fff7')}
 if(corte===3){
  for(let j=-2;j<=2;j++){const y=-21+Math.abs(j)*2;px(j*4-3,y,6,7,ink);px(j*4-2,y+1,4,6,hair);px(j*4-2,y+1,2,2,'#fff4')}
 }
 if(corte===4){px(1,-22,8,6,ink);px(2,-21,6,5,hair);px(1,-17,6,1,kit.a);px(-7,-16,14,4,hair)}
 for(const s of [-1,1]){
  px(s*7-1,-13,2,corte===0?4:6,hair);
  if(corte===5||corte===2)px(s*7-1,-11,2,1,'#ffe4bdad')
 }
 if(corte===0)px(-5,-15,7,1,'#fff4');
 if(!frente){px(-8,-13,16,10,hair);px(-6,-4,12,3,hair);px(-7,-6,14,2,'#11103966')}
}
