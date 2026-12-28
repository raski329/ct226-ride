// 畫面後製：遮蔽、光暈、光束、空氣感、景深、調色、銳化。重的部分都在小圖上算，再依深度放大
const makeFx=(ren,SUN)=>{
const T=THREE,q=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))),sc=new T.Scene,cm=new T.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;sc.add(q);
const VS='out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',U={tC:{value:null},tD:{value:null},tH:{value:null},tA:{value:null},tB:{value:null},tG:{value:null},tF:{value:null},nf:{value:new T.Vector2},P:{value:new T.Vector4},px:{value:new T.Vector2},src:{value:new T.Vector2},tS:{value:null},sun:{value:new T.Vector4},sd:{value:new T.Vector3},foc:{value:0},dir:{value:new T.Vector2},hs:{value:1}};
const mk=(f,df={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,defines:df,vertexShader:VS,fragmentShader:'precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;uniform sampler2D tC,tD,tH,tA,tB,tG,tF,tS;uniform vec2 nf,px,src,dir;uniform vec4 P,sun;uniform vec3 sd;uniform float foc,hs;float lz(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}\n'+f,depthTest:false,depthWrite:false});
// 小深度圖：取 2×2 中最近與次近，保留細物
const mDep=mk('void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2;ivec2 k=ivec2(gl_FragCoord.xy)&1;float a=texelFetch(tD,p+k.yx,0).r;o=vec4(lz(a),0.,0.,1.);}');
const AO=`vec3 vp(vec2 c,float d){return vec3((c.x*2.-1.+P.z)*P.x,(c.y*2.-1.+P.w)*P.y,-1.)*d;}
float D(ivec2 p){return texelFetch(tH,clamp(p,ivec2(0),ivec2(src)-1),0).r;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);float d=D(p);if(d>170.){o=vec4(1.,d,0.,1.);return;}
 float l=D(p-ivec2(1,0)),r=D(p+ivec2(1,0)),b=D(p-ivec2(0,1)),t=D(p+ivec2(0,1));vec2 q=1./src;vec3 c=vp(u,d);
 vec3 dx=abs(r-d)<abs(d-l)?vp(u+vec2(q.x,0.),r)-c:c-vp(u-vec2(q.x,0.),l),dy=abs(t-d)<abs(d-b)?vp(u+vec2(0.,q.y),t)-c:c-vp(u-vec2(0.,q.y),b);vec3 n=normalize(cross(dx,dy));
 float R=mix(.42,1.5,smoothstep(8.,60.,d)),rp=min(R/(d*P.y)*src.y*.5,src.y*.11);if(rp<1.5){o=vec4(1.,d,0.,1.);return;}
#ifdef REF
 float ph=0.;
#else
 float ph=fract(52.9829189*fract(dot(floor(mod(gl_FragCoord.xy,4.)),vec2(.06711056,.00583715))*37.))*6.28318;
#endif
 float s=0.;for(int i=0;i<N;i++){float a=(float(i)+.5)/float(N),h=ph+a*6.28318*TN;vec2 of=vec2(cos(h),sin(h))*rp*a;ivec2 k=p+ivec2(round(of));float e=D(k);vec3 v=vp((vec2(k)+.5)/src,e)-c;float vv=dot(v,v),vn=dot(v,n);float f=max(R*R-vv,0.)/(R*R);s+=f*f*max((vn-.012*sqrt(d)-.004*d)/(sqrt(vv)+.02),0.);}
 float ao=max(0.,1.-s*3.1/float(N));o=vec4(mix(ao,1.,smoothstep(90.,170.,d)),d,0.,1.);}`;
