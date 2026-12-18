function fit(){const W=innerWidth,H=innerHeight,dpr=window.devicePixelRatio||1;S=Math.max(2,Math.round(H*dpr/VH));VW=Math.max(240,VH*W/H);
  const cv=document.getElementById("screen");cv.width=Math.round(VW*S);cv.height=VH*S;const st=document.getElementById("stage");
  st.style.width=W+"px";st.style.height=H+"px";st.style.setProperty("--u",(Math.min(H/VH,W/320))+"px");
  if(window.Game&&Game.ctx){Game.ctx.imageSmoothingEnabled=false;if(!Game.running&&UI.redraw)UI.redraw()}}
addEventListener("resize",fit);
addEventListener("keydown",()=>Audio2.init(),{once:true});addEventListener("mousedown",()=>Audio2.init(),{once:true});
window.addEventListener("load",async()=>{fit();Save.load();applyArt();if(window.loadArtExtras)loadArtExtras();
  try{await document.fonts.load("16px Cubic11")}catch(e){}
  const _start=Game.start.bind(Game);Game.start=function(id){document.querySelectorAll("#spell,.toast").forEach(e=>e.remove());_start(id)};
  Game.init();UI.title();});
