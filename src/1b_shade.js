/* ---------- renderer, shared shader layer, photo-scanned surfaces ---------- */
const canvas=document.getElementById('view');
const R3=new T.WebGLRenderer({canvas,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
if(!R3.capabilities.isWebGL2)throw new Error('this browser has no WebGL 2');
R3.autoClear=false;R3.toneMapping=T.NoToneMapping;R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFSoftShadowMap;
/* LITE: phones, the playtest bot, or the Low setting; High turns it off on a phone or tablet. Chosen once at load because it decides texture sizes and plant counts */
const GFX=store('gfx')||'auto',LITE=!!window.__lite||(window.__bot&&!window.__full)||GFX=='low'||TOUCH&&GFX!='high';
/** Values every material can read. Change .value and the whole scene follows. */
const GU={uFogA:{value:new T.Color(.5,.5,.5)},uFogB:{value:new T.Color(.6,.5,.4)},uFogP:{value:new T.Vector4(.004,.02,0,0)},uSunD:{value:V3(0,1,0)},uNz:{value:null},uGr:{value:null},uTime:{value:0},
  uPit:{value:0},/* grey stone instead of brown */uGrey:{value:0},uVolS:{value:null},uVolL:{value:null},uVolD:{value:null},uVolO:{value:V3(-92,0,-130)},uVolR:{value:V3(1/184,1/8,1/256)},uLamp:{value:1},uAmb:{value:1},uL0:{value:new T.Vector4(0,-99,0,0)},uL0k:{value:0},
  uVMP:{value:new T.Matrix4()},uSnow:{value:.5},uWet:{value:.4},uRain:{value:0},/* height of a sea of clouds, and its picture */uSea:{value:-999},uPuff:{value:null},uWind:{value:V3(1,0,.4)}};
T.Material.prototype.onBeforeCompile=function(s){Object.assign(s.uniforms,GU)};
/** Gives one material extra shader code while keeping the shared values. */
const patch=(m,key,fn)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU);fn(s)};m.customProgramCacheKey=()=>key;return m};
/* ---- changes to three.js shader pieces, so every lit material gets them. STAGE marks materials of a scene of its own (the briefing room): plain lamps, none of the light stored for the base ---- */
const CH=T.ShaderChunk;
/* vRel: position relative to the camera, in world axes. VIEWMODEL things (gun, hands) use their own projection */
CH.fog_pars_vertex='varying vec3 vRel;\n#ifdef VIEWMODEL\nuniform mat4 uVMP;\n#endif\n';
CH.fog_vertex='vRel=transpose(mat3(viewMatrix))*mvPosition.xyz;\n#ifdef VIEWMODEL\ngl_Position=uVMP*mvPosition;\n#endif\n';
/* fog thins with height and takes its colour from the sky, warmer towards the sun */
const FOG_GLSL=`uniform vec3 uFogA,uFogB,uSunD;uniform vec4 uFogP;
vec3 fogTint(vec3 v){float s=max(dot(v,uSunD),0.);return mix(uFogA,uFogB,s*s*(.35+.65*s*s*s*s));}
float fogAmt(vec3 rel,float eyeY){float d=length(rel),k=rel.y*uFogP.y,o=uFogP.x*exp(-uFogP.y*max(eyeY-uFogP.z,0.))*(abs(k)<1e-3?d:d*(1.-exp(-k))/k);return 1.-exp(-o);}\n`;
CH.fog_pars_fragment='varying vec3 vRel;uniform sampler2D uNz;uniform float uTime;\n'+FOG_GLSL;
CH.fog_fragment=`#ifdef USE_FOG
{float ff=fogAmt(vRel,cameraPosition.y);
#ifdef ADDFOG
gl_FragColor.rgb*=1.-ff;
#else
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogTint(normalize(vRel)),ff);
#endif
}
#endif`;
CH.alphatest_fragment=`#ifdef USE_ALPHATEST
#ifdef SOFT_EDGE
diffuseColor.a=clamp((diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),1e-4)+.5,0.,1.);if(diffuseColor.a<=0.)discard;
#else
if(diffuseColor.a<alphaTest)discard;
#endif
#endif`;
/* three.js r160 makes every non-transparent material fully solid; leaves and fences need their soft edges */
if(!CH.opaque_fragment.includes('#ifdef OPAQUE'))throw new Error('three.js alpha code changed');CH.opaque_fragment=CH.opaque_fragment.replace('#ifdef OPAQUE','#if defined( OPAQUE ) && !defined( SOFT_EDGE )');
/* the light volume: S = 1 m cells, lamp bounce in rgb and how much sky is visible in a. L = half metre cells, direct lamp light, a = share from outdoor lamps. D = where that light comes from */
CH.lights_pars_begin=`uniform highp sampler3D uVolS,uVolL,uVolD;uniform vec3 uVolO,uVolR;uniform float uLamp,uAmb,uL0k;uniform vec4 uL0;

#ifdef STAGE
vec4 volS(vec3 p){return vec4(0.,0.,0.,1.);}
#else
/* above the volume there is always open sky */vec4 volS(vec3 p){vec4 v=texture(uVolS,(p-uVolO)*uVolR);v.a=mix(v.a,1.,smoothstep(7.3,8.4,p.y));return v;}
#endif
`+CH.lights_pars_begin;
{const a=CH.lights_fragment_begin,i=a.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),j=a.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'),spot='getSpotLightInfo( spotLight, geometryPosition, directLight );';if(i<0||j<0||!a.includes(spot))throw new Error('three.js lighting code changed');
CH.lights_fragment_begin=`vec3 wPos=vRel+cameraPosition,wNg=inverseTransformDirection(nonPerturbedNormal,viewMatrix);
#ifdef VIEWMODEL
vec4 vS=volS(cameraPosition);vec3 vq=(cameraPosition-uVolO)*uVolR;
#else
vec4 vS=volS(wPos+wNg*(.55+.45*max(wNg.y,0.)));vec3 vq=(wPos+wNg*.42-uVolO)*uVolR;
#endif
float gSky=vS.a;
#ifdef STAGE
vec4 vL=vec4(0.);vec3 vD=vec3(0.);float gLk=0.;
#else
vec4 vL=texture(uVolL,vq);vec3 vD=texture(uVolD,vq).xyz*2.-1.;float gLk=mix(1.,uLamp,vL.a);
#endif
`+a.slice(0,i)
+`#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
getDirectionalLightInfo(directionalLights[0],directLight);
#ifdef SELFSH
directLight.color*=gSelf;
#endif
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
if(receiveShadow){vec2 se=abs(vDirectionalShadowCoord[0].xy-.5);float sk=smoothstep(.43,.49,max(se.x,se.y)),sh=1.;
if(sk<1.)sh=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
#if NUM_DIR_LIGHT_SHADOWS > 1
if(sk>0.)sh=mix(sh,getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]),sk);
#endif
directLight.color*=sh;}
#endif
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#ifdef LEAFY
reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*vec3(.9,1.,.5)*pow(saturate(dot(geometryViewDir,-directLight.direction)),3.)*.35;
#endif
#endif
vec3 gLamp=vL.rgb*vL.rgb*16.*gLk;float gLen=length(vD);
#if NUM_SPOT_LIGHT_SHADOWS > 0 && defined( USE_SHADOWMAP )
/* the nearest lamp casts real shadows: remove its share of the stored light where something is in the way */
if(uL0k>0.&&receiveShadow&&gLamp.r+gLamp.g>.002){vec3 ld=uL0.xyz-wPos;float d2=dot(ld,ld);if(d2<196.){float s0=getShadow(spotShadowMap[0],spotLightShadows[0].shadowMapSize,spotLightShadows[0].shadowBias,spotLightShadows[0].shadowRadius,vSpotLightCoord[0]);float part=clamp(uL0.w/(d2+.3)/max(max(gLamp.r,gLamp.g),1e-3),0.,1.)*smoothstep(196.,120.,d2)*uL0k;gLamp*=1.-part*(1.-s0)*.92;}}
#endif
#if defined( RE_Direct )
if(gLen>.02&&gLamp.r+gLamp.g>.002){directLight.color=gLamp*min(gLen*1.15,1.);directLight.direction=normalize((viewMatrix*vec4(vD,0.)).xyz);directLight.visible=true;RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
#endif\n`+a.slice(j);
CH.lights_fragment_begin=CH.lights_fragment_begin.replace(spot,spot+'\n#if UNROLLED_LOOP_INDEX == 0 && !defined( STAGE )\ndirectLight.color=vec3(0.);directLight.visible=false;\n#endif');
/* a lamp that is off, or that does not reach this spot, costs next to nothing */const re=/(RE_Direct\( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight \);)/g,k=CH.lights_fragment_begin.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),top=CH.lights_fragment_begin.slice(0,k);if((top.match(re)||[]).length!=2)throw new Error('three.js lighting code changed');CH.lights_fragment_begin=top.replace(re,'if ( directLight.visible ) $1')+CH.lights_fragment_begin.slice(k)}
CH.lights_fragment_maps=`#if defined( RE_IndirectDiffuse )
irradiance+=(vS.rgb*vS.rgb*4.*gLk+gLamp*(1.-min(gLen*1.15,1.))*.6+vec3(.010,.011,.013))*(.75+.25*wNg.y);
#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
iblIrradiance+=getIBLIrradiance(geometryNormal)*uAmb*gSky;
#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*uAmb*gSky*gSky+(vS.rgb*vS.rgb*4.*gLk+gLamp*.14+vec3(.012,.013,.015))*(.55+.45*reflect(-geometryViewDir,geometryNormal).y)*RECIPROCAL_PI*1.4;
#endif`;
/* ---- shared noise picture ---- */
GU.uNz.value=(()=>{const d=new Uint8Array(NS*NS*4);for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const i=y*NS+x;d[i*4]=NZ[i]*255;d[i*4+1]=NZ[((y+71)&255)*NS+((x*3+13)&255)]*255;d[i*4+2]=NZ[((y*5+9)&255)*NS+((x*5+101)&255)]*255;d[i*4+3]=255}const t=new T.DataTexture(d,NS,NS);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
/* fine grain with four unrelated channels, for plastic, metal and cloth seen up close */
GU.uGr.value=(()=>{const n=128,d=new Uint8Array(n*n*4);for(let c=0;c<4;c++){const a=new Float32Array(n*n).map(rnd),at=(x,y)=>a[(y&127)*n+(x&127)];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=.30*at(x,y)+.16*(at(x+1,y)+at(x-1,y)+at(x,y+1)+at(x,y-1))+.015*(at(x+1,y+1)+at(x-1,y-1)+at(x+1,y-1)+at(x-1,y+1));d[(y*n+x)*4+c]=255*clamp(.5+(v-.5)*1.9,0,1)}}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
/* ---- photo-scanned surfaces, all in two texture arrays so one material can draw the whole base ---- */
const SURFACE_NAMES=['concrete','slab','metal','brick','wood','asphalt','floor','plaster','paint','grass','forest','mud','gravel','snow','rock','cloth','bark'],LAYER=Object.fromEntries(SURFACE_NAMES.map((n,i)=>[n,i]));
await loading('Reading surfaces',.05);
const SURF_PX=LITE?512:1024;
async function surfArray(suffix,srgb){const L=await Promise.all(SURFACE_NAMES.map(n=>filePic(`surf/${n}_${suffix}.webp`,{size:SURF_PX}))),gl=R3.getContext(),t=gl.createTexture(),n=L.length;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(SURF_PX)+1,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,SURF_PX,SURF_PX,n);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  L.forEach((b,i)=>{gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,SURF_PX,SURF_PX,1,gl.RGBA,gl.UNSIGNED_BYTE,b);b.close?.()});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,a,b);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,LITE?2:8);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,null);R3.resetState();const w=new T.DataArrayTexture(null,1,1,1);w.version=0;const pr=R3.properties.get(w);pr.__webglTexture=t;pr.__webglInit=true;return w}
GU.uSurfC={value:await surfArray('c',true)};await loading('Reading surfaces',.14);GU.uSurfN={value:await surfArray('n',false)};
/* rings where drops hit water. t: seconds. Gives a slope */
const RIPPLE_GLSL=`vec2 ripple(vec2 p,float t){vec2 s=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?5.2:8.3)+float(k)*3.7,c=floor(q),f=fract(q)-.5;vec2 h=fract(sin(vec2(dot(c,vec2(12.9,78.2)),dot(c,vec2(39.3,11.1))))*43758.5);float x=fract(t*(1.1+h.x*.7)+h.y);vec2 d=f-(h-.5)*.45;float r=length(d),w=sin((r-x*.42)*46.)*smoothstep(.10,.0,abs(r-x*.42))*(1.-x);s+=d/max(r,.01)*w;}return s;}\n`;
const SURF_GLSL=`uniform highp sampler2DArray uSurfC,uSurfN;uniform float uSnow,uWet,uRain;
mat3 uvFrame(vec3 eye,vec3 N,vec2 uv){vec3 q0=dFdx(eye),q1=dFdy(eye);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,N),b=cross(N,q0),Tn=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(Tn,Tn),dot(B,B)),k=d==0.?0.:inversesqrt(d);return mat3(Tn*k,B*k,N);}
vec3 unpackN(vec2 c,float s){vec2 n=(c*2.-1.)*s;return vec3(n,sqrt(max(1.-dot(n,n),.04)));}\n`;
/* how each material name in the layout maps to a surface: m = metres per tile, paint = the colour is the paint, the picture only adds wear */
const MATS={concrete:{s:'concrete',m:3},slab:{s:'slab',m:2},metal:{s:'metal',m:1.8,me:.35},brick:{s:'brick',m:1.5},wood:{s:'wood',m:1.8},asphalt:{s:'asphalt',m:3},floor:{s:'floor',m:3},plaster:{s:'plaster',m:2.4},plain:{s:'paint',m:2,paint:1},steel:{s:'paint',m:1.4,paint:1,me:.25},cloth:{s:'cloth',m:.5,paint:1},rock:{s:'rock',m:2.7},ground:{s:'mud',m:1.3},gravel:{s:'gravel',m:2},bark:{s:'bark',m:1}};
const SURFM=patch(new T.MeshStandardMaterial({vertexColors:true,shadowSide:T.FrontSide}),'surf',s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aS;varying vec2 vUvS;varying vec3 vWN;flat varying vec4 vS4;').replace('#include <begin_vertex>','#include <begin_vertex>\nvUvS=uv;vS4=aS*255.;vWN=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vUvS;varying vec3 vWN;flat varying vec4 vS4;').replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n'+SURF_GLSL)
   .replace('#include <map_fragment>',`vec3 wp=vRel+cameraPosition,wn=normalize(vWN);vec3 tC=texture(uSurfC,vec3(vUvS,vS4.x)).rgb,tFar=textureLod(uSurfC,vec3(.5,.5,vS4.x),12.).rgb,tN=texture(uSurfN,vec3(vUvS,vS4.x)).xyz;float isP=step(.5,mod(vS4.y,2.)),isV=1.-smoothstep(.2,.6,abs(wn.y)),dirty=vS4.z/255.;
    vec4 nA=texture2D(uNz,wp.xz*.023+wp.y*.019),nB=texture2D(uNz,vec2((wp.x+wp.z)*.105,wp.y*.021)),nC=texture2D(uNz,vec2(wp.x+wp.z*1.3,wp.y*1.1)*.21);`)
   /* bare concrete: soften the darkest blotches so the repeat does not show */
   .replace('#include <color_fragment>',`if(vS4.x<.5)tC=mix(max(tC,tFar*.55),tFar,.15);else if(vS4.x==7.){/* rooms: painted green below, whitewashed above, a dark line between */float e=wp.y+(nC.g-.5)*.012,lo=smoothstep(1.315,1.30,e);tC=mix(tC,tFar*vec3(.42,.52,.46)*(.72+.42*dot(tC,vec3(.3333))/max(dot(tFar,vec3(.3333)),.01)),lo*.93);tC*=1.-.75*smoothstep(1.285,1.295,e)*smoothstep(1.335,1.325,e);}vec3 tint=vColor.rgb*vColor.rgb*2.;diffuseColor.rgb=mix(tC*tint,tint*.85*clamp(dot(tC,vec3(.3333))/max(dot(tFar,vec3(.3333)),.01),.25,1.9),isP)*(.72+.56*nA.r);
    float streak=smoothstep(.50,.74,nB.r)*isV*dirty;diffuseColor.rgb*=1.-.26*streak;
    float foot=(1.-smoothstep(.05,.35+1.3*nC.r,wp.y))*isV*dirty;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.050,.041,.031)*(.55+nC.g),foot*.62);
    float rgh=clamp(tN.z,.05,1.);rgh=mix(rgh,.95,foot*.6);rgh=mix(rgh,rgh*.72,streak*.6);
#ifdef WET
    {/* sets of the film where it rains: dark and shiny, most of all where water can lie */float up=smoothstep(.2,.85,wn.y),run=smoothstep(.45,.7,nB.g);diffuseColor.rgb*=mix(.74-.16*run*isV,.50,up);rgh=mix(rgh,mix(.36-.12*run,.10+.22*nC.r,up),.80);}
#endif`)
   .replace('#include <roughnessmap_fragment>',`float skyS=volS(wp+vec3(0.,.7,0.)).a;float drift=texture2D(uNz,wp.xz*.085).r*.62+texture2D(uNz,wp.xz*.43).g*.38;float sn=vS4.w/255.*smoothstep(.72,.93,wn.y)*smoothstep(.62,.92,skyS)*smoothstep(-.05,.07,drift-(1.-uSnow)*.62-.12);
    if(sn>0.){vec3 sc=texture(uSurfC,vec3(wp.xz*.5,${LAYER.snow}.)).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,.55+sc*1.2,sn);rgh=mix(rgh,.82,sn);}
#ifndef WET
    if(uRain>0.){float up=smoothstep(.2,.85,wn.y),run=smoothstep(.45,.7,nB.g),w=uRain*smoothstep(.35,.8,skyS);diffuseColor.rgb*=mix(1.,mix(.72-.16*run*isV,.52,up),w);rgh=mix(rgh,mix(.36-.12*run,.10+.22*nC.r,up),w*.82);}
#endif
    float roughnessFactor=rgh;`)
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=floor(vS4.y/2.)/50.*(1.-sn)*(1.-foot);')
   .replace('#include <normal_fragment_maps>','normal=normalize(uvFrame(-vViewPosition,normal,vUvS)*unpackN(mix(tN.xy,vec2(.5),sn*.85),isP>.5?.6:1.));')});