const mAO=mk(AO,{N:7,TN:'2.'});
const mBl=mk(`void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(src)-1;vec2 c=texelFetch(tA,p,0).rg;if(c.g>170.){o=vec4(1.,c.g,0.,1.);return;}float s=0.,w=0.;for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){vec2 e=texelFetch(tA,clamp(p+ivec2(i,j),ivec2(0),m),0).rg;float k=max(0.,1.-abs(e.g-c.g)/(.05+.035*c.g))+1e-4;s+=e.r*k;w+=k;}o=vec4(s/w,c.g,0.,1.);}`);
// 逐層縮小、再逐層放大：得到很寬的柔光，成本只有幾十分之一
const mDn=mk('void main(){vec2 h=.5/src;o=(textureLod(tS,u+h*vec2(1,1),0.)+textureLod(tS,u-h*vec2(1,1),0.)+textureLod(tS,u+h*vec2(1,-1),0.)+textureLod(tS,u-h*vec2(1,-1),0.))*.25;}');
const mUp=mk('void main(){vec2 h=.5/src;vec4 s=textureLod(tS,u+vec2(-h.x*2.,0.),0.)+textureLod(tS,u+vec2(h.x*2.,0.),0.)+textureLod(tS,u+vec2(0.,h.y*2.),0.)+textureLod(tS,u+vec2(0.,-h.y*2.),0.);s+=2.*(textureLod(tS,u+vec2(-h.x,h.y),0.)+textureLod(tS,u+h,0.)+textureLod(tS,u+vec2(h.x,-h.y),0.)+textureLod(tS,u-h,0.));o=mix(textureLod(tB,u,0.),s/12.,.62);}');
// 陽光光束：先取天空遮罩，再沿太陽方向模糊兩次（6×6＝36 個取樣）
const mSk=mk('void main(){vec2 a=(u-sun.xy)*vec2(P.y/P.x,1.);vec3 c=textureLod(tC,u,0.).rgb;float d=texture(tH,u).r;o=vec4(vec3(smoothstep(900.,9000.,d)*smoothstep(1.1,.05,length(a))*dot(c,vec3(.3,.6,.1))),1.);}');
const mRay=mk('void main(){vec2 st=(sun.xy-u)*dir.x;float s=0.;for(int i=0;i<NR;i++)s+=textureLod(tS,u+st*float(i),0.).r;o=vec4(vec3(s/float(NR)),1.);}',{NR:6});
const mDof=mk('void main(){float d=texture(tH,u).r;float c=smoothstep(5.5,26.,d);vec3 s=textureLod(tC,u,0.).rgb;s*=s;float w=1.;for(int i=1;i<40;i++){float a=float(i)*2.39996,r=sqrt(float(i)/40.);vec2 k=u+vec2(cos(a),sin(a))*r*foc*max(c,.0)*vec2(src.y/src.x,1.);float e=texture(tH,k).r,m=smoothstep(4.8,9.,e);vec3 t=textureLod(tC,k,0.).rgb;t*=t;float b=m*(1.+3.*smoothstep(.55,1.,t.g));s+=t*b;w+=b;}o=vec4(sqrt(s/w),c);}');
const FIN=`void main(){ivec2 p=ivec2(gl_FragCoord.xy),M=ivec2(src)-1;vec3 c=texelFetch(tC,p,0).rgb;
#if L>0
 float z=texelFetch(tD,p,0).r,d=lz(z);
 // 銳化：只加在有細節的地方，不會產生白邊
 vec3 a=texelFetch(tC,clamp(p+ivec2(1,0),ivec2(0),M),0).rgb,b=texelFetch(tC,clamp(p-ivec2(1,0),ivec2(0),M),0).rgb,e=texelFetch(tC,clamp(p+ivec2(0,1),ivec2(0),M),0).rgb,f=texelFetch(tC,clamp(p-ivec2(0,1),ivec2(0),M),0).rgb;
 float mn=min(c.g,min(min(a.g,b.g),min(e.g,f.g))),mx=max(c.g,max(max(a.g,b.g),max(e.g,f.g))),am=sqrt(clamp(min(mn,1.-mx)/max(mx,1e-3),0.,1.))*-.105;c=clamp((c+(a+b+e+f)*am)/(1.+4.*am),0.,1.);
#ifdef DOF
 {float q=smoothstep(5.5,26.,d);if(q>0.){vec2 h=1.25/vec2(textureSize(tF,0));vec4 g=vec4(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec4 t=texture(tF,u+h*vec2(i,j));float w=(t.a>.01?1.:.001)*(i==0&&j==0?2.:1.);g+=vec4(t.rgb,1.)*w;}c=mix(c,g.rgb/g.a,smoothstep(0.,.30,q));}}
#endif
 c*=c;
#if L>1
 if(d<170.){
#ifdef REF
 float ao=texelFetch(tA,p,0).r;
#else
 vec2 h=u*hs*vec2(textureSize(tA,0))-.5;ivec2 i=ivec2(floor(h));vec2 fr=h-vec2(i);float s=0.,w=0.;for(int k=0;k<4;k++){ivec2 of=ivec2(k&1,k>>1);vec2 g=texelFetch(tA,clamp(i+of,ivec2(0),textureSize(tA,0)-1),0).rg;float bw=mix(1.-fr.x,fr.x,float(of.x))*mix(1.-fr.y,fr.y,float(of.y));float k2=(bw+.02)/(1e-3+abs(g.g-d)/d);s+=g.r*k2;w+=k2;}float ao=s/w;
#endif
 float lit=smoothstep(.25,.8,dot(c,vec3(.3,.6,.1)));c*=mix(mix(vec3(.10,.115,.15),vec3(.34),lit),vec3(1.),ao);}
#endif
 vec3 bl=textureLod(tB,u,0.).rgb;bl*=bl;
 // 空氣感：逆光處遠方染上暖色
 vec3 v=normalize(vec3((u.x*2.-1.+P.z)*P.x,(u.y*2.-1.+P.w)*P.y,-1.));float su=max(dot(v,sd),0.),hz=1.-exp(-min(d,9000.)*.00055);c+=vec3(1.,.80,.52)*pow(su,7.)*hz*.09*step(d,20000.);
#if L>1
 c+=vec3(1.,.86,.62)*textureLod(tG,u,0.).r*sun.z*(.03+.11*(1.-exp(-min(d,9000.)*.006)));
#endif
 // 大範圍明暗對比＋亮部光暈
 float Y=dot(c,vec3(.25,.65,.10)),B=dot(bl,vec3(.25,.65,.10));c*=clamp(1.+.20*(sqrt(Y)-sqrt(B)),.8,1.25);c+=max(bl-.46,0.)*vec3(.30,.27,.22);
 // 調色：暗部偏冷、亮部偏暖，亮部柔和收斂
 c*=1.05;c=c*(1.+c*.12)/(1.+c*.17);Y=dot(c,vec3(.25,.65,.10));c=max(mix(vec3(Y),c,1.10),0.);c*=mix(vec3(.955,.99,1.06),vec3(1.025,1.004,.965),smoothstep(.03,.6,Y));
 c=sqrt(clamp(c,0.,1.));c=mix(c,c*c*(3.-2.*c),.24);
 vec2 g=u-.5;c*=1.-.32*dot(g,g);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
#endif
 o=vec4(c,1.);}`,mFin=mk(FIN,{L:2}),mF1=mk(FIN,{L:1}),mF0=mk(FIN,{L:0}),mF2D=mk(FIN,{L:2,DOF:1});
