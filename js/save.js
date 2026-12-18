const SAVE_KEY="wordknight_save_v1";
const todayStr=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const DAILY_POOL=[
 {id:"answer",text:"答對 {n} 題英文題目",n:8,reward:60},
 {id:"clear",text:"通過 {n} 個關卡",n:2,reward:80},
 {id:"kill",text:"擊敗 {n} 隻怪物",n:20,reward:60},
 {id:"spell",text:"完成 {n} 座拼字橋",n:2,reward:80},
 {id:"combo",text:"打出 {n} 連擊（{n} HIT）",n:6,reward:60},
 {id:"review",text:"在錯題本複習 {n} 題",n:5,reward:80},
 {id:"perfect",text:"在一個關卡中英文題全部答對",n:1,reward:100},
 {id:"coins",text:"在關卡中收集 {n} 枚金幣",n:40,reward:50},
];
const ACHS=[
 {id:"first",text:"通過第一個關卡",reward:100,check:s=>Object.keys(s.stars).length>=1},
 {id:"ch1",text:"擊敗森林巨魔，完成第一章",reward:300,check:s=>!!s.stars["1-B"]},
 {id:"ch2",text:"擊敗噴火巨龍，救出公主",reward:500,check:s=>!!s.stars["2-B"]},
 {id:"c50",text:"累計答對 50 題",reward:200,check:s=>s.stats.correct>=50,prog:s=>[s.stats.correct,50]},
 {id:"c200",text:"累計答對 200 題",reward:500,check:s=>s.stats.correct>=200,prog:s=>[s.stats.correct,200]},
 {id:"k100",text:"累計擊敗 100 隻怪物",reward:200,check:s=>s.stats.kills>=100,prog:s=>[s.stats.kills,100]},
 {id:"sp10",text:"完成 10 座拼字橋",reward:200,check:s=>s.stats.spells>=10,prog:s=>[s.stats.spells,10]},
 {id:"star1",text:"第一章所有關卡三星",reward:300,check:s=>["1-1","1-2","1-3","1-4","1-5","1-B"].every(k=>s.stars[k]>=3)},
 {id:"st3",text:"連續 3 天上線",reward:150,check:s=>s.streak.count>=3,prog:s=>[s.streak.count,3]},
 {id:"st7",text:"連續 7 天上線",reward:400,check:s=>s.streak.count>=7,prog:s=>[s.streak.count,7]},
 {id:"rv20",text:"在錯題本複習 20 題",reward:200,check:s=>s.stats.reviews>=20,prog:s=>[s.stats.reviews,20]},
 {id:"nohit",text:"無傷擊敗任一 BOSS",reward:300,check:s=>!!s.flags.nohitBoss},
];
const SHOP=[
 {id:"hp",name:"生命上限 +1",desc:"最多愛心增加一顆（最多 3 次）",cost:l=>200*(l+1),max:3},
 {id:"mp",name:"魔力吸收強化",desc:"攻擊與答題獲得的魔力 +50%",cost:()=>300,max:1},
 {id:"red",name:"紅色披風",desc:"換上紅色披風（外觀）",cost:()=>150,max:1},
];
const Save={
 d:null,
 fresh(){return {diff:null,stars:{},best:{},coins:0,stats:{correct:0,wrong:0,kills:0,spells:0,reviews:0},wrong:{},up:{hp:0,mp:0,red:0},cape:"blue",
   daily:null,streak:{last:null,count:0},ach:{},flags:{},sound:true,seenIntro:false}},
 load(){try{this.d=Object.assign(this.fresh(),JSON.parse(localStorage.getItem(SAVE_KEY)||"{}"))}catch(e){this.d=this.fresh()}this.rollDaily();this.persist();return this.d},
 persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(this.d))}catch(e){}},
 reset(){this.d=this.fresh();this.rollDaily();this.persist()},
 rollDaily(){const t=todayStr(),d=this.d;
   if(d.streak.last!==t){const y=new Date();y.setDate(y.getDate()-1);const ys=y.getFullYear()+"-"+String(y.getMonth()+1).padStart(2,"0")+"-"+String(y.getDate()).padStart(2,"0");
     d.streak.count=d.streak.last===ys?d.streak.count+1:1;d.streak.last=t;}
   if(!d.daily||d.daily.date!==t){let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))%100000;
     const pool=DAILY_POOL.slice();const pick=[];while(pick.length<3){h=(h*16807+11)%2147483647;pick.push(pool.splice(h%pool.length,1)[0])}
     d.daily={date:t,chest:false,quests:pick.map(q=>({id:q.id,n:q.n,p:0,claimed:false}))};}},
 event(type,amt=1){const d=this.d;
   if(type==="answer")d.stats.correct+=amt;if(type==="kill")d.stats.kills+=amt;if(type==="spell")d.stats.spells+=amt;if(type==="review")d.stats.reviews+=amt;
   for(const q of d.daily.quests){if(q.id===type){q.p=type==="combo"?Math.max(q.p,amt):Math.min(q.n,q.p+amt)}}
   this.persist();},
 dailyDef(id){return DAILY_POOL.find(q=>q.id===id)},
 claimDaily(i){const q=this.d.daily.quests[i];if(q.claimed||q.p<q.n)return 0;q.claimed=true;const r=this.dailyDef(q.id).reward;this.d.coins+=r;this.persist();return r},
 claimChest(){const d=this.d.daily;if(d.chest||!d.quests.every(q=>q.claimed))return 0;d.chest=true;this.d.coins+=150;this.persist();return 150},
 claimAch(id){const a=ACHS.find(x=>x.id===id);if(this.d.ach[id]||!a.check(this.d))return 0;this.d.ach[id]=true;this.d.coins+=a.reward;this.persist();return a.reward},
 addWrong(item){const k=item.key;const w=this.d.wrong[k]||{item,count:0};w.count++;this.d.wrong[k]=w;this.d.stats.wrong++;this.persist()},
 removeWrong(k){delete this.d.wrong[k];this.persist()},
 unlocked(id){const i=LEVELS.findIndex(l=>l.id===id);return i===0||!!this.d.stars[LEVELS[i-1].id]},
 pendingRewards(){let n=0;for(const q of this.d.daily.quests)if(!q.claimed&&q.p>=q.n)n++;for(const a of ACHS)if(!this.d.ach[a.id]&&a.check(this.d))n++;if(!this.d.daily.chest&&this.d.daily.quests.every(q=>q.claimed))n++;return n},
};
