/* A circular, continuously moving reel; the original six buttons remain interactive. */
(() => {
  'use strict';
  const bridge=window.mebelArc;
  const track=document.getElementById('arc-track');
  if(!bridge||!track||typeof requestAnimationFrame!=='function')return;
  const shots=bridge.shots,count=shots.length,arc=track.closest('.arc'),nav=document.querySelector('.hero-nav');
  const dialog=document.getElementById('lightbox'),live=nav&&nav.querySelector('.now');
  const media=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  const mod=(v,n)=>((v%n)+n)%n;
  // Match the exact original curved perspective at each integer slot.
  const x=[0,104.6,212,327],rot=[0,11,20,24],scale=[1,1.038,1.14,1.24];
  const sample=(a,t)=>{const i=Math.min(2,Math.floor(t));return a[i]+(a[i+1]-a[i])*(t-i);};
  let phase=bridge.index,active=false,intersecting=false,hover=false,focus=false,held=false;
  let frame=0,last=null,manual=null,touchTimer=0,announced=bridge.index;
  const visible=()=>intersecting&&!document.hidden&&!(dialog&&dialog.open);
  const paused=()=>hover||focus||held;
  const motion=()=>root.dataset.motion?root.dataset.motion==='on':!(media&&media.matches);
  function paint(){
    for(let i=0;i<count;i++){
      const rel=mod(i-phase+count/2,count)-count/2;
      const a=Math.min(3,Math.abs(rel)),sign=Math.sign(rel),el=shots[i];
      el.style.setProperty('--mq-x',(sign*sample(x,a)).toFixed(3)+'%');
      el.style.setProperty('--mq-ry',(-sign*sample(rot,a)).toFixed(3)+'deg');
      el.style.setProperty('--mq-s',sample(scale,a).toFixed(4));
    }
  }
  function select(index){
    index=mod(index,count);
    if(announced!==index){announced=index;bridge.select(index);}
  }
  function refreshLive(){
    if(live)live.setAttribute('aria-live',active&&!paused()&&!manual?'off':'polite');
  }
  function schedule(){
    refreshLive();
    if(!active||!visible()||(paused()&&!manual)){
      if(frame)cancelAnimationFrame(frame);
      frame=0;last=null;
      if(manual)manual.started=null;
      return;
    }
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!active||!visible()||(paused()&&!manual)){last=null;return;}
    if(manual){
      if(manual.started===null){manual.started=now;manual.from=phase;}
      const t=Math.min(1,(now-manual.started)/manual.duration);
      const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
      phase=manual.from+(manual.target-manual.from)*ease;
      if(t>=1){phase=manual.target;manual=null;last=null;select(Math.round(phase));}
    }else{
      if(last!==null)phase+=Math.min(64,Math.max(0,now-last))/9000;
      select(Math.round(phase));last=now;
    }
    if(Math.abs(phase)>count*1000&&!manual)phase=mod(phase,count);
    paint();schedule();
  }
  function syncMotion(){
    const on=motion();
    if(on===active){schedule();return;}
    active=on;
    if(active){
      phase=bridge.index;announced=bridge.index;
      paint();track.classList.add('marquee-active');
    }else{
      manual=null;phase=Math.round(phase);select(phase);
      track.classList.remove('marquee-active');
      shots.forEach(el=>['--mq-x','--mq-ry','--mq-s'].forEach(k=>el.style.removeProperty(k)));
    }
    schedule();
  }
  function setFocus(){
    const el=document.activeElement;
    focus=!!(el&&((arc&&arc.contains(el))||(nav&&nav.contains(el))));
    schedule();
  }
  function hold(){clearTimeout(touchTimer);held=true;schedule();}
  function release(){clearTimeout(touchTimer);touchTimer=setTimeout(()=>{held=false;schedule();},1200);}
  for(const el of [arc,nav].filter(Boolean)){
    el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule();}});
    el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;schedule();}});
    el.addEventListener('focusin',setFocus);
    el.addEventListener('focusout',()=>setTimeout(setFocus,0));
    el.addEventListener('touchstart',hold,{passive:true});
    el.addEventListener('touchend',release,{passive:true});
    el.addEventListener('touchcancel',release,{passive:true});
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      intersecting=entries.some(e=>e.isIntersecting&&e.intersectionRatio>.02);schedule();
    },{threshold:[0,.02]}).observe(arc);
  }else{
    const check=()=>{const r=arc.getBoundingClientRect();intersecting=r.bottom>0&&r.top<innerHeight;schedule();};
    addEventListener('scroll',check,{passive:true});addEventListener('resize',check);check();
  }
  document.addEventListener('visibilitychange',schedule);
  if('MutationObserver' in window){
    new MutationObserver(syncMotion).observe(root,{attributes:true,attributeFilter:['data-motion']});
    if(dialog)new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:['open']});
  }
  if(media){
    if(media.addEventListener)media.addEventListener('change',syncMotion);
    else if(media.addListener)media.addListener(syncMotion);
  }
  window.mebelMarquee={
    step(delta){
      if(!active)return false;
      const target=(manual?manual.target:Math.round(phase))+delta;
      manual={from:phase,target,started:null,duration:Math.min(950,620+Math.max(0,Math.abs(target-phase)-1)*100)};
      if(live)live.setAttribute('aria-live','polite');
      select(target);last=null;
      if(!visible()){phase=target;manual=null;paint();}
      schedule();return true;
    }
  };
  syncMotion();
})();
