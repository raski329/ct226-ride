// 主角騎士與車：本地座標 +z 為前方，單位公尺
const makeMe=(ren)=>{
const T=THREE,g=new T.Group,V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0),hash=W.hash;
// ---- 環境反射（天空、地平線、地面）----
const env=(()=>{const s=new T.Scene,c=document.createElement('canvas');c.width=16;c.height=256;const x=c.getContext('2d'),l=x.createLinearGradient(0,0,0,256);[[0,'#4f93cf'],[.36,'#a9d2ec'],[.485,'#f6f3e6'],[.5,'#cfd6c4'],[.53,'#6f7a5c'],[1,'#3c3f3a']].forEach(a=>l.addColorStop(...a));x.fillStyle=l;x.fillRect(0,0,16,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;s.add(new T.Mesh(new T.SphereGeometry(10,24,24),new T.MeshBasicMaterial({map:t,side:T.BackSide})));const sun=new T.Mesh(new T.SphereGeometry(1.1,12,12),new T.MeshBasicMaterial({color:new T.Color(14,13,11)}));sun.position.copy(W.SUN).multiplyScalar(8);s.add(sun);const p=new T.PMREMGenerator(ren),r=p.fromScene(s,.02).texture;p.dispose();return r})();
const S=(color,rough=.5,metal=0,o={})=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,envMap:env,envMapIntensity:.55,...o});
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=T.RepeatWrapping;return t};
const F='"Barlow Condensed","Arial Narrow",sans-serif';
const blk=S(0x15161a,.42,.1),mat=S(0x1b1c20,.72),rub=S(0x1a1a1b,.88),carb=S(0x111216,.26,.25,{envMapIntensity:.8}),alu=S(0xb9bec4,.3,.85,{envMapIntensity:1}),steel=S(0x7d838a,.32,.9,{envMapIntensity:1}),mint=S(0xa9e0d3,.42),capM=S(0x22262a,.5),skin=S(0xb98468,.6),wht=S(0xf2f3f4,.5),shoe=S(0xf4f5f6,.3),lensM=S(0xffffff,.1,.55,{envMapIntensity:1.1,emissive:0xffffff,emissiveIntensity:.32}),hair=S(0x17130f,.8),red=new T.MeshBasicMaterial({color:0xff3a2c});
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
const LODS=[[],[]];
// 遠景用：把 5 公釐內的頂點合併（騎乘視角下約一個像素）；細桿子不動，免得消失
const thin=ge=>{ge=ge.index?ge.toNonIndexed():ge;ge.computeBoundingBox();const z=ge.boundingBox.getSize(V(0,0,0)),n=ge.attributes.position.count;if(n<600||Math.min(z.x,z.y,z.z)<.012)return ge;const C=.005,p=ge.attributes.position,m=new Map,rep=new Int32Array(n);for(let i=0;i<n;i++){const k=Math.round(p.getX(i)/C)+','+Math.round(p.getY(i)/C)+','+Math.round(p.getZ(i)/C);if(!m.has(k))m.set(k,i);rep[i]=m.get(k)}const o={};for(const k in ge.attributes)o[k]=[];for(let i=0;i<n;i+=3){const t=[rep[i],rep[i+1],rep[i+2]];if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2])continue;for(let q=0;q<3;q++)for(const k in o){const a=ge.attributes[k],j=k==='uv'?i+q:t[q];for(let c=0;c<a.itemSize;c++)o[k].push(a.array[j*a.itemSize+c])}}const G=new T.BufferGeometry;for(const k in o)G.setAttribute(k,new T.Float32BufferAttribute(o[k],ge.attributes[k].itemSize));return G};
const bake=(list,to)=>{const lo=list.map(([a,m])=>{if(!a.attributes.normal)a.computeVertexNormals();return[m.transparent||m.alphaToCoverage?a:thin(a),m]});LODS[0].push(...bake1(list,to));for(const o of bake1(lo,to)){o.visible=false;LODS[1].push(o)}};
const bake1=(list,to)=>{const R=[];const by=new Map;for(const[ge,m]of list){if(!by.has(m))by.set(m,[]);by.get(m).push(ge)}for(const[m,a]of by){const at={position:[],normal:[],uv:[],color:[]},cl=m.vertexColors;for(let q of a){if(q.index)q=q.toNonIndexed();if(!q.attributes.normal)q.computeVertexNormals();for(const v of q.attributes.position.array)at.position.push(v);for(const v of q.attributes.normal.array)at.normal.push(v);if(q.attributes.uv)for(const v of q.attributes.uv.array)at.uv.push(v);else for(let i=0;i<q.attributes.position.count;i++)at.uv.push(0,0);if(cl)for(const v of q.attributes.color.array)at.color.push(v)}
 const G=new T.BufferGeometry;for(const k in at)if(at[k].length)G.setAttribute(k,new T.Float32BufferAttribute(at[k],k==='uv'?2:3));const o=new T.Mesh(G,m);o.castShadow=!(m.transparent||m.alphaToCoverage);o.receiveShadow=true;to.add(o);R.push(o)}return R};
const B=[],add=(ge,m)=>{B.push([ge,m]);return ge};
// ==== 車輪 ====
const R=.34,RZ=-.42,FZ=.575,rimF=(c,w,txt='CT226')=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,w);c.translate(w/2,w/2);c.fillStyle='#f4f5f6';c.textAlign='left';c.textBaseline='alphabetic';const q=w/2/.322,r=q*.2952,hb=q*.0258;c.font='700 100px '+F;const L=[...txt],mm=c.measureText(txt),up=mm.actualBoundingBoxAscent,dn=Math.max(0,mm.actualBoundingBoxDescent),z=Math.min(hb/(up+dn),1.75*r/(mm.width+L.length*12)),W=L.map(t=>c.measureText(t).width+12),sum=W.reduce((a,b)=>a+b,0),base=(up-dn)/2;for(let k=0;k<3;k++){c.save();c.rotate(k*2.094);let u=-sum/2+6;L.forEach((t,i)=>{const h=(u+(W[i]-12)/2)*z/r;c.save();c.rotate(h);c.translate(0,-r);c.scale(z,z);c.fillText(t,-(W[i]-12)/2,base);c.restore();u+=W[i]});c.restore();c.save();c.rotate(k*2.094+1.047);c.fillRect(-46*w/1024,-r-5*w/1024,92*w/1024,10*w/1024);c.restore()}},rimT=tex(2048,2048,(c,w)=>rimF(c,w));
const cut=CUT,dec=cut(new T.MeshStandardMaterial({map:rimT,roughness:.4,envMap:env,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2}));
const BK0=[new T.Group],BK1=[new T.Group];BK1[0].visible=false;g.add(BK0[0],BK1[0]);
const wheels=[[RZ,1],[FZ,0]].map(([z,rear])=>{const w=new T.Group,L=[],a=(q,m)=>L.push([q,m]);w.position.set(0,R,z);
 a(new T.TorusGeometry(.326,.0142,12,72).rotateY(Math.PI/2),rub);
 const pr=[[.3185,-.012],[.312,-.0142],[.298,-.0145],[.286,-.0115],[.2775,-.004],[.2775,.004],[.286,.0115],[.298,.0145],[.312,.0142],[.3185,.012]].map(p=>new T.Vector2(...p));{const w0=new T.Group,w1=new T.Group,lathe=q=>new T.LatheGeometry(q,72).rotateZ(-Math.PI/2);w1.visible=false;w.add(w0,w1);BK0.push(w0);BK1.push(w1);bake([[lathe(pr),carb]],w0);
 // 深框：框高約 60 公釐
 bake([[lathe([[.3185,-.0122],[.311,-.0145],[.296,-.0148],[.278,-.0128],[.264,-.0085],[.2585,-.0025],[.2585,.0025],[.264,.0085],[.278,.0128],[.296,.0148],[.311,.0145],[.3185,.0122]].map(p=>new T.Vector2(...p))),carb]],w1)}
 a(new T.CylinderGeometry(.017,.017,.075,16).rotateZ(Math.PI/2),blk);for(const x of[-.026,.026])a(new T.CylinderGeometry(.026,.026,.006,18).rotateZ(Math.PI/2).translate(x,0,0),blk);
 for(let i=0;i<20;i++){const h=i/20*Math.PI*2,x=i%2?.026:-.026,o=(i%4<2?1:-1)*.35,p=V(x,Math.cos(h+o)*.024,Math.sin(h+o)*.024),q=V(0,Math.cos(h)*.279,Math.sin(h)*.279);a(line(p,q,.00125,.0011,5),blk)}
 // 碟盤
 const rx=.041,ro=new T.Shape;ro.absarc(0,0,.076,0,6.2832);const h0=new T.Path;h0.absarc(0,0,.058,0,6.2832,true);ro.holes.push(h0);for(let i=0;i<14;i++){const h=i/14*6.2832,o=new T.Path;o.absarc(Math.cos(h)*.067,Math.sin(h)*.067,.0046,0,6.2832,true);ro.holes.push(o)}a(new T.ExtrudeGeometry(ro,{depth:.0018,bevelEnabled:false,curveSegments:28}).rotateY(Math.PI/2).translate(rx,0,0),alu);for(let i=0;i<6;i++){const h=i/6*6.2832;a(line(V(rx,Math.cos(h)*.02,Math.sin(h)*.02),V(rx,Math.cos(h+.5)*.06,Math.sin(h+.5)*.06),.003,.0028,6),blk)}
 if(rear)for(let i=0;i<9;i++)a(new T.CylinderGeometry(.024+i*.0035,.024+i*.0035,.0018,24).rotateZ(Math.PI/2).translate(-.052+i*.0032,0,0),steel);
 for(const e of[-1,1]){const q=new T.PlaneGeometry(.644,.644).rotateY(e*Math.PI/2).translate(e*.0152,0,0);a(q,dec)}
 bake(L,w);g.add(w);return w});
