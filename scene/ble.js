// 藍牙：踏板功率（CPS）、訓練台（FTMS）、心率帶（HRS）
window.BLE=(()=>{
const u=n=>'0000'+n.toString(16).padStart(4,'0')+'-0000-1000-8000-00805f9b34fb', // Bluefy 只收完整代碼，簡寫數字會被直接拒絕
S={pw:u(0x1818),tr:u(0x1826),hr:u(0x180d)},NAME={pw:'踏板',tr:'訓練台',hr:'心率帶'},now=()=>performance.now()/1000;
const D={};for(const k in S)D[k]={k,st:'off',name:'',dev:null,at:0,try:0};
const V={pw:null,cad:null,bal:null,tw:null,tcad:null,hr:null,t:{flags:0,at:0,kmh:null,m:null,lv:null,kcal:null}};let onChange=()=>{},log=()=>{};
const has=()=>!!(navigator.bluetooth&&navigator.bluetooth.requestDevice);
const wait=(p,ms,m)=>new Promise((r,j)=>{const t=setTimeout(()=>j(new Error(m||'逾時')),ms);p.then(v=>{clearTimeout(t);r(v)},e=>{clearTimeout(t);j(e)})});
const put=(c,b)=>c.writeValueWithResponse?c.writeValueWithResponse(b):c.writeValue(b);
const sub=async(svc,uuid,fn)=>{const c=await svc.getCharacteristic(uuid),n=!c._fn;c._fn=fn;if(n)c.addEventListener('characteristicvaluechanged',e=>{try{c._fn(e.target.value)}catch(x){log(x)}});await c.startNotifications();return c};
// ---- 解析 ----
let cr=null,crAt=0;
const power=d=>{const f=d.getUint16(0,true);V.pw=d.getInt16(2,true);let i=4;if(f&1){V.bal=d.getUint8(i)/2;V.balLeft=!!(f&2);i++}if(f&4)i+=2;if(f&16)i+=6;
 if(f&32){const n=d.getUint16(i,true),t=d.getUint16(i+2,true);if(cr){const dn=(n-cr[0])&65535,dt=((t-cr[1])&65535)/1024;if(dn>0&&dn<12&&dt>0){const c=dn*60/dt;if(c<220){V.cad=c;crAt=now()}}}cr=[n,t];if(now()-crAt>2.6)V.cad=0}
 D.pw.at=now()};
// FTMS 室內自行車資料：訓練台會送的欄位全部收下；有些機種分成幾個封包送
const bike=d=>{const f=d.getUint16(0,true),T=V.t;let i=2;T.flags|=f;if(!(f&1)){T.kmh=d.getUint16(i,true)/100;T.at=now();i+=2}if(f&2){T.akmh=d.getUint16(i,true)/100;i+=2}if(f&4){V.tcad=d.getUint16(i,true)/2;i+=2}if(f&8){T.acad=d.getUint16(i,true)/2;i+=2}
 if(f&16){T.m=d.getUint16(i,true)|d.getUint8(i+2)<<16;i+=3}if(f&32){T.lv=d.getInt16(i,true);i+=2}if(f&64){V.tw=d.getInt16(i,true);i+=2}D.tr.at=now();
 try{if(f&128){T.aw=d.getInt16(i,true);i+=2}if(f&256){const e=d.getUint16(i,true);if(e!==65535)T.kcal=e;i+=5}if(f&512){T.hr=d.getUint8(i);i++}if(f&1024){T.met=d.getUint8(i)/10;i++}if(f&2048){T.sec=d.getUint16(i,true);i+=2}}catch{}};
const heart=d=>{const f=d.getUint8(0);V.hr=f&1?d.getUint16(1,true):d.getUint8(1);if((f&6)===4)V.hr=0;D.hr.at=now()};
// ---- 訓練台控制：一次只送一個指令，等回覆再送下一個 ----
let cp=null,ack=null,q=Promise.resolve(),ctl=false,want=null,sent=null,sentAt=0,busy=false,range=[0,2000];
const cmd=(bytes,op=bytes[0])=>{const c=cp;return q=q.catch(()=>{}).then(async()=>{if(!c||c!==cp)throw new Error('訓練台未連線');const r=new Promise(res=>ack={op,res});await wait(put(c,new Uint8Array(bytes)),3000,'訓練台沒有回應');const v=await Promise.race([r,new Promise(s=>setTimeout(()=>s(-1),1800))]);ack=null;return v})};
const le=(v,n=2)=>{v=Math.round(v);return n===1?[v&255]:[v&255,(v>>8)&255]};
const take=async()=>{const a=await cmd([0]);ctl=a===1||a===-1;await cmd([7]);sent=null;return a};
const bytesOf=w=>w.erg?[5,...le(Math.min(range[1],Math.max(range[0],w.erg)))]:[0x11,...le(0),...le(w.grade*10000),...le(42,1),...le(35,1)];
// 每 0.5 秒檢查一次，目標有變才送；沒變則每 8 秒補送一次
const pump=async()=>{if(!cp||!want||busy||D.tr.st!=='on')return;const b=bytesOf(want),t=now(),key=b.join();if(sent===key&&t-sentAt<8)return;if(sent&&sent!==key&&t-sentAt<.95)return;busy=true;try{let r=await cmd(b);if(r===5||!ctl){await take();r=await cmd(b)}D.tr.bad=r!==1&&r!==-1?r:0;sent=key;sentAt=now()}catch(e){log(e);sentAt=now()}finally{busy=false}};
setInterval(pump,500);
// ---- 連線 ----
const setup={
 async pw(g){const s=await g.getPrimaryService(S.pw);cr=null;await sub(s,u(0x2a63),power);D.pw.cp=null;try{const c=await s.getCharacteristic(u(0x2a66));c.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value;if(v.getUint8(0)===0x20&&D.pw.zres){D.pw.zres(v.getUint8(2)===1?(v.byteLength>=5?v.getInt16(3,true):0):null);D.pw.zres=null}});await c.startNotifications();D.pw.cp=c}catch{}},
 async tr(g){const s=await g.getPrimaryService(S.tr);await sub(s,u(0x2ad2),bike);range=[0,2000];try{const v=await(await s.getCharacteristic(u(0x2ad8))).readValue();const lo=v.getInt16(0,true),hi=v.getInt16(2,true);if(hi>lo&&hi>50)range=[Math.max(0,lo),hi]}catch{}
  cp=null;ctl=false;sent=null;try{const c=await sub(s,u(0x2ad9),v=>{if(v.getUint8(0)===0x80&&ack&&v.getUint8(1)===ack.op)ack.res(v.getUint8(2))});cp=c;await take();D.tr.ctl=ctl}catch(e){cp=null;D.tr.ctl=false;log(e)}},
 async hr(g){await sub(await g.getPrimaryService(S.hr),u(0x2a37),heart)}};
