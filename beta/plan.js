// 課表：一行簡碼一堂課。名稱 | 總分鐘 | 主課 | 底功率
window.PLAN=(()=>{
const WARM=15,COOL=5,REST=5,RP=60,BASE=65;
const kind=p=>p<=58?'恢復':p<68?'有氧':p<76?'比賽強度':p<95?'甜蜜點':'高強度';
// 段落：n 名稱、t 秒、a→b 起訖 %FTP、k 種類、key 微調分組（同一種強度共用）
const seg=(n,min,a,b,k,key)=>({n,t:Math.round(min*60),a,b,k,key});
const parse=line=>{const f=line.split('|').map(x=>x.trim()),[name,tot,main='',base='']=f,bad=m=>{throw new Error(`課表「${name||line}」${m}`)};
 if(!name)bad('沒有名稱');if(!/^\d+$/.test(tot))bad('總分鐘要是整數');const T=+tot,room=T-WARM-COOL;if(room<=0)bad(`總時間 ${T} 分鐘，放不下熱身和緩和`);
 if(base&&!/^\d+$/.test(base))bad('底功率要是整數');const B=base?+base:BASE;if(B<30||B>120)bad('底功率超出 30–120%');
 const S=[seg('熱身',WARM,55,62,'warm','warm')],fill=m=>{if(m>0)S.push(seg(kind(B),m,B,B,'base','p'+B))};
 if(!main)fill(room);else{const m=main.match(/^(?:(start|mid|last):)?(\d+)x(\d+)@(\d+)$/i);if(!m)bad('主課格式看不懂：'+main);const pos=(m[1]||'start').toLowerCase(),N=+m[2],M=+m[3],P=+m[4];if(!N||!M)bad('主課的段數和分鐘不能是 0');if(P<30||P>150)bad('主課功率超出 30–150%');
  const w=N*M+(N-1)*REST,left=room-w;if(left<0)bad(`放不下：主課需要 ${w} 分鐘，扣掉熱身和緩和只剩 ${room} 分鐘`);const pre=pos==='mid'?left/2:pos==='last'?left:0;fill(pre);
  for(let i=1;i<=N;i++){if(i>1)S.push(seg('間休',REST,RP,RP,'rest','rest'));S.push(seg(kind(P)+(N>1?` ${i}/${N}`:''),M,P,P,'main',P===B?'p'+B:'m'+P))}fill(left-pre)}
 S.push(seg('緩和',COOL,50,50,'cool','cool'));return{name,sec:T*60,segs:S,line}};
const FTP={name:'FTP 測試',sec:3000,line:'FTP',test:true,segs:[seg('熱身',20,55,65,'warm','warm'),seg('全力 20 分鐘',20,100,100,'test','test'),seg('緩和',10,50,50,'cool','cool')]};
const TEXT=`恢復騎
1h 恢復騎 | 60 | | 57
Z2 有氧
1h Z2 | 60 | |
1.5h Z2 | 90 | |
1.5h Z2 下緣 | 90 | | 60
2h Z2 | 120 | |
2h Z2 下緣 | 120 | | 60
2.5h 低 Z2 | 150 | | 60
3h 低 Z2 | 180 | | 60
長騎 3h Z2 | 180 | |
長騎 3.5h Z2 | 210 | |
長騎 5h Z2 | 300 | |
長騎 6h Z2 | 360 | |
比賽強度間歇
45 分鐘 3×3 | 45 | 3x3@70 |
1h 2×10 | 60 | 2x10@70 |
1h 3×10 | 60 | 3x10@70 |
1h 2×15 | 60 | 2x15@70 |
1.5h 2×15 | 90 | 2x15@70 |
1.5h 2×20 | 90 | 2x20@70 |
2h 1×30 | 120 | 1x30@70 |
2h 2×30 | 120 | 2x30@70 |
2h 3×20 | 120 | 3x20@70 |
2h 2×40 | 120 | 2x40@70 |
甜蜜點
1.5h 甜蜜點 3×15 | 90 | 3x15@90 |
長騎加比賽強度
長騎 3.5h 最後 30 分鐘 | 210 | last:1x30@70 |
長騎 3.5h 中段 1h | 210 | mid:1x60@70 |
長騎 4.5h 最後 1h | 270 | last:1x60@70 |
長騎 5h 中段 2×30 | 300 | mid:2x30@70 |
長騎 5.5h 最後 1h | 330 | last:1x60@70 |
賽前模擬
賽前模擬 5h 全程比賽強度 | 300 | | 70`;
const CATS=[],errors=[];for(const l of TEXT.split('\n')){if(!l.includes('|'))CATS.push({n:l.trim(),L:[]});else try{CATS.at(-1).L.push(parse(l))}catch(e){errors.push(e.message)}}CATS.push({n:'FTP 測試',L:[FTP]});
const find=line=>line==='FTP'?FTP:parse(line);
return{parse,CATS,FTP,find,errors}})();