// ==== 車架 ====
const BB=V(0,.272,0),SJ=V(0,.735,-.165),HB=V(0,.655,.452),HT=V(0,.80,.402),k=(p,x,y)=>[p,x,y],bl=(q,a,b,f)=>F0.push([tint(q,a,b,f),paint]);
const F0=[],F1=[];
// 下管：粗大流線型
bl(loft([k(V(0,.735,.43),.022,.034),k(V(0,.66,.385),.0235,.043),k(V(0,.50,.235),.0255,.040),k(V(0,.36,.095),.028,.036),k(V(0,.285,.015),.033,.034)],24,{sq:.82}),-.52,-.40,(x,y,z)=>-y);
// 頭管、上管（前紅後黑，微拱）
bl(loft([k(V(0,.645,.456),.024,.034),k(V(0,.72,.43),.022,.032),k(HT,.0215,.03)],22),1,2,()=>0);
bl(loft([k(V(0,.765,.415),.02,.034),k(V(0,.782,.34),.021,.026),k(V(0,.792,.2),.0205,.0165),k(V(0,.783,.03),.0195,.0145),k(V(0,.758,-.1),.0185,.0165),k(V(0,.735,-.165),.017,.024)],20),-.17,-.09,(x,y,z)=>-z);
bl(loft([k(BB,.03,.033),k(V(0,.40,-.042),.018,.034),k(V(0,.58,-.105),.0165,.030),k(V(0,.75,-.166),.0165,.027)],20),-1,-.5,()=>0);
bl(new T.CylinderGeometry(.039,.039,.076,26).rotateZ(Math.PI/2).translate(0,.272,0),-1,-.5,()=>0);
for(const x of[-1,1]){bl(loft([k(V(.026*x,.275,-.03),.012,.022),k(V(.05*x,.30,-.17),.009,.02),k(V(.062*x,.335,-.36),.0075,.015),k(V(.062*x,.342,-.425),.007,.013)],14),-1,-.5,()=>0);
 bl(loft([k(V(.012*x,.60,-.118),.009,.015),k(V(.04*x,.52,-.21),.0068,.012),k(V(.06*x,.355,-.412),.0062,.011)],14),-1,-.5,()=>0);
 for(let i=0;i<3;i++)F0.push([new T.BoxGeometry(.0016,.026,.018-i*.004).rotateX(.18).translate((.0635+i*.0018)*x,.309+i*.0055,-.205-i*.034),wht]);
 // 前叉
 bl(loft([k(V(.012*x,.665,.452),.018,.032),k(V(.040*x,.60,.475),.0125,.031),k(V(.053*x,.47,.523),.0095,.024),k(V(.056*x,.345,.572),.008,.014)],16),1,2,()=>0)}
bl(sph(V(0,.662,.452),.034,.022,.036),1,2,()=>0);
// ---- 第二台：空力公路車，深藍到藍紫 ----
{const pn1=new T.MeshPhysicalMaterial({color:0x0b0f3a,roughness:.34,metalness:.75,clearcoat:.8,clearcoatRoughness:.04,envMap:env,envMapIntensity:.5}),uG={value:new T.Color(0x1a2cff)},uK={value:new T.Vector3(.30,.026,1.)},uL={value:.06};
// 珠光漆：受光面浮出一層寶藍，側光處偏藍紫，近看有細亮片
pn1.customProgramCacheKey=()=>'me-pearl';pn1.onBeforeCompile=q=>{q.uniforms.uG=uG;q.uniforms.uK=uK;q.uniforms.uL=uL;q.vertexShader='varying vec3 vPf;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPf=transformed;');q.fragmentShader='varying vec3 vPf;uniform vec3 uG;uniform vec3 uK;uniform float uL;\nfloat hf(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
 {vec3 vd=normalize(vViewPosition),wn=inverseTransformDirection(normal,viewMatrix);float nv=clamp(dot(normal,vd),0.,1.),fk=1.-smoothstep(.5,1.6,length(fwidth(vPf))*620.),f=1.+fk*uK.z*(step(.84,hf(floor(vPf*620.)))*4.-.6);
 // 上亮下暗，下緣收到接近黑
 float up=smoothstep(-.75,.55,wn.y);outgoingLight*=mix(.30,1.,up)*mix(1.,f,.45);vec3 gl=uG*uK.y*up;
 #if NUM_DIR_LIGHTS>0
 vec3 ld=directionalLights[0].direction;float hh=clamp(dot(normal,normalize(ld+vd)),0.,1.);gl+=uG*uK.x*(pow(hh,14.)+.5*pow(hh,60.))*smoothstep(-.1,.3,dot(normal,ld));
 #endif
 // 側光處偏紫；上緣一條細亮線（天空倒影）
 gl+=vec3(.20,.07,.55)*pow(1.-nv,3.)*.10*up;outgoingLight+=gl*f*.5+vec3(.50,.56,.78)*uL*smoothstep(.62,.80,wn.y)*(1.-smoothstep(.86,.97,wn.y));}
#include <opaque_fragment>`)};g.userData.pn1=pn1;g.userData.uK=uK;g.userData.uL=uL;const b2=ge=>{F1.push([ge,pn1])},sq={sq:.62};
b2(loft([k(V(0,.742,.428),.021,.040),k(V(0,.66,.378),.0245,.050),k(V(0,.51,.244),.0255,.0435),k(V(0,.37,.108),.0275,.0435),k(V(0,.288,.02),.034,.042)],24,sq));
b2(loft([k(V(0,.632,.458),.025,.046),k(V(0,.70,.430),.022,.047),k(V(0,.765,.408),.0215,.044),k(V(0,.806,.398),.021,.034)],24,{sq:.8}));
b2(loft([k(V(0,.768,.405),.02,.036),k(V(0,.786,.33),.0225,.0215),k(V(0,.789,.2),.0225,.0165),k(V(0,.776,.02),.0205,.0155),k(V(0,.757,-.10),.0175,.0165),k(V(0,.746,-.158),.0150,.0165)],22,{sq:.55}));
b2(loft([k(BB,.032,.036),k(V(0,.37,-.032),.02,.036),k(V(0,.48,-.066),.0165,.038),k(V(0,.60,-.112),.0165,.044),k(V(0,.70,-.150),.0172,.038),k(V(0,.748,-.168),.0172,.033),k(V(0,.768,-.174),.0165,.030)],22,{sq:.8}));
b2(new T.CylinderGeometry(.041,.041,.078,26).rotateZ(Math.PI/2).translate(0,.272,0));
for(const x of[-1,1]){b2(loft([k(V(.027*x,.278,-.03),.012,.028),k(V(.05*x,.298,-.17),.0092,.024),k(V(.062*x,.332,-.36),.0078,.017),k(V(.062*x,.342,-.425),.007,.014)],16,{sq:.75}));
 b2(loft([k(V(.008*x,.548,-.108),.009,.021),k(V(.036*x,.524,-.165),.0075,.0145),k(V(.05*x,.45,-.275),.0062,.0125),k(V(.061*x,.356,-.412),.006,.012)],14));
 b2(loft([k(V(.012*x,.664,.452),.019,.042),k(V(.040*x,.60,.474),.013,.038),k(V(.053*x,.47,.522),.0095,.030),k(V(.056*x,.345,.572),.0078,.016)],16,{sq:.85}))}
b2(sph(V(0,.660,.452),.034,.024,.045))}
bake(F0,BK0[0]);bake(F1,BK1[0]);
g.userData.bike=n=>{for(const o of BK0)o.visible=!n;for(const o of BK1)o.visible=!!n;mint.color.set(n?0x17191d:0xa9e0d3);capM.color.set(n?0x3a3e45:0x22262a)};
for(const[z,x]of[[RZ,.071],[FZ,.066]])add(new T.CylinderGeometry(.009,.009,x*2,14).rotateZ(Math.PI/2).translate(0,R,z),blk);
// 卡鉗
add(at(rbox(.028,.062,.034,.006),.052,.392,.565,-.35),blk);add(at(rbox(.028,.034,.06,.006),.05,.36,-.355,.2),blk);
// 下管字樣
const lab=(t,w,h,px,sp='0px')=>cut(new T.MeshStandardMaterial({map:tex(1024,Math.round(1024*h/w),(c,a,b)=>{c.clearRect(0,0,a,b);c.fillStyle='#f6f6f7';c.font=`700 italic ${px}px ${F}`;try{c.letterSpacing=sp}catch{}c.textAlign='center';c.textBaseline='middle';c.fillText(t,a/2,b*.54,a*.98)}),roughness:.35,envMap:env,envMapIntensity:.4,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-3}));
{const m=lab('CT226',.27,.066,300,'22px'),m2=lab('TAITUNG',.17,.026,150,'8px'),D=V(0,.655,.38).sub(V(0,.385,.122)).normalize();for(const e of[1,-1]){const o=new T.Mesh(new T.PlaneGeometry(.255,.062),m),mid=V(e*.0262,.522,.256),X=D.clone().multiplyScalar(e>0?-1:1),N=V(e,0,0),Y=V(0,0,0).crossVectors(N,X);o.position.copy(mid);o.setRotationFromMatrix(new T.Matrix4().makeBasis(X,Y,N));g.add(o);
 g.userData.text=(f,w)=>{f=(f||'').trim()||'CT226';w=(w||'').trim()||'CT226';const c=m.map.image,x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.fillStyle='#f6f6f7';x.textAlign='center';x.textBaseline='alphabetic';x.font=`700 italic 200px ${F}`;{const q=x.measureText(f),u=q.actualBoundingBoxAscent,d=Math.max(0,q.actualBoundingBoxDescent),z=Math.min(c.height*.93/(u+d),c.width*.96/q.width);x.save();x.translate(c.width/2,c.height/2);x.scale(z,z);x.fillText(f,0,(u-d)/2);x.restore()}m.map.needsUpdate=true;rimF(rimT.image.getContext('2d'),2048,w);rimT.needsUpdate=true};
 const q=new T.Mesh(new T.PlaneGeometry(.15,.023),m2),D2=V(.052,.60,.475).sub(V(.056,.40,.548)).normalize(),X2=V(0,D2.y,D2.z).normalize().multiplyScalar(e>0?-1:1);q.position.set(e*.0632,.505,.51);q.setRotationFromMatrix(new T.Matrix4().makeBasis(X2,V(0,0,0).crossVectors(N,X2),N));g.add(q)}}