const set=(d,st)=>{d.st=st;onChange(d)};
const open=async d=>{d.busy=true;try{if(d.stale){try{d.dev.gatt.disconnect()}catch{}await new Promise(r=>setTimeout(r,400))}const g=await wait(d.dev.gatt.connect(),12000,'連不上');await wait(setup[d.k](g),15000,'讀不到資料');d.at=now();d.try=0;d.stale=false}finally{d.busy=false}set(d,'on')};
const lost=d=>{if(d.st!=='on'||d.busy)return;if(d.k==='tr'){cp=null;ack=null}set(d,'re');retry(d)};
const retry=d=>{clearTimeout(d.tm);d.tm=setTimeout(async()=>{if(d.st!=='re')return;try{await open(d)}catch(e){log(e);d.stale=true;if(d.st==='re'){d.try++;retry(d)}}},Math.min(1500+d.try*1500,8000))};
const why=e=>e==null?'空白':typeof e==='object'?[e.name,e.message].filter(Boolean).join(' ')||'不明':String(e);
// 有些瀏覽器斷線時不會通知（例如切到別的 App 再回來），所以太久沒收到資料就當作斷線重連
const QUIET={pw:12,tr:6,hr:8};let seen=now();
setInterval(()=>{const t=now(),slept=t-seen>4;seen=t;if(slept){for(const k in D)D[k].at=Math.max(D[k].at,t-QUIET[k]+3);return}for(const k in D){const d=D[k];if(d.st==='on'&&!d.busy&&t-d.at>QUIET[k]){log(k+' 沒有訊號，重新連線');d.stale=true;lost(d)}}},1000);
const connect=async(k,all)=>{const d=D[k];if(!has())throw new Error('這個瀏覽器不支援藍牙');const own=[S[k]];
 const f=k==='tr'?[{services:[S.tr]},{namePrefix:'ThinkRider'},{namePrefix:'THINK'},{namePrefix:'XX'}]:[{services:[S[k]]}];
 const any={acceptAllDevices:true,optionalServices:own},ways=all?[any,{acceptAllDevices:true}]:[{filters:f,optionalServices:own},{filters:[{services:own}]},any];
 // 不到 0.8 秒就被拒絕，代表清單根本沒打開，換一種問法再試
 let dev,last;for(const o of ways){const t=now();try{dev=await navigator.bluetooth.requestDevice(o);break}catch(e){last=e;log(e);if(now()-t>.8||e?.name==='NotFoundError'||e?.name==='AbortError'){const x=new Error('沒有選到裝置');x.name='NotFoundError';throw x}}}
 if(!dev)throw new Error('裝置清單打不開（代碼 '+why(last)+'）。請確認 iPad 的藍牙有開，把瀏覽器整個關掉重開再試。');
 for(const o in D)if(o!==k&&D[o].dev&&D[o].dev.id===dev.id)throw new Error('這台已經當作「'+NAME[o]+'」連線了，請選另一台');
 clearTimeout(d.tm);if(d.dev&&d.dev!==dev){const o=d.dev;d.dev=null;try{o.gatt.disconnect()}catch{}}d.dev=dev;d.stale=false;d.name=dev.name||NAME[k];if(!dev._ct){dev._ct=1;try{dev.addEventListener('gattserverdisconnected',()=>{if(d.dev===dev)lost(d)})}catch(e){log(e)}}
 set(d,'wait');try{await open(d)}catch(e){d.st='off';try{dev.gatt.disconnect()}catch{}set(d,'off');throw new Error('找到 '+d.name+' 了，但連不起來（'+why(e)+'）。先關掉其他正在用它的 App 或車錶，再試一次。')}};
