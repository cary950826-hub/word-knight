Object.assign(Game,{
 updateBoss(){const b=this.boss,p=this.p;b.t-=DT;if(b.flash>0)b.flash-=DT;b.anim=(b.anim||0)+DT;
   const gy=this.groundY(),dx=(p.x+5)-(b.x+b.w/2),dist=Math.abs(dx);
   if(b.st==="dead"){b.frame=3;if(Math.random()<0.3){this.fx.push({type:"boom",x:b.x+rand(0,b.w),y:b.y+rand(0,b.h),t:0.4});if(Math.random()<0.2)Audio2.sfx("boom")}
     if(b.t<=0&&!this.ended){if(b.kind==="dragon")b.y+=0;this.complete()}return}
   if(b.st==="stagger"){b.frame=3;b.vx=0;if(b.kind==="dragon"&&b.y<gy-b.h){b.y=Math.min(gy-b.h,b.y+120*DT)}
     if(b.t<=0&&!b.asking){b.asking=true;this.paused=true;
       Quiz.open(Quiz.make(Save.d.diff,Math.random()<0.5?"sent":"en2zh"),{header:"BOSS 弱點：答對可造成會心一擊",okText:"答對了！會心一擊！",badText:null},ok=>{const q=this.lastQ;this.answer(ok,q);
         if(ok){b.hp-=1200;b.flash=0.3;this.shake=0.5;this.pop(b.x+b.w/2,b.y-8,"CRITICAL! -1200","#ffe14a","#c0283c");Audio2.sfx("boom")}
         else{b.hp=Math.min(b.max,b.hp+300);b.rage=true;this.pop(b.x+b.w/2,b.y-8,"RAGE! +300","#ff5a5a")}
         b.asking=false;this.paused=false;Input.reset();
         if(b.hp<=0)this.bossDie();else{b.st=b.kind==="troll"?"walk":"hover";b.t=1}});this.lastQ=window.__quiz.q}
     return}
   if(b.st!=="intro"&&!b.asking){b.quizT-=DT;if(b.quizT<=0){this.bossQuiz(b);return}}
   if(b.kind==="troll")this.troll(b,gy,dx,dist);else this.dragon(b,gy,dx,dist);
 },
 // every 15 s during a boss fight: English question, correct = damage
 bossQuiz(b){const DMG=500,HEAL=200;b.asking=true;this.paused=true;this.proj=[];
   Quiz.open(Quiz.make(Save.d.diff,["sent","en2zh","zh2en"][Math.floor(Math.random()*3)]),{header:"BOSS 英文挑戰：答對就能造成傷害",okText:"答對了！造成 "+DMG+" 傷害！",badText:null},ok=>{const q=this.lastQ;this.answer(ok,q);
     if(ok){b.hp-=DMG;b.flash=0.3;this.shake=0.4;this.pop(b.x+b.w/2,b.y-8,"ENGLISH HIT! -"+DMG,"#ffe14a","#c0283c");Audio2.sfx("boom")}
     else{b.hp=Math.min(b.max,b.hp+HEAL);this.pop(b.x+b.w/2,b.y-8,"+"+HEAL,"#ff5a5a")}
     b.asking=false;b.quizT=15;this.paused=false;Input.reset();this.p.binv=1;
     if(b.hp<=0)this.bossDie()});this.lastQ=window.__quiz.q},
 troll(b,gy,dx,dist){const sp=b.rage?1.5:1;
   const land=()=>{b.frame=2;this.shake=0.3;Audio2.sfx("boom");for(const d of [-1,1])this.proj.push({type:"wave",x:b.x+b.w/2-7,y:gy-12,gy,w:14,h:12,vx:d*150*sp,vy:0,life:2.2});this.dust(b.x+b.w/2,gy)};
   switch(b.st){
    case "intro":b.frame=0;if(b.t<=0){b.st="walk";b.t=1.5}break;
    case "walk":b.face=Math.sign(dx)||b.face;b.vx=b.face*38*sp;b.frame=0;
      if(b.t<=0){const r=Math.random();if(dist<70||r<0.35){b.st="wind";b.t=0.7/sp}else if(r<0.7){b.st="leap";b.vy=-390;const T=2*390/900;b.vx=Math.max(-220,Math.min(220,dx/T));b.onGround=false}else{b.st="throw";b.t=0.5/sp}}break;
    case "wind":b.vx=0;b.frame=1;if(b.t<=0){land();b.st="recover";b.t=0.8/sp}break;
    case "leap":b.frame=1;if(b.onGround&&b.vy>=0){b.vx=0;land();b.st="recover";b.t=0.9/sp}break;
    case "throw":b.vx=0;b.frame=1;if(b.t<=0){const T=1.0,p=this.p;const tx=p.x+5,ty=p.y+11,sx=b.x+b.w/2,sy=b.y;
      this.proj.push({type:"rock",x:sx-6,y:sy,w:12,h:12,vx:(tx-sx)/T,vy:(ty-sy-0.5*600*T*T)/T,grav:600,life:3});b.st="recover";b.t=0.6;b.frame=2}break;
    case "recover":b.vx=0;if(b.t<=0){b.st="walk";b.t=rand(1.2,2.2)/sp}break;
   }
   b.vy+=900*DT;const r=this.move(b,b.vx*DT,b.vy*DT,false);if(r.d){b.vy=0;b.onGround=true}else b.onGround=false;
 },
 dragon(b,gy,dx,dist){const sp=b.rage?1.4:1,p=this.p;const fly=()=>{b.frame=(b.anim*5|0)%2};
   const mouth=()=>({x:b.face<0?b.x+2:b.x+b.w-2,y:b.y+24});
   const to=(tx,ty,s)=>{const ddx=tx-b.x,ddy=ty-b.y,d=Math.hypot(ddx,ddy);if(d<2)return true;const v=Math.min(d,s*DT);b.x+=ddx/d*v;b.y+=ddy/d*v;return false};
   switch(b.st){
    case "intro":fly();if(b.t<=0){b.st="hover";b.t=1.5}break;
    case "hover":fly();b.face=Math.sign(dx)||b.face;if(!b.tx||Math.random()<0.01)b.tx=rand(30,this.W*16-100);to(b.tx,gy-86+Math.sin(b.anim*2)*5,70*sp);
      if(b.t<=0){const r=Math.random();if(r<0.3){b.st="balls";b.n=3;b.t=0.4}else if(r<0.55){b.st="breathGo";}else if(r<0.8){b.st="diveGo";b.side=p.x<this.W*8?1:-1}else{b.st="landGo"}}break;
    case "balls":b.frame=2;b.face=Math.sign(dx)||b.face;if(b.t<=0){const m=mouth(),a=Math.atan2(p.y+11-m.y,p.x+5-m.x);this.proj.push({type:"fireball",x:m.x-4,y:m.y-4,w:8,h:8,vx:Math.cos(a)*130*sp,vy:Math.sin(a)*130*sp,life:3});Audio2.sfx("dash");
      b.n--;b.t=0.35;if(b.n<=0){b.st="hover";b.t=rand(1.2,2)}}break;
    case "breathGo":fly();b.face=Math.sign(dx)||b.face;if(to(Math.max(16,Math.min(this.W*16-80,p.x+5-b.w/2-b.face*30)),gy-86,140*sp)){b.st="breath";b.t=1.5}break;
    case "breath":b.frame=2;if(Math.random()<0.5){const m=mouth();this.proj.push({type:"fire",x:m.x-5,y:m.y,w:10,h:10,vx:b.face*rand(30,70),vy:rand(110,150),life:1.4})}
      if(b.t<=0){b.st="hover";b.t=rand(1,1.8)}break;
    case "diveGo":fly();{const sx=b.side>0?this.W*16-16-b.w:16;if(to(sx,gy-38,160*sp)){b.st="dive";b.face=b.side>0?-1:1;b.t=3}}break;
    case "dive":b.frame=1;b.x+=b.face*200*sp*DT;b.y=gy-38;if(b.x<10||b.x+b.w>this.W*16-10){b.x=Math.max(10,Math.min(this.W*16-10-b.w,b.x));b.st="hover";b.t=rand(1.2,2)}break;
    case "landGo":fly();if(to(Math.max(16,Math.min(this.W*16-80,b.x)),gy-b.h,130)){b.st="land";b.t=2.6;this.shake=0.3;Audio2.sfx("boom");for(const d of [-1,1])this.proj.push({type:"wave",x:b.x+b.w/2-7,y:gy-12,gy,w:14,h:12,vx:d*140,vy:0,life:2})}break;
    case "land":b.frame=0;b.face=Math.sign(dx)||b.face;if(b.t<=0){b.st="hover";b.t=rand(1.2,2)}break;
   }
 },
 hitBoss(hb){const b=this.boss,p=this.p,d=this.dmgRoll();b.hp-=d;b.flash=0.1;this.pop(b.x+b.w/2,b.y-4,"-"+d,"#ffe14a","#7a1a1a");this.addCombo();this.score+=d;this.gainMP(8);
   this.hitstop=0.05;this.slashSpark(Math.max(b.x,Math.min(b.x+b.w,hb.x+hb.w/2)),Math.max(b.y,Math.min(b.y+b.h,hb.y+hb.h/2)));Audio2.sfx("hit");
   if(p.atkDir==="down")this.pogo();else if(p.atkDir==="side"){p.vx=-p.face*80;this.move(p,-p.face*4,0)}
   if(b.hp<=0){this.bossDie();return}
   if(b.qs.length&&b.hp/b.max<b.qs[0]){b.qs.shift();b.st="stagger";b.t=0.7;b.vx=0;this.proj=[];this.pop(b.x+b.w/2,b.y-16,"STUNNED!","#9ef0ff")}},
 bossDie(){const b=this.boss;b.hp=0;b.st="dead";b.t=2;this.proj=[];this.enemies=[];Audio2.stopBgm();Audio2.sfx("boom");this.shake=1;this.score+=5000},
});
