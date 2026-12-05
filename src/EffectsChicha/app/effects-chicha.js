const assetUrl = path => new URL(`assets/${path}`, location.href).href;
const fontCSS = `@font-face{font-family:"Monoton";font-weight:400;src:url(${assetUrl("fonts/monoton.ttf")}) format("truetype");font-display:swap}@font-face{font-family:"Audiowide";font-weight:400;src:url(${assetUrl("fonts/audiowide.ttf")}) format("truetype");font-display:swap}@font-face{font-family:"Bungee";font-weight:400;src:url(${assetUrl("fonts/bungee.ttf")}) format("truetype");font-display:swap}@font-face{font-family:"Cinzel Decorative";font-weight:700;src:url(${assetUrl("fonts/cinzel-decorative.ttf")}) format("truetype");font-display:swap}@font-face{font-family:"Black Ops One";font-weight:400;src:url(${assetUrl("fonts/black-ops-one.ttf")}) format("truetype");font-display:swap}@font-face{font-family:"Righteous";font-weight:400;src:url(${assetUrl("fonts/righteous.ttf")}) format("truetype");font-display:swap}`;
const scenes=[
 {key:'1',id:'red',name:'Onde rouge',kind:'Forme d’onde',dark:'#220913',note:'Les vagues s’élargissent sur les basses.',colors:['#fb254f','#ff6d9d','#fff0f8'],font:'block',y:230,size:86},
 {key:'3',id:'halo',name:'Halo doré',kind:'Égaliseur circulaire',dark:'#071f18',note:'Le cercle de lumière répond aux impacts.',colors:['#d6852a','#ffc35b','#fff7cd'],font:'gold',y:264,size:46},
 {key:'5',id:'rain',name:'Pluie néon',kind:'Traînées lumineuses',dark:'#240922',note:'Les traînées verticales s’allongent avec le son.',colors:['#ed15a8','#fc56d8','#fff0ff'],font:'retro',y:259,size:84},
 {key:'7',id:'rays',name:'Rayons ambrés',kind:'Faisceaux latéraux',dark:'#241504',note:'Les faisceaux s’ouvrent selon les fréquences.',colors:['#ff4c29','#ffb03d','#fff2c0'],font:'stencil',y:260,size:83},
 {key:'9',id:'amethyst',name:'Vibration Améthyste',kind:'Impulsions magnétiques',dark:'#190a31',note:'Les basses dilatent les anneaux améthyste et dispersent les particules.',colors:['#7e32ed','#c88bff','#f9deff'],font:'neon',y:405,size:57},
 {key:'0',id:'pulsar',name:'Signal Pulsar',kind:'Flashs de fréquence',dark:'#041b30',note:'La forme d’onde suit le signal et les fréquences fortes éclairent les pics.',colors:['#1765dd','#55cbff','#eaffff'],font:'future',y:416,size:58},
 {key:'e',id:'eclipse',name:'Éclipse Solaire',kind:'Couronne de plasma',dark:'#240c09',note:'Les basses gonflent la couronne et les aigus allument les volutes.',colors:['#c63714','#ff9227','#fff6b8'],font:'gold',y:424,size:56},
 {key:'m',id:'mirror',name:'Miroir Fractal',kind:'Kaléidoscope géométrique',dark:'#06172d',note:'Les fréquences modifient les motifs symétriques du kaléidoscope.',colors:['#4932db','#22d7fa','#d4fff8'],font:'future',y:435,size:56},
 {key:'a',id:'aurora',name:'Aurore Boréale',kind:'Voiles fluides',dark:'#041826',note:'Le son soulève et colore les voiles de lumière.',colors:['#5b45e7','#39e7a3','#e5fffd'],font:'gold',y:435,size:58},
 {key:'v',id:'vortex',name:'Vortex Quantique',kind:'Tunnel de particules',dark:'#100729',note:'Les pulsations accélèrent les anneaux et repoussent les particules.',colors:['#742cf6','#f154f9','#e6fbff'],font:'future',y:435,size:57},
 {key:'s',id:'sand',name:'Sable Magnétique',kind:'Figures réactives',dark:'#1f1309',note:'Les fréquences soulèvent des grains dorés le long des ondulations.',colors:['#965214','#ffbc4c','#fff0b4'],font:'gold',y:426,size:55},
 {key:'b',id:'butter',name:'Butterchurn Preset',kind:'Algorithmes génératifs',dark:'#160a2e',note:'Le signal déforme des nappes de couleur en mouvement.',colors:['#6037d6','#f56df3','#f8efff'],font:'retro',y:450,size:57},
 {key:'p',id:'spectrogram',name:'Spectrographe',kind:'Style AudioMotion',dark:'#080d29',note:'Les barres affichent les fréquences actuelles. La carte montre leur évolution.',colors:['#652be4','#39cfff','#f1faff'],font:'future',y:435,size:57},
 {key:'y',id:'synthetic',name:'Onde Synthétique',kind:'Modulation de fréquences',dark:'#0a1234',note:'Trois ondes multicolores combinent la forme du signal et ses fréquences.',colors:['#5843db','#43dfff','#f3e7ff'],font:'future',y:435,size:58}
];

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const displayFonts={
 neon:{label:'Monoton · Néon rayé',name:'Monoton',file:'Monoton-Regular.ttf',lic:'monoton'},
 future:{label:'Audiowide · Futuriste',name:'Audiowide',file:'Audiowide-Regular.ttf',lic:'audiowide'},
 block:{label:'Bungee · Bloc club',name:'Bungee',file:'Bungee-Regular.ttf',lic:'bungee'},
 gold:{label:'Cinzel décoratif · Dorures',name:'Cinzel Decorative',file:'CinzelDecorative-Bold.ttf',lic:'cinzeldecorative'},
 stencil:{label:'Black Ops One · Pochoir',name:'Black Ops One',file:'BlackOpsOne-Regular.ttf',lic:'blackopsone'},
 retro:{label:'Righteous · Rétro club',name:'Righteous',file:'Righteous-Regular.ttf',lic:'righteous'}
};
const fonts={
 auto:{label:'Selon le visuel'},...displayFonts,
 modern:{label:'Club moderne',css:'Segoe UI, Nimbus Sans, Arial, sans-serif',weight:'bold'},
 bold:{label:'Impact',css:'Impact, Open Sans Condensed, sans-serif',weight:'bold'},
 classic:{label:'Élégant',css:'Georgia, Nimbus Roman, serif',weight:'normal'},
 deco:{label:'Art déco',css:'Century Gothic, URW Gothic, sans-serif',weight:'normal'},
 mono:{label:'Numérique',css:'Consolas, Nimbus Mono PS, monospace',weight:'bold'}
};
const TAU=2*Math.PI, inkCache=new WeakMap();
function effectInks(ctx,mode){
 let cached=inkCache.get(ctx);
 if(cached?.mode===mode)return cached.colors;
 const [deep,accent,core]=scenes[mode].colors;
 function stops(gradient,colors){
   for(const [offset,color] of colors)gradient.addColorStop(offset,color);
   return gradient;
 }
 function linear(x0,y0,x1,y1,colors){return stops(ctx.createLinearGradient(x0,y0,x1,y1),colors);}
 const beam=[[0,core],[.45,accent+'82'],[1,deep+'00']];
 const colors={
   sky:stops(ctx.createRadialGradient(480,319,0,480,319,620),[[0,scenes[mode].dark],[1,'#050509']]),
   energy:linear(0,0,960,540,[[0,deep],[.26,accent],[.52,core],[1,accent]]),
   bars:linear(0,257,0,438,[[0,core],[.65,accent],[1,deep]]),
   floor:linear(0,340,0,540,[[0,accent+'88'],[1,deep+'00']]),
   beamL:linear(53,0,510,0,beam),beamR:linear(907,0,450,0,beam),
   shade:stops(ctx.createRadialGradient(0,0,0,0,0,1),[[0,'#060410e0'],[1,'#06041000']])
 };
 inkCache.set(ctx,{mode,colors});
 return colors;
}
function trace(ctx,points){
 ctx.moveTo(points[0][0],points[0][1]);
 for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
}
function strokePath(ctx,color,width,opacity){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=clamp(opacity,0,1);ctx.stroke();
}
function fillPath(ctx,color,opacity){
 ctx.fillStyle=color;ctx.globalAlpha=clamp(opacity,0,1);ctx.fill();
}
function roundedRect(ctx,x,y,width,height,radius){
 ctx.beginPath();ctx.roundRect(x,y,width,height,radius);
}
function paintEffect(ctx,mode,t,strength=1,options={}){
 const s=scenes[mode], input=options.input;
 const beat=input?Math.max(input.energy,input.impact||0):Math.exp(-((t*2)%1)*4.2);
 const k=clamp(beat*strength,0,1.4);
 const bands=input?.bands;
 const [deep,accent,core]=s.colors;
 const ink=effectInks(ctx,mode);
 ctx.clearRect(0,0,960,540);
 ctx.globalAlpha=options.lounge ? .40 : 1;
 ctx.fillStyle=ink.sky;ctx.fillRect(0,0,960,540);
 ctx.lineCap=ctx.lineJoin='round';
 if(options.idle)return paintText(ctx,s,0,options,ink);
 const sample=(a,i,n)=>a?.[Math.min(a.length-1,Math.floor(i*a.length/n))]||0;
 const power=(i,n)=>{
   const raw=bands?sample(bands,i,n):(.18+k*.70)*(.30+.70*Math.abs(Math.sin(t*5+i*.53)*Math.cos(i*.16-t*2)));
   return clamp(Math.pow(Math.max(0,raw-.035),.72)*strength,0,1.22);
 };
 const drawLine=(points,stroke,width,opacity=1)=>{
   ctx.beginPath();trace(ctx,points);strokePath(ctx,stroke,width,opacity);
 };
 const luminous=(points,width=3,opacity=1,color=ink.energy)=>{
   ctx.beginPath();trace(ctx,points);
   strokePath(ctx,deep,width*4.4,opacity*.23);
   strokePath(ctx,accent,width*2.35,opacity*.38);
   strokePath(ctx,color,width,opacity);
 };
 const orb=(x,y,r,color,opacity=1)=>{
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);fillPath(ctx,color,opacity);
 };
 if(s.id==='red'){
   for(let j=0;j<4;j++){
     const points=Array.from({length:88},(_,i)=>{
       const u=i/87, env=Math.pow(Math.sin(Math.PI*u),.7);
       const actual=sample(input?.wave,i+j,96);
       const music=input?Math.tanh(actual*5.5)*103*strength+Math.sin(u*19-t*5+j*.7)*(8+35*k):Math.sin(u*21-t*5+j*.58)*(21+69*k)+Math.sin(u*44+t*4+j)*15;
       return [u*960,360+j*24+env*music];
     });
     if(j===0){
       ctx.beginPath();trace(ctx,points);ctx.lineTo(960,540);ctx.lineTo(0,540);ctx.closePath();
       fillPath(ctx,ink.floor,.55);
     }
     luminous(points,j===0?5.8:3.3,1-j*.16);
     if(j===0)for(let i=8;i<82;i+=8){const [x,y]=points[i];orb(x,y,2.4+k*2,core,.64);}
   }
 }
 if(s.id==='halo'){
   const cx=480,cy=269,r=157+k*10;
   ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);strokePath(ctx,accent,14,.22);strokePath(ctx,core,2.4,.95);
   ctx.beginPath();ctx.arc(cx,cy,r+63,0,TAU);ctx.setLineDash([1,9]);strokePath(ctx,accent,1,.65);ctx.setLineDash([]);
   for(let i=0;i<88;i++){
     const angle=i*Math.PI/44, p=power(i,88), len=7+p*61;
     const pt=rad=>[cx+Math.cos(angle)*rad,cy+Math.sin(angle)*rad];
     const stroke=[pt(r+7),pt(r+7+len)];
     drawLine(stroke,accent,8,.28+p*.18);drawLine(stroke,i%4?accent:core,i%4?3.4:5,.61+p*.31);
   }
 }
 if(s.id==='rain'){
   for(let i=0;i<34;i++){
     const p=power(i,34),x=24+i*28,y=(i*93+t*(130+i%5*51))%650-68;
     const len=26+p*138,trail=[[x,y],[x,y+len]];
     drawLine(trail,deep,13,.30+p*.19);drawLine(trail,accent,4.1,.64+p*.16);
     orb(x,y+len,3.8+p*2.8,core,.87);
   }
 }
 if(s.id==='rays'){
   for(const side of [-1,1])for(let i=0;i<7;i++){
     const p=power(i*6,48),x0=480+side*427,y0=455-i*35;
     const a0=(i-3)*.10+Math.sin(t*2.3+i)*(.048+p*.11), len=452+p*60;
     const x=480+side*(427-Math.cos(a0)*len),y=y0-Math.sin(a0)*len-128;
     ctx.beginPath();trace(ctx,[[x0,y0],[x,y-15-p*29],[x,y+15+p*29]]);ctx.closePath();
     fillPath(ctx,side===1?ink.beamR:ink.beamL,.36+p*.34);
     drawLine([[x0,y0],[x,y]],accent,2.4,.53+p*.36);
     orb(x0,y0,4.2+p*4.6,core,.94);
   }
 }
 if(s.id==='amethyst'){
   const bass=clamp(input?Math.max(input.bass*1.35,input.impact*.95)*strength:k,0,1.4), cx=480, cy=224;
   const radius=112+bass*51;
   for(let j=0;j<4;j++){
     const phase=(t*.42+j/4)%1;
     const r=radius+phase*70, glow=(1-phase)*(.28+.74*Math.min(1,bass));
     ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);
     strokePath(ctx,deep,12+6*bass,glow*.35);strokePath(ctx,accent,5+3*bass,glow*.62);
     strokePath(ctx,ink.energy,2+bass*2,glow);
   }
   for(let i=0;i<76;i++){
     const angle=i*2.39996+t*(.15+(i%4)*.06), band=power(i,76);
     const r=45+((i*73)%150)+band*32+bass*14;
     orb(cx+Math.cos(angle)*r*1.13,cy+Math.sin(angle)*r,
       .8+(i%6)*.25+band*2.3,i%4?accent:core,.27+band*.43);
   }
 }
 if(s.id==='pulsar'){
   const points=Array.from({length:112},(_,i)=>{
     const u=i/111, envelope=Math.pow(Math.sin(Math.PI*u),.58), p=power(i,112);
     const wave=input?Math.tanh(sample(input.wave,i,112)*4.7):Math.sin(i*.72-t*15)*(.18+p);
     return [25+910*u,236+wave*envelope*(42+110*k+58*p)];
   });
   luminous(points,3.2+k*2,.87);
   for(let i=4;i<110;i+=3){
     const p=power(i,112), [x,y]=points[i], height=15+p*p*151;
     if(p<.16)continue;
     luminous([[x,y-height],[x,y+height*.48]],1.5+3*p,.2+.65*p,core);
     orb(x,y,1.3+p*3,core,.30+.65*p);
   }
 }

 paintAdditionalEffect(s.id,{ctx,t,k,input,strength,ink,colors:s.colors,power,sample,orb,luminous,drawLine,preview:options.preview});
 return paintText(ctx,s,k,options,ink);
}
function paintText(ctx,scene,energy,options,ink){
 const centered=scene.id==='halo';
 const chosen=fonts[options.font==='auto'||!options.font?scene.font:options.font] || fonts.future;
 const font=chosen.css || chosen.name+', Segoe UI, sans-serif';
 const weight=chosen.weight || (chosen.name==='Cinzel Decorative'?'bold':'normal');
 const titleColor=/^#[a-fA-F0-9]{6}$/.test(options.color)?options.color:(centered?'#ffe9b6':'#fff7fd');
 const zoom=options.zoom??1;
 const elements=[
   {key:'titlePosition',text:options.title??'Effects chicha',baseline:scene.y,position:options.titlePosition,
     font,weight,size:scene.size*zoom,tracking:centered?.2:1.7,width:centered?312:840,color:titleColor},
   {key:'subtitlePosition',text:options.subtitle??'',baseline:scene.y+51,position:options.subtitlePosition,
     font:'Arial, sans-serif',weight:'bold',size:(centered?18:23)*zoom,tracking:6,width:centered?280:820,color:scene.colors[1]}
 ];
 ctx.textAlign='center';ctx.textBaseline='alphabetic';
 const hitboxes=[];
 for(const element of elements){
   if(!element.text)continue;
   const {text,position,size,width,tracking}=element;
   ctx.font=`${element.weight} ${size}px ${element.font}`;
   ctx.letterSpacing=`${tracking}px`;
   const measure=ctx.measureText(text);
   const textWidth=Math.min(width,Math.max(1,measure.width));
   const ascent=measure.actualBoundingBoxAscent||size*.75, descent=measure.actualBoundingBoxDescent||size*.2;
   const x=clamp(position?.x??480,textWidth/2+4,956-textWidth/2);
   const y=clamp(position?.y??element.baseline,ascent+4,536-descent);
   if(element.key==='titlePosition'){
     ctx.save();ctx.translate(x,y-5);ctx.scale(centered?187:Math.max(220,textWidth*.7),114);
     ctx.fillStyle=ink.shade;ctx.globalAlpha=.68;
     ctx.fillRect(-1,-1,2,2);ctx.restore();
   }
   ctx.fillStyle=element.color;ctx.globalAlpha=1;
   ctx.shadowColor=scene.colors[1];ctx.shadowBlur=6+energy*8;
   ctx.fillText(text,x,y,width);
   ctx.shadowBlur=0;
   hitboxes.push({key:element.key, x,y,left:x-textWidth/2,top:y-ascent,right:x+textWidth/2,bottom:y+descent});
 }
 return hitboxes;
}

