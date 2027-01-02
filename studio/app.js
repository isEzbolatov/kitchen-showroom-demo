(function () {
  "use strict";

  var initialized = false;
  var DATA = null;
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var state = {
    heroSlideIdx: 0,
    projectFilter: "all",
    projectPhotoIdx: {},
    mode: "calc",
    layoutId: "",
    meters: 3.0,
    toneId: "",
    facadeId: "",
    selectedOptions: {},
    city: "",
    measureSlot: "",
    lightboxItems: [],
    lightboxIdx: 0,
    displayedMin: null,
    displayedMax: null,
    priceRafId: null
  };

  function formatRub(val) {
    return Math.round(val / 500) * 500;
  }

  function formatNum(val) {
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  }

  function formatMeters(val) {
    return Number(val).toFixed(1).replace(".", ",");
  }

  function getLayout() {
    for (var i = 0; i < DATA.layouts.length; i++) {
      if (DATA.layouts[i].id === state.layoutId) return DATA.layouts[i];
    }
    return DATA.layouts[0];
  }

  function getTone() {
    for (var i = 0; i < DATA.tones.length; i++) {
      if (DATA.tones[i].id === state.toneId) return DATA.tones[i];
    }
    return DATA.tones[0];
  }

  function getFacade() {
    for (var i = 0; i < DATA.facades.length; i++) {
      if (DATA.facades[i].id === state.facadeId) return DATA.facades[i];
    }
    return DATA.facades[0];
  }

  function createSvgArrow(dir) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", dir === "prev" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6");
    svg.appendChild(path);
    return svg;
  }

  function createSvgPlus() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "20");
    svg.setAttribute("height", "20");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M12 5v14M5 12h14");
    svg.appendChild(path);
    return svg;
  }

  function attachSwipe(el, onPrev, onNext) {
    var startX = 0;
    var startY = 0;
    var active = false;
    el.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      active = true;
    }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (!active || !e.changedTouches.length) return;
      active = false;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) onNext();
        else onPrev();
      }
    }, { passive: true });
  }

  function computeQuote() {
    var layout = getLayout();
    var facade = getFacade();
    var baseMin = layout.baseMin + state.meters * layout.perMeterMin;
    var baseMax = layout.baseMax + state.meters * layout.perMeterMax;
    var optMin = 0;
    var optMax = 0;
    var activeOpts = [];

    DATA.options.forEach(function (opt) {
      if (opt.kitchenOnly && !layout.isKitchen) return;
      if (state.selectedOptions[opt.id]) {
        optMin += opt.addMin;
        optMax += opt.addMax;
        activeOpts.push(opt);
      }
    });

    var totalMin = formatRub(baseMin + facade.addMin + optMin);
    var totalMax = formatRub(baseMax + facade.addMax + optMax);
    var daysMin = layout.daysMin + facade.addDays;
    var daysMax = layout.daysMax + facade.addDays;

    return {
      layout: layout,
      facade: facade,
      tone: getTone(),
      baseMin: formatRub(baseMin),
      baseMax: formatRub(baseMax),
      optMin: formatRub(optMin),
      optMax: formatRub(optMax),
      activeOpts: activeOpts,
      totalMin: totalMin,
      totalMax: totalMax,
      daysLabel: daysMin + "–" + daysMax + " дн.",
      priceLabel: formatNum(totalMin) + " – " + formatNum(totalMax) + " ₽"
    };
  }

  function updateSliderFill(rangeEl) {
    if (!rangeEl) return;
    var min = parseFloat(rangeEl.min) || 0;
    var max = parseFloat(rangeEl.max) || 100;
    var val = parseFloat(rangeEl.value) || min;
    var pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    rangeEl.style.setProperty("--fill-pct", pct.toFixed(2) + "%");
  }

  function animatePriceLabels(targetMin, targetMax) {
    var targets = [
      document.getElementById("sheet-total-price"),
      document.getElementById("mobile-bar-price")
    ];

    function writePrice(a, b) {
      var text = formatNum(a) + " – " + formatNum(b) + " ₽";
      targets.forEach(function (el) {
        if (el) el.textContent = text;
      });
    }

    if (prefersReduced || state.displayedMin === null || (state.displayedMin === targetMin && state.displayedMax === targetMax)) {
      state.displayedMin = targetMin;
      state.displayedMax = targetMax;
      writePrice(targetMin, targetMax);
      return;
    }

    if (state.priceRafId) cancelAnimationFrame(state.priceRafId);
    var fromMin = state.displayedMin;
    var fromMax = state.displayedMax;
    var startTs = performance.now();
    var duration = 280;

    function tick(now) {
      var t = Math.min(1, (now - startTs) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      var curMin = formatRub(fromMin + (targetMin - fromMin) * eased);
      var curMax = formatRub(fromMax + (targetMax - fromMax) * eased);
      state.displayedMin = curMin;
      state.displayedMax = curMax;
      writePrice(curMin, curMax);
      if (t < 1) {
        state.priceRafId = requestAnimationFrame(tick);
      } else {
        state.displayedMin = targetMin;
        state.displayedMax = targetMax;
        writePrice(targetMin, targetMax);
        state.priceRafId = null;
      }
    }

    state.priceRafId = requestAnimationFrame(tick);
  }

  /* Hero Full-Bleed Architectural Showcase */
  function renderHeroSlides() {
    var track = document.getElementById("hero-stage-track");
    if (track) {
      track.textContent = "";
      DATA.heroSlides.forEach(function (slide, idx) {
        var wrap = document.createElement("div");
        wrap.className = "hero-backdrop-slide" + (idx === state.heroSlideIdx ? " is-active" : "");
        var img = document.createElement("img");
        img.src = slide.src;
        img.alt = slide.alt;
        img.width = slide.width;
        img.height = slide.height;
        img.decoding = "async";
        if (idx === 0) img.setAttribute("fetchpriority", "high");
        wrap.appendChild(img);
        track.appendChild(wrap);
      });
      var viewport = document.getElementById("hero-stage-viewport");
      if (viewport) {
        attachSwipe(
          viewport,
          function () { setHeroSlide((state.heroSlideIdx - 1 + DATA.heroSlides.length) % DATA.heroSlides.length); },
          function () { setHeroSlide((state.heroSlideIdx + 1) % DATA.heroSlides.length); }
        );
      }
    }

    var dotsHost = document.getElementById("hero-media-dots");
    if (dotsHost) {
      dotsHost.textContent = "";
      DATA.heroSlides.forEach(function (_, idx) {
        var dot = document.createElement("span");
        dot.className = "media-dot" + (idx === state.heroSlideIdx ? " is-active" : "");
        dotsHost.appendChild(dot);
      });
    }

    var prevBtn = document.getElementById("hero-prev-btn");
    var nextBtn = document.getElementById("hero-next-btn");
    if (prevBtn) {
      prevBtn.onclick = function () {
        setHeroSlide((state.heroSlideIdx - 1 + DATA.heroSlides.length) % DATA.heroSlides.length);
      };
    }
    if (nextBtn) {
      nextBtn.onclick = function () {
        setHeroSlide((state.heroSlideIdx + 1) % DATA.heroSlides.length);
      };
    }

    var controls = document.getElementById("hero-slide-controls");
    if (!controls) return;
    controls.textContent = "";
    DATA.heroSlides.forEach(function (slide, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hero-thumb-btn" + (idx === state.heroSlideIdx ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", idx === state.heroSlideIdx ? "true" : "false");
      btn.setAttribute("aria-label", "Показать фото: " + slide.title);
      var thumbImg = document.createElement("img");
      thumbImg.src = slide.thumb || slide.src;
      thumbImg.alt = "";
      thumbImg.width = 50;
      thumbImg.height = 50;
      thumbImg.decoding = "sync";
      btn.appendChild(thumbImg);
      btn.addEventListener("click", function () {
        setHeroSlide(idx);
      });
      controls.appendChild(btn);
    });
    updateHeroSlide(false);
  }

  function setHeroSlide(idx) {
    if (idx === state.heroSlideIdx) return;
    state.heroSlideIdx = idx;
    updateHeroSlide(true);
  }

  var captionTimer = null;
  function updateHeroSlide(animateCaption) {
    var slide = DATA.heroSlides[state.heroSlideIdx];
    var track = document.getElementById("hero-stage-track");
    if (track) {
      track.style.transform = "translate3d(-" + (state.heroSlideIdx * 100) + "%, 0, 0)";
      var slides = track.querySelectorAll(".hero-backdrop-slide");
      slides.forEach(function (s, i) {
        s.classList.toggle("is-active", i === state.heroSlideIdx);
      });
    }

    var capWrap = document.getElementById("hero-caption-text");
    var title = document.getElementById("hero-caption-title");
    if (animateCaption && capWrap && !prefersReduced) {
      if (captionTimer) clearTimeout(captionTimer);
      capWrap.classList.add("is-switching");
      captionTimer = setTimeout(function () {
        if (title && slide) title.textContent = slide.title;
        capWrap.classList.remove("is-switching");
      }, 150);
    } else if (title && slide) {
      title.textContent = slide.title;
    }

    var btns = document.querySelectorAll("#hero-slide-controls .hero-thumb-btn");
    btns.forEach(function (b, i) {
      var active = i === state.heroSlideIdx;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });

    var dots = document.querySelectorAll("#hero-media-dots .media-dot");
    dots.forEach(function (d, i) {
      d.classList.toggle("is-active", i === state.heroSlideIdx);
    });
  }

  /* Projects Gallery */
  function syncProjectFilters() {
    var bar = document.getElementById("project-filters");
    if (!bar) return;
    var cats = {};
    DATA.projects.forEach(function (p) { if (p.category) cats[p.category] = true; });
    var count = Object.keys(cats).length;
    bar.hidden = count <= 1;
    bar.querySelectorAll(".filter-btn").forEach(function (btn) {
      var f = btn.getAttribute("data-filter");
      btn.hidden = f !== "all" && !cats[f];
    });
  }

  function renderProjects(animateEnter) {
    var grid = document.getElementById("projects-grid");
    if (!grid) return;
    grid.textContent = "";

    var list = DATA.projects.filter(function (p) {
      return state.projectFilter === "all" || p.category === state.projectFilter;
    });

    list.forEach(function (proj, cardIndex) {
      var card = document.createElement("article");
      card.className = "project-card" + (animateEnter && !prefersReduced ? " is-entering" : "");
      if (animateEnter && !prefersReduced) {
        card.style.setProperty("--enter-delay", Math.min(cardIndex * 55, 180) + "ms");
      }

      var photoIdx = state.projectPhotoIdx[proj.id] || 0;

      var media = document.createElement("div");
      media.className = "project-media";

      var track = document.createElement("div");
      track.className = "project-media-track";
      track.style.transform = "translate3d(-" + (photoIdx * 100) + "%, 0, 0)";

      var slideEls = [];
      proj.photos.forEach(function (ph, pi) {
        var slideWrap = document.createElement("div");
        slideWrap.className = "project-media-slide" + (pi === photoIdx ? " is-active" : "");
        if (DATA.slug === "caramel") slideWrap.setAttribute("aria-hidden", pi === photoIdx ? "false" : "true");
        var img = document.createElement("img");
        img.src = ph.src;
        img.alt = proj.title + " — " + ph.caption;
        img.width = ph.width;
        img.height = ph.height;
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("click", function () {
          openLightbox(proj.photos, state.projectPhotoIdx[proj.id] || 0);
        });
        slideWrap.appendChild(img);
        track.appendChild(slideWrap);
        slideEls.push(slideWrap);
      });
      media.appendChild(track);

      if (proj.photos.length > 1) {
        var counter = document.createElement("span");
        counter.className = "project-slide-counter";
        counter.textContent = (photoIdx + 1) + " / " + proj.photos.length;
        media.appendChild(counter);

        var nav = document.createElement("div");
        nav.className = "project-media-nav";

        var prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "media-arrow";
        prevBtn.setAttribute("aria-label", "Предыдущий ракурс");
        prevBtn.appendChild(createSvgArrow("prev"));

        var dots = document.createElement("div");
        dots.className = "media-dots";

        var nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "media-arrow";
        nextBtn.setAttribute("aria-label", "Следующий ракурс");
        nextBtn.appendChild(createSvgArrow("next"));

        function setCardPhoto(newIdx) {
          var count = proj.photos.length;
          var wrapped = (newIdx + count) % count;
          state.projectPhotoIdx[proj.id] = wrapped;
          track.style.transform = "translate3d(-" + (wrapped * 100) + "%, 0, 0)";
          counter.textContent = (wrapped + 1) + " / " + count;
          slideEls.forEach(function (sl, si) {
            sl.classList.toggle("is-active", si === wrapped);
            if (DATA.slug === "caramel") sl.setAttribute("aria-hidden", si === wrapped ? "false" : "true");
          });
          dots.querySelectorAll(".media-dot").forEach(function (d, di) {
            d.classList.toggle("is-active", di === wrapped);
            if (DATA.slug === "caramel") d.setAttribute("aria-pressed", di === wrapped ? "true" : "false");
          });
        }

        prevBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          setCardPhoto((state.projectPhotoIdx[proj.id] || 0) - 1);
        });
        nextBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          setCardPhoto((state.projectPhotoIdx[proj.id] || 0) + 1);
        });

        attachSwipe(
          media,
          function () { setCardPhoto((state.projectPhotoIdx[proj.id] || 0) - 1); },
          function () { setCardPhoto((state.projectPhotoIdx[proj.id] || 0) + 1); }
        );

        proj.photos.forEach(function (_, di) {
          var dot = document.createElement("button");
          dot.type = "button";
          dot.className = "media-dot" + (di === photoIdx ? " is-active" : "");
          dot.setAttribute("aria-label", "Ракурс " + (di + 1));
          if (DATA.slug === "caramel") dot.setAttribute("aria-pressed", di === photoIdx ? "true" : "false");
          dot.addEventListener("click", function (e) {
            e.stopPropagation();
            setCardPhoto(di);
          });
          dots.appendChild(dot);
        });

        nav.appendChild(prevBtn);
        nav.appendChild(dots);
        if (DATA.slug === "caramel") nav.appendChild(counter);
        nav.appendChild(nextBtn);
        media.appendChild(nav);
      }

      if (DATA.slug === "caramel") {
        var zoom = document.createElement("button");
        zoom.type = "button";
        zoom.className = "caramel-zoom";
        zoom.setAttribute("aria-label", "Открыть фотографии крупно");
        zoom.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
        zoom.addEventListener("click", function(){ openLightbox(proj.photos, state.projectPhotoIdx[proj.id] || 0); });
        if (proj.photos.length > 1 && nav) nav.appendChild(zoom); else media.appendChild(zoom);
      }
      var body = document.createElement("div");
      body.className = "project-body";

      var metaRow = document.createElement("div");
      metaRow.className = "project-meta-row";
      var catSpan = document.createElement("span");
      catSpan.textContent = proj.categoryLabel;
      var dateSpan = document.createElement("span");
      dateSpan.textContent = proj.dateLabel;
      metaRow.appendChild(catSpan);
      metaRow.appendChild(dateSpan);

      var h3 = document.createElement("h3");
      h3.className = "project-title";
      h3.textContent = proj.title;

      var metaLine = document.createElement("p");
      metaLine.className = "project-summary";
      metaLine.textContent = proj.metaLine;

      var applyBtn = document.createElement("button");
      applyBtn.type = "button";
      applyBtn.className = "btn btn-glass btn-sm project-apply-btn";
      applyBtn.textContent = DATA.slug === "caramel" ? "Рассчитать похожую" : "Рассчитать такую же";
      applyBtn.addEventListener("click", function () {
        applyProjectPreset(proj.preset);
      });

      body.appendChild(metaRow);
      body.appendChild(h3);
      body.appendChild(metaLine);
      body.appendChild(applyBtn);

      card.appendChild(media);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function applyProjectPreset(preset) {
    if (!preset) return;
    state.mode = "calc";
    state.layoutId = preset.layoutId || "straight";
    state.meters = preset.meters || getLayout().defaultLen;
    state.facadeId = preset.facadeId || "kronospan";
    state.toneId = preset.toneId || "cashmere";
    state.selectedOptions = {};
    (preset.options || []).forEach(function (id) {
      state.selectedOptions[id] = true;
    });
    syncModeTabs(true);
    renderCalculatorControls();
    updateAllOutputs();
    document.dispatchEvent(new CustomEvent("showroom:tone", { detail: { tone: getTone(), source: "calc" } }));

    var calcEl = document.getElementById("calculator");
    if (calcEl) calcEl.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });

    var sheet = document.getElementById("spec-sheet");
    if (sheet && !prefersReduced) {
      sheet.classList.remove("is-highlighted");
      void sheet.offsetWidth;
      sheet.classList.add("is-highlighted");
    }
  }

  /* Apple Pro Configurator Controls */
  function selectLayout(id) {
    state.layoutId = id;
    var layout = getLayout();
    state.meters = layout.defaultLen;
    renderCalculatorControls();
    updateAllOutputs();
  }

  function renderCalculatorControls() {
    var layoutGrid = document.getElementById("calc-layout-grid");
    if (layoutGrid) {
      layoutGrid.textContent = "";
      DATA.layouts.forEach(function (l) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-card" + (l.id === state.layoutId ? " is-active" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", l.id === state.layoutId ? "true" : "false");
        var st = document.createElement("strong");
        st.textContent = l.title;
        var sp = document.createElement("span");
        sp.textContent = l.hint;
        btn.appendChild(st);
        btn.appendChild(sp);
        btn.addEventListener("click", function () {
          selectLayout(l.id);
        });
        layoutGrid.appendChild(btn);
      });
    }

    var layout = getLayout();
    var calcRange = document.getElementById("calc-meters-range");
    if (calcRange) {
      calcRange.min = String(layout.minLen);
      calcRange.max = String(layout.maxLen);
      calcRange.step = String(layout.stepLen);
      calcRange.value = String(state.meters);
      updateSliderFill(calcRange);
    }

    var ticks = document.getElementById("calc-meters-ticks");
    if (ticks) {
      ticks.textContent = "";
      var mid = (layout.minLen + layout.maxLen) / 2;
      [layout.minLen, mid, layout.maxLen].forEach(function (val) {
        var s = document.createElement("span");
        s.textContent = formatMeters(val) + " м";
        ticks.appendChild(s);
      });
    }

    var toneRow = document.getElementById("tone-row");
    if (toneRow) {
      toneRow.textContent = "";
      DATA.tones.forEach(function (t) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tone-orbit-btn" + (t.id === state.toneId ? " is-active" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", t.id === state.toneId ? "true" : "false");

        var circle = document.createElement("span");
        circle.className = "tone-circle";
        var disc = document.createElement("span");
        disc.className = "tone-disc";
        var topHex = /^#[0-9a-fA-F]{6}$/.test(t.hex || "") ? t.hex : "#C8BCAF";
        var lowHex = /^#[0-9a-fA-F]{6}$/.test(t.lowerHex || "") ? t.lowerHex : null;
        disc.style.background = lowHex && lowHex.toLowerCase() !== topHex.toLowerCase()
          ? "linear-gradient(135deg, " + topHex + " 50%, " + lowHex + " 50%)"
          : topHex;
        circle.appendChild(disc);

        var label = document.createElement("span");
        label.textContent = t.name;

        btn.appendChild(circle);
        btn.appendChild(label);
        btn.addEventListener("click", function () {
          state.toneId = t.id;
          renderCalculatorControls();
          updateAllOutputs();
          document.dispatchEvent(new CustomEvent("showroom:tone", { detail: { tone: t, source: "calc" } }));
        });
        toneRow.appendChild(btn);
      });
    }

    var facadeGrid = document.getElementById("facade-grid");
    if (facadeGrid) {
      facadeGrid.textContent = "";
      DATA.facades.forEach(function (f) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "facade-card" + (f.id === state.facadeId ? " is-active" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", f.id === state.facadeId ? "true" : "false");

        var top = document.createElement("div");
        top.className = "facade-top";
        var st = document.createElement("strong");
        st.textContent = f.title;
        var badge = document.createElement("span");
        badge.className = "facade-badge";
        badge.textContent = f.badge;
        top.appendChild(st);
        top.appendChild(badge);

        var desc = document.createElement("span");
        desc.className = "facade-desc";
        desc.textContent = f.desc;

        btn.appendChild(top);
        btn.appendChild(desc);
        btn.addEventListener("click", function () {
          state.facadeId = f.id;
          renderCalculatorControls();
          updateAllOutputs();
        });
        facadeGrid.appendChild(btn);
      });
    }

    var optList = document.getElementById("options-list");
    if (optList) {
      optList.textContent = "";
      DATA.options.forEach(function (opt) {
        if (opt.kitchenOnly && !layout.isKitchen) return;
        var checked = Boolean(state.selectedOptions[opt.id]);
        var label = document.createElement("label");
        label.className = "option-row";

        var copy = document.createElement("span");
        copy.className = "option-copy";
        var st = document.createElement("strong");
        st.textContent = opt.title;
        var sp = document.createElement("span");
        sp.textContent = opt.desc;
        copy.appendChild(st);
        copy.appendChild(sp);

        var right = document.createElement("span");
        right.className = "option-right";

        var pr = document.createElement("span");
        pr.className = "option-price";
        pr.textContent = "+ " + formatNum(opt.addMin) + " – " + formatNum(opt.addMax) + " ₽";

        var sw = document.createElement("span");
        sw.className = "titanium-switch";
        var input = document.createElement("input");
        input.type = "checkbox";
        input.checked = checked;
        input.addEventListener("change", function () {
          if (input.checked) state.selectedOptions[opt.id] = true;
          else delete state.selectedOptions[opt.id];
          updateAllOutputs();
        });
        var track = document.createElement("span");
        track.className = "switch-track";
        var knob = document.createElement("span");
        knob.className = "switch-knob";
        sw.appendChild(input);
        sw.appendChild(track);
        sw.appendChild(knob);

        right.appendChild(pr);
        right.appendChild(sw);

        label.appendChild(copy);
        label.appendChild(right);
        optList.appendChild(label);
      });
    }
  }

  function updateAllOutputs() {
    var q = computeQuote();
    var metersText = formatMeters(state.meters) + " " + q.layout.unitLabel;

    var setText = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText("calc-meters-label", q.layout.lengthLabel);
    setText("calc-meters-readout", metersText);
    setText("calc-meters-badge", metersText);
    setText("selected-tone-name", q.tone.name);

    var swatch = document.getElementById("sheet-swatch");
    if (swatch) swatch.style.background = q.tone.hex;

    var modeLabel = state.mode === "sketch"
      ? "Расчёт по вашему эскизу"
      : (state.mode === "measure" ? "Запись на бесплатный замер (" + state.measureSlot + ")" : "Онлайн-ориентир по размерам");
    setText("sheet-mode-caption", modeLabel);
    setText("sheet-config-line", q.layout.title + " · " + metersText + " · " + q.facade.title + " · " + q.tone.name);
    setText("sheet-total-days", q.daysLabel);

    setText("mobile-bar-summary", q.layout.shortTitle + " · " + metersText);
    animatePriceLabels(q.totalMin, q.totalMax);

    var bd = document.getElementById("sheet-breakdown");
    if (bd) {
      bd.textContent = "";
      var rows = [
        { k: "Корпус и база (" + metersText + ")", v: formatNum(q.baseMin) + " – " + formatNum(q.baseMax) + " ₽" },
        {
          k: "Фасады (" + q.facade.title + ")",
          v: q.facade.addMin > 0 ? ("+ " + formatNum(q.facade.addMin) + " – " + formatNum(q.facade.addMax) + " ₽") : "в базе"
        },
        {
          k: "Комплектация (" + q.activeOpts.length + " поз.)",
          v: q.optMin > 0 ? ("+ " + formatNum(q.optMin) + " – " + formatNum(q.optMax) + " ₽") : "базовая"
        }
      ];
      rows.forEach(function (r) {
        var wrap = document.createElement("div");
        wrap.className = "breakdown-row";
        var dt = document.createElement("dt");
        dt.textContent = r.k;
        var dd = document.createElement("dd");
        dd.textContent = r.v;
        wrap.appendChild(dt);
        wrap.appendChild(dd);
        bd.appendChild(wrap);
      });
    }
  }

  function syncModeTabs(animatePanel) {
    document.querySelectorAll(".mode-tab").forEach(function (t) {
      var active = t.getAttribute("data-mode") === state.mode;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    var panels = {
      calc: document.getElementById("panel-calc"),
      sketch: document.getElementById("panel-sketch"),
      measure: document.getElementById("panel-measure")
    };
    Object.keys(panels).forEach(function (key) {
      var el = panels[key];
      if (!el) return;
      var show = key === state.mode;
      el.hidden = !show;
      if (show && animatePanel && !prefersReduced) {
        el.classList.remove("panel-animate");
        void el.offsetWidth;
        el.classList.add("panel-animate");
      }
    });
  }

  /* Universal City Input + Optional Quick Chips */
  function renderCities() {
    var host = document.getElementById("city-chips");
    var cityInput = document.getElementById("client-city");
    if (!host) return;
    host.textContent = "";
    var quickCities = (DATA.studio && Array.isArray(DATA.studio.cities)) ? DATA.studio.cities : [];
    quickCities.forEach(function (city) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "city-chip" + (city === state.city ? " is-active" : "");
      btn.textContent = city;
      btn.addEventListener("click", function () {
        state.city = city;
        if (cityInput) cityInput.value = city;
        renderCities();
      });
      host.appendChild(btn);
    });
  }

  function renderSlots() {
    var host = document.getElementById("measure-slots-alt");
    if (!host) return;
    host.textContent = "";
    DATA.measureSlots.forEach(function (slot) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot-chip" + (slot === state.measureSlot ? " is-active" : "");
      btn.textContent = slot;
      btn.addEventListener("click", function () {
        state.measureSlot = slot;
        renderSlots();
        updateAllOutputs();
      });
      host.appendChild(btn);
    });
  }

  /* Materials, Stages, Smooth Grid FAQ */
  function renderStaticSections() {
    var matHost = document.getElementById("materials-ledger");
    if (matHost) {
      matHost.textContent = "";
      DATA.materials.forEach(function (m, i) {
        var row = document.createElement("article");
        row.className = "material-row";
        row.setAttribute("data-reveal", "");
        row.style.setProperty("--reveal-delay", Math.min(i * 60, 180) + "ms");
        var head = document.createElement("div");
        head.className = "material-brand-head";
        var h3 = document.createElement("h3");
        h3.textContent = m.brand;
        var sp = document.createElement("span");
        sp.textContent = m.role;
        head.appendChild(h3);
        head.appendChild(sp);
        var p = document.createElement("p");
        p.textContent = m.detail;
        row.appendChild(head);
        row.appendChild(p);
        matHost.appendChild(row);
      });
    }

    var stHost = document.getElementById("stages-list");
    if (stHost) {
      stHost.textContent = "";
      DATA.stages.forEach(function (s, i) {
        var li = document.createElement("li");
        li.className = "stage-item";
        li.setAttribute("data-reveal", "");
        li.style.setProperty("--reveal-delay", Math.min(i * 50, 200) + "ms");
        var num = document.createElement("span");
        num.className = "stage-num";
        num.textContent = s.step;
        var h3 = document.createElement("h3");
        h3.textContent = s.title;
        var p = document.createElement("p");
        p.textContent = s.text;
        li.appendChild(num);
        li.appendChild(h3);
        li.appendChild(p);
        stHost.appendChild(li);
      });
    }

    var faqHost = document.getElementById("faq-list");
    if (faqHost) {
      faqHost.textContent = "";
      DATA.faq.forEach(function (item, idx) {
        var wrap = document.createElement("div");
        wrap.className = "faq-item" + (idx === 0 ? " is-open" : "");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "faq-trigger";
        btn.setAttribute("aria-expanded", idx === 0 ? "true" : "false");
        var span = document.createElement("span");
        span.textContent = item.q;
        btn.appendChild(span);
        btn.appendChild(createSvgPlus());

        var ansWrap = document.createElement("div");
        ansWrap.className = "faq-answer-wrap";
        var ansInner = document.createElement("div");
        ansInner.className = "faq-answer-inner";
        var ans = document.createElement("div");
        ans.className = "faq-answer";
        ans.textContent = item.a;
        ansInner.appendChild(ans);
        ansWrap.appendChild(ansInner);

        btn.addEventListener("click", function () {
          var open = !wrap.classList.contains("is-open");
          wrap.classList.toggle("is-open", open);
          btn.setAttribute("aria-expanded", open ? "true" : "false");
        });

        wrap.appendChild(btn);
        wrap.appendChild(ansWrap);
        faqHost.appendChild(wrap);
      });
    }
  }

  function initScrollReveals() {
    var nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("is-revealed"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* Lead Form & Modal */
  function buildLeadSummary(name, phone) {
    var q = computeQuote();
    var cityInput = document.getElementById("client-city");
    var cityVal = cityInput ? cityInput.value.trim() : state.city;
    var lines = [
      "Заявка с сайта " + ((DATA.studio && DATA.studio.name) || ""),
      "Имя: " + name,
      "Телефон: " + phone
    ];
    if (cityVal) lines.push("Город / район: " + cityVal);
    if (state.mode === "sketch") {
      var notesEl = document.getElementById("sketch-notes");
      var notes = notesEl ? notesEl.value.trim() : "";
      lines.push("Формат: Расчёт по своему эскизу");
      if (notes) lines.push("Комментарий: " + notes);
    } else if (state.mode === "measure") {
      lines.push("Формат: Бесплатный выезд на замер (" + state.measureSlot + ")");
    } else {
      lines.push("Тип: " + q.layout.title + " (" + formatMeters(state.meters) + " " + q.layout.unitLabel + ")");
      lines.push("Фасады: " + q.facade.title + ", оттенок " + q.tone.name);
      if (q.activeOpts.length > 0) {
        lines.push("Опции: " + q.activeOpts.map(function (o) { return o.title; }).join(", "));
      }
      lines.push("Ориентир: " + q.priceLabel + " (" + q.daysLabel + ")");
    }
    return lines.join("\n");
  }

  function validateForm() {
    var nameEl = document.getElementById("client-name");
    var phoneEl = document.getElementById("client-phone");
    var nameErr = document.getElementById("client-name-err");
    var phoneErr = document.getElementById("client-phone-err");
    var ok = true;

    var name = nameEl ? nameEl.value.trim() : "";
    var phone = phoneEl ? phoneEl.value.trim() : "";
    var digits = phone.replace(/\D/g, "");

    if (nameErr) nameErr.textContent = "";
    if (phoneErr) phoneErr.textContent = "";

    if (name.length < 2) {
      if (nameErr) nameErr.textContent = "Напишите, как к вам обращаться";
      ok = false;
    }
    if (digits.length < 10) {
      if (phoneErr) phoneErr.textContent = "Укажите корректный номер телефона (10+ цифр)";
      ok = false;
    }
    return ok ? { name: name, phone: phone } : null;
  }

  function copyToClipboard(text, cb) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { cb(true); }, function () { cb(false); });
    } else {
      cb(false);
    }
  }

  function openLeadModal(summaryText, preferIdx) {
    var modal = document.getElementById("lead-modal");
    var sumEl = document.getElementById("lead-modal-summary");
    var statusEl = document.getElementById("lead-modal-status");
    var chHost = document.getElementById("lead-modal-channels");
    var copyBtn = document.getElementById("modal-copy-btn");
    if (!modal || !sumEl) return;

    sumEl.textContent = summaryText;
    var channels = typeof window.showroomGetChannels === "function" ? window.showroomGetChannels(DATA) : [];
    var focusTarget = null;
    if (chHost) {
      chHost.textContent = "";
      channels.forEach(function (ch, idx) {
        var a = document.createElement("a");
        a.className = (idx === preferIdx ? "btn btn-platinum btn-full" : "btn btn-glass btn-full");
        a.href = ch.buildTextHref(summaryText);
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Открыть " + ch.shortLabel;
        chHost.appendChild(a);
        if (idx === preferIdx) focusTarget = a;
      });
      if (!channels.length && DATA.studio && DATA.studio.phoneRaw && DATA.studio.phoneDisplay) {
        var tel = document.createElement("a");
        tel.className = "btn btn-platinum btn-full";
        tel.href = "tel:" + DATA.studio.phoneRaw;
        tel.textContent = "Позвонить " + DATA.studio.phoneDisplay;
        chHost.appendChild(tel);
      }
      if (!focusTarget) focusTarget = (channels.length && chHost.firstChild) ? chHost.firstChild : copyBtn;
    }

    copyToClipboard(summaryText, function (copied) {
      if (statusEl) {
        statusEl.textContent = copied
          ? "Текст заявки уже скопирован в буфер — выберите удобный способ связи ниже и вставьте сообщение."
          : "Скопируйте текст ниже и отправьте удобным способом связи.";
      }
    });

    modal.hidden = false;
    if (focusTarget) focusTarget.focus();
  }

  /* Lightbox */
  var lbTimer = null;
  function openLightbox(items, startIdx) {
    var lb = document.getElementById("lightbox");
    if (!lb || !items || !items.length) return;
    state.lightboxItems = items;
    state.lightboxIdx = startIdx || 0;
    updateLightbox(null);
    lb.hidden = false;
    var closeBtn = document.getElementById("lightbox-close");
    if (closeBtn) closeBtn.focus();
  }

  function updateLightbox(dir) {
    var item = state.lightboxItems[state.lightboxIdx];
    var img = document.getElementById("lightbox-img");
    var cap = document.getElementById("lightbox-caption");
    if (!img || !item) return;

    var applyContent = function () {
      img.src = item.src;
      img.alt = item.caption || item.alt || ("Проект " + ((DATA.studio && DATA.studio.fullName) || ""));
      if (cap) {
        cap.textContent = (state.lightboxIdx + 1) + " / " + state.lightboxItems.length + " · " + (item.caption || item.title || "");
      }
    };

    if (dir && !prefersReduced) {
      if (lbTimer) clearTimeout(lbTimer);
      var cls = dir === "next" ? "is-switching-next" : "is-switching-prev";
      img.classList.add(cls);
      lbTimer = setTimeout(function () {
        applyContent();
        img.classList.remove("is-switching-next", "is-switching-prev");
      }, 150);
    } else {
      applyContent();
    }
  }

  function bindEvents() {
    var heroZoom = document.getElementById("hero-zoom-btn");
    if (heroZoom) {
      heroZoom.addEventListener("click", function () {
        openLightbox(DATA.heroSlides.map(function (s) {
          return { src: s.src, caption: s.title + " — " + s.meta };
        }), state.heroSlideIdx);
      });
    }

    var filterBar = document.getElementById("project-filters");
    if (filterBar) {
      filterBar.addEventListener("click", function (e) {
        var btn = e.target.closest(".filter-btn");
        if (!btn) return;
        state.projectFilter = btn.getAttribute("data-filter") || "all";
        filterBar.querySelectorAll(".filter-btn").forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderProjects(true);
      });
    }

    document.querySelectorAll(".mode-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        state.mode = tab.getAttribute("data-mode") || "calc";
        syncModeTabs(true);
        updateAllOutputs();
      });
    });

    var calcRange = document.getElementById("calc-meters-range");
    if (calcRange) {
      calcRange.addEventListener("input", function () {
        state.meters = parseFloat(calcRange.value);
        updateSliderFill(calcRange);
        updateAllOutputs();
      });
    }

    var cityInput = document.getElementById("client-city");
    if (cityInput) {
      cityInput.addEventListener("input", function () {
        state.city = cityInput.value.trim();
        renderCities();
      });
    }

    var form = document.getElementById("quote-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var data = validateForm();
        if (!data) return;
        openLeadModal(buildLeadSummary(data.name, data.phone), 0);
      });
    }

    var secBtn = document.getElementById("submit-secondary-btn");
    if (secBtn) {
      secBtn.addEventListener("click", function () {
        var data = validateForm();
        if (!data) return;
        openLeadModal(buildLeadSummary(data.name, data.phone), 1);
      });
    }

    var modal = document.getElementById("lead-modal");
    var modalClose = document.getElementById("lead-modal-close");
    if (modalClose && modal) {
      modalClose.addEventListener("click", function () { modal.hidden = true; });
      modal.addEventListener("click", function (e) {
        if (e.target === modal) modal.hidden = true;
      });
    }

    var copyBtn = document.getElementById("modal-copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var sumEl = document.getElementById("lead-modal-summary");
        if (!sumEl) return;
        copyToClipboard(sumEl.textContent, function (ok) {
          copyBtn.textContent = ok ? "Скопировано в буфер" : "Выделите текст выше и скопируйте";
          setTimeout(function () { copyBtn.textContent = "Скопировать текст заявки ещё раз"; }, 2200);
        });
      });
    }

    var lb = document.getElementById("lightbox");
    var lbClose = document.getElementById("lightbox-close");
    var lbPrev = document.getElementById("lightbox-prev");
    var lbNext = document.getElementById("lightbox-next");
    if (lbClose && lb) {
      lbClose.addEventListener("click", function () { lb.hidden = true; });
      lb.addEventListener("click", function (e) {
        if (e.target === lb) lb.hidden = true;
      });
      attachSwipe(
        lb,
        function () {
          state.lightboxIdx = (state.lightboxIdx - 1 + state.lightboxItems.length) % state.lightboxItems.length;
          updateLightbox("prev");
        },
        function () {
          state.lightboxIdx = (state.lightboxIdx + 1) % state.lightboxItems.length;
          updateLightbox("next");
        }
      );
    }
    if (lbPrev) {
      lbPrev.addEventListener("click", function () {
        state.lightboxIdx = (state.lightboxIdx - 1 + state.lightboxItems.length) % state.lightboxItems.length;
        updateLightbox("prev");
      });
    }
    if (lbNext) {
      lbNext.addEventListener("click", function () {
        state.lightboxIdx = (state.lightboxIdx + 1) % state.lightboxItems.length;
        updateLightbox("next");
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (modal && !modal.hidden) modal.hidden = true;
        if (lb && !lb.hidden) lb.hidden = true;
      } else if (lb && !lb.hidden) {
        if (e.key === "ArrowLeft") {
          state.lightboxIdx = (state.lightboxIdx - 1 + state.lightboxItems.length) % state.lightboxItems.length;
          updateLightbox("prev");
        } else if (e.key === "ArrowRight") {
          state.lightboxIdx = (state.lightboxIdx + 1) % state.lightboxItems.length;
          updateLightbox("next");
        }
      }
    });

    var stickyBar = document.getElementById("mobile-sticky-bar");
    var specSheet = document.getElementById("spec-sheet");
    if (stickyBar && "IntersectionObserver" in window && specSheet) {
      var sheetInView = false;
      var io = new IntersectionObserver(function (entries) {
        sheetInView = entries[0].isIntersecting;
        updateSticky();
      }, { threshold: 0.12 });
      io.observe(specSheet);
      function updateSticky() {
        var show = window.scrollY > 460 && !sheetInView;
        if (DATA.slug === "caramel") { var calc = document.getElementById("calculator"); var rect = calc && calc.getBoundingClientRect(); show = Boolean(rect && rect.top < innerHeight * 0.70 && rect.bottom > innerHeight * 0.25 && !sheetInView); }
        stickyBar.classList.toggle("is-hidden", !show);
      }
      window.addEventListener("scroll", updateSticky, { passive: true });
      updateSticky();
    }
  }

  function initThemeToggle() {
    var btn = document.getElementById("theme-toggle-btn");
    var metaTheme = document.getElementById("meta-theme-color");
    var root = document.documentElement;

    var storageKey = "showroom-theme-" + (DATA.slug || "caramel");

    function applyTheme(theme, persist) {
      var isLight = theme === "light";
      if (isLight) root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      if (metaTheme) metaTheme.setAttribute("content", isLight ? "#F4F0EA" : "#0A0A0B");
      if (btn) {
        btn.setAttribute("aria-pressed", isLight ? "true" : "false");
        btn.setAttribute("aria-label", isLight ? "Переключить на тёмную тему" : "Переключить на светлую тему");
      }
      if (persist) {
        try {
          localStorage.setItem(storageKey, isLight ? "light" : "dark");
        } catch (_) {}
      }
      document.dispatchEvent(new CustomEvent("showroom:theme", { detail: { theme: isLight ? "light" : "dark" } }));
    }

    var saved = null;
    try { saved = localStorage.getItem(storageKey); } catch (_) {}
    var defMode = (DATA.theme && DATA.theme.defaultMode === "dark") ? "dark" : "light";
    var current = (saved === "light" || saved === "dark") ? saved : defMode;
    applyTheme(current, false);

    if (btn) {
      btn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        applyTheme(next, true);
      });
    }
  }

  window.initShowroomApp = function () {
    if (initialized) return;
    DATA = window.SHOWROOM_DATA;
    if (!DATA) return;
    initialized = true;
    if (!prefersReduced) document.documentElement.classList.add("js-motion");

    state.layoutId = DATA.layouts[0] ? DATA.layouts[0].id : "straight";
    state.meters = DATA.layouts[0] ? DATA.layouts[0].defaultLen : 3.0;
    state.toneId = DATA.tones[0] ? DATA.tones[0].id : "cashmere";
    state.facadeId = DATA.facades[0] ? DATA.facades[0].id : "kronospan";
    state.measureSlot = DATA.measureSlots[0] || "";
    DATA.options.forEach(function (opt) { if (opt.defaultOn) state.selectedOptions[opt.id] = true; });
    DATA.projects.forEach(function (p) { state.projectPhotoIdx[p.id] = 0; });

    document.addEventListener("showroom:tone", function (e) {
      var d = e.detail;
      if (!d || d.source === "calc" || !d.tone || !d.tone.id || d.tone.id === state.toneId) return;
      state.toneId = d.tone.id;
      renderCalculatorControls();
      updateAllOutputs();
    });

    initThemeToggle();
    renderHeroSlides();
    syncProjectFilters();
    renderProjects(false);
    renderCalculatorControls();
    renderCities();
    renderSlots();
    renderStaticSections();
    syncModeTabs(false);
    updateAllOutputs();
    initScrollReveals();
    bindEvents();
  };
})();