/* ---- static world: pieces are collected, then joined into one mesh per 48 m square so off-screen parts are skipped ---- */
const BATCH=[],GLOWS=[],GLOWO=[],FENCES=[],PANES=[];
/** Adds a piece of the world. col is a tint, or the paint colour for painted materials. o: m metres per tile, own = use the shape's own uv in metres, dirty 0-1, snow 0-1, rot = turn the picture 90 degrees */
function pushGeo(mat,geo,col=[1,1,1],o={}){(mat=='glow'?GLOWS:mat=='glowo'?GLOWO:mat=='fence'?FENCES:mat=='glass'?PANES:BATCH).push({mat,geo,col,o:typeof o=='number'?{}:o})}
function box(mat,x,y,z,w,h,d,o={}){/* x,z centre; y bottom */const g=new T.BoxGeometry(w,h,d);if(o.rz)g.rotateZ(o.rz);if(o.rx)g.rotateX(o.rx);if(o.ry)g.rotateY(o.ry);g.translate(x,y+h/2,z);pushGeo(mat,g,o.c||[1,1,1],{m:o.m,rot:o.rot,snow:o.snow,dirty:o.dirty});if(o.col!==false)return collide(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,o.see?{see:true}:{})}
function cyl(mat,x,y,z,r,h,o={}){const g=new T.CylinderGeometry(o.r2??r,r,h,o.n||18,1,!!o.open);{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(1,Math.round(6.28*r)),u.getY(i)*h)}if(o.rx)g.rotateX(o.rx);if(o.rz)g.rotateZ(o.rz);g.translate(x,y+(o.rx||o.rz?0:h/2),z);pushGeo(mat,g,o.c||[1,1,1],{own:true,m:o.m,snow:o.snow});if(o.col)collide(x-r,y,z-r,x+r,y+h,z+r,o.see?{see:true}:{})}
const flatGeo=g=>g.index?g.toNonIndexed():g;
function flushBatches(sc){const cells=new Map(),out=[];
  for(const b of BATCH.splice(0)){const g=flatGeo(b.geo);g.computeBoundingBox();const c=g.boundingBox.getCenter(V3()),k=Math.floor(c.x/48)+','+Math.floor(c.z/48);let L=cells.get(k);if(!L)cells.set(k,L=[]);L.push({...b,g})}
  for(const L of cells.values()){let n=0;for(const b of L)n+=b.g.attributes.position.count;const P_=new Float32Array(n*3),N=new Int8Array(n*4),U=new Float32Array(n*2),C=new Uint8Array(n*4),S_=new Uint8Array(n*4);let o=0;
    for(const b of L){const M=MATS[b.mat]||MATS.concrete,p=b.g.attributes.position.array,q=b.g.attributes.normal.array,u0=b.g.attributes.uv?.array,c=p.length/3,m=1/(b.o.m||M.m);P_.set(p,o*3);
      const aux=[LAYER[M.s],(M.paint?1:0)+2*Math.round((M.me||0)*50),Math.round(255*(b.o.dirty??1)),Math.round(255*(b.o.snow??1))];
      for(let t=0;t<c;t+=3){/* one projection per triangle, picked by its face direction */const a=t*3,ax=p[a+3]-p[a],ay=p[a+4]-p[a+1],az=p[a+5]-p[a+2],bx=p[a+6]-p[a],by=p[a+7]-p[a+1],bz=p[a+8]-p[a+2],nx=Math.abs(ay*bz-az*by),ny=Math.abs(az*bx-ax*bz),nzv=Math.abs(ax*by-ay*bx);
        for(let i=t;i<t+3;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],j=o+i;let u,v;if(b.o.own&&u0){u=u0[i*2];v=u0[i*2+1]}else if(ny>nx&&ny>nzv){u=x;v=z}else if(nx>nzv){u=z;v=y}else{u=x;v=y}if(b.o.rot){const e=u;u=v;v=e}
          U[j*2]=u*m;U[j*2+1]=v*m;N[j*4]=q[i*3]*127;N[j*4+1]=q[i*3+1]*127;N[j*4+2]=q[i*3+2]*127;for(let e=0;e<3;e++)C[j*4+e]=255*Math.sqrt(clamp(b.col[e]/2,0,1));C[j*4+3]=255;S_.set(aux,j*4)}}o+=c}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P_,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,4,true));g.setAttribute('aS',new T.BufferAttribute(S_,4,true));g.computeBoundingSphere();
    const me=new T.Mesh(g,SURFM);me.castShadow=me.receiveShadow=true;me.matrixAutoUpdate=false;sc.add(me);out.push(me)}
  const simple=(L,mat,sh)=>{if(!L.length)return;const G_=L.splice(0).map(b=>({g:flatGeo(b.geo),c:b.col}));let n=0;for(const b of G_)n+=b.g.attributes.position.count;const p=new Float32Array(n*3),q=new Float32Array(n*3),u=new Float32Array(n*2),c=new Float32Array(n*3);let o=0;for(const b of G_){const k=b.g.attributes.position.count;p.set(b.g.attributes.position.array,o*3);q.set(b.g.attributes.normal.array,o*3);u.set(b.g.attributes.uv.array,o*2);for(let i=0;i<k;i++)c.set(b.c,(o+i)*3);o+=k}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=sh;if(mat===MAT.fence)m.renderOrder=11;sc.add(m);out.push(m)};
  simple(GLOWS,MAT.glow,false);simple(GLOWO,MAT.glowo,false);simple(FENCES,MAT.fence,true);simple(PANES,MAT.glass,false);return out}