const milkdropAudio=new Uint8Array(1024);
const milkdropLevels={timeByteArray:milkdropAudio,timeByteArrayL:milkdropAudio,timeByteArrayR:milkdropAudio};
let milkdrop;
function paintButterchurn(ctx,input,strength){
 if(!input?.rawWave?.length||milkdrop===false)return false;
 try{
   if(!milkdrop){
     const engine=window.butterchurn?.default||window.butterchurn;
     const canvas=document.createElement('canvas');canvas.width=768;canvas.height=432;
     if(!engine||!canvas.getContext('webgl2')){milkdrop=false;return false;}
     const renderer=engine.createVisualizer(null,canvas,{width:768,height:432,pixelRatio:1,textureRatio:1,meshWidth:32,meshHeight:24});
     renderer.loadPreset(milkdropPreset,0);
     canvas.addEventListener('webglcontextlost',()=>{milkdrop=false;});
     milkdrop={canvas,renderer};
   }
   const wave=input.rawWave, available=Math.min(wave.length,milkdropAudio.length);
   milkdropAudio.fill(128,0,milkdropAudio.length-available);
   for(let i=0;i<available;i++){
     milkdropAudio[milkdropAudio.length-available+i]=clamp(Math.round(128+wave[wave.length-available+i]*127*strength),0,255);
   }
   milkdrop.renderer.render({audioLevels:milkdropLevels});
   ctx.globalAlpha=.80;
   ctx.drawImage(milkdrop.canvas,0,0,960,540);
   return true;
 }catch(error){
   console.warn('Butterchurn utilise le rendu Canvas.',error);
   milkdrop=false;
   return false;
 }
}

