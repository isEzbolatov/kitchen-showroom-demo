(function () {
  "use strict";

  var bridge = window.AtelierBridge;
  var rawCfg = window.KITCHEN_CONFIG || {};
  var cfg = bridge.applyQueryOverrides(rawCfg);
  var leadChannel = bridge.resolveLeadChannel(cfg);
  var assetBaseMeta = document.querySelector('meta[name="kitchen-asset-base"]');
  var ASSET_BASE = assetBaseMeta ? String(assetBaseMeta.getAttribute("content") || "") : "";

  var STORAGE_KEY = "atelier_awwwards_v2_nocturnal";
  var SVG_NS = "http://www.w3.org/2000/svg";

  var HERO_SHORT_LABELS = {
    straight: "Прямая",
    corner: "Угловая",
    u_shaped: "П-образная",
    wardrobe: "Шкаф"
  };

  var daysList = bridge.getNextDays(6);

  var state = {
    entryMode: "calc",
    layoutId: cfg.layouts[0].id,
    meters: cfg.layouts[0].defaultLen,
    facadeId: cfg.facades[0].id,
    toneId: cfg.tones[0].id,
    selectedOptions: {},
    expandedHelp: {},
    visitWanted: false,
    dayId: daysList[1] ? daysList[1].id : (daysList[0] ? daysList[0].id : ""),
    slot: cfg.measureSlots[2] || cfg.measureSlots[0] || "14:00",
    portfolioCat: "all",
    activeMaterialIdx: 0,
    sketchNotes: ""
  };

  function initDefaultOptions() {
    (cfg.options || []).forEach(function (opt) {
      if (opt.defaultSelected) {
        state.selectedOptions[opt.id] = true;
      }
    });
  }

  function loadSavedState() {
    initDefaultOptions();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      if (parsed.entryMode && ["calc", "sketch", "measure"].indexOf(parsed.entryMode) !== -1) {
        state.entryMode = parsed.entryMode;
      }
      if (findLayout(parsed.layoutId)) state.layoutId = parsed.layoutId;
      if (typeof parsed.meters === "number" && !isNaN(parsed.meters)) state.meters = parsed.meters;
      if (findFacade(parsed.facadeId)) state.facadeId = parsed.facadeId;
      if (findTone(parsed.toneId)) state.toneId = parsed.toneId;
      if (parsed.selectedOptions && typeof parsed.selectedOptions === "object") state.selectedOptions = parsed.selectedOptions;
      if (typeof parsed.visitWanted === "boolean") state.visitWanted = parsed.visitWanted;
      if (parsed.slot && (cfg.measureSlots || []).indexOf(parsed.slot) !== -1) state.slot = parsed.slot;
      if (typeof parsed.sketchNotes === "string") state.sketchNotes = parsed.sketchNotes;
    } catch (_) {
      // Safe fallback
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        entryMode: state.entryMode,
        layoutId: state.layoutId,
        meters: state.meters,
        facadeId: state.facadeId,
        toneId: state.toneId,
        selectedOptions: state.selectedOptions,
        visitWanted: state.visitWanted,
        slot: state.slot,
        sketchNotes: state.sketchNotes
      }));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function findLayout(id) {
    return (cfg.layouts || []).find(function (l) { return l.id === id; });
  }

  function findFacade(id) {
    return (cfg.facades || []).find(function (f) { return f.id === id; });
  }

  function findTone(id) {
    return (cfg.tones || []).find(function (t) { return t.id === id; });
  }

  function isOptionVisible(opt) {
    return isOptionVisibleForLayout(opt, state.layoutId);
  }

  function formatMeters(val, unit) {
    var num = Number(val || 0).toFixed(1).replace(".", ",");
    return num + " " + (unit || "м.п.");
  }

  function createSvgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      el.setAttribute(k, String(attrs[k]));
    });
    return el;
  }

  function buildBlueprintSvg(layoutId, w, h) {
    var svg = createSvgEl("svg", {
      viewBox: "0 0 44 34",
      width: w || 44,
      height: h || 34,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.8",
      "stroke-linecap": "square"
    });
    if (layoutId === "straight") {
      svg.appendChild(createSvgEl("rect", { x: 5, y: 12, width: 34, height: 10 }));
      svg.appendChild(createSvgEl("line", { x1: 16, y1: 12, x2: 16, y2: 22 }));
      svg.appendChild(createSvgEl("line", { x1: 28, y1: 12, x2: 28, y2: 22 }));
    } else if (layoutId === "corner") {
      svg.appendChild(createSvgEl("path", { d: "M7 6h30v9H16v13H7V6z" }));
      svg.appendChild(createSvgEl("line", { x1: 25, y1: 6, x2: 25, y2: 15 }));
    } else if (layoutId === "u_shaped") {
      svg.appendChild(createSvgEl("path", { d: "M6 7h32v20h-9V15H15v12H6V7z" }));
    } else {
      svg.appendChild(createSvgEl("rect", { x: 6, y: 8, width: 32, height: 18 }));
      svg.appendChild(createSvgEl("line", { x1: 22, y1: 8, x2: 22, y2: 26 }));
      svg.appendChild(createSvgEl("line", { x1: 18, y1: 14, x2: 18, y2: 20 }));
      svg.appendChild(createSvgEl("line", { x1: 26, y1: 14, x2: 26, y2: 20 }));
    }
    return svg;
  }

  function buildCheckSvg() {
    var svg = createSvgEl("svg", {
      viewBox: "0 0 16 16",
      width: 12,
      height: 12,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2.2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    });
    svg.appendChild(createSvgEl("polyline", { points: "3.5 8.5 6.5 11.5 12.5 5" }));
    return svg;
  }

  function setText(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = String(val || "");
  }

  function bindStudioIdentity() {
    var brand = cfg.brandName || "Кухни на заказ";
    var city = cfg.city || "Москва и МО";
    var cityIn = cfg.cityIn || "в вашем городе";
    var phoneHref = bridge.sanitizePhoneHref(cfg.phone);

    document.title = brand + " · Архитектурные кухни " + cityIn;

    setText("brand-name", brand);
    setText("header-city", city + " · кухни и шкафы");
    setText("hero-city-in", cityIn);
    setText("measure-city-inline", city);
    setText("footer-brand-name", brand);
    setText("footer-city-addr", city + (cfg.address ? " · " + cfg.address : ""));

    var addrInput = document.getElementById("client-address");
    var addrHint = cfg.address ? cfg.address.split(",")[0].trim() : city;
    if (addrInput && addrHint) {
      addrInput.placeholder = "Например, " + addrHint + ", прямая 3 м";
    }

    if (cfg.heroSpecBadge) {
      setText("hero-spec-title", cfg.heroSpecBadge.title);
      setText("hero-spec-meta", cfg.heroSpecBadge.meta);
    }

    var tgHref = leadChannel.directHref;
    var headerTg = document.getElementById("header-tg-link");
    var footerTg = document.getElementById("footer-tg-link");
    var footerVk = document.getElementById("footer-vk-link");
    if (headerTg) {
      headerTg.href = tgHref;
      headerTg.textContent = leadChannel.shortLabel;
    }
    if (footerTg) {
      footerTg.href = tgHref;
      footerTg.textContent = leadChannel.footerBtnLabel;
    }
    if (footerVk) {
      if (leadChannel.vkHref && leadChannel.id !== "vk") {
        footerVk.hidden = false;
        footerVk.href = leadChannel.vkHref;
        footerVk.textContent = "ВКонтакте";
      } else {
        footerVk.hidden = true;
      }
    }

    setText("visit-calc-only", "Смета " + leadChannel.inPrep);
    var sketchNoteEl = document.getElementById("sketch-channel-note");
    if (sketchNoteEl) {
      if (leadChannel.id === "whatsapp" && leadChannel.vkHref) {
        sketchNoteEl.textContent = "Файлы или PDF-план вы сможете прикрепить прямо в переписке WhatsApp или ВКонтакте после нажатия кнопки отправки.";
      } else {
        sketchNoteEl.textContent = "Файлы или PDF-план вы сможете прикрепить прямо в переписке " + leadChannel.name + " после нажатия кнопки отправки.";
      }
    }

    var headerPhone = document.getElementById("header-phone-link");
    var footerPhone = document.getElementById("footer-phone-link");
    if (phoneHref) {
      if (headerPhone) {
        headerPhone.hidden = false;
        headerPhone.href = phoneHref;
        headerPhone.textContent = cfg.phone;
      }
      if (footerPhone) {
        footerPhone.hidden = false;
        footerPhone.href = phoneHref;
        footerPhone.textContent = cfg.phone;
      }
    } else {
      if (headerPhone) headerPhone.hidden = true;
      if (footerPhone) footerPhone.hidden = true;
    }

    var demoStrip = document.getElementById("footer-demo-strip");
    if (demoStrip) demoStrip.hidden = !cfg.showFooterStrip;

    if (!cfg.showDemoBadge) {
      var disclaimer = document.getElementById("spec-disclaimer");
      var portSub = document.getElementById("portfolio-sub");
      if (disclaimer) {
        disclaimer.textContent = "Ориентировочный расчёт по вашим размерам. Итоговая смета фиксируется в договоре после лазерного замера.";
      }
      if (portSub) {
        portSub.textContent = "Реализованные конфигурации кухонь и шкафов: нажмите «Подставить в расчёт», чтобы пересчитать под свои стены.";
      }
    }
  }

  function renderHeroFacts() {
    var host = document.getElementById("hero-facts");
    if (!host) return;
    host.textContent = "";
    (cfg.heroMetrics || []).forEach(function (item) {
      var wrap = document.createElement("div");
      wrap.className = "hero-fact-item";
      var dt = document.createElement("dt");
      dt.textContent = item.value;
      var dd = document.createElement("dd");
      dd.textContent = item.label;
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      host.appendChild(wrap);
    });
  }

  function isOptionVisibleForLayout(opt, layoutId) {
    if (!Array.isArray(opt.forLayouts) || opt.forLayouts.length === 0) return true;
    return opt.forLayouts.indexOf(layoutId) !== -1;
  }

  function computeQuoteFromParams(params) {
    var layout = findLayout(params.layoutId) || cfg.layouts[0];
    var facade = findFacade(params.facadeId) || cfg.facades[0];
    var tone = findTone(params.toneId) || cfg.tones[0];
    var selMap = params.selectedOptions || {};

    var meters = Math.min(layout.maxLen, Math.max(layout.minLen, Number(params.meters) || layout.defaultLen));
    meters = Number(meters.toFixed(1));

    var baseMin = layout.baseMin + Math.round((meters - layout.minLen) * layout.perMeterMin);
    var baseMax = layout.baseMax + Math.round((meters - layout.minLen) * layout.perMeterMax);

    var lengthRatio = Number((meters / layout.defaultLen).toFixed(2));
    var facadeMin = Math.round((facade.minPrice || 0) * Math.max(0.85, Math.min(1.45, lengthRatio * layout.mult * 0.85)));
    var facadeMax = Math.round((facade.maxPrice || 0) * Math.max(0.85, Math.min(1.45, lengthRatio * layout.mult * 0.85)));

    var optMin = 0;
    var optMax = 0;
    var activeOptions = [];

    (cfg.options || []).forEach(function (opt) {
      if (!isOptionVisibleForLayout(opt, layout.id) || !selMap[opt.id]) return;
      var factor = opt.scaleByLayout === false ? 1 : layout.mult;
      optMin += Math.round((opt.minPrice || 0) * factor);
      optMax += Math.round((opt.maxPrice || 0) * factor);
      activeOptions.push(opt);
    });

    var totalMin = Math.round((baseMin + facadeMin + optMin) / 500) * 500;
    var totalMax = Math.round((baseMax + facadeMax + optMax) / 500) * 500;
    var durMin = layout.durationMin + (facade.minDuration || 0);
    var durMax = layout.durationMax + (facade.maxDuration || 0);

    return {
      layout: layout,
      facade: facade,
      tone: tone,
      meters: meters,
      baseMin: Math.round(baseMin / 500) * 500,
      baseMax: Math.round(baseMax / 500) * 500,
      facadeMin: Math.round(facadeMin / 500) * 500,
      facadeMax: Math.round(facadeMax / 500) * 500,
      optMin: Math.round(optMin / 500) * 500,
      optMax: Math.round(optMax / 500) * 500,
      totalMin: totalMin,
      totalMax: totalMax,
      durMin: durMin,
      durMax: durMax,
      activeOptions: activeOptions
    };
  }

  function calculateQuote() {
    var result = computeQuoteFromParams(state);
    state.meters = result.meters;
    return result;
  }

  function renderHeroBench() {
    var tabsHost = document.getElementById("hero-layout-tabs");
    if (tabsHost) {
      tabsHost.textContent = "";
      (cfg.layouts || []).forEach(function (layout) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hero-layout-btn" + (layout.id === state.layoutId ? " is-active" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", layout.id === state.layoutId ? "true" : "false");
        btn.textContent = HERO_SHORT_LABELS[layout.id] || layout.title;
        btn.addEventListener("click", function () {
          bridge.haptic("light");
          state.layoutId = layout.id;
          state.meters = layout.defaultLen;
          saveState();
          renderAllWorkbench();
        });
        tabsHost.appendChild(btn);
      });
    }

    var q = calculateQuote();
    var lenStr = formatMeters(q.meters, q.layout.unitLabel);
    setText("hero-meters-label", q.layout.lengthLabel);
    setText("hero-meters-readout", lenStr);

    var heroRange = document.getElementById("hero-meters-range");
    if (heroRange) {
      heroRange.min = String(q.layout.minLen);
      heroRange.max = String(q.layout.maxLen);
      heroRange.step = String(q.layout.stepLen);
      heroRange.value = String(q.meters);
    }

    var heroBp = document.getElementById("hero-blueprint");
    if (heroBp) {
      heroBp.textContent = "";
      heroBp.appendChild(buildBlueprintSvg(q.layout.id, 42, 32));
    }

    setText("hero-price-val", bridge.formatRangeRub(q.totalMin, q.totalMax));
    setText("hero-dur-val", q.durMin + " – " + q.durMax + " дн.");
  }

  function renderLayouts() {
    var grid = document.getElementById("layout-grid");
    if (!grid) return;
    grid.textContent = "";

    (cfg.layouts || []).forEach(function (layout) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "layout-card" + (layout.id === state.layoutId ? " is-selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", layout.id === state.layoutId ? "true" : "false");

      var iconWrap = document.createElement("span");
      iconWrap.className = "layout-svg-wrap";
      iconWrap.appendChild(buildBlueprintSvg(layout.id, 38, 30));

      var textWrap = document.createElement("span");
      var title = document.createElement("span");
      title.className = "layout-card-title";
      title.textContent = layout.title;
      var hint = document.createElement("span");
      hint.className = "layout-card-hint";
      hint.textContent = layout.hint;

      textWrap.appendChild(title);
      textWrap.appendChild(hint);
      btn.appendChild(iconWrap);
      btn.appendChild(textWrap);

      btn.addEventListener("click", function () {
        bridge.haptic("light");
        state.layoutId = layout.id;
        state.meters = layout.defaultLen;
        saveState();
        renderAllWorkbench();
      });

      grid.appendChild(btn);
    });
  }

  function renderSlider() {
    var layout = findLayout(state.layoutId) || cfg.layouts[0];
    var range = document.getElementById("meters-range");
    var scale = document.getElementById("meters-scale");
    var clamped = Math.min(layout.maxLen, Math.max(layout.minLen, Number(state.meters) || layout.defaultLen));
    state.meters = Number(clamped.toFixed(1));

    setText("meters-label", layout.lengthLabel);
    var formatted = formatMeters(state.meters, layout.unitLabel);
    setText("meters-readout", formatted);
    setText("meters-pill", formatted);

    if (range) {
      range.min = String(layout.minLen);
      range.max = String(layout.maxLen);
      range.step = String(layout.stepLen);
      range.value = String(state.meters);
    }

    if (scale) {
      scale.textContent = "";
      var mid = ((layout.minLen + layout.maxLen) / 2).toFixed(1);
      [layout.minLen.toFixed(1), mid, layout.maxLen.toFixed(1)].forEach(function (v) {
        var span = document.createElement("span");
        span.textContent = v.replace(".", ",") + " м";
        scale.appendChild(span);
      });
    }
  }

  function renderTonesAndFacades() {
    var shelf = document.getElementById("tone-shelf");
    var activeTone = findTone(state.toneId) || cfg.tones[0];
    setText("selected-tone-label", "Оттенок: " + activeTone.name);

    if (shelf) {
      shelf.textContent = "";
      (cfg.tones || []).forEach(function (tone) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tone-chip" + (tone.id === state.toneId ? " is-selected" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", tone.id === state.toneId ? "true" : "false");

        var sample = document.createElement("span");
        sample.className = "tone-sample";
        sample.style.background = tone.woodGrain
          ? "linear-gradient(135deg, " + tone.hex + " 0%, #9A7145 50%, " + tone.hex + " 100%)"
          : tone.hex;

        var label = document.createElement("span");
        label.textContent = tone.name;

        btn.appendChild(sample);
        btn.appendChild(label);
        btn.addEventListener("click", function () {
          bridge.haptic("light");
          state.toneId = tone.id;
          saveState();
          renderTonesAndFacades();
          renderSpecSheet();
        });
        shelf.appendChild(btn);
      });
    }

    var grid = document.getElementById("facade-grid");
    var q = calculateQuote();
    if (!grid) return;
    grid.textContent = "";

    (cfg.facades || []).forEach(function (facade) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "facade-card" + (facade.id === state.facadeId ? " is-selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", facade.id === state.facadeId ? "true" : "false");

      var top = document.createElement("div");
      top.className = "facade-top";
      var t = document.createElement("span");
      t.className = "facade-title";
      t.textContent = facade.title;
      var tag = document.createElement("span");
      tag.className = "facade-tag";
      tag.textContent = facade.tag;
      top.appendChild(t);
      top.appendChild(tag);

      var sub = document.createElement("div");
      sub.className = "facade-sub";
      sub.textContent = facade.subtitle;

      var delta = document.createElement("div");
      delta.className = "facade-delta";
      if (!facade.minPrice) {
        delta.textContent = "В базе · 0 ₽";
      } else {
        var factor = Math.max(0.85, Math.min(1.45, (state.meters / q.layout.defaultLen) * q.layout.mult * 0.85));
        var dMin = Math.round((facade.minPrice * factor) / 500) * 500;
        var dMax = Math.round((facade.maxPrice * factor) / 500) * 500;
        delta.textContent = "+ " + bridge.formatRangeRub(dMin, dMax);
      }

      btn.appendChild(top);
      btn.appendChild(sub);
      btn.appendChild(delta);
      btn.addEventListener("click", function () {
        bridge.haptic("light");
        state.facadeId = facade.id;
        saveState();
        renderAllWorkbench();
      });

      grid.appendChild(btn);
    });
  }

  function renderOptions() {
    var stack = document.getElementById("options-stack");
    var layout = findLayout(state.layoutId) || cfg.layouts[0];
    if (!stack) return;
    stack.textContent = "";

    (cfg.options || []).forEach(function (opt) {
      if (!isOptionVisible(opt)) return;
      var active = Boolean(state.selectedOptions[opt.id]);

      var row = document.createElement("div");
      row.className = "option-row" + (active ? " is-selected" : "");

      var leftCol = document.createElement("div");
      leftCol.style.flex = "1";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-toggle-btn";
      btn.setAttribute("aria-pressed", active ? "true" : "false");

      var check = document.createElement("span");
      check.className = "option-check";
      if (active) check.appendChild(buildCheckSvg());

      var text = document.createElement("span");
      text.className = "option-text";
      var strong = document.createElement("strong");
      strong.textContent = opt.title;
      var sub = document.createElement("span");
      sub.textContent = opt.subtitle;
      text.appendChild(strong);
      text.appendChild(sub);

      btn.appendChild(check);
      btn.appendChild(text);
      btn.addEventListener("click", function () {
        bridge.haptic("light");
        state.selectedOptions[opt.id] = !state.selectedOptions[opt.id];
        saveState();
        renderAllWorkbench();
      });

      leftCol.appendChild(btn);

      if (opt.help && state.expandedHelp[opt.id]) {
        var helpBox = document.createElement("div");
        helpBox.className = "option-help-box";
        helpBox.textContent = opt.help;
        leftCol.appendChild(helpBox);
      }

      var meta = document.createElement("div");
      meta.className = "option-meta";
      var factor = opt.scaleByLayout === false ? 1 : layout.mult;
      var pMin = Math.round((opt.minPrice * factor) / 500) * 500;
      var pMax = Math.round((opt.maxPrice * factor) / 500) * 500;

      var price = document.createElement("span");
      price.className = "option-price";
      price.textContent = "+ " + bridge.formatRangeRub(pMin, pMax);
      meta.appendChild(price);

      if (opt.help) {
        var helpBtn = document.createElement("button");
        helpBtn.type = "button";
        helpBtn.className = "help-chip";
        helpBtn.setAttribute("aria-label", "Пояснение: " + opt.title);
        helpBtn.setAttribute("aria-expanded", state.expandedHelp[opt.id] ? "true" : "false");
        helpBtn.textContent = "?";
        helpBtn.addEventListener("click", function () {
          state.expandedHelp[opt.id] = !state.expandedHelp[opt.id];
          renderOptions();
        });
        meta.appendChild(helpBtn);
      }

      row.appendChild(leftCol);
      row.appendChild(meta);
      stack.appendChild(row);
    });
  }

  function renderSpecSheet() {
    var q = calculateQuote();
    var bp = document.getElementById("spec-blueprint");
    if (bp) {
      bp.textContent = "";
      bp.appendChild(buildBlueprintSvg(q.layout.id, 44, 34));
    }

    var modeLabel = state.entryMode === "sketch"
      ? "Расчёт по вашему эскизу или чертежу"
      : (state.entryMode === "measure" ? "Выезд технолога с 300+ образцами" : "Онлайн-ориентир до выезда");
    setText("spec-mode-sub", modeLabel);

    var chip = document.getElementById("spec-swatch-chip");
    if (chip) chip.style.background = q.tone.hex;

    var lenText = formatMeters(q.meters, q.layout.unitLabel);
    setText("spec-swatch-text", q.layout.title + " · " + lenText + " · " + q.facade.title + " (" + q.tone.name + ")");

    var bd = document.getElementById("spec-breakdown");
    if (bd) {
      bd.textContent = "";
      [
        { k: "Корпус и база (" + lenText + ")", v: bridge.formatRangeRub(q.baseMin, q.baseMax) },
        { k: "Фасады (" + q.facade.title + ")", v: q.facadeMin ? bridge.formatRangeRub(q.facadeMin, q.facadeMax) : "в базе" },
        { k: "Опции и монтаж (" + q.activeOptions.length + " поз.)", v: q.optMin ? bridge.formatRangeRub(q.optMin, q.optMax) : "без допов" }
      ].forEach(function (r) {
        var wrap = document.createElement("div");
        wrap.className = "spec-bd-row";
        var dt = document.createElement("dt");
        dt.textContent = r.k;
        var dd = document.createElement("dd");
        dd.textContent = r.v;
        wrap.appendChild(dt);
        wrap.appendChild(dd);
        bd.appendChild(wrap);
      });
    }

    var totalText = bridge.formatRangeRub(q.totalMin, q.totalMax);
    setText("spec-total-price", totalText);
    setText("spec-total-duration", q.durMin + " – " + q.durMax + " дн.");

    setText("thumb-summary-label", q.layout.title + " · " + lenText);
    setText("thumb-price-val", totalText);

    var submitBtn = document.getElementById("quote-submit-btn");
    if (submitBtn) {
      if (state.entryMode === "sketch") {
        submitBtn.textContent = "Отправить заявку по эскизу " + leadChannel.inPrep;
      } else if (state.entryMode === "measure" || state.visitWanted) {
        submitBtn.textContent = "Записаться на замер " + leadChannel.inPrep;
      } else {
        submitBtn.textContent = "Получить расчёт " + leadChannel.inPrep;
      }
    }
  }

  function renderSlotPickers(daysElId, slotsElId) {
    var daysWrap = document.getElementById(daysElId);
    var slotsWrap = document.getElementById(slotsElId);

    if (daysWrap) {
      daysWrap.textContent = "";
      daysList.forEach(function (d) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "day-pill" + (d.id === state.dayId ? " is-selected" : "");
        btn.textContent = d.short + ", " + d.dateLabel;
        btn.addEventListener("click", function () {
          state.dayId = d.id;
          saveState();
          renderSlotPickers("calc-days-row", "calc-slots-grid");
          renderSlotPickers("alt-days-row", "alt-slots-grid");
        });
        daysWrap.appendChild(btn);
      });
    }

    if (slotsWrap) {
      slotsWrap.textContent = "";
      (cfg.measureSlots || []).forEach(function (slotVal) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "slot-pill" + (slotVal === state.slot ? " is-selected" : "");
        btn.textContent = slotVal;
        btn.addEventListener("click", function () {
          state.slot = slotVal;
          saveState();
          renderSlotPickers("calc-days-row", "calc-slots-grid");
          renderSlotPickers("alt-days-row", "alt-slots-grid");
        });
        slotsWrap.appendChild(btn);
      });
    }
  }

  function switchEntryMode(mode) {
    state.entryMode = mode;
    if (mode === "measure") state.visitWanted = true;
    saveState();

    document.querySelectorAll(".entry-tab").forEach(function (tab) {
      var active = tab.getAttribute("data-mode") === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    var calcPanel = document.getElementById("mode-calc-panel");
    var sketchPanel = document.getElementById("mode-sketch-panel");
    var measurePanel = document.getElementById("mode-measure-panel");
    if (calcPanel) calcPanel.hidden = mode !== "calc";
    if (sketchPanel) sketchPanel.hidden = mode !== "sketch";
    if (measurePanel) measurePanel.hidden = mode !== "measure";

    var inlineVisitRow = document.getElementById("inline-visit-toggle-row");
    var inlineDrawer = document.getElementById("inline-slots-drawer");
    if (inlineVisitRow) inlineVisitRow.hidden = mode === "measure";
    if (inlineDrawer) inlineDrawer.hidden = !(mode !== "measure" && state.visitWanted);

    renderSpecSheet();
  }

  function renderPortfolio() {
    var grid = document.getElementById("portfolio-grid");
    if (!grid) return;
    grid.textContent = "";

    var items = (cfg.portfolio || []).filter(function (item) {
      return state.portfolioCat === "all" || item.category === state.portfolioCat;
    });

    items.forEach(function (item, index) {
      var card = document.createElement("article");
      var isFeatured = items.length === 1 || index === 0;
      card.className = "case-card" + (isFeatured ? " is-featured" : "");

      var imgWrap = document.createElement("div");
      imgWrap.className = "case-photo-wrap";
      var img = document.createElement("img");
      img.src = /^(https?:|\/)/i.test(item.image) ? item.image : (ASSET_BASE + item.image);
      img.alt = item.imageAlt;
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 1152;
      img.height = 864;
      imgWrap.appendChild(img);

      if (cfg.showDemoBadge && item.badge) {
        var badge = document.createElement("span");
        badge.className = "case-badge";
        badge.textContent = item.badge;
        imgWrap.appendChild(badge);
      }

      var body = document.createElement("div");
      body.className = "case-body";

      var cat = document.createElement("span");
      cat.className = "case-cat";
      cat.textContent = item.categoryLabel;

      var title = document.createElement("h3");
      title.className = "case-title";
      title.textContent = item.title;

      var loc = document.createElement("p");
      loc.className = "case-loc";
      loc.textContent = cfg.showDemoBadge ? item.location : ("Локация: " + cfg.city);

      var presetOptMap = {};
      ((item.preset && item.preset.options) || []).forEach(function (id) {
        presetOptMap[id] = true;
      });
      var presetQuote = item.preset ? computeQuoteFromParams({
        layoutId: item.preset.layoutId,
        meters: item.preset.meters,
        facadeId: item.preset.facadeId,
        toneId: item.preset.toneId,
        selectedOptions: presetOptMap
      }) : null;

      var dimsVal = presetQuote ? formatMeters(presetQuote.meters, presetQuote.layout.unitLabel) : item.dims;
      var durVal = presetQuote ? (presetQuote.durMin + "–" + presetQuote.durMax + " дн.") : item.duration;
      var priceVal = presetQuote ? ("от " + bridge.formatRub(presetQuote.totalMin)) : item.priceLabel;

      var specs = document.createElement("div");
      specs.className = "case-specs";
      [
        ["Габариты: ", dimsVal],
        ["Материалы: ", item.material],
        ["Срок: ", durVal]
      ].forEach(function (pair) {
        var line = document.createElement("div");
        var lbl = document.createTextNode(pair[0]);
        var strong = document.createElement("strong");
        strong.textContent = pair[1];
        line.appendChild(lbl);
        line.appendChild(strong);
        specs.appendChild(line);
      });

      var foot = document.createElement("div");
      foot.className = "case-foot";
      var price = document.createElement("span");
      price.className = "case-price";
      price.textContent = priceVal;

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-outline btn-sm";
      btn.textContent = "Подставить в расчёт";
      btn.addEventListener("click", function () {
        applyPortfolioPreset(item.preset);
      });

      foot.appendChild(price);
      foot.appendChild(btn);

      body.appendChild(cat);
      body.appendChild(title);
      body.appendChild(loc);
      body.appendChild(specs);
      body.appendChild(foot);

      card.appendChild(imgWrap);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function applyPortfolioPreset(preset) {
    if (!preset) return;
    bridge.haptic("medium");
    state.entryMode = "calc";
    if (findLayout(preset.layoutId)) state.layoutId = preset.layoutId;
    if (typeof preset.meters === "number") state.meters = preset.meters;
    if (findFacade(preset.facadeId)) state.facadeId = preset.facadeId;
    if (findTone(preset.toneId)) state.toneId = preset.toneId;

    var nextOpts = {};
    (preset.options || []).forEach(function (id) {
      nextOpts[id] = true;
    });
    state.selectedOptions = nextOpts;
    saveState();

    switchEntryMode("calc");
    renderAllWorkbench();

    var calcSection = document.getElementById("calculator");
    if (calcSection) calcSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderMaterialsSection() {
    var pinsHost = document.getElementById("material-pins");
    var ledger = document.getElementById("materials-ledger");

    if (pinsHost) {
      pinsHost.textContent = "";
      (cfg.materialPins || []).forEach(function (pin) {
        var idx = pin.proofIndex;
        var active = idx === state.activeMaterialIdx;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "material-pin" + (active ? " is-active" : "");
        btn.style.left = pin.x + "%";
        btn.style.top = pin.y + "%";
        btn.textContent = "+";
        btn.setAttribute("aria-label", pin.short);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
        btn.addEventListener("click", function () {
          bridge.haptic("light");
          state.activeMaterialIdx = idx;
          renderMaterialsSection();
        });
        pinsHost.appendChild(btn);
      });
    }

    if (ledger) {
      ledger.textContent = "";
      (cfg.materialsProof || []).forEach(function (m, idx) {
        var active = idx === state.activeMaterialIdx;
        var row = document.createElement("div");
        row.className = "ledger-row" + (active ? " is-active" : "");
        row.setAttribute("tabindex", "0");
        row.setAttribute("role", "button");
        row.setAttribute("aria-pressed", active ? "true" : "false");

        var dt = document.createElement("dt");
        var dot = document.createElement("span");
        dot.className = "ledger-dot";
        dot.setAttribute("aria-hidden", "true");
        var txt = document.createElement("span");
        txt.textContent = m.title;
        dt.appendChild(dot);
        dt.appendChild(txt);

        var dd = document.createElement("dd");
        dd.textContent = m.text;

        row.appendChild(dt);
        row.appendChild(dd);

        row.addEventListener("click", function () {
          state.activeMaterialIdx = idx;
          renderMaterialsSection();
        });
        row.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            state.activeMaterialIdx = idx;
            renderMaterialsSection();
          }
        });
        ledger.appendChild(row);
      });
    }
  }

  function renderMaterialsAndStages() {
    renderMaterialsSection();

    var ribbon = document.getElementById("custody-ribbon");
    if (ribbon) {
      ribbon.textContent = "";
      (cfg.stages || []).forEach(function (st) {
        var li = document.createElement("li");
        li.className = "custody-item";
        var num = document.createElement("span");
        num.className = "custody-step";
        num.textContent = st.step;
        var h3 = document.createElement("h3");
        h3.textContent = st.title;
        var p = document.createElement("p");
        p.textContent = st.text;
        li.appendChild(num);
        li.appendChild(h3);
        li.appendChild(p);
        ribbon.appendChild(li);
      });
    }

    var faqList = document.getElementById("faq-list");
    if (faqList) {
      faqList.textContent = "";
      (cfg.faqs || []).forEach(function (item, idx) {
        var box = document.createElement("div");
        box.className = "faq-item";

        var trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "faq-trigger";
        trigger.setAttribute("aria-expanded", idx === 0 ? "true" : "false");

        var qSpan = document.createElement("span");
        qSpan.textContent = item.q;
        var plus = document.createElement("span");
        plus.className = "faq-plus";
        plus.textContent = idx === 0 ? "−" : "+";

        trigger.appendChild(qSpan);
        trigger.appendChild(plus);

        var ans = document.createElement("div");
        ans.className = "faq-answer";
        ans.hidden = idx !== 0;
        ans.textContent = item.a;

        trigger.addEventListener("click", function () {
          var isOpen = !ans.hidden;
          ans.hidden = isOpen;
          trigger.setAttribute("aria-expanded", isOpen ? "false" : "true");
          plus.textContent = isOpen ? "+" : "−";
        });

        box.appendChild(trigger);
        box.appendChild(ans);
        faqList.appendChild(box);
      });
    }
  }

  function formatRuPhoneMask(raw) {
    var digits = raw.replace(/\D/g, "");
    if (!digits) return "";
    if (digits[0] === "8" || digits[0] === "7") {
      digits = "7" + digits.slice(1);
    } else {
      digits = "7" + digits;
    }
    digits = digits.slice(0, 11);

    var out = "+7";
    if (digits.length > 1) out += " (" + digits.slice(1, 4);
    if (digits.length > 4) out += ") " + digits.slice(4, 7);
    if (digits.length > 7) out += "-" + digits.slice(7, 9);
    if (digits.length > 9) out += "-" + digits.slice(9, 11);
    return out;
  }

  function validateField(inputEl, errEl, checkFn) {
    var err = checkFn(inputEl.value.trim());
    if (err) {
      inputEl.setAttribute("aria-invalid", "true");
      errEl.textContent = err;
      return false;
    }
    inputEl.removeAttribute("aria-invalid");
    errEl.textContent = "";
    return true;
  }

  function bindEvents() {
    var heroRange = document.getElementById("hero-meters-range");
    if (heroRange) {
      heroRange.addEventListener("input", function () {
        state.meters = Number(heroRange.value);
        saveState();
        renderAllWorkbench();
      });
    }

    var range = document.getElementById("meters-range");
    if (range) {
      range.addEventListener("input", function () {
        state.meters = Number(range.value);
        saveState();
        renderAllWorkbench();
      });
    }

    document.querySelectorAll(".entry-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        bridge.haptic("light");
        switchEntryMode(tab.getAttribute("data-mode"));
      });
    });

    var heroSketchBtn = document.getElementById("hero-cta-sketch");
    if (heroSketchBtn) {
      heroSketchBtn.addEventListener("click", function () {
        switchEntryMode("sketch");
        var calcEl = document.getElementById("calculator");
        if (calcEl) calcEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    var sketchNotes = document.getElementById("sketch-notes");
    if (sketchNotes) {
      sketchNotes.value = state.sketchNotes || "";
      sketchNotes.addEventListener("input", function () {
        state.sketchNotes = sketchNotes.value;
        saveState();
      });
    }

    var calcOnlyBtn = document.getElementById("visit-calc-only");
    var withDateBtn = document.getElementById("visit-with-date");
    var drawer = document.getElementById("inline-slots-drawer");

    function updateVisitToggleUi() {
      if (calcOnlyBtn) calcOnlyBtn.classList.toggle("is-active", !state.visitWanted);
      if (withDateBtn) withDateBtn.classList.toggle("is-active", state.visitWanted);
      if (drawer) drawer.hidden = !(state.entryMode !== "measure" && state.visitWanted);
      renderSpecSheet();
    }

    if (calcOnlyBtn) {
      calcOnlyBtn.addEventListener("click", function () {
        state.visitWanted = false;
        saveState();
        updateVisitToggleUi();
      });
    }
    if (withDateBtn) {
      withDateBtn.addEventListener("click", function () {
        state.visitWanted = true;
        saveState();
        updateVisitToggleUi();
      });
    }
    updateVisitToggleUi();

    document.querySelectorAll("#portfolio-filters .filter-pill").forEach(function (pill) {
      pill.addEventListener("click", function () {
        state.portfolioCat = pill.getAttribute("data-cat") || "all";
        document.querySelectorAll("#portfolio-filters .filter-pill").forEach(function (p) {
          var active = p === pill;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderPortfolio();
      });
    });

    var nameInput = document.getElementById("client-name");
    var nameErr = document.getElementById("client-name-err");
    var phoneInput = document.getElementById("client-phone");
    var phoneErr = document.getElementById("client-phone-err");
    var addrInput = document.getElementById("client-address");
    var form = document.getElementById("quote-form");

    function checkName(v) {
      return v.length >= 2 ? "" : "Укажите имя (минимум 2 буквы)";
    }

    function checkPhone(v) {
      var d = v.replace(/\D/g, "");
      return d.length >= 11 ? "" : "Введите полный 11-значный номер телефона";
    }

    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        var digitsCount = phoneInput.value.replace(/\D/g, "").length;
        if (digitsCount > 0) {
          phoneInput.value = formatRuPhoneMask(phoneInput.value);
        }
        if (phoneErr.textContent) validateField(phoneInput, phoneErr, checkPhone);
      });
      phoneInput.addEventListener("blur", function () {
        if (phoneInput.value.trim()) validateField(phoneInput, phoneErr, checkPhone);
      });
    }

    if (nameInput) {
      nameInput.addEventListener("input", function () {
        if (nameErr.textContent) validateField(nameInput, nameErr, checkName);
      });
      nameInput.addEventListener("blur", function () {
        if (nameInput.value.trim()) validateField(nameInput, nameErr, checkName);
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var okName = validateField(nameInput, nameErr, checkName);
        var okPhone = validateField(phoneInput, phoneErr, checkPhone);
        if (!okName || !okPhone) {
          bridge.haptic("light");
          (!okName ? nameInput : phoneInput).focus();
          return;
        }

        var q = calculateQuote();
        var dayObj = daysList.find(function (d) { return d.id === state.dayId; });
        var visitLine = (state.entryMode === "measure" || state.visitWanted) && dayObj
          ? dayObj.fullLabel + ", окно " + state.slot
          : "Только расчёт (замер согласуем в чате)";
        var lenStr = formatMeters(q.meters, q.layout.unitLabel);
        var extraAddr = (addrInput ? addrInput.value.trim() : "") || "не указан";

        var lines = [
          "Заявка с сайта: " + cfg.brandName + " (" + cfg.city + ")",
          "Сценарий: " + (state.entryMode === "sketch" ? "Расчёт по готовому эскизу" : (state.entryMode === "measure" ? "Вызов замерщика с образцами" : "Онлайн-калькулятор")),
          "Планировка и габарит: " + q.layout.title + " · " + lenStr,
          "Фасад и оттенок: " + q.facade.title + " · " + q.tone.name,
          "Опции: " + (q.activeOptions.length ? q.activeOptions.map(function (o) { return o.title; }).join(", ") : "базовая комплектация"),
          "Ориентир сметы: " + bridge.formatRangeRub(q.totalMin, q.totalMax) + " (" + q.durMin + "–" + q.durMax + " дн.)",
          "Замер: " + visitLine
        ];
        if (state.entryMode === "sketch" && state.sketchNotes.trim()) {
          lines.push("Детали эскиза: " + state.sketchNotes.trim());
        }
        lines.push("Имя: " + nameInput.value.trim());
        lines.push("Телефон: " + phoneInput.value.trim());
        lines.push("Адрес / ЖК: " + extraAddr);

        var modalSubtitle = (leadChannel.id === "whatsapp" && leadChannel.vkHref)
          ? "Все параметры сметы собраны в одном сообщении — отправьте в WhatsApp, перейдите во ВКонтакте или скопируйте текст заявки."
          : ("Все параметры сметы собраны в одном сообщении — откройте чат " + leadChannel.inPrep + " или скопируйте текст заявки.");

        bridge.openLeadModal({
          title: "Готовая заявка для " + leadChannel.name,
          subtitle: modalSubtitle,
          channel: leadChannel,
          leadText: lines.join("\n"),
          telegramUsername: cfg.telegramUsername,
          telegramText: lines.join("\n"),
          summaryRows: [
            { label: "Конфигурация", value: q.layout.title + " · " + lenStr },
            { label: "Фасад и цвет", value: q.facade.title + " · " + q.tone.name },
            { label: "Ориентир сметы", value: bridge.formatRangeRub(q.totalMin, q.totalMax) },
            { label: "Выезд технолога", value: visitLine }
          ]
        });
      });
    }

    var thumbBar = document.getElementById("mobile-thumb-bar");
    var submitTarget = document.getElementById("spec-submit-box");
    var heroTarget = document.querySelector(".opening-section");
    if (thumbBar && submitTarget) {
      var submitVisible = false;
      var heroVisible = true;

      function syncThumbBar() {
        var pastHero = !heroVisible || window.scrollY > 360;
        thumbBar.classList.toggle("is-hidden", submitVisible || !pastHero);
      }

      if (typeof IntersectionObserver === "function") {
        var submitIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            submitVisible = entry.isIntersecting;
            syncThumbBar();
          });
        }, { threshold: 0.12 });
        submitIo.observe(submitTarget);

        if (heroTarget) {
          var heroIo = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
              heroVisible = entry.isIntersecting && window.scrollY < 300;
              syncThumbBar();
            });
          }, { threshold: 0.15 });
          heroIo.observe(heroTarget);
        }
      }

      window.addEventListener("scroll", syncThumbBar, { passive: true });
      syncThumbBar();
    }
  }

  function renderAllWorkbench() {
    renderHeroBench();
    renderLayouts();
    renderSlider();
    renderTonesAndFacades();
    renderOptions();
    renderSpecSheet();
  }

  bridge.initTelegram();
  loadSavedState();
  bindStudioIdentity();
  renderHeroFacts();
  switchEntryMode(state.entryMode);
  renderSlotPickers("calc-days-row", "calc-slots-grid");
  renderSlotPickers("alt-days-row", "alt-slots-grid");
  renderAllWorkbench();
  renderPortfolio();
  renderMaterialsAndStages();
  bindEvents();
})();
