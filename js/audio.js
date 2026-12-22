// 遊戲不使用任何聲音：保留介面，所有呼叫都不做事
const Audio2={cur:null,init(){},tone(){},noise(){},sfx(){},playBgm(name){this.cur=name},stopBgm(){this.cur=null}};
