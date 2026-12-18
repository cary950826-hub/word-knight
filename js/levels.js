// ---------- level chunks (12 rows each, bottom-aligned) ----------
const ROWS=14;
function C(rows,extra){ // pad to 12 rows
  const w=rows[rows.length-1].length;rows=rows.slice();
  for(const r of rows)if(r.length!==w)throw new Error("chunk width mismatch: "+rows.join("|"));
  while(rows.length<ROWS)rows.unshift(".".repeat(w));
  return Object.assign({rows,tips:[]},extra||{});
}
const G3=(w)=>["#".repeat(w),"#".repeat(w),"#".repeat(w)];
const CH={
 start:(tip)=>C(["..........",".P........",...G3(10)],{tips:tip?[{x:2,text:tip}]:[]}),
 flat:(w=8,coins=true,en="",tip)=>{const r1=".".repeat(w).split(""),r8=".".repeat(w).split("");
   if(coins)for(let i=2;i<w-2;i+=2)r1[i]="C";
   [...en].forEach((e,i)=>{r8[Math.min(w-1,Math.floor(w*(i+1)/(en.length+1)))]=e});
   return C([r1.join(""),".".repeat(w),r8.join(""),...G3(w)],{tips:tip?[{x:1,text:tip}]:[]})},
 gap3:()=>C(["...CC...","........","........","........","##...###","##...###","##...###"]),
 gap5:()=>C(["....CCC....","...........","...........","...........","...........","###.....###","###.....###","###.....###"]),
 stairs:(en="")=>C(["..........C...","..............",".........####.","......C..####.",".....###.####.",".....###.####"+(en?en[0]:".") ,...G3(14)]),
 platforms:(en="")=>C([".......CC.......","......====......","................","..===......===..","......."+(en||".")+"........","###..........###","###..........###","###..........###"]),
 spikes:()=>C([".....CCCC.....","..............","....======....","...^^^^^^^^...",...G3(14)]),
 wall:(tip)=>C(["....CCC...","..........","....###...","....###...","....###...","....###...",...G3(10)],{tips:tip?[{x:0,text:tip}]:[]}),
 gate:()=>{const r=[];for(let i=0;i<9;i++)r.push("....G...");return C([...r,...G3(8)])},
 checkpoint:()=>C(["......","..K...",...G3(6)]),
 spell:()=>C([
  "..l..l..l..l..............",
  "..........................",
  "..........................",
  ".l..l..l..l..l............",
  "S.........................",
  "##############bbbbbbbbbbb#",
  "##############...........#",
  "##############...........#"].map((r,i)=>i==5?r.replace(/#$/,"#"):r).map(r=>r+"###")),
 perch:(en="g")=>C(["...."+en+".....","...=====..","..........","..........",...G3(10)]),
 hazardPit:(w=7)=>{const p=w-4;return C(["..C".padEnd(w,".").slice(0,w),"..........".slice(0,w),"..........".slice(0,w),"..........".slice(0,w),"##"+"~".repeat(p)+"##","##"+"~".repeat(p)+"##","##"+"#".repeat(p)+"##"])},
 hazardPlat:()=>C(["..................","........CC........","..................","...====....====...","..................","##..............##","##~~~~~~~~~~~~~~##","##################"]),
 skyPit:()=>C(["......CCC......","...............","....===..===...","...............","...............","###.........###","###.........###","###.........###"]),
 bridges:()=>C([".........CC.........","........====........","....................","...===........===...","....................","......=....=........","##................##","##................##","##................##"]),
 exit:()=>C(["..........","......E...",...G3(10)]),
 road:(w=12,en="")=>{const r8=".".repeat(w).split("");[...en].forEach((e,i)=>{r8[Math.min(w-1,Math.floor(w*(i+1)/(en.length+1)))]=e});return C(["....","....",r8.join(""),...G3(w)].map((r,i)=>i<2?".".repeat(w):r))},
 roadPerch:(w=14)=>C([".....g........".slice(0,w).padEnd(w,"."),"....=====.....".slice(0,w).padEnd(w,"."),".".repeat(w),".".repeat(w),...G3(w)]),
 carStart:()=>C(["................",".P.V............",...G3(16)]),
 // boss arena: w wide, plats=[[height above floor, x, length]], one-way platforms
 arena:(w,plats)=>{const H=9,g=Array.from({length:H},()=>".".repeat(w).split(""));for(const[h,x,l] of plats)for(let i=0;i<l;i++)g[H-1-h][x+i]="=";g[H-1][4]="P";return C([...g.map(r=>r.join("")),...G3(w)])},
 arenaL:()=>C(["##","##","##","##","##","##","##","##","##","##","##","##"]),
};
// fix spell rows width: rebuild properly
CH.spell=()=>C([
  "..l..l..l..l.............................",
  ".........................................",
  ".........................................",
  ".l..l..l..l..l...........................",
  "S........................................",
  "################bbbbbbbbbbbb#############",
  "################............#############",
  "################............#############"]);
// ---------- level definitions ----------
const LEVELS=[
 {id:"1-1",ch:1,name:"FOREST GATE",zh:"森林入口",theme:"forest",build:()=>[
   CH.start("A D 移動，空白鍵跳躍，滑鼠左鍵攻擊"),CH.flat(10,true),CH.gap3(),CH.flat(10,true,"s"),
   CH.flat(6,false,"","前面的問號大門要答對英文題目才會打開"),CH.gate(),CH.stairs(),CH.flat(12,true,"ss","按住 E 舉盾，可以擋下前方的攻擊"),
   CH.wall("牆太高？在空中再按一次空白鍵可以二段跳"),CH.checkpoint(),CH.flat(6,false,"","拼字橋：用劍（滑鼠左鍵）依序打出正確字母，橋就會出現"),CH.spell(),
   CH.flat(12,true,"s","Shift 或滑鼠右鍵衝刺，按住 F 消耗魔力回血"),CH.gap5(),CH.flat(8,true,"s"),CH.exit()]},
 {id:"1-2",ch:1,name:"DEEP WOODS",zh:"幽暗深林",theme:"forest",build:()=>[
   CH.start(),CH.flat(10,true,"w"),CH.perch("g"),CH.platforms("s"),CH.gate(),CH.flat(12,true,"ws"),
   CH.spikes(),CH.checkpoint(),CH.perch("g"),CH.spell(),CH.flat(10,true,"w"),CH.gap5(),CH.stairs("s"),
   CH.gate(),CH.flat(10,true,"ws"),CH.exit()]},
 {id:"1-3",ch:1,name:"ROYAL ROAD",zh:"王道護送",theme:"road",escort:true,waves:["w","o","ww","og","wo","ow"],build:()=>[
   CH.carStart(),CH.road(20),CH.roadPerch(),CH.road(16),CH.gate(),CH.road(24),CH.roadPerch(),CH.road(18),CH.gate(),CH.road(24),CH.exit()]},
 {id:"1-4",ch:1,name:"MUSHROOM MARSH",zh:"蘑菇沼林",theme:"marsh",build:()=>[
   CH.start(),CH.flat(8,true,"s"),CH.hazardPit(8),CH.flat(10,true,"ss"),CH.gate(),CH.hazardPlat(),CH.checkpoint(),
   CH.perch("g"),CH.spell(),CH.flat(10,true,"w"),CH.hazardPit(9),CH.platforms("s"),CH.gate(),CH.wall(),CH.flat(10,true,"ws"),CH.exit()]},
 {id:"1-5",ch:1,name:"AMBUSH",zh:"林道伏擊",theme:"road",escort:true,carHp:320,waves:["ww","oo","wgo","owo","www","oog","owo"],build:()=>[
   CH.carStart(),CH.road(18),CH.roadPerch(),CH.gate(),CH.road(22),CH.roadPerch(),CH.road(16),CH.gate(),CH.road(20),CH.roadPerch(),CH.road(14),CH.gate(),CH.road(20),CH.exit()]},
 {id:"1-B",ch:1,name:"FOREST TROLL",zh:"BOSS 森林巨魔",theme:"clearing",boss:"troll",build:()=>[CH.arenaL(),CH.arena(40,[[2,4,6],[4,11,5],[2,17,6],[4,24,5],[2,30,6]]),CH.arenaL()]},
 {id:"2-1",ch:2,name:"DUNGEON",zh:"城堡地牢",theme:"dungeon",build:()=>[
   CH.start(),CH.flat(10,true,"k"),CH.spikes(),CH.gate(),CH.stairs("k"),CH.flat(10,true,"kk"),CH.checkpoint(),
   CH.spell(),CH.platforms("k"),CH.wall(),CH.gate(),CH.flat(12,true,"km"),CH.exit()]},
 {id:"2-2",ch:2,name:"POISON SWAMP",zh:"劇毒沼澤",theme:"swamp",build:()=>[
   CH.start(),CH.flat(10,true,"t"),CH.hazardPit(8),CH.flat(8,true,"m"),CH.gate(),CH.hazardPlat(),CH.checkpoint(),
   CH.flat(12,true,"tk"),CH.spell(),CH.hazardPit(9),CH.flat(10,true,"m"),CH.gate(),CH.flat(10,true,"tt"),CH.exit()]},
 {id:"2-3",ch:2,name:"DUSK RAMPART",zh:"黃昏城牆",theme:"castle",build:()=>[
   CH.start(),CH.flat(10,true,"k"),CH.skyPit(),CH.flat(8,true,"i"),CH.gate(),CH.stairs("k"),CH.checkpoint(),
   CH.flat(10,true,"mi"),CH.spell(),CH.skyPit(),CH.wall(),CH.gate(),CH.flat(12,true,"ki"),CH.exit()]},
 {id:"2-4",ch:2,name:"SKY BRIDGES",zh:"浮空石橋",theme:"castle",build:()=>[
   CH.start(),CH.flat(8,true,"i"),CH.bridges(),CH.gate(),CH.flat(8,true,"k"),CH.platforms("i"),CH.checkpoint(),
   CH.spell(),CH.bridges(),CH.flat(8,true,"m"),CH.gate(),CH.skyPit(),CH.flat(10,true,"ii"),CH.exit()]},
 {id:"2-5",ch:2,name:"LAVA CAVERN",zh:"熔岩洞窟",theme:"lava",build:()=>[
   CH.start(),CH.flat(10,true,"i"),CH.hazardPit(8),CH.flat(8,true,"k"),CH.gate(),CH.hazardPlat(),CH.checkpoint(),
   CH.flat(10,true,"ki"),CH.spell(),CH.hazardPit(9),CH.flat(10,true,"m"),CH.gate(),CH.wall(),CH.flat(10,true,"ik"),CH.exit()]},
 {id:"2-B",ch:2,name:"FIRE DRAGON",zh:"BOSS 噴火巨龍",theme:"throne",boss:"dragon",build:()=>[CH.arenaL(),CH.arena(44,[[2,6,5],[4,13,4],[2,19,6],[4,27,4],[2,33,5]]),CH.arenaL()]},
];
function buildLevel(L){
  const parts=L.build();const rows=Array.from({length:ROWS},()=>"");const tips=[];
  for(const p of parts){const x0=rows[0].length;for(let i=0;i<ROWS;i++)rows[i]+=p.rows[i];for(const t of p.tips)tips.push({x:(x0+t.x)*16,text:t.text,shown:false})}
  // gates reach the ceiling
  for(let x=0;x<rows[0].length;x++){let gy=-1;for(let y=0;y<ROWS;y++)if(rows[y][x]==="G")gy=y;if(gy>=0)for(let y=0;y<gy;y++)rows[y]=rows[y].slice(0,x)+"G"+rows[y].slice(x+1)}
  return {rows,tips,w:rows[0].length,h:ROWS};
}
// ---------- themes ----------
const THEMES={
 forest:{sky:["#0f3d2e","#145238","#1b6b43","#2a8a4f","#6cc56a","#b8e07a"],far:"#1e5c46",farHi:"#2b7355",mid:"#2f8a4a",midHi:"#45a85a",trunk:"#4a3423",beam:"#e8f7a0",
  top:"#38b764",topHi:"#7ad66a",dirt:"#8a5a3c",dirtD:"#5d3b24",dirtL:"#a8754f",plat:"#8a5a3c",haz:"thorn",liquid:["#257179","#38b764"],bgArt:"bg_forest"},
 road:{sky:["#0f3d2e","#145238","#1b6b43","#2a8a4f","#6cc56a","#b8e07a"],far:"#1e5c46",farHi:"#2b7355",mid:"#2f8a4a",midHi:"#45a85a",trunk:"#4a3423",beam:"#e8f7a0",
  top:"#5d9e3a",topHi:"#7ad66a",dirt:"#8a5a3c",dirtD:"#6e4630",dirtL:"#a8754f",plat:"#8a5a3c",haz:"thorn",liquid:["#257179","#38b764"],bgArt:"bg_forest_road"},
 clearing:{sky:["#145238","#1b6b43","#2a8a4f","#6cc56a","#b8e07a","#e8f7a0"],far:"#1e5c46",farHi:"#2b7355",mid:"#2f8a4a",midHi:"#45a85a",trunk:"#4a3423",beam:"#fff1a8",
  top:"#5d9e3a",topHi:"#7ad66a",dirt:"#8a5a3c",dirtD:"#5d3b24",dirtL:"#a8754f",plat:"#8a5a3c",haz:"thorn",liquid:["#257179","#38b764"],bgArt:"bg_troll_clearing"},
 marsh:{sky:["#0b1030","#141a45","#1f2a5c","#2b3d6e","#3d5a80","#4a6e8c"],far:"#1a2d4a",farHi:"#25405e",mid:"#1f4a4a",midHi:"#2e6b5e",trunk:"#2b2338",beam:"#9ef0ff",
  top:"#2e8a6e",topHi:"#5fd0a0",dirt:"#3d3550",dirtD:"#241f33",dirtL:"#564a6e",plat:"#5a4a6e",haz:"liquid",liquid:["#6a3fa0","#9a5fd0"],mush:true,bgArt:"bg_mushroom_marsh"},
 dungeon:{sky:["#0e1120","#141a2e","#1d2440","#232c4a","#2a3555","#2a3555"],far:"#1d2440",farHi:"#2b3352",mid:"#29304d",midHi:"#3a4466",trunk:"#141a2e",beam:"#f08a24",
  top:"#566c86",topHi:"#8b93a6",dirt:"#3a4466",dirtD:"#232c4a",dirtL:"#4f5d80",plat:"#5a3a26",haz:"spike",liquid:["#257179","#38b764"],bricks:true,torches:true,bgArt:"bg_dungeon"},
 swamp:{sky:["#0f1a14","#16261c","#1e3326","#294433","#355640","#3f6648"],far:"#1a2b20",farHi:"#24392b",mid:"#2b3d2a",midHi:"#3d5a3a",trunk:"#2b2218",beam:"#a7f070",
  top:"#4c6b3a",topHi:"#7a9a4f",dirt:"#3b3424",dirtD:"#241f14",dirtL:"#524a33",plat:"#5a4a33",haz:"liquid",liquid:["#4c8f3a","#a7f070"],bgArt:"bg_swamp"},
 castle:{sky:["#2b1a4a","#4a2a6e","#7a3a7a","#b8506e","#f08a5a","#ffcd75"],far:"#3a2a5a",farHi:"#4f3a72",mid:"#5a4a7a",midHi:"#7a6a9a",trunk:"#3a2a5a",beam:"#ffcd75",
  top:"#94b0c2",topHi:"#c2d4e0",dirt:"#566c86",dirtD:"#3a4466",dirtL:"#7d8aa6",plat:"#94b0c2",haz:"spike",liquid:["#257179","#38b764"],bricks:true,sun:true,towers:true,bgArt:"bg_castle_dusk"},
 lava:{sky:["#120606","#1e0a0a","#2b0e0e","#3d1212","#5a1a12","#7a2412"],far:"#2b0e0e",farHi:"#3d1414",mid:"#3a1414",midHi:"#5a2020",trunk:"#1e0a0a",beam:"#f08a24",
  top:"#6a3a34",topHi:"#9a5a44",dirt:"#3a2228",dirtD:"#24141a",dirtL:"#4e2e34",plat:"#4a2420",haz:"liquid",liquid:["#f08a24","#ffe14a"],embers:true,bgArt:"bg_lava_cave"},
 throne:{sky:["#120606","#1e0a0a","#2b0e0e","#3d1212","#5a1a12","#7a2412"],far:"#2b0e0e",farHi:"#3d1414",mid:"#3a1414",midHi:"#5a2020",trunk:"#1e0a0a",beam:"#f08a24",
  top:"#6a3a34",topHi:"#9a5a44",dirt:"#3a2228",dirtD:"#24141a",dirtL:"#4e2e34",plat:"#3a2a3a",haz:"liquid",liquid:["#f08a24","#ffe14a"],embers:true,pillars:true,bgArt:"bg_dragon_throne"},
};
function makeTiles(T){
  const t={};const mk=(fn)=>{const c=makeCanvas(16,16);const x=c.getContext("2d");fn((a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)});return c};
  t.fill=mk(R=>{R(0,0,16,16,T.dirt);if(T.bricks){R(0,7,16,1,T.dirtD);R(0,15,16,1,T.dirtD);R(7,0,1,7,T.dirtD);R(15,8,1,7,T.dirtD);R(1,1,5,1,T.dirtL);R(9,9,5,1,T.dirtL)}
    else{R(3,4,2,1,T.dirtD);R(11,9,3,1,T.dirtD);R(6,12,2,1,T.dirtL);R(12,2,2,1,T.dirtL);R(1,10,1,1,T.dirtL)}});
  t.top=mk(R=>{R(0,0,16,16,T.dirt);if(T.bricks){R(0,7,16,1,T.dirtD);R(0,15,16,1,T.dirtD);R(7,7,1,8,T.dirtD);R(0,0,16,4,T.top);R(0,0,16,1,T.topHi);R(0,4,16,1,T.dirtD)}
    else{R(0,0,16,4,T.top);R(0,0,16,1,T.topHi);for(let i=0;i<16;i+=3)R(i,4,2,1+(i%2),T.top);R(2,0,1,1,"#ffffff");R(3,9,2,1,T.dirtD);R(11,11,3,1,T.dirtD);R(8,6,2,1,T.dirtL)}});
  t.plat=mk(R=>{R(0,0,16,6,T.plat);R(0,0,16,1,T.topHi);R(0,5,16,1,"#1a1c2c");R(0,1,1,4,"#1a1c2c");R(15,1,1,4,"#1a1c2c");R(4,2,1,2,T.dirtD);R(10,2,1,2,T.dirtD)});
  t.bridge=mk(R=>{R(0,0,16,5,"#a8754f");R(0,0,16,1,"#ffd27a");R(0,4,16,1,"#5a3a26");R(7,0,1,5,"#5a3a26");R(0,5,1,3,"#5a3a26");R(15,5,1,3,"#5a3a26")});
  t.bridgeGhost=mk(R=>{for(let i=0;i<16;i+=2)R(i,0,1,1,"#ffffff");for(let i=1;i<16;i+=2)R(i,4,1,1,"#ffffff")});
  t.spike=mk(R=>{const c=T.haz==="thorn"?"#3d5239":"#c2c3c7",h=T.haz==="thorn"?"#7ad66a":"#ffffff";for(let i=0;i<16;i+=4){R(i+1,10,2,6,c);R(i+1,8,2,2,c);R(i+1.5|0,6,1,2,c);R(i+1,9,1,3,h);R(i,13,4,3,c)}R(0,15,16,1,"#1a1c2c")});
  t.liq=[0,1].map(f=>mk(R=>{R(0,0,16,16,T.liquid[0]);R(0,0,16,2,T.liquid[1]);for(let i=f*2;i<16;i+=5)R(i,2,2,1,T.liquid[1]);R((f*7+3)%16,8,2,2,T.liquid[1])}));
  t.gate=mk(R=>{R(0,0,16,16,"#3a4466");R(1,0,3,16,"#566c86");R(6,0,4,16,"#566c86");R(12,0,3,16,"#566c86");R(0,6,16,2,"#f4c430");R(2,1,1,14,"#8b93a6");R(7,1,1,14,"#8b93a6");R(13,1,1,14,"#8b93a6")});
  return t;
}
function makeBackground(T,seedv){
  let s=seedv||7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const W=640,H=180;
  const far=makeCanvas(W,H),fx=far.getContext("2d"),R=(x,a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
  for(let y=0;y<H;y++)R(fx,0,y,W,1,T.sky[Math.min(5,Math.floor(y/24))]);
  for(let b=1;b<6;b++){const y0=b*24;for(let y=y0-3;y<y0;y++)for(let x=(y%2);x<W;x+=2)R(fx,x,y,1,1,T.sky[Math.min(5,b)])}
  if(T.sun){R(fx,0,0,0,0,"#000");fx.fillStyle="#ffe14a";for(let y=-14;y<=14;y++){const w=Math.sqrt(196-y*y)|0;fx.fillRect(470-w,110+y,w*2,1)}fx.fillStyle="#fff1a8";for(let y=-8;y<=8;y++){const w=Math.sqrt(64-y*y)|0;fx.fillRect(466-w,106+y,w*2,1)}}
  if(T.embers)for(let i=0;i<60;i++)R(fx,rnd()*W|0,rnd()*H|0,1,1,rnd()<.5?"#f08a24":"#ffe14a");
  if(T===THEMES.marsh)for(let i=0;i<50;i++)R(fx,rnd()*W|0,rnd()*100|0,1,1,"#cfd8ff");
  // far silhouettes
  const row=(x,baseY,col,colHi,step,hMin,hVar,trunk,shape)=>{
    for(let px=-10;px<W+10;px+=step+Math.floor(rnd()*6)){const h=hMin+Math.floor(rnd()*hVar),w=14+Math.floor(rnd()*10);
     if(shape==="tower"){R(x,px,baseY-h,w,h+40,col);for(let k=0;k<w;k+=4)R(x,px+k,baseY-h-3,2,3,col);R(x,px+w/2-1|0,baseY-h+8,2,4,colHi);continue}
     if(shape==="rock"){for(let j=0;j<h;j++){const ww=Math.round(w*(j/h)*1.2+2);R(x,px+(w-ww)/2|0,baseY-h+j,ww,1,col)}R(x,px+w/2|0,baseY-h,1,h/2,colHi);continue}
     if(shape==="pillar"){R(x,px,baseY-h-40,10,h+80,col);R(x,px+2,baseY-h-40,2,h+80,colHi);continue}
     if(trunk)R(x,px+w/2-2|0,baseY-h/2,4,h/2+40,trunk);
     for(let j=0;j<h;j++){const ww=Math.round(w*(0.3+0.7*Math.sin(Math.PI*j/h)));R(x,px+(w-ww)/2|0,baseY-h+j,ww,1,col);if(j%4==0&&j<h*0.6)R(x,px+(w-ww)/2+1|0,baseY-h+j,Math.max(1,ww/3|0),1,colHi)}}};
  const shape=T.towers?"tower":(T===THEMES.lava||T===THEMES.throne)?"rock":T.bricks?"pillar":null;
  row(fx,130,T.far,T.farHi,14,40,40,null,shape);
  if(!T.bricks&&!T.embers)for(const bx of [60,200,330,470,590])for(let y=0;y<150;y++){const x0=bx+Math.floor(y*0.45);for(let k=0;k<10;k++){const x=x0+k;if((x+y)%3==0)R(fx,x%W,y,1,1,T.beam)}}
  const mid=makeCanvas(W,H),mx=mid.getContext("2d");
  row(mx,150,T.mid,T.midHi,22,50,30,T.trunk,shape==="tower"?"tower":shape);
  if(T.torches)for(let px=40;px<W;px+=160){R(mx,px,90,4,10,"#5a3a26");R(mx,px-1,84,6,6,"#f08a24");R(mx,px,82,4,4,"#ffe14a");for(let y=-10;y<10;y++)for(let x=-10;x<12;x++)if(x*x+y*y<90&&(x+y)%2==0)R(mx,px+x,86+y,1,1,"rgba(240,138,36,0.5)")}
  if(T.mush)for(let px=30;px<W;px+=90){const c=rnd()<.5?"#29adff":"#f08a24";R(mx,px+4,120,4,30,"#d0d0e0");R(mx,px-6,108,24,12,c);R(mx,px-2,104,16,4,c);R(mx,px,110,3,3,"#ffffff")}
  return {far,mid};
}
