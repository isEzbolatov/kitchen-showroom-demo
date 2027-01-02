
/* Photo-registered wardrobe: all visible textures are taken from the two actual project photos.
   Four separately hinged leaves, a stable room plate, reversible spring motion and perspective projection. */
(()=>{
"use strict";
const ward=document.querySelector('#ward');
if(!ward)return;
const W=736,H=920;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const P=(x,y)=>[x,y];
const front=[
 [[100,122],[234,122],[234,815],[103,813]],
 [[234,122],[370,121],[367,818],[234,815]],
 [[370,121],[507,120],[500,821],[367,818]],
 [[507,120],[644,119],[635,823],[500,821]]
];
// Corners of the front plane of the photographed wardrobe in each image.
// The closed room never changes; only the photo-registered rectangle behind the leaves is replaced.
const openPlane=[[98,155],[602,149],[601,831],[105,831]];
const closedPlane=[[100,122],[644,119],[635,823],[103,813]];
const sourceBacks=[
 [[98,155],[34,94],[47,917],[105,831]],
 [[318,90],[334,155],[334,831],[321,886]],
 [[347,153],[335,90],[340,886],[349,831]],
 [[602,149],[659,83],[653,891],[601,831]]
];
// For the fourth leaf the hinge is at the right edge in the front photo.
sourceBacks[3]=[sourceBacks[3][1],sourceBacks[3][0],sourceBacks[3][3],sourceBacks[3][2]];
const hinges=['left','right','left','right'];
const maxAngles=[116,87,96,116],delays=[0,.075,.105,.025];
function quadMatrix(q){
 const [a,b,c,d]=q,dx1=b[0]-c[0],dx2=d[0]-c[0],dx3=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],dy3=a[1]-b[1]+c[1]-d[1],det=dx1*dy2-dx2*dy1;
 let g=0,h=0;if(Math.abs(det)>1e-8){g=(dx3*dy2-dx2*dy3)/det;h=(dx1*dy3-dx3*dy1)/det}
 return [b[0]-a[0]+g*b[0],d[0]-a[0]+h*d[0],a[0],b[1]-a[1]+g*b[1],d[1]-a[1]+h*d[1],a[1],g,h,1];
}
function map(m,x,y){
 const z=m[6]*x+m[7]*y+m[8];return [(m[0]*x+m[1]*y+m[2])/z,(m[3]*x+m[4]*y+m[5])/z];
}
function mul(a,b){const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return r}
function inv(m){
 const [a,b,c,d,e,f,g,h,i]=m,A=e*i-f*h,B=c*h-b*i,C=b*f-c*e,D=f*g-d*i,E=a*i-c*g,F=c*d-a*f,G=d*h-e*g,H=b*g-a*h,I=a*e-b*d,n=a*A+b*D+c*G;
 return [A,B,C,D,E,F,G,H,I].map(x=>x/n)
}
const align=mul(quadMatrix(closedPlane),inv(quadMatrix(openPlane)));
const projectOpen=q=>q.map(p=>map(align,p[0],p[1]));
function path(ctx,q){ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);for(let k=1;k<q.length;k++)ctx.lineTo(q[k][0],q[k][1]);ctx.closePath()}
function triangle(ctx,img,s,d){
 const [[x0,y0],[x1,y1],[x2,y2]]=s,[[X0,Y0],[X1,Y1],[X2,Y2]]=d;
 const det=x0*(y1-y2)+x1*(y2-y0)+x2*(y0-y1);
 if(Math.abs(det)<.001)return;
 const coef=(z0,z1,z2)=>[(z0*(y1-y2)+z1*(y2-y0)+z2*(y0-y1))/det,(z0*(x2-x1)+z1*(x0-x2)+z2*(x1-x0))/det,(z0*(x1*y2-x2*y1)+z1*(x2*y0-x0*y2)+z2*(x0*y1-x1*y0))/det];
 const [a,c,e]=coef(X0,X1,X2),[b,k,f]=coef(Y0,Y1,Y2);
 if(![a,b,c,k,e,f].every(Number.isFinite))return;
 // Slight triangle overlap removes antialias pinholes, while the outer quad clips precisely.
 const cx=(X0+X1+X2)/3,cy=(Y0+Y1+Y2)/3;
 const expanded=d.map(([x,y])=>{const dx=x-cx,dy=y-cy,len=Math.hypot(dx,dy)||1;return[x+dx/len*.65,y+dy/len*.65]});
 ctx.save();path(ctx,expanded);ctx.clip();ctx.transform(a,b,c,k,e,f);ctx.drawImage(img,0,0);ctx.restore();
}
function drawProjected(ctx,img,src,dst,cols=4,rows=3,alpha=1){
 if(alpha<.005)return;
 const area=Math.abs(dst.reduce((sum,p,i)=>sum+p[0]*dst[(i+1)%4][1]-p[1]*dst[(i+1)%4][0],0))/2;
 if(area<2)return;
 const sm=quadMatrix(src),dm=quadMatrix(dst);
 ctx.save();ctx.globalAlpha*=alpha;path(ctx,dst);ctx.clip();
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const uv=[[i/cols,j/rows],[(i+1)/cols,j/rows],[(i+1)/cols,(j+1)/rows],[i/cols,(j+1)/rows]];
  const ss=uv.map(q=>map(sm,...q)),dd=uv.map(q=>map(dm,...q));
  triangle(ctx,img,[ss[0],ss[1],ss[2]],[dd[0],dd[1],dd[2]]);
  triangle(ctx,img,[ss[0],ss[2],ss[3]],[dd[0],dd[2],dd[3]]);
 }
 ctx.restore();
}
function texture(img,q,width=150,height=730){
 const c=document.createElement('canvas');c.width=width;c.height=height;const ctx=c.getContext('2d');
 drawProjected(ctx,img,q,[[0,0],[width,0],[width,height],[0,height]],2,6);return c;
}
function load(src){return new Promise((ok,fail)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=fail;img.src=src;})}
// Seam-free perspective rendering: map each fragment back to the original photo.
function makeGPU(shut,opened){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.className='ward-photo-canvas';canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false,premultipliedAlpha:false});
 if(!gl)return null;
 function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('ward shader');return sh}
 const vs=shader(gl.VERTEX_SHADER,`attribute vec2 pos; uniform vec2 size; varying vec2 pixel;
 void main(){pixel=pos;gl_Position=vec4(pos.x/size.x*2.0-1.0,1.0-pos.y/size.y*2.0,0.0,1.0);}`);
 const fs=shader(gl.FRAGMENT_SHADER,`precision highp float; varying vec2 pixel; uniform mat3 dstInv; uniform mat3 srcMap; uniform vec2 imageSize; uniform sampler2D photo; uniform float alpha; uniform float shade; uniform float solid;
 void main(){if(solid>0.5){gl_FragColor=vec4(0.10,0.09,0.08,alpha);return;} vec3 uv=dstInv*vec3(pixel,1.0);uv/=uv.z;vec3 sp=srcMap*vec3(uv.xy,1.0);sp/=sp.z; vec4 tex=texture2D(photo,clamp(sp.xy/imageSize,vec2(0.0),vec2(1.0))); gl_FragColor=vec4(tex.rgb*shade,alpha);}`);
 const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('ward link');
 gl.useProgram(program);gl.viewport(0,0,W,H);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 const loc={};for(const k of ['size','dstInv','srcMap','imageSize','photo','alpha','shade','solid'])loc[k]=gl.getUniformLocation(program,k);
 gl.uniform2f(loc.size,W,H);gl.uniform1i(loc.photo,0);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);const pos=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 function texture(image){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex}
 const textures=[texture(shut),texture(opened)];
 const col=m=>new Float32Array([m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]]);
 function draw(id,src,dst,alpha=1,shade=1,solid=false){
  if(alpha<.005)return;
  const area=Math.abs(dst.reduce((sum,p,i)=>sum+p[0]*dst[(i+1)%4][1]-p[1]*dst[(i+1)%4][0],0))/2;if(area<2)return;
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([...dst[0],...dst[1],...dst[3],...dst[2]]),gl.STREAM_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,textures[id]);gl.uniform2f(loc.imageSize,W,H);
  gl.uniformMatrix3fv(loc.dstInv,false,col(inv(quadMatrix(dst))));gl.uniformMatrix3fv(loc.srcMap,false,col(quadMatrix(src)));
  gl.uniform1f(loc.alpha,alpha);gl.uniform1f(loc.shade,shade);gl.uniform1f(loc.solid,solid?1:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 function shadow(dst,alpha){gl.enable(gl.SCISSOR_TEST);gl.scissor(100,H-823,544,704);draw(0,closedPlane,dst,alpha,1,true);gl.disable(gl.SCISSOR_TEST)}
 return {canvas,draw,shadow};
}
Promise.all([load('assets/133.webp'),load('assets/134.webp')]).then(([shut,opened])=>{
 const c=document.createElement('canvas');c.width=W;c.height=H;c.className='ward-photo-canvas';c.setAttribute('aria-hidden','true');
 const ctx=c.getContext('2d',{alpha:false});if(!ctx)return;
 let gpu=null;try{gpu=makeGPU(shut,opened)}catch{}
 let display=gpu?gpu.canvas:c;display.dataset.engine=gpu?'webgl':'canvas';
 const base=document.createElement('canvas');base.width=W;base.height=H;const bc=base.getContext('2d',{alpha:false});
 bc.drawImage(shut,0,0,W,H);
 drawProjected(bc,opened,openPlane,closedPlane,9,12);
 const leaves=front.map((q,index)=>({
  front: texture(shut,q),back:texture(opened,sourceBacks[index]),frontSource:q,backSource:sourceBacks[index],
  q,finish:projectOpen(sourceBacks[index]),left:hinges[index]==='left',
  max:maxAngles[index]*Math.PI/180,delay:delays[index]
 }));
 const rect=[[0,0],[150,0],[150,730],[0,730]];
 let p=ward.classList.contains('open')?1:0,target=p,velocity=0,last=0,raf=0,visible=true;
 const noMotion=()=>document.documentElement.dataset.motion==='off'||(!document.documentElement.dataset.motion&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 function panel(d,t){
  const u=ease((t-d.delay)/(1-d.delay*.9)),angle=u*d.max,cs=Math.cos(angle),sn=Math.sin(angle),endCs=Math.cos(d.max),endSn=Math.sin(d.max);
  const a=d.left?0:1,b=d.left?3:2,c=d.left?1:0,e=d.left?2:3;
  const hingeT=d.q[a],hingeB=d.q[b],closedT=d.q[c],closedB=d.q[e],endT=d.finish[c],endB=d.finish[e];
  function free(hinge,closed,end){
   return [hinge[0]+(closed[0]-hinge[0])*cs+(end[0]-hinge[0]-(closed[0]-hinge[0])*endCs)*sn/endSn,
    closed[1]+(end[1]-closed[1])*sn/endSn];
  }
  const ft=free(hingeT,closedT,endT),fb=free(hingeB,closedB,endB);
  const q=d.left?[hingeT,ft,fb,hingeB]:[ft,hingeT,hingeB,fb];
  return {q,angle,sn,u};
 }
 function renderGPU(){
  const all=[[0,0],[W,0],[W,H],[0,H]];
  gpu.draw(0,all,all);
  if(p<=.0001){display.dataset.progress='0';return;}
  gpu.draw(1,openPlane,closedPlane);
  const shapes=leaves.map(d=>panel(d,p));
  for(let i=0;i<shapes.length;i++){
   const {q,sn,u}=shapes[i];
   if(u>.02&&u<.98)gpu.shadow(q.map(([x,y])=>[x+(i<2?3:-3)*sn,y+2*sn]),.075*sn);
  }
  for(const i of [0,3,1,2]){
   const d=leaves[i],{q,angle,sn,u}=shapes[i],blend=Math.max(ease((angle-Math.PI*.42)/(Math.PI*.15)),ease((u-.83)/.17));
   // The exact photo texture is projected once, not cut into dozens of triangles.
   if(blend<.995)gpu.draw(0,d.frontSource,q,1,1-.085*sn);
   if(blend>.005)gpu.draw(1,d.backSource,q,blend,1-.025*sn);
  }
  if(p<.055)gpu.draw(0,all,all,1-ease(p/.055));
  display.dataset.progress=p.toFixed(3);
 }
 function render(){
  if(gpu){renderGPU();return;}
  if(p<=.0001){ctx.drawImage(shut,0,0,W,H);c.dataset.progress='0';return}
  ctx.drawImage(base,0,0);
  // Shadows are restricted to the cabinet interior: the walls and room retain constant exposure.
  const shapes=leaves.map(d=>panel(d,p));
  ctx.save();path(ctx,closedPlane);ctx.clip();
  for(let i=0;i<shapes.length;i++){
   const {q,sn,u}=shapes[i];
   if(u<.015||u>.985)continue;
   ctx.save();ctx.shadowColor='rgba(20,18,14,'+(.18*sn).toFixed(3)+')';ctx.shadowBlur=9*sn;ctx.shadowOffsetX=4*(i<2?1:-1)*sn;ctx.shadowOffsetY=3*sn;
   ctx.fillStyle='rgba(35,32,28,'+(.055*sn).toFixed(3)+')';path(ctx,q);ctx.fill();ctx.restore();
  }
  ctx.restore();
  // Draw outer leaves first, then the narrow central leaves in front.
  for(const i of [0,3,1,2]){
   const d=leaves[i],{q,angle,sn,u}=shapes[i];
   const width=Math.abs(q[1][0]-q[0][0])+Math.abs(q[2][0]-q[3][0]);
   // As the face turns edge-on, a slender real panel edge remains visible instead of vanishing.
   if(width<4){ctx.strokeStyle='#777772';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);ctx.lineTo(q[3][0],q[3][1]);ctx.stroke();continue;}
   const back=ease((angle-Math.PI*.42)/(Math.PI*.15));
   const blend=Math.max(back,ease((u-.83)/.17));
   // Draw the two real textures with continuous blend through the edge-on phase.
   if(blend<.995)drawProjected(ctx,d.front,rect,q,5,4,1);
   if(blend>.005)drawProjected(ctx,d.back,rect,q,4,4,blend);
   // A narrow thickness line catches the changing light, with no change to the room plate.
   ctx.save();ctx.strokeStyle='rgba(255,255,255,'+(.12*Math.sin(angle)).toFixed(2)+')';ctx.lineWidth=1.6;
   const fi=d.left?1:0,bi=d.left?2:3;ctx.beginPath();ctx.moveTo(...q[fi]);ctx.lineTo(...q[bi]);ctx.stroke();ctx.restore();
  }
  // Seamless match to the original closed photo at the final millimetres of movement.
  if(p<.055){ctx.save();ctx.globalAlpha=1-ease(p/.055);ctx.drawImage(shut,0,0,W,H);ctx.restore()}
  c.dataset.progress=p.toFixed(3);
 }
 function tick(now){
  raf=0;if(!visible||document.hidden)return;
  if(noMotion()){p=target;velocity=0;render();return}
  const dt=last?Math.min(.035,(now-last)/1000):.016;last=now;
  velocity+=(target-p)*56*dt;velocity*=Math.exp(-12*dt);
  p+=velocity*dt;
  if(p<0||p>1){p=clamp(p);velocity=0}
  if(Math.abs(p-target)<.0015&&Math.abs(velocity)<.01){p=target;velocity=0}
  render();
  if(p!==target||Math.abs(velocity)>.001)raf=requestAnimationFrame(tick);
 }
 function request(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick)}
 render();ward.append(display);ward.classList.add('photo-motion');
 if(gpu)display.addEventListener('webglcontextlost',event=>{event.preventDefault();gpu=null;display.replaceWith(c);display=c;c.dataset.engine='canvas';render()});
 new MutationObserver(()=>{const next=ward.classList.contains('open')?1:0;if(next!==target){target=next;last=0;request()}}).observe(ward,{attributes:true,attributeFilter:['class']});
 new MutationObserver(()=>request()).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
 if(typeof IntersectionObserver==='function'){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;if(visible)request()},{rootMargin:'60px'});observer.observe(ward)}
 document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)request()});
}).catch(()=>{});
})();
