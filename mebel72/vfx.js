
import * as THREE from './vendor/three.module.min.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const story=$('.vfx-story'),stage=$('.vfx-stage'),host=$('#vfx-canvas'),scrub=$('#vfx-scrub'),replay=$('#vfx-replay');
const scrollHint=$('.vfx-scroll-hint span'),percent=$('#vfx-percent');
const trails=[];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const ease=t=>1-Math.pow(1-t,3);
const lerp=(a,b,t)=>a+(b-a)*t;
const motion=()=>document.documentElement.dataset.motion!=='off'&&!(!document.documentElement.dataset.motion&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const phases=[
 ['Чертёж','Будущая кухня начинается с точных линий.'],
 ['Каркас','Панели и внутренние секции занимают своё место.'],
 ['Фасады','Дерево, камень и фурнитура сходятся в одну форму.'],
 ['Готово','Свет подчёркивает фактуру и архитектуру мебели.']
];
let dust,scanLine,scanGlow,ledLights=[];
let renderer,scene,camera,model,parts=[],guides=[],mats={},glow,underLight,beam,ambient,ready=false,visible=true,frameId=0,progress=0,target=0,mode='auto',autoStart=0,lastTime=0,chapter=-1,pointer={x:0,y:0},viewW=0,viewH=0,resizePending=true;
let reduceNow=!motion(),slowFrames=0,shadowsEnabled=true,cap=1.35;
const geomCache=new Map();
function canvasTex(w,h,painter){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{alpha:false});painter(g,w,h);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;return tex;
}
function hash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
function n1(x){const i=Math.floor(x),f=x-i,t=f*f*(3-2*f);return lerp(hash(i,18),hash(i+1,18),t)}
function n2(x,y){const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(hash(X,Y),hash(X+1,Y),a),lerp(hash(X,Y+1),hash(X+1,Y+1),a),b)}
function woodTexture(){return canvasTex(256,512,(g,w,h)=>{
 const image=g.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  const warp=(n2(x*.009,y*.008)-.5)*12+(n2(x*.023,y*.019)-.5)*3;
  const a=x+warp;
  const grain=(n1(a*.035)-.5)*28+(n1(a*.31)-.5)*20+(n1(a*1.72)-.5)*8;
  const pores=(hash(x,y)-.5)*5;
  const n=grain+pores;
  image.data[i]=clamp(151+n,0,255);image.data[i+1]=clamp(124+n*.88,0,255);image.data[i+2]=clamp(98+n*.72,0,255);image.data[i+3]=255;
 }
 g.putImageData(image,0,0);
 });}
function stoneTexture(){return canvasTex(384,384,(g,w,h)=>{
 const image=g.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  const field=(x+y*.52)*.012+(n2(x*.013,y*.013)-.5)*1.7+(n2(x*.045,y*.045)-.5)*.24;
  const vein=Math.pow(1-clamp(Math.abs(Math.sin(field*2.7))*11),3);
  const n=(hash(x,y)-.5)*5+(n2(x*.026,y*.026)-.5)*12-vein*24;
  image.data[i]=clamp(213+n,0,255);image.data[i+1]=clamp(205+n,0,255);image.data[i+2]=clamp(191+n,0,255);image.data[i+3]=255;
 }
 g.putImageData(image,0,0);
 });}
