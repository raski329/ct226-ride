// 主角騎士與車：本地座標 +z 為前方，單位公尺
const makeMe=(ren)=>{
const T=THREE,g=new T.Group,V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0),hash=W.hash;
// ---- 環境反射（天空、地平線、地面）----
const env=(()=>{const s=new T.Scene,c=document.createElement('canvas');c.width=16;c.height=256;const x=c.getContext('2d'),l=x.createLinearGradient(0,0,0,256);[[0,'#4f93cf'],[.36,'#a9d2ec'],[.485,'#f6f3e6'],[.5,'#cfd6c4'],[.53,'#6f7a5c'],[1,'#3c3f3a']].forEach(a=>l.addColorStop(...a));x.fillStyle=l;x.fillRect(0,0,16,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;s.add(new T.Mesh(new T.SphereGeometry(10,24,24),new T.MeshBasicMaterial({map:t,side:T.BackSide})));const sun=new T.Mesh(new T.SphereGeometry(1.1,12,12),new T.MeshBasicMaterial({color:new T.Color(14,13,11)}));sun.position.copy(W.SUN).multiplyScalar(8);s.add(sun);const p=new T.PMREMGenerator(ren),r=p.fromScene(s,.02).texture;p.dispose();return r})();
const S=(color,rough=.5,metal=0,o={})=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,envMap:env,envMapIntensity:.55,...o});
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=T.RepeatWrapping;return t};
const F='"Barlow Condensed","Arial Narrow",sans-serif';
const blk=S(0x15161a,.42,.1),mat=S(0x1b1c20,.72),rub=S(0x1a1a1b,.88),carb=S(0x111216,.26,.25,{envMapIntensity:.8}),alu=S(0xb9bec4,.3,.85,{envMapIntensity:1}),steel=S(0x7d838a,.32,.9,{envMapIntensity:1}),mint=S(0xa9e0d3,.42),capM=S(0x22262a,.5),skin=S(0xb97f5d,.6),wht=S(0xf2f3f4,.5),shoe=S(0xf4f5f6,.3),lensM=S(0xffffff,.1,.55,{envMapIntensity:1.1,emissive:0xffffff,emissiveIntensity:.32}),hair=S(0x17130f,.8),red=new T.MeshBasicMaterial({color:0xff3a2c});
// 紫紅漸黑：沿車架位置漸變，珍珠漆
const paint=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.34,metalness:.45,clearcoat:1,clearcoatRoughness:.08,envMap:env,envMapIntensity:.9});
const MG=new T.Color(0xb3165f),MD=new T.Color(0x7a1450),BK=new T.Color(0x0e0f12);
const tint=(ge,k0,k1,fn)=>{const p=ge.attributes.position,c=[],q=new T.Color,m=new T.Color;for(let i=0;i<p.count;i++){const t=T.MathUtils.smoothstep(fn(p.getX(i),p.getY(i),p.getZ(i)),k0,k1);m.copy(MD).lerp(MG,T.MathUtils.clamp((p.getY(i)-.35)/.4,0,1));q.copy(m).lerp(BK,t);c.push(q.r,q.g,q.b)}ge.setAttribute('color',new T.Float32BufferAttribute(c,3));return ge};
// ---- 幾何工具 ----
// 放樣：沿路徑排列橢圓截面，k = [點, 橫向半徑, 縱向半徑]
const loft=(ks,n=20,o={})=>{const pts=ks.map(k=>k[0]),cv=new T.CatmullRomCurve3(pts,false,'centripetal'),m=o.m||Math.max(8,ks.length*5),pos=[],uv=[],id=[],cp=(a,t)=>{const x=t*(ks.length-1),i=Math.min(ks.length-2,Math.floor(x)),f=x-i,g=j=>ks[T.MathUtils.clamp(j,0,ks.length-1)][a],p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);return Math.max(.0005,.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*(p1-p2)+p3-p0)*f*f*f))};
 const X=o.side||V(1,0,0),tg=V(0,0,0),b=V(0,0,0),a=V(0,0,0),c=V(0,0,0);for(let i=0;i<=m;i++){const t=i/m;cv.getPoint(t,c);cv.getTangent(t,tg);a.copy(X).addScaledVector(tg,-X.dot(tg)).normalize();b.crossVectors(tg,a).normalize();const rx=cp(1,t),ry=cp(2,t);for(let j=0;j<=n;j++){const h=j/n*Math.PI*2,e=o.sq||1,C=Math.cos(h),Q=Math.sin(h),cx=Math.sign(C)*Math.abs(C)**e,cy=Math.sign(Q)*Math.abs(Q)**e;pos.push(c.x+a.x*cx*rx+b.x*cy*ry,c.y+a.y*cx*rx+b.y*cy*ry,c.z+a.z*cx*rx+b.z*cy*ry);uv.push(j/n,t)}}
 const w=n+1;for(let i=0;i<m;i++)for(let j=0;j<n;j++){const k=i*w+j;id.push(k,k+1,k+w,k+1,k+w+1,k+w)}
 for(const[r,f]of[[0,1],[m,0]]){const q=pos.length/3;cv.getPoint(r/m,c);pos.push(c.x,c.y,c.z);uv.push(.5,r/m);for(let j=0;j<n;j++){const k=r*w+j;f?id.push(q,k+1,k):id.push(q,k,k+1)}}
 const G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(id);G.computeVertexNormals();const N=G.attributes.normal;for(let i=0;i<=m;i++){const p=i*w,q=p+n,x=N.getX(p)+N.getX(q),y=N.getY(p)+N.getY(q),z=N.getZ(p)+N.getZ(q),l=Math.hypot(x,y,z)||1;N.setXYZ(p,x/l,y/l,z/l);N.setXYZ(q,x/l,y/l,z/l)}return G};