const dust=Array.from({length:960},(_,i)=>[
  ((i*718139+31)%10007)/10007, ((i*37121+57)%9973)/9973,
  ((i*391177+103)%9967)/9967
]);
const spectra=new WeakMap();
let fluid;
const spectralColors=Array.from({length:64},(_,i)=>{
 const stops=[[4,8,35],[35,14,97],[137,44,222],[28,200,255],[218,249,255]];
 const p=i*(stops.length-1)/63, n=Math.min(3,Math.floor(p)), fraction=p-n;
 return stops[n].map((c,j)=>Math.round(c+(stops[n+1][j]-c)*fraction));
});
function paintAdditionalEffect(id,tools){
 const {ctx,t,k,input,strength,ink,colors,power,sample,orb,luminous,drawLine,preview}=tools;
 const [deep,accent,core]=colors;
 const bass=input?clamp((input.bass||0)*strength,0,1.3):k*.85;
 const high=input?clamp((input.highs||0)*strength,0,1.3):k*.65;
 switch(id){
 case 'eclipse': {
   const x=480,y=215,r=112+bass*24;
   const corona=ctx.createRadialGradient(x,y,r*.92,x,y,r+110);
   corona.addColorStop(0,'#fff6b8');corona.addColorStop(.12,'#ffc156dd');
   corona.addColorStop(.34,'#f47721a8');corona.addColorStop(.67,'#8e271854');corona.addColorStop(1,'#46150d00');
   orb(x,y,r+110,corona,.74+high*.22);
   for(let layer=0;layer<3;layer++){
     ctx.beginPath();
     for(let i=0;i<148;i++){
       const theta=i*TAU/148+t*.052, p=power(i,148);
       const flare=.5+.5*Math.sin(i*.289+t*.7)*Math.sin(i*.137-t*1.1);
       const length=(9+flare*(29+48*p+28*high))*(1-layer*.21);
       const start=r-1+layer*4, end=r+length, bend=theta+(flare-.5)*.24;
       ctx.moveTo(x+Math.cos(theta)*start,y+Math.sin(theta)*start);
       ctx.quadraticCurveTo(x+Math.cos(theta+.022)*(r+length*.73),y+Math.sin(theta+.022)*(r+length*.73),
                            x+Math.cos(bend)*end,y+Math.sin(bend)*end);
     }
     strokePath(ctx,[deep,accent,core][layer],[6.5,2.1,1.0][layer],.35+layer*.13);
   }
   orb(x,y,r,'#09060b',1);
   ctx.beginPath();ctx.arc(x,y,r+1,0,TAU);strokePath(ctx,'#ffb23f',5,.65);strokePath(ctx,core,1.1,.98);
   break;
 }
 case 'mirror': {
   for(let tier=1;tier<=5;tier++){
     const sides=12, base=tier*(36+bass*8), angle=t*(tier%2?.13:-.09)+tier*.177;
     const ring=[];
     for(let n=0;n<sides*2;n++){
       const theta=n*TAU/(sides*2)+angle, value=power((n%4)*4+tier*5,36);
       const r=base*(n%2?.62:.98+value*.32);
       ring.push([480+Math.cos(theta)*r*1.39,222+Math.sin(theta)*r]);
     }
     ring.push(ring[0]);
     ctx.beginPath();trace(ctx,ring);ctx.closePath();
     fillPath(ctx,tier%2?'#12345f':'#381271',.30);
     luminous(ring,1.7+tier*.28,.72,tier%2?'#56f7e5':'#de8eff');
     for(let n=0;n<12;n++){
       const p=power((n%3)+tier*6,34), a=ring[n*2], b=ring[n*2+1];
       const inner=[480+(a[0]-480)*.61,222+(a[1]-222)*.61];
       drawLine([inner,b,a],n%2?'#2ba9fa':'#68f3ba',1.25+p*2,.50+p*.32);
     }
   }
   orb(480,222,10+bass*12,core,.90);
   break;
 }
 case 'aurora': {
   for(let i=0;i<85;i++){
     const [a,b,c]=dust[i];orb(a*960,b*332,.4+c*1.25,'#d7eaff',.18+c*.52);
   }
   ctx.save();ctx.globalCompositeOperation='screen';
   const curtains=[['#2c218b00','#4266de43','#7ff7f0bc'],['#055e6900','#10b78260','#5df4b4d9'],['#1a297300','#6335db40','#a784f967']];
   for(let layer=0;layer<3;layer++){
     const grid=[];
     for(let i=0;i<=86;i++){
       const x=i*960/86, band=power(i,87);
       const y=247+layer*29+Math.sin(i*.075+t*.56+layer*1.8)*55+Math.sin(i*.17-t*.53)*19-42*bass;
       grid.push([x,y,band]);
     }
     const wash=ctx.createLinearGradient(0,40+layer*18,0,356+layer*19);
     curtains[layer].forEach((color,i)=>wash.addColorStop([0,.57,1][i],color));
     ctx.beginPath();trace(ctx,grid.map(([x,y,p])=>[x,y-105-65*p]));
     for(let i=grid.length-1;i>=0;i--)ctx.lineTo(grid[i][0],grid[i][1]);
     ctx.closePath();fillPath(ctx,wash,.67+bass*.18);
     for(const [x,y,p] of grid){
       const fold=.4+.6*Math.sin(x*.044+t*.62+layer*1.6)**2;
       drawLine([[x,y-45-100*p],[x-8+bass*19,y]],wash,9+4*p,fold*(.17+p*.27));
     }
   }
   ctx.restore();
   break;
 }
 case 'vortex': {
   const x=480+Math.sin(t*.43)*18,y=219+Math.cos(t*.39)*12;
   for(let i=0;i<11;i++){
     const depth=(i/11+t*(.26+bass*.06))%1;
     const r=23+Math.pow(depth,1.62)*430, theta=t*.45+i*.67;
     const shift=Math.sin(theta)*depth*(19+36*bass), tone=i%2?'#5cdbff':'#f18dff';
     ctx.beginPath();ctx.ellipse(x+shift,y-shift*.3,r*1.12,r*.79,theta*.14,0,TAU);
     strokePath(ctx,tone,8*depth+1,.16+depth*.07);strokePath(ctx,tone,1.1+r*.006,.46+depth*.38);
     for(let j=0;j<20;j++){
       const [a,b,c]=dust[i*20+j], angle=a*TAU+theta, gap=r+(b-.5)*46;
       orb(x+shift+Math.cos(angle)*gap*1.12,y+Math.sin(angle)*gap*.79,1+c*2.7+high*1.2,tone,.28+depth*.64);
     }
   }
   const rays=6+Math.round(high*8);
   for(let i=0;i<rays;i++){
     const theta=i*2.3999+t*.64, from=71+power(i,rays)*30, to=392+power(i,rays)*79;
     luminous([[x+Math.cos(theta)*from,y+Math.sin(theta)*from],[x+Math.cos(theta)*to,y+Math.sin(theta)*to]],1.3,.28+high*.45,i%2?'#6bd9ff':'#ef9eff');
   }
   break;
 }
 case 'sand': {
   const dots=preview?300:dust.length;
   for(let layer=0;layer<3;layer++){
     ctx.beginPath();
     for(let i=layer;i<dots;i+=3){
       const [a,b,c]=dust[i], x=18+a*924, band=power(Math.floor(a*63),64);
       const phase=a*TAU*(2.15+high*.6)+t*1.8+layer*.52;
       const center=205+Math.sin(phase)*(31+band*67+52*bass)+Math.sin(a*24-t*.9)*27;
       const y=center+(b-.5)*(10+108*c*c)*(1+band*.57);
       const radius=.52+layer*.56+c*.84+band*.6;
       ctx.moveTo(x+radius,y);ctx.arc(x,y,radius,0,TAU);
     }
     fillPath(ctx,[accent,core,'#e19835'][layer],[.58,.85,.66][layer]);
   }
   break;
 }
 case 'butter': {
   if(!preview&&paintButterchurn(ctx,input,strength))break;
   paintFluid(ctx,t,bass,high,power);
   break;
 }
 case 'spectrogram': {
   paintSpectrogram(ctx,t,bass,power,preview);
   break;
 }
 case 'synthetic': {
   drawLine([[22,218],[938,218]],'#a9b5ff',1,.26);
   for(let channel=0;channel<3;channel++){
     const points=Array.from({length:136},(_,i)=>{
       const u=i/135, band=power((i+channel*13)%136,136), env=Math.pow(Math.sin(Math.PI*u),.55);
       const phase=u*(23+channel*11+8*high)-t*(4+channel*1.8)+channel*1.45;
       const voice=input?sample(input.wave,(i+channel*11)%136,136):Math.sin(phase*1.47);
       const y=(Math.sin(phase)*(15+73*band+34*bass)+voice*(22+74*bass))*env;
       return [22+916*u,220+channel*16+y];
     });
     luminous(points,3.8-channel*.5,.92,['#64f8ff','#fc78fa','#9f8bff'][channel]);
   }
 }
 }
}
function paintFluid(ctx,t,bass,high,power){
 if(!fluid){
   const canvas=document.createElement('canvas');canvas.width=144;canvas.height=81;
   const texture=canvas.getContext('2d',{alpha:false});
   fluid={canvas,texture,pixels:texture.createImageData(canvas.width,canvas.height),columns:new Float32Array(canvas.width)};
 }
 const {canvas,texture,pixels,columns}=fluid;
 const {width,height}=canvas;
 for(let i=0;i<width;i++)columns[i]=power(i,width);
 for(let j=0;j<height;j++){
   const y=j/(height-1)*2-1;
   for(let i=0;i<width;i++){
     const x=i/(width-1)*2-1,frequency=columns[i];
     const swirl=Math.sin(x*5.2-y*3.4+t*.63)*(.43+bass*.66);
     const fold=y+swirl+Math.sin(11*x+4*y-t*.57)*(.17+.37*frequency);
     const value=Math.sin(fold*8+t*.59)+Math.cos(x*7-y*4.3+fold*2+t*.33);
     const phase=(value*.66+high*.44+x*.12)*TAU;
     const shine=.12+.88*Math.pow(.50+.50*Math.sin(value*10+fold*2),1.6);
     const off=(j*width+i)*4;
     pixels.data[off]=shine*(130+124*Math.cos(phase));
     pixels.data[off+1]=shine*(128+126*Math.cos(phase+2.10));
     pixels.data[off+2]=shine*(145+109*Math.cos(phase+4.18));
     pixels.data[off+3]=255;
   }
 }
 texture.putImageData(pixels,0,0);
 ctx.globalAlpha=.78;ctx.drawImage(canvas,0,0,960,540);
}
function paintSpectrogram(ctx,t,bass,power,preview){
 let state=spectra.get(ctx);
 if(!state||t<state.last){
   const canvas=document.createElement('canvas');canvas.width=64;canvas.height=70;
   const tiny=canvas.getContext('2d');
   state={canvas,tiny,row:tiny.createImageData(64,1),cursor:0,last:-1};
   spectra.set(ctx,state);
 }
 const {canvas,tiny,row}=state;
 const addRow=(phase)=>{
   for(let i=0;i<64;i++){
     const magnitude=preview?(.15+.80*power(i,64))*(.5+.5*Math.sin(phase+i*.073)**2):power(i,64);
     const [r,g,b]=spectralColors[Math.round(clamp(magnitude,0,1)*63)];
     const off=i*4;row.data[off]=r;row.data[off+1]=g;row.data[off+2]=b;row.data[off+3]=255;
   }
   tiny.putImageData(row,0,state.cursor);state.cursor=(state.cursor+1)%canvas.height;
 };
 if(preview&&state.last<0){for(let i=0;i<canvas.height;i++)addRow(i*.14);state.last=t;}
 else if(t-state.last>=.032){addRow(t);state.last=t;}
 const x=479,y=87,w=414,h=247,remainder=canvas.height-state.cursor, part=remainder*h/canvas.height;
 ctx.globalAlpha=.92;ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#07091e';ctx.fillRect(x,y,w,h);
 ctx.drawImage(canvas,0,state.cursor,64,remainder,x,y,w,part);
 if(state.cursor)ctx.drawImage(canvas,0,0,64,state.cursor,x,y+part,w,h-part);
 ctx.imageSmoothingEnabled=true;
 ctx.beginPath();ctx.rect(x,y,w,h);strokePath(ctx,'#80ddff',2,.70);
 for(let s=0;s<4;s++){
   for(let i=0;i<26;i++){
     const value=power(i+s*2,30), x0=78+i*12+s*13,y0=324-s*24;
     const height=6+value*(152+s*4)+bass*10;
     ctx.globalAlpha=.48+s*.15;
     ctx.fillStyle=`hsl(${270-i*3.1} 96% ${64-i*.32}%)`;
     ctx.fillRect(x0,y0-height,8,height);
     ctx.fillStyle='#d5faff';ctx.fillRect(x0,y0-height,8,2.4);
   }
 }
}

