// Placeholder 16-bit sprites drawn in code. Gemini art (window.ART) replaces these when present.
const OL="#1a1c2c";
const SPR={};
function mkFrames(n,w,h,fn,ol=OL){const a=[];for(let i=0;i<n;i++)a.push(sprite(w,h,(R,x)=>fn(R,i,x),ol));return a}
// ---------------- KNIGHT ----------------
function drawKnight(R,o){
  const BX=8,BY=12,cape=o.cape||"#3b5dc9",capeD=o.capeD||"#29366f",capeL=o.capeL||"#5b7de0";
  const r=(x,y,w,h,c)=>R(x+BX,y+BY,w,h,c);
  const hx=o.hx||0,hy=(o.bob||0);
  // cape
  if(o.dash){r(-6,11+hy,15,5,capeD);r(-4,11+hy,12,3,cape);}
  else if(o.capeUp){r(3,5+hy,6,10,capeD);r(4,6+hy,4,8,cape);}
  else {r(3,10+hy,6,14,capeD);r(4,10+hy,4,12,cape);r(5,11+hy,1,9,capeL);r(1,20+hy,4,5,capeD);}
  // legs
  const L=o.legL||[0,0],Rg=o.legR||[0,0];
  if(o.kneel){r(8,22,5,4,"#8b93a6");r(14,24,6,3,"#8b93a6");r(7,26,6,2,"#3b4256");r(16,26,5,2,"#3b4256");}
  else{
  r(9+L[0],21+L[1],3,6,"#8b93a6");r(9+L[0],21+L[1],1,5,"#c2c3c7");r(8+L[0],26+L[1],5,2,"#3b4256");
  r(15+Rg[0],21+Rg[1],3,6,"#8b93a6");r(15+Rg[0],26+Rg[1],5,2,"#3b4256");}
  const ty=(o.kneel?3:0)+hy;
  // torso
  r(7+hx,10+ty,12,12,"#c2c3c7");r(8+hx,11+ty,3,9,"#ffffff");r(16+hx,11+ty,3,11,"#8b93a6");r(7+hx,19+ty,12,2,"#f4c430");r(12+hx,19+ty,2,2,"#fff1a8");
  // helmet
  r(8+hx,1+ty,10,9,"#c2c3c7");r(9+hx,2+ty,3,6,"#ffffff");r(16+hx,2+ty,2,7,"#8b93a6");r(12+hx,5+ty,6,2,"#1a1c2c");r(14+hx,5+ty,1,1,"#29adff");
  r(10+hx,-1+ty,4,2,cape);r(8+hx,-1+ty,2,2,capeL);
  // shield
  if(!o.noShield){r(3+hx,11+ty,7,10,"#3b5dc9");r(3+hx,11+ty,7,1,"#f4c430");r(3+hx,20+ty,7,1,"#f4c430");r(3+hx,11+ty,1,10,"#f4c430");r(9+hx,11+ty,1,10,"#f4c430");r(6+hx,13+ty,1,6,"#f4c430");r(4+hx,15+ty,5,1,"#f4c430");}
  // sword arm
  const blade="#e8f4ff",bladeS="#9fb4d9",gold="#f4c430";
  switch(o.arm){
    case "fwd": r(18+hx,11+ty,7,3,"#c2c3c7");r(18+hx,11+ty,7,1,"#ffffff");r(25+hx,9+ty,2,7,gold);r(27+hx,11+ty,11,2,blade);r(27+hx,12+ty,11,1,bladeS);break;
    case "back": r(15+hx,6+ty,4,6,"#c2c3c7");r(13+hx,5+ty,3,3,"#8b93a6");r(4+hx,4+ty,10,2,blade);r(4+hx,5+ty,10,1,bladeS);r(14+hx,2+ty,2,6,gold);break;
    case "up": r(17+hx,2+ty,3,9,"#c2c3c7");r(16+hx,1+ty,6,2,gold);r(18+hx,-11+ty,2,12,blade);r(19+hx,-11+ty,1,12,bladeS);break;
    case "down": r(17+hx,14+ty,3,8,"#c2c3c7");r(15+hx,22+ty,7,2,gold);r(17+hx,24+ty,2,12,blade);r(18+hx,24+ty,1,12,bladeS);break;
    case "plant": r(18+hx,12+ty,3,6,"#c2c3c7");r(17+hx,17+ty,6,2,gold);r(19+hx,19+ty,2,9,blade);break;
    default: r(18+hx,12+ty,3,7,"#c2c3c7");r(18+hx,12+ty,3,1,"#ffffff");r(17+hx,17+ty,6,2,gold);r(19+hx,3+ty,2,14,blade);r(20+hx,3+ty,1,14,bladeS);
  }
}
function buildKnight(capeColor){
  const cc=capeColor==="red"?{cape:"#c0283c",capeD:"#7a1a2a",capeL:"#ff5a6a"}:{};
  const W=50,H=52,F=(arr)=>arr.map(o=>sprite(W,H,(R)=>drawKnight(R,Object.assign({},cc,o))));
  return {ox:8+13+1,oy:12+28+1,
    idle:F([{bob:0},{bob:0},{bob:1},{bob:1}]),
    run:F([{legL:[2,0],legR:[-2,-1],bob:0},{legL:[0,-1],legR:[0,0],bob:-1},{legL:[-2,-1],legR:[2,0],bob:0},{legL:[0,0],legR:[0,-1],bob:-1}]),
    jump:F([{legL:[1,-3],legR:[0,-2]}]),fall:F([{capeUp:1,legL:[0,1],legR:[0,1]}]),
    atkWind:F([{arm:"back"}]),atk:F([{arm:"fwd",hx:1}]),up:F([{arm:"up"}]),down:F([{arm:"down",legL:[1,-3],legR:[0,-2]}]),
    dash:F([{dash:1,hx:2,arm:"fwd",legL:[-2,0],legR:[2,-1]}]),hurt:F([{hx:-1,arm:"back",legL:[-1,0],legR:[1,0]}]),
    heal:F([{kneel:1,arm:"plant"}]),dead:F([{kneel:1,arm:"plant",bob:2}])};
}
// ---------------- PRINCESS / MENTOR ----------------
SPR.princess={ox:9,oy:31,frames:mkFrames(2,16,30,(R,i)=>{
  R(3,2,10,16,"#ffd94a");R(4,3,8,7,"#ffd9c0");R(5,6,1,1,OL);R(9,6,1,1,OL);R(6,8,3,1,"#e06080");
  R(4,1,8,2,"#ffd94a");R(5,0,1,1,"#f4c430");R(7,-1,2,2,"#f4c430");R(10,0,1,1,"#f4c430");R(7,0,1,1,"#ff4d6d");
  R(3,11,10,6,"#ff8fb4");R(1,16,14,13,"#ff8fb4");R(2,17,4,11,"#ffc2d8");R(1,27,14,2,"#ffffff");R(6,11,4,2,"#ffffff");
  if(i==1){R(12,4,2,8,"#ffd9c0");R(12,3,3,2,"#ffd9c0")}else{R(6,15,4,2,"#ffd9c0")}
})};
SPR.mentor={ox:10,oy:33,frames:mkFrames(2,20,32,(R,i)=>{
  R(5,8,10,24,"#29366f");R(6,9,3,20,"#3b5dc9");R(9,14,1,1,"#f4c430");R(12,22,1,1,"#f4c430");R(7,26,1,1,"#f4c430");
  R(5,-0,10,4,"#29366f");R(7,-4,6,4,"#29366f");R(9,-7,3,3,"#29366f");R(4,3,12,2,"#3b5dc9");
  R(6,5,8,5,"#ffd9c0");R(7,7,1,1,OL);R(11,7,1,1,OL);R(6,9,8,9,"#ffffff");R(7,17,6,3,"#e8e8f0");
  R(0,2,2,30,"#8a5a3c");R(-1,-1+i,4,4,i?"#9ef0ff":"#29adff");
  R(13,16,6,5,"#f4e8d0");R(16,16,1,5,"#8a5a3c");
})};
// ---------------- CARRIAGE & HORSES ----------------
function carriageFrame(R,dmg){
 R(4,4,48,4,"#1d3a8a");R(8,1,40,3,"#1d3a8a");R(24,-1,8,3,"#f4c430");R(26,-1,4,1,"#fff1a8");
 R(2,8,52,24,"#2a4aa8");R(2,8,52,2,"#f4c430");R(2,30,52,2,"#f4c430");R(2,8,2,24,"#f4c430");R(52,8,2,24,"#f4c430");R(4,10,48,2,"#3d63c9");
 R(8,12,18,14,"#f4c430");R(9,13,16,12,"#29366f");
 R(13,15,8,8,"#ffd94a");R(14,16,6,6,"#ffd9c0");R(15,18,1,1,OL);R(18,18,1,1,OL);R(16,20,2,1,"#e06080");
 R(14,13,6,2,"#f4c430");R(17,12,1,1,"#ff4d6d");R(12,22,10,3,"#ff8fb4");R(22,14,2,6,"#ffd9c0");
 R(30,12,16,18,"#f4c430");R(31,13,14,16,"#1d3a8a");R(37,13,2,16,"#f4c430");R(42,20,2,2,"#fff1a8");
 R(4,32,48,3,"#3b2a1c");R(53,10,3,6,"#f4c430");R(54,11,1,4,"#fff1a8");
 if(dmg){R(46,24,1,3,"#11205a");R(47,26,2,1,"#11205a");R(5,26,2,1,"#11205a");R(6,27,1,2,"#11205a");R(28,14,1,5,"#11205a");R(29,18,2,1,"#11205a");R(20,8,6,2,"#1d3a8a")}
}
SPR.carriage={ox:28,oy:50,frames:[0,1].map(d=>sprite(56,50,(R)=>{carriageFrame(R,d);
  for(const wx of [5,39]){const s=14,m=6.5;for(let yy=0;yy<s;yy++)for(let xx=0;xx<s;xx++){const dd=Math.hypot(xx-m,yy-m);
   if(dd<=m+0.3&&dd>m-2.2)R(wx+xx,34+yy,1,1,"#5a3a26");else if(dd<=1.6)R(wx+xx,34+yy,1,1,"#f4c430");else if(dd<m-2&&(Math.abs(xx-m)<0.7||Math.abs(yy-m)<0.7))R(wx+xx,34+yy,1,1,"#8a5a3c")}}}))};
