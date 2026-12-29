// 自動上傳：騎完把 CSV 傳到使用者自己的 Google Apps Script；網址和密鑰只存在這台裝置
window.CLOUD=(()=>{
const g=(k,d)=>{try{return JSON.parse(localStorage.getItem('ct226.'+k))??d}catch{return d}},s=(k,v)=>{try{localStorage.setItem('ct226.'+k,JSON.stringify(v));return true}catch{return false}};
const RX=/^https:\/\/script\.google\.com\/(?:a\/)?macros\/(?:[\w.-]+\/)?s\/[\w-]+\/exec$/,MIN=60;
const WHY={key:'密鑰不對',setup:'接收程式還沒執行 setup',size:'檔案太大',format:'接收程式不認得這個檔案',name:'檔名重複太多次',server:'Google 端存檔失敗',net:'連不上接收程式'};
let run=null,again=false,now=0,err='',cb=()=>{};
const cfg=()=>g('cl',null),done=()=>g('cln',{});
const post=async(c,o)=>{const a=new AbortController,t=setTimeout(()=>a.abort(),9e4);let r;
 // text/plain 才不會觸發 Apps Script 不支援的預檢請求
 try{const q=await fetch(c.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({key:c.key,...o}),redirect:'follow',credentials:'omit',signal:a.signal});r=JSON.parse(await q.text())}catch{throw Error('net')}finally{clearTimeout(t)}
 if(!r||!r.ok)throw Error(r&&r.error||'server');return r};
const auto=r=>{const c=cfg();return !!c&&r.start>=c.since&&r.sec>=MIN};
// ok 已上傳、busy 上傳中、wait 待補傳、old 設定前或太短的紀錄（可手動傳）、'' 沒設定
const state=r=>!cfg()?'':now===r.id?'busy':done()[r.id]===r.n&&r.n!=null?'ok':auto(r)||done()[r.id]?'wait':'old';
const one=async(id)=>{const r=(await REC.list()).find(x=>x.id===id);if(!r)return;now=id;cb();try{const f=await REC.save(id,'csv'),q=await post(cfg(),{id,name:f.name,csv:f.body});if(q.chars!==f.body.length)throw Error('server');const d=done();d[id]=r.n;s('cln',d);err=''}finally{now=0;cb()}};
// 補傳所有還沒傳的；skip 是正在騎的那一趟
const sync=async skip=>{if(run){again=true;return run}run=(async()=>{do{again=false;if(!cfg())break;for(const r of await REC.list()){if(r.id===(skip&&skip())||state(r)!=='wait')continue;try{await one(r.id)}catch(e){err=e.message;break}}}while(again&&!err)})().catch(e=>{err=err||'server';console.warn(e)}).finally(()=>{run=null;cb()});return run};
const set=async(url,key)=>{const c={url,key};await post(c,{test:true});c.since=cfg()?.since||Date.now();if(!s('cl',c))throw Error('store');err='';cb()};
return{RX,cfg,state,sync,set,one:async id=>{while(run)await run;try{await one(id)}catch(e){err=e.message;cb();throw e}},off(){try{localStorage.removeItem('ct226.cl')}catch{}err='';cb()},forget(id){const d=done();delete d[id];s('cln',d)},why:e=>WHY[e]||(e==='store'?'這台裝置不能儲存設定':'沒有說明的錯誤'),get err(){return err},on(f){cb=f}}
})();
