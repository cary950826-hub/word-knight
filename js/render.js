Object.assign(Game,{
 drawSpr(def,fi,fx,fy,flip,white,alpha){if(!def)return;const fr=def.frames[Math.max(0,Math.min(def.frames.length-1,fi|0))];if(!fr||(fr.complete===false))return;
   const ctx=this.ctx;let src=fr;if(white){fr._w=fr._w||whiteOf(fr);src=fr._w}
   const sc=def.s||1,w=(fr.naturalWidth||fr.width)/sc,h=(fr.naturalHeight||fr.height)/sc,ox=def.ox/sc,oy=def.oy/sc;
   const x=Math.round((fx-this.cam.x+this.sx)*S)/S,y=Math.round((fy-this.cam.y+this.sy)*S)/S;
   if(alpha!=null)ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=!!def.art;
   if(flip){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(src,-(w-ox),-oy,w,h);ctx.restore()}
   else ctx.drawImage(src,x-ox,y-oy,w,h);
   ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false},
 icon(def,x,y,size){const fr=def.frames[0];if(!fr||fr.complete===false)return;const sc=def.s||1,w=(fr.naturalWidth||fr.width)/sc,h=(fr.naturalHeight||fr.height)/sc;
   const k=size?Math.min(size/w,size/h):1;this.ctx.imageSmoothingEnabled=!!def.art;this.ctx.drawImage(fr,x,y,w*k,h*k);this.ctx.imageSmoothingEnabled=false},
 R(x,y,w,h,c){this.ctx.fillStyle=c;this.ctx.fillRect(Math.round((x-this.cam.x+this.sx)*S)/S,Math.round((y-this.cam.y+this.sy)*S)/S,w,h)},
 render(){const ctx=this.ctx,T=this.theme;if(!this.p)return;ctx.setTransform(S,0,0,S,0,0);ctx.imageSmoothingEnabled=false;const camR={x:this.cam.x,y:this.cam.y};this.cam={x:Math.round(camR.x*S)/S,y:Math.round(camR.y*S)/S};
   this.sx=this.shake>0?Math.round(rand(-2,2)):0;this.sy=this.shake>0?Math.round(rand(-2,2)):0;
   // background
   const art=window.ART_BG&&window.ART_BG[T.bgArt];
   if(art&&art.complete){ctx.imageSmoothingEnabled=true;const sc=VH/art.height,w=Math.round(art.width*sc);const sh=Math.floor(this.cam.x*0.2);let i=Math.floor(sh/w);
     for(let x=i*w-sh;x<VW;x+=w,i++){if(i%2===0)ctx.drawImage(art,x,0,w,VH);else{ctx.save();ctx.translate(x+w,0);ctx.scale(-1,1);ctx.drawImage(art,0,0,w,VH);ctx.restore()}}
     ctx.imageSmoothingEnabled=false;ctx.fillStyle="rgba(10,12,30,0.18)";ctx.fillRect(0,0,VW,VH)}
   else{let ox=-Math.floor(this.cam.x*0.15)%640;ctx.drawImage(this.bg.far,ox,0);ctx.drawImage(this.bg.far,ox+640,0);
     ox=-Math.floor(this.cam.x*0.4)%640;const oy=-Math.floor(this.cam.y*0.3);ctx.drawImage(this.bg.mid,ox,oy);ctx.drawImage(this.bg.mid,ox+640,oy)}
   // tiles
   const tx0=Math.floor(this.cam.x/TILE)-1,tx1=tx0+VW/TILE+2,ty0=Math.floor(this.cam.y/TILE),ty1=ty0+Math.ceil(VH/TILE)+1;const lf=(this.t*3|0)%2;
   for(let ty=ty0;ty<=ty1&&ty<this.H;ty++)for(let tx=tx0;tx<=tx1;tx++){const c=this.tileAt(tx,ty);if(c===".")continue;
     const x=tx*TILE-this.cam.x+this.sx,y=ty*TILE-this.cam.y+this.sy;
     if(c==="#"){if(tx<0||tx>=this.W)continue;ctx.drawImage(this.tileAt(tx,ty-1)==="#"||ty===0?this.tiles.fill:this.tiles.top,x,y)}
     else if(c==="=")ctx.drawImage(this.tiles.plat,x,y);
     else if(c==="^")ctx.drawImage(this.tiles.spike,x,y);
     else if(c==="~"){if(this.tileAt(tx,ty-1)==="~"){ctx.fillStyle=T.liquid[0];ctx.fillRect(x,y,16,16)}else ctx.drawImage(this.tiles.liq[lf],x,y)}
     else if(c==="b"){const s=this.spells.find(s=>s.bridge.some(b=>b[0]===tx&&b[1]===ty));if(s&&s.done)ctx.drawImage(this.tiles.bridge,x,y);else if(s&&s.active&&lf)ctx.drawImage(this.tiles.bridgeGhost,x,y)}}
   // gates
   for(const g of this.gates){if(g.rise>=g.h)continue;const top=g.rise;for(let y=0;y<g.h-top;y+=16){const h=Math.min(16,g.h-top-y);this.ctx.drawImage(this.tiles.gate,0,0,16,h,g.x-this.cam.x+this.sx,y-this.cam.y+this.sy,16,h)}
     if(!g.open){const by=g.h-34+Math.sin(this.t*4)*2;this.R(g.x-3,by,22,16,"#f4c430");this.R(g.x-2,by+1,20,14,"#1a1c2c");drawText(ctx,"?",Math.round(g.x+5-this.cam.x),Math.round(by+4-this.cam.y),"#ffe14a",1)}}
   // props
   for(const s of this.spells)this.drawSpr(SPR.sign,0,s.x+8,s.y+16,false);
   for(const f of this.flags)this.drawSpr(SPR.flag,f.on?1:0,f.x+2,f.y+32,false);
   if(this.exit)this.drawSpr(SPR.exit,0,this.exit.x+12,this.exit.y+40,false);
   for(const c of this.coins)this.drawSpr(SPR.coin,(this.t*8+c.x)%4,c.x+4,c.y+8,false);
   for(const k of this.pickups)if(!k.got)this.drawSpr(SPR[k.type]||SPR.scroll,0,k.x+k.w/2,k.y+k.h+Math.sin(this.t*3)*1.5,false);
   for(const s of this.spells)if(s.active)for(const o of s.orbs){if(o.got)continue;const x=o.x,y=o.y;
     this.R(x+2,y,8,12,o.flash>0?"#e43b44":"#29366f");this.R(x,y+2,12,8,o.flash>0?"#e43b44":"#29366f");this.R(x+1,y+1,10,10,o.flash>0?"#ff5a5a":"#3b5dc9");this.R(x+2,y+2,3,2,"#9ef0ff");
     drawText(ctx,o.letter,Math.round(x+4-this.cam.x+this.sx),Math.round(y+3-this.cam.y+this.sy),"#ffffff",1,"#1a1c2c")}
   // carriage
   if(this.carriage){const c=this.carriage;const bob=c.stopped?0:((c.anim*6|0)%2);
     const cs=SPR.carriage.s||1,hs=SPR.horses.s||1;const hx=SPR.horses.art?c.x+25+(SPR.carriage.frames[0].naturalWidth-SPR.carriage.ox)/cs+SPR.horses.ox/hs-6:c.x+54;this.drawSpr(SPR.horses,c.stopped?0:(c.anim*8|0)%4,hx,c.y+34,false);
     this.drawSpr(SPR.carriage,c.hp<50?1:0,c.x+25,c.y+34+bob*0,false,c.hurt>0&&(this.t*20|0)%2);
     if(c.hp<50&&Math.random()<0.15)this.fx.push({type:"smoke",x:c.x+rand(30,46),y:c.y,vy:-20,t:1})}
   // enemies
   for(const e of this.enemies){const d=SPR[e.spr];const fy=e.type==="t"?e.homeY:e.y+e.h;this.drawSpr(d,e.frame,e.x+e.w/2,fy+(d.art?0:0),e.face>0,e.flash>0)}
   // boss
   if(this.boss){const b=this.boss;const d=SPR[b.kind];if(!(b.st==="dead"&&(this.t*10|0)%2))this.drawSpr(d,b.frame,b.x+b.w/2,b.y+b.h,b.face>0,b.flash>0)}
   // player
   const p=this.p;if(p.dead<=0&&!(p.inv>0&&(this.t*20|0)%2)){const K=this.knightSpr;let a=K.idle,f=(p.anim*4|0)%4;
     if(p.hurtT>0)a=K.hurt;else if(p.healT>0)a=K.heal;else if(p.dashT>0)a=K.dash;else if(p.atkT>0){a=p.atkDir==="up"?K.up:p.atkDir==="down"?K.down:(p.atkT>0.17?K.atkWind:K.atk);f=0}
     else if(!p.onGround)a=p.vy<0?K.jump:K.fall;else if(Math.abs(p.vx)>1){a=K.run;f=(p.anim*10|0)%4}
     const KA=Save.d.cape==='red'&&SPR.knightRed?SPR.knightRed:SPR.knightArt;let ad=null,af=0;
     if(KA&&KA.idle){if(p.hurtT>0){ad=KA.hurt;af=0}else if(p.healT>0){ad=KA.idle;af=0}else if(p.guard){if(KA.guard){ad=KA.guard;af=p.blockT>0?3:p.guardT<0.1?0:1+((p.anim*3|0)%2)}else{ad=KA.idle;af=0}}else if(p.dashT>0){ad=KA.dash;af=(p.anim*12|0)%2}
       else if(p.atkT>0){ad=KA.atk;af=Math.min(3,Math.floor((0.22-p.atkT)/0.22*4))}else if(!p.onGround){ad=p.vy<0?KA.jump:KA.fall;af=0}
       else if(Math.abs(p.vx)>1){ad=KA.run;af=(p.anim*10|0)%KA.run.frames.length}else{ad=KA.idle;af=(p.anim*4|0)%KA.idle.frames.length}}
     if(ad)this.drawSpr(ad,af,p.x+5,p.y+p.h,p.face<0);else this.drawSpr({frames:a,ox:K.ox,oy:K.oy},f,p.x+5,p.y+p.h,p.face<0);
     if(p.healT>0){const r=p.healT*14;for(let i=0;i<8;i++){const an=i/8*Math.PI*2+this.t*4;this.R(p.x+5+Math.cos(an)*(14-r*0.6),p.y+11+Math.sin(an)*(14-r*0.6),2,2,"#9ef0ff")}}
     if(p.guard&&!(KA&&KA.guard))this.drawGuard(p);
     if(p.atkT>0.04)this.drawSlash(p)}
   if(p.dead>0&&SPR.knightArt&&SPR.knightArt.hurt)this.drawSpr((Save.d.cape==='red'&&SPR.knightRed||SPR.knightArt).hurt,1,p.x+5,p.y+p.h,p.face<0);
   // projectiles
   for(const pr of this.proj)this.drawProj(pr);
   // fx
   for(const f of this.fx){if(f.type==="spark")this.R(f.x,f.y,2,2,f.c);else if(f.type==="line")this.R(f.x,f.y,8,1,"#ffffff");
     else if(f.type==="smoke"){this.R(f.x,f.y,5,4,"#8b93a6");this.R(f.x+1,f.y-1,3,1,"#c2c8d6")}
     else if(f.type==="boom"){const s=(0.4-f.t)*30+4;this.R(f.x-s/2,f.y-s/2,s,s,f.t>0.25?"#ffffff":f.t>0.12?"#ffe14a":"#f08a24")}}
   for(const q of this.pops){const w=textW(q.text);drawText(ctx,q.text,Math.round(q.x-w/2-this.cam.x),Math.round(q.y-this.cam.y),q.c,1,q.sh)}
   this.drawHUD();this.cam=camR;
 },
 drawGuard(p){const f=p.face,x0=Math.round(p.x+5+f*6-(f<0?8:0)),y0=Math.round(p.y+4),R=(dx,dy,w,h,c)=>this.R(x0+(f>0?dx:8-dx-w),y0+dy,w,h,c);
   // kite shield: gold rim, blue field, silver cross
   R(1,0,6,1,"#f4c430");R(0,1,8,8,"#f4c430");R(1,9,6,2,"#f4c430");R(2,11,4,1,"#f4c430");R(3,12,2,1,"#f4c430");
   R(1,1,6,8,"#2c4fa8");R(2,9,4,2,"#2c4fa8");R(3,11,2,1,"#2c4fa8");R(1,1,6,1,"#5a7fe0");R(1,1,1,7,"#5a7fe0");
   R(3,2,2,8,"#e8ecf4");R(1,4,6,2,"#e8ecf4");R(7,1,1,8,"#a8741c");
   if(p.blockT>0){const a=p.blockT/0.18;for(let i=-3;i<=3;i++){const ang=i*0.32;this.R(p.x+5+f*(12+Math.cos(ang)*6),p.y+10+Math.sin(ang)*14,2,2,a>0.5?"#ffffff":"#9ef0ff")}}},
 drawSlash(p){const ctx=this.ctx,prog=1-(p.atkT-0.04)/0.18;const cx=p.x+5-this.cam.x+this.sx,cy=p.y+11-this.cam.y+this.sy;
   let a0,a1,rad=24;if(p.atkDir==="up"){a0=-Math.PI*0.95;a1=-Math.PI*0.05;}else if(p.atkDir==="down"){a0=Math.PI*0.05;a1=Math.PI*0.95}
   else if(p.face>0){a0=-Math.PI*0.55;a1=Math.PI*0.45}else{a0=Math.PI*0.55;a1=Math.PI*1.55}
   const end=a0+(a1-a0)*Math.min(1,prog*1.6),start=a0+(a1-a0)*Math.max(0,prog*1.6-0.7);const ox=p.atkDir==="side"?p.face*8:0,oy=p.atkDir==="up"?-8:p.atkDir==="down"?10:0;
   for(let a=start;a<end;a+=0.03)for(let r=0;r<5;r++){const R0=rad-r;ctx.fillStyle=r<1?"#ffffff":r<3?"#9ef0ff":"#29adff";ctx.fillRect(Math.round(cx+ox+Math.cos(a)*R0),Math.round(cy+oy+Math.sin(a)*R0),1,1)}},
 drawProj(pr){const t=pr.type;
   if(t==="arrow"){const ctx=this.ctx;ctx.save();ctx.translate(Math.round(pr.x+4-this.cam.x),Math.round(pr.y+1-this.cam.y));ctx.rotate(Math.atan2(pr.vy,pr.vx)+Math.PI);ctx.drawImage(SPR.arrow.frames[0],-7,-2);ctx.restore()}
   else if(t==="orb"){this.R(pr.x,pr.y+1,8,6,"#c050ff");this.R(pr.x+1,pr.y,6,8,"#c050ff");this.R(pr.x+2,pr.y+2,3,3,"#ff9ef0")}
   else if(t==="rock"){this.R(pr.x,pr.y+2,12,8,"#7d8a99");this.R(pr.x+2,pr.y,8,12,"#7d8a99");this.R(pr.x+2,pr.y+2,4,3,"#a6b4c2");this.R(pr.x+1,pr.y+9,10,2,"#566c86")}
   else if(t==="fireball"||t==="fire"){const f=(this.t*12|0)%2;this.R(pr.x,pr.y+1,pr.w,pr.h-2,"#f08a24");this.R(pr.x+1,pr.y,pr.w-2,pr.h,"#f08a24");this.R(pr.x+2,pr.y+2,pr.w-4,pr.h-4,f?"#ffe14a":"#fff1a8")}
   else if(t==="wave"){const f=(this.t*16|0)%2;this.R(pr.x,pr.y+4,14,8,"#c9a67a");this.R(pr.x+2,pr.y+f*2,10,6,"#e8d8b0");this.R(pr.x+4,pr.y-2+f,6,4,"#ffffff")}},
 panel(x,y,w,h){const R=(a,b,c,d,e)=>{this.ctx.fillStyle=e;this.ctx.fillRect(a,b,c,d)};R(x,y,w,h,"#b8860b");R(x+1,y+1,w-2,h-2,"#f4c430");R(x+2,y+2,w-4,h-4,"#1a1c2c");R(x+3,y+3,w-6,1,"#29366f")},
 drawHUD(){const ctx=this.ctx,p=this.p,R=(a,b,c,d,e)=>{ctx.fillStyle=e;ctx.fillRect(a,b,c,d)};
   const lw=Math.max(92,31+p.maxhp*8+4);this.panel(2,2,lw,30);R(5,5,22,22,"#29366f");this.icon(SPR.portraitArt||SPR.portrait,7,6,18);
   for(let i=0;i<p.maxhp;i++)ctx.drawImage((i<p.hp?SPR.heart:SPR.heartE).frames[0],29+i*8,5);
   drawText(ctx,"MP",29,14,"#29adff",1);R(42,14,46,6,"#0b0d1a");R(43,15,Math.round(44*p.mp/99),4,"#29adff");R(43,15,Math.round(44*p.mp/99),1,"#9ef0ff");if(p.mp>=33)R(43+14,14,1,6,"#f4c430");
   drawText(ctx,"LIVES X"+Math.max(0,this.lives),29,23,"#ffffff",1);
   const L=this.level;let title=L.name,bar=null;
   if(this.carriage){title="ESCORT THE ROYAL CARRIAGE";bar=[this.carriage.hp/this.carriage.max,"#f08a24","#ffd27a"]}
   if(this.boss){title=this.boss.name;bar=[Math.max(0,this.boss.hp)/this.boss.max,"#e43b44","#ff9aa2"]}
   const M=VW/2;const cw=bar?160:Math.max(90,textW(title)+16),cx=M-cw/2;this.panel(cx,2,cw,bar?30:22);
   drawText(ctx,"STAGE "+L.id,M-textW("STAGE "+L.id)/2,5,"#f4c430",1);drawText(ctx,title,M-textW(title)/2,13,"#ffffff",1);
   if(bar){const bx=M-72;R(bx,22,144,7,"#0b0d1a");R(bx+1,23,142,5,"#3b1d1d");R(bx+1,23,Math.round(142*bar[0]),5,bar[1]);R(bx+1,23,Math.round(142*bar[0]),1,bar[2]);for(let i=1;i<8;i++)R(bx+1+i*18,23,1,5,"#0b0d1a");
     if(this.boss)for(const q of this.boss.qs)R(bx+1+Math.round(142*q),21,1,9,"#9ef0ff")}
   if(this.boss&&this.boss.st!=="dead"){const b=this.boss,sx=b.x+b.w/2-this.cam.x;if(sx<0||sx>VW){const left=sx<0,ax=left?4:VW-12,ay=Math.max(50,Math.min(VH-30,b.y+b.h/2-this.cam.y)),bl=(this.t*4|0)%2?"#ffe14a":"#e43b44";
     for(let i=0;i<4;i++)R(left?ax+i:ax+7-i,ay-i,1,i*2+1,bl);drawText(ctx,"BOSS",left?ax+6:ax-20,ay-3,bl,1)}}
   if(this.boss&&this.boss.st!=="dead"&&this.boss.quizT!==undefined){const qt="ENGLISH QUIZ IN "+Math.max(0,Math.ceil(this.boss.quizT)),qw=textW(qt)+10;this.panel(M-qw/2,33,qw,11);drawText(ctx,qt,M-textW(qt)/2,35,this.boss.quizT<=3?"#ffe14a":"#9ef0ff",1)}
   this.panel(VW-84,2,82,30);
   drawText(ctx,"SCORE",VW-80,5,"#f4c430",1);const sc=String(Math.min(999999,this.score)).padStart(6,"0");drawText(ctx,sc,VW-6-textW(sc),5,"#ffffff",1);
   const tm=Math.ceil(this.time),ts=Math.floor(tm/60)+":"+String(tm%60).padStart(2,"0");drawText(ctx,"TIME",VW-80,14,"#f4c430",1);drawText(ctx,ts,VW-6-textW(ts),14,tm<30?"#ff5a5a":"#ffffff",1);
   this.icon(SPR.coin,VW-80,22,7);drawText(ctx,"X "+this.coinCount,VW-70,23,"#ffffff",1);
   if(this.banner.t>0&&this.banner.t<2.1){const a="STAGE "+L.id,b=L.name;R(0,70,VW,36,"rgba(26,28,44,0.85)");R(0,70,VW,1,"#f4c430");R(0,105,VW,1,"#f4c430");
     drawText(ctx,a,M-textW(a,2)/2,75,"#f4c430",2);drawText(ctx,b,M-textW(b)/2,94,"#ffffff",1)}
   if(this.boss&&this.boss.st==="intro"){const n="WARNING!";if((this.t*4|0)%2)drawText(ctx,n,M-textW(n,2)/2,110,"#ff5a5a",2)}
 },
});

