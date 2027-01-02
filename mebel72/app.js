(() => {
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const svgs={left:'<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',right:'<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',zoom:'<svg viewBox="0 0 24 24"><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/></svg>'};
const pictures={
 kitchenWarm:{kind:'Кухня',cat:'kitchen',title:'Кухня в тёплой палитре',meta:'Древесная фактура · бежевые фасады · подсветка',photos:[118,117],type:'corner',tone:'Натуральное дерево',source:117},
 kitchenLight:{kind:'Кухня',cat:'kitchen',title:'Светлая прямая кухня',meta:'Встроенная техника · выдвижные системы хранения',photos:[122,121,123,124],type:'straight',tone:'Тёплый беж',source:121},
 kitchenGola:{kind:'Кухня',cat:'kitchen',title:'Угловая кухня Egger',meta:'Матовые фасады · профиль Gola · фото этапа монтажа',photos:[136,135,137],type:'corner',tone:'Серый',source:135},
 wardrobe:{kind:'Шкаф',cat:'storage',title:'Встроенный шкаф',meta:'Распашные фасады · продуманное внутреннее наполнение',photos:[133,134],type:'storage',tone:'Серый',source:133},
 hallway:{kind:'Прихожая',cat:'hall',title:'Компактная прихожая',meta:'Синие фасады МДФ · петли Blum с доводчиками',photos:[125,127,126],type:'hall',tone:'Синий',source:125},
 bathroom:{kind:'Ванная',cat:'bath',title:'Системы хранения в ванной',meta:'Шкафы и полки · рациональное использование ниши',photos:[139,138,141,142],type:'bath',tone:'Тёплый беж',source:138}
};
// A continuous contact sheet. One slot is always just outside the frame.
const heroKeys=['kitchenWarm','kitchenLight','hallway','kitchenGola','wardrobe','bathroom'];
let heroIndex=0,lightboxKey=null,lightboxIndex=0,lightboxTrigger=null;
const reduced=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
let explicitMotion=null;
try{
 const choice=new URLSearchParams(location.search).get('motion');
 if(choice==='on'||choice==='off'){
  explicitMotion=choice;
  try{localStorage.setItem('mebel72-motion',choice)}catch{}
 }else{
  const saved=localStorage.getItem('mebel72-motion');
  if(saved==='on'||saved==='off')explicitMotion=saved;
 }
}catch{}
const motionOn=()=>explicitMotion===null?!reduced.matches:explicitMotion==='on';
const motionToggle=$('#motion-toggle');
function syncMotion(){
 document.documentElement.dataset.motion=motionOn()?'on':'off';
 if(motionToggle){
  motionToggle.hidden=!reduced.matches&&explicitMotion===null;
  motionToggle.textContent=motionOn()?'Отключить анимации':'Включить анимации';
  motionToggle.setAttribute('aria-pressed',String(motionOn()));
 }
}
syncMotion();
let tone='Тёплый беж';
const track=$('#arc-track'), count=heroKeys.length, mod=i=>(i%count+count)%count;
const pad=n=>String(n).padStart(2,'0');
const imagePath=n=>'assets/'+n+'.webp';
const fmt='cubic-bezier(.2,.72,.2,1)';
const flashTimers=new WeakMap();
function flash(el){
 if(!motionOn()||!el)return;
 clearTimeout(flashTimers.get(el));
 el.classList.remove('motion-flash');void el.getBoundingClientRect();
 el.classList.add('motion-flash');
 flashTimers.set(el,setTimeout(()=>el.classList.remove('motion-flash'),360));
}
// The last request wins. Keep the current frame visible until the next is decoded.
function photoViewer(img){
 const frame=document.createElement('span');
 frame.className='photo-frame';
 img.replaceWith(frame);
 frame.append(img);
 let current=img,layer=frame,requestId=0,active=null;
 return async function change(id,alt,step=0,view){
   const ticket=++requestId;
   const source=imagePath(id);
   if(!step&&active)active.finish();
   if(current.getAttribute('src')===source){current.alt=alt;return}
   const next=new Image();
   next.alt=alt;
   next.decoding='async';
   if(view!==undefined)next.dataset.view=view;
   next.src=source;
   // Opening a different project should never show the previous project's photo.
   if(step){
     const prior=active;
     if(prior)prior.accelerate();
     try{
       if(next.decode)await next.decode();
       else if(!next.complete)await new Promise((ok,fail)=>{next.onload=ok;next.onerror=fail});
     }catch{if(!next.naturalWidth)return}
     if(ticket!==requestId||!next.naturalWidth)return;
     if(prior)await prior.done;
     if(ticket!==requestId)return;
   }
   if(current.id){next.id=current.id;current.removeAttribute('id')}
   if(!step||!motionOn()||!current.naturalWidth||!layer.getClientRects().length){
     current.replaceWith(next);current=next;return;
   }
   const old=layer;
   layer=old.cloneNode(false);
   old.setAttribute('aria-hidden','true');
   layer.append(next);
   old.after(layer);
   current=next;
   const x=n=>'translate3d('+(n*Math.sign(step))+'%,0,0)';
   // Use CSS transitions when a browser disables Web Animations.
   // The watchdog also prevents a partially visible photo after rapid navigation.
   const transition='transform 490ms cubic-bezier(.22,.72,.24,1), opacity 490ms cubic-bezier(.22,.72,.24,1)';
   let complete,timer;
   const done=new Promise(resolve=>{complete=resolve});
   const entering=layer;
   old.style.transform=x(0);old.style.opacity='1';
   entering.style.transform=x(100);entering.style.opacity='1';
   const finish=()=>{
     if(active?.finish!==finish)return;
     active=null;clearTimeout(timer);
     entering.removeEventListener('transitionend',onEnd);
     old.remove();entering.style.transform='';entering.style.opacity='';entering.style.transition='';
     complete();
   };
   const onEnd=e=>{if(e.target===entering&&e.propertyName==='transform')finish()};
   active={done,finish,accelerate(){clearTimeout(timer);timer=setTimeout(finish,145)}};
   entering.addEventListener('transitionend',onEnd);
   void entering.getBoundingClientRect();
   old.style.transition=transition;entering.style.transition=transition;
   old.style.transform=x(-27);old.style.opacity='.48';entering.style.transform=x(0);
   timer=setTimeout(finish,620);
 };
}
function swipe(el,onMove){
 let start;
 el.addEventListener('touchstart',e=>{
   const t=e.touches[0];
   start=e.touches.length===1&&(!window.visualViewport||window.visualViewport.scale<=1.01)?[t.clientX,t.clientY]:null
 },{passive:true});
 el.addEventListener('touchcancel',()=>start=null,{passive:true});
 el.addEventListener('touchend',e=>{
   if(!start||e.touches.length)return;
   const t=e.changedTouches[0],x=t.clientX-start[0],y=t.clientY-start[1];
   start=null;
   if(Math.abs(x)>Math.max(34,Math.abs(y)*1.45)){
     if(e.cancelable)e.preventDefault();
     onMove(x>0?-1:1);
   }
 },{passive:false});
}
const shots=heroKeys.map((key,i)=>{
 const p=pictures[key],el=i?document.createElement('button'):track.querySelector('.shot');
 if(i){
   const img=new Image();img.draggable=false;img.alt=p.title;img.decoding='async';
   img.src=imagePath(p.photos[0]);el.className='shot';el.type='button';el.append(img);
   el.dataset.id=i;track.append(el);
 }
 el.onclick=()=>openLightbox(key,0,el);
 el.setAttribute('aria-label','Открыть проект «'+p.title+'»');
 return el;
});
function showArc(delta=0,fromMarquee=false){
 if(delta&&!fromMarquee&&window.mebelMarquee&&window.mebelMarquee.step(delta))return;
 heroIndex=mod(heroIndex+delta);
 for(const [i,el] of shots.entries()){
   let slot=mod(i-heroIndex+3)-3;
   if(slot===-3&&delta<0)slot=3;
   const prev=Number(el.dataset.slot);
   if(Math.abs(slot-prev)>1||!delta){
     el.style.transition='none';
     el.dataset.slot=String(delta?3*Math.sign(slot):slot);
     el.getBoundingClientRect();
     el.style.transition='';
   }
   el.dataset.slot=String(slot);
   el.tabIndex=slot===0?0:-1;
   el.setAttribute('aria-hidden',String(Math.abs(slot)>2));
 }
 const p=pictures[heroKeys[heroIndex]];
 $('#hero-title').textContent=p.title;
 $('#hero-count').textContent=pad(heroIndex+1)+' / '+pad(count);
 if(delta&&!fromMarquee)flash($('#hero-title'));
}
showArc();
window.mebelArc={shots,get index(){return heroIndex},select(index){const d=mod(index)-heroIndex;if(d)showArc(d,true);}};
$('#hero-prev').onclick=()=>showArc(-1);
$('#hero-next').onclick=()=>showArc(1);
$('#hero-title').onclick=()=>openLightbox(heroKeys[heroIndex],0,$('#hero-title'));
$('.hero').addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();showArc(e.key==='ArrowLeft'?-1:1);
   if(e.target.classList.contains('shot'))shots[heroIndex].focus({preventScroll:true});
 }
});
swipe(track,showArc);
const ward=$('#ward'),inspect=$('#inspect');
function showWard(open){
 ward.classList.toggle('open',open);
 ward.setAttribute('aria-pressed',String(open));
 const label=open?'Закрыть шкаф':'Открыть шкаф';
 ward.setAttribute('aria-label',label);
 inspect.setAttribute('aria-expanded',String(open));
 inspect.querySelector('span').textContent=label;
}
inspect.onclick=ward.onclick=()=>showWard(!ward.classList.contains('open'));
swipe(ward,d=>showWard(d===1));
function renderCards(){const grid=$('#project-grid');let f=document.createDocumentFragment();for(const [key,p] of Object.entries(pictures)){let article=document.createElement('article');article.className='project-card';article.dataset.cat=p.cat;let media=document.createElement('div');media.className='project-image';let img=document.createElement('img');img.src='assets/'+p.photos[0]+'.webp';img.alt=p.title;img.loading='eager';img.decoding='async';media.append(img);const showPhoto=photoViewer(img);let zoom=document.createElement('button');zoom.type='button';zoom.setAttribute('aria-label','Открыть фото: '+p.title);zoom.innerHTML='<span class="zoom-icon">'+svgs.zoom+'</span>';let pos=0;zoom.onclick=()=>openLightbox(key,pos,zoom);media.append(zoom);article.append(media);
 const nav=document.createElement('div');nav.className='card-nav';const counter=document.createElement('span');counter.className='photo-count';counter.setAttribute('aria-live','polite');counter.textContent='1 / '+p.photos.length;nav.append(counter);
 const update=d=>{pos=(pos+d+p.photos.length)%p.photos.length;showPhoto(p.photos[pos],p.title+' — ракурс '+(pos+1),d);counter.textContent=(pos+1)+' / '+p.photos.length;};
 for(const [label,icon,d] of [['Предыдущий ракурс',svgs.left,-1],['Следующий ракурс',svgs.right,1]]){let b=document.createElement('button');b.type='button';b.className='icon-btn';b.setAttribute('aria-label',label+': '+p.title);b.innerHTML=icon;b.onclick=()=>update(d);nav.append(b);}media.append(nav);swipe(media,update);
 const copy=document.createElement('div');copy.className='project-copy';let kind=document.createElement('p');kind.className='project-kind';kind.textContent=p.kind;let h=document.createElement('h3');h.textContent=p.title;let meta=document.createElement('p');meta.className='project-meta';meta.textContent=p.meta;let apply=document.createElement('button');apply.className='project-apply';apply.type='button';apply.innerHTML='Рассчитать проект <span aria-hidden="true">→</span>';apply.onclick=()=>applyProject(p);let source=document.createElement('a');source.className='project-source';source.textContent='В Telegram ↗';source.href='https://t.me/mebel_72ru/'+p.source;source.target='_blank';source.rel='noopener noreferrer';copy.append(kind,h,meta,apply,source);article.append(copy);f.append(article);}grid.append(f);}