const line=(a,b,r1,r2=r1,n=10)=>loft([[a,r1,r1],[a.clone().lerp(b,.5),(r1+r2)/2,(r1+r2)/2],[b,r2,r2]],n,{m:3,side:Math.abs(b.x-a.x)>Math.abs(b.z-a.z)+Math.abs(b.y-a.y)?V(0,0,1):V(1,0,0)});
const pipe=(ps,r,n=10,m=24)=>new T.TubeGeometry(new T.CatmullRomCurve3(ps,false,'centripetal'),m,r,n,false);
const at=(ge,x,y,z,rx=0,ry=0,rz=0)=>ge.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(1,1,1)));
const sph=(p,x,y=x,z=x,n=18)=>new T.SphereGeometry(1,n,Math.ceil(n*.7)).scale(x,y,z).translate(p.x,p.y,p.z);
const rbox=(w,h,d,r=.012)=>{const s=new T.Shape,a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);return new T.ExtrudeGeometry(s,{depth:d-2*r,bevelSize:r*.7,bevelThickness:r,bevelSegments:3,curveSegments:5,steps:1}).translate(0,0,-d/2+r)};
// 同材質的靜態零件合成一個網格，減少繪製次數
const bake=(list,to)=>{const by=new Map;for(const[ge,m]of list){if(!by.has(m))by.set(m,[]);by.get(m).push(ge)}for(const[m,a]of by){const at={position:[],normal:[],uv:[],color:[]},cl=m.vertexColors;for(let q of a){if(q.index)q=q.toNonIndexed();if(!q.attributes.normal)q.computeVertexNormals();for(const v of q.attributes.position.array)at.position.push(v);for(const v of q.attributes.normal.array)at.normal.push(v);if(q.attributes.uv)for(const v of q.attributes.uv.array)at.uv.push(v);else for(let i=0;i<q.attributes.position.count;i++)at.uv.push(0,0);if(cl)for(const v of q.attributes.color.array)at.color.push(v)}
 const G=new T.BufferGeometry;for(const k in at)if(at[k].length)G.setAttribute(k,new T.Float32BufferAttribute(at[k],k==='uv'?2:3));const o=new T.Mesh(G,m);o.castShadow=!m.transparent;o.receiveShadow=true;to.add(o)}};
const B=[],add=(ge,m)=>{B.push([ge,m]);return ge};
// ==== 車輪 ====
const R=.34,RZ=-.42,FZ=.575,rimF=(c,w,txt='CT226')=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,w);c.translate(w/2,w/2);c.fillStyle='#f4f5f6';c.textAlign='center';c.textBaseline='middle';const r=w/2*.905;for(let k=0;k<3;k++){c.save();c.rotate(k*2.094);c.font='700 74px '+F;const L=[...txt],W=L.map(t=>c.measureText(t).width+14),sum=W.reduce((a,b)=>a+b,0),z=Math.min(1,1.7*r/sum);let u=-sum/2;L.forEach((t,i)=>{c.save();c.rotate((u+W[i]/2)*z/r);c.scale(z,1);c.fillText(t,0,-r);c.restore();u+=W[i]});c.restore();c.save();c.rotate(k*2.094+1.047);c.fillRect(-46,-r-5,92,10);c.restore()}},rimT=tex(1024,1024,(c,w)=>rimF(c,w));
const dec=new T.MeshStandardMaterial({map:rimT,transparent:true,roughness:.4,envMap:env,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2});
const wheels=[[RZ,1],[FZ,0]].map(([z,rear])=>{const w=new T.Group,L=[],a=(q,m)=>L.push([q,m]);w.position.set(0,R,z);
 a(new T.TorusGeometry(.326,.0142,12,72).rotateY(Math.PI/2),rub);
 const pr=[[.3185,-.012],[.312,-.0142],[.298,-.0145],[.286,-.0115],[.2775,-.004],[.2775,.004],[.286,.0115],[.298,.0145],[.312,.0142],[.3185,.012]].map(p=>new T.Vector2(...p));a(new T.LatheGeometry(pr,72).rotateZ(-Math.PI/2),carb);
 a(new T.CylinderGeometry(.017,.017,.075,16).rotateZ(Math.PI/2),blk);for(const x of[-.026,.026])a(new T.CylinderGeometry(.026,.026,.006,18).rotateZ(Math.PI/2).translate(x,0,0),blk);
 for(let i=0;i<20;i++){const h=i/20*Math.PI*2,x=i%2?.026:-.026,o=(i%4<2?1:-1)*.35,p=V(x,Math.cos(h+o)*.024,Math.sin(h+o)*.024),q=V(0,Math.cos(h)*.279,Math.sin(h)*.279);a(line(p,q,.00125,.0011,5),blk)}
 // 碟盤
 const rx=.041,ro=new T.Shape;ro.absarc(0,0,.076,0,6.2832);const h0=new T.Path;h0.absarc(0,0,.058,0,6.2832,true);ro.holes.push(h0);for(let i=0;i<14;i++){const h=i/14*6.2832,o=new T.Path;o.absarc(Math.cos(h)*.067,Math.sin(h)*.067,.0046,0,6.2832,true);ro.holes.push(o)}a(new T.ExtrudeGeometry(ro,{depth:.0018,bevelEnabled:false,curveSegments:28}).rotateY(Math.PI/2).translate(rx,0,0),alu);for(let i=0;i<6;i++){const h=i/6*6.2832;a(line(V(rx,Math.cos(h)*.02,Math.sin(h)*.02),V(rx,Math.cos(h+.5)*.06,Math.sin(h+.5)*.06),.003,.0028,6),blk)}
 if(rear)for(let i=0;i<9;i++)a(new T.CylinderGeometry(.024+i*.0035,.024+i*.0035,.0018,24).rotateZ(Math.PI/2).translate(-.052+i*.0032,0,0),steel);
 for(const e of[-1,1]){const q=new T.PlaneGeometry(.644,.644).rotateY(e*Math.PI/2).translate(e*.0152,0,0);a(q,dec)}
 bake(L,w);g.add(w);return w});
// ==== 車架 ====
const BB=V(0,.272,0),SJ=V(0,.735,-.165),HB=V(0,.655,.452),HT=V(0,.80,.402),k=(p,x,y)=>[p,x,y],bl=(q,a,b,f)=>add(tint(q,a,b,f),paint);
// 下管：粗大流線型
bl(loft([k(V(0,.735,.43),.022,.034),k(V(0,.66,.385),.0235,.043),k(V(0,.50,.235),.0255,.040),k(V(0,.36,.095),.028,.036),k(V(0,.285,.015),.033,.034)],24,{sq:.82}),-.52,-.40,(x,y,z)=>-y);
// 頭管、上管（前紅後黑，微拱）
bl(loft([k(V(0,.645,.456),.024,.034),k(V(0,.72,.43),.022,.032),k(HT,.0215,.03)],22),1,2,()=>0);
bl(loft([k(V(0,.765,.415),.02,.034),k(V(0,.782,.34),.021,.026),k(V(0,.792,.2),.0205,.0165),k(V(0,.783,.03),.0195,.0145),k(V(0,.758,-.1),.0185,.0165),k(V(0,.735,-.165),.017,.024)],20),-.17,-.09,(x,y,z)=>-z);
bl(loft([k(BB,.03,.033),k(V(0,.40,-.042),.018,.034),k(V(0,.58,-.105),.0165,.030),k(V(0,.75,-.166),.0165,.027)],20),-1,-.5,()=>0);
bl(new T.CylinderGeometry(.039,.039,.076,26).rotateZ(Math.PI/2).translate(0,.272,0),-1,-.5,()=>0);
for(const x of[-1,1]){bl(loft([k(V(.026*x,.275,-.03),.012,.022),k(V(.05*x,.30,-.17),.009,.02),k(V(.062*x,.335,-.36),.0075,.015),k(V(.062*x,.342,-.425),.007,.013)],14),-1,-.5,()=>0);
 bl(loft([k(V(.012*x,.60,-.118),.009,.015),k(V(.04*x,.52,-.21),.0068,.012),k(V(.06*x,.355,-.412),.0062,.011)],14),-1,-.5,()=>0);
 for(let i=0;i<3;i++)add(new T.BoxGeometry(.0016,.026,.018-i*.004).rotateX(.18).translate((.0635+i*.0018)*x,.309+i*.0055,-.205-i*.034),wht);
 // 前叉
 bl(loft([k(V(.012*x,.665,.452),.018,.032),k(V(.040*x,.60,.475),.0125,.031),k(V(.053*x,.47,.523),.0095,.024),k(V(.056*x,.345,.572),.008,.014)],16),1,2,()=>0)}