// ==== 座管、座墊、座墊包 ====
add(loft([k(V(0,.735,-.165),.0135,.021),k(V(0,.85,-.198),.013,.02),k(V(0,.925,-.218),.0125,.017)],16),carb);add(at(rbox(.036,.026,.05,.006),0,.934,-.21),blk);
for(const x of[-.021,.021])add(pipe([V(x*.6,.955,.02),V(x,.94,-.08),V(x,.938,-.24),V(x*1.3,.962,-.30)],.0035,8,16),steel);
add(loft([k(V(0,.968,.075),.012,.008),k(V(0,.974,.05),.019,.013),k(V(0,.976,-.04),.023,.015),k(V(0,.978,-.13),.043,.016),k(V(0,.984,-.21),.069,.017),k(V(0,.987,-.255),.062,.014),k(V(0,.984,-.28),.03,.008)],24),mat);
add(loft([k(V(0,.885,-.262),.028,.045),k(V(0,.888,-.30),.038,.052),k(V(0,.895,-.37),.041,.046),k(V(0,.90,-.425),.036,.036),k(V(0,.902,-.44),.02,.022)],20,{sq:.6}),mat);add(at(rbox(.04,.028,.012,.004),0,.897,-.449),blk);add(at(rbox(.03,.018,.004,.0015),0,.897,-.457),red);for(const y of[.872,.916])add(new T.BoxGeometry(.0805,.003,.10).translate(0,y,-.335),blk);
// ==== 上管包（只有第一台有） ====
{const Q=[],ad=(a,m)=>Q.push([a,m]);ad(loft([k(V(0,.852,.325),.018,.03),k(V(0,.852,.30),.027,.041),k(V(0,.848,.20),.028,.038),k(V(0,.84,.11),.026,.031),k(V(0,.834,.075),.018,.022)],20,{sq:.55}),mat);ad(pipe([V(-.0235,.885,.30),V(0,.892,.27),V(0,.886,.18),V(0,.874,.09)],.002,6,18),steel);ad(at(rbox(.047,.035,.022,.005),0,.787,.12),blk);const w=new T.Group;g.add(w);BK0.push(w);bake(Q,w)}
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

 c.strokeStyle='rgba(20,18,24,.55)';c.lineWidth=3;c.beginPath();c.moveTo(w*.75,0);c.lineTo(w*.75,h);c.stroke();c.fillStyle='#19171c';c.fillRect(0,0,w,h*.018);
 c.save();c.translate(w*.815,h*.3);c.scale(.62,1);c.lineWidth=9;c.setLineDash([13,8]);c.strokeStyle='#26232b';c.beginPath();c.arc(0,0,58,0,6.3);c.stroke();c.setLineDash([]);const gd=c.createRadialGradient(0,0,6,0,0,46);gd.addColorStop(0,'#fff6c9');gd.addColorStop(1,'#f0b62e');c.fillStyle=gd;c.beginPath();for(let i=0;i<32;i++){const q=i/32*6.2832,z=i%2?46:33;c.lineTo(Math.cos(q)*z,Math.sin(q)*z)}c.fill();c.restore();
 // 背後三個口袋與反光條
 c.strokeStyle='rgba(150,146,160,.5)';c.lineWidth=4;c.beginPath();c.moveTo(w*.115,h*.735);c.quadraticCurveTo(w*.25,h*.752,w*.385,h*.735);c.stroke();c.strokeStyle='rgba(0,0,0,.5)';for(const u of[.205,.295]){c.beginPath();c.moveTo(w*u,h*.745);c.lineTo(w*u,h*.97);c.stroke()}
 // 皺褶明暗
 for(let i=0;i<46;i++){const x=hash(i,1)*w,y=h*(.2+hash(i,2)*.7),q=c.createLinearGradient(x,y-16,x,y+16);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,i%2?'rgba(0,0,0,.075)':'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.save();c.translate(x,y);c.rotate((hash(i,3)-.5)*.7);c.translate(-x,-y);c.fillRect(x-90,y-16,180,32);c.restore()}});
const jer=S(0xffffff,.62,0,{map:jerT,envMapIntensity:.35}),slvT=tex(512,512,(c,w,h)=>{c.fillStyle='#17151b';c.fillRect(0,0,w,h);dia(c,0,0,w,h,120,pal);c.fillStyle='#131216';c.fillRect(0,0,w,h*.05)}),slv=S(0xffffff,.62,0,{map:slvT,envMapIntensity:.35}),shT=tex(256,256,(c,w,h)=>{c.fillStyle='#17181b';c.fillRect(0,0,w,h);c.fillStyle='rgba(120,124,132,.16)';for(let i=0;i<32;i++)c.fillRect(i*8,0,1.6,h)}),shr=S(0xffffff,.55,0,{map:shT,envMapIntensity:.45}),arm=S(0x141518,.6,0,{envMapIntensity:.4});
// 事先算好的融合曲面（body.py 產生）
const parse=b=>{const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o={};for(const m of h){const f=k=>4+n+m.o[k];o[m.n]={...m,p:new Int16Array(b,f(0),m.nv*4),N:new Int8Array(b,f(1),m.nv*4),e:new Int16Array(b,f(2),m.nv*m.k),t:new Uint16Array(b,f(3),m.nt*3)}}return o},BN=parse(W.meBin);
const uSk={value:0},uTx={value:null};
// both=true 時左右各放一份；鏡像那份三角形順序反過來
const blob=(k,both,src=BN)=>{const m=src[k],n=m.nv,S2=both?[1,-1]:[1],q=S2.length,P=new Float32Array(n*3*q),N=new Int8Array(n*4*q),A=new Float32Array(n*q),I=new Uint32Array(m.nt*3*q),E=[];const K=Math.ceil(m.k/4);for(let i=0;i<K;i++)E.push(new Int16Array(n*4*q));
 S2.forEach((s,j)=>{const fl=k.startsWith('body')&&s<0;for(let i=0;i<n;i++){const a=(j*n+i);P[a*3]=(m.p[i*4]/32767*m.r+m.c[0])*s;P[a*3+1]=m.p[i*4+1]/32767*m.r+m.c[1];P[a*3+2]=m.p[i*4+2]/32767*m.r+m.c[2];A[a]=m.p[i*4+3]/32767;N[a*4]=m.N[i*4]*s;N[a*4+1]=m.N[i*4+1];N[a*4+2]=m.N[i*4+2];for(let c=0;c<m.k;c++)E[c>>2][a*4+(c&3)]=fl&&(c===0||c===3)?-m.e[i*m.k+c]:m.e[i*m.k+c]}for(let i=0;i<m.nt;i++){const a=i*3+j*m.nt*3;I[a]=m.t[i*3]+j*n;I[a+1]=m.t[i*3+(s>0?1:2)]+j*n;I[a+2]=m.t[i*3+(s>0?2:1)]+j*n}});
 const G=new T.BufferGeometry;G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,4,true));G.setAttribute('ao',new T.BufferAttribute(A,1));E.forEach((e,i)=>G.setAttribute('e'+i,new T.BufferAttribute(e,4,true)));G.setIndex(new T.BufferAttribute(I,1));return G};
