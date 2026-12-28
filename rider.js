// 騎士與三鐵車，本地座標 +z 為前方
const makeRider=(jer,bike,helmet)=>{
const T=THREE,g=new T.Group,L=c=>new T.MeshLambertMaterial({color:c}),mk=L(0x17191c),fr=L(bike),je=L(jer),sh=L(0x15242e),sk=L(0xc98f68),he=L(helmet),wh=L(0xf4f4f2),UP=new T.Vector3(0,1,0),v=(x,y,z)=>new T.Vector3(x,y,z),d=new T.Vector3;
const add=(ge,m)=>{const o=new T.Mesh(ge,m);o.castShadow=true;g.add(o);return o},cy=(a,b,n=10)=>new T.CylinderGeometry(a,b,1,n);
const put=(o,a,b)=>{d.subVectors(b,a);const l=d.length();o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.multiplyScalar(1/l));o.scale.set(o.userData.w||1,l,1);return o};
const tube=(a,b,r1,r2,m,flat)=>{const o=add(cy(r2,r1),m);if(flat)o.userData.w=flat;return put(o,a,b)};
const ball=(p,r,m)=>{const o=add(new T.SphereGeometry(r,12,9),m);o.position.copy(p);return o};
// 車
const wheels=[[-.42,1],[.59,0]].map(([z,disc])=>{const w=new T.Group;w.position.set(0,.34,z);const a=(ge,m)=>{const o=new T.Mesh(ge,m);o.castShadow=true;w.add(o)};a(new T.TorusGeometry(.325,.016,7,32).rotateY(Math.PI/2),mk);a(new T.TorusGeometry(.29,.026,6,32).rotateY(Math.PI/2),L(0x24282c));if(disc)a(new T.CylinderGeometry(.29,.29,.022,28).rotateZ(Math.PI/2),L(0x2b3035));else for(let i=0;i<8;i++){const s=new T.Mesh(new T.BoxGeometry(.004,.56,.005),wh);s.rotation.x=i*Math.PI/8;w.add(s)}const dec=new T.Mesh(new T.BoxGeometry(.03,.05,.16),fr);dec.position.y=.2;w.add(dec);g.add(w);return w});
const BB=v(0,.27,0),ST=v(0,.86,-.17),HT=v(0,.86,.45),HB=v(0,.74,.49);
tube(BB,ST,.03,.024,fr,.6);tube(BB,HB,.036,.036,fr,.6);tube(v(0,.78,-.15),HT,.026,.028,fr,.6);tube(HB,HT,.032,.03,fr);
for(const x of[-.05,.05]){tube(v(x,.34,-.42),v(x*.4,.29,-.03),.012,.016,fr);tube(v(x,.34,-.42),v(x*.3,.72,-.14),.009,.012,fr);tube(v(x,.34,.59),v(x*.7,.74,.49),.012,.018,fr)}
tube(ST,v(0,.95,-.19),.016,.016,mk);const sad=add(new T.BoxGeometry(.13,.045,.27),mk);sad.position.set(0,.965,-.17);
tube(v(-.2,.86,.52),v(.2,.86,.52),.016,.016,mk);for(const x of[-.2,.2])tube(v(x,.86,.5),v(x,.85,.62),.016,.014,mk);for(const x of[-.06,.06])tube(v(x,.92,.48),v(x,1.0,.83),.013,.013,mk);
const btl=tube(v(0,.90,-.36),v(0,1.08,-.40),.036,.036,wh);
// 身體
const hip=v(0,1.02,-.13),sho=v(0,1.27,.36);tube(v(0,1.0,-.15),v(0,1.17,.13),.135,.148,je,1.12);tube(v(0,1.15,.10),v(0,1.29,.36),.148,.125,je,1.28);ball(v(0,1.0,-.15),.142,sh);ball(v(0,1.275,.35),.13,je).scale.set(1.35,.95,1);
const wb=tube(v(0,1.09,-.03),v(0,1.115,.03),.147,.15,wh,1.13);tube(v(0,1.3,.4),v(0,1.37,.5),.05,.05,sk);const hd=ball(v(0,1.41,.53),.095,sk);const hl=ball(v(0,1.45,.505),.12,he);hl.scale.set(.88,.86,1.35);hl.rotation.x=.28;
for(const x of[-1,1]){const s=v(.165*x,1.26,.37),e=v(.13*x,.955,.47),h=v(.055*x,1.02,.80);ball(s,.062,je);tube(s,v(.15*x,1.13,.41),.056,.05,je);tube(v(.15*x,1.13,.41),e,.043,.038,sk);tube(e,h,.038,.03,sk);ball(h,.04,mk)}
const sc=document.createElement('canvas');sc.width=sc.height=64;const sx=sc.getContext('2d'),gr=sx.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(10,14,20,.6)');gr.addColorStop(1,'rgba(10,14,20,0)');sx.fillStyle=gr;sx.fillRect(0,0,64,64);const ct=new T.Mesh(new T.PlaneGeometry(.42,1.85).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));ct.position.set(-.04,.012,.08);g.add(ct);
const legs=[1,-1].map(x=>({x,th:add(cy(.055,.082),sk),sr:add(cy(.07,.088),sh),shn:add(cy(.036,.052),sk),sok:add(cy(.036,.04),wh),kn:ball(v(0,0,0),.056,sk),ft:add(new T.BoxGeometry(.085,.07,.25),wh),cr:add(new T.BoxGeometry(.018,1,.026),mk)}));
const ring=add(new T.CylinderGeometry(.1,.1,.008,24).rotateZ(Math.PI/2),mk);ring.position.set(.055,.27,0);
const P=v(0,0,0),A=v(0,0,0),K=v(0,0,0),H=v(0,0,0),t1=v(0,0,0),t2=v(0,0,0);let ph=Math.random()*6;
g.userData.anim=(dt,rpm,sp)=>{ph+=rpm/60*6.28318*dt;for(const w of wheels)w.rotation.x+=sp*dt/.34;
 for(const l of legs){const a=ph+(l.x>0?0:Math.PI),X=.11*l.x;P.set(X,.27+Math.cos(a)*.17,Math.sin(a)*.17);A.set(X*.95,P.y+.085,P.z-.10);H.set(.085*l.x,1.0,-.13);const dy=A.y-H.y,dz=A.z-H.z,D=Math.min(Math.hypot(dy,dz),.875),a1=.445,a2=.44,k=(a1*a1-a2*a2+D*D)/(2*D),h=Math.sqrt(Math.max(a1*a1-k*k,0)),uy=dy/D,uz=dz/D;K.set(X*.98,H.y+uy*k-uz*h*-1,H.z+uz*k-uy*h);
  if(K.z<H.z)K.set(K.x,H.y+uy*k-uz*h,H.z+uz*k+uy*h);
  put(l.th,H,K);t1.lerpVectors(H,K,.62);put(l.sr,H,t1);t2.lerpVectors(K,A,.78);put(l.shn,K,t2);put(l.sok,t2,A);l.kn.position.copy(K);l.ft.position.set(X,P.y+.045,P.z+.01);l.ft.rotation.x=.12+.16*Math.sin(a);t1.set(.07*l.x,.27,0);t2.set(.07*l.x,P.y,P.z);put(l.cr,t1,t2)}};
const dyn=new Set(legs.flatMap(l=>[l.th,l.sr,l.shn,l.sok,l.kn,l.ft,l.cr])),fuse=(p,keep)=>{const L=[];for(const o of[...p.children])if(o.isMesh&&!keep.has(o)&&o!==ct){o.updateMatrix();L.push([o.geometry.clone().applyMatrix4(o.matrix),o.material.color.getHex(),1]);p.remove(o)}const m=new T.Mesh(W.merge(L),W.mV);m.castShadow=true;p.add(m)};fuse(g,dyn);for(const w of wheels)fuse(w,new Set);
g.userData.anim(0,0,0);return g};