const backgrounds = [
  ["Lounge raï", assetUrl("backgrounds/background-1.jpg")],
  ["Salon d’Oran", assetUrl("backgrounds/background-2.jpg")],
  ["Ville de nuit", assetUrl("backgrounds/background-3.jpg")],
  ["Scène rouge", assetUrl("backgrounds/background-4.jpg")],
  ["Zellige émeraude", assetUrl("backgrounds/background-5.jpg")],
  ["Club ultraviolet", assetUrl("backgrounds/background-6.jpg")]
];
let current=0, strength=.9, popup, ctx, scheduler, nextBeat, started;
const by=id=>document.getElementById(id);
const modes=by('modes'), shell=by('stage'), stage=by('projectionFrame'), audio=by('audio'), status=by('status');
modes.innerHTML=scenes.map((s,i)=>`<button class="mode" data-mode="${i}" type="button" aria-pressed="false"><span class="thumb" aria-hidden="true"><canvas width="256" height="144"></canvas></span><span><strong>${s.name}</strong><small>${s.kind}</small></span><kbd>${s.key.toUpperCase()}</kbd></button>`).join('');
const choices=[...modes.querySelectorAll('button')];
const config={title:'Effects chicha',subtitle:'',font:'auto',zoom:1,background:0};
try{Object.assign(config,JSON.parse(localStorage.getItem('effects-chicha.design.v2'))||{})}catch{}
const backdrops=by('backdrops');
const backgroundStorageKey='effects-chicha.custom-background.v1';
let customBackground='';
try{customBackground=localStorage.getItem(backgroundStorageKey)||'';}catch{}
const styleTag=document.createElement('style');styleTag.textContent=fontCSS;document.head.append(styleTag);
backdrops.innerHTML=backgrounds.map(([name,url])=>`<button class="background" type="button" aria-pressed="false"><span style="background-image:url(${url})"></span>${name}</button>`).join('');
const backdropButtons=[...backdrops.querySelectorAll('button')];
function saveConfig(){
 try{localStorage.setItem('effects-chicha.design.v2',JSON.stringify(config));}catch{}
}
function setBackground(selection){
 const personal=selection==='custom'&&customBackground;
 config.background=personal?'custom':backgrounds[selection]?selection:0;
 const url=personal?customBackground:backgrounds[config.background][1];
 stage.style.backgroundImage=`url("${url}")`;
 backdropButtons.forEach((button,j)=>button.setAttribute('aria-pressed',j===config.background));
 const projection=popup&&!popup.closed&&popup.document.querySelector('main .projection-frame');
 if(projection)projection.style.backgroundImage=`url("${url}")`;
 saveConfig();
}
backdropButtons.forEach((button,i)=>button.onclick=()=>{
 setBackground(i);by('backgroundStatus').textContent='';
});
setBackground(config.background);