// 皮膚：光線在明暗交界透出一點紅、邊緣微亮；布料：邊緣絨毛感
const LIT=`
 {vec3 vd=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,vd),0.,1.),3.);
 #if NUM_DIR_LIGHTS>0
 float nl=dot(normal,directionalLights[0].direction);outgoingLight+=diffuseColor.rgb*directionalLights[0].color*vec3(.20,.075,.045)*smoothstep(-.42,.05,nl)*(1.-smoothstep(.05,.55,nl))*sk*.45;
 #endif
 outgoingLight+=diffuseColor.rgb*fr*mix(.10,.16,sk);}
#include <opaque_fragment>`;
const flesh=(m,key,o={})=>{m.customProgramCacheKey=()=>'me-'+key;m.onBeforeCompile=s=>{s.uniforms.uSk=uSk;s.uniforms.uTx=uTx;s.vertexShader='varying vec3 vP;\n'+(o.v||'')+(o.ao?'attribute float ao;varying float vAo;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=transformed;'+(o.ao?'vAo=ao;':'')+(o.vb||''));s.fragmentShader='varying vec3 vP;uniform float uSk;uniform sampler2D uTx;\n'+(o.f||'')+(o.ao?'varying float vAo;\n':'')+'float sk=1.;\n'+s.fragmentShader.replace('#include <map_fragment>',(o.fb||'#include <map_fragment>')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.r||'')).replace('#include <aomap_fragment>',o.ao?'{float q=mix(.35,1.,vAo);reflectedLight.indirectDiffuse*=q*q;reflectedLight.indirectSpecular*=q*q;reflectedLight.directDiffuse*=mix(1.,q,.35);}':'').replace('#include <opaque_fragment>',LIT)};return m};
const EV=n=>Array.from({length:n},(_,i)=>`attribute vec4 e${i};varying vec4 vE${i};\n`).join(''),EF=n=>Array.from({length:n},(_,i)=>`varying vec4 vE${i};\n`).join(''),EB=n=>Array.from({length:n},(_,i)=>`vE${i}=e${i};`).join('');
const NZ='float hz(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return nz(p)*.5+nz(p*2.03+7.1)*.3+nz(p*4.1+3.7)*.2;}\n';
const SKIN='vec3(.468,.228,.136)';
const bodyM=flesh(S(0xffffff,.74,0,{map:jerT,envMapIntensity:.4}),'body',{ao:1,v:EV(2),vb:EB(2),f:NZ+EF(2),fb:`
 if(uSk<.5){float u1=atan(vE0.y,vE0.x)/6.28318;float ua=fract(u1),ub=fract(u1+.5)-.5;vec2 gx=vec2(abs(dFdx(ua))<abs(dFdx(ub))?dFdx(ua):dFdx(ub),dFdx(vE0.z*2.)),gy=vec2(abs(dFdy(ua))<abs(dFdy(ub))?dFdy(ua):dFdy(ub),dFdy(vE0.z*2.));
 float v1=vE0.z*2.;vec3 c=textureGrad(map,vec2(ua,clamp(v1,0.,1.)),gx,gy).rgb;
 // 車褲：深色細直紋
 float px=fwidth(v1)+1e-4;float rb=.5+.5*cos(u1*6.28318*46.);vec3 sh=mix(vec3(.0075,.008,.0095),vec3(.017,.018,.021),rb*(1.-smoothstep(.004,.02,length(gx.x)+length(gy.x))));c=mix(sh,c,smoothstep(-px,px,v1));
 // 袖子：深灰菱格，往領口漸淺
 float v2=vE1.y,u2=atan(vE1.x,vE0.w)/6.28318;vec2 d=vec2(u2*7.,v2*19.),k=vec2(d.x+d.y,d.x-d.y);vec2 id=floor(k);float h=fract(sin(dot(id,vec2(12.7,78.2)))*437.5);float cb=mod(id.x+id.y,2.);vec3 dk=mix(vec3(.0085,.0075,.0105),vec3(.028,.025,.034),h),lt=mix(vec3(.10,.095,.115),vec3(.26,.25,.29),h);vec3 sl=mix(dk,mix(lt,dk*2.2,smoothstep(.02,.34,v2)),cb);
 float pr=fwidth(vE1.z)+1e-4;c=mix(c,sl,smoothstep(-pr,pr,vE1.z));c*=1.-.45*(1.-smoothstep(0.,.018,abs(vE1.z)))*step(v2,.36);
 float p2=fwidth(v2)+1e-4,wm=smoothstep(.372-p2,.372+p2,v2);c=mix(c,vec3(.0075,.0078,.009),wm*step(0.,vE1.z));
 float pn=fwidth(vE1.w)+1e-4,nk=smoothstep(-pn,pn,vE1.w);c=mix(c,vec3(.010,.009,.012),smoothstep(-.17-pn,-.17+pn,vE1.w));c*=mix(1.,.93+.14*nz(vE0.xy*40.+v1*300.),1.-nk);
 vec3 sn=${SKIN}*(.94+.12*nz(vE0.xy*9.+vE1.w*22.));c=mix(c,sn,nk);sk=nk;diffuseColor.rgb*=c;}
 else{ // 三鐵服
 float u1=fract(atan(vE0.y,vE0.x)/6.28318),v1=vE0.z*2.,v2=vE1.y,u2=atan(vE1.x,vE0.w)/6.28318,bk=vE0.y;
 // 大理石暈染：座標先扭曲再取紋路
 vec2 q=vec2(vP.z+vP.y*.55,vP.x+(vP.y-vP.z*.55)*.75)*6.2;vec2 w=vec2(fb(q+1.7),fb(q+9.2));float m=fb(q*1.15+w*3.4),lf=smoothstep(-.35,.95,bk)*smoothstep(.05,.75,v1);
 float rb=smoothstep(.55,.95,sin(m*27.+w.x*5.)),rd=smoothstep(.55,.95,sin(m*27.+w.x*5.+2.6));
 vec3 c=mix(vec3(.029,.052,.165),vec3(.058,.110,.335),smoothstep(.28,.66,m));c=mix(c,mix(vec3(.085,.150,.42),vec3(.235,.315,.62),smoothstep(.35,.65,m)),lf*.78);c=mix(c,c*1.42+vec3(.012,.016,.03),rb*(.25+.5*lf));c*=1.-.30*rd*(.4+.6*lf);
 // 細針織
 float kf=1.-smoothstep(.25,.9,fwidth(v1*430.));c*=1.+.07*kf*sin(v1*2700.);
 float pu=fwidth(vE0.x)+1e-4;float fr=step(bk,0.)*smoothstep(.0022+pu*.12,.0008,abs(vE0.x)*.13);c*=1.-fr*mix(.22,.80,smoothstep(.62,.66,v1));
 // 後口袋弧線與側片車縫
 float xs=abs(u1-.25),pk=abs(xs-(.170-.62*v1*v1));float pw=min(fwidth(xs),.006)+1e-4;c=mix(c,vec3(.27,.36,.66),(1.-smoothstep(.0022,.0022+pw*1.5,pk))*step(v1,.33)*step(0.,v1)*.75);
 // 車褲
 float px=fwidth(v1)+1e-4;vec3 sh=vec3(.0082,.0088,.0108)*(.92+.16*nz(vP.xy*150.));float sp=abs(abs(u1-.25)-.205);sh*=1.-.45*(1.-smoothstep(.0015,.0035,sp));c=mix(sh,c,smoothstep(-px,px,v1));c*=1.-.45*smoothstep(-.035,-.004,v1)*step(v1,0.);
 // 袖子：直條紋，袖口素面，外側一小段反光
 float st=cos(u2*6.28318*44.),sa=fwidth(u2);sa=min(sa,.02)*276.;vec3 sl=mix(vec3(.047,.086,.262),vec3(.060,.108,.32),smoothstep(-.6,.6,vE1.x));sl+=vec3(.105,.135,.215)*smoothstep(.80-sa*.5,1.,st)*(1.-smoothstep(.6,2.2,sa))*smoothstep(-.02,.06,v2)*(1.-smoothstep(.338,.344,v2));sl*=1.-.12*(1.-smoothstep(0.,.004,abs(v2-.341)));
 float ds=step(abs(v2-.322),.0042)*step(abs(u2-.02),.085)*step(.30,hz(vec2(floor(u2*150.),3.)));sl=mix(sl,vec3(.62,.66,.74),ds*.85);
 float pr=fwidth(vE1.z)+1e-4;float tp=smoothstep(.10,.13,v1);c=mix(c,sl,smoothstep(-pr,pr,vE1.z)*tp);float sm=(1.-smoothstep(.012,.012+pr*1.3,abs(vE1.z)))*step(v2,.36)*tp;c=mix(c,vec3(.17,.25,.54),sm*.85*smoothstep(-.15,.25,bk));c*=1.-.35*sm*(1.-smoothstep(-.15,.25,bk));
 float p2=fwidth(v2)+1e-4,ar=smoothstep(.372-p2,.372+p2,v2)*step(0.,vE1.z);
 float pn=fwidth(vE1.w)+1e-4,nk=smoothstep(-pn,pn,vE1.w);c=mix(c,vec3(.040,.074,.235),smoothstep(-.20-pn,-.20+pn,vE1.w));c=mix(c,vec3(.74,.76,.79),smoothstep(-.115-pn,-.115+pn,vE1.w));
 sk=max(nk,ar);vec3 sn=vec3(.468,.228,.136)*(.94+.12*nz(vP.xz*38.))*(.96+.08*nz(vP.zy*160.));sn=mix(sn,sn*vec3(.90,.74,.68),exp(-pow((v2-.478)/.022,2.))*smoothstep(-.1,.8,-vE1.x)*ar*.6);sn*=mix(1.,.72+.28*smoothstep(.372,.392,v2),ar);c=mix(c,sn,sk);diffuseColor.rgb*=c;}`,r:'roughnessFactor=mix(mix(.78,.62,uSk),.50,sk);'});