SPR.horses={ox:2,oy:27,frames:mkFrames(4,44,26,(R,i)=>{
  const leg=[[0,2],[2,0],[0,-1],[-2,1]][i];
  for(const [dx,dy,b,s] of [[12,-4,"#c9ccd6","#9aa0b0"],[0,0,"#f2f2f5","#c9ccd6"]]){
   R(dx+4,dy+8,18,9,b);R(dx+5,dy+15,16,2,s);R(dx+20,dy+3,5,9,b);R(dx+22,dy+2,6,6,b);R(dx+26,dy+5,3,3,b);R(dx+27,dy+6,1,1,OL);R(dx+24,dy+4,1,1,OL);
   R(dx+19,dy+2,3,8,"#8b93a6");R(dx+1,dy+8,4,8,"#8b93a6");
   R(dx+5+leg[0],dy+17,2,7,s);R(dx+9-leg[0],dy+17,2,7,b);R(dx+17+leg[1],dy+17,2,7,s);R(dx+20-leg[1],dy+16,2,7,b);
   R(dx+4,dy+11,18,2,"#c0283c");R(dx+12,dy+8,4,3,"#f4c430");R(dx+22,dy+7,4,1,"#f4c430");}
})};
// ---------------- ENEMIES ----------------
SPR.slime={ox:10,oy:15,frames:mkFrames(4,18,14,(R,i)=>{
  const sq=[[0,0],[2,-2],[-1,2],[1,-1]][i];const w=14+sq[0],h=10+sq[1],x0=(18-w)/2|0,y0=14-h;
  R(x0+2,y0,w-4,h,"#38b764");R(x0,y0+2,w,h-2,"#38b764");R(x0+1,y0+h-3,w-2,3,"#257179");R(x0+3,y0+1,3,2,"#a7f070");
  R(x0+3,y0+4,2,3,"#ffffff");R(x0+w-6,y0+4,2,3,"#ffffff");R(x0+3,y0+5,1,2,OL);R(x0+w-6,y0+5,1,2,OL);})};