const font=by('font');
font.innerHTML=Object.entries(fonts).map(([id,f])=>`<option value="${id}">${f.label}</option>`).join('');
const settings={titleText:'title',subtitleText:'subtitle',font:'font',zoom:'zoom',titleColor:'color'};
for(const [id,key] of Object.entries(settings)){
 const field=by(id);
 if(key==='zoom')field.value=config.zoom*100;
 else if(config[key]!==undefined)field.value=config[key];
 field.oninput=()=>{
  config[key]=key==='zoom'?+field.value/100:field.value;
  by('textSize').value=Math.round(config.zoom*100)+' %';
  try{localStorage.setItem('effects-chicha.design.v2',JSON.stringify(config))}catch{}
 };
}
by('textSize').value=Math.round(config.zoom*100)+' %';
const audioStatus=by('inputStatus'), source=by('source'), capture=by('capture');
const host = chrome.webview;
const screen = by('screen');
const theme = by('theme');
function setTheme(light){
 document.documentElement.dataset.theme=light?'light':'dark';
 theme.textContent=light?'Mode sombre':'Mode clair';
 theme.setAttribute('aria-pressed',String(light));
 try{localStorage.setItem('effects-chicha.operator.theme',light?'light':'dark')}catch{}
 send('theme',light?'light':'dark');
}
theme.onclick=()=>setTheme(document.documentElement.dataset.theme!=='light');
let liveFrame, activeInput=false, waiting=false, inputRequest=0, demoRequest=0, demoPending=false;
const send=(type,id='')=>host.postMessage({type,id});
async function stopDemo(){
 demoRequest++;demoPending=false;
 if(scheduler){clearInterval(scheduler);scheduler=null;receiveSignal(null);}
 const session=ctx;ctx=null;demoAnalyser=null;
 audio.textContent='Écouter le rythme de démo'; audio.setAttribute('aria-pressed','false');
 if(session&&session.state!=='closed')await session.close().catch(()=>{});
}
function releaseInput(message){
 inputRequest++;
 send('stop');
 receiveSignal(null);activeInput=waiting=false;
 by('meter').value=0;
 capture.textContent='Activer l’entrée';
 if(message)audioStatus.textContent=message;
}
async function startInput(){
 const request=++inputRequest;
 const selected=source.value;
 waiting=true;capture.textContent='Annuler';
 await stopDemo().catch(()=>{});
 if(request===inputRequest)send('capture',selected);
}
capture.onclick=()=>activeInput||waiting?releaseInput('Capture arrêtée.'):startInput();
source.onchange=()=>{if(activeInput||waiting)startInput();};
by('refresh').onclick=()=>send('devices');
by('refreshScreens').onclick=()=>send('screens');
by('extendScreens').onclick=()=>send('extend');
screen.onchange=()=>{send('screen',screen.value);loadFrame();};
host.addEventListener('message',({data:msg})=>{
 switch(msg.type){
  case 'devices': {
   const previous=source.value;
   source.replaceChildren(new Option('Entrée Windows par défaut','in:'),new Option('Sortie Windows par défaut','out:'));
   const groupIn=document.createElement('optgroup');groupIn.label='Entrées · micro, ligne et USB';
   const groupOut=document.createElement('optgroup');groupOut.label='Sorties · son joué par le PC';
   for(const device of msg.sources)(device.output?groupOut:groupIn).append(new Option(device.label,device.id));
   source.append(groupIn,groupOut);
   if([...source.options].some(o=>o.value===previous))source.value=previous;
   break;
  }
  case 'screens': {
   const options=msg.screens.map(d=>new Option(d.label,d.id));
   const automatic=options.find(option=>option.value===msg.preferred);
   options.unshift(new Option(automatic?`Auto · ${automatic.text}`:'Écran externe automatique',''));
   if(msg.missing){
    const missing=new Option('Écran déconnecté',msg.missing);
    missing.disabled=true;
    options.unshift(missing);
   }
   screen.replaceChildren(...options);
   screen.value=msg.chosen||msg.missing||'';
   screen.dataset.target=msg.preferred||'';
   screen.disabled=!msg.screens.length&&!msg.missing;
   by('pop').disabled=!msg.preferred;
   by('extendScreens').hidden=!!msg.preferred;
   by('screenHint').textContent=msg.hint;
   loadFrame();
   startVisualLoop();
   break;
  }
  case 'capture-state':
   activeInput=msg.active;waiting=false;
   receiveSignal(null);by('meter').value=0;
   capture.textContent=activeInput?'Arrêter la capture':'Activer l’entrée';
   audioStatus.textContent=msg.message;
   break;
  case 'notice':status.textContent=msg.message;break;
  case 'frame':
   if(activeInput&&msg.audio){receiveSignal(msg.audio);by('meter').value=msg.audio.level;}
   break;
 }
});
function select(i){
 current=i;
 choices.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 document.documentElement.style.setProperty('--accent',scenes[i].colors[1]);
 by('active').textContent=scenes[i].name;
 by('details').textContent=scenes[i].note;
}
choices.forEach((b,i)=>b.onclick=()=>select(i));
by('level').oninput=e=>{strength=+e.target.value/100;by('value').value=e.target.value+' %'};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||e.target.isContentEditable)return;
 const index=scenes.findIndex(scene=>scene.key===e.key.toLowerCase());
 if(index>=0)select(index);
});
by('full').onclick=async()=>{try{await shell.requestFullscreen()}catch{status.textContent='Ce navigateur ne permet pas le plein écran ici.'}};
by('pop').onclick=()=>{
 if(popup&&!popup.closed){popup.focus();return;}
 popup=window.open('','effects_chicha_projection','popup=yes,width=960,height=540');
 if(!popup){status.textContent='Le navigateur a bloqué la fenêtre HDMI. Autorise les fenêtres contextuelles pour essayer.';return;}
 popup.document.write('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Effects chicha · Projection</title><style>body{margin:0;background:#050509;display:grid;place-items:center;min-height:100vh}main{width:100vw;height:100vh;display:grid;place-items:center;position:relative}svg{width:100%;height:100%}main .announcement-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}button{position:fixed;right:14px;bottom:14px;background:#1d1d2c;color:white;border:1px solid #646476;border-radius:5px;padding:9px}body:fullscreen button{display:none}</style><main class="projection-shell"><div class="projection-frame"></div></main></html>');
 popup.document.close();
 const typeStyle=popup.document.createElement('style');typeStyle.textContent=fontCSS+by('calibration-css').textContent;popup.document.head.append(typeStyle);
 setBackground(config.background);applyFrame();
 const projection=popup;
 projection.document.addEventListener('visibilitychange',startVisualLoop);
 projection.addEventListener('pagehide',()=>{
  if(popup===projection){popup=null;startVisualLoop();if(announcing)scheduleSlide();}
 });
 startVisualLoop();
 popup.document.addEventListener('keydown',e=>{if(e.key==='Escape')popup.close();});
 if(announcing){paintAnnouncement();scheduleSlide();}
 status.textContent='Fenêtre de projection ouverte. Le visuel change ici et sur le deuxième écran.';
};
function hit(time,amp,startFreq,endFreq,length,shape='sine'){
 const osc=ctx.createOscillator(), gain=ctx.createGain();
 osc.type=shape;
 osc.frequency.setValueAtTime(startFreq,time);
 osc.frequency.exponentialRampToValueAtTime(endFreq,time+length*.85);
 gain.gain.setValueAtTime(.001,time);
 gain.gain.linearRampToValueAtTime(amp,time+.008);
 gain.gain.exponentialRampToValueAtTime(.001,time+length);
 osc.connect(gain);gain.connect(demoAnalyser);
 osc.start(time);osc.stop(time+length+.02);
}
function scheduleDemoBeats(){
 if(!scheduler||!ctx)return;
 const now=ctx.currentTime;
 if(nextBeat<now-.2)nextBeat=now+.04;
 while(nextBeat<now+.12){
   const mode=scenes[current].id;
   if(mode==='amethyst'){
     hit(nextBeat,.26,83,47,.27);hit(nextBeat+.11,.06,110,66,.21,'triangle');
   }else if(mode==='pulsar'){
     hit(nextBeat,.09,690,440,.085,'triangle');hit(nextBeat+.15,.07,960,760,.12);
   }else{
     hit(nextBeat,.42,95,43,.23);hit(nextBeat+.25,.055,785,543,.055,'triangle');
   }
   nextBeat+=.5;
 }
}
audio.onclick=async()=>{
 if(scheduler||demoPending){await stopDemo();return;}
 if(activeInput||waiting)releaseInput('Mode démo actif.');
 const request=++demoRequest;
 demoPending=true;
 try{
   ctx=new AudioContext();prepareDemoInput();await ctx.resume();
   if(request!==demoRequest)return;
   demoPending=false;nextBeat=ctx.currentTime+.04;
   scheduler=setInterval(scheduleDemoBeats,25);scheduleDemoBeats();
   audio.textContent='Couper le rythme';audio.setAttribute('aria-pressed','true');
 }catch{
   if(request===demoRequest){await stopDemo();status.textContent='Le son de démo est indisponible.';}
 }
};

