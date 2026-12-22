const Audio2={
 ctx:null,bgmTimer:null,master:null,
 init(){if(this.ctx)return;try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=0.25;this.master.connect(this.ctx.destination)}catch(e){}},
 tone(f,d,type="square",v=0.3,slide=0,t0=0){if(!this.ctx||!Save.d.sound)return;const t=this.ctx.currentTime+t0;const o=this.ctx.createOscillator(),g=this.ctx.createGain();
   o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+d+0.02)},
 noise(d,v=0.3,t0=0){if(!this.ctx||!Save.d.sound)return;const t=this.ctx.currentTime+t0;const b=this.ctx.createBuffer(1,this.ctx.sampleRate*d,this.ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   const s=this.ctx.createBufferSource();s.buffer=b;const g=this.ctx.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);s.connect(g);g.connect(this.master);s.start(t)},
 sfx(n){switch(n){
  case"jump":this.tone(300,0.12,"square",0.2,300);break;
  case"slash":this.noise(0.08,0.25);this.tone(900,0.06,"sawtooth",0.1,-500);break;
  case"hit":this.tone(160,0.1,"square",0.3,-80);this.noise(0.05,0.3);break;
  case"hurt":this.tone(220,0.25,"sawtooth",0.3,-150);break;
  case"coin":this.tone(784,0.05,"triangle",0.22);this.tone(1047,0.05,"triangle",0.22,0,0.04);this.tone(1568,0.09,"triangle",0.18,0,0.08);break;
  case"correct":[523,659,784,1047].forEach((f,i)=>this.tone(f,0.12,"square",0.18,0,i*0.08));break;
  case"wrong":this.tone(200,0.3,"square",0.2,-80);this.tone(150,0.35,"square",0.2,-60,0.15);break;
  case"block":this.tone(520,0.05,"square",0.25,-200);this.noise(0.06,0.25);break;
  case"parry":this.tone(1200,0.08,"square",0.2);this.tone(1600,0.12,"triangle",0.2,0,0.05);break;
  case"dash":this.noise(0.12,0.2);break;
  case"heal":[392,523,659].forEach((f,i)=>this.tone(f,0.15,"triangle",0.25,0,i*0.07));break;
  case"orb":this.tone(660,0.08,"triangle",0.3);this.tone(990,0.1,"triangle",0.25,0,0.06);break;
  case"boom":this.noise(0.4,0.5);this.tone(80,0.4,"square",0.3,-40);break;
  case"clear":[523,523,523,659,784,659,784,1047].forEach((f,i)=>this.tone(f,0.14,"square",0.2,0,i*0.11));break;
  case"gate":this.tone(120,0.4,"sawtooth",0.2,60);break;
 }},
 songs:{
  forest:{bpm:132,mel:"E5 G5 A5 . G5 E5 D5 . E5 G5 A5 B5 A5 . G5 . E5 G5 A5 . G5 E5 D5 C5 D5 . E5 . . . . .",bass:"A2 . E3 . A2 . E3 . F2 . C3 . G2 . D3 . A2 . E3 . A2 . E3 . F2 . G2 . A2 . . ."},
  dark:{bpm:110,mel:"A4 . C5 . B4 . E4 . A4 . C5 . D5 . C5 B4 A4 . C5 . E5 . D5 . C5 . B4 . . . G#4 . . .",bass:"A2 . . . A2 . . . F2 . . . F2 . . . D2 . . . D2 . . . E2 . . . E2 . . ."},
  boss:{bpm:156,mel:"A4 . A4 C5 . A4 D5 . C5 . B4 . G#4 . E4 . A4 . A4 C5 . E5 F5 . E5 . D5 . C5 B4 G#4 .",bass:"A2 A3 A2 A3 A2 A3 A2 A3 F2 F3 F2 F3 F2 F3 F2 F3 D2 D3 D2 D3 D2 D3 D2 D3 E2 E3 E2 E3 E2 E3 G#2 B2"}, // original A-minor battle loop
  menu:{bpm:100,mel:"C5 . E5 . G5 . . . F5 . A5 . G5 . . . E5 . G5 . C6 . B5 . A5 . G5 . F5 . E5 .",bass:"C3 . . . G2 . . . F2 . . . C3 . . . A2 . . . E2 . . . F2 . . . G2 . . ."},
 },
 note(n){if(n==="."||!n)return 0;const m=n.match(/^([A-G])(#?)(\d)$/);const idx={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]?1:0);return 440*Math.pow(2,(idx-9)/12+(+m[3]-4))},
 playBgm(name){this.stopBgm();if(!this.ctx)return;const s=this.songs[name];if(!s)return;const mel=s.mel.split(" "),bass=s.bass.split(" ");const step=60/s.bpm/2;let i=0;
   this.cur=name;const tick=()=>{if(Save.d.sound){const f=this.note(mel[i%mel.length]),b=this.note(bass[i%bass.length]);if(f)this.tone(f,step*0.9,"square",0.08);if(b)this.tone(b,step*0.9,"triangle",0.15)}i++};
   this.bgmTimer=setInterval(tick,step*1000)},
 stopBgm(){if(this.bgmTimer)clearInterval(this.bgmTimer);this.bgmTimer=null;this.cur=null},
};