const HF={type:T.HalfFloatType,format:T.RGFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false},LN={minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};
let main,rt={},W0=0,H0=0;const sz=new T.Vector2,sv=new T.Vector3;
const alloc=(w,h)=>{W0=w;H0=h;main&&(main.depthTexture.dispose(),main.dispose());Object.values(rt).forEach(r=>r.dispose());
 main=new T.WebGLRenderTarget(w,h,{samples:4,minFilter:T.LinearFilter,magFilter:T.LinearFilter,colorSpace:T.SRGBColorSpace});main.texture.internalFormat='RGBA8';main.isXRRenderTarget=true;main.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 const R=(k,o)=>new T.WebGLRenderTarget(Math.max(2,Math.ceil(w/k)),Math.max(2,Math.ceil(h/k)),o);rt={h:R(2,HF),a:R(2,HF),b:R(2,HF),f:R(2,LN),d4:R(4,LN),d8:R(8,LN),d16:R(16,LN),d32:R(32,LN),u16:R(16,LN),u8:R(8,LN),s0:R(8,LN),s1:R(8,LN),s2:R(8,LN)}};
const pass=(m,to,s,src)=>{q.material=m;if(s)U.tS.value=s;if(src)U.src.value.set(src.width,src.height);ren.setRenderTarget(to);ren.render(sc,cm)};
const F={level:2,dof:false,U,mk,AO,FIN,rt:()=>rt,main:()=>main,mFin,pass,
 draw(scene,cam){if(F.off){ren.info.autoReset=true;ren.setRenderTarget(null);ren.render(scene,cam);return}ren.getDrawingBufferSize(sz);if(sz.x!==W0||sz.y!==H0)alloc(sz.x,sz.y);ren.info.autoReset=false;ren.info.reset();ren.setRenderTarget(main);ren.clear();ren.render(scene,cam);F.post(cam);if(F.n<3&&++F.n===3)F.check(scene,cam)},n:0,
 // 開場檢查：特效畫面全黑或出錯，就退回一般畫面
 check(scene,cam){const g=ren.getContext(),p=new Uint8Array(4),lum=()=>{let s=0;for(const[x,y]of[[.5,.9],[.3,.8],[.8,.7],[.5,.2],[.2,.3],[.7,.4]]){g.readPixels(W0*x|0,H0*y|0,1,1,g.RGBA,g.UNSIGNED_BYTE,p);s+=p[0]+p[1]+p[2]}return s/18};while(g.getError());F.post(cam);const e=g.getError(),a=lum();if(e||a<25){F.off=true;console.warn('fx off',e,a);F.draw(scene,cam)}F.seen=[e,a]},
 post(cam){const sh=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;const E=cam.projectionMatrix.elements;U.tC.value=main.texture;U.tD.value=main.depthTexture;U.nf.value.set(cam.near,cam.far);U.P.value.set(1/E[0],1/E[5],E[8],E[9]);U.hs.value=1;const L=F.level;
  if(L>0){sv.copy(SUN).transformDirection(cam.matrixWorldInverse);U.sd.value.copy(sv);
   pass(mDn,rt.d4,main.texture,rt.d4);pass(mDn,rt.d8,rt.d4.texture,rt.d8);pass(mDn,rt.d16,rt.d8.texture,rt.d16);pass(mDn,rt.d32,rt.d16.texture,rt.d32);U.tB.value=rt.d16.texture;pass(mUp,rt.u16,rt.d32.texture,rt.d32);U.tB.value=rt.d8.texture;pass(mUp,rt.u8,rt.u16.texture,rt.d16);U.tB.value=rt.u8.texture}
  if(L>1){pass(mDep,rt.h);U.tH.value=rt.h.texture;pass(mAO,rt.a,null,rt.h);U.tA.value=rt.a.texture;pass(mBl,rt.b,null,rt.h);U.tA.value=rt.b.texture;
   const f=-sv.z,x=(sv.x/f*E[0]-E[8])*.5+.5,y=(sv.y/f*E[5]-E[9])*.5+.5,vis=f>.12?T.MathUtils.smoothstep(f,.12,.5)*(1-T.MathUtils.smoothstep(Math.max(Math.abs(x-.5),Math.abs(y-.5)),.8,1.7)):0;U.sun.value.set(x,y,vis,0);
   if(vis>.01){pass(mSk,rt.s0);U.dir.value.x=.62/36;pass(mRay,rt.s1,rt.s0.texture);U.dir.value.x=.62/6;pass(mRay,rt.s2,rt.s1.texture)}U.tG.value=rt.s2.texture;
   if(F.dof){U.foc.value=.017;pass(mDof,rt.f,null,rt.h);U.tF.value=rt.f.texture}}
  U.src.value.set(W0,H0);pass(L===0?mF0:L===1?mF1:F.dof?mF2D:mFin,null);ren.shadowMap.autoUpdate=sh},
 ok(){const g=ren.getContext();return !!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'))}};
if(!F.ok())F.max=1;if(/[?&]safe/.test(location.search))F.off=true;return F};