function matte(color,rough=.7,extra={}){return new THREE.MeshStandardMaterial({color,roughness:rough,...extra})}
function geometry(w,h,d,r=0){
 const key=[w,h,d,r].join('/');
 if(!geomCache.has(key))geomCache.set(key,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new THREE.BoxGeometry(w,h,d));
 return geomCache.get(key);
}
function box(w,h,d,mat,x,y,z,parent=scene,r=0){
 const mesh=new THREE.Mesh(geometry(w,h,d,r),mat);mesh.position.set(x,y,z);parent.add(mesh);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
function moveGroup(x,y,z,offset,from,to,rot=[0,0,0]){
 const group=new THREE.Group();group.position.set(x,y,z);model.add(group);
 parts.push({group,end:new THREE.Vector3(x,y,z),start:new THREE.Vector3(x+offset[0],y+offset[1],z+offset[2]),rot:new THREE.Euler(...rot),from,to,phase:parts.length*.618});
 return group;
}
function detailBox(w,h,d,mat,x,y,z,phase,offset,r=0){
 const [from,to]=phase;const g=moveGroup(x,y,z,offset,from,to,[.06,offset[0]*.15,offset[2]*.08]);box(w,h,d,mat,0,0,0,g,r);return g;
}
function cylinder(radius,height,mat,x,y,z,parent=scene,rx=0,rz=0){
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,12,1),mat);mesh.position.set(x,y,z);mesh.rotation.set(rx,0,rz);parent.add(mesh);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
function line(points,color,opacity=.7,parent=scene){
 const g=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));
 const mat=new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false});const l=new THREE.Line(g,mat);parent.add(l);return l;
}
function rectGuide(x,y,z,w,h,d){
 const g=new THREE.EdgesGeometry(new THREE.BoxGeometry(w,h,d));
 const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xd9b48a,transparent:true,opacity:.28,depthWrite:false}));l.position.set(x,y,z);model.add(l);guides.push(l);return l;
}
function ledGlow(w,x,y,z){
 const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');const grad=g.createRadialGradient(64,24,1,64,24,53);grad.addColorStop(0,'rgba(255,209,141,.9)');grad.addColorStop(.24,'rgba(255,165,79,.28)');grad.addColorStop(1,'rgba(255,165,79,0)');g.fillStyle=grad;g.fillRect(0,0,128,64);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:0xffe6bd,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));sprite.position.set(x,y,z);sprite.scale.set(w,.42,1);model.add(sprite);return sprite;
}
function carcass(x,z,w,h,depth,ybase,top=false,index=0){
 const t=.037,y=ybase+h/2;
 const shift=(index%3-1)*.16;
 detailBox(t,h,depth,mats.core,x-w/2+t/2,y,z,[.04+index*.014,.32+index*.016],[-.58, .48+shift,.23],.008);
 detailBox(t,h,depth,mats.core,x+w/2-t/2,y,z,[.06+index*.014,.34+index*.016],[.58,.65+shift,.22],.008);
 detailBox(w-t*2,t,depth,mats.core,x,ybase+t/2,z,[.04+index*.013,.30+index*.015],[0,-.55,.65],.008);
 detailBox(w-t*2,t,depth,mats.core,x,ybase+h-t/2,z,[.12+index*.012,.39+index*.012],[0,.8,-.25],.008);
 detailBox(w-t*2,h-t*2,t,mats.back,x,y,z-depth/2+t/2,[.10+index*.018,.36+index*.013],[.12,.28,-.85],.003);
 if(!top)detailBox(w-t*2,t,depth*.83,mats.core,x,ybase+h*.49,z-.05,[.16+index*.012,.43+index*.01],[-.14,.36,1.03],.005);
 rectGuide(x,y,z,w,h,depth);
}
function front(x,y,z,w,h,material,phase,offset,orientation='vertical'){
 const g=moveGroup(x,y,z,offset,phase[0],phase[1],[offset[1]*.08,offset[0]*.17,.06*(offset[0]>0?1:-1)]);
 const panel=box(w,h,.055,material,0,0,0,g,.012);
 // Recessed edge pull, softly bevelled, small metallic fixtures (not oversized handles).
 if(orientation==='vertical'){
  box(.026,Math.min(.44,h*.45),.037,mats.metal,w*.38,0,.048,g,.007);
 }else box(Math.min(w*.49,.56),.024,.037,mats.metal,0,h*.32,.048,g,.006);
 return g;
}
function buildModel(){
 model=new THREE.Group();scene.add(model);
 const wood=woodTexture(),stone=stoneTexture();
 mats={
  wood:matte(0xffffff,.54,{map:wood}),woodLight:matte(0xcdbca7,.63,{map:wood}),
  stone:matte(0xfaf8f2,.45,{map:stone}),core:matte(0xcfc1a6,.8),back:matte(0xb8a88d,.9),
  beige:matte(0xc4b9a7,.48),dark:matte(0x302a25,.4),green:matte(0x686b55,.56),
  metal:matte(0xb2a28f,.28,{metalness:.67}),black:matte(0x292a27,.26,{metalness:.12}),
  glass:matte(0x171b1b,.18,{metalness:.28}),led:new THREE.MeshStandardMaterial({color:0xf2bc73,emissive:0xffb05c,emissiveIntensity:0,roughness:.5})
 };
 const backZ=-1.22,dep=.94,y=.15,baseH=.94;
 // Tall pantry and integrated oven/microwave tower.
 carcass(-2.10,backZ,1.04,2.60,dep,y,false,0);
 front(-2.10,1.44,backZ+dep/2+.033,1.027,2.582,mats.wood,[.33,.68],[-.94,.44,1.1],'vertical');
 carcass(-.96,backZ,1.18,2.6,dep,y,false,1);
 front(-.96,.55,backZ+dep/2+.033,1.16,.78,mats.beige,[.39,.7],[-.62,-.08,1.3],'horizontal');
 front(-.96,2.24,backZ+dep/2+.033,1.16,.965,mats.wood,[.44,.75],[-.2,.9,1.12],'vertical');
 const oven=moveGroup(-.96,1.30,backZ+dep/2+.045,[-.5,.4,1.15],.39,.72,[.06,.17,0]);
 box(1.09,.73,.11,mats.dark,0,0,0,oven,.018);
 box(.87,.41,.035,mats.glass,0,-.06,.065,oven,.008);
 box(.71,.026,.045,mats.metal,0,.18,.085,oven,.007);
 for(let i=0;i<2;i++)cylinder(.055,.027,mats.metal,-.39+.78*i,.28,.083,oven,Math.PI/2);
 box(.25,.07,.02,mats.black,0,.28,.065,oven,.004);
 // Three lower cabinets with unobstructed panel seams.
 const bases=[{x:.22,w:1.12},{x:1.36,w:1.12},{x:2.5,w:1.12}];
 bases.forEach(({x,w},i)=>{
  carcass(x,backZ,w,baseH,dep,y,false,i+2);
  if(i===1){
   for(let j=0;j<3;j++)front(x,y+.16+j*.303,backZ+dep/2+.033,w-.014,.29,mats.beige,[.36+j*.025,.72+j*.02],[.2,.26+j*.17,1.24],'horizontal');
  }else{
   front(x-w*.25,y+baseH/2,backZ+dep/2+.033,w/2-.010,baseH-.018,mats.beige,[.35+i*.035,.7+i*.018],[.28+i*.16,.16,1.25],'vertical');
   front(x+w*.25,y+baseH/2,backZ+dep/2+.033,w/2-.010,baseH-.018,mats.beige,[.4+i*.025,.73+i*.018],[.64+i*.11,.3,1.42],'vertical');
  }
 });
 detailBox(3.47,.085,1.04,mats.stone,1.36,y+baseH+.055,backZ-.01,[.53,.81],[.14,1.01,.18],.018);
 detailBox(3.45,.58,.048,mats.stone,1.36,1.45,backZ-.5,[.54,.8],[.45,.8,-.32],.008);
 detailBox(3.43,.13,.86,mats.dark,1.36,.09,backZ-.03,[.24,.51],[0,-.1,.65],.01);
 // Overhead wood cabinets, each independently assembled.
 bases.forEach(({x,w},i)=>{
  carcass(x,backZ-.14,w,.83,.62,1.88,true,i+1);
  front(x,2.295,backZ+.205,w-.012,.811,mats.wood,[.43+i*.025,.76+i*.025],[.2+i*.14,.83,.8],'horizontal');
 });
 const led=detailBox(3.37,.028,.05,mats.led,1.36,1.872,backZ+.14,[.7,.9],[0,.28,.65],.006);
 // Elegant integrated sink, tap and induction module.
 const sinkG=moveGroup(1.93,1.18,backZ+.028,[.45,.6,.35],.65,.88,[.14,.15,0]);
 box(.66,.035,.43,mats.metal,0,0,0,sinkG,.025);box(.57,.02,.36,mats.black,0,.022,0,sinkG,.018);
 cylinder(.025,.34,mats.metal,.20,.17,-.16,sinkG);
 const tap=new THREE.Mesh(new THREE.TorusGeometry(.11,.018,8,24,Math.PI),mats.metal);tap.position.set(.2,.34,-.07);tap.rotation.y=Math.PI/2;sinkG.add(tap);tap.castShadow=true;
 const induction=moveGroup(.38,1.181,backZ+.04,[-.15,.62,.34],.68,.9,[.18,.08,0]);
 box(.78,.026,.53,mats.glass,0,0,0,induction,.01);
 for(const xx of [-.19,.19])for(const zz of [-.13,.13]){
  const ring=new THREE.Mesh(new THREE.RingGeometry(.087,.091,32),new THREE.MeshBasicMaterial({color:0x9c9b8b,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(xx,.015,zz);induction.add(ring);
 }
 // Island: separate visible fluted oak sides, broad stone slab and built-in drawers.
 const iz=1.11,ix=.58,iw=2.76,id=1.02,ih=.99;
 carcass(ix-.68,iz,1.31,ih,id,.12,false,4);carcass(ix+.68,iz,1.31,ih,id,.12,false,5);
 const islandBase=detailBox(iw-.13,.12,id-.11,mats.dark,ix,.081,iz,[.17,.49],[-.15,-.1,.83],.012);
 const panelG=moveGroup(ix,0.61,iz+.535,[0,.24,1.43],.46,.79,[.06,-.12,.03]);
 box(iw-.05,.99,.075,mats.wood,0,0,0,panelG,.01);
 // Narrow slats, combined into a single instanced draw call.
 const count=51,slats=new THREE.InstancedMesh(geometry(.025,.94,.037,.005),mats.woodLight,count);
 const dummy=new THREE.Object3D();
 for(let i=0;i<count;i++){dummy.position.set(-iw/2+.065+i*(iw-.13)/(count-1),0,.052);dummy.updateMatrix();slats.setMatrixAt(i,dummy.matrix);}
 slats.castShadow=true;slats.receiveShadow=true;panelG.add(slats);
 detailBox(.065,.99,id,mats.wood,ix-iw/2+.04,.615,iz,[.47,.8],[-1,.1,.4],.01);
 detailBox(.065,.99,id,mats.wood,ix+iw/2-.04,.615,iz,[.48,.8],[.95,.28,.54],.01);
 const top=detailBox(iw+.20,.13,id+.20,mats.stone,ix,1.2,iz,[.6,.89],[.24,1.20,.34],.028);
 // Realistic detail: decorative bowl and small stone object are neutral props.
 const bowl=moveGroup(ix+.73,1.3,iz-.02,[.26,.75,.22],.77,.96,[.3,.15,.12]);
 const profile=[];for(let i=0;i<=14;i++){const t=i/14;profile.push(new THREE.Vector2(.055+.15*Math.sin(t*Math.PI/2),.135*t));}
 const ceramic=new THREE.Mesh(new THREE.LatheGeometry(profile,32),matte(0xbda991,.83));ceramic.castShadow=true;ceramic.receiveShadow=true;bowl.add(ceramic);
 // Drawn geometric outlines and measuring marks, not fabricated room dimensions.
 const plan=rectGuide(.25,1.36,backZ,5.75,2.74,1.13);
 guides.push(line([[-3.15,.035,-1.85],[3.3,.035,-1.85],[3.3,.035,.0],[-3.15,.035,.0],[-3.15,.035,-1.85]],0xe2bb91,.38,model));
 guides.push(line([[-1.05,.035,.48],[2.25,.035,.48],[2.25,.035,1.8],[-1.05,.035,1.8],[-1.05,.035,.48]],0xe2bb91,.36,model));
 for(let x=-3;x<=3;x+=.5)guides.push(line([[x,.038,-1.88],[x,.038,-1.77]],0xdab68b,.30,model));
 glow=ledGlow(3.25,1.36,1.75,backZ+.38);
 for(const x of [.22,1.36,2.50]){const light=new THREE.PointLight(0xffd6a5,0,2.8,2);light.position.set(x,1.78,backZ+.35);model.add(light);ledLights.push(light)} underLight=ledLights[1];
 // A restrained precision sweep and particles originate at the furniture, not a generic background.
 const dustCount=170,dustData=new Float32Array(dustCount*3),origins=[];
 for(let i=0;i<dustCount;i++){
  const rx=hash(i,44),ry=hash(i,77),rz=hash(i,92);
  origins.push([lerp(-3.1,3.1,rx),lerp(.12,2.8,ry),lerp(-.6,1.8,rz)]);
 }
 const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute('position',new THREE.BufferAttribute(dustData,3));
 const dustMaterial=new THREE.PointsMaterial({color:0xf2cda2,size:.026,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
 dust=new THREE.Points(dustGeometry,dustMaterial);dust.userData.origins=origins;model.add(dust);
 scanLine=line([[-3.05,0,-.64],[3.1,0,-.64],[3.1,0,1.7],[-.85,0,1.7]],0xf8d6a5,.6,model);
 scanGlow=ledGlow(6.7,.1,.7,-.58);scanGlow.scale.y=.25;
}
function createScene(){
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setClearColor(0x201c18,1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,cap));
 renderer.domElement.setAttribute('aria-hidden','true');host.append(renderer.domElement);
 scene=new THREE.Scene();scene.background=new THREE.Color(0x201c18);scene.fog=new THREE.Fog(0x201c18,15,31);
 camera=new THREE.PerspectiveCamera(36,1,.1,65);
 ambient=new THREE.HemisphereLight(0xf1eee6,0x504a42,2.55);scene.add(ambient);
 const key=new THREE.DirectionalLight(0xfff0d9,2.35);key.position.set(-3.5,7.2,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=6;key.shadow.camera.bottom=-5;key.shadow.camera.near=.1;key.shadow.camera.far=20;key.shadow.bias=-.00015;key.shadow.normalBias=.035;key.shadow.radius=4;scene.add(key);
 const fill=new THREE.DirectionalLight(0xa6c0cd,1.18);fill.position.set(6,4,0);scene.add(fill);
 beam=new THREE.DirectionalLight(0xffbd80,.65);beam.position.set(0,5,-4);scene.add(beam);
 // Architectural gallery stage: floor, warm plaster back wall and vertical recess.
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(42,42),matte(0x33302c,.9));floor.rotation.x=-Math.PI/2;floor.position.y=-.018;floor.receiveShadow=true;scene.add(floor);
 const back=box(19,5.6,.15,matte(0x302d28,.91),0,2.75,-2.36,scene,.003);back.castShadow=false;back.receiveShadow=false;
 
 // Floor grout lines are actual floor joints in the model, not an overlay.
 for(let x=-9;x<=9;x+=1.2)line([[x,-.011,-2.25],[x,-.011,12]],0x62574a,.27);
 for(let z=-2;z<12;z+=1.2)line([[-9,-.011,z],[9,-.011,z]],0x62574a,.27);
 // Soft environment highlights.
 const envCanvas=document.createElement('canvas');envCanvas.width=256;envCanvas.height=128;
 const ectx=envCanvas.getContext('2d');const gradient=ectx.createLinearGradient(0,0,0,128);gradient.addColorStop(0,'#e1cfb9');gradient.addColorStop(.35,'#9b8a73');gradient.addColorStop(.6,'#4e4437');gradient.addColorStop(1,'#2b261f');ectx.fillStyle=gradient;ectx.fillRect(0,0,256,128);ectx.fillStyle='#ffeed6';ectx.fillRect(45,12,64,38);ectx.fillStyle='#cbdae0';ectx.fillRect(181,27,42,29);
 const env=new THREE.CanvasTexture(envCanvas);env.mapping=THREE.EquirectangularReflectionMapping;env.colorSpace=THREE.SRGBColorSpace;
 const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(env).texture;scene.environmentIntensity=.54;pmrem.dispose();env.dispose();
 buildModel();
 const traceParts=parts.filter((part,i)=>i%11===4||i===parts.length-3).slice(0,7);
 for(const part of traceParts){
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(14*3),3));
  const trace=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xe2bc90,transparent:true,opacity:0,depthWrite:false}));
  trace.frustumCulled=false;trace.visible=false;model.add(trace);trails.push({part,trace});
 }
 ready=true;stage.classList.add('ready');host.dataset.engine='webgl';
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();ready=false;stage.classList.remove('ready');host.dataset.engine='fallback';});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{ready=true;stage.classList.add('ready');request()});
}
function resize(){
 if(!ready)return;
 const r=host.getBoundingClientRect();const w=Math.round(r.width),h=Math.round(r.height);
 if(w&&h&&(w!==viewW||h!==viewH||resizePending)){viewW=w;viewH=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();resizePending=false}
}
// A common direction of rotation, with a slow, exact docking phase. Each part
// follows an independent curve and preserves the finished geometry at p=1.
function quint(t){t=clamp(t);return t*t*t*(t*(t*6-15)+10)}
const flightPoint=new THREE.Vector3();
function fly(part,local,out){
 const t=clamp(local),turn=quint(t/.79),dock=quint((t-.72)/.28);
 const dx=part.start.x-part.end.x,dz=part.start.z-part.end.z,dy=part.start.y-part.end.y;
 const radius=(Math.hypot(dx,dz)*1.24+.32)*(1-.82*turn)*(1-dock);
 const angle=Math.atan2(dz,dx)+Math.PI*1.72*turn;
 const lift=Math.sin(Math.PI*turn)*(.82+.26*Math.sin(part.phase));
 const y0=Math.max(.2,part.end.y+dy+.36)-part.end.y;
 out.set(part.end.x+Math.cos(angle)*radius,part.end.y+(y0*(1-turn)+lift+.14*turn)*(1-dock),part.end.z+Math.sin(angle)*radius);
 return out;
}
function setP(p){
 p=clamp(p);progress=p;
 if(ready){
  for(let i=0;i<parts.length;i++){
   const item=parts[i],local=clamp((p-item.from)/Math.max(.001,item.to-item.from));
   const appear=quint((p-Math.max(0,item.from-.105))/Math.min(.105,item.from+.001));
   item.group.visible=appear>.004||local>0;
   item.group.scale.setScalar(Math.max(.001,appear));
   fly(item,local,item.group.position);
   const roll=Math.sin(Math.PI*quint(local/.80)),align=1-quint(local);
   item.group.rotation.set(item.rot.x*align+roll*.17*Math.cos(item.phase),item.rot.y*align+roll*.64*Math.sin(item.phase+local*Math.PI),item.rot.z*align+roll*.16*Math.sin(item.phase));
  }
  for(const {part,trace} of trails){
   const t=clamp((p-part.from)/Math.max(.001,part.to-part.from));
   const alpha=smooth(.035,.18,t)*(1-smooth(.56,.81,t));
   trace.visible=alpha>.01;trace.material.opacity=alpha*.23;
   if(trace.visible){const a=trace.geometry.attributes.position.array;for(let j=0;j<14;j++){
    fly(part,Math.max(0,t-.16*(1-j/13)),flightPoint);
    a[j*3]=flightPoint.x;a[j*3+1]=flightPoint.y;a[j*3+2]=flightPoint.z;
   }trace.geometry.attributes.position.needsUpdate=true;}
  }
  const g=1-smooth(.22,.62,p);
  for(const line of guides){line.visible=g>.001;line.material.opacity=.29*g}
  const lit=smooth(.73,.98,p);mats.led.emissiveIntensity=lit*3.1;ledLights.forEach((light,i)=>light.intensity=smooth(.76+i*.047,.89+i*.044,p)*1.35);glow.material.opacity=lit*.35;beam.intensity=.45+1.15*lit;
  ambient.intensity=lerp(2.18,2.48,p);
  const scan=smooth(.03,.18,p)*(1-smooth(.62,.83,p));
  if(scanLine){scanLine.position.y=lerp(.17,2.8,smooth(.05,.82,p));scanLine.material.opacity=scan*.72;scanLine.visible=scan>.001;scanGlow.position.y=scanLine.position.y;scanGlow.material.opacity=scan*.17;}
  if(dust){const positions=dust.geometry.attributes.position.array;for(let i=0;i<dust.userData.origins.length;i++){const o=dust.userData.origins[i],t=(p*1.8+i*.031)%1;const part=parts[i%parts.length];const q=part.group.position;const spiral=p*Math.PI*7+i*.41;positions[i*3]=q.x+Math.cos(spiral)*(.12+t*.24);positions[i*3+1]=q.y+(t-.5)*.49;positions[i*3+2]=q.z+Math.sin(spiral)*(.12+t*.24);}dust.geometry.attributes.position.needsUpdate=true;dust.material.opacity=scan*.62;dust.visible=scan>.001;}

  // One continuous cinematic sweep; no repeated zoom-outs or jumps.
  const aspect=viewW/Math.max(1,viewH),portrait=innerWidth<701;
  const dist=portrait?lerp(14.8,clamp(10.9/aspect,8.35,12.5),p):aspect<1?lerp(14.7,13.1,p):lerp(12.7,9.45,p);
  const angle=lerp(.82,.18,quint(p))+pointer.x*.025;
  const cy=lerp(5.1,3.05,quint(p))+pointer.y*.10;
  camera.position.set(Math.sin(angle)*dist,cy,Math.cos(angle)*dist);
  camera.lookAt(portrait?.43:.18,portrait?1.28:1.55,.18);
 }
 stage.style.setProperty('--vfx-p',p.toFixed(4));
 if(document.activeElement!==scrub||mode!=='manual')scrub.value=Math.round(p*1000);
 const pct=Math.min(p<.999?99:100,Math.round(p*100))+'%';if(percent&&percent.textContent!==pct)percent.textContent=pct;
 scrub.setAttribute('aria-valuetext',pct);
 const index=p<.28?0:p<.53?1:p<.82?2:3;
 if(index!==chapter){
  chapter=index;$('#vfx-phase-id').textContent=String(index+1).padStart(2,'0')+' / 04';$('#vfx-phase').textContent=phases[index][0];$('#vfx-note').textContent=phases[index][1];
  const el=$('.vfx-phase-copy');el.classList.remove('phase-enter');void el.offsetWidth;el.classList.add('phase-enter');
 }
 if(ready){renderer.render(scene,camera)}
}
function request(){if(!frameId&&visible&&!document.hidden)frameId=requestAnimationFrame(tick)}
function tick(now){
 frameId=0;if(!visible||document.hidden)return;
 const reduced=!motion();
 if(reduced!==reduceNow){reduceNow=reduced;if(reduced){mode='still';target=1;resetRunway()}else{mode='auto';autoStart=0;target=0;resetRunway()}}
 resize();
 if(reduced){setP(1);return}
 if(mode==='auto'){
  if(!autoStart)autoStart=now-eligibleStart();
  target=clamp((now-autoStart)/5700);
  if(target>=1)mode='still';
 }
 const dt=lastTime?Math.min(50,now-lastTime):16;lastTime=now;
 const k=1-Math.pow(.008,dt/1000);let next=progress+(target-progress)*k;
 if(Math.abs(next-target)<.001)next=target;
 setP(next);
 if(next>=.999 && target===1 && (mode==='still'||mode==='manual')){setP(1);releaseRunway()}
 if(scrollHint){const label=next>=.999?'Прокрутите, чтобы смотреть работы':'Прокрутите, чтобы собрать';if(scrollHint.textContent!==label)scrollHint.textContent=label}
 // Quality adaptation on slower machines, only after a sustained run.
 if(ready&&dt>39&&cap>1&&mode!=='still'){slowFrames++;if(slowFrames>30){cap=1;renderer.setPixelRatio(1);resizePending=true;slowFrames=0}}
 else slowFrames=Math.max(0,slowFrames-1);
 if(mode==='auto'||Math.abs(next-target)>.0005||resizePending)request();
}
function eligibleStart(){return progress*5700}
function scrollP(){
 const r=story.getBoundingClientRect();const length=story.offsetHeight-stage.offsetHeight;
 const stickyTop=parseFloat(getComputedStyle(stage).top)||0;return length>0?clamp((stickyTop-r.top)/length):1;
}
let lastScroll=scrollY,lastSectionP=scrollP(),scrollAnchor=lastSectionP,scrollAnchorProgress=0;
function runway(){return Math.max(0,story.offsetHeight-stage.offsetHeight)}
function setRunway(px){
 story.classList.add('vfx-adaptive');
 story.style.setProperty('--vfx-runway',Math.max(0,Math.ceil(px))+'px');
}
function resetRunway(){
 story.classList.remove('vfx-adaptive');story.style.removeProperty('--vfx-runway');
 lastSectionP=scrollP();lastScroll=scrollY;
}
function releaseRunway(){
 // Remove only the unspent sticky distance. No synthetic scroll or wheel capture.
 const length=runway(),r=story.getBoundingClientRect();
 const stickyTop=parseFloat(getComputedStyle(stage).top)||0;
 const consumed=clamp(stickyTop-r.top,0,length);
 if(length>0&&consumed<length-1)setRunway(consumed);
 mode='released';lastSectionP=scrollP();lastScroll=scrollY;
}
function scrollTarget(p){
 // Map the remaining scroll distance to the remaining animation, preserving the visible frame.
 if(p>=scrollAnchor){
  const remaining=1-scrollAnchor;
  return remaining<.0001?1:clamp(scrollAnchorProgress+(p-scrollAnchor)/remaining*(1-scrollAnchorProgress));
 }
 return scrollAnchor<.0001?scrollAnchorProgress:clamp(scrollAnchorProgress*p/scrollAnchor);
}
function onScroll(){
 let p=scrollP();
 const pos=scrollY;
 const moved=Math.abs(pos-lastScroll)>.5&&Math.abs(p-lastSectionP)>.0001;
 if(moved&&motion()&&mode!=='scroll'&&mode!=='released'){
  const length=runway(),previous=lastSectionP*length;
  scrollAnchor=lastSectionP;
  scrollAnchorProgress=progress;
  // Autoplay may already have completed most of the work: proportionally
  // shorten the remaining hold, keeping this frame at the current scroll offset.
  if(p>lastSectionP && p<1 && length>0){
   const shortened=Math.max(p*length,previous+(length-previous)*(1-progress));
   setRunway(shortened);
   scrollAnchor=shortened>0?clamp(previous/shortened):0;
   p=scrollP();
  }
  mode='scroll';target=scrollAnchorProgress;
 }
 if(mode==='scroll'){target=scrollTarget(p);if(p>=1&&target===1){resize();setP(1)}}
 lastSectionP=p;lastScroll=pos;
 const total=document.documentElement.scrollHeight-innerHeight;
 $('.vfx-scroll-progress i').style.transform='scaleX('+clamp(scrollY/Math.max(1,total))+')';
 const steps=$('.steps');if(steps){const r=steps.getBoundingClientRect();steps.style.setProperty('--order-p',clamp((innerHeight*.83-r.top)/Math.max(r.height,220)).toFixed(3))}
 request();
}
scrub.addEventListener('input',()=>{if(!motion())return;mode='manual';target=Number(scrub.value)/1000;request()});
replay.addEventListener('click',()=>{if(!motion())return;resetRunway();mode='auto';target=0;progress=0;autoStart=0;request()});
host.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!motion())return;const r=host.getBoundingClientRect();pointer.x=clamp((e.clientX-r.left)/r.width)*2-1;pointer.y=clamp((e.clientY-r.top)/r.height)*2-1;request()},{passive:true});
host.addEventListener('pointerleave',()=>{pointer.x=pointer.y=0;request()},{passive:true});
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',()=>{resizePending=true;onScroll()},{passive:true});
document.addEventListener('visibilitychange',()=>{lastTime=0;if(!document.hidden)request()});
new MutationObserver(()=>{request()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion','data-theme']});
if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;lastTime=0;if(visible)request();},{rootMargin:'100px'});obs.observe(stage)}
try{createScene()}catch(e){console.warn('3D preview unavailable; portfolio remains fully usable',e.name);stage.classList.add('fallback-mode');host.dataset.engine='fallback';$('.vfx-render-tag span').textContent='Реальный проект мастерской';}
if(!motion()){progress=target=1;mode='still'}
onScroll();request();
// Seamless cut from a 3D draft to real craftsmanship: the atmospheric background follows the active real project.
const panorama=$('.hero'),arc=$('#arc-track');
if(panorama&&arc){
 const atmosphere=document.createElement('div');atmosphere.className='vfx-atmosphere';atmosphere.setAttribute('aria-hidden','true');
 const planes=[new Image(),new Image()];planes.forEach(img=>{img.alt='';img.decoding='async';atmosphere.append(img)});panorama.prepend(atmosphere);
 let index=0,source='';
 function syncAtmosphere(){
  const photo=arc.querySelector('.shot[data-slot="0"] img');
  if(!photo||photo.getAttribute('src')===source)return;
  source=photo.getAttribute('src');const next=planes[1-index],old=planes[index],ticket=source;
  next.src=source;
  const show=()=>{if(source!==ticket)return;next.classList.add('active');old.classList.remove('active');index=1-index};
  if(next.complete&&next.naturalWidth)show();else next.onload=show;
 }
 new MutationObserver(syncAtmosphere).observe(arc,{subtree:true,attributes:true,attributeFilter:['data-slot']});
 syncAtmosphere();
 const trackAtmosphere=()=>{const r=panorama.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){panorama.style.setProperty('--atmos-y',((innerHeight/2-r.top-r.height/2)*.08).toFixed(1)+'px')}};
 window.addEventListener('scroll',trackAtmosphere,{passive:true});trackAtmosphere();
}
// Material lens: reveals authentic photo texture on mouse movement; opening the photo still works as before.
const materialPhoto=$('.material-photo');
if(materialPhoto){
 const lens=document.createElement('span');lens.className='vfx-detail-lens';lens.setAttribute('aria-hidden','true');materialPhoto.append(lens);
 materialPhoto.addEventListener('pointermove',ev=>{
  if(ev.pointerType!=='mouse'||!motion())return;
  const img=materialPhoto.querySelector('.photo-frame:last-of-type img')||materialPhoto.querySelector('img');
  if(!img)return;
  const r=materialPhoto.getBoundingClientRect(),x=clamp((ev.clientX-r.left)/r.width),y=clamp((ev.clientY-r.top)/r.height);
  lens.style.setProperty('--lens-x',x*100+'%');lens.style.setProperty('--lens-y',y*100+'%');
  lens.style.backgroundImage='url("'+img.getAttribute('src')+'")';lens.classList.add('active');
 },{passive:true});
 materialPhoto.addEventListener('pointerleave',()=>lens.classList.remove('active'),{passive:true});
}
// The order timeline and contact photo get a distinct, scroll-controlled treatment.
const contact=$('.contact-card');
if(contact){
 const updateContact=()=>{const r=contact.getBoundingClientRect();contact.style.setProperty('--contact-reveal',clamp((innerHeight-r.top)/Math.max(r.height*.65,1)).toFixed(3));};
 window.addEventListener('scroll',updateContact,{passive:true});updateContact();
}
// Distinct choreography for portfolio, material details, calculator and final section.
const cards=$$('.project-card');
if(typeof IntersectionObserver==='function'){
 const reveal=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('vfx-in');reveal.unobserve(entry.target)}}},{rootMargin:'0px 0px -7% 0px',threshold:.05});
 cards.forEach((card,i)=>{card.style.setProperty('--delay',i%3*.05+'s');if(card.getBoundingClientRect().top>innerHeight){card.classList.add('vfx-reveal');reveal.observe(card)}else card.classList.add('vfx-in')});
 window.addEventListener('scroll',()=>{for(const card of cards){if(card.getBoundingClientRect().top<innerHeight*.96)card.classList.add('vfx-in')}},{passive:true});
}
const price=$('#estimate-total');let priceTimer;
if(price)new MutationObserver(()=>{
 if(!motion())return;clearTimeout(priceTimer);price.classList.remove('price-tick');void price.offsetWidth;price.classList.add('price-tick');priceTimer=setTimeout(()=>price.classList.remove('price-tick'),360)
}).observe(price,{childList:true});