const announcementFiles=by('announcementFiles'), announcementToggle=by('announcementToggle');
const announcementQueue=by('announcementQueue'), announcementState=by('announcementState');
const slides=[];
let announcing=false, slideIndex=0, slideStart=0, slideTimer;
const duration=value=>clamp(Number(value)||5,1,300);
function drawQueue(){
 announcementQueue.replaceChildren(...slides.map((slide,index)=>{
  const row=document.createElement('li');
  const img=document.createElement('img');img.src=slide.url;img.alt='';
  const name=document.createElement('span');name.textContent=slide.name;name.title=slide.name;
  const label=document.createElement('label');
  const seconds=document.createElement('input');seconds.type='number';seconds.min=1;seconds.max=300;seconds.step=1;seconds.value=slide.seconds;
  seconds.setAttribute('aria-label','Durée en secondes, '+slide.name);
  seconds.onchange=()=>{slide.seconds=duration(seconds.value);seconds.value=slide.seconds;if(announcing)advanceAnnouncements();};
  label.append(seconds,'s');
  const remove=document.createElement('button');remove.type='button';remove.textContent='Retirer';
  remove.setAttribute('aria-label','Retirer '+slide.name);
  remove.onclick=()=>{
   const wasVisible=announcing&&slideIndex===index;
   slides.splice(index,1);
   if(index<slideIndex)slideIndex--;
   if(slideIndex>=slides.length)slideIndex=0;
   drawQueue();
   if(!slides.length)endAnnouncements();
   else if(wasVisible){slideStart=performance.now();paintAnnouncement();scheduleSlide();}
   URL.revokeObjectURL(slide.url);
  };
  row.append(img,name,label,remove);
  return row;
 }));
 announcementToggle.disabled=!slides.length;
}
function makeSlide(file){
 const url=URL.createObjectURL(file);
 const img=new Image();
 img.src=url;
 return img.decode().then(()=>({name:file.name,url,seconds:5}),()=>{URL.revokeObjectURL(url);return null;});
}
announcementFiles.onchange=async()=>{
 const files=[...announcementFiles.files];
 if(!files.length)return;
 announcementFiles.disabled=true;
 try{
  const pictures=await Promise.all(files.map(makeSlide));
  const usable=pictures.filter(Boolean);
  slides.push(...usable);drawQueue();
  if(!announcing){
   announcementState.textContent=slides.length?`${slides.length} photo(s) prête(s) à diffuser.`:'Aucune photo lisible.';
  }
  if(usable.length!==files.length)announcementState.textContent+=' Certaines images n’ont pas pu être ouvertes.';
 }finally{announcementFiles.value='';announcementFiles.disabled=false;}
};
function putPhoto(target,slide){
 if(target.dataset.slide===slide.url)return;
 const image=target.ownerDocument.createElement('img');
 image.className='announcement-photo';image.alt=slide.name;image.src=slide.url;
 target.replaceChildren(image);target.dataset.slide=slide.url;
}
function paintAnnouncement(){
 const slide=slides[slideIndex];
 if(!announcing||!slide)return;
 stage.classList.add('announcing');putPhoto(stage,slide);
 const projection=popup&&!popup.closed&&popup.document.querySelector('main .projection-frame');
 if(projection)putPhoto(projection,slide);
 announcementState.textContent=`En cours · ${slideIndex+1} / ${slides.length} · ${slide.name}`;
}
function clearSlideTimer(){
 if(slideTimer){slideTimer.host.clearTimeout(slideTimer.id);slideTimer=null;}
}
function scheduleSlide(){
 clearSlideTimer();
 if(!announcing)return;
 const host=popup&&!popup.closed?popup:window;
 const wait=Math.max(16,slideStart+slides[slideIndex].seconds*1000-performance.now());
 slideTimer={host,id:host.setTimeout(advanceAnnouncements,wait)};
}
function advanceAnnouncements(){
 if(!announcing||!slides.length)return;
 const now=performance.now();
 if(now>=slideStart+slides[slideIndex].seconds*1000){
  slideIndex=(slideIndex+1)%slides.length;slideStart=now;paintAnnouncement();
 }
 scheduleSlide();
}
function endAnnouncements(){
 if(!announcing){if(!slides.length)announcementState.textContent='Importe une ou plusieurs photos.';return;}
 announcing=false;clearSlideTimer();
 delete stage.dataset.slide;stage.classList.remove('announcing');
 const projection=popup&&!popup.closed&&popup.document.querySelector('main .projection-frame');
 if(projection)delete projection.dataset.slide;
 announcementToggle.textContent='Activer les annonces';announcementToggle.setAttribute('aria-pressed','false');
 announcementState.textContent=slides.length?'Annonces coupées. Le visuel sonore est de retour.':'Visuel sonore rétabli. Importe des photos pour préparer une annonce.';
 renderVisual(performance.now());
}
announcementToggle.onclick=()=>{
 if(announcing){endAnnouncements();return;}
 if(!slides.length)return;
 announcing=true;slideIndex=0;slideStart=performance.now();
 announcementToggle.textContent='Désactiver les annonces';announcementToggle.setAttribute('aria-pressed','true');
 paintAnnouncement();scheduleSlide();
};
window.addEventListener('pagehide',()=>{
 clearSlideTimer();
 if(popup&&!popup.closed)popup.close();
 slides.forEach(slide=>URL.revokeObjectURL(slide.url));
});
const renderedSignal={wave:new Float32Array(224),bands:new Float32Array(64),energy:0,impact:0,bass:0,highs:0};
let lastSignalTime=0, signalBass=0, signalLevel=0, pendingImpact=0;
let animationHost, animationHandle, nextPaint=0, previousPaint=0;
let lastAudible=-Infinity, motionTime=0, idleSignature='';
const surfaces=new WeakMap();
let demoAnalyser,demoWave,demoBins,demoSample;
function prepareDemoInput(){
 if(demoAnalyser)return;
 demoAnalyser=ctx.createAnalyser();
 demoAnalyser.fftSize=2048;demoAnalyser.smoothingTimeConstant=.08;
 demoAnalyser.connect(ctx.destination);
 demoWave=new Float32Array(demoAnalyser.fftSize);
 demoBins=new Uint8Array(demoAnalyser.frequencyBinCount);
 demoSample={wave:demoWave.subarray(demoWave.length-1024),bands:new Float32Array(64),energy:0,level:0};
}
function readDemoInput(){
 demoAnalyser.getFloatTimeDomainData(demoWave);
 demoAnalyser.getByteFrequencyData(demoBins);
 let squares=0;
 for(const point of demoSample.wave)squares+=point*point;
 demoSample.level=clamp(Math.sqrt(squares/demoSample.wave.length)*3,0,1);
 const hz=ctx.sampleRate/demoAnalyser.fftSize;
 for(let i=0;i<64;i++){
   const first=Math.max(1,Math.floor(35*Math.pow(420,i/64)/hz));
   const last=Math.min(demoBins.length,Math.max(first+1,Math.ceil(35*Math.pow(420,(i+1)/64)/hz)));
   let peak=0;
   for(let j=first;j<last;j++)peak=Math.max(peak,demoBins[j]);
   demoSample.bands[i]=peak/255;
 }
 demoSample.energy=clamp(Math.max(demoSample.level,mean(demoSample.bands,0,15)*.85),0,1);
 return demoSample;
}
const mean=(values,start,end)=>{
 let total=0;
 for(let i=start;i<end;i++)total+=values[i]||0;
 return total/(end-start);
};
function receiveSignal(sample){
 if(!sample){
   liveFrame=null;lastSignalTime=0;signalBass=signalLevel=pendingImpact=0;
   lastAudible=-Infinity;
   renderedSignal.wave.fill(0);renderedSignal.bands.fill(0);
   renderedSignal.energy=renderedSignal.impact=renderedSignal.bass=renderedSignal.highs=0;
   return;
 }
 liveFrame=sample;
 lastSignalTime=performance.now();
 const bass=mean(sample.bands,0,15), level=sample.level;
 const hold=scheduler?245:155;
 const threshold=lastSignalTime-lastAudible<hold?.003:.006;
 if(level>=threshold)lastAudible=lastSignalTime;
 const onset=clamp(Math.max(0,bass-signalBass)*4+Math.max(0,level-signalLevel)*2,0,1.3);
 pendingImpact=Math.max(pendingImpact,onset);
 signalBass=bass;signalLevel=level;
}
function animatedSignal(ms,elapsed){
 const sample=ms-lastSignalTime<180?liveFrame:null;
 const approach=(current,next,rise,fall)=>current+(next-current)*(1-Math.exp(-elapsed/(next>current?rise:fall)));
 const output=renderedSignal;
 output.rawWave=sample?.wave;
 output.energy=approach(output.energy,sample?.energy||0,14,92);
 output.bass=approach(output.bass,sample?signalBass:0,12,100);
 output.highs=approach(output.highs,sample?mean(sample.bands,36,64):0,13,82);
 output.impact=Math.max(pendingImpact,output.impact*Math.exp(-elapsed/105));
 pendingImpact=0;
 const attack=1-Math.exp(-elapsed/13), release=1-Math.exp(-elapsed/85);
 for(let i=0;i<output.bands.length;i++){
   const next=sample?.bands[i]||0;
   output.bands[i]+=(next-output.bands[i])*(next>output.bands[i]?attack:release);
 }
 const waveBlend=1-Math.exp(-elapsed/11);
 for(let i=0;i<output.wave.length;i++){
   const next=sample?.wave[Math.floor(i*sample.wave.length/output.wave.length)]||0;
   output.wave[i]+=(next-output.wave[i])*waveBlend;
 }
 return output;
}
function surface(element){
 let drawing=surfaces.get(element);
 if(!drawing){
   const canvas=element.ownerDocument.createElement('canvas');
   canvas.setAttribute('aria-hidden','true');
   drawing={canvas,context:canvas.getContext('2d')};
   surfaces.set(element,drawing);
 }
 if(drawing.canvas.parentNode!==element)element.replaceChildren(drawing.canvas);
 return drawing;
}
function sizeSurface(drawing,width,height){
 if(drawing.canvas.width===width&&drawing.canvas.height===height)return;
 drawing.canvas.width=width;drawing.canvas.height=height;
 inkCache.delete(drawing.context);
}
function renderVisual(ms){
 if(scheduler)scheduleDemoBeats();
 if(announcing)return;
 const elapsed=previousPaint?clamp(ms-previousPaint,1,80):16.7;
 previousPaint=ms;
 if(scheduler&&demoAnalyser)receiveSignal(readDemoInput());
 const audible=Boolean((activeInput||scheduler)&&ms-lastAudible<(scheduler?245:155));
 const input=audible?animatedSignal(ms,elapsed):undefined;
 if(audible)motionTime+=elapsed/1000;
 const target=popup&&!popup.closed&&popup.document.querySelector('main .projection-frame');
 const width=target?.clientWidth||stage.clientWidth;
 const height=target?.clientHeight||stage.clientHeight;
 const scale=(target?.ownerDocument.defaultView||window).devicePixelRatio||1;
 const pixels=Math.round(clamp(Math.max(width,height*16/9)*scale,480,1920)/32)*32;
 const lines=pixels*9/16;
 const idleKey=audible?'':[current,pixels,target?'projection':'preview',JSON.stringify(config)].join('|');
 if(idleKey&&idleSignature===idleKey&&stage.firstElementChild?.tagName==='CANVAS'
    &&(!target||target.firstElementChild?.tagName==='CANVAS'))return;
 idleSignature=idleKey;
 const drawing=surface(stage);
 sizeSurface(drawing,pixels,lines);
 drawing.context.setTransform(pixels/960,0,0,lines/540,0,0);
 textHitboxes=paintEffect(drawing.context,current,motionTime,strength,{...config,lounge:true,input,idle:!audible});
 drawing.canvas.dataset.mode=current;
 drawing.canvas.dataset.audio=audible?'active':'silent';
 if(target){
   const output=surface(target);
   sizeSurface(output,pixels,lines);
   output.context.globalCompositeOperation='copy';
   output.context.drawImage(drawing.canvas,0,0);
 }
}
function startVisualLoop(){
 const owner=popup&&!popup.closed&&!popup.document.hidden?popup:window;
 if(animationHandle&&animationHost===owner)return;
 if(animationHandle&&!animationHost.closed)animationHost.cancelAnimationFrame(animationHandle);
 animationHost=owner;
 animationHandle=owner.requestAnimationFrame(paintFrame);
}
function paintFrame(){
 animationHandle=0;
 const now=performance.now();
 if(now>=nextPaint-1){
   nextPaint=Math.max(nextPaint+1000/60,now);
   renderVisual(now);
 }
 startVisualLoop();
}
function drawThumbnails(){
 choices.forEach((button,i)=>{
   const canvas=button.querySelector('canvas'), context=canvas.getContext('2d');
   context.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
   paintEffect(context,i,.024+i*.003,1.08,{preview:true});
 });
}

