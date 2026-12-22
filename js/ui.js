const $=(s)=>document.querySelector(s);
function el(tag,cls,text,parent){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e}
function btn(text,fn,parent,cls){const b=el("button","btn"+(cls?" "+cls:""),text,parent);b.addEventListener("click",()=>{Audio2.init();Audio2.sfx("coin");fn()});return b}
const STORY={
 intro:[["旁白","很久很久以前，在翠綠的艾爾文王國，文字蘊藏著神奇的力量。"],["老魔法師","年輕的騎士啊，公主的馬車要穿越森林前往王城，但森林裡怪物橫行。"],
   ["老魔法師","這片土地上的封印只認得英文。答對題目，大門才會開啟；拼對單字，橋樑才會出現。"],["公主","騎士大人，路上就拜託你了！"],["騎士","我發誓，一定會保護您平安抵達！"]],
 boss1:[["老魔法師","前方的空地傳來地鳴……是森林巨魔！"],["老魔法師","牠受到重擊會暈眩，那時答對英文題就能造成會心一擊！"]],
 kidnap:[["旁白","森林巨魔倒下了，騎士鬆了一口氣……"],["旁白","突然，天空被火光染紅，一頭噴火巨龍俯衝而下！"],["公主","救命啊——騎士大人！"],
   ["旁白","巨龍抓走公主，飛向遠方火山上的魔龍城堡。"],["老魔法師","別灰心！穿過地牢、毒沼與熔岩洞窟，就能抵達巨龍的王座。"],["騎士","公主，等我！"]],
 boss2:[["騎士","巨龍！把公主還來！"],["公主","騎士大人，小心牠的火焰！"]],
 ending:[["旁白","噴火巨龍終於倒下，水晶牢籠應聲碎裂。"],["公主","我就知道你一定會來救我！"],["老魔法師","你用勇氣與英文的力量拯救了王國。"],
   ["騎士","這趟旅程，我也學會了好多英文呢！"],["旁白","恭喜通關！記得每天回來完成每日任務，繼續磨練你的英文吧！"]],
};
const SPEAKER={"騎士":"portrait","老魔法師":"mentor","公主":"princess"};
function hiBg(name,dim){const u=$("#ui");const src=window.ART_BG_SRC&&window.ART_BG_SRC[name];if(!src)return false;
  u.style.backgroundImage=(dim?"linear-gradient(rgba(10,12,30,"+dim+"),rgba(10,12,30,"+dim+")),":"")+"url('"+src+"')";u.style.backgroundSize="cover";u.style.backgroundPosition="center";return true}
