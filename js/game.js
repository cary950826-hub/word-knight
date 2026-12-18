// ================= CORE GAME =================
const TILE=16,VH=180,DT=1/60;let VW=320,S=4;
const KEYMAP={a:"left",A:"left",d:"right",D:"right",w:"up",W:"up",s:"down",S:"down",ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",
  " ":"jump",z:"jump",Z:"jump",j:"attack",J:"attack",x:"attack",X:"attack",Shift:"dash",c:"dash",C:"dash",k:"dash",K:"dash",e:"guard",E:"guard",f:"heal",F:"heal",q:"heal",Q:"heal",Escape:"pause",p:"pause",P:"pause"};
const CODEMAP={KeyA:"left",KeyD:"right",KeyW:"up",KeyS:"down",KeyE:"guard",KeyF:"heal",KeyQ:"heal",KeyJ:"attack",KeyX:"attack",KeyZ:"jump",KeyC:"dash",KeyK:"dash",KeyP:"pause",Space:"jump",ShiftLeft:"dash",ShiftRight:"dash",Escape:"pause"};
const keyAct=e=>CODEMAP[e.code]||KEYMAP[e.key];
const Input={down:{},pressed:{},
  init(){addEventListener("keydown",e=>{const a=keyAct(e);if(!a)return;if(e.code==="Space"||e.key===" "||e.key.startsWith("Arrow"))e.preventDefault();if(!e.repeat&&!this.down[a])this.pressed[a]=true;this.down[a]=true;});
    addEventListener("keyup",e=>{const a=keyAct(e);if(a)this.down[a]=false});addEventListener("blur",()=>{this.down={}});
    const cv=document.getElementById("screen");const mb={0:"attack",2:"dash"};
    cv.addEventListener("mousedown",e=>{const a=mb[e.button];if(!a)return;e.preventDefault();if(!this.down[a])this.pressed[a]=true;this.down[a]=true});
    addEventListener("mouseup",e=>{const a=mb[e.button];if(a)this.down[a]=false});cv.addEventListener("contextmenu",e=>e.preventDefault())},
  clear(){this.pressed={}},reset(){this.pressed={};this.down={}}};
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const rand=(a,b)=>a+Math.random()*(b-a);
const ENEMY_DEF={
 s:{spr:"slime",hp:200,w:14,h:11,grav:1,score:100},w:{spr:"wolf",hp:300,w:24,h:13,grav:1,score:150},o:{spr:"orc",hp:500,w:14,h:26,grav:1,score:250},
 g:{spr:"goblin",hp:200,w:11,h:15,grav:1,score:150},k:{spr:"skeleton",hp:450,w:12,h:26,grav:1,score:250},m:{spr:"mage",hp:380,w:14,h:24,grav:0,score:300},
 t:{spr:"tentacle",hp:400,w:12,h:20,grav:0,score:250},i:{spr:"imp",hp:200,w:12,h:11,grav:0,score:150},
};
const Game={
 cv:null,ctx:null,running:false,paused:false,level:null,
 init(){this.cv=document.getElementById("screen");this.ctx=this.cv.getContext("2d");this.ctx.imageSmoothingEnabled=false;Input.init();
   let last=performance.now(),acc=0;const loop=(t)=>{const dt=Math.min(0.1,(t-last)/1000);last=t;
     if(this.running&&!this.paused){acc+=dt;let n=0;while(acc>=DT&&n<5){this.update();Input.clear();acc-=DT;n++}}else acc=0;
     if(this.running)this.render();requestAnimationFrame(loop)};requestAnimationFrame(loop);},
 // -------- level setup --------
 start(id){
   const L=LEVELS.find(l=>l.id===id);this.level=L;this.session=(this.session||0)+1;const B=buildLevel(L);this.map=B.rows.map(r=>r.split(""));this.W=B.w;this.H=B.h;this.tips=B.tips;
   this.theme=THEMES[L.theme];this.tiles=makeTiles(this.theme);this.bg=makeBackground(this.theme,L.id.charCodeAt(0)*13+L.id.charCodeAt(2));
   this.ents=[];this.enemies=[];this.proj=[];this.fx=[];this.pops=[];this.coins=[];this.gates=[];this.spells=[];this.flags=[];this.pickups=[];
   this.carriage=null;this.boss=null;this.exit=null;this.t=0;this.time=L.boss?300:L.escort?360:400;this.score=0;this.coinCount=0;
   this.stats={correct:0,total:0,deaths:0,hitsTaken:0,kills:0};this.combo=0;this.comboT=0;this.shake=0;this.hitstop=0;this.banner={t:2.2};this.ended=false;
   let spellCur=null;
   for(let x=0;x<this.W;x++)for(let y=0;y<this.H;y++){const ch=this.map[y][x],px=x*TILE,py=y*TILE;
     if("PVCKESlQHT".includes(ch)||ENEMY_DEF[ch])this.map[y][x]=".";
     if(ch==="P")this.spawnPlayer(px+3,py+TILE-22);
     else if(ch==="V")this.carriage={x:px,y:py+TILE-34,w:50,h:34,hp:L.carHp||240,max:L.carHp||240,speed:20,anim:0,hurt:0,stopped:false};
     else if(ch==="C")this.coins.push({x:px+4,y:py+4,w:8,h:8,vy:0,phys:false});
     else if(ch==="K")this.flags.push({x:px+4,y:py-16,w:10,h:32,on:false});
     else if(ch==="E")this.exit={x:px-4,y:py-24,w:24,h:40};
     else if(ch==="S"){spellCur={x:px,y:py,orbs:[],bridge:[],active:false,done:false,idx:0,word:null,mist:0};this.spells.push(spellCur)}
     else if(ch==="l"&&spellCur)spellCur.orbs.push({x:px+2,y:py+2,w:12,h:12,base:py+2,letter:"",got:false,flash:0});
     else if(ch==="Q")this.pickups.push({type:"scroll",x:px+2,y:py+4,w:12,h:10});
     else if(ch==="H")this.pickups.push({type:"heart",x:px+4,y:py+6,w:8,h:7});
     else if(ch==="T")this.pickups.push({type:"chest",x:px,y:py+4,w:16,h:12});
     else if(ENEMY_DEF[ch])this.spawnEnemy(ch,px+8,py+TILE);
     if(ch==="b"){const s=this.spells[this.spells.length-1];if(s)s.bridge.push([x,y])}
     if(ch==="G"){let g=this.gates.find(g=>g.tx===x);if(!g){g={tx:x,x:px,y:0,w:16,h:0,open:false,rise:0,asking:false};this.gates.push(g)}g.h=(y+1)*TILE}
   }
   if(L.escort){this.waves=L.waves.slice();this.waveIdx=0;this.waveStart=this.carriage.x;this.waveSpan=((this.exit?this.exit.x:this.W*16)-this.carriage.x)/(this.waves.length+1)}
   if(L.boss)this.spawnBoss(L.boss);
   this.checkpoint={x:this.p.x,y:this.p.y};this.cam={x:0,y:0};this.lives=3;this.updateCam(true);
   this.running=true;this.paused=false;Input.reset();UI.hud(true);
   Audio2.playBgm(L.boss?"boss":(L.ch===2?"dark":"forest"));
 },
 spawnPlayer(x,y){const mh=5+Save.d.up.hp;this.p={x,y,w:10,h:22,vx:0,vy:0,face:1,onGround:false,coyote:0,jbuf:0,jumps:1,dashT:0,dashCD:0,airDash:true,
   atkT:0,atkCD:0,atkDir:"side",atkHit:new Set(),inv:0,hurtT:0,healT:0,hp:mh,maxhp:mh,mp:0,anim:0,lastSafe:{x,y},dead:0};
   if(!this.knightSpr||this.knightCape!==Save.d.cape){this.knightSpr=buildKnight(Save.d.cape);this.knightCape=Save.d.cape}},
 spawnEnemy(ch,cx,bottom,escort){const d=ENEMY_DEF[ch];const e={type:ch,spr:d.spr,x:cx-d.w/2,y:bottom-d.h,w:d.w,h:d.h,vx:0,vy:0,hp:d.hp,max:d.hp,face:-1,grav:d.grav,
   st:"idle",t:rand(0.5,1.5),flash:0,kb:0,anim:Math.random()*4,score:d.score,escort:!!escort,homeY:bottom-d.h,frame:0};if(escort){e.hp=e.max=Math.round(d.hp*0.7)}
   if(ch==="t"){e.y=bottom-6;e.homeY=bottom}
   if(ch==="m"||ch==="i"){e.y-=ch==="m"?20:30;e.homeY=e.y}
   this.enemies.push(e);return e},
 spawnBoss(kind){const g=this.groundY();
   if(kind==="troll")this.boss={kind,name:"FOREST TROLL",x:this.W*16-110,y:g-52,w:36,h:52,vx:0,vy:0,hp:6000,max:6000,face:-1,st:"intro",t:1.5,frame:0,flash:0,qs:[],quizT:15,onGround:true};
   else this.boss={kind,name:"FIRE DRAGON",x:this.W*16-130,y:g-86,w:64,h:40,vx:0,vy:0,hp:9000,max:9000,face:-1,st:"intro",t:1.5,frame:0,flash:0,qs:[],quizT:15,tx:200,ty:30};
   this.bossNoHit=true},
 groundY(){for(let y=0;y<this.H;y++)if(this.map[y][3]==="#")return y*TILE;return 9*TILE},
 // -------- tiles --------
 tileAt(tx,ty){if(tx<0||tx>=this.W)return "#";if(ty<0)return ".";if(ty>=this.H)return ".";return this.map[ty][tx]},
 solidAt(tx,ty){const c=this.tileAt(tx,ty);if(c==="#")return true;if(c==="G"){const g=this.gates.find(g=>g.tx===tx);return g&&!g.open}
   if(c==="b"){const s=this.spells.find(s=>s.bridge.some(b=>b[0]===tx&&b[1]===ty));return s&&s.done}return false},
 onewayAt(tx,ty){return this.tileAt(tx,ty)==="="},
 move(o,dx,dy,oneway=true){ // returns collision flags
   const res={l:0,r:0,u:0,d:0};
   o.x+=dx;
   if(dx!==0){const y0=Math.floor(o.y/TILE),y1=Math.floor((o.y+o.h-0.01)/TILE);
     if(dx>0){const tx=Math.floor((o.x+o.w)/TILE);for(let ty=y0;ty<=y1;ty++)if(this.solidAt(tx,ty)){o.x=tx*TILE-o.w;res.r=1;break}}
     else{const tx=Math.floor(o.x/TILE);for(let ty=y0;ty<=y1;ty++)if(this.solidAt(tx,ty)){o.x=(tx+1)*TILE;res.l=1;break}}}
   const prevBottom=o.y+o.h;o.y+=dy;
   if(dy!==0){const x0=Math.floor(o.x/TILE),x1=Math.floor((o.x+o.w-0.01)/TILE);
     if(dy>0){const ty=Math.floor((o.y+o.h)/TILE);for(let tx=x0;tx<=x1;tx++){if(this.solidAt(tx,ty)||(oneway&&this.onewayAt(tx,ty)&&prevBottom<=ty*TILE+0.5&&!o.dropT)){o.y=ty*TILE-o.h;res.d=1;break}}}
     else{const ty=Math.floor(o.y/TILE);for(let tx=x0;tx<=x1;tx++)if(this.solidAt(tx,ty)){o.y=(ty+1)*TILE;res.u=1;break}}}
   return res},
 hazardHit(o){const x0=Math.floor((o.x+2)/TILE),x1=Math.floor((o.x+o.w-2)/TILE),y0=Math.floor(o.y/TILE),y1=Math.floor((o.y+o.h-1)/TILE);
   for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const c=this.tileAt(tx,ty);if(c==="^"&&o.y+o.h>ty*TILE+8)return true;if(c==="~"&&o.y+o.h>ty*TILE+4)return true}return false},
 // -------- update --------
 update(){
   if(Input.pressed.pause){UI.pause();return}
   if(this.hitstop>0){this.hitstop-=DT;return}
   this.t+=DT;if(!this.ended){this.time-=DT;if(this.time<=0){this.time=0;this.gameOver("時間到了！")}}
   this.updatePlayer();
   for(const e of this.enemies)this.updateEnemy(e);this.enemies=this.enemies.filter(e=>!e.dead);
   if(this.boss)this.updateBoss();
   if(this.carriage)this.updateCarriage();
   this.updateProj();this.updateMisc();this.updateCam();
   if(this.comboT>0){this.comboT-=DT;if(this.comboT<=0)this.combo=0}
   if(this.shake>0)this.shake-=DT;
 },
 updatePlayer(){const p=this.p,I=Input;if(this.ended)return;
   if(p.dead>0){p.dead-=DT;if(p.dead<=0)this.respawn();return}
   p.anim+=DT;if(p.inv>0)p.inv-=DT;if(p.dashCD>0)p.dashCD-=DT;if(p.atkCD>0)p.atkCD-=DT;if(p.atkT>0)p.atkT-=DT;if(p.dropT>0)p.dropT-=DT;else p.dropT=0;
   const hurtLock=p.hurtT>0;if(hurtLock)p.hurtT-=DT;
   // guard (hold E): block hits from the front
   if(p.binv>0)p.binv-=DT;if(p.blockT>0)p.blockT-=DT;
   const wantGuard=I.down.guard&&!hurtLock&&p.dashT<=0&&p.atkT<=0;
   if(wantGuard&&!p.guard){p.guard=true;p.guardT=0}else if(!wantGuard)p.guard=false;
   if(p.guard)p.guardT+=DT;
   // heal (focus)
   const canHeal=!p.guard&&I.down.heal&&p.onGround&&p.mp>=33&&p.hp<p.maxhp&&!hurtLock&&p.dashT<=0;
   if(canHeal){p.healT+=DT;p.vx=0;if(Math.random()<0.5)this.fx.push({type:"spark",x:p.x+rand(-4,14),y:p.y+rand(0,22),vy:-30,t:0.5,c:"#9ef0ff"});
     if(p.healT>=0.9){p.healT=0;p.hp++;p.mp-=33;Audio2.sfx("heal");this.pop(p.x+5,p.y-6,"+1","#7ad66a")}}else p.healT=0;
   // horizontal
   if(p.dashT>0){p.dashT-=DT;p.vx=p.face*270;p.vy=0;if(Math.random()<0.6)this.fx.push({type:"line",x:p.x+5-p.face*8,y:p.y+rand(4,18),t:0.15})}
   else if(p.blockT>0){p.vx*=0.85}
   else if(!hurtLock&&p.healT<=0){const dir=(I.down.right?1:0)-(I.down.left?1:0);p.vx=dir*(p.guard?40:112);if(dir&&p.atkT<=0&&!p.guard)p.face=dir}
   else if(!hurtLock)p.vx=0;
   // jump
   if(I.pressed.jump)p.jbuf=0.12;else if(p.jbuf>0)p.jbuf-=DT;
   if(p.onGround){p.coyote=0.09;p.jumps=1;p.airDash=true}else if(p.coyote>0)p.coyote-=DT;
   if(p.jbuf>0&&!hurtLock&&p.healT<=0){
     if(I.down.down&&p.onGround&&this.standingOnOneway()){p.dropT=0.2;p.jbuf=0;p.onGround=false}
     else if(p.coyote>0){p.vy=-305;p.coyote=0;p.jbuf=0;Audio2.sfx("jump");this.dust(p.x+5,p.y+22)}
     else if(p.jumps>0){p.vy=-265;p.jumps--;p.jbuf=0;p.dashT=0;Audio2.sfx("jump");for(let i=0;i<6;i++)this.fx.push({type:"spark",x:p.x+5+rand(-6,6),y:p.y+22,vy:rand(10,40),t:0.3,c:"#ffffff"})}}
   if(!I.down.jump&&p.vy<-120&&p.dashT<=0)p.vy=-120; // variable jump
   // dash
   if(I.pressed.dash&&p.dashCD<=0&&(p.onGround||p.airDash)&&!hurtLock){p.guard=false;p.dashT=0.16;p.dashCD=0.45;if(!p.onGround)p.airDash=false;Audio2.sfx("dash");p.healT=0}
   // attack
   if(I.pressed.attack&&p.atkCD<=0&&!hurtLock&&p.healT<=0&&!p.guard){p.atkT=0.22;p.atkCD=0.32;p.atkHit=new Set();
     p.atkDir=I.down.up?"up":(I.down.down&&!p.onGround)?"down":"side";Audio2.sfx("slash")}
   // gravity
   if(p.dashT<=0){p.vy+=900*DT;if(p.vy>420)p.vy=420}
   const r=this.move(p,p.vx*DT,p.vy*DT);
   if(r.d){if(!p.onGround&&p.vy>200)this.dust(p.x+5,p.y+22);p.onGround=true;p.vy=0}else p.onGround=false;
   if(r.u&&p.vy<0)p.vy=0;
   if(p.onGround&&!this.hazardNear(p))p.lastSafe={x:p.x,y:p.y};
   // attack hitbox
   if(p.atkT>0.08){const hb=this.atkBox();
     for(const e of this.enemies)if(!p.atkHit.has(e)&&overlap(hb,e)&&this.enemyHittable(e)){p.atkHit.add(e);this.hitEnemy(e,hb)}
     if(this.boss&&!p.atkHit.has(this.boss)&&overlap(hb,this.boss)&&this.boss.st!=="dead"&&this.boss.st!=="intro"){p.atkHit.add(this.boss);this.hitBoss(hb)}
     for(const s of this.spells)if(s.active&&!s.done)for(const o of s.orbs)if(!o.got&&!p.atkHit.has(o)&&overlap(hb,o)){p.atkHit.add(o);this.hitOrb(s,o)}
     for(const pr of this.proj)if(pr.type==="orb"&&!pr.dead&&overlap(hb,pr)){pr.dead=true;this.pop(pr.x,pr.y,"PARRY","#9ef0ff")}
     if(p.atkDir==="down"&&!p.atkHit.has("haz")){const hz={x:hb.x,y:hb.y,w:hb.w,h:hb.h};if(this.hazardHit(hz)){p.atkHit.add("haz");this.pogo()}}}
   // hazards & falls
   if(p.inv<=0.6&&this.hazardHit(p)){this.damagePlayer(1,null,true);return}
   if(p.y>this.H*TILE+40){this.damagePlayer(1,null,true);return}
   // contact with enemies
   for(const e of this.enemies)if(this.enemyHarmful(e)&&overlap(p,e))this.damagePlayer(1,e);
   if(this.boss&&this.boss.st!=="dead"&&this.boss.st!=="stagger"&&overlap(p,this.shrink(this.boss,6)))this.damagePlayer(1,this.boss);
   // interactions
   for(const g of this.gates)if(!g.open&&!g.asking&&p.x+p.w>=g.x-2&&p.x<g.x+g.w+2&&p.y+p.h>g.h-48)this.askGate(g);
   for(const c of this.coins)if(!c.got&&overlap(p,c)){c.got=true;this.coinCount++;Save.event("coins");this.score+=10;Audio2.sfx("coin")}
   for(const f of this.flags)if(!f.on&&overlap(p,f)){f.on=true;this.checkpoint={x:f.x,y:f.y+32-22};this.pop(f.x,f.y-4,"CHECKPOINT","#9ef0ff");Audio2.sfx("orb");p.hp=p.maxhp}
   for(const k of this.pickups)if(!k.got&&overlap(p,k))this.takePickup(k);
   for(const s of this.spells)if(!s.active&&p.x>s.x)this.startSpell(s);
   for(const t of this.tips)if(!t.shown&&p.x>t.x){t.shown=true;UI.toast(t.text)}
   if(this.exit&&!this.level.escort&&!this.boss&&overlap(p,this.shrink(this.exit,6)))this.complete();
 },
 standingOnOneway(){const p=this.p,ty=Math.floor((p.y+p.h+1)/TILE);return this.onewayAt(Math.floor((p.x+2)/TILE),ty)||this.onewayAt(Math.floor((p.x+p.w-2)/TILE),ty)},
 hazardNear(p){return this.hazardHit({x:p.x-12,y:p.y,w:p.w+24,h:p.h+2})||!this.solidAt(Math.floor((p.x-6)/TILE),Math.floor((p.y+p.h+2)/TILE))&&!this.onewayAt(Math.floor((p.x-6)/TILE),Math.floor((p.y+p.h+2)/TILE))||!this.solidAt(Math.floor((p.x+p.w+6)/TILE),Math.floor((p.y+p.h+2)/TILE))&&!this.onewayAt(Math.floor((p.x+p.w+6)/TILE),Math.floor((p.y+p.h+2)/TILE))},
 shrink(o,m){return {x:o.x+m,y:o.y+m,w:o.w-2*m,h:o.h-2*m}},
 atkBox(){const p=this.p;if(p.atkDir==="up")return {x:p.x-8,y:p.y-26,w:26,h:30};if(p.atkDir==="down")return {x:p.x-7,y:p.y+16,w:24,h:28};
   return p.face>0?{x:p.x+p.w-2,y:p.y-4,w:30,h:26}:{x:p.x-28,y:p.y-4,w:30,h:26}},
 pogo(){const p=this.p;p.vy=-285;p.jumps=1;p.airDash=true;p.atkT=Math.min(p.atkT,0.08)},
 enemyHittable(e){if(e.type==="t")return e.st!=="hidden";return true},
 enemyHarmful(e){if(e.type==="t")return e.st==="up"||e.st==="slam";if(e.dying)return false;return true},
 dmgRoll(){return 100+Math.floor(Math.random()*31)},
 addCombo(){this.combo++;this.comboT=1.3;if(this.combo>=2){this.pop(this.p.x+5,this.p.y-14,this.combo+" HIT!","#ffffff","#c0283c");Save.event("combo",this.combo)}},
 gainMP(n){const p=this.p;p.mp=Math.min(99,p.mp+n*(Save.d.up.mp?1.5:1))},
 hitEnemy(e,hb){const p=this.p,d=this.dmgRoll();e.hp-=d;e.flash=0.12;this.pop(e.x+e.w/2,e.y-4,"-"+d,"#ffe14a","#7a1a1a");this.addCombo();this.score+=d;this.gainMP(8);
   const kd=p.atkDir==="side"?p.face:(e.x+e.w/2>p.x+5?1:-1);if(e.type!=="t"&&e.type!=="g"){e.vx=kd*120;e.kb=0.15}
   this.hitstop=0.04;this.slashSpark(e.x+e.w/2,e.y+e.h/2);Audio2.sfx("hit");
   if(p.atkDir==="down")this.pogo();else if(p.atkDir==="side")p.x-=p.face*3;
   if(e.type==="m"){e.hits=(e.hits||0)+1;if(e.hits%2==0)e.st="tele",e.t=0.4}
   if(e.hp<=0)this.killEnemy(e)},
 killEnemy(e){e.dead=true;this.stats.kills++;Save.event("kill");this.score+=e.score;
   for(let i=0;i<10;i++)this.fx.push({type:"spark",x:e.x+e.w/2,y:e.y+e.h/2,vx:rand(-80,80),vy:rand(-120,10),t:0.5,c:i%2?"#ffffff":"#ffe14a",g:1});
   const n=1+(Math.random()*2|0);for(let i=0;i<n;i++)this.coins.push({x:e.x+e.w/2-4,y:e.y,w:8,h:8,vx:rand(-50,50),vy:rand(-160,-90),phys:true,life:8})},
 slashSpark(x,y){for(let i=0;i<6;i++)this.fx.push({type:"spark",x,y,vx:rand(-120,120),vy:rand(-120,120),t:0.2,c:"#ffffff"})},
 damagePlayer(n,src,hazard){const p=this.p;if(p.inv>0||p.dead>0||this.ended)return;
   if(!hazard&&(p.binv>0||p.dashT>0))return; // dash = invincible
   if(!hazard&&src&&p.guard){const sc=src.x+(src.w||0)/2,pc=p.x+5;if((sc-pc)*p.face>=-4){this.blockHit(src);return}}
   p.hp-=n;p.inv=1.1;p.hurtT=0.25;p.dashT=0;p.healT=0;this.stats.hitsTaken++;this.combo=0;this.shake=0.25;this.hitstop=0.08;Audio2.sfx("hurt");
   if(this.boss)this.bossNoHit=false;
   this.pop(p.x+5,p.y-6,"-"+n,"#ff5a5a");
   if(p.hp<=0){p.hp=0;this.playerDie();return}
   if(hazard){p.x=p.lastSafe.x;p.y=p.lastSafe.y;p.vx=0;p.vy=0;p.hurtT=0.4}
   else if(src){const d=(p.x+5)<(src.x+src.w/2)?-1:1;p.vx=d*150;p.vy=-160;this.move(p,d*4,0)}},
 blockHit(src){const p=this.p,perfect=p.guardT<0.2;p.binv=perfect?0.6:0.45;p.blockT=0.18;this.stats.blocks=(this.stats.blocks||0)+1;
   p.vx=-p.face*(perfect?40:110);this.move(p,-p.face*(perfect?1:3),0);this.hitstop=0.05;this.shake=0.08;Audio2.sfx(perfect?"parry":"block");
   if(perfect){this.gainMP(12);this.pop(p.x+5,p.y-6,"PERFECT!","#9ef0ff")}else this.pop(p.x+5,p.y-6,"BLOCK","#ffe14a");
   if(this.proj.includes(src)){if(src.type!=="wave"&&src.type!=="fire")src.dead=true}
   else if(this.enemies.includes(src)&&src.type!=="t"){const d=Math.sign(src.x+src.w/2-(p.x+5))||p.face;src.vx=d*160;src.kb=0.3;src.face=-d;if(src.type==="w"){src.st="rest";src.t=0.7}if(perfect)src.flash=0.12}
   const fx=p.x+5+p.face*9;for(let i=0;i<8;i++)this.fx.push({type:"spark",x:fx,y:p.y+rand(4,16),vx:p.face*rand(20,90),vy:rand(-80,20),t:0.3,c:i%2?"#ffffff":"#ffe14a",g:1})},
 playerDie(){const p=this.p;p.dead=1.4;this.stats.deaths++;this.lives--;Audio2.sfx("boom");
   for(let i=0;i<16;i++)this.fx.push({type:"spark",x:p.x+5,y:p.y+11,vx:rand(-100,100),vy:rand(-150,30),t:0.8,c:i%2?"#c2c3c7":"#3b5dc9",g:1})},
 respawn(){if(this.lives<=0){this.gameOver("生命用完了！");return}const p=this.p;p.x=this.checkpoint.x;p.y=this.checkpoint.y;p.vx=p.vy=0;p.hp=p.maxhp;p.inv=1.5;p.dead=0;
   if(this.carriage&&this.carriage.hp<30)this.carriage.hp=30;
   if(this.boss&&this.boss.st!=="dead"){this.boss.x=this.W*16-130;this.boss.st=this.boss.kind==="troll"?"walk":"hover";this.boss.t=1.5}
   this.proj=[]},
 pop(x,y,text,c,sh){this.pops.push({x,y,text,c,sh:sh||"#000",t:0.9})},
 dust(x,y){for(let i=0;i<5;i++)this.fx.push({type:"spark",x:x+rand(-6,6),y,vx:rand(-30,30),vy:rand(-30,-5),t:0.3,c:"#d8c8a8"})},
 // -------- gates / quiz --------
 askGate(g){g.asking=true;this.paused=true;
   Quiz.open(Quiz.make(Save.d.diff),{header:this.carriage?"修復道路":"問號大門"},ok=>{this.answer(ok,this.lastQ);
     if(ok){g.open=true;g.anim=0.6;Audio2.sfx("gate");this.pop(g.x+8,g.h-40,"OPEN!","#7ad66a");this.score+=200}
     else{this.p.x=g.x-this.p.w-14;this.p.vx=0;this.pop(g.x,g.h-40,"TRY AGAIN","#ff5a5a")}
     g.asking=false;this.paused=false;Input.reset()});this.lastQ=window.__quiz.q},
 answer(ok,q){this.stats.total++;if(ok){this.stats.correct++;Save.event("answer");this.gainMP(33);this.score+=200}else if(q)Save.addWrong({key:q.key})},
 takePickup(k){k.got=true;const p=this.p;
   if(k.type==="heart"){p.hp=Math.min(p.maxhp,p.hp+1);Audio2.sfx("heal");this.pop(k.x,k.y,"+1","#e43b44")}
   else if(k.type==="scroll"||k.type==="chest"){this.paused=true;Quiz.open(Quiz.make(Save.d.diff),{header:k.type==="chest"?"寶箱":"英文卷軸"},ok=>{this.answer(ok,this.lastQ);
       if(ok){this.coinCount+=10;this.score+=300;this.pop(k.x,k.y,"+10 COINS","#ffe14a")}this.paused=false;Input.reset()});this.lastQ=window.__quiz.q}},
 // -------- spelling bridge --------
 startSpell(s){const used=this.usedWords||(this.usedWords=new Set());const pool=spellWords(Save.d.diff).filter(v=>!used.has(v[0])&&v[0].length<=s.orbs.length-2);
   const v=pick(pool.length?pool:spellWords(Save.d.diff));used.add(v[0]);s.word=v[0].toUpperCase();s.zh=v[1];s.idx=0;s.active=true;
   const letters=s.word.split("");const abc="ABCDEFGHIJKLMNOPRSTUVWY";while(letters.length<s.orbs.length){const c=abc[Math.random()*abc.length|0];letters.push(c)}
   const sh=shuffle(letters);s.orbs.forEach((o,i)=>o.letter=sh[i]);UI.spell(s);Quiz.say(v[0])},
 hitOrb(s,o){const need=s.word[s.idx];
   if(o.letter===need){o.got=true;s.idx++;Audio2.sfx("orb");this.pop(o.x+6,o.y-4,o.letter,"#9ef0ff");this.gainMP(5);
     if(s.idx>=s.word.length){s.done=true;this.stats.total++;if(s.mist===0){this.stats.correct++;Save.event("answer")}Save.event("spell");this.score+=500;Audio2.sfx("correct");
       this.pop(this.p.x+5,this.p.y-20,"BRIDGE!","#7ad66a");Quiz.say(s.word.toLowerCase());s.bridgeAnim=0;
       for(const o2 of s.orbs)if(!o2.got){o2.got=true;this.fx.push({type:"spark",x:o2.x+6,y:o2.y+6,vx:0,vy:-30,t:0.4,c:"#9ef0ff"})}}
     UI.spell(s)}
   else{o.flash=0.4;s.mist++;this.score=Math.max(0,this.score-50);Audio2.sfx("wrong");this.pop(o.x+6,o.y-4,"X","#ff5a5a");this.combo=0;
     if(s.mist===1){const i=QB[Save.d.diff].vocab.findIndex(v=>v[0].toUpperCase()===s.word);if(i>=0)Save.addWrong({key:Save.d.diff+":v:"+i})}
     UI.spell(s,true)}},
 // -------- enemies --------
 updateEnemy(e){const p=this.p;e.anim+=DT;if(e.flash>0)e.flash-=DT;e.t-=DT;
   const dx=(p.x+5)-(e.x+e.w/2),dy=(p.y+11)-(e.y+e.h/2),dist=Math.abs(dx);
   let tgt=null;if(e.escort&&this.carriage){const cd=(this.carriage.x+25)-(e.x+e.w/2);if(Math.abs(cd)<dist+40)tgt={dx:cd,dist:Math.abs(cd),car:true}}
   if(!tgt)tgt={dx,dist,car:false};
   if(e.kb>0){e.kb-=DT}
   switch(e.type){
    case "s":if(e.st==="idle"&&e.t<=0&&e.onGround){const dir=tgt.dist<150?Math.sign(tgt.dx):(Math.random()<.5?-1:1);e.vx=dir*55;e.vy=-200;e.face=dir;e.t=rand(0.9,1.6)}
      if(e.onGround&&e.kb<=0)e.vx*=0.8;e.frame=e.onGround?(e.anim*4|0)%2:2;
      if(tgt.car&&tgt.dist<30)this.hurtCarriage(e,0.04);break;
    case "w":if(e.st==="idle"){if(e.kb<=0)e.vx=e.face*40;if(tgt.dist<120&&Math.abs(dy)<50){e.st="crouch";e.t=0.35;e.face=Math.sign(tgt.dx)||e.face}e.frame=(e.anim*6|0)%4}
      else if(e.st==="crouch"){e.vx=0;e.frame=0;if(e.t<=0){e.st="charge";e.t=0.7}}
      else if(e.st==="charge"){if(e.kb<=0)e.vx=e.face*170;e.frame=(e.anim*12|0)%4;if(tgt.car&&tgt.dist<26)this.hurtCarriage(e,0.05);if(e.t<=0){e.st="rest";e.t=0.6}}
      else{if(e.kb<=0)e.vx=0;e.frame=0;if(e.t<=0)e.st="idle"}break;
    case "o":case "k":{const reach=e.type==="k"?36:30;
      if(e.st==="idle"){if(e.kb<=0)e.vx=(tgt.dist<160?Math.sign(tgt.dx):e.face)*(e.type==="k"?36:30);if(e.vx)e.face=Math.sign(e.vx);e.frame=(e.anim*4|0)%2;
        if(tgt.dist<reach&&e.t<=0){e.st="wind";e.t=0.45;e.face=Math.sign(tgt.dx)||e.face}}
      else if(e.st==="wind"){e.vx=0;e.frame=2;if(e.t<=0){e.st="swing";e.t=0.22;
        const hb=e.face<0?{x:e.x-reach+4,y:e.y,w:reach,h:e.h}:{x:e.x+e.w-4,y:e.y,w:reach,h:e.h};
        if(overlap(hb,p))this.damagePlayer(1,e);if(this.carriage&&overlap(hb,this.carriage))this.hurtCarriage(e,6,true)}}
      else if(e.st==="swing"){e.frame=3;if(e.t<=0){e.st="rest";e.t=0.6}}
      else{e.vx=0;e.frame=0;if(e.t<=0){e.st="idle";e.t=0.3}}break}
    case "g":e.vx=0;e.face=Math.sign(tgt.dx)||e.face;
      if(e.st==="idle"){e.frame=0;if(e.t<=0&&tgt.dist<210){e.st="draw";e.t=0.5}}
      else if(e.st==="draw"){e.frame=1;if(e.t<=0){e.st="rest";e.t=1.6;e.frame=2;const tx=tgt.car?this.carriage.x+25:p.x+5,ty=tgt.car?this.carriage.y+10:p.y+8;
        const ang=Math.atan2(ty-(e.y+6),tx-(e.x+e.w/2));this.proj.push({type:"arrow",x:e.x+e.w/2,y:e.y+6,w:8,h:3,vx:Math.cos(ang)*150,vy:Math.sin(ang)*150,life:3,car:2})}}
      else{e.frame=2;if(e.t<=0)e.st="idle",e.t=0}break;
    case "m":e.vx=0;e.y=e.homeY+Math.sin(e.anim*2)*4;e.face=Math.sign(dx)||e.face;
      if(e.st==="tele"){e.frame=0;if(e.t<=0){e.x=Math.max(16,Math.min(this.W*16-32,e.x+(Math.random()<.5?-70:70)));e.st="idle";e.t=1;for(let i=0;i<8;i++)this.fx.push({type:"spark",x:e.x+7,y:e.y+12,vx:rand(-60,60),vy:rand(-60,60),t:0.4,c:"#c050ff"})}}
      else if(e.st==="idle"){e.frame=(e.anim*2|0)%2;if(e.t<=0&&dist<220){e.st="cast";e.t=0.6}}
      else if(e.st==="cast"){e.frame=2;if(e.t<=0){e.st="idle";e.t=2.4;this.proj.push({type:"orb",x:e.x+e.w/2-4,y:e.y,w:8,h:8,vx:Math.sign(dx)*60,vy:0,life:4,home:1,car:4})}}
      break;
    case "t":e.vx=0;e.face=Math.sign(dx)||e.face;
      if(e.st==="idle"||e.st==="hidden"){e.st="hidden";e.frame=0;e.y=e.homeY-6;e.h=6;if(e.t<=0&&dist<130){e.st="rise";e.t=0.3}}
      else if(e.st==="rise"){e.frame=1;e.h=20;e.y=e.homeY-20;if(e.t<=0){e.st="slam";e.t=0.4}}
      else if(e.st==="slam"){e.frame=2;e.h=16;e.y=e.homeY-16;const hb={x:e.x-14,y:e.y,w:e.w+28,h:16};if(overlap(hb,p))this.damagePlayer(1,e);if(e.t<=0){e.st="up";e.t=1.2}}
      else if(e.st==="up"){e.frame=1;e.h=20;e.y=e.homeY-20;if(e.t<=0){e.st="hidden";e.t=1.4}}
      break;
    case "i":e.face=Math.sign(dx)||e.face;e.frame=(e.anim*8|0)%3;
      if(dist<190&&e.kb<=0){const a=Math.atan2(dy,dx);e.vx=Math.cos(a)*48;e.vy=Math.sin(a)*48+Math.sin(e.anim*5)*30}else if(e.kb<=0){e.vx=0;e.vy=Math.sin(e.anim*3)*15}
      if(tgt.car&&tgt.dist<30)this.hurtCarriage(e,0.05);break;
   }
   if(e.grav){e.vy+=900*DT;if(e.vy>400)e.vy=400}
   if(e.type!=="t"){const before=e.vx;const r=this.move(e,e.vx*DT,e.vy*DT);e.onGround=!!r.d;if(r.d)e.vy=0;
     if((r.l||r.r)&&e.grav){e.face*=-1;if(e.type==="s")e.vx=-before*0.5}
     // edge turn for walkers
     if(e.grav&&e.onGround&&(e.type==="o"||e.type==="k"||(e.type==="w"&&e.st==="idle"))&&!e.escort){const fx=e.face>0?e.x+e.w+2:e.x-2;const tx=Math.floor(fx/TILE),ty=Math.floor((e.y+e.h+2)/TILE);
       if(!this.solidAt(tx,ty)&&!this.onewayAt(tx,ty)){e.face*=-1;e.vx=0;if(e.st==="charge"){e.st="rest";e.t=0.5}}}}
   if(e.y>this.H*TILE+30)e.dead=true;
 },
 hurtCarriage(e,n,pop){const c=this.carriage;if(!c||this.ended)return;c.hp-=n;c.hurt=0.2;if(pop)this.pop(c.x+25,c.y-4,"-"+n,"#ff5a5a");if(c.hp<=0){c.hp=0;this.gameOver("馬車被摧毀了！")}},
 updateCarriage(){const c=this.carriage;c.anim+=DT;if(c.hurt>0)c.hurt-=DT;if(this.ended)return;
   const g=this.gates.find(g=>!g.open&&g.x>c.x+c.w-2&&g.x-(c.x+c.w)<6);
   c.stopped=!!g;if(!c.stopped){c.x+=c.speed*DT}
   if(c.stopped&&!this.gateHint){this.gateHint=true;UI.toast("馬車被擋住了！走到問號大門前回答英文題，修好道路")}
   if(this.waveIdx<this.waves.length&&c.x>this.waveStart+this.waveSpan*(this.waveIdx+0.6)){const w=this.waves[this.waveIdx++];
     [...w].forEach((ch,i)=>{const fromLeft=i%3===2;const x=fromLeft?this.cam.x-20:this.cam.x+VW+20+i*24;this.spawnEnemy(ch,x,this.groundY(),true).face=fromLeft?1:-1});UI.toast("敵人來襲！保護馬車！")}
   if(this.exit&&c.x+c.w>=this.exit.x+10)this.complete()},
 // -------- projectiles & misc --------
 updateProj(){const p=this.p;
   for(const pr of this.proj){pr.life-=DT;
     if(pr.home){const a=Math.atan2((p.y+11)-(pr.y+4),(p.x+5)-(pr.x+4));pr.vx+=Math.cos(a)*90*DT;pr.vy+=Math.sin(a)*90*DT;const s=Math.hypot(pr.vx,pr.vy);if(s>75){pr.vx*=75/s;pr.vy*=75/s}}
     if(pr.grav)pr.vy+=pr.grav*DT;pr.x+=pr.vx*DT;pr.y+=pr.vy*DT;
     if(pr.type==="wave"){pr.y=pr.gy-pr.h}
     if(pr.type!=="wave"&&pr.type!=="fire"&&this.solidAt(Math.floor((pr.x+pr.w/2)/TILE),Math.floor((pr.y+pr.h/2)/TILE)))pr.dead=true;
     if(pr.type==="fire"&&pr.y+pr.h>this.groundY()){pr.y=this.groundY()-pr.h;pr.vy=0;pr.vx*=0.9}
     if(overlap(pr,p)&&p.dead<=0){this.damagePlayer(1,pr);if(pr.type!=="wave"&&pr.type!=="fire")pr.dead=true}
     if(this.carriage&&pr.car&&overlap(pr,this.carriage)){this.hurtCarriage(null,pr.car,true);pr.dead=true}
     if(pr.life<=0||pr.x<-50||pr.x>this.W*16+50)pr.dead=true}
   this.proj=this.proj.filter(p=>!p.dead)},
 updateMisc(){
   for(const f of this.fx){f.t-=DT;if(f.vx)f.x+=f.vx*DT;if(f.vy)f.y+=f.vy*DT;if(f.g)f.vy+=600*DT}this.fx=this.fx.filter(f=>f.t>0);
   for(const q of this.pops){q.t-=DT;q.y-=20*DT}this.pops=this.pops.filter(q=>q.t>0);
   for(const c of this.coins)if(c.phys&&!c.got){c.vy+=600*DT;const r=this.move(c,c.vx*DT,c.vy*DT,true);if(r.d){c.vy=-c.vy*0.4;c.vx*=0.7;if(Math.abs(c.vy)<30)c.vy=0}c.life-=DT;if(c.life<=0)c.got=true}
   this.coins=this.coins.filter(c=>!c.got);
   for(const s of this.spells)for(const o of s.orbs){o.y=o.base+Math.sin(this.t*3+o.x)*2;if(o.flash>0)o.flash-=DT}
   for(const g of this.gates)if(g.open&&g.rise<g.h)g.rise+=g.h*DT*1.6;
   if(this.banner.t>0)this.banner.t-=DT},
 updateCam(force){const p=this.p;let tx=p.x+5-VW/2+p.face*30;if(this.carriage&&!this.boss)tx=Math.max(tx,Math.min(this.carriage.x-60,tx));
   let ty=p.y-VH/2+20;tx=Math.max(0,Math.min(this.W*TILE-VW,tx));ty=Math.max(0,Math.min(this.H*TILE-VH,ty));if(this.boss)ty=Math.max(0,this.H*TILE-VH-16); // boss arenas: fixed height, more sky under the HUD
   if(force){this.cam.x=tx;this.cam.y=ty}else{this.cam.x+=(tx-this.cam.x)*0.12;this.cam.y+=(ty-this.cam.y)*0.1}},
 // -------- end states --------
 complete(){if(this.ended)return;this.ended=true;const L=this.level;Audio2.stopBgm();Audio2.sfx("clear");
   const acc=this.stats.total?this.stats.correct/this.stats.total:1;let stars=1;if(acc>=0.8)stars++;if(this.stats.deaths===0)stars++;
   const timeBonus=Math.floor(this.time)*5;this.score+=timeBonus;
   const d=Save.d;const first=!d.stars[L.id];d.stars[L.id]=Math.max(d.stars[L.id]||0,stars);d.best[L.id]=Math.max(d.best[L.id]||0,this.score);d.coins+=this.coinCount;
   if(L.boss&&this.bossNoHit)d.flags.nohitBoss=true;
   Save.event("clear");if(this.stats.total>0&&this.stats.correct===this.stats.total)Save.event("perfect");Save.persist();
   const ss=this.session;setTimeout(()=>{if(ss!==this.session)return;this.running=false;UI.result({stars,score:this.score,coins:this.coinCount,correct:this.stats.correct,total:this.stats.total,deaths:this.stats.deaths,timeBonus,first,level:L})},L.boss?2200:1200)},
 gameOver(msg){if(this.ended)return;this.ended=true;Audio2.stopBgm();const ss=this.session;setTimeout(()=>{if(ss!==this.session)return;this.running=false;UI.gameover(msg)},900)},
 quit(){this.session++;this.running=false;this.ended=true;Audio2.stopBgm();UI.hud(false)},
};
