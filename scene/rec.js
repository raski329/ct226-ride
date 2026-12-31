// 騎乘紀錄：每秒一筆，分段存在這台裝置的 IndexedDB；上傳由 cloud.js 負責，要使用者自己設定才會傳
window.REC=(()=>{
let db=null,cur=null,buf=[],seq=0;const mem={r:{},p:[]};
const P=r=>new Promise((a,b)=>{r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});
const ready=(async()=>{try{const o=indexedDB.open('ct226',1);o.onupgradeneeded=()=>{o.result.createObjectStore('rides',{keyPath:'id'});o.result.createObjectStore('pts',{keyPath:['id','seq']})};db=await P(o);navigator.storage?.persist?.().catch(()=>{})}catch(e){console.warn('紀錄只存在記憶體',e)}})();
const st=(n,m)=>db.transaction(n,m).objectStore(n);
const meta=async()=>{if(!cur)return;db?await P(st('rides','readwrite').put({...cur})):mem.r[cur.id]={...cur}};
const flush=async()=>{if(!cur||!buf.length)return;const k={id:cur.id,seq:seq++,d:buf};buf=[];db?await P(st('pts','readwrite').put(k)):mem.p.push(k);await meta()};
const start=async id=>{await ready;await flush();const old=id&&(db?await P(st('rides').get(id)):mem.r[id]);if(old){cur=old;seq=old.n+1e6*0+Math.ceil(Date.now()/1000)}else{const t=Date.now();cur={id:t,start:t,n:0,dist:0,sec:0,wj:0,hj:0,hn:0,up:0,real:false};seq=0}return cur.id};
// p：[時間 ms, 緯度, 經度, 高度, 距離 m, 功率, 心率, 踏頻, 時速 m/s, 坡度 %, 訓練台功率, 圈, 踏板平衡 %, 這個 % 是哪一腳, 課表段名, 課表目標瓦數,
//     訓練台時速 km/h, 訓練台里程 m, 訓練台踏頻, 阻力等級, 訓練台累計里程 m, 訓練台熱量 kcal, 訓練台送了哪些欄位]
const add=p=>{if(!cur)return;buf.push(p);cur.n++;cur.sec++;cur.dist=p[4];if(p[17]!=null)cur.td=p[17];cur.wj+=p[5]||0;if(p[6]){cur.hj+=p[6];cur.hn++}if(buf.length>=10)flush().catch(console.warn)};
const list=async()=>{await ready;const a=db?await P(st('rides').getAll()):Object.values(mem.r);return a.filter(r=>r.sec>30).sort((x,y)=>y.start-x.start)};
const points=async id=>{await ready;if(cur&&cur.id===id)await flush();const a=db?await P(st('pts').getAll(IDBKeyRange.bound([id,0],[id,Infinity]))):mem.p.filter(k=>k.id===id);return a.sort((x,y)=>x.seq-y.seq).flatMap(k=>k.d)};
const del=async id=>{if(db){const t=db.transaction(['rides','pts'],'readwrite');t.objectStore('rides').delete(id);t.objectStore('pts').delete(IDBKeyRange.bound([id,0],[id,Infinity]));await new Promise((a,b)=>{t.oncomplete=a;t.onerror=()=>b(t.error)})}else{delete mem.r[id];mem.p=mem.p.filter(k=>k.id!==id)}if(cur&&cur.id===id)cur=null};
const np=p=>{let s=0,q=0,c=0;for(let i=0;i<p.length;i++){s+=p[i][5]||0;if(i>=30)s-=p[i-30][5]||0;if(i>=29){q+=(s/30)**4;c++}}return c?(q/c)**.25:0};
const iso=t=>new Date(t).toISOString();
const tcx=p=>{const o=['<?xml version="1.0" encoding="UTF-8"?>\n<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2" xmlns:x="http://www.garmin.com/xmlschemas/ActivityExtension/v2"><Activities><Activity Sport="Biking"><Id>'+iso(p[0][0])+'</Id>'];
 let i=0;while(i<p.length){let j=i;while(j<p.length&&p[j][11]===p[i][11])j++;const L=p.slice(i,j),h=L.filter(a=>a[6]).map(a=>a[6]),d0=i?p[i-1][4]:0;
  o.push(`<Lap StartTime="${iso(L[0][0])}"><TotalTimeSeconds>${L.length}</TotalTimeSeconds><DistanceMeters>${(L.at(-1)[4]-d0).toFixed(1)}</DistanceMeters><Calories>${Math.round(L.reduce((a,b)=>a+(b[5]||0),0)/1000)}</Calories>`+(h.length?`<AverageHeartRateBpm><Value>${Math.round(h.reduce((a,b)=>a+b)/h.length)}</Value></AverageHeartRateBpm><MaximumHeartRateBpm><Value>${h.reduce((a,b)=>Math.max(a,b))}</Value></MaximumHeartRateBpm>`:'')+'<Intensity>Active</Intensity><TriggerMethod>Manual</TriggerMethod><Track>');
  for(const a of L)o.push(`<Trackpoint><Time>${iso(a[0])}</Time><Position><LatitudeDegrees>${a[1]}</LatitudeDegrees><LongitudeDegrees>${a[2]}</LongitudeDegrees></Position><AltitudeMeters>${a[3]}</AltitudeMeters><DistanceMeters>${a[4]}</DistanceMeters>`+(a[6]?`<HeartRateBpm><Value>${a[6]}</Value></HeartRateBpm>`:'')+(a[7]!=null?`<Cadence>${Math.min(254,a[7])}</Cadence>`:'')+`<Extensions><x:TPX><x:Speed>${a[8]}</x:Speed><x:Watts>${a[5]||0}</x:Watts></x:TPX></Extensions></Trackpoint>`);
  o.push('</Track></Lap>');i=j}
 o.push('</Activity></Activities></TrainingCenterDatabase>');return o.join('')};
const csv=p=>'time,lat,lon,alt_m,dist_m,power_w,hr,cadence,speed_mps,grade_pct,trainer_w,lap,balance_pct,balance_ref,segment,target_w,trainer_kmh,trainer_dist_m,trainer_cadence,trainer_level,trainer_total_m,trainer_kcal,trainer_flags\n'+p.map(a=>[iso(a[0]),...Array.from({length:22},(_,i)=>a[i+1])].map(v=>v??'').join()).join('\n');
const save=async(id,kind)=>{const p=await points(id);if(!p.length)throw new Error('這筆紀錄沒有資料');const d=new Date(id),z=n=>String(n).padStart(2,'0'),name=`CT226_${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}.${kind}`,type=kind==='csv'?'text/csv':'application/vnd.garmin.tcx+xml',body=kind==='csv'?csv(p):tcx(p);
 const file=new File([body],name,{type});return{file,name,body}};
return{start,add,flush,list,points,del,np,tcx,csv,save,get id(){return cur&&cur.id},get cur(){return cur}}
})();