SPR.wolf={ox:14,oy:17,frames:mkFrames(4,28,16,(R,i)=>{
  const l=[[0,1],[2,0],[0,-1],[-2,0]][i];
  R(6,4,16,7,"#7d8a99");R(7,5,13,2,"#a6b4c2");R(6,9,15,2,"#566c86");
  R(0,3,8,6,"#7d8a99");R(0,6,3,2,"#566c86");R(1,0,2,3,"#7d8a99");R(5,0,2,3,"#7d8a99");R(3,4,2,1,"#ff3a3a");R(0,8,3,1,"#ffffff");
  R(21,3,7,3,"#7d8a99");R(25,2,3,2,"#a6b4c2");
  R(5+l[0],10,3,5,"#566c86");R(9-l[0],10,2,5,"#7d8a99");R(17+l[1],10,2,5,"#566c86");R(20-l[1],10,3,5,"#7d8a99");})};
function orcBody(R,pose){
  R(5,8,12,12,"#7a5536");R(6,9,3,9,"#9a6e48");R(5,17,12,2,"#3b2a1c");
  R(6,0,10,9,"#4c8f3a");R(7,1,3,3,"#6cb84e");R(5,0,12,3,"#c0283c");R(15,2,4,2,"#c0283c");
  R(7,4,2,2,"#ffe14a");R(12,4,2,2,"#ffe14a");R(8,7,1,2,"#f4e8d0");R(13,7,1,2,"#f4e8d0");
  R(16,9,4,7,"#4c8f3a");
  const lg=pose==1?2:0;R(6+lg,20,4,6,"#4f3a2a");R(12-lg,20,4,6,"#4f3a2a");R(5+lg,25,6,2,"#2b1d14");R(12-lg,25,6,2,"#2b1d14");
  if(pose<2){R(1,8,5,8,"#4c8f3a");R(0,4,2,14,"#5a3a26");R(-1,2,6,5,"#a6b4c2");R(-1,2,6,1,"#ffffff");}
  else if(pose==2){R(2,2,5,6,"#4c8f3a");R(6,-6,2,12,"#5a3a26");R(4,-8,7,5,"#a6b4c2");R(4,-8,7,1,"#ffffff");}
  else {R(-2,10,8,4,"#4c8f3a");R(-12,11,12,2,"#5a3a26");R(-14,8,5,8,"#a6b4c2");R(-14,8,1,8,"#ffffff");}
}
// enemies face LEFT by default
SPR.orc={ox:18,oy:37,frames:mkFrames(4,36,36,(R,i)=>{R=((R0)=>(x,y,w,h,c)=>R0(x+14,y+9,w,h,c))(R);orcBody(R,i)})};
SPR.goblin={ox:8,oy:17,frames:mkFrames(3,16,16,(R,i)=>{
  R(3,0,7,6,"#6cb84e");R(0,2,3,2,"#6cb84e");R(10,2,3,2,"#6cb84e");R(4,2,2,1,"#ff3a3a");R(7,2,2,1,"#ff3a3a");R(5,4,3,1,"#2b3a2a");
  R(3,6,7,6,"#8a5a3c");R(4,6,2,6,"#a8754f");R(3,12,3,4,"#4c8f3a");R(7,12,3,4,"#4c8f3a");
  const pull=i==1?2:0;R(0,4,1,10,"#5a3a26");R(1,3,1,2,"#5a3a26");R(1,13,1,2,"#5a3a26");R(1,5,0+1,8,"#e8e8e8");
  R(1,8,3+pull,1,"#4c8f3a");if(i==1){R(-0,8,8,1,"#8a5a3c")}})};