renderCards();
$$('.filter').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.filter;$$('.filter').forEach(x=>{x.classList.toggle('is-active',x===b);x.setAttribute('aria-pressed',String(x===b))});$$('.project-card').forEach(x=>{x.hidden=v!=='all'&&x.dataset.cat!==v;if(!x.hidden){x.classList.add('visible');flash(x)}});$('.extra-project').hidden=v!=='all';}));
const dialog=$('#lightbox');
const showFull=photoViewer($('#lightbox-image'));
function refreshLightbox(step=0){const p=pictures[lightboxKey];showFull(p.photos[lightboxIndex],p.title+' — ракурс '+(lightboxIndex+1),step);$('#lightbox-caption').textContent=p.title+' · '+(lightboxIndex+1)+' / '+p.photos.length;}
function openLightbox(key,idx,trigger){lightboxKey=key;lightboxIndex=idx;lightboxTrigger=trigger;refreshLightbox();if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');$('#lightbox-close').focus();}
function stepLightbox(d){if(!lightboxKey)return;const p=pictures[lightboxKey];lightboxIndex=(lightboxIndex+d+p.photos.length)%p.photos.length;refreshLightbox(d);}
$('#lightbox-close').onclick=()=>dialog.close?dialog.close():dialog.removeAttribute('open');$('#lightbox-prev').onclick=()=>stepLightbox(-1);$('#lightbox-next').onclick=()=>stepLightbox(1);dialog.addEventListener('close',()=>lightboxTrigger?.focus());dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')stepLightbox(-1);if(e.key==='ArrowRight')stepLightbox(1)});

// In the materials view a detail always opens its original, uncropped photo.
const materialPhoto=$('.material-photo'),samples=$$('.sample');
const details=[['kitchenWarm',1,'Древесный декор и светлая подсветка'],['kitchenLight',2,'Выдвижная корзина под столешницей'],['kitchenGola',2,'Профиль вдоль нижнего ряда угловой кухни']];
const showMaterial=photoViewer(materialPhoto.querySelector('img'));
let picked=0;
function selectDetail(index){
 const step=Math.sign(index-picked);
 picked=(index+samples.length)%samples.length;
 samples.forEach((s,i)=>s.setAttribute('aria-pressed',String(i===picked)));
 showMaterial(samples[picked].dataset.photo,details[picked][2],step,picked);
}
samples.forEach((s,i)=>s.onclick=()=>selectDetail(i));
materialPhoto.onclick=()=>openLightbox(details[picked][0],details[picked][1],materialPhoto);
swipe(materialPhoto,d=>selectDetail(picked+d));
swipe($('.lightbox-media'),stepLightbox);
dialog.addEventListener('click',e=>{if(e.target===dialog&&dialog.close)dialog.close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.hasAttribute('open')&&!dialog.close){dialog.removeAttribute('open');lightboxTrigger?.focus()}});
const rise=$$('.feature-copy,.section-head,.project-card,.extra-project,.materials-section h2,.samples,.material-photo,.steps li,.contact-card');
let revealObserver=null,queued=false;
function scanReveal(){
 queued=false;
 if(!motionOn())return;
 for(const el of rise){
  if(el.classList.contains('wait')&&!el.classList.contains('visible')&&!el.hidden&&el.getBoundingClientRect().top<=innerHeight*.98){
   el.classList.add('visible');
   revealObserver?.unobserve(el);
  }
 }
}
function queueReveal(){if(!queued){queued=true;requestAnimationFrame(scanReveal)}}
function setupReveal(){
 if(revealObserver){revealObserver.disconnect();revealObserver=null}
 if(!motionOn()){
  rise.forEach(el=>{el.classList.remove('wait');el.classList.add('visible')});
  return;
 }
 if(typeof IntersectionObserver==='function'){
  try{
   revealObserver=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
     e.target.classList.add('visible');revealObserver?.unobserve(e.target);
    }
   },{rootMargin:'0px 0px -3% 0px',threshold:0});
  }catch{revealObserver=null}
 }
 for(const el of rise){
  if(!el.hidden&&el.getBoundingClientRect().top>innerHeight*.94){
   el.classList.remove('visible');el.classList.add('wait');revealObserver?.observe(el);
  }else if(!el.hidden){el.classList.add('visible')}
 }
 scanReveal();
}
setupReveal();
// The scroll/resize fallback catches throttled or missing IntersectionObserver.
window.addEventListener('scroll',queueReveal,{passive:true});
window.addEventListener('resize',queueReveal,{passive:true});
window.addEventListener('pageshow',queueReveal);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)queueReveal()});
function changeMotion(){
 syncMotion();setupReveal();
}
if(motionToggle)motionToggle.addEventListener('click',()=>{
 explicitMotion=motionOn()?'off':'on';
 try{localStorage.setItem('mebel72-motion',explicitMotion)}catch{}
 try{const u=new URL(location.href);if(u.searchParams.has('motion')){u.searchParams.delete('motion');history.replaceState(null,'',u)}}catch{}
 changeMotion();
});
if(typeof reduced.addEventListener==='function')reduced.addEventListener('change',changeMotion);
else if(typeof reduced.addListener==='function')reduced.addListener(changeMotion);
let drawingKey='';
function sketch(){
 const id=selected('type'),t=types[id],m=Number(size.value),svg=$('#sketch');
 const color=$('.tone.is-active').style.getPropertyValue('--swatch');
 const data=[id,m,color,selected('facade'),form.querySelector('[value=led]').checked,form.querySelector('[value=gola]').checked].join('|');
 if(drawingKey===data)return;
 const sameType=drawingKey.startsWith(id+'|');
 drawingKey=data;
 const width=Math.round(162+196*(m-t.min)/(t.max-t.min)),x=(480-width)/2,end=x+width,mid=240;
 const line=d=>'<path d="'+d+'"/>',box=(a,b,w,h,c='none')=>'<rect x="'+a+'" y="'+b+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const run=(a,b,w,h,n,horizontal=false)=>{
  let s=box(a,b,w,h,color);
  for(let i=1;i<n;i++)s+=line('M'+(a+i*w/n)+' '+b+'v'+h);
  if(horizontal)s+=line('M'+a+' '+(b+h/2)+'h'+w);
  return s;
 };
 const n=Math.max(2,Math.min(8,Math.round(m/.6)));
 let s=line('M'+(x-18)+' 128H'+(end+18));
 if(id==='storage'){
   s+=run(x,13,width,111,n);
   for(let i=1;i<n;i+=2)s+=line('M'+(x+width*i/n-3)+' 62v23m6-23v23');
 }else if(id==='hall'){
   s+=run(x,13,width*.48,111,2)+run(x+width*.48,97,width*.52,27,2);
   s+=line('M'+(x+width*.48)+' 14H'+end+'v83M'+(x+width*.48)+' 32H'+end);
   for(const part of [.58,.74,.9])s+=line('M'+(x+width*part)+' 43v6q4 4 5-1');
 }else if(id==='bath'){
   s+=box(x+width*.06,14,width*.57,58)+run(x,85,width*.7,31,2,true)+run(x+width*.74,14,width*.26,102,1,true);
   s+=line('M'+(x+width*.29)+' 84v-10h8v4');
 }else if(id==='tv'){
   s+=box(mid-width*.26,13,width*.52,68)+box(mid-width*.26+4,17,width*.52-8,60,'var(--line)')+run(x,96,width,23,n);
 }else{
   const tower=width*.2,a=x+tower,w=width-tower;
   s+=run(x,13,tower,111,1)+box(x+4,52,tower-8,30,'var(--surface)')+line('M'+(x+8)+' 59h'+(tower-16));
   s+=run(a,13,w,34,n-1)+run(a,85,w,39,n-1)+line('M'+a+' 81H'+end+'V47M'+(end-w*.28)+' 81V68q0-9 10-6v4');
   if(id==='corner')s+=line('M'+end+' 13l28 12v28l-28-6m0 34 28-7v40l-28 10m28-71v21');
   if(form.querySelector('[value=led]').checked)s+='<path stroke="#e9b05d" stroke-width="3" d="M'+a+' 50H'+end+'"/>';
   if(form.querySelector('[value=gola]').checked)s+=line('M'+a+' 90H'+end);
 }
 s+='<g opacity=".65">'+line('M'+x+' 135v12m0-6H'+end+'m0-6v12M'+(x-3)+' 144l6-6M'+(end-3)+' 144l6-6')+'</g>';
 s+='<text x="240" y="160" fill="currentColor" stroke="none" text-anchor="middle" font-size="12">'+(id==='corner'?'Две стены · ':'')+meter(m)+'</text>';
 svg.innerHTML=s;
 if(!sameType)flash(svg);
}
const types={straight:{name:'Прямая кухня',min:1.5,max:6,size:3,base:[28000,44000],label:'Длина вдоль стены'},corner:{name:'Угловая кухня',min:2,max:7,size:3.8,base:[33000,49000],label:'Сумма длин двух стен'},storage:{name:'Шкаф / гардеробная',min:1,max:4.5,size:2.4,base:[22000,34000],label:'Ширина шкафа'},hall:{name:'Прихожая',min:.8,max:4,size:1.8,base:[20000,32000],label:'Ширина прихожей'},bath:{name:'Мебель для ванной',min:.6,max:3,size:1.3,base:[26000,39000],label:'Общая ширина мебели'},tv:{name:'ТВ-зона',min:1,max:5,size:2.6,base:[22000,35000],label:'Ширина ТВ-зоны'}};
const facades={egger:{name:'ЛДСП Egger',cost:[0,0]},mdf:{name:'МДФ в ПВХ',cost:[4200,7600]}};
const options={blum:{name:'Доводчики Blum',price:[8000,13500]},boyard:{name:'Ящики Boyard',price:[6000,10000]},gola:{name:'Профиль Gola',price:[7000,12500]},led:{name:'LED-подсветка',price:[4500,8500]}};
const meter=n=>Number(n).toFixed(1).replace('.',',')+' м';const rubles=new Intl.NumberFormat('ru-RU');const money=n=>rubles.format(Math.round(n/500)*500);const range=(a,b)=>a===0&&b===0?'В базе':money(a)+' – '+money(b)+' ₽';
const form=$('#calc-form'),size=$('#size');let request='';
function selected(name){return form.querySelector('input[name="'+name+'"]:checked')?.value}
function setTone(t){tone=t;$$('.tone').forEach(b=>{const v=b.dataset.tone===t;b.classList.toggle('is-active',v);b.setAttribute('aria-pressed',String(v))});$('#tone-value').textContent=t;}
$$('.tone').forEach(b=>b.onclick=()=>{setTone(b.dataset.tone);calculate()});
function setType(id,reset){const t=types[id];if(!t)return;form.querySelector('input[name="type"][value="'+id+'"]').checked=true;size.min=t.min;size.max=t.max;if(reset)size.value=t.size;else size.value=Math.min(t.max,Math.max(t.min,Number(size.value)));$('#size-label').textContent=t.label;$('#min-size').textContent=meter(t.min);$('#max-size').textContent=meter(t.max);const isKitchen=id==='straight'||id==='corner';$('#gola-option').hidden=!isKitchen;const g=form.querySelector('input[value=gola]');g.disabled=!isKitchen;if(!isKitchen)g.checked=false;}
function calculate(){sketch();const t=types[selected('type')],f=facades[selected('facade')],m=Number(size.value);const chosen=$$('input[name=option]:checked:not(:disabled)').map(i=>options[i.value]);const base=t.base.map(x=>Math.round(x*m/500)*500),fac=f.cost.map(x=>Math.round(x*m/500)*500),extra=[0,0];for(const o of chosen){extra[0]+=o.price[0];extra[1]+=o.price[1]};const total=range(base[0]+fac[0]+extra[0],base[1]+fac[1]+extra[1]);$('#size-value').textContent=meter(m);$('#estimate-summary').textContent=t.name+' · '+meter(m)+' · '+f.name+' · '+tone;$('#base-price').textContent=range(...base);$('#facade-price').textContent=range(...fac);$('#options-price').textContent=range(...extra);$('#estimate-total').textContent=total;$('#mobile-total').textContent=total;const comment=$('#comment').value.trim();request=['Даниил, здравствуйте! Хочу обсудить мебель на заказ в Тюмени.',t.name,'Размер: '+meter(m),'Фасады: '+f.name,'Оттенок: '+tone,'Комплектация: '+(chosen.map(o=>o.name).join(', ')||'Определимся при расчёте'),...(comment?['Пожелания: '+comment]:[]),'Подскажите, пожалуйста, стоимость по этим параметрам.'].join('\n');$('#telegram-request').href='https://t.me/danila_po_vsem_voprosam?text='+encodeURIComponent(request);}
form.addEventListener('input',e=>{if(e.target.name==='type')setType(e.target.value,true);calculate()});$('#comment').addEventListener('input',calculate);form.addEventListener('submit',e=>e.preventDefault());
function applyProject(p){setType(p.type,true);setTone(p.tone);if(p.type==='hall'||p.type==='tv')form.querySelector('input[value=mdf]').checked=true;else form.querySelector('input[value=egger]').checked=true;form.querySelector('[value=led]').checked=p===pictures.kitchenWarm;form.querySelector('[value=gola]').checked=p===pictures.kitchenGola;calculate();$('#calculator').scrollIntoView({behavior:motionOn()?'smooth':'auto',block:'start'});}
$('#copy-request').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(request);$('#copy-status').textContent='Заявка скопирована.'}catch{const t=document.createElement('textarea');t.value=request;t.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();$('#copy-status').textContent=ok?'Заявка скопирована.':'Не удалось скопировать. Откройте заявку в Telegram.'}});
$('#tv-calc').onclick=()=>applyProject({type:'tv',tone:'Натуральное дерево'});
setType('straight',true);calculate();
const mobileBar=$('#mobile-estimate');if('IntersectionObserver' in window){let fieldsVisible=false,estimateVisible=false;const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.target===form)fieldsVisible=entry.isIntersecting;else estimateVisible=entry.isIntersecting;}mobileBar.hidden=!fieldsVisible||estimateVisible;},{threshold:0});observer.observe(form);observer.observe($('#estimate'));}
const nav=$('#nav'),menu=$('#menu');function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню')}menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')});nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu()});
const theme=$('#theme');function setTheme(dark){document.documentElement.dataset.theme=dark?'dark':'light';theme.setAttribute('aria-pressed',String(dark));theme.setAttribute('aria-label',dark?'Переключить на светлую тему':'Переключить на тёмную тему');try{localStorage.setItem('mebel72-theme',dark?'dark':'light')}catch{};document.querySelector('meta[name=theme-color]').content=dark?'#1f211c':'#f8f6f1'}try{setTheme(localStorage.getItem('mebel72-theme')==='dark')}catch{setTheme(false)}theme.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme!=='dark'));
})();