const handM=flesh(S(0xffffff,.7,0,{envMapIntensity:.4}),'hand',{ao:1,v:EV(1),vb:EB(1),f:NZ+EF(1),fb:`{float p=fwidth(vE0.x)+1e-4;sk=smoothstep(-p,p,vE0.x);float px=abs(vP.x),bf=smoothstep(.0545,.0575,px+.10*(vP.y-1.018)*step(vP.y,1.05));vec3 gl=mix(vec3(.009,.0095,.011),mix(vec3(.012),vec3(.70,.71,.73)*(.95+.08*cos(vP.y*1500.)),bf),uSk);gl=mix(gl,vec3(.012),uSk*smoothstep(-.10,-.05,vE0.x)*step(vE0.x,0.));diffuseColor.rgb*=mix(gl,${SKIN}*1.05,sk);}`,r:'roughnessFactor=mix(.8,.5,sk);'});
const helmM=flesh(S(0xffffff,.24,0,{envMapIntensity:.85}),'helm',{ao:1,v:EV(1),vb:EB(1),f:EF(1),fb:`{sk=0.;float p=fwidth(vE0.x)+.02;float o=smoothstep(-.34-p,-.34+p,vE0.x);float q=fwidth(vE0.y)+.004,th=.235-.30*max(vE0.z,0.),lo=smoothstep(th-q,th+q,vE0.y);vec3 c=mix(vec3(.013,.014,.017),vec3(.83,.85,.87),lo*o);diffuseColor.rgb*=c;}`,r:'roughnessFactor=mix(.82,.2,smoothstep(-.4,-.2,vE0.x));'});
const shoeM=flesh(S(0xffffff,.36,0,{envMapIntensity:.6}),'shoe',{ao:1,v:EV(2),vb:EB(2),f:EF(2),fb:`{sk=0.;float p=fwidth(vE0.x)+.02,z=vE0.w*.2,x=vE0.z*.1;vec3 c=vec3(.80,.81,.82);float pf=step(.5,fract(x*190.+.25)-.0)*step(.45,fract(z*150.));c*=1.-.35*pf*smoothstep(.055,.065,z)*(1.-smoothstep(.115,.125,z))*step(.006,abs(x));float ln=abs(z-.006-abs(x)*.55);c*=1.-.4*(1.-smoothstep(.0006,.0016,ln));c=mix(c,vec3(.012,.013,.015),smoothstep(-p,p,vE0.x));c=mix(c,vec3(.06,.063,.068),smoothstep(-.05,.05,vE0.y));diffuseColor.rgb*=c;}`});
const earM=flesh(skin.clone(),'skin',{ao:1});earM.color.multiplyScalar(.90);flesh(skin,'skin0');
const solid=(k,b,m,to)=>['','_l'].map((x,i)=>{const o=new T.Mesh(blob(k+x,b),m);o.castShadow=o.receiveShadow=true;o.visible=!i;to.add(o);LODS[i].push(o);return o});g.userData.lod=n=>{if(LODS.n===n)return;LODS.n=n;LODS.forEach((l,i)=>l.forEach(o=>o.visible=i===n))};
const bodyO=solid('body',true,bodyM,up),bodyG=[bodyO.map(o=>o.geometry)];solid('hand',true,handM,up);
// ==== 頭 ====
const head=new T.Group;head.position.set(0,1.445,.455);head.rotation.x=.25;up.add(head);{const L=[],a=(q,m)=>L.push([q,m]);
 // 臉：每一層高度給寬度、前深、後深，再疊鼻子、嘴唇、顴骨等起伏，做成一整片連續曲面
 const G2=(x,y,a,b)=>Math.exp(-x*x/(a*a)-y*y/(b*b)),crv=(K,y)=>{let k=0;while(k<K.length-2&&y>K[k+1][0])k++;const q=n=>K[Math.max(0,Math.min(K.length-1,n))],a=q(k-1),b=q(k),c=q(k+1),d=q(k+2),h=c[0]-b[0],t=T.MathUtils.clamp((y-b[0])/h,0,1),m0=k?(c[1]-a[1])/(c[0]-a[0])*h:(c[1]-b[1]),m1=k<K.length-2?(d[1]-b[1])/(d[0]-b[0])*h:(c[1]-b[1]),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m0+(3*t2-2*t3)*c[1]+(t3-t2)*m1};
 const mY=x=>-.0535+.0018*(x/.024)**2;
 const faceT=tex(1024,1024,(c,w)=>{const X=x=>(x+.09)/.18*w,Y=y=>(1-(y+.12)/.24)*w,M=w/.18,N=w/.24,soft=(x,y,a,b,col)=>{c.save();c.translate(X(x),Y(y));c.scale(a*M,b*N);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col})`);g.addColorStop(1,`rgba(${col.replace(/[^,]+$/,'0')})`);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()};c.fillStyle='#b98468';c.fillRect(0,0,w,w);
  for(let i=0;i<2600;i++){c.fillStyle=i%2?'rgba(90,40,20,.035)':'rgba(255,220,190,.035)';const r=1+hash(i,3)*4;c.beginPath();c.arc(hash(i,1)*w,hash(i,2)*w,r,0,6.3);c.fill()}
  for(const e of[-1,1]){soft(.044*e,-.016,.030,.026,'205,100,74,.10');soft(.040*e,-.004,.022,.012,'255,214,180,.16');soft(.031*e,.014,.026,.015,'84,44,30,.34');soft(.070*e,-.05,.018,.05,'92,50,34,.28')}soft(0,-.016,.016,.013,'205,96,72,.22');soft(0,-.012,.006,.02,'255,220,190,.18');
  soft(0,-.0695,.018,.006,'96,48,32,.16');soft(0,-.093,.013,.010,'255,214,180,.14');for(const e of[-1,1])soft(.046*e,-.056,.016,.026,'96,50,34,.22');soft(0,-.106,.05,.010,'70,36,26,.22');soft(0,-.0305,.017,.0055,'96,46,32,.40');soft(0,-.041,.030,.010,'74,50,44,.13');soft(0,-.082,.034,.018,'74,50,44,.12');
  
  const cv2=(f,a,b,st,lw)=>{c.strokeStyle=st;c.lineWidth=lw;c.lineCap='round';c.beginPath();for(let i=0;i<=24;i++){const[x,y]=f(a+(b-a)*i/24);i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y))}c.stroke()};
  for(const e of[-1,1]){for(const[l,o]of[[16,.03],[9,.025]])cv2(t=>[e*(.0195+t*.0125),-.022-t*.026-t*t*.002],.05,1,`rgba(86,40,26,${o})`,l);cv2(t=>[e*(.0165+.0028*Math.sin(t*3)),-.0165-t*.0105],0,1,'rgba(90,42,28,.15)',7);c.fillStyle='rgba(38,16,12,.92)';c.save();c.translate(X(.0070*e),Y(-.0268));c.rotate(e*.35);c.beginPath();c.ellipse(0,0,.0040*M,.0021*N,0,0,6.3);c.fill();c.restore();
   // 眼睛與眉毛（在鏡片後面隱約可見）
   c.fillStyle='#efe6df';c.beginPath();c.moveTo(X(e*.0175),Y(.0125));c.quadraticCurveTo(X(e*.030),Y(.0225),X(e*.0445),Y(.0150));c.quadraticCurveTo(X(e*.031),Y(.0085),X(e*.0175),Y(.0125));c.fill();c.fillStyle='#22120c';c.beginPath();c.ellipse(X(e*.031),Y(.0152),.0050*M,.0050*N,0,0,6.3);c.fill();cv2(t=>[e*(.0165+t*.029),.0128+Math.sin(t*2.75)*.0062],0,1,'#1c100c',9);cv2(t=>[e*(.0150+t*.034),.0275+Math.sin(t*2.5)*.0050],0,1,'rgba(26,16,12,.86)',17)}
  // 嘴唇
  const lip=(q,g0,g1,ya,yb)=>{const g=c.createLinearGradient(0,Y(ya),0,Y(yb));g.addColorStop(0,g0);g.addColorStop(1,g1);c.fillStyle=g;c.beginPath();for(let i=0;i<=40;i++){const x=-.0262+.0524*i/40;c.lineTo(X(x),Y(mY(x)))}for(let i=40;i>=0;i--){const x=-.0262+.0524*i/40;c.lineTo(X(x),Y(mY(x)+q(x)))}c.fill()},sh=x=>Math.max(0,1-(x/.0238)**2)**.66;c.filter='blur(1.5px)';lip(x=>sh(x)*(.0082-.0016*Math.exp(-((x/.0035)**2))),'#a8604f','#8c4a40',-.045,-.053);lip(x=>-sh(x)*.0098,'#a55a4c','#bd7462',-.053,-.063);soft(0,-.0590,.012,.0028,'255,200,180,.30');c.filter='none';
  cv2(t=>[t*.0238,mY(t*.0238)],-1,1,'rgba(62,22,18,.85)',5);for(const e of[-1,1])soft(e*.0246,mY(.0246),.0042,.0040,'70,30,22,.38')});
 const faceM=flesh(S(0xffffff,.5,0,{map:faceT,envMapIntensity:.42}),'face',{ao:1,f:NZ,fb:`{
 vec3 c=texture2D(map,vec2((vP.x+.09)/.18,(vP.y+.12)/.24)).rgb;vec3 bs=vec3(.480,.232,.138);c=mix(bs*(.93+.13*nz(vP.zy*42.+3.)),c,smoothstep(.012,.062,vP.z));
 c*=.965+.07*nz(vec2(vP.x-vP.z,vP.y)*1100.);c=mix(c,c*vec3(1.06,.92,.88),.45*exp(-pow((vP.y+.018)/.020,2.)-pow((abs(vP.x)-.046)/.018,2.)));
 // 鬍青
 float bd=smoothstep(-.036,-.050,vP.y)*(1.-smoothstep(-.112,-.125,vP.y))*smoothstep(-.02,.02,vP.z);c*=1.-bd*(.07+.10*nz(vec2(vP.x-vP.z,vP.y)*2300.));
 // 短髮：鬢角到耳後漸層
 float hl=.036-.60*max(0.,.034-vP.y)*step(vP.y,.034)+.55*max(0.,vP.y-.034);float ed=hl-vP.z+.004*(nz(vP.yz*420.)-.5);float up=vP.z>-.022?smoothstep(-.016,.020,vP.y):smoothstep(-.050,-.006,vP.y+.20*max(0.,-.06-vP.z));float hr=smoothstep(-.004,.007,ed)*up;float st=nz(vec2(vP.z*1500.,vP.y*620.));hr=clamp(hr*(.80+.22*st+.12*smoothstep(.0,.04,vP.y)),0.,.97);c=mix(c,vec3(.0125,.0095,.0085)*(.7+.7*st),hr);
 c*=mix(.55,1.,smoothstep(.056,.020,vP.y));
 // 小帽
 float cp=smoothstep(.0545,.0556,vP.y)*step(.030,vP.z);c=mix(c,vec3(.78,.80,.82),cp);c=mix(c,vec3(.010),smoothstep(.0655,.0665,vP.y));sk=1.-max(hr,cp);diffuseColor.rgb*=c;}`,r:'roughnessFactor=mix(.82,mix(.56,.43,exp(-pow(vP.x/.022,2.))*step(.05,vP.z)),sk)+.10*(nz(vP.xy*1300.)-.5);'});
 {a(new T.SphereGeometry(1,28,12,0,6.2832,0,1.16).scale(.0835,.096,.102).translate(0,.030,-.014),S(0x101114,.9))}
 // 一片式鏡片：下緣有鼻樑缺口、兩側收窄；白色鏡架在兩端
 const lt=tex(512,128,(c,w,h)=>{const l=c.createLinearGradient(0,0,0,h);[[0,'#1c1070'],[.3,'#4a17b8'],[.62,'#7d1f9c'],[1,'#6a1a4e']].forEach(q=>l.addColorStop(...q));c.fillStyle=l;c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h*.78,2,w/2,h*.7,h*.75);g.addColorStop(0,'rgba(255,138,50,.95)');g.addColorStop(.45,'rgba(240,60,90,.6)');g.addColorStop(1,'rgba(120,20,160,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});// 三鐵服：紅紫鍍膜，上緣偏紫、中間桃紅、下緣橘紅
 const lt2=tex(512,128,(c,w,h)=>{const l=c.createLinearGradient(0,0,0,h);[[0,'#5a0f6e'],[.26,'#a30f66'],[.55,'#d4164e'],[.82,'#c2281f'],[1,'#7a1410']].forEach(q=>l.addColorStop(...q));c.fillStyle=l;c.fillRect(0,0,w,h);for(const[x,o]of[[.5,.80],[.22,.38],[.78,.38]]){const g=c.createRadialGradient(w*x,h*.72,2,w*x,h*.70,h*.95);g.addColorStop(0,`rgba(255,132,40,${o})`);g.addColorStop(.5,`rgba(255,60,70,${o*.5})`);g.addColorStop(1,'rgba(180,20,90,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}for(const x of[.05,.95]){const g=c.createRadialGradient(w*x,h*.4,2,w*x,h*.4,h*.9);g.addColorStop(0,'rgba(90,20,140,.75)');g.addColorStop(1,'rgba(90,20,140,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}});g.userData.lens=n=>{lensM.map=lensM.emissiveMap=n?lt2:lt;rimL.color.set(n?0x4a0c24:0x3a1450)};
 const rimL=S(0x3a1450,.3);lensM.map=lt;lensM.emissiveMap=lt;lensM.emissiveIntensity=.10;lensM.metalness=.88;lensM.roughness=.05;lensM.envMapIntensity=2.4;
 const LA=1.2,lp=(h,v)=>{const q=Math.abs(h),yt=.0425-.0065*(q/LA)**2.4,yb=-.0085+.0225*Math.exp(-((h/.15)**2))+.021*T.MathUtils.smoothstep(q,.52,LA)-.002*Math.exp(-(((q-.42)/.2)**2)),y=yb+(yt-yb)*v;return V(Math.sin(h)*.0835,y,.014+Math.cos(h)*(.0985-.05*(y-.02)*Math.sign(.02-y)*0))},LP=[],LU=[],LI=[],ln=44,lm=8;for(let r=0;r<=lm;r++)for(let q=0;q<=ln;q++){const v=lp(-LA+2*LA*q/ln,r/lm);LP.push(v.x,v.y,v.z);LU.push(q/ln,r/lm)}for(let r=0;r<lm;r++)for(let q=0;q<ln;q++){const f=r*(ln+1)+q;LI.push(f,f+1,f+ln+1,f+1,f+ln+2,f+ln+1)}const lens=new T.BufferGeometry;lens.setAttribute('position',new T.Float32BufferAttribute(LP,3));lens.setAttribute('uv',new T.Float32BufferAttribute(LU,2));lens.setIndex(LI);lens.computeVertexNormals();a(lens,lensM);
 const edge=(v,a0,a1,n)=>Array.from({length:n+1},(_,q)=>lp(a0+(a1-a0)*q/n,v));a(pipe(edge(1,-LA,LA,18),.0016,7,40),rimL);a(pipe(edge(0,-LA,LA,40),.0010,6,70),rimL);
 for(const x of[-1,1]){a(pipe([lp(x*.86,1.02),lp(x*1.05,.98),lp(x*LA,.80),lp(x*LA,.35)],.0036,8,20),wht);a(loft([k(lp(x*LA,.78),.0032,.0062),k(V(.081*x,.030,.012),.0026,.0045),k(V(.0815*x,.024,-.022),.0022,.0032)],10,{side:V(1,0,0)}),wht)}
 // 小帽邊、安全帽：黑內殼＋白色導流肋條
 
 // 扁平織帶：前後兩條在耳下會合，下巴有扣具
 for(const x of[-1,1]){const rb=(q,w)=>a(loft(q.map(p=>k(p,w,.0011)),12,{side:V(0,0,1),m:44}),blk);rb([V(.0875*x,.064,.040),V(.0850*x,.030,.034),V(.0815*x,-.012,.026),V(.0745*x,-.044,.018),V(.0640*x,-.068,.010),V(.0420*x,-.0965,.008),V(.0180*x,-.1085,.011),V(.0,-.1095,.012)],.0066);rb([V(.0885*x,.060,-.060),V(.0865*x,.020,-.056),V(.0845*x,-.020,-.040),V(.0800*x,-.040,-.012),V(.0742*x,-.047,.014)],.0062);a(rbox(.0042,.0150,.0185,.0016).rotateZ(-.42*x).translate(.0752*x,-.0455,.0175),blk)}a(rbox(.0230,.0110,.0170,.003).rotateZ(.62).translate(.0360,-.1025,.0085),blk);
 bake(L,head);solid('head',true,faceM,head);solid('ear',true,earM,head);for(const o of solid('helm',true,helmM,head)){o.position.set(0,.013,-.004);o.rotation.x=-.05}}
// ==== 腿：髖到腳踝是一整塊曲面。姿勢只跟曲柄角度有關，先把一整圈算好放進貼圖，騎乘時由 GPU 直接讀 ====
const HP=[.99,-.155],pose=a=>{const an=.13+.17*Math.sin(a-.25),c=Math.cos(an),n=Math.sin(an),py=.272+Math.cos(a)*.17,pz=Math.sin(a)*.17,ay=py+.112*c+.098*n,az=pz-.098*c+.112*n,dy=ay-HP[0],dz=az-HP[1],D=Math.min(Math.hypot(dy,dz),.852),a1=.435,a2=.425,q=(a1*a1-a2*a2+D*D)/(2*D),h=Math.sqrt(Math.max(a1*a1-q*q,0)),uy=dy/D,uz=dz/D;let ky=HP[0]+uy*q+uz*h,kz=HP[1]+uz*q-uy*h;if(kz<HP[1]){ky=HP[0]+uy*q-uz*h;kz=HP[1]+uz*q+uy*h}return{an,py,pz,K:[ky,kz],A:[ay,az]}};
const NA=40,FRM=48,MS=(()=>{const o=[];let m=0;while(m<1.012){o.push(m);const kn=Math.abs(m-.535);m+=kn<.075?.0070:m>.92?.0085:m<.1?.02:.0145}return o})();
// [沿腿位置, 前, 後, 側]：大腿、膝、小腿、腳踝的剖面半徑
const PF=[[0,.030,.040,.030],[.05,.062,.074,.060],[.10,.082,.090,.079],[.18,.088,.092,.082],[.28,.086,.083,.078],[.38,.077,.070,.070],[.45,.066,.058,.0625],[.50,.057,.052,.0575],[.535,.052,.049,.0545],[.575,.048,.050,.0510],[.62,.0445,.060,.0515],[.67,.042,.0655,.0530],[.73,.0395,.060,.0495],[.80,.036,.047,.0415],[.86,.0325,.037,.0345],[.915,.031,.0345,.0300],[.96,.0325,.0365,.0310],[.99,.032,.035,.0290],[1.02,.028,.031,.026]],pf=(m,c)=>{let i=0;while(i<PF.length-2&&m>PF[i+1][0])i++;const g=j=>PF[Math.max(0,Math.min(PF.length-1,j))],a=g(i-1),b=g(i),d=g(i+1),e=g(i+2),h=d[0]-b[0],t=Math.min(1,Math.max(0,(m-b[0])/h)),s0=i?(d[c]-a[c])/(d[0]-a[0])*h:d[c]-b[c],s1=i<PF.length-2?(e[c]-b[c])/(e[0]-b[0])*h:d[c]-b[c],t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[c]+(t3-2*t2+t)*s0+(3*t2-2*t3)*d[c]+(t3-t2)*s1};
// 肌肉與骨頭起伏 [沿腿, 角度（0 前、正值外側）, 寬m, 寬角, 高]；最後一項＝隨膝蓋彎曲增加
const RL=[[.468,-.80,.036,.42,.0075,0],[.42,.85,.085,.5,.005,0],[.33,.0,.09,.35,.003,0],[.534,0,.024,.40,.0055,.012],[.508,0,.018,.7,-.002,.004],[.545,.86,.022,.26,-.0032,0],[.545,-.86,.022,.26,-.0032,0],[.588,0,.014,.26,.0034,0],[.665,-2.55,.050,.42,.0058,0],[.650,2.55,.045,.40,.0045,0],[.700,Math.PI,.045,.13,-.0026,0],[.905,Math.PI,.045,.30,.0042,0],[.905,2.25,.040,.30,-.0042,0],[.905,-2.25,.040,.30,-.0042,0],[.968,1.75,.013,.32,.0062,0],[.957,-1.45,.013,.32,.0058,0],[.497,2.55,.030,.16,.0042,.002],[.497,-2.55,.030,.16,.0042,.002],[.73,-.18,.095,.17,.0022,0],[.70,1.2,.06,.35,.0028,0]];
const legG=(()=>{const R0=MS.length,w=NA+1,n=R0*w,data=new Float32Array(n*4*FRM*2),P=new Float32Array(n*3),NN=new Float32Array(n*3),TL=[.06,.055,.028],C=[.10,.535,.96],sm=T.MathUtils.smoothstep;
 const base=MS.map(m=>{const F0=pf(m,1),B0=pf(m,2),W0=pf(m,3),cl=(m<.395?.0032:0)+.0010*Math.exp(-(((m-.388)/.006)**2))+(m>.805?.0020*sm(m,.805,.812):0),so=m>.8?.55:m<.395?.6:1;return Array.from({length:w},(_,j)=>{let th=j/NA*6.28318;if(th>Math.PI)th-=6.28318;let r0=cl,r1=0;for(const[a,b,c,d,e,f]of RL){let q=Math.abs(th-b);if(q>Math.PI)q=6.28318-q;const g=Math.exp(-(((m-a)/c)**2)-(q/d)**2);r0+=e*g*(m>.94?1:so);r1+=f*g}const co=Math.cos(th),si=Math.sin(th),rz=co>0?F0:B0,rad=1/Math.sqrt((si/W0)**2+(co/rz)**2);return[co,si,rad,r0,r1]})});
 for(let f=0;f<FRM;f++){const p=pose(f/FRM*6.28318),nrm=(a,b)=>{const l=Math.hypot(a,b);return[a/l,b/l]},ds=[nrm(-.070,-.065),nrm(p.K[0]-HP[0],p.K[1]-HP[1]),nrm(p.A[0]-p.K[0],p.A[1]-p.K[1]),[-Math.cos(p.an),-Math.sin(p.an)]],Q=[[HP[0]-ds[0][0]*.10,HP[1]-ds[0][1]*.10],HP,p.K,p.A],ph=[0,1,2].map(i=>Math.atan2(ds[i][0]*ds[i+1][1]-ds[i][1]*ds[i+1][0],ds[i][0]*ds[i+1][0]+ds[i][1]*ds[i+1][1]));const flex=Math.sin(Math.min(Math.abs(ph[1]),2)/2);
  MS.forEach((m,i)=>{let g=m<C[0]?0:m<C[1]?1:m<C[2]?2:3,s0=g?C[g-1]:0,y=Q[g][0]+ds[g][0]*(m-s0),z=Q[g][1]+ds[g][1]*(m-s0),d=ds[g],lf=9,lb=9;
   for(let c=0;c<3;c++){const t=TL[c],o=m-C[c],an=ph[c],A2=Math.abs(an);if(A2<.02)continue;const tn=Math.tan(A2/2),r=t/tn,e=Math.max(0,Math.abs(o)-t),lim=.94*(r+e/tn);
    // 曲率中心在前方（髖）或後方（膝）
    if(an<0)lb=Math.min(lb,lim);else lf=Math.min(lf,lim);
    if(e===0){const u=(o+t)/(2*t)*an,d0=ds[c],sg=Math.sign(an),nx=-d0[1]*sg,nz=d0[0]*sg,sx=Q[c+1][0]-d0[0]*t,sz=Q[c+1][1]-d0[1]*t,cu=Math.cos(u),su=Math.sin(Math.abs(u));y=sx+nx*r*(1-cu)+d0[0]*r*su;z=sz+nz*r*(1-cu)+d0[1]*r*su;d=[d0[0]*cu-d0[1]*Math.sin(u),d0[1]*cu+d0[0]*Math.sin(u)]}}
   // 前方向量；側向位置由髖到腳踝平滑過渡
   const fy=d[1],fz=-d[0],xc=.058+.016*sm(m,0,.09)+.0265*sm(m,.05,.52)+.0065*sm(m,.55,.98);
   for(let j=0;j<w;j++){const[co,si,rad,r0,r1]=base[i][j],R1=rad+r0+r1*flex;let k=co*R1;if(k>lf*.8){const o=k-lf*.8;k=lf*.8+lf*.2*(1-Math.exp(-o/(lf*.2)))}if(k<-lb*.8){const o=-k-lb*.8;k=-(lb*.8+lb*.2*(1-Math.exp(-o/(lb*.2))))}const q=(i*w+j)*3;P[q]=xc+si*R1;P[q+1]=y+fy*k;P[q+2]=z+fz*k}});
  for(let i=0;i<R0;i++)for(let j=0;j<w;j++){const a=(i*w+(j+1)%NA)*3,b=(i*w+(j+NA-1)%NA)*3,c=(Math.min(i+1,R0-1)*w+j)*3,e=(Math.max(i-1,0)*w+j)*3,ux=P[a]-P[b],uy=P[a+1]-P[b+1],uz=P[a+2]-P[b+2],vx=P[c]-P[e],vy=P[c+1]-P[e+1],vz=P[c+2]-P[e+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1,q=(i*w+j);NN[q*3]=-x/l;NN[q*3+1]=-y/l;NN[q*3+2]=-z/l}
  for(let q=0;q<n;q++){const o=((f*2)*n+q)*4,o2=((f*2+1)*n+q)*4;for(let c=0;c<3;c++){data[o+c]=P[q*3+c];data[o2+c]=NN[q*3+c]}}}
 const VT=new T.DataTexture(data,n,FRM*2,T.RGBAFormat,T.FloatType);VT.needsUpdate=true;
 const pos=new Float32Array(n*6),nn=new Float32Array(n*6),uv=new Float32Array(n*4),sd=new Float32Array(n*4),id=[];for(const s of[0,1])for(let i=0;i<R0;i++)for(let j=0;j<w;j++){const q=s*n+i*w+j;for(let c=0;c<3;c++){pos[q*3+c]=P[(i*w+j)*3+c];nn[q*3+c]=NN[(i*w+j)*3+c]}uv[q*2]=j/NA;uv[q*2+1]=1-MS[i]/1.02;sd[q*2]=s?-1:1;sd[q*2+1]=i*w+j;if(i<R0-1&&j<NA){const a=q,b=q+1,c=q+w,d=q+w+1;s?id.push(a,b,c,b,d,c):id.push(a,c,b,b,c,d)}}
 const G=new T.BufferGeometry;G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nn,3));G.setAttribute('uv',new T.BufferAttribute(uv,2));G.setAttribute('sd',new T.BufferAttribute(sd,2));G.setIndex(id);G.boundingSphere=new T.Sphere(V(0,.6,0),.8);return{G,VT}})();
const legSkin=(c,w,h)=>{const Y=m=>m/1.02*h,soft=(u,m,a,b,col)=>{for(const o of[-1,0,1]){c.save();c.translate((u+o)*w,Y(m));c.scale(a*w,b/1.02*h);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col})`);g.addColorStop(1,`rgba(${col.replace(/[^,]+$/,'0')})`);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}};
 c.fillStyle='#b68166';c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){c.fillStyle=i%2?'rgba(96,44,24,.045)':'rgba(255,220,190,.04)';c.beginPath();c.arc(hash(i,21)*w,hash(i,22)*h,1+hash(i,23)*5,0,6.3);c.fill()}
 soft(0,.532,.075,.030,'150,70,48,.34');soft(0,.570,.05,.02,'255,214,180,.14');for(const e of[.115,.885])soft(e,.548,.03,.026,'84,40,26,.26');soft(.5,.535,.13,.020,'84,38,26,.42');soft(.42,.50,.02,.04,'92,46,30,.22');soft(.58,.50,.02,.04,'92,46,30,.22');soft(.97,.72,.018,.11,'255,216,184,.20');soft(.5,.69,.018,.06,'92,46,30,.20');soft(.12,.70,.05,.10,'92,46,30,.14');soft(.88,.47,.07,.05,'255,214,180,.12');
 c.strokeStyle='rgba(60,30,18,.20)';c.lineWidth=1;for(let i=0;i<900;i++){const x=hash(i,31)*w,y=Y(.60+hash(i,32)*.2),l=5+hash(i,33)*7;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(hash(i,34)-.5)*4,y+l*.5,x+(hash(i,35)-.5)*7,y+l);c.stroke()}
};
const legT=tex(1024,1024,(c,w,h)=>{const Y=m=>m/1.02*h;legSkin(c,w,h);
 // 車褲與襪子
 c.fillStyle='#17181b';c.fillRect(0,0,w,Y(.395));for(let i=0;i<72;i++){const x=i/72*w;c.fillStyle='rgba(128,132,142,.20)';c.fillRect(x,0,3,Y(.36))}c.fillStyle='#101114';c.fillRect(0,Y(.362),w,Y(.033));c.fillStyle='rgba(70,30,20,.45)';c.fillRect(0,Y(.395),w,3);
 c.fillStyle='#e9eaec';c.fillRect(0,Y(.806),w,h);for(let i=0;i<110;i++){c.fillStyle='rgba(120,124,132,.16)';c.fillRect(i/110*w,Y(.812),3,h)}c.fillStyle='rgba(120,124,132,.22)';c.fillRect(0,Y(.832),w,2);c.fillStyle='rgba(70,34,22,.35)';c.fillRect(0,Y(.803),w,3)});
