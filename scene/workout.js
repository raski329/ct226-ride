// 課表播放器核心：只算時間和目標，不碰畫面和藍牙
window.makeWK=(plan,ftp,st)=>{
const S=plan.segs,RAMP=8,GRACE=30,LOW=60,BACK=75;
const w={plan,ftp,i:0,t:0,el:0,adj:{},grade:2,zero:false,done:false,drop:false,zeroed:false,tw:0,tn:0,fuel:1,ev:[]};
// 實際功率：依課表時間分格平均，畫長條圖用
const NB=Math.min(480,Math.ceil(plan.sec/5)),off=[];S.reduce((a,s,i)=>(off[i]=a,a+s.t),0);w.tr=Array(NB).fill(null);w.dn=[];let bk=-1,bs=0,bn=0;w.pos=()=>off[Math.min(w.i,S.length-1)]+w.t;w.off=off;
let cur=null,from=0,rt=RAMP,grace=GRACE,low=0,warned=-1,quiet=99;
if(st)for(const k of['i','t','el','adj','grade','zero','tw','tn','fuel'])if(st[k]!=null)w[k]=st[k];if(st&&Array.isArray(st.tr)&&st.tr.length===NB)w.tr=st.tr;if(st&&Array.isArray(st.dn))w.dn=st.dn;
const seg=(k=w.i)=>S[k],base=(k,t)=>{const s=S[k];return ftp*(s.a+(s.b-s.a)*Math.min(1,t/s.t))/100+(w.adj[s.key]||0)};
const goal=()=>w.drop?Math.min(ftp*.5,base(w.i,w.t)):base(w.i,w.t);
const ramp=()=>{from=cur??goal();rt=0};
const say=(k,m,ms)=>{w.ev.push([k,m,ms]);quiet=0};
w.watt=(k,t=0)=>Math.round(base(k,t));w.seg=seg;
const go=skip=>{const s=seg();w.dn[w.i]=[w.watt(w.i),w.watt(w.i,s.t)];if(w.i+1>=S.length){w.done=true;w.ev.push(['done']);return}
 w.i++;w.t=0;w.drop=false;low=0;ramp();if(s.k==='warm'){w.zero=true;w.ev.push(['zero']);return}const n=seg();say('seg',n.k==='test'?'全力 20 分鐘，開始！':n.n+(n.k==='test'?'':'　'+w.watt(w.i)+' W'),4000)};
// dt 秒；cad 踏頻（沒有就 null）；pw 功率；live 有在踩且訓練台連著
w.tick=(dt,{cad=null,pw=0,live=true}={})=>{if(w.done||w.zero||!live){if(!live)low=0;return}
 {const k=Math.min(NB-1,Math.floor(w.pos()/plan.sec*NB));if(k!==bk){bk=k;bs=bn=0}bs+=pw*dt;bn+=dt;if(bn>0)w.tr[k]=Math.round(bs/bn)}
 quiet+=dt;w.t+=dt;w.el+=dt;grace=Math.max(0,grace-dt);rt=Math.min(RAMP,rt+dt);const s=seg();
 if(s.k==='test'){w.tw+=pw*dt;w.tn+=dt}
 else if(!w.drop){low=cad!=null&&cad<LOW&&grace<=0?low+dt:0;if(low>5){w.drop=true;low=0;ramp();rt=RAMP-2;say('low','踏頻太低，先降到 '+Math.round(goal())+' W。踩回 75 就恢復',5000)}}
 else if(cad!=null&&cad>=BACK){w.drop=false;ramp();say('back','恢復目標 '+Math.round(base(w.i,w.t))+' W',3000)}
 cur=rt>=RAMP?goal():from+(goal()-from)*rt/RAMP;
 const left=s.t-w.t;if(left<=10&&warned!==w.i&&s.t>20){warned=w.i;const n=S[w.i+1];say('next',n?`10 秒後：${n.n}`+(n.k==='test'?'，準備全力':'　'+w.watt(w.i+1)+' W'):'10 秒後完成',5000)}
 if(plan.sec>=10800&&w.el>=w.fuel*1800&&plan.sec-w.el>300&&quiet>7&&left>14){w.fuel=Math.floor(w.el/1800)+1;say('fuel','補給時間：吃一點、喝一點',8000)}
 if(left<=1e-6){const o=-left;go();if(!w.zero&&!w.done&&o>0)w.t=o}};
w.target=()=>Math.round(cur??goal());
w.steady=()=>rt>=RAMP&&!w.drop&&seg().k!=='test';            // 功率修正只在穩定時學習
w.left=()=>Math.max(0,seg().t-w.t);w.total=()=>S.slice(w.i).reduce((a,s)=>a+s.t,0)-w.t;
w.skip=()=>{if(!w.done&&!w.zero)go(true)};
w.nudge=d=>{const s=seg();if(s.k==='test'){w.grade=Math.min(12,Math.max(0,w.grade+.5*Math.sign(d)));return}const v=(w.adj[s.key]||0)+5*Math.sign(d);if(Math.abs(v)<=60){w.adj[s.key]=v;if(!w.drop){ramp();rt=RAMP-3}}};
w.resume=()=>{grace=GRACE;low=0;w.drop=false;ramp()};         // 暫停、斷線、離開畫面回來
w.cont=()=>{w.zero=false;w.resume();const n=seg();say('seg',n.k==='test'?'準備好就開始，全力 20 分鐘':n.n+'　'+w.watt(w.i)+' W',4000)};
w.ftpGuess=()=>w.tn>=1190?Math.round(w.tw/w.tn*.95):null;
w.save=()=>({line:plan.line,ftp,i:w.i,t:+w.t.toFixed(1),el:+w.el.toFixed(1),adj:w.adj,grade:w.grade,zero:w.zero,tw:Math.round(w.tw),tn:+w.tn.toFixed(1),fuel:w.fuel,tr:w.tr,dn:w.dn});
return w};