bl(sph(V(0,.662,.452),.034,.022,.036),1,2,()=>0);
for(const[z,x]of[[RZ,.071],[FZ,.066]])add(new T.CylinderGeometry(.009,.009,x*2,14).rotateZ(Math.PI/2).translate(0,R,z),blk);
// 卡鉗
add(at(rbox(.028,.062,.034,.006),.052,.392,.565,-.35),blk);add(at(rbox(.028,.034,.06,.006),.05,.36,-.355,.2),blk);
// 下管字樣
const lab=(t,w,h,px,sp='0px')=>new T.MeshStandardMaterial({map:tex(1024,Math.round(1024*h/w),(c,a,b)=>{c.clearRect(0,0,a,b);c.fillStyle='#f6f6f7';c.font=`700 italic ${px}px ${F}`;try{c.letterSpacing=sp}catch{}c.textAlign='center';c.textBaseline='middle';c.fillText(t,a/2,b*.54,a*.98)}),transparent:true,roughness:.35,envMap:env,envMapIntensity:.4,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-3});
{const m=lab('CT226',.27,.066,300,'22px'),m2=lab('TAITUNG',.17,.026,150,'8px'),D=V(0,.655,.38).sub(V(0,.385,.122)).normalize();for(const e of[1,-1]){const o=new T.Mesh(new T.PlaneGeometry(.255,.062),m),mid=V(e*.0262,.522,.256),X=D.clone().multiplyScalar(e>0?-1:1),N=V(e,0,0),Y=V(0,0,0).crossVectors(N,X);o.position.copy(mid);o.setRotationFromMatrix(new T.Matrix4().makeBasis(X,Y,N));g.add(o);
 g.userData.text=(f,w)=>{f=(f||'').trim()||'CT226';w=(w||'').trim()||'CT226';const c=m.map.image,x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.fillStyle='#f6f6f7';x.textAlign='center';x.textBaseline='middle';x.font=`700 italic ${f.length>6?220:300}px ${F}`;x.fillText(f,c.width/2,c.height*.54,c.width*.98);m.map.needsUpdate=true;rimF(rimT.image.getContext('2d'),1024,w);rimT.needsUpdate=true};
 const q=new T.Mesh(new T.PlaneGeometry(.15,.023),m2),D2=V(.052,.60,.475).sub(V(.056,.40,.548)).normalize(),X2=V(0,D2.y,D2.z).normalize().multiplyScalar(e>0?-1:1);q.position.set(e*.0632,.505,.51);q.setRotationFromMatrix(new T.Matrix4().makeBasis(X2,V(0,0,0).crossVectors(N,X2),N));g.add(q)}}
// ==== 座管、座墊、座墊包 ====
add(loft([k(V(0,.735,-.165),.0135,.021),k(V(0,.85,-.198),.013,.02),k(V(0,.925,-.218),.0125,.017)],16),carb);add(at(rbox(.036,.026,.05,.006),0,.934,-.21),blk);
for(const x of[-.021,.021])add(pipe([V(x*.6,.955,.02),V(x,.94,-.08),V(x,.938,-.24),V(x*1.3,.962,-.30)],.0035,8,16),steel);
add(loft([k(V(0,.968,.075),.012,.008),k(V(0,.974,.05),.019,.013),k(V(0,.976,-.04),.023,.015),k(V(0,.978,-.13),.043,.016),k(V(0,.984,-.21),.069,.017),k(V(0,.987,-.255),.062,.014),k(V(0,.984,-.28),.03,.008)],24),mat);
add(loft([k(V(0,.885,-.262),.028,.045),k(V(0,.888,-.30),.038,.052),k(V(0,.895,-.37),.041,.046),k(V(0,.90,-.425),.036,.036),k(V(0,.902,-.44),.02,.022)],20,{sq:.6}),mat);add(at(rbox(.04,.028,.012,.004),0,.897,-.449),blk);add(at(rbox(.03,.018,.004,.0015),0,.897,-.457),red);for(const y of[.872,.916])add(new T.BoxGeometry(.0805,.003,.10).translate(0,y,-.335),blk);
// ==== 上管包 ====
add(loft([k(V(0,.852,.325),.018,.03),k(V(0,.852,.30),.027,.041),k(V(0,.848,.20),.028,.038),k(V(0,.84,.11),.026,.031),k(V(0,.834,.075),.018,.022)],20,{sq:.55}),mat);add(pipe([V(-.0235,.885,.30),V(0,.892,.27),V(0,.886,.18),V(0,.874,.09)],.002,6,18),steel);add(at(rbox(.047,.035,.022,.005),0,.787,.12),blk);
// ==== 水壺 ====
const bottle=(p,ax)=>{const q=new T.Quaternion().setFromUnitVectors(UP,ax),f=(ge,m)=>add(ge.applyQuaternion(q).translate(p.x,p.y,p.z),m),lt=(a,m)=>f(new T.LatheGeometry(a.map(b=>new T.Vector2(...b)),28),m);lt([[0,0],[.033,0],[.0365,.006],[.0365,.085],[.0335,.094],[.0335,.106],[.0365,.115],[.0365,.142],[.03,.154]],mint);lt([[.031,.15],[.032,.153],[.032,.172],[.026,.18],[.014,.183],[.013,.196],[0,.198]],capM);
 for(const s of[-1,1])f(pipe([V(.014*s,.006,-.041),V(.030*s,.03,-.026),V(.040*s,.07,.004),V(.033*s,.105,.022),V(.0*s,.1,.041)],.0028,7,20),blk);f(new T.BoxGeometry(.016,.13,.005).translate(0,.07,-.041),blk)};
{const D=V(0,.66,.385).sub(V(0,.36,.095)).normalize(),n=V(0,D.z,-D.y);bottle(V(0,.362,.106).addScaledVector(n,.082).addScaledVector(D,.045),D);const E=V(0,.58,-.105).sub(BB).normalize(),n2=V(0,-E.z,E.y);bottle(BB.clone().addScaledVector(E,.105).addScaledVector(n2,.073),E)}
// ==== 把手、變把、休息把 ====
add(loft([k(V(0,.80,.402),.02,.02),k(V(0,.84,.388),.02,.02)],16),blk);add(loft([k(V(0,.835,.372),.019,.02),k(V(0,.838,.42),.0165,.018),k(V(0,.842,.475),.017,.018)],16),blk);
for(const x of[-1,1]){add(loft([k(V(0,.843,.478),.015,.017),k(V(.07*x,.845,.478),.02,.010),k(V(.15*x,.843,.480),.016,.0115),k(V(.195*x,.841,.492),.0145,.0145)],14,{side:V(0,0,1)}),blk);
 add(pipe([V(.19*x,.841,.488),V(.203*x,.841,.52),V(.206*x,.832,.565),V(.21*x,.79,.59),V(.214*x,.745,.572),V(.217*x,.722,.525),V(.218*x,.72,.46)],.0155,14,44),mat);
 add(loft([k(V(.203*x,.846,.535),.0165,.019),k(V(.203*x,.862,.575),.0165,.021),k(V(.202*x,.878,.615),.0165,.02),k(V(.201*x,.905,.635),.0135,.0155),k(V(.201*x,.918,.637),.008,.008)],18),mat);
 add(loft([k(V(.206*x,.85,.628),.007,.011),k(V(.212*x,.80,.633),.0065,.012),k(V(.218*x,.745,.612),.006,.009)],12),blk);
 // 延伸把與肘墊
 add(pipe([V(.052*x,.925,.30),V(.052*x,.925,.44),V(.05*x,.93,.60),V(.046*x,.955,.665),V(.043*x,1.01,.705),V(.041*x,1.045,.725)],.0112,14,40),blk);add(new T.CylinderGeometry(.0128,.0122,.055,14).applyQuaternion(new T.Quaternion().setFromUnitVectors(UP,V(-.03*x,.87,.49).normalize())).translate(.042*x,1.025,.714),rub);
 add(line(V(.052*x,.85,.462),V(.052*x,.93,.42),.012,.012,12),blk);add(at(rbox(.036,.03,.036,.006),.052*x,.925,.425),blk);add(line(V(.055*x,.935,.40),V(.088*x,.958,.392),.01,.012,10),blk);
 const pad=new T.CylinderGeometry(.062,.062,.105,22,1,true,Math.PI-.86,1.72);const pd=pad.rotateX(Math.PI/2).translate(.096*x,1.022,.392);add(loft([k(V(.096*x,.968,.335),.036,.006),k(V(.096*x,.966,.355),.047,.011),k(V(.096*x,.966,.43),.047,.011),k(V(.096*x,.968,.45),.034,.006)],18),mat);void pd}