SPR.skeleton={ox:18,oy:37,frames:mkFrames(4,36,36,(R0,i)=>{const R=(x,y,w,h,c)=>R0(x+12,y+8,w,h,c);
  R(6,0,9,8,"#e8e4d8");R(6,0,9,3,"#7d6a55");R(5,2,11,1,"#5a4a3a");R(7,4,2,2,"#29adff");R(12,4,2,2,"#29adff");R(8,7,5,1,"#a8a090");
  R(9,8,3,13,"#e8e4d8");for(let k=0;k<3;k++)R(6,10+k*3,9,1,"#e8e4d8");R(6,19,9,2,"#a8a090");
  const lg=i==1?2:0;R(7+lg,21,2,7,"#e8e4d8");R(12-lg,21,2,7,"#e8e4d8");
  R(14,10,5,9,"#8a5a3c");R(15,11,3,7,"#a8754f");
  if(i<2){R(4,10,2,7,"#e8e4d8");R(-2,15,8,1,"#a6b4c2");R(-2,14,1,3,"#a6b4c2");}
  else if(i==2){R(5,8,4,2,"#e8e4d8");R(8,3,1,8,"#a6b4c2");}
  else{R(0,12,6,2,"#e8e4d8");R(-12,12,12,2,"#a6b4c2");R(-12,12,12,1,"#ffffff");}})};
