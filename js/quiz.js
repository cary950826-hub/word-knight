const shuffle=(a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a)=>a[Math.random()*a.length|0];
const Quiz={
 recent:[],
 make(diff,kind){
   const B=QB[diff]||QB.gept2;kind=kind||pick(["en2zh","zh2en","sent","sent"]);
   if(kind==="sent"){let i;do{i=Math.random()*B.sent.length|0}while(this.recent.includes("s"+i)&&this.recent.length<B.sent.length-1);
     this.mark("s"+i);const s=B.sent[i];const opts=shuffle([s[1],...s[2]]);
     return {key:diff+":s:"+i,type:"sent",title:"句子填空",prompt:s[0],sub:"選出最適合填入空格的答案",options:opts,answer:opts.indexOf(s[1]),explain:s[0].replace("___",s[1])+"\n"+s[3]}}
   let i;do{i=Math.random()*B.vocab.length|0}while(this.recent.includes("v"+i)&&this.recent.length<B.vocab.length-1);
   this.mark("v"+i);const v=B.vocab[i];
   const others=shuffle(B.vocab.filter((x,j)=>j!==i)).slice(0,3);
   if(kind==="en2zh"){const opts=shuffle([v[1],...others.map(o=>o[1])]);
     return {key:diff+":v:"+i,type:kind,title:"單字意思",prompt:v[0],sub:"這個英文單字是什麼意思？",options:opts,answer:opts.indexOf(v[1]),explain:v[0]+" = "+v[1],speak:v[0]}}
   const opts=shuffle([v[0],...others.map(o=>o[0])]);
   return {key:diff+":v:"+i,type:"zh2en",title:"選出英文",prompt:v[1],sub:"哪一個英文單字是這個意思？",options:opts,answer:opts.indexOf(v[0]),explain:v[1]+" = "+v[0],speak:v[0]}
 },
 mark(k){this.recent.push(k);if(this.recent.length>20)this.recent.shift()},
 fromKey(key){const [diff,t,i]=key.split(":");const B=QB[diff];
   if(t==="s"){const s=B.sent[+i];const opts=shuffle([s[1],...s[2]]);return {key,type:"sent",title:"錯題複習：句子",prompt:s[0],sub:"選出最適合填入空格的答案",options:opts,answer:opts.indexOf(s[1]),explain:s[0].replace("___",s[1])+"\n"+s[3]}}
   const v=B.vocab[+i];const others=shuffle(B.vocab.filter((x,j)=>j!=i)).slice(0,3);const opts=shuffle([v[1],...others.map(o=>o[1])]);
   return {key,type:"en2zh",title:"錯題複習：單字",prompt:v[0],sub:"這個英文單字是什麼意思？",options:opts,answer:opts.indexOf(v[1]),explain:v[0]+" = "+v[1],speak:v[0]}},
 // ---- DOM modal ----
 open(q,opts,cb){
   const el=document.getElementById("quiz");el.innerHTML="";el.classList.remove("hidden");
   const box=document.createElement("div");box.className="panel quizbox";el.appendChild(box);
   const h=document.createElement("div");h.className="qtitle";h.textContent=(opts.header||"英文挑戰")+" · "+q.title;box.appendChild(h);
   const p=document.createElement("div");p.className="qprompt"+(q.type==="sent"?" small":"");p.textContent=q.prompt;box.appendChild(p);
   if(q.speak&&window.speechSynthesis){const sp=document.createElement("button");sp.className="btn tiny";sp.textContent="🔊 發音";sp.onclick=()=>Quiz.say(q.speak);box.appendChild(sp)}
   const s=document.createElement("div");s.className="qsub";s.textContent=q.sub;box.appendChild(s);
   const list=document.createElement("div");list.className="qopts";box.appendChild(list);
   let sel=0,done=false;const btns=q.options.map((o,i)=>{const b=document.createElement("button");b.className="btn opt";b.textContent=(i+1)+". "+o;b.disabled=true;b.onclick=()=>{if(armed)choose(i)};list.appendChild(b);return b});
   const fb=document.createElement("div");fb.className="qfb";box.appendChild(fb);
   const upd=()=>{};
   // mouse only: short lock so a sword click in progress can't pick an answer by accident
   let armed=false;setTimeout(()=>{armed=true;btns.forEach(b=>b.disabled=false)},600);
   const finish=(ok)=>{el.classList.add("hidden");document.removeEventListener("keydown",key,true);cb(ok)};
   let result=null;
   const choose=(i)=>{if(done)return;done=true;const ok=i===q.answer;result=ok;
     btns[q.answer].classList.add("right");if(!ok)btns[i].classList.add("wrong");
     fb.innerHTML="";const r=document.createElement("div");r.className=ok?"good":"bad";r.textContent=ok?(opts.okText||"答對了！"):(opts.badText||"答錯了… 正確答案是："+q.options[q.answer]);fb.appendChild(r);
     const ex=document.createElement("div");ex.className="explain";ex.textContent=q.explain;fb.appendChild(ex);
     const c=document.createElement("button");c.className="btn";c.textContent="繼續（用滑鼠點）";c.onclick=()=>finish(ok);fb.appendChild(c);
     Audio2.sfx(ok?"correct":"wrong");if(q.speak)Quiz.say(q.speak);
     setTimeout(()=>{ready=true},250)};
   let ready=false;
   // keyboard is ignored while a question is open (answers are mouse-only to avoid accidental presses)
   const key=(e)=>{e.stopPropagation();e.preventDefault()};
   document.addEventListener("keydown",key,true);
   window.__quiz={q,choose:(i)=>choose(i),finish:()=>finish(result)};
 },
 say(w){try{if(!Save.d.sound)return;const u=new SpeechSynthesisUtterance(w);u.lang="en-US";u.rate=0.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}},
};
