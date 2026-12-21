// Nomes, siglas, paleta e desenho das camisas.
const teams=[
 ['Athletico-PR','CAP','e11232','161627','ffffff','d'],
 ['Atlético-MG','CAM','161620','ffffff','e8b526','v'],
 ['Bahia','BAH','ffffff','1064d9','e4203d','b'],
 ['Corinthians','COR','ffffff','101323','e2203e','s'],
 ['Coritiba','CFC','ffffff','007348','007348','h'],
 ['Cruzeiro','CRU','1246c8','ffffff','4485f6','s'],
 ['Flamengo','FLA','e51932','191523','ffffff','h'],
 ['Fluminense','FLU','8b1638','00795e','ffffff','v'],
 ['Fortaleza','FOR','1844ae','ed1537','ffffff','h'],
 ['Grêmio','GRE','33adf3','171821','ffffff','v'],
 ['Juventude','JUV','059c55','ffffff','0c7344','v'],
 ['Mirassol','MIR','ffdf19','008452','ffffff','s'],
 ['Novorizontino','NOV','ffc51b','151726','ffffff','v'],
 ['Palmeiras','PAL','00764b','ffffff','29b777','s'],
 ['RB Bragantino','RBB','ffffff','da1138','183377','b'],
 ['Santos','SAN','ffffff','111321','f5bc18','s'],
 ['São Paulo','SAO','ffffff','e01b34','101420','b'],
 ['Vasco','VAS','131724','ffffff','e21d36','d'],
 ['Vila Nova','VIL','e01535','ffffff','ab1834','s'],
 ['Vitória','VIT','181623','ec1330','ffffff','h'],
 ['Fragmentado FC','FFC','0a2860','ffce17','ffffff','v'],
 ['Brasil','BRA','ffe12f','008449','1254bc','s'],
 ['Internacional','INT','ce132c','ffffff','ffda6c','s'],
 ['Botafogo','BOT','141622','ffffff','bdc5db','v'],
 ['Sport','SPT','d51c32','161321','ffca31','h'],
 ['Ceará','CEA','ffffff','161925','adbace','v']
];
const SPECIAL=20, BRAZIL=21, INTER=22, BOTAFOGO=23, SPORT=24, CEARA=25;
const starPath='M0 -10L2.6 -3.5L9.6 -3L4.1 1.5L6 8L0 4.3L-6 8L-4.1 1.5L-9.6 -3L-2.6 -3.5Z';
const star=(x,y,z,col='#ffd231')=>'<path transform="translate('+x+' '+y+') scale('+z+')" fill="'+col+'" d="'+starPath+'"/>';
const badgeShapes=[
'M10 12Q50 3 90 12V49Q90 76 50 94Q10 76 10 49Z',
'M8 12H92L86 59L50 95L14 59Z',
'M6 50A44 44 0 1 1 94 50A44 44 0 1 1 6 50',
'M9 22L50 5L91 22V58Q89 76 50 95Q11 76 9 58Z',
'M5 14H95V49L50 93L5 49Z',
'M50 4L91 26V74L50 96L9 74V26Z'
];
let uid=0;
function crest(i){
 if(+i===SPECIAL)return lionBadge();
 if(+i===BRAZIL)return brazilBadge();
 let [name,tag,...colors]=teams[i], [a,b,c]=colors.map(k=>'#'+k);
 const uid1='badge'+uid++, shape=badgeShapes[[1,0,2,3,2,2,0,3,4,2,2,0,1,2,5,0,4,3,3,0,null,null,2,3,0,1][i]];
 const rect=(x,y,w,h,col)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'"/>';
 const disk=(x,y,r,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
 const txt=(s,y,size,col)=>'<text x="50" y="'+y+'" fill="'+col+'" text-anchor="middle" font-family="Barlow, sans-serif" font-weight="bold" font-size="'+size+'">'+s+'</text>';
 const lines=(col,hor=false,w=11,n=5)=>Array.from({length:n},(_,k)=>hor?rect(0,50-w/2+(k-2)*w*2,100,w,col):rect(50-w/2+(k-2)*w*2,0,w,100,col)).join('');
 const band=(x,y)=>rect(0,31,100,38,y)+rect(0,34,100,32,x)+txt(tag,61,32,y);
 let design='';
 switch(i){
 case 0:design='<g transform="rotate(33 50 50)">'+lines(b,false,9)+'</g>'+band(b,'white');break;
 case 1:design=lines(b)+rect(0,0,100,45,a)+txt(tag,39,32,b);break;
 case 2:design=disk(50,50,41,b)+disk(50,50,34,a)+lines(c,true,8)+band(b,a);break;
 case 3:design='<path d="M8 11L90 92M9 95L94 11" stroke="'+c+'" stroke-width="11"/>'+disk(50,50,35,b)+disk(50,50,30,a)+txt('C',72,64,b);break;
 case 4:design=disk(50,50,41,b)+disk(50,50,36,a)+disk(50,50,32,b)+txt(tag,62,36,a);break;
 case 5:design=disk(50,50,41,'white')+disk(50,50,38,a)+[[47,23,1],[29,43,.84],[70,38,1],[54,72,1],[58,51,.6]].map(([x,y,s])=>star(x,y,s,b)).join('');break;
 case 6:design=lines(b,true,11)+rect(0,0,100,40,b)+txt(tag,35,31,c);break;
 case 7:design=rect(43,0,60,100,b)+rect(46,0,8,100,c)+band(a,c);break;
 case 8: case 16:design=rect(50,0,50,100,i===8?b:c)+rect(0,0,50,100,i===8?a:b)+rect(47,0,6,100,'white')+rect(0,0,100,48,'white')+txt(tag,43,33,'#111426');break;
 case 9:design=rect(0,50,100,50,b)+disk(50,50,40,c)+disk(50,50,36,a)+rect(7,50,86,40,b)+band(b,c);break;
 case 10:design=disk(50,50,40,b)+disk(50,50,35,a)+rect(0,46,100,8,b)+disk(50,50,26,b)+txt('J',68,54,a);break;
 case 11:design=rect(0,55,100,40,b)+txt(tag,50,37,b)+star(50,70,1,a);break;
 case 12:design=lines(b,false,9)+band(a,b);break;
 case 13:design=disk(50,50,40,b)+disk(50,50,36,a)+disk(50,50,28,b)+txt('P',69,57,a)+[0,1,2,3,4,5,6,7].map(k=>star(50+32*Math.sin(k*Math.PI/4),50+32*Math.cos(k*Math.PI/4),.31,b)).join('');break;
 case 14:design=rect(0,0,100,24,c)+rect(0,72,100,30,c)+disk(50,49,24,'#ffc51a')+txt(tag,61,37,b);break;
 case 15:design=lines(b,false,8)+rect(0,0,100,45,a)+txt(tag,39,32,b);break;
 case 17:design='<path fill="white" d="M0 75L75 0H100V21L20 100H0Z"/><path fill="'+c+'" d="M37 24H63L59 41L76 37V63L59 59L63 76H37L41 59L24 63V37L41 41Z"/>';break;
 case 18:design=txt('V',75,72,b)+star(50,22,.72,b);break;
 case BOTAFOGO:design='<path d="M17 28L50 14L83 28V56Q82 71 50 85Q18 71 17 56Z" fill="none" stroke="white" stroke-width="4"/>'+star(50,49,2.62,b);break;
 case SPORT:design=rect(0,0,100,34,b)+txt('SPT',32,23,c)+rect(0,34,100,4,c)+'<path fill="#ffca31" d="M24 52L38 42H64L76 54L64 51L71 64L59 61L50 80L41 61L29 64L36 51ZM40 50L50 60L60 50L50 54Z" fill-rule="evenodd"/>';break;
 case CEARA:design=lines(b,false,8)+rect(0,0,100,40,b)+txt('CEA',35,29,a)+rect(0,39,100,4,a);break;
 case INTER:design=disk(50,50,41,b)+disk(50,50,37,a)+txt('INT',62,35,b)+star(50,26,.7,b);break;
 case 19:design=lines(b,true,10)+rect(0,0,100,34,a)+txt(tag,34,29,c);break;
 }
 return '<svg class="badge" aria-hidden="true" viewBox="-3 -3 106 106"><defs><clipPath id="'+uid1+'"><path d="'+shape+'"/></clipPath></defs><path d="'+shape+'" fill="'+a+'" stroke="#06122c" stroke-width="10"/><path d="'+shape+'" fill="'+a+'" stroke="white" stroke-width="6"/><g clip-path="url(#'+uid1+')">'+design+'<path d="M0 0H100V23L0 73Z" fill="#fff" opacity=".10"/><path d="'+shape+'" fill="none" stroke="'+(a==='#ffffff'?b:a)+'" stroke-width="6"/></g></svg>';
}

// Versão de jogo do brasão do Fragmentado FC.
function lionBadge(){
 return '<svg class="badge" viewBox="0 0 120 136" aria-hidden="true">'+
 '<path d="M60 21L110 36V100L60 132L10 100V36Z" fill="#ffcd16" stroke="#071636" stroke-width="5"/>'+
 '<path d="M60 26L105 40V97L60 126L15 97V40Z" fill="none" stroke="#102963" stroke-width="3"/>'+
 '<path d="M60 4L64 12L74 13L67 20L69 29L60 24L51 29L53 20L46 13L56 12Z" fill="#ffdc22" stroke="#071636" stroke-width="3"/>'+
 '<g fill="#0c2556"><path d="M57 42L53 39L61 38L67 35L66 40L74 42L71 45L77 49L73 50L78 57L72 55L74 62L67 60L72 68L69 74L76 79L77 89L69 89L69 86L72 85L66 80L61 80L61 77L55 79L52 88H41L43 84L47 83L47 76L57 70L53 64L45 68L37 66L30 70L30 63L41 61L49 57L43 55L37 51L32 52L30 45L34 44L36 47L41 47L45 51L56 52L61 48L53 49L49 44Z"/>'+
 '<path d="M67 70Q84 72 81 59Q74 41 87 44Q97 48 87 57L89 50Q85 45 84 51Q92 73 70 74Z"/>'+
 '<path d="M53 34L51 29L56 31L59 28L62 31L66 29L64 34Z"/>'+
 '<text x="60" y="101" font-family="Barlow, sans-serif" font-weight="bold" text-anchor="middle" font-size="14" textLength="73" lengthAdjust="spacingAndGlyphs">FRAGMENTADO</text>'+
 '<text x="60" y="116" font-family="Barlow, sans-serif" font-weight="bold" text-anchor="middle" font-size="16">FC</text></g></svg>'
}

// Escudo da Seleção em pixel art, com o Cruzeiro do Sul e cinco estrelas.
function brazilBadge(){
 return '<svg class="badge brasil" viewBox="0 0 108 110" aria-hidden="true">'+
 [0,1,2,3,4].map(k=>star(14+20*k,9+Math.abs(2-k)*3,.91,'#ffdd31')).join('')+
 '<path d="M7 27H29V22H43V18H65V22H79V27H101V65H95V77H88V84H78V91H68V97H60V103H48V97H40V91H30V84H20V77H13V65H7Z" fill="#ffd627" stroke="#061532" stroke-width="5"/>'+
 '<path d="M14 33H33V28H47V24H61V28H75V33H94V62H88V74H81V81H70V87H62V92H46V87H38V81H27V74H20V62H14Z" fill="#048653"/>'+
 '<path d="M16 53L54 29L92 53L54 81Z" fill="#ffe341"/><circle cx="54" cy="53" r="19" fill="#153eab"/>'+
 '<path d="M36 49Q54 46 71 61" fill="none" stroke="white" stroke-width="4"/>'+
 [[58,42],[43,58],[55,65],[61,57],[50,60]].map(([x,y])=>star(x,y,.24,'#fff')).join('')+
 '<text x="54" y="84" fill="white" font-family="Arquibancada,Barlow" text-anchor="middle" font-size="16">BRA</text></svg>'
}
