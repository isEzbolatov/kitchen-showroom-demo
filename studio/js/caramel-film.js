/* Caramel only: photo details and an uninterrupted, borderless film. */
(function(){
  function ready(){
    if(!window.SHOWROOM_DATA || SHOWROOM_DATA.slug!=="caramel") return;
    const source="assets/clients/caramel/";
    const photos=[
      {src:"kitchen-alex-2.jpg",pos:"53% 37%",alt:"Древесный декор фасадов в П-образной кухне"},
      {src:"kitchen-ilya-3.jpg",pos:"64% 30%",alt:"Матовые светлые фасады готовой кухни"},
      {src:"kitchen-alex-3.jpg",pos:"72% 54%",alt:"Столешница и фартук с текстурой камня"},
      {src:"kitchen-alex-1.jpg",pos:"48% 58%",alt:"Чёрный профиль без накладных ручек"}
    ];
    document.querySelectorAll(".materials-ledger .material-row").forEach((row,i)=>{
      const p=photos[i];if(!p)return;
      const image=document.createElement("img");image.className="material-detail-photo";image.src=source+p.src;image.alt=p.alt;image.loading="lazy";image.decoding="async";image.width=720;image.height=424;image.style.objectPosition=p.pos;row.prepend(image);
    });
    const section=document.getElementById("craft");if(!section)return;
    const playIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 10 7-10 7z"/></svg>';
    const pauseIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';
    section.className="caramel-film-section";
    section.setAttribute("aria-labelledby","caramel-film-title");
    section.innerHTML='<div class="container caramel-film-head"><h2 class="caramel-film-title" id="caramel-film-title">От деталей до кухни</h2><p>Точный монтаж, плавное закрывание и внимание к каждой детали.</p></div><div class="caramel-film-stage"><video id="caramel-assembly-film" poster="'+source+'assembly-poster.jpg?v=2" muted playsinline loop preload="none" aria-label="Иллюстративный монтаж процесса сборки и установки мебели"><source src="'+source+'assembly-film.mp4?v=2" type="video/mp4"></video><div class="caramel-film-controls"><span class="caramel-film-note">Иллюстрация сборки · Pexels</span><button type="button" class="caramel-film-toggle" aria-label="Воспроизвести видео">'+playIcon+'<span>Смотреть</span></button></div><div class="caramel-film-progress" aria-hidden="true"><span></span></div></div>';
    const video=section.querySelector("video"),button=section.querySelector("button"),progress=section.querySelector(".caramel-film-progress span");
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible=false,manualPause=false,manualPlay=false;
    function reflect(){
      const playing=!video.paused&&!video.ended;
      button.innerHTML=(playing?pauseIcon:playIcon)+'<span>'+(playing?'Пауза':'Смотреть')+'</span>';
      button.setAttribute("aria-label",playing?"Приостановить видео":"Воспроизвести видео");
    }
    function sync(){
      if(visible&&!document.hidden&&!manualPause&&(!reduced.matches||manualPlay)){
        video.muted=true;video.play().catch(reflect);
      }else video.pause();
      reflect();
    }
    button.addEventListener("click",()=>{
      if(video.paused){manualPause=false;manualPlay=true;visible=true}else{manualPause=true;manualPlay=false}
      sync();
    });
    video.addEventListener("play",reflect);video.addEventListener("pause",reflect);video.addEventListener("canplay",()=>{if(visible&&video.paused&&!manualPause)sync()},{once:true});
    video.addEventListener("error",()=>{button.innerHTML=playIcon+'<span>Повторить</span>';button.setAttribute("aria-label","Повторить загрузку видео")});
    video.addEventListener("timeupdate",()=>{if(Number.isFinite(video.duration)&&video.duration>0)progress.style.transform="scaleX("+Math.max(0,Math.min(1,video.currentTime/video.duration))+")"});
    document.addEventListener("visibilitychange",sync);
    if(reduced.addEventListener)reduced.addEventListener("change",sync);
    if("IntersectionObserver" in window){
      new IntersectionObserver(entries=>{visible=entries[0].intersectionRatio>=.38;if(!visible)manualPlay=false;sync()},{threshold:[0,.38,.8]}).observe(video);
      new IntersectionObserver((entries,ob)=>{if(entries[0].isIntersecting){video.preload="metadata";video.load();ob.disconnect()}},{rootMargin:"350px"}).observe(section);
    }else{visible=true;sync()}
  }
  if(window.SHOWROOM_READY)ready();else document.addEventListener("showroom:ready",ready,{once:true});
})();