add(at(rbox(.05,.082,.013,.006),0,.952,.565,-1.15),blk);add(at(new T.PlaneGeometry(.04,.064).rotateX(0),0,.9597,.5615,-1.15,0,0),S(0x9fb6c4,.25,0,{emissive:0x1d2a31}));
// ==== 傳動 ====
const cx=-.055,tooth=(r,x,m,n)=>{const s=new T.Shape;for(let i=0;i<=n*2;i++){const h=i/(n*2)*6.2832,q=i%2?r:r-.0045;i?s.lineTo(Math.cos(h)*q,Math.sin(h)*q):s.moveTo(q,0)}const o=new T.Path;o.absarc(0,0,r-.016,0,6.2832,true);s.holes.push(o);return new T.ExtrudeGeometry(s,{depth:.0024,bevelEnabled:false}).rotateY(Math.PI/2).translate(x,0,0)};
const crank=new T.Group;{const L=[];L.push([tooth(.1,cx-.004,0,50),steel],[tooth(.074,cx+.006,0,36),blk]);for(let i=0;i<4;i++){const h=i*1.571+.4;L.push([loft([k(V(cx-.004,Math.cos(h)*.012,Math.sin(h)*.012),.012,.012),k(V(cx-.004,Math.cos(h)*.088,Math.sin(h)*.088),.008,.0045)],10,{m:6,side:V(0,-Math.sin(h),Math.cos(h))}),blk])}L.push([new T.CylinderGeometry(.021,.021,.15,18).rotateZ(Math.PI/2),blk]);
 for(const x of[1,-1])L.push([loft([k(V(.071*x,.0*x,0),.0085,.019),k(V(.076*x,-.085*x,0),.0075,.014),k(V(.082*x,-.17*x,0),.0085,.0145)],14),carb],[new T.CylinderGeometry(.0145,.0145,.01,16).rotateZ(Math.PI/2).translate(.084*x,-.17*x,0),blk]);bake(L,crank);crank.position.set(0,.272,0);g.add(crank)}