const MAT={glow:new T.MeshBasicMaterial({vertexColors:true}),/* lamps outside, which can go dark */glowo:new T.MeshBasicMaterial({vertexColors:true}),
  glass:new T.MeshStandardMaterial({color:0x0b1012,roughness:.06,metalness:0,envMapIntensity:1.6,transparent:true,opacity:.42,depthWrite:false}),
  fence:Object.assign(new T.MeshStandardMaterial({map:canvasTex(256,(g,s)=>{g.clearRect(0,0,s,s);const L=(w,c,o)=>{g.strokeStyle=c;g.lineWidth=w;for(let i=-2;i<4;i++){g.beginPath();g.moveTo(i*s/2+o,0);g.lineTo(i*s/2+s+o,s);g.moveTo(i*s/2+s+o,0);g.lineTo(i*s/2+o,s);g.stroke()}};L(11,'#565b5b',0);L(6,'#9aa09f',-2)}),alphaTest:.3,side:T.DoubleSide,roughness:.55,metalness:.5,vertexColors:true,alphaToCoverage:true,depthWrite:false}),{defines:{STANDARD:'',SOFT_EDGE:''}})};
/* far away the mesh is finer than a pixel: show its average instead of a shimmering pattern */patch(MAT.fence,'fence',s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','{float fw=max(length(dFdx(vMapUv)),length(dFdy(vMapUv))),a=clamp((diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),1e-4)+.5,0.,1.);diffuseColor.a=mix(a,.26,smoothstep(.05,.17,fw));if(diffuseColor.a<.02)discard;}')});