SPR.mage={ox:11,oy:32,frames:mkFrames(3,22,32,(R,i)=>{const b=i==1?1:0;
  R(4,2+b,12,10,"#4b2a7a");R(5,0+b,10,4,"#4b2a7a");R(7,-2+b,6,3,"#4b2a7a");R(6,5+b,8,6,"#1a0f2e");R(7,7+b,2,1,"#ffe14a");R(11,7+b,2,1,"#ffe14a");
  R(3,11+b,14,16,"#5f3a96");R(4,12+b,3,14,"#7a52b8");R(2,26+b,16,3,"#4b2a7a");
  R(0,4+b,2,24,"#5a3a26");R(-1,0+b,4,4,i==2?"#ff9ef0":"#c050ff");if(i==2){R(-3,-2,8,1,"#ff9ef0");R(1,-4,1,8,"#ff9ef0")}})};
SPR.tentacle={ox:14,oy:31,frames:mkFrames(3,28,30,(R,i)=>{
  R(0,25,28,5,"#257179");R(2,25,24,2,"#a7f070");
  const h=[6,20,14][i];
  R(9,26-h,10,h,"#7a3fa0");R(10,26-h,3,h,"#9a5fd0");R(10,27-h,8,6,"#7a3fa0");
  if(h>8){R(11,28-h,6,5,"#ffe14a");R(13,29-h,2,3,OL);}else{R(11,21,6,3,"#ffe14a");R(13,22,2,2,OL)}
  if(i>=1){const s=i==2?6:0;R(2,24-h/2-s,8,3,"#7a3fa0");R(0,22-h/2-s,3,3,"#7a3fa0");R(19,24-h/2+s/2,8,3,"#7a3fa0");R(25,22-h/2+s/2,3,3,"#7a3fa0");
   for(let k=0;k<3;k++){R(3+k*2,26-h/2-s,1,1,"#d9a0ff");R(20+k*2,26-h/2+s/2,1,1,"#d9a0ff")}}})};
SPR.imp={ox:9,oy:16,frames:mkFrames(3,18,16,(R,i)=>{const wy=[0,-3,2][i];
  R(5,4,8,8,"#e43b44");R(6,5,3,3,"#ff6a5a");R(6,6,2,2,"#ffe14a");R(10,6,2,2,"#ffe14a");R(7,10,4,1,OL);
  R(5,0,8,4,"#f08a24");R(6,-2,2,2,"#ffe14a");R(10,-2,2,2,"#ffe14a");R(8,-1,2,2,"#f08a24");
  R(13,4+wy,5,3,"#7a1a2a");R(15,3+wy,3,2,"#7a1a2a");R(0,4+wy,5,3,"#7a1a2a");R(0,3+wy,3,2,"#7a1a2a");
  R(7,12,1,3,"#e43b44");R(10,12,1,3,"#e43b44");R(12,10,4,1,"#e43b44");R(15,9,1,1,"#e43b44")})};