const edges=[['top','Haut'],['right','Droite'],['bottom','Bas'],['left','Gauche']];
const baseFrame={top:0,right:0,bottom:0,left:0,ratio:false,crop:false};
let frame={...baseFrame}, gridOn=false;
by('edges').innerHTML=edges.map(([id,name])=>`<label for="edge-${id}">${name}<output id="out-${id}">0 %</output><input id="edge-${id}" type="range" min="0" max="18" step=".25" value="0"></label>`).join('');
const frameKey=()=> 'effects-chicha.frame.v1.'+(screen.value||screen.dataset.target||'auto');
function loadFrame(){
 let stored={};
 try{stored=JSON.parse(localStorage.getItem(frameKey()))||{}}catch{}
 frame={...baseFrame,ratio:!!stored.ratio,crop:!!stored.crop};
 edges.forEach(([id])=>{frame[id]=clamp(Number(stored[id])||0,0,18);});
 updateFrameControls();applyFrame();
}
function updateFrameControls(){
 for(const [id] of edges){by('edge-'+id).value=frame[id];by('out-'+id).textContent=frame[id]+' %';}
 by('keepRatio').checked=frame.ratio;
 by('cropPhotos').checked=frame.crop;
}
function applyFrame(){
 const target=popup&&!popup.closed&&popup.document.querySelector('main .projection-frame');
 for(const el of [stage,target].filter(Boolean)){
  el.style.inset=edges.map(([edge])=>frame[edge]+'%').join(' ');
  el.classList.toggle('calibration-test',gridOn);
  el.classList.toggle('crop-photos',frame.crop);
  el.classList.toggle('keep-proportions',frame.ratio);
 }
}
function persistFrame(){
 try{localStorage.setItem(frameKey(),JSON.stringify(frame))}catch{}
 updateFrameControls();applyFrame();
}
for(const [id] of edges)by('edge-'+id).oninput=e=>{frame[id]=clamp(+e.target.value,0,18);persistFrame();};
by('keepRatio').onchange=e=>{frame.ratio=e.target.checked;persistFrame();};
by('cropPhotos').onchange=e=>{frame.crop=e.target.checked;persistFrame();};
by('resetFrame').onclick=()=>{frame={...baseFrame};persistFrame();};
function toggleGrid(flag){
 gridOn=flag;applyFrame();
 by('gridButton').textContent=gridOn?'Masquer la mire':'Afficher la mire';
 by('gridButton').setAttribute('aria-pressed',String(gridOn));
}
by('gridButton').onclick=()=>toggleGrid(!gridOn);
by('calibrate').onclick=()=>{
 const panel=by('calibrationPanel');panel.hidden=!panel.hidden;
 by('calibrate').setAttribute('aria-expanded',String(!panel.hidden));
 if(panel.hidden)toggleGrid(false);
};
loadFrame();
const backgroundFile=by('backgroundFile'), browseBackground=by('browseBackground');
const backgroundStatus=by('backgroundStatus');
browseBackground.onclick=()=>backgroundFile.click();
backgroundFile.onchange=async()=>{
 const imageFile=backgroundFile.files[0];backgroundFile.value='';
 if(!imageFile)return;
 browseBackground.disabled=true;
 const fileUrl=URL.createObjectURL(imageFile);
 try{
   const image=new Image();image.src=fileUrl;await image.decode();
   const canvas=document.createElement('canvas');
   const ratio=Math.min(1,2560/Math.max(image.naturalWidth,image.naturalHeight));
   canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
   canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
   const drawing=canvas.getContext('2d',{alpha:false});
   drawing.drawImage(image,0,0,canvas.width,canvas.height);
   customBackground=canvas.toDataURL('image/jpeg',.88);
   try{
     localStorage.setItem(backgroundStorageKey,customBackground);
     backgroundStatus.textContent='Photo personnelle appliquée.';
   }catch{
     try{localStorage.removeItem(backgroundStorageKey);}catch{}
     backgroundStatus.textContent='Photo appliquée pour cette session.';
   }
   setBackground('custom');
 }catch{backgroundStatus.textContent='La photo ne peut pas être ouverte.';}
 finally{URL.revokeObjectURL(fileUrl);browseBackground.disabled=false;}
};