/* snow settling on the upper side of scanned props and trees. amount 0-1 */
const frosted=(m,amount=1,extra=null)=>patch(m,'frost'+amount+(extra?extra.key:''),s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 fn=inverseTransformDirection(normal,viewMatrix),fp=vRel+cameraPosition;float fk=smoothstep(.35,.85,fn.y)*smoothstep(.55,.9,volS(fp+vec3(0.,.6,0.)).a)*smoothstep(.0,.16,texture2D(uNz,fp.xz*.31+fp.y*.13).r-(1.-uSnow)*.62-.02)*${amount.toFixed(2)};
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.81,.86),fk);roughnessFactor=mix(roughnessFactor,.85,fk);metalnessFactor*=1.-fk;if(uRain>0.){float rk=uRain*smoothstep(.35,.8,volS(fp+vec3(0.,.6,0.)).a);diffuseColor.rgb*=1.-.26*rk;roughnessFactor*=1.-.52*rk;}}`).replace('#include <common>','#include <common>\nuniform float uSnow,uRain;');extra?.fn(s)});
/** Turns a small painted shape (made with P and merge) into one that uses the scanned surfaces, for things that move: doors, gates, vehicles. */
function asSurf(g,mat='steel',tint=[1,1,1],o={}){g=flatGeo(g);const M=MATS[mat],n=g.attributes.position.count,c=g.attributes.color,u=g.attributes.uv,p=g.attributes.position,q=g.attributes.normal,C=new Uint8Array(n*4),A=new Uint8Array(n*4),U=new Float32Array(n*2),m=1/(o.m||M.m),aux=[LAYER[M.s],(M.paint?1:0)+2*Math.round((o.me??M.me??0)*50),Math.round(255*(o.dirty??.5)),Math.round(255*(o.snow??0))];
  for(let i=0;i<n;i++){const a=c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1];for(let e=0;e<3;e++)C[i*4+e]=255*Math.sqrt(clamp(a[e]*tint[e]/2,0,1));C[i*4+3]=255;A.set(aux,i*4);const nx=Math.abs(q.getX(i)),ny=Math.abs(q.getY(i)),nz_=Math.abs(q.getZ(i)),x=p.getX(i),y=p.getY(i),z=p.getZ(i);const w=ny>nx&&ny>nz_?[x,z]:nx>nz_?[z,y]:[x,y];U[i*2]=w[0]*m;U[i*2+1]=w[1]*m}
  const r=new T.BufferGeometry();r.setAttribute('position',p);r.setAttribute('normal',q);r.setAttribute('uv',new T.BufferAttribute(U,2));r.setAttribute('color',new T.BufferAttribute(C,4,true));r.setAttribute('aS',new T.BufferAttribute(A,4,true));return r}