// ---------------- BOSSES ----------------
SPR.troll={ox:30,oy:66,frames:mkFrames(4,60,64,(R0,i)=>{const R=(x,y,w,h,c)=>R0(x+10,y+12,w,h,c);
  R(8,10,24,28,"#4f6b4a");R(10,12,20,6,"#64835c");R(12,0,16,14,"#4f6b4a");R(14,2,12,3,"#64835c");
  R(15,6,3,2,"#ffe14a");R(22,6,3,2,"#ffe14a");R(16,10,8,2,"#2b3a2a");R(17,12,2,2,"#f4e8d0");R(21,12,2,2,"#f4e8d0");
  R(6,8,6,4,"#38b764");R(28,8,6,4,"#38b764");R(7,6,2,2,"#e04848");R(30,6,2,2,"#f0a030");
  R(8,34,24,6,"#7a5536");R(10,40,7,12,"#3d5239");R(23,40,7,12,"#3d5239");R(9,48,9,4,"#2b3a2a");R(22,48,9,4,"#2b3a2a");
  R(30,14,8,16,"#4f6b4a");
  if(i==0){R(2,14,8,18,"#4f6b4a");R(-2,22,6,26,"#6e4630");R(-4,40,10,10,"#5a3a26");}
  else if(i==1){R(2,4,8,12,"#4f6b4a");R(-6,-12,8,22,"#6e4630");R(-8,-14,12,10,"#5a3a26");}
  else if(i==2){R(0,20,10,8,"#4f6b4a");R(-26,24,28,8,"#6e4630");R(-30,22,10,12,"#5a3a26");R(-34,46,12,4,"#c9a67a");R(-20,48,10,3,"#c9a67a");}
  else{R(2,14,8,18,"#4f6b4a");R(-2,22,6,26,"#6e4630");R(-4,40,10,10,"#5a3a26");}
})};
SPR.dragon={ox:50,oy:66,frames:mkFrames(4,100,66,(R,i)=>{
  const wing=i==0||i==3?-1:1;
  // wings
  if(wing<0){for(let k=0;k<5;k++)R(36+k*7,2+k*2,10-k,22-k*3,"#7a1a2a");R(40,4,28,4,"#a8243a");}
  else{for(let k=0;k<5;k++)R(36+k*7,24,10-k,16-k*2,"#7a1a2a");R(40,24,28,3,"#a8243a");}
  // body
  R(30,26,42,22,"#a8243a");R(34,40,34,8,"#f4c430");R(36,42,30,2,"#ffe14a");R(32,27,38,4,"#c0303f");
  // tail
  R(70,32,14,8,"#a8243a");R(82,28,10,8,"#a8243a");R(90,24,8,6,"#a8243a");R(96,20,4,6,"#ffe14a");
  // neck/head
  R(18,20,16,12,"#a8243a");R(4,14,20,14,"#a8243a");R(0,20,8,8,"#a8243a");R(6,10,3,5,"#f4e8d0");R(14,8,3,7,"#f4e8d0");
  R(8,17,4,3,"#ffe14a");R(9,18,2,1,OL);R(1,22,2,1,OL);
  if(i==2){R(0,26,10,3,"#2b0a10");R(-0,24,4,2,"#f08a24")}else{R(2,26,10,2,"#7a1a2a")}
  // legs
  R(36,48,8,12,"#7a1a2a");R(58,48,8,12,"#7a1a2a");R(34,58,10,4,"#f4e8d0");R(56,58,10,4,"#f4e8d0");
})};
// ---------------- ITEMS & PROPS ----------------
SPR.coin={ox:4,oy:8,frames:mkFrames(4,8,8,(R,i)=>{const w=[8,6,2,6][i],x0=(8-w)/2;R(x0,0,w,8,"#f4c430");R(x0+(w>2?1:0),1,1,6,"#fff1a8");if(w>=6)R(x0+w-2,1,1,6,"#b8860b")},"#8a5a00")};
SPR.heart={ox:4,oy:7,frames:mkFrames(1,7,6,(R)=>{const c="#e43b44";R(0,1,3,3,c);R(4,1,3,3,c);R(1,0,2,1,c);R(4,0,2,1,c);R(1,4,5,1,c);R(2,5,3,1,c);R(3,2,1,2,c);R(1,1,1,1,"#ff9aa2")})};
SPR.heartE={frames:mkFrames(1,7,6,(R)=>{const c="#3b3b4f";R(0,1,3,3,c);R(4,1,3,3,c);R(1,0,2,1,c);R(4,0,2,1,c);R(1,4,5,1,c);R(2,5,3,1,c);R(3,2,1,2,c)})};
SPR.scroll={ox:6,oy:12,frames:mkFrames(2,12,10,(R,i)=>{R(1,1,10,8,"#f4e8d0");R(0,0,12,2,"#c9a67a");R(0,8,12,2,"#c9a67a");R(5,2,2,6,i?"#ff4d6d":"#c0283c");R(3,4,1,1,"#8a5a3c");R(8,5,1,1,"#8a5a3c")})};
SPR.chest={ox:8,oy:13,frames:mkFrames(2,16,12,(R,i)=>{R(0,3,16,9,"#8a5a3c");R(0,3,16,2,"#a8754f");R(0,6,16,1,"#f4c430");R(7,5,2,4,"#f4c430");if(i){R(1,-2,14,4,"#5a3a26");R(3,2,10,2,"#ffe14a")}else R(0,0,16,4,"#8a5a3c")})};
SPR.flag={ox:2,oy:33,frames:mkFrames(2,14,32,(R,i)=>{R(0,0,2,32,"#8b93a6");R(0,0,2,1,"#f4c430");if(i){R(2,2,11,7,"#3b5dc9");R(2,2,11,1,"#f4c430");R(6,4,3,3,"#f4c430")}else{R(2,22,6,8,"#566c86")}})};
SPR.exit={ox:12,oy:41,frames:mkFrames(1,24,40,(R)=>{R(0,4,24,36,"#566c86");R(2,0,20,8,"#566c86");R(4,6,16,34,"#2b1d14");R(5,7,14,32,"#5a3a26");R(11,7,2,32,"#3b2a1c");R(15,22,2,2,"#f4c430");R(4,6,16,2,"#f4c430");
  for(let k=0;k<5;k++)R(1+k*5,1,3,3,"#7d8a99")})};