const UI={
 redraw(){if(this.cur)this.cur()},
 root:null,
 show(name){this.root=$("#ui");this.root.innerHTML="";this.root.style.backgroundImage="";this.root.className="screen "+name;$("#quiz").classList.add("hidden");return this.root},
 hud(on){$("#ui").classList.toggle("passthru",on);if(on){$("#ui").innerHTML="";$("#ui").className="passthru";$("#ui").style.backgroundImage=""}},
 bgScene(){const c=$("#screen"),ctx=c.getContext("2d");ctx.setTransform(S,0,0,S,0,0);ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,VW,VH);if(window.ART_BG_SRC&&ART_BG_SRC.title_bg)return;const T=THEMES.castle,bg=makeBackground(T,5);ctx.drawImage(bg.far,0,0);ctx.drawImage(bg.mid,-100,0);
   const tl=makeTiles(T);for(let x=0;x<20;x++){ctx.drawImage(tl.top,x*16,148);ctx.drawImage(tl.fill,x*16,164)}
   const K=buildKnight(Save.d.cape);const KA=SPR.knightArt;if(KA&&KA.atk&&KA.atk.frames[1].complete){const f=KA.atk.frames[1];ctx.drawImage(f,60-KA.atk.ox,148-KA.atk.oy)}else ctx.drawImage(K.atk[0],60-K.ox,148-K.oy);ctx.drawImage(flipH(SPR.dragon.frames[0]),238,6);ctx.drawImage(SPR.princess.frames[1],250,117)},
 // ---------- title ----------
 title(){this.cur=()=>this.bgScene();Game.running=false;this.bgScene();const r=this.show("title");hiBg("title_bg",0);
   const t=el("div","logo",null,r);el("div","logo1","WORD KNIGHT",t);el("div","logo2","單字騎士：拯救公主大冒險",t);
   const m=el("div","menu",null,r);
   btn(Save.d.diff?"繼續冒險":"開始冒險",()=>{if(!Save.d.diff)this.difficulty(true);else if(!Save.d.seenIntro)this.story("intro",()=>{Save.d.seenIntro=true;Save.persist();this.map()});else this.map()},m,"big");
   btn("操作說明",()=>this.help(()=>this.title()),m);btn("設定",()=>this.settings(()=>this.title()),m);
   el("div","foot","A D 移動　空白鍵 跳躍　滑鼠左鍵 攻擊　Shift/右鍵 衝刺　E 防禦　F 回血　Esc 暫停",r);
   Audio2.playBgm("menu")},
 help(back){const r=this.show("help");const p=el("div","panel wide",null,r);el("h2",null,"操作說明",p);
   const rows=[["A / D","左右移動"],["空白鍵","跳躍（空中再按一次：二段跳）"],["滑鼠左鍵","攻擊；按住 W 往上砍，空中按住 S 往下砍（可以踩怪彈跳）"],["Shift / 滑鼠右鍵","衝刺（空中也能用一次）"],["E（按住）","舉盾防禦：擋下前方的攻擊和飛行道具（舉盾時走得比較慢、不能攻擊；被打前一瞬間才舉盾 = 完美格擋，回復魔力）"],["F（按住）","消耗 33 魔力回復 1 顆愛心"],["S + 空白鍵","從木板平台往下跳"],["Esc / P","暫停"],["滑鼠點選","回答英文題目（只能用滑鼠，鍵盤不會誤觸）"]];
   const tb=el("table","keys",null,p);for(const [k,v] of rows){const tr=el("tr",null,null,tb);el("td","k",k,tr);el("td",null,v,tr)}
   el("p","note","英文玩法：問號大門要答對題目才會打開；拼字橋要用劍依序打出單字的字母；BOSS 暈眩時答對可造成會心一擊。",p);
   btn("返回",back,p)},
 difficulty(first){const r=this.show("diff");const p=el("div","panel wide",null,r);el("h2",null,"選擇英文難度",p);el("p","note","之後可以在「設定」裡隨時更改",p);
   const g=el("div","diffgrid",null,p);
   for(const k in DIFFS){const d=DIFFS[k];const c=el("button","btn diffcard"+(Save.d.diff===k?" sel":""),null,g);el("div","dn",d.name,c);el("div","dd",d.desc,c);
     const ex=QB[k].vocab.slice(0,4).map(v=>v[0]).join("、");el("div","dx","例：" + ex,c);
     c.addEventListener("click",()=>{Audio2.init();Save.d.diff=k;Save.persist();Quiz.recent=[];if(first&&!Save.d.seenIntro)this.story("intro",()=>{Save.d.seenIntro=true;Save.persist();this.map()});else this.map()})}
   if(!first)btn("返回",()=>this.map(),p)},
 // ---------- map ----------
 map(ch){Game.running=false;Audio2.init();if(Audio2.cur!=="menu")Audio2.playBgm("menu");Save.rollDaily();
   ch=ch||this.curCh||(Save.d.stars["1-B"]?2:1);this.curCh=ch;
   const r=this.show("map");const top=el("div","topbar",null,r);
   el("div","coins","🪙 "+Save.d.coins,top);el("div","streak","🔥 連續上線 "+Save.d.streak.count+" 天",top);el("div","dlv","📘 "+DIFFS[Save.d.diff].short,top);
   const tabs=el("div","tabs",null,r);
   for(const c of [1,2]){const b=btn(c===1?"第一章 森林王道":"第二章 魔龍城堡",()=>this.map(c),tabs,ch===c?"sel":"");if(c===2&&!Save.unlocked("2-1")){b.disabled=true;b.textContent+=" 🔒"}}
   const path=el("div","path ch"+ch,null,r);
   const lv=LEVELS.filter(l=>l.ch===ch);
   lv.forEach((L,i)=>{const n=el("button","node"+(L.boss?" boss":"")+(L.escort?" escort":""),null,path);const ok=Save.unlocked(L.id);if(!ok)n.disabled=true;
     el("div","nid",L.id,n);el("div","nzh",L.zh,n);const st=Save.d.stars[L.id]||0;el("div","nst",ok?"★".repeat(st)+"☆".repeat(3-st):"🔒",n);
     if(L.escort)el("div","tag","護送",n);
     n.addEventListener("click",()=>{Audio2.init();this.startLevel(L.id)})});
   const side=el("div","side",null,r);const pend=Save.pendingRewards();
   btn("📜 任務"+(pend?" ("+pend+")":""),()=>this.quests(),side,pend?"glow":"");btn("🛒 商店",()=>this.shop(),side);
   btn("📕 錯題本 ("+Object.keys(Save.d.wrong).length+")",()=>this.wrongbook(),side);btn("⚙ 設定",()=>this.settings(()=>this.map()),side);btn("🏠 標題",()=>this.title(),side);
   this.cur=()=>this.mapBg(ch);this.mapBg(ch);hiBg("world_map",0.35)},
 mapBg(ch){const c=$("#screen"),ctx=c.getContext("2d");ctx.setTransform(S,0,0,S,0,0);const art=window.ART_BG&&window.ART_BG.world_map;
   if(art&&art.complete){ctx.drawImage(art,0,0,VW,VH);return}
   const bg=makeBackground(ch===1?THEMES.forest:THEMES.castle,3);ctx.drawImage(bg.far,0,0);ctx.drawImage(bg.mid,0,10);ctx.fillStyle="rgba(10,12,24,0.45)";ctx.fillRect(0,0,VW,VH)},
 startLevel(id){const L=LEVELS.find(l=>l.id===id);
   const go=()=>{$("#ui").innerHTML="";Game.start(id)};
   if(id==="1-B"&&!Save.d.stars["1-B"])this.story("boss1",go);else if(id==="2-B"&&!Save.d.stars["2-B"])this.story("boss2",go);else go()},
 // ---------- story ----------
 story(key,done){const lines=STORY[key];let i=0;const r=this.show("story");Game.running=false;
   const box=el("div","panel dialog",null,r);const pc=el("canvas","portrait",null,box);pc.width=24;pc.height=24;const who=el("div","who",null,box);const tx=el("div","txt",null,box);
   el("div","hint","按 Enter / 空白鍵 或點擊繼續",box);
   const draw=()=>{const [s,t]=lines[i];who.textContent=s;tx.textContent=t;const x=pc.getContext("2d");x.clearRect(0,0,24,24);x.fillStyle="#29366f";x.fillRect(0,0,24,24);
     const sp=SPEAKER[s];if(sp){const d=sp==="portrait"?(SPR.portraitArt||SPR.portrait):sp==="princess"&&SPR.princessPortrait?SPR.princessPortrait:SPR[sp];const f=d.frames[0];const sc=Math.min(22/f.width,22/f.height);x.imageSmoothingEnabled=false;x.drawImage(f,12-f.width*sc/2,12-f.height*sc/2,f.width*sc,f.height*sc)}
     else{x.fillStyle="#f4c430";x.font="16px Cubic11";x.fillText("✦",4,18)}};
   const next=()=>{i++;if(i>=lines.length){document.removeEventListener("keydown",k);done()}else{draw();Audio2.sfx("coin")}};
   const k=(e)=>{if(e.key==="Enter"||e.key==="z"||e.key==="Z"||e.key===" "){e.preventDefault();next()}};
   document.addEventListener("keydown",k);box.addEventListener("click",next);draw();
   const c=$("#screen").getContext("2d");c.setTransform(S,0,0,S,0,0);const T=key==="intro"||key==="boss1"?THEMES.road:key==="kidnap"?THEMES.castle:THEMES.throne;const bg=makeBackground(T,9);c.drawImage(bg.far,0,0);c.drawImage(bg.mid,0,0);
   const hk={intro:"story_opening",kidnap:"story_kidnap",ending:"story_ending"}[key];if(hk)hiBg(hk,0);else{const b=window.ART_BG&&window.ART_BG[key==="boss1"?"bg_troll_clearing":"bg_dragon_throne"];if(b&&b.complete)c.drawImage(b,0,0,VW,VH)}},
 // ---------- quests ----------
 quests(){const r=this.show("quests");const p=el("div","panel wide scroll",null,r);el("h2",null,"每日任務（每天 0 點更新）",p);
   const D=Save.d.daily;D.quests.forEach((q,i)=>{const def=Save.dailyDef(q.id);const row=el("div","qrow",null,p);el("div","qt",def.text.replace(/\{n\}/g,q.n),row);
     const bar=el("div","bar",null,row);const f=el("div","fill",null,bar);f.style.width=Math.min(100,q.p/q.n*100)+"%";el("div","qp",Math.min(q.p,q.n)+"/"+q.n,row);
     const b=btn(q.claimed?"已領取":"領取 🪙"+def.reward,()=>{const g=Save.claimDaily(i);if(g)this.toast("獲得 "+g+" 金幣！");this.quests()},row,"tiny");b.disabled=q.claimed||q.p<q.n});
   const all=D.quests.every(q=>q.claimed);const cr=el("div","qrow chest",null,p);el("div","qt","🎁 每日寶箱：領完三個每日任務的獎勵",cr);
   const cb=btn(D.chest?"已開啟":"開啟 🪙150",()=>{const g=Save.claimChest();if(g)this.toast("寶箱開啟！獲得 "+g+" 金幣！");this.quests()},cr,"tiny");cb.disabled=D.chest||!all;
   el("h2",null,"成就任務",p);
   for(const a of ACHS){const row=el("div","qrow",null,p);el("div","qt",a.text,row);if(a.prog){const [v,m]=a.prog(Save.d);const bar=el("div","bar",null,row);el("div","fill",null,bar).style.width=Math.min(100,v/m*100)+"%";el("div","qp",Math.min(v,m)+"/"+m,row)}
     const done=a.check(Save.d);const b=btn(Save.d.ach[a.id]?"已領取":"領取 🪙"+a.reward,()=>{const g=Save.claimAch(a.id);if(g)this.toast("成就達成！獲得 "+g+" 金幣！");this.quests()},row,"tiny");b.disabled=!!Save.d.ach[a.id]||!done}
   btn("返回地圖",()=>this.map(),p)},
 shop(){const r=this.show("shop");const p=el("div","panel wide",null,r);el("h2",null,"商店　🪙 "+Save.d.coins,p);
   for(const s of SHOP){const lv=Save.d.up[s.id]||0;const row=el("div","qrow",null,p);el("div","qt",s.name+"　"+(s.max>1?"("+lv+"/"+s.max+")":""),row);el("div","qd",s.desc,row);
     const cost=s.cost(lv);const b=btn(lv>=s.max?"已購買":"購買 🪙"+cost,()=>{if(Save.d.coins<cost){this.toast("金幣不夠喔！");return}Save.d.coins-=cost;Save.d.up[s.id]=lv+1;if(s.id==="red")Save.d.cape="red";Save.persist();this.toast("購買成功！");this.shop()},row,"tiny");
     b.disabled=lv>=s.max}
   if(Save.d.up.red){const row=el("div","qrow",null,p);el("div","qt","披風顏色",row);btn("藍色",()=>{Save.d.cape="blue";Save.persist();this.shop()},row,"tiny"+(Save.d.cape==="blue"?" sel":""));btn("紅色",()=>{Save.d.cape="red";Save.persist();this.shop()},row,"tiny"+(Save.d.cape==="red"?" sel":""))}
   btn("返回地圖",()=>this.map(),p)},
 wrongbook(){const r=this.show("wrong");const p=el("div","panel wide scroll",null,r);const items=Object.values(Save.d.wrong).sort((a,b)=>b.count-a.count);
   el("h2",null,"錯題本（"+items.length+" 題）",p);el("p","note","答錯的單字和句子會記在這裡。複習答對就會從錯題本移除。",p);
   if(items.length){btn("開始複習（最多 5 題）",()=>this.review(shuffle(items).slice(0,5).map(w=>w.item.key),0,0),p,"big")}
   const list=el("div","wlist",null,p);for(const w of items.slice(0,30)){const [d,t,i]=w.item.key.split(":");const B=QB[d];if(!B)continue;
     const txt=t==="s"?B.sent[+i][0].replace("___",B.sent[+i][1])+"　"+B.sent[+i][3]:B.vocab[+i][0]+"　"+B.vocab[+i][1];el("div","witem",txt+"　(錯 "+w.count+" 次)",list)}
   if(!items.length)el("p",null,"目前沒有錯題，太厲害了！",p);
   btn("返回地圖",()=>this.map(),p)},
 review(keys,i,ok){if(i>=keys.length){this.toast("複習完成！答對 "+ok+"/"+keys.length);this.wrongbook();return}
   this.show("review");Quiz.open(Quiz.fromKey(keys[i]),{header:"錯題複習 "+(i+1)+"/"+keys.length},good=>{Save.event("review");if(good){Save.removeWrong(keys[i]);Save.event("answer")}else Save.addWrong({key:keys[i]});this.review(keys,i+1,ok+(good?1:0))})},
 settings(back){const r=this.show("settings");const p=el("div","panel wide",null,r);el("h2",null,"設定",p);
   const row1=el("div","qrow",null,p);el("div","qt","英文難度：" + (Save.d.diff?DIFFS[Save.d.diff].name:"未選擇"),row1);btn("更改",()=>this.difficulty(false),row1,"tiny");
   const row2=el("div","qrow",null,p);el("div","qt","音效與音樂："+(Save.d.sound?"開":"關"),row2);btn(Save.d.sound?"關閉":"開啟",()=>{Save.d.sound=!Save.d.sound;Save.persist();if(!Save.d.sound)Audio2.stopBgm();this.settings(back)},row2,"tiny");
   const row3=el("div","qrow",null,p);el("div","qt","清除所有存檔（無法復原）",row3);btn("清除",()=>{if(this._confirmReset){Save.reset();this._confirmReset=false;this.title()}else{this._confirmReset=true;this.toast("再按一次「清除」確認")}},row3,"tiny danger");
   btn("返回",back,p)},
 // ---------- in-game ----------
 pause(){if(Game.ended)return;Game.paused=true;const r=$("#ui");r.className="screen pause";r.innerHTML="";const p=el("div","panel",null,r);el("h2",null,"暫停",p);
   const resume=()=>{document.removeEventListener("keydown",k);r.innerHTML="";r.className="passthru";Game.paused=false;Input.reset()};
   const k=(e)=>{if(e.key==="Escape"||e.key==="p"||e.key==="P"){e.preventDefault();resume()}};setTimeout(()=>document.addEventListener("keydown",k),50);
   btn("繼續遊戲",resume,p,"big");btn("重新開始本關",()=>{document.removeEventListener("keydown",k);Game.quit();this.startLevel(Game.level.id)},p);btn("操作說明",()=>{document.removeEventListener("keydown",k);this.help(()=>{this.pause()})},p);
   btn("回到地圖",()=>{document.removeEventListener("keydown",k);Game.quit();this.map()},p)},
 result(s){const L=s.level;const after=()=>{const r=this.show("result");const p=el("div","panel",null,r);el("h2",null,"STAGE "+L.id+" CLEAR!",p);
   el("div","stars","★".repeat(s.stars)+"☆".repeat(3-s.stars),p);
   const tb=el("table","res",null,p);for(const [a,b] of [["分數",s.score],["金幣","+"+s.coins],["英文答對",s.correct+" / "+s.total],["失去生命",s.deaths],["時間獎勵",s.timeBonus]]){const tr=el("tr",null,null,tb);el("td",null,a,tr);el("td","v",String(b),tr)}
   el("p","note","★ 通關　★ 英文正確率 80% 以上　★ 不失去任何生命",p);
   const i=LEVELS.indexOf(L);const nx=LEVELS[i+1];if(nx&&Save.unlocked(nx.id))btn("下一關："+nx.id+" "+nx.zh,()=>this.startLevel(nx.id),p,"big");
   btn("再玩一次",()=>this.startLevel(L.id),p);btn("回到地圖",()=>this.map(nx&&nx.ch!==L.ch?nx.ch:L.ch),p)};
   if(L.id==="1-B"&&s.first)this.story("kidnap",after);else if(L.id==="2-B"&&s.first)this.story("ending",after);else after()},
 gameover(msg){const r=this.show("result");const p=el("div","panel",null,r);el("h2","bad","GAME OVER",p);el("p",null,msg,p);
   btn("重新挑戰",()=>this.startLevel(Game.level.id),p,"big");btn("回到地圖",()=>this.map(),p)},
 toast(text){const t=el("div","toast",text,document.getElementById("stage"));setTimeout(()=>t.classList.add("out"),2800);setTimeout(()=>t.remove(),3400)},
 spell(s,wrong){let b=$("#spell");if(!b){b=el("div","",null,$("#stage"));b.id="spell"}
   if(s.done){b.className="panel spell done";b.innerHTML="";el("div","st","拼字成功！",b);el("div","sw",s.word+"　"+s.zh,b);setTimeout(()=>b.remove(),2200);return}
   b.className="panel spell"+(wrong?" shake":"");b.innerHTML="";el("div","st","拼字橋：用劍依序打出字母",b);el("div","sz","「"+s.zh+"」",b);
   el("div","sw",s.word.split("").map((c,i)=>i<s.idx?c:"_").join(" "),b);if(wrong)setTimeout(()=>b.classList.remove("shake"),400)},
};