const drop=k=>{const d=D[k];clearTimeout(d.tm);d.st='off';if(k==='tr')cp=null;try{d.dev?.gatt.disconnect()}catch{}onChange(d)};
// 3 秒沒收到資料就當作沒有
const fresh=k=>D[k].st==='on'&&now()-D[k].at<3;
const zero=()=>new Promise((r,j)=>{const c=D.pw.cp;if(!c||D.pw.st!=='on')return j(new Error('踏板不支援從這裡歸零，請用 Magene App'));D.pw.zres=v=>v===null?j(new Error('歸零失敗，請讓踏板靜止後再試')):r(v);put(c,new Uint8Array([0x0c])).catch(j);setTimeout(()=>{if(D.pw.zres){D.pw.zres=null;j(new Error('踏板沒有回應歸零'))}},12000)});
return{D,V,NAME,has,connect,drop,fresh,zero,set want(w){want=w},get want(){return want},get sent(){return sent},get canControl(){return!!cp&&ctl},on:f=>onChange=f,onLog:f=>log=f,
 // 目前可用的功率與踏頻：踏板優先，斷線才用訓練台
 read(){const a=fresh('pw'),b=fresh('tr');return{src:a?'pw':b&&V.tw!=null?'tr':null,w:a?V.pw:b?V.tw:null,cad:a&&V.cad!=null?V.cad:b?V.tcad:null,tw:b?V.tw:null,hr:fresh('hr')&&V.hr?V.hr:null,bal:a&&V.pw>0?V.bal:null,side:V.balLeft?'left':'unknown'}},
 // 訓練台自己報的數字（時速太久沒更新就不算）
 trainer(){const T=V.t,b=fresh('tr');return b?{kmh:T.at&&now()-T.at<4?T.kmh:null,cad:V.tcad,lv:T.lv,m:T.m,kcal:T.kcal,flags:T.flags}:null},
 used:()=>D.pw.st!=='off'||D.tr.st!=='off'}
})();