let textHitboxes=[], textDrag;
const resetText=by('resetText');
function canvasPoint(event,canvas){
 const rect=canvas.getBoundingClientRect();
 let width=rect.width,height=rect.height,left=rect.left,top=rect.top;
 if(frame.ratio){
   const scale=Math.min(width/960,height/540);
   left+=(width-960*scale)/2;top+=(height-540*scale)/2;width=960*scale;height=540*scale;
 }
 return {x:(event.clientX-left)*960/width,y:(event.clientY-top)*540/height};
}
function textAt(point){
 return textHitboxes.slice().reverse().find(box=>point.x>=box.left-9&&point.x<=box.right+9
   &&point.y>=box.top-7&&point.y<=box.bottom+7);
}
function previewCanvas(){return stage.querySelector('canvas');}
function finishDrag(event){
 if(textDrag?.pointer!==event.pointerId)return;
 textDrag=null;stage.classList.remove('dragging-text');
 saveConfig();
}
stage.addEventListener('pointerdown',event=>{
 const canvas=previewCanvas();
 if(announcing||!canvas||event.button!==0)return;
 const point=canvasPoint(event,canvas), box=textAt(point);
 if(!box)return;
 textDrag={pointer:event.pointerId,key:box.key,dx:point.x-box.x,dy:point.y-box.y};
 stage.setPointerCapture(event.pointerId);stage.classList.add('dragging-text');
 event.preventDefault();
});
stage.addEventListener('pointermove',event=>{
 const canvas=previewCanvas();
 if(announcing||!canvas)return;
 const point=canvasPoint(event,canvas);
 if(textDrag?.pointer===event.pointerId){
   config[textDrag.key]={x:clamp(point.x-textDrag.dx,0,960),y:clamp(point.y-textDrag.dy,0,540)};
   resetText.disabled=false;
 }else{
   stage.classList.toggle('movable-text',Boolean(textAt(point)));
 }
});
stage.addEventListener('pointerleave',()=>stage.classList.remove('movable-text'));
for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,finishDrag);
resetText.onclick=()=>{
 delete config.titlePosition;delete config.subtitlePosition;saveConfig();resetText.disabled=true;
};
resetText.disabled=!config.titlePosition&&!config.subtitlePosition;

drawThumbnails();
Promise.all(Object.values(displayFonts).map(f=>document.fonts.load(`${f.weight||400} 14px "${f.name}"`).catch(()=>{}))).then(()=>{drawThumbnails();idleSignature='';});
select(0);startVisualLoop();send('ready');
by('pop').disabled=true;
document.addEventListener('visibilitychange',startVisualLoop);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&popup&&!popup.closed)popup.close();});
let light=false;
try{light=localStorage.getItem('effects-chicha.operator.theme')==='light'}catch{}
setTheme(light);