// 三鐵褲、V 字織紋壓縮腿套、白襪黑條
const legT2=tex(2048,2048,(c,w,h)=>{const Y=m=>m/1.02*h;c.save();c.scale(2,2);legSkin(c,w/2,h/2);c.restore();
 c.fillStyle='#17181c';c.fillRect(0,0,w,Y(.395));for(let i=0;i<9000;i++){c.fillStyle=i%2?'rgba(255,255,255,.022)':'rgba(0,0,0,.10)';c.fillRect(hash(i,41)*w,hash(i,42)*Y(.395),2+hash(i,43)*7,2)}
 const seam=(f,a,b)=>{for(const[l,o]of[[9,'rgba(0,0,0,.42)'],[2.5,'rgba(120,124,136,.34)']]){c.strokeStyle=o;c.lineWidth=l;c.beginPath();for(let i=0;i<=60;i++){const[u,m]=f(a+(b-a)*i/60);i?c.lineTo(u*w,Y(m)):c.moveTo(u*w,Y(m))}c.stroke()}};
 seam(t=>[t,.340+.004*Math.sin(t*6.283)],0,1);seam(t=>[.335+.03*Math.sin(t*3),.1+t*.24],0,1);seam(t=>[.90-.05*t,.1+t*.24],0,1);seam(t=>[.06+.05*Math.sin(t*2.6),.1+t*.24],0,1);
 c.fillStyle='rgba(6,6,8,.5)';c.fillRect(0,Y(.386),w,Y(.009));c.fillStyle='rgba(70,30,20,.5)';c.fillRect(0,Y(.395),w,5);
 // 腿套
 const a=.604,b=.897;c.fillStyle='#14151a';c.fillRect(0,Y(a),w,Y(b-a));const zig=22,A=.0062;for(let m=.652;m<.868;m+=.0050){c.strokeStyle=`rgba(116,112,122,${.30+.16*Math.sin(m*46)})`;c.lineWidth=2.6;c.beginPath();for(let i=0;i<=zig*2;i++){const x=i/(zig*2)*w,y=Y(m+(i%2?A:0));i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
 for(let i=0;i<220;i++){c.fillStyle='rgba(150,150,165,.07)';c.fillRect(i/220*w,Y(a),3,Y(.044));c.fillRect(i/220*w,Y(.872),3,Y(.025))}c.fillStyle='rgba(44,52,78,.55)';c.fillRect(0,Y(a),w,Y(.044));c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,Y(.648),w,3);c.fillRect(0,Y(.870),w,3);c.fillStyle='rgba(150,155,170,.35)';c.fillRect(0,Y(a),w,4);c.fillStyle='rgba(60,28,18,.45)';c.fillRect(0,Y(a)-7,w,7);
 // 襪子
 c.fillStyle='#eceded';c.fillRect(0,Y(b),w,h);for(let i=0;i<150;i++){c.fillStyle='rgba(110,114,124,.17)';c.fillRect(i/150*w,Y(b),5,h)}c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,Y(b),w,8);c.fillStyle='#22242a';for(const m of[.910,.921,.932])c.fillRect(0,Y(m),w,Y(.0045))});legT2.wrapT=T.ClampToEdgeWrapping;