SPR.sign={ox:9,oy:19,frames:mkFrames(1,18,18,(R)=>{R(8,8,2,10,"#5a3a26");R(0,0,18,10,"#a8754f");R(0,0,18,2,"#c9a67a");R(3,3,12,1,"#5a3a26");R(3,6,9,1,"#5a3a26")})};
SPR.arrow={ox:6,oy:2,frames:mkFrames(1,12,3,(R)=>{R(2,1,10,1,"#8a5a3c");R(0,0,2,3,"#c2c3c7");R(10,0,2,1,"#ffffff");R(10,2,2,1,"#ffffff")},null)};
SPR.portrait={frames:mkFrames(1,16,16,(R)=>{R(2,1,12,14,"#c2c3c7");R(3,2,4,10,"#ffffff");R(12,2,2,12,"#8b93a6");R(6,7,8,2,OL);R(7,7,1,1,"#29adff");R(4,-1,6,2,"#3b5dc9");R(3,13,10,2,"#3b5dc9")})};
// apply Gemini art overrides (art/art.js produced by the art pipeline)
function applyArt(){
  const mk=(src)=>{const im=new Image();im.src=src;return im};
  if(window.ART)for(const k in window.ART){const a=window.ART[k];const def={frames:a.frames.map(mk),ox:a.ox,oy:a.oy,s:a.s||1,art:true};
    if(k.includes(".")){const [g,sub]=k.split(".");SPR[g]=SPR[g]||{};SPR[g][sub]=def}else SPR[k]=def}
  window.ART_BG={};if(window.ART_BG_SRC)for(const k in window.ART_BG_SRC)if(!/^(title_bg|world_map|story_)/.test(k))window.ART_BG[k]=mk(window.ART_BG_SRC[k]);
}
