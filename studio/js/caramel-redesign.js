/* Caramel-only copy and navigation refinements. */
(function(){
  function ready(){
    if(!window.SHOWROOM_DATA||SHOWROOM_DATA.slug!=="caramel")return;
    document.documentElement.dataset.client="caramel";
    const text=(s,t)=>{const e=document.querySelector(s);if(e)e.textContent=t};
    text("#calculator .section-heading-col h2","Рассчитайте стоимость");
    text("#calculator .section-heading-col .section-lead","Выберите размеры, фасады и комплектацию.");
    text("#panel-calc .pro-panel:nth-child(1) h3","Планировка и размеры");
    text("#panel-calc .pro-panel:nth-child(2) h3","Фасады и оттенок");
    text("#panel-calc .pro-panel:nth-child(3) h3","Комплектация");
    text("#panel-calc .pro-panel:nth-child(3) .group-hint","Дополнения к проекту");
    text(".sheet-note","Предварительный расчёт. Итоговая стоимость после замера и согласования проекта.");
    text("#stages .section-heading-col h2","От идеи до монтажа");
    text("#stages .section-heading-col .section-lead","Пять шагов, с понятными сроками и стоимостью.");
    text(".faq-intro h3","Частые вопросы");
    text("#materials .section-heading-col h2","Материалы");
    text("#panel-sketch h3","Расчёт по эскизу");
    text("#panel-measure h3","Бесплатный замер");
    const header=document.querySelector(".footer-inner");
    if(header&&!header.querySelector(".caramel-footer-heading")){
      const h=document.createElement("h2");h.className="caramel-footer-heading";h.textContent="Давайте обсудим вашу кухню.";header.prepend(h);
    }
    const nav=document.querySelector(".main-nav");
    const toggle=document.createElement("button");toggle.type="button";toggle.className="caramel-menu";toggle.setAttribute("aria-label","Меню");toggle.setAttribute("aria-expanded","false");
    toggle.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    if(nav){
      nav.id="caramel-nav";toggle.setAttribute("aria-controls",nav.id);
      document.querySelector(".header-actions").prepend(toggle);
      const close=()=>{nav.classList.remove("caramel-open");toggle.setAttribute("aria-expanded","false")};
      toggle.addEventListener("click",()=>{const open=!nav.classList.contains("caramel-open");nav.classList.toggle("caramel-open",open);toggle.setAttribute("aria-expanded",String(open))});
      nav.addEventListener("click",e=>{if(e.target.closest("a"))close()});
      document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
      document.addEventListener("click",e=>{if(!e.target.closest(".site-header"))close()});
    }
  }
  if(window.SHOWROOM_READY)ready();else document.addEventListener("showroom:ready",ready,{once:true});
})();