legT.wrapT=T.ClampToEdgeWrapping;
const uPh={value:0},VA=`uniform float uSk;varying float vS;attribute vec2 sd;uniform highp sampler2D uVT;uniform float uPh;vec3 va(float o){float f=fract(uPh+(sd.x<0.?.5:0.))*${FRM}.,i=floor(f);int q=int(sd.y+.5),a=int(i),b=a+1>=${FRM}?0:a+1;vec3 r=mix(texelFetch(uVT,ivec2(q,a*2+int(o)),0).xyz,texelFetch(uVT,ivec2(q,b*2+int(o)),0).xyz,f-i);r.x*=sd.x;return r;}\n`;
const legM=flesh(S(0xffffff,.55,0,{map:legT,envMapIntensity:.4}),'leg',{v:VA,f:'varying float vS;uniform sampler2D uL2;\n',fb:`{float m=(1.-vMapUv.y)*1.02;vec4 a=uSk<.5?texture2D(map,vMapUv):texture2D(uL2,vMapUv);diffuseColor*=a;sk=step(.395,m)*step(m,mix(.806,.603,uSk));vec2 q=vec2(vS>0.?(.338-m)/.165:(m-.173)/.165,.5-(vMapUv.x-.215)/.105);if(uSk>.5&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.68,.72),texture2D(uTx,q).a);}`,r:'roughnessFactor=mix(.80,.50,sk);'}),lb0=legM.onBeforeCompile;legM.onBeforeCompile=s=>{s.uniforms.uVT={value:legG.VT};s.uniforms.uPh=uPh;s.uniforms.uL2={value:legT2};lb0(s);s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=va(1.);').replace('#include <begin_vertex>','vS=sd.x;float mm=(1.-uv.y)*1.02;vec3 transformed=va(0.)+objectNormal*uSk*.0019*smoothstep(.602,.606,mm)*(1.-smoothstep(.800,.812,mm));')};
const txC=document.createElement('canvas');txC.width=1024;txC.height=256;uTx.value=new T.CanvasTexture(txC);uTx.value.anisotropy=8;
const thigh=t=>{const x=txC.getContext('2d');x.clearRect(0,0,1024,256);t=(t||'').trim();if(t){x.fillStyle='#fff';x.textAlign='center';x.font=`700 italic 170px ${F}`;const q=x.measureText(t),u=q.actualBoundingBoxAscent,d=Math.max(0,q.actualBoundingBoxDescent),z=Math.min(236/(u+d),980/q.width);x.save();x.translate(512,128);x.scale(z,z);x.fillText(t,0,(u-d)/2);x.restore()}uTx.value.needsUpdate=true};
const legO=new T.Mesh(legG.G,legM);legO.castShadow=legO.receiveShadow=true;{const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.onBeforeCompile=s=>{s.uniforms.uVT={value:legG.VT};s.uniforms.uPh=uPh;s.uniforms.uSk=uSk;s.vertexShader=VA+s.vertexShader.replace('#include <begin_vertex>','vS=sd.x;vec3 transformed=va(0.);')};m.customProgramCacheKey=()=>'me-legd';legO.customDepthMaterial=m}g.add(legO);
const watch=new T.Group;{const c=V(.0655,1.008,.598),ax=V(-.010,-.003,.055).normalize(),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),ax),L=[],p=(a,m)=>L.push([a.applyQuaternion(q).translate(c.x,c.y,c.z),m]),st=S(0x15171b,.7),bz=S(0x3a3d42,.32,.8,{envMapIntensity:.8}),gl=S(0x07090d,.08,0,{envMapIntensity:1});p(new T.TorusGeometry(.0262,.0032,8,40).scale(1.06,.90,2.6),st);const d=(r,h,y,m)=>p(new T.CylinderGeometry(r,r*1.03,h,36).rotateZ(-.35).translate(Math.sin(.35)*y,Math.cos(.35)*y,0),m);d(.0205,.0085,.0265,st);d(.0195,.0030,.0318,bz);d(.0168,.0012,.0336,gl);p(new T.CylinderGeometry(.0026,.0026,.006,10).rotateZ(Math.PI/2-.35).translate(.0288,.0172,0),bz);bake(L,watch)}watch.visible=false;up.add(watch);
// 換造型：0 車衣、1 三鐵服
g.userData.skin=(n,bin)=>{if(n&&!bodyG[1]){const q=parse(bin);bodyG[1]=['body','body_l'].map(k=>blob(k,true,q))}uSk.value=n;g.userData.lens(n);bodyO.forEach((o,i)=>o.geometry=bodyG[n][i]);watch.visible=!!n};g.userData.thigh=t=>thigh(t);
const pedG=[[at(rbox(.062,.014,.09,.005),0,-.028,.055),blk],[new T.CylinderGeometry(.0065,.0065,.07,10).rotateZ(Math.PI/2).translate(0,-.028,.055),steel]];
const legs=[1,-1].map(x=>{const ft=new T.Group;bake(pedG.map(([a,b])=>[a.clone(),b]),ft);for(const s of solid('shoe',false,shoeM,ft))if(x<0){const p=s.geometry.attributes.position,q=s.geometry.attributes.normal,I=s.geometry.index.array;for(let i=0;i<p.count;i++){p.array[i*3]*=-1;q.array[i*4]*=-1}for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}}g.add(ft);return{x,ft}});
let ph=1.1,t=0;
g.userData.anim=(dt,rpm,sp)=>{ph=(ph+rpm/60*6.28318*dt)%6.28318;t+=dt;for(const w of wheels)w.rotation.x=(w.rotation.x+sp*dt/R)%6.28318;crank.rotation.x=ph+Math.PI;
 up.position.y=Math.sin(ph*2)*.0016;up.rotation.z=Math.sin(ph)*.007;head.rotation.y=Math.sin(t*.31)*.05;head.rotation.x=.25+Math.sin(t*.23)*.02;
 uPh.value=ph/6.28318;for(const l of legs){const p=pose(ph+(l.x>0?0:Math.PI)),c=Math.cos(p.an),n=Math.sin(p.an);l.ft.position.set(.108*l.x,p.py+.028*c+.055*n,p.pz-.055*c+.028*n);l.ft.rotation.x=p.an}};
g.userData.anim(0,0,0);return g};