for(const[a,b]of[[V(cx-.003,.371,.006),V(-.044,.388,-.414)],[V(cx-.003,.173,-.01),V(-.048,.262,-.40)]])add(line(a,b,.0032,.0032,6),steel);add(loft([k(V(-.066,.325,-.435),.008,.012),k(V(-.07,.285,-.425),.009,.013),k(V(-.058,.24,-.40),.005,.01),k(V(-.052,.19,-.385),.005,.008)],12),blk);for(const y of[.262,.196])add(new T.CylinderGeometry(.015,.015,.005,16).rotateZ(Math.PI/2).translate(-.049,y,-.398+(y-.196)*-.1),steel);
bake(B,g);B.length=0;
// ==== 身體 ====
const up=new T.Group;g.add(up);const dia=(c,x0,y0,w,h,s,a)=>{c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();for(let j=-1;j<h/s+1;j++)for(let i=-1;i<w/s*1.7+1;i++){c.fillStyle=a[(i*7+j*3+(i*j&1)*2+99)%a.length];const X=x0+i*s*.6+(j&1?s*.3:0),Y=y0+j*s*.5;c.beginPath();c.moveTo(X,Y-s*.5);c.lineTo(X+s*.3,Y);c.lineTo(X,Y+s*.5);c.lineTo(X-s*.3,Y);c.fill()}c.restore()};
const pal=['#17151b','#2a2730','#8f8b98','#17151b','#4a4652','#c4c1cc'];
// v=0 腰、v=1 領口；u=.25 背、u=.75 胸
const jerT=tex(1024,1024,(c,w,h)=>{const l=c.createLinearGradient(0,h,0,0);[[0,'#141217'],[.24,'#1f1b22'],[.42,'#544d5c'],[.6,'#a39eae'],[.76,'#dcdae4'],[1,'#e9e8ef']].forEach(a=>l.addColorStop(...a));c.fillStyle=l;c.fillRect(0,0,w,h);
 for(const u of[0,.5,1]){c.save();c.beginPath();const X=u*w,W0=w*.108;c.moveTo(X-W0*.35,h*.46);c.quadraticCurveTo(X-W0*.8,h*.24,X-W0*1.05,0);c.lineTo(X+W0*1.05,0);c.quadraticCurveTo(X+W0*.8,h*.24,X+W0*.35,h*.46);c.closePath();c.clip();dia(c,X-W0*1.2,0,W0*2.4,h*.47,74,pal);c.restore()}
 c.strokeStyle='rgba(20,18,24,.55)';c.lineWidth=3;c.beginPath();c.moveTo(w*.75,0);c.lineTo(w*.75,h);c.stroke();c.fillStyle='#19171c';c.fillRect(0,0,w,h*.018);
 c.save();c.translate(w*.815,h*.3);c.scale(.62,1);c.lineWidth=9;c.setLineDash([13,8]);c.strokeStyle='#26232b';c.beginPath();c.arc(0,0,58,0,6.3);c.stroke();c.setLineDash([]);const gd=c.createRadialGradient(0,0,6,0,0,46);gd.addColorStop(0,'#fff6c9');gd.addColorStop(1,'#f0b62e');c.fillStyle=gd;c.beginPath();for(let i=0;i<32;i++){const q=i/32*6.2832,z=i%2?46:33;c.lineTo(Math.cos(q)*z,Math.sin(q)*z)}c.fill();c.restore();
 // 背後三個口袋與反光條
 c.strokeStyle='rgba(150,146,160,.5)';c.lineWidth=4;c.beginPath();c.moveTo(w*.115,h*.735);c.quadraticCurveTo(w*.25,h*.752,w*.385,h*.735);c.stroke();c.strokeStyle='rgba(0,0,0,.5)';for(const u of[.205,.295]){c.beginPath();c.moveTo(w*u,h*.745);c.lineTo(w*u,h*.97);c.stroke()}c.fillStyle='#c9ccd2';c.fillRect(w*.225,h*.925,w*.05,h*.008);
 // 皺褶明暗
 for(let i=0;i<46;i++){const x=hash(i,1)*w,y=h*(.2+hash(i,2)*.7),q=c.createLinearGradient(x,y-16,x,y+16);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,i%2?'rgba(0,0,0,.075)':'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.save();c.translate(x,y);c.rotate((hash(i,3)-.5)*.7);c.translate(-x,-y);c.fillRect(x-90,y-16,180,32);c.restore()}});
const jer=S(0xffffff,.62,0,{map:jerT,envMapIntensity:.35}),slvT=tex(512,512,(c,w,h)=>{c.fillStyle='#17151b';c.fillRect(0,0,w,h);dia(c,0,0,w,h,120,pal);c.fillStyle='#131216';c.fillRect(0,0,w,h*.05)}),slv=S(0xffffff,.62,0,{map:slvT,envMapIntensity:.35}),shT=tex(256,256,(c,w,h)=>{c.fillStyle='#17181b';c.fillRect(0,0,w,h);c.fillStyle='rgba(120,124,132,.16)';for(let i=0;i<32;i++)c.fillRect(i*8,0,1.6,h)}),shr=S(0xffffff,.55,0,{map:shT,envMapIntensity:.45}),arm=S(0x141518,.6,0,{envMapIntensity:.4});
const U=[],au=(q,m)=>U.push([q,m]);
au(loft([k(V(0,.985,-.20),.085,.06),k(V(0,1.0,-.175),.142,.107),k(V(0,1.045,-.10),.143,.112),k(V(0,1.105,-.005),.137,.104),k(V(0,1.175,.10),.146,.108),k(V(0,1.245,.20),.165,.110),k(V(0,1.295,.285),.172,.098),k(V(0,1.325,.345),.122,.077),k(V(0,1.343,.378),.066,.058)],36,{m:54}),jer);
au(loft([k(V(0,.945,-.17),.075,.05),k(V(0,.975,-.185),.135,.095),k(V(0,1.012,-.165),.148,.113),k(V(0,1.05,-.105),.1455,.1145)],32,{m:20}),shr);
au(loft([k(V(0,1.33,.352),.052,.05),k(V(0,1.365,.402),.049,.05),k(V(0,1.40,.43),.05,.054)],20),skin);
for(const x of[-1,1]){const s=V(.158*x,1.29,.30),e=V(.112*x,1.017,.388),m=s.clone().lerp(e,.5).add(V(.022*x,0,-.006));au(sph(V(.143*x,1.289,.287),.057,.056,.061),slv);au(loft([k(V(.135*x,1.315,.275),.045,.05),k(s.clone().lerp(e,.12).add(V(.012*x,0,0)),.054,.058),k(m,.049,.051),k(s.clone().lerp(e,.66).add(V(.015*x,0,0)),.047,.047)],22,{m:22}),slv);
 const a0=s.clone().lerp(e,.62).add(V(.017*x,0,0)),h=V(.05*x,1.0,.655);au(loft([k(a0,.0445,.0445),k(e.clone().add(V(.012*x,.028,-.008)),.040,.041),k(e.clone().add(V(0,-.012,.022)),.042,.036),k(e.clone().lerp(h,.35),.0395,.036),k(e.clone().lerp(h,.78),.028,.026),k(e.clone().lerp(h,.93),.0245,.022)],20,{m:34}),arm);
 // 手：露指手套握延伸把
 au(loft([k(V(.053*x,1.0,.625),.024,.022),k(V(.05*x,1.005,.665),.029,.027),k(V(.045*x,1.015,.70),.031,.029),k(V(.043*x,1.03,.722),.022,.02)],18),blk);for(let i=0;i<4;i++)au(pipe([V(.066*x,.985+i*.0175,.708+i*.008),V(.05*x,.985+i*.0175,.731+i*.008),V(.028*x,.985+i*.0175,.722+i*.008)],.0078,8,10),skin);au(pipe([V(.042*x,1.04,.685),V(.036*x,1.06,.705),V(.038*x,1.066,.728)],.0082,8,10),skin)}
bake(U,up);
// ==== 頭 ====
const head=new T.Group;head.position.set(0,1.445,.455);head.rotation.x=.16;up.add(head);{const L=[],a=(q,m)=>L.push([q,m]);
 // 臉：每一層高度給寬度、前深、後深，再疊鼻子、嘴唇、顴骨等起伏，做成一整片連續曲面
 const G2=(x,y,a,b)=>Math.exp(-x*x/(a*a)-y*y/(b*b)),crv=(K,y)=>{let k=0;while(k<K.length-2&&y>K[k+1][0])k++;const q=n=>K[Math.max(0,Math.min(K.length-1,n))],a=q(k-1),b=q(k),c=q(k+1),d=q(k+2),h=c[0]-b[0],t=T.MathUtils.clamp((y-b[0])/h,0,1),m0=k?(c[1]-a[1])/(c[0]-a[0])*h:(c[1]-b[1]),m1=k<K.length-2?(d[1]-b[1])/(d[0]-b[0])*h:(c[1]-b[1]),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m0+(3*t2-2*t3)*c[1]+(t3-t2)*m1};
 const wd=[[-.112,.012],[-.107,.030],[-.098,.044],[-.084,.0555],[-.066,.0645],[-.045,.0705],[-.02,.0745],[.01,.0765],[.045,.0775],[.08,.066],[.11,.02]],zf=[[-.112,.040],[-.107,.060],[-.099,.0765],[-.088,.0845],[-.074,.0815],[-.062,.0855],[-.05,.0875],[-.035,.0885],[-.01,.0885],[.012,.0865],[.032,.0905],[.05,.0915],[.08,.076],[.11,.02]],zb=[[-.112,.0],[-.098,.012],[-.075,.034],[-.045,.056],[-.01,.078],[.03,.092],[.07,.080],[.11,.02]];
 const mY=x=>-.0532+.0042*(x/.024)**2,relief=(x,y)=>{const ax=Math.abs(x),my=y-mY(x),lw=Math.max(0,1-(x/.0275)**2);
  let z=crv([[-.034,0],[-.0285,.004],[-.0235,.0175],[-.0165,.0225],[-.008,.0185],[.006,.0112],[.02,.0062],[.036,.0015],[.05,0]],y)*Math.exp(-((ax/crv([[-.034,.013],[-.018,.0122],[-.004,.0098],[.02,.0092],[.05,.014]],y))**2.3));
  z+=.0092*G2(ax-.0128,y+.0212,.0056,.0066)-.0045*G2(ax-.0068,y+.0275,.0036,.0028);
  z-=.0062*G2(ax-.031,y-.014,.018,.012);z+=.0026*G2(ax-.029,y-.034,.022,.008);
  z+=.0050*G2(ax-.043,y+.018,.017,.017)+.0022*G2(ax-.036,y+.042,.012,.012);
  z+=lw*(.0050*Math.exp(-(((my-.0050)/.0042)**2))+.0062*Math.exp(-(((my+.0058)/.0048)**2))-.0062*Math.exp(-((my/.0017)**2)));
  z-=.0030*G2(ax-.0285,y+.0495,.0042,.0065)+.0012*G2(x,y+.036,.0032,.006)+.0026*G2(x,y+.0705,.02,.005);
  const f=ax-(.0205+(-.024-y)*.55);if(y<-.02&&y>-.052)z-=.0016*Math.exp(-((f/.0032)**2))*Math.sin((y+.052)/.032*Math.PI);
  return z+.0038*G2(x,y+.0895,.017,.0105)};
 const faceG=(()=>{const n=112,ys=[];for(let y=-.112;y<-.0805;y+=.0032)ys.push(y);for(let y=-.0800;y<.0005;y+=.00115)ys.push(y);for(let y=.002;y<.05;y+=.004)ys.push(y);for(let y=.054;y<=.1101;y+=.008)ys.push(y);const P=[],U=[],I=[];
  for(const y of ys)for(let k=0;k<=n;k++){let t=k/n*2-1;t=Math.sign(t)*(.42*Math.abs(t)+.58*Math.abs(t)**2.6);const h=t*Math.PI,s=Math.sin(h),c=Math.cos(h),w=crv(wd,y),x=w*Math.sign(s)*Math.abs(s)**.94;let z=c>0?crv(zf,y)*c**.9:crv(zb,y)*c;if(c>0)z+=relief(x,y)*T.MathUtils.smoothstep(c,.04,.34);P.push(x,y,z);U.push((x+.09)/.18,(y+.12)/.24)}
  const w=n+1;for(let r=0;r<ys.length-1;r++)for(let k=0;k<n;k++){const q=r*w+k;I.push(q,q+1,q+w,q+1,q+w+1,q+w)}const g2=new T.BufferGeometry;g2.setAttribute('position',new T.Float32BufferAttribute(P,3));g2.setAttribute('uv',new T.Float32BufferAttribute(U,2));g2.setIndex(I);g2.computeVertexNormals();return g2})();
 const faceT=tex(1024,1024,(c,w)=>{const X=x=>(x+.09)/.18*w,Y=y=>(1-(y+.12)/.24)*w,M=w/.18,N=w/.24,soft=(x,y,a,b,col)=>{c.save();c.translate(X(x),Y(y));c.scale(a*M,b*N);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col})`);g.addColorStop(1,`rgba(${col.replace(/[^,]+$/,'0')})`);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()};c.fillStyle='#b97f5d';c.fillRect(0,0,w,w);
  for(let i=0;i<2600;i++){c.fillStyle=i%2?'rgba(90,40,20,.035)':'rgba(255,220,190,.035)';const r=1+hash(i,3)*4;c.beginPath();c.arc(hash(i,1)*w,hash(i,2)*w,r,0,6.3);c.fill()}
  for(const e of[-1,1]){soft(.044*e,-.016,.030,.026,'205,92,66,.24');soft(.040*e,-.004,.022,.012,'255,214,180,.16');soft(.031*e,.014,.026,.015,'84,44,30,.34');soft(.070*e,-.05,.018,.05,'92,50,34,.28')}soft(0,-.016,.016,.013,'205,96,72,.22');soft(0,-.012,.006,.02,'255,220,190,.18');
  soft(0,-.072,.022,.0065,'96,48,32,.34');soft(0,-.090,.018,.011,'255,214,180,.14');soft(0,-.109,.06,.014,'70,36,26,.42');soft(0,-.0305,.017,.0055,'96,46,32,.40');soft(0,-.041,.030,.010,'74,50,44,.13');soft(0,-.082,.034,.018,'74,50,44,.12');
  const cv2=(f,a,b,st,lw)=>{c.strokeStyle=st;c.lineWidth=lw;c.lineCap='round';c.beginPath();for(let i=0;i<=24;i++){const[x,y]=f(a+(b-a)*i/24);i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y))}c.stroke()};
  for(const e of[-1,1]){for(const[l,o]of[[16,.07],[9,.10],[4,.13]])cv2(t=>[e*(.0195+t*.0125),-.022-t*.026-t*t*.002],.05,1,`rgba(86,40,26,${o})`,l);cv2(t=>[e*(.0165+.0028*Math.sin(t*3)),-.0165-t*.0105],0,1,'rgba(90,42,28,.34)',5);c.fillStyle='rgba(38,16,12,.92)';c.save();c.translate(X(.0070*e),Y(-.0268));c.rotate(e*.35);c.beginPath();c.ellipse(0,0,.0040*M,.0021*N,0,0,6.3);c.fill();c.restore();
   // 眼睛與眉毛（在鏡片後面隱約可見）
   c.fillStyle='#efe6df';c.beginPath();c.moveTo(X(e*.0175),Y(.0125));c.quadraticCurveTo(X(e*.030),Y(.0225),X(e*.0445),Y(.0150));c.quadraticCurveTo(X(e*.031),Y(.0085),X(e*.0175),Y(.0125));c.fill();c.fillStyle='#22120c';c.beginPath();c.ellipse(X(e*.031),Y(.0152),.0050*M,.0050*N,0,0,6.3);c.fill();cv2(t=>[e*(.0165+t*.029),.0128+Math.sin(t*2.75)*.0062],0,1,'#1c100c',9);cv2(t=>[e*(.0150+t*.034),.0275+Math.sin(t*2.5)*.0050],0,1,'rgba(26,16,12,.86)',17)}
  // 嘴唇
  const lip=(q,g0,g1,ya,yb)=>{const g=c.createLinearGradient(0,Y(ya),0,Y(yb));g.addColorStop(0,g0);g.addColorStop(1,g1);c.fillStyle=g;c.beginPath();for(let i=0;i<=40;i++){const x=-.0262+.0524*i/40;c.lineTo(X(x),Y(mY(x)))}for(let i=40;i>=0;i--){const x=-.0262+.0524*i/40;c.lineTo(X(x),Y(mY(x)+q(x)))}c.fill()},sh=x=>Math.max(0,1-(x/.0262)**2)**.62;c.filter='blur(1.5px)';lip(x=>sh(x)*(.0082-.0016*Math.exp(-((x/.0035)**2))),'#a8604f','#8c4a40',-.045,-.053);lip(x=>-sh(x)*.0098,'#a55a4c','#bd7462',-.053,-.063);soft(0,-.0590,.012,.0028,'255,200,180,.30');c.filter='none';
  cv2(t=>[t*.0268,mY(t*.0268)],-1,1,'rgba(62,22,18,.9)',5);for(const e of[-1,1])soft(e*.0278,mY(.0268),.0055,.0055,'70,30,22,.55')});
 const faceM=S(0xffffff,.56,0,{map:faceT,envMapIntensity:.42});a(faceG,faceM);
 for(const x of[-1,1]){const e=q=>q.rotateY(x*.42).rotateZ(-x*.10).translate(.0785*x,-.012,-.010);a(e(new T.SphereGeometry(1,16,12).scale(.0062,.0275,.0165)),skin);a(e(new T.TorusGeometry(1,.17,8,26).rotateY(Math.PI/2).scale(.018,.0255,.0155).translate(.004*x,0,0)),skin);a(e(new T.SphereGeometry(1,10,8).scale(.003,.011,.006).translate(.0062*x,-.001,.003)),S(0x7d4a35,.8))}
 a(new T.SphereGeometry(1,26,14,Math.PI+.22,Math.PI-.44,.9,1.08).scale(.0805,.1,.0985).translate(0,.012,-.004),hair);for(const x of[-1,1])a(loft([k(V(.0765*x,.045,.012),.003,.014),k(V(.0765*x,.018,.012),.003,.0095),k(V(.0752*x,-.004,.013),.002,.005)],10),hair);
 // 一片式鏡片：下緣有鼻樑缺口、兩側收窄；白色鏡架在兩端
 const lt=tex(512,128,(c,w,h)=>{const l=c.createLinearGradient(0,0,0,h);[[0,'#1c1070'],[.3,'#4a17b8'],[.62,'#7d1f9c'],[1,'#6a1a4e']].forEach(q=>l.addColorStop(...q));c.fillStyle=l;c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h*.78,2,w/2,h*.7,h*.75);g.addColorStop(0,'rgba(255,138,50,.95)');g.addColorStop(.45,'rgba(240,60,90,.6)');g.addColorStop(1,'rgba(120,20,160,0)');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(150,140,255,.30)';c.beginPath();c.moveTo(w*.30,0);c.lineTo(w*.41,0);c.lineTo(w*.36,h);c.lineTo(w*.27,h);c.fill()});lensM.map=lt;lensM.emissiveMap=lt;lensM.transparent=true;lensM.opacity=.9;lensM.emissiveIntensity=.2;
 const LA=1.2,lp=(h,v)=>{const q=Math.abs(h),yt=.0425-.0065*(q/LA)**2.4,yb=-.0085+.0225*Math.exp(-((h/.15)**2))+.021*T.MathUtils.smoothstep(q,.52,LA)-.002*Math.exp(-(((q-.42)/.2)**2)),y=yb+(yt-yb)*v;return V(Math.sin(h)*.0835,y,.014+Math.cos(h)*(.0985-.05*(y-.02)*Math.sign(.02-y)*0))},LP=[],LU=[],LI=[],ln=44,lm=8;for(let r=0;r<=lm;r++)for(let q=0;q<=ln;q++){const v=lp(-LA+2*LA*q/ln,r/lm);LP.push(v.x,v.y,v.z);LU.push(q/ln,r/lm)}for(let r=0;r<lm;r++)for(let q=0;q<ln;q++){const f=r*(ln+1)+q;LI.push(f,f+1,f+ln+1,f+1,f+ln+2,f+ln+1)}const lens=new T.BufferGeometry;lens.setAttribute('position',new T.Float32BufferAttribute(LP,3));lens.setAttribute('uv',new T.Float32BufferAttribute(LU,2));lens.setIndex(LI);lens.computeVertexNormals();a(lens,lensM);
 const edge=(v,a0,a1,n)=>Array.from({length:n+1},(_,q)=>lp(a0+(a1-a0)*q/n,v));a(pipe(edge(1,-LA,LA,18),.0016,7,40),S(0x3a1450,.3));a(pipe(edge(0,-LA,LA,40),.0010,6,70),S(0x3a1450,.3));
 for(const x of[-1,1]){a(pipe([lp(x*.86,1.02),lp(x*1.05,.98),lp(x*LA,.80),lp(x*LA,.35)],.0036,8,20),wht);a(loft([k(lp(x*LA,.78),.0032,.0062),k(V(.081*x,.030,.012),.0026,.0045),k(V(.0815*x,.024,-.022),.0022,.0032)],10,{side:V(1,0,0)}),wht)}
 // 小帽邊、安全帽：黑內殼＋白色導流肋條
 a(new T.SphereGeometry(1,28,6,0,6.2832,1.02,.3).scale(.0835,.104,.1).translate(0,.018,.002),wht);
 const H=new T.Matrix4().compose(V(0,.052,-.012),new T.Quaternion().setFromEuler(new T.Euler(.1,0,0)),V(1,1,1)),sc=(q)=>q.scale(.1,.0935,.138).applyMatrix4(H);
 a(sc(new T.SphereGeometry(.945,30,16,0,6.2832,0,1.62)),blk);
 const rib=(p0,pl,t0,tl,r=1)=>sc(new T.SphereGeometry(r,Math.max(4,Math.round(pl*14)),26,p0,pl,t0,tl).rotateX(Math.PI/2));
 const hw=S(0xf5f6f8,.22,0,{envMapIntensity:.8,side:T.DoubleSide}),hb=S(0x9cc7e6,.3,0,{side:T.DoubleSide});
 for(const c of[-1.12,-.66,-.22,.22,.66,1.12])a(rib(-Math.PI/2+c-.125,.25,.46,2.29,1.0+(.02-Math.abs(c)*.012)),hw);
 a(rib(-Math.PI/2-1.5,3.0,.42,.17,1.012),hw);a(rib(-Math.PI/2-1.2,2.4,1.32,.13,1.012),hw);a(rib(-Math.PI/2-1.45,2.9,2.3,.42,1.0),hw);for(const c of[-.44,.44])a(rib(-Math.PI/2+c-.05,.1,.75,1.2,.985),hb);
 a(sc(new T.TorusGeometry(.985,.055,8,44).rotateX(Math.PI/2).translate(0,-.05,0)),blk);
 for(const x of[-1,1]){a(pipe([V(.088*x,.045,.045),V(.0815*x,-.02,.022),V(.060*x,-.086,.028),V(.030*x,-.112,.036),V(.0,-.1175,.042)],.0036,7,20),blk);a(pipe([V(.088*x,.04,-.06),V(.0855*x,-.03,-.012),V(.075*x,-.050,.022)],.0034,7,12),blk)}
 bake(L,head)}
// ==== 腿（關節動畫）====
const limb=(pr,m,n=22)=>{const G=new T.LatheGeometry(pr.map(p=>new T.Vector2(p[1],p[0])),n),o=new T.Mesh(G,m);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
const d=V(0,0,0),Q=new T.Quaternion,put=(o,a,b)=>{d.subVectors(b,a);const l=d.length();o.position.copy(a);o.quaternion.setFromUnitVectors(UP,d.multiplyScalar(1/l));o.scale.set(1,l,1)};
const cr=(a,n=26)=>{const o=[];for(let i=0;i<=n;i++){const x=i/n*(a.length-1),j=Math.min(a.length-2,x|0),f=x-j,q=(t,h)=>a[Math.max(0,Math.min(a.length-1,h))][t],c=t=>{const p0=q(t,j-1),p1=q(t,j),p2=q(t,j+1),p3=q(t,j+2);return .5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*(p1-p2)+p3-p0)*f*f*f)};o.push([c(0),Math.max(0,c(1))])}return o};
const shoeG=(()=>{const L=[];L.push([loft([k(V(0,.034,-.082),.022,.03),k(V(0,.036,-.06),.032,.043),k(V(0,.03,0),.034,.04),k(V(0,.016,.075),.043,.027),k(V(0,.008,.125),.039,.02),k(V(0,.004,.158),.02,.012)],22,{sq:.86}),shoe],[loft([k(V(0,-.010,-.078),.02,.006),k(V(0,-.012,.0),.029,.006),k(V(0,-.016,.08),.041,.006),k(V(0,-.013,.15),.022,.005)],16),blk],[new T.CylinderGeometry(.0105,.0105,.006,16).translate(0,.063,.028).rotateX(.18),steel],[new T.BoxGeometry(.071,.003,.012).rotateX(.22).translate(0,.044,.058),blk]);return L})();
const pedG=[[at(rbox(.062,.014,.09,.005),0,-.028,.055),blk],[new T.CylinderGeometry(.0065,.0065,.07,10).rotateZ(Math.PI/2).translate(0,-.028,.055),steel]];
const legs=[1,-1].map(x=>{const ft=new T.Group;bake([...shoeG,...pedG].map(([a,b])=>[a.clone(),b]),ft);g.add(ft);return{x,ft,
 th:limb(cr([[-.03,.0],[0,.075],[.12,.0875],[.3,.0855],[.5,.075],[.68,.0665]]),shr,26),tk:limb(cr([[.655,.0625],[.75,.0605],[.88,.0555],[1.0,.0535],[1.045,.045],[1.075,.02]]),skin),
 kn:(()=>{const o=new T.Mesh(sph(V(0,0,0),.0548,.057,.0565),skin);o.castShadow=true;g.add(o);return o})(),
 cf:limb(cr([[-.03,.03],[0,.050],[.14,.0545],[.28,.0575],[.44,.0505],[.6,.0385],[.72,.034]]),skin),so:limb(cr([[.63,.0385],[.66,.0385],[.8,.0345],[.93,.034],[1.02,.037]],14),wht)}});
// 接地陰影
{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(10,14,20,.55)');r.addColorStop(1,'rgba(10,14,20,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const o=new T.Mesh(new T.PlaneGeometry(.36,1.8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));o.position.set(0,.012,.08);g.add(o)}
const P=V(0,0,0),A=V(0,0,0),K=V(0,0,0),H=V(0,0,0);let ph=1.1,t=0;
g.userData.anim=(dt,rpm,sp)=>{ph=(ph+rpm/60*6.28318*dt)%6.28318;t+=dt;for(const w of wheels)w.rotation.x=(w.rotation.x+sp*dt/R)%6.28318;crank.rotation.x=ph+Math.PI;
 up.position.y=Math.sin(ph*2)*.0016;up.rotation.z=Math.sin(ph)*.007;head.rotation.y=Math.sin(t*.31)*.05;head.rotation.x=.16+Math.sin(t*.23)*.02;
 for(const l of legs){const a=ph+(l.x>0?0:Math.PI),X=.108*l.x,an=.13+.17*Math.sin(a-.25);P.set(X,.272+Math.cos(a)*.17,Math.sin(a)*.17);
  // 腳踝由踏板位置與腳掌角度決定
  const c=Math.cos(an),n=Math.sin(an),ay=.112,az=-.098;A.set(X*.97,P.y+ay*c-az*n*1,P.z+az*c+ay*n);H.set(.082*l.x,.99,-.155);const dy=A.y-H.y,dz=A.z-H.z,D=Math.min(Math.hypot(dy,dz),.852),a1=.435,a2=.425,q=(a1*a1-a2*a2+D*D)/(2*D),h=Math.sqrt(Math.max(a1*a1-q*q,0)),uy=dy/D,uz=dz/D;K.set(X*.92,H.y+uy*q+uz*h,H.z+uz*q-uy*h);if(K.z<H.z)K.set(K.x,H.y+uy*q-uz*h,H.z+uz*q+uy*h);
  put(l.th,H,K);put(l.tk,H,K);l.kn.position.copy(K);put(l.cf,K,A);put(l.so,K,A);l.ft.position.set(X,P.y+.028*c+.055*n,P.z-.055*c+.028*n);l.ft.rotation.x=an}};
g.userData.anim(0,0,0);return g};
