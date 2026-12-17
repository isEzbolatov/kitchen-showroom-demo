(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var VIEWBOX_RE = /^-?\d+(\.\d+)?(\s+-?\d+(\.\d+)?){3}$/;
  var COLOR_RE = /^(none|currentColor|#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6}|var\(--(ink-platinum|champagne)\))$/;
  var ALLOWED_TAGS = { path: 1, polygon: 1, circle: 1, rect: 1, line: 1 };
  var hasOwn = Object.prototype.hasOwnProperty;
  var ATTR_MAP = {
    d: "d", points: "points", cx: "cx", cy: "cy", r: "r", x: "x", y: "y",
    x1: "x1", y1: "y1", x2: "x2", y2: "y2", width: "width", height: "height", rx: "rx",
    strokeWidth: "stroke-width", strokeLinecap: "stroke-linecap", strokeLinejoin: "stroke-linejoin"
  };

  function $(id) { return document.getElementById(id); }
  function setText(id, val) { var el = $(id); if (el && typeof val === "string") el.textContent = val; }

  function trimForUrl(base, sep, text) {
    var out = String(text || "");
    while (base.length + sep.length + encodeURIComponent(out).length > 1950 && out.length > 40) {
      out = out.slice(0, -25).trim();
    }
    return base + sep + encodeURIComponent(out);
  }

  function getChannels(data) {
    var ch = (data && data.studio && data.studio.channels) || {};
    var list = [];
    Object.keys(ch).forEach(function (id) {
      var v = ch[id];
      if (!v) return;
      if (id === "vk") {
        list.push({ id: "vk", shortLabel: "ВК", label: "Написать в ВК", submitLabel: "Отправить расчёт в ВК", altLabel: "Или отправить в ВК", href: v, buildTextHref: function () { return v; } });
      } else if (id === "whatsapp") {
        var wa = "https://wa.me/" + v;
        list.push({ id: "whatsapp", shortLabel: "WhatsApp", label: "Написать в WhatsApp", submitLabel: "Отправить расчёт в WhatsApp", altLabel: "Или отправить в WhatsApp", href: wa, buildTextHref: function (t) { return trimForUrl(wa, "?text=", t); } });
      } else if (id === "telegram") {
        var sep = v.indexOf("?") === -1 ? "?text=" : "&text=";
        list.push({ id: "telegram", shortLabel: "Telegram", label: "Написать в Telegram", submitLabel: "Отправить расчёт в Telegram", altLabel: "Или отправить в Telegram", href: v, buildTextHref: function (t) { return trimForUrl(v, sep, t); } });
      }
    });
    return list;
  }

  function hexToHsl(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255;
    var g = parseInt(hex.slice(3, 5), 16) / 255;
    var b = parseInt(hex.slice(5, 7), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = (max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
  }

  function deriveAccentCss(hex) {
    if (!hex) return "";
    var hsl = hexToHsl(hex), h = hsl[0], s = Math.max(18, Math.min(62, hsl[1]));
    var lD = Math.max(68, Math.min(76, hsl[2] < 50 ? 72 : hsl[2]));
    var lL = Math.max(28, Math.min(39, hsl[2] > 50 ? 35 : hsl[2]));
    return ":root{--champagne:hsl(" + h + " " + s + "% " + lD + "%);--champagne-bright:hsl(" + h + " " + s + "% " + (lD + 7) + "%);--champagne-tint:hsl(" + h + " " + s + "% " + lD + "% / 0.13);--champagne-border:hsl(" + h + " " + s + "% " + lD + "% / 0.56);}\n" +
      '[data-theme="light"]{--champagne:hsl(' + h + " " + s + "% " + lL + "%);--champagne-bright:hsl(" + h + " " + s + "% " + (lL - 5) + "%);--champagne-tint:hsl(" + h + " " + s + "% " + lL + "% / 0.1);--champagne-border:hsl(" + h + " " + s + "% " + lL + "% / 0.56);}";
  }

  function injectAccentStyle(hex) {
    var el = $("client-accent-style");
    var css = deriveAccentCss(hex);
    if (!css) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("style"); el.id = "client-accent-style"; document.head.appendChild(el); }
    el.textContent = css;
  }

  function renderLogo(host, logo, name) {
    if (!host) return;
    host.textContent = "";
    if (logo && logo.type === "image" && logo.src) {
      var img = document.createElement("img");
      img.src = logo.src; img.alt = logo.alt || name || ""; img.width = 30; img.height = 30;
      host.appendChild(img);
      return;
    }
    if (logo && logo.type === "svg" && VIEWBOX_RE.test(logo.viewBox || "") && Array.isArray(logo.shapes)) {
      var svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", logo.viewBox); svg.setAttribute("width", "22"); svg.setAttribute("height", "22"); svg.setAttribute("fill", "none");
      logo.shapes.forEach(function (sh) {
        if (!sh || !hasOwn.call(ALLOWED_TAGS, sh.tag)) return;
        var el = document.createElementNS(SVG_NS, sh.tag);
        if (sh.fill && COLOR_RE.test(sh.fill)) el.setAttribute("fill", sh.fill);
        if (sh.stroke && COLOR_RE.test(sh.stroke)) el.setAttribute("stroke", sh.stroke);
        if (sh.className === "brand-c-arc") el.setAttribute("class", "brand-c-arc");
        Object.keys(ATTR_MAP).forEach(function (k) { if (sh[k] !== undefined && sh[k] !== null) el.setAttribute(ATTR_MAP[k], String(sh[k])); });
        svg.appendChild(el);
      });
      host.appendChild(svg);
      return;
    }
    var words = (String(name || "").trim() || "М").split(/\s+/);
    var mono = document.createElement("span");
    mono.className = "brand-monogram";
    mono.textContent = (words.length >= 2 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
    host.appendChild(mono);
  }

  function applyLink(el, href, text, external) {
    if (!el) return;
    el.hidden = !href;
    if (!href) return;
    el.href = href;
    el.textContent = text;
    if (external) { el.target = "_blank"; el.rel = "noopener noreferrer"; }
    else { el.removeAttribute("target"); el.removeAttribute("rel"); }
  }

  function hydrateFounder(founder) {
    var sec = $("about"), nav = document.querySelector('a[href="#about"]');
    if (!founder) { if (sec) sec.hidden = true; if (nav) nav.hidden = true; return; }
    if (sec) sec.hidden = false;
    if (nav) nav.hidden = false;
    var fig = $("founder-portrait"), img = $("founder-img");
    if (fig) fig.hidden = !founder.photo;
    if (img && founder.photo) {
      img.src = founder.photo; img.alt = founder.photoAlt || "";
      if (founder.width) img.width = founder.width;
      if (founder.height) img.height = founder.height;
    }
    setText("founder-title", founder.title);
    setText("founder-quote", founder.quote);
    setText("founder-text", founder.text);
    var pillars = $("founder-pillars");
    if (pillars && Array.isArray(founder.pillars)) {
      pillars.textContent = "";
      founder.pillars.forEach(function (pl) {
        var d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
        dt.textContent = pl.title || ""; dd.textContent = pl.desc || "";
        d.appendChild(dt); d.appendChild(dd); pillars.appendChild(d);
      });
    }
  }

  function hydrateClient(data) {
    var st = data.studio || {}, cp = data.copy || {}, channels = getChannels(data);
    var primary = channels[0] || null, secondary = channels[1] || null;
    if (data.seo && data.seo.title) document.title = data.seo.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc && data.seo && data.seo.description) desc.setAttribute("content", data.seo.description);
    var ld = $("structured-data");
    if (ld) {
      ld.textContent = JSON.stringify({
        "@context": "https://schema.org", "@type": "LocalBusiness",
        name: st.fullName || st.name || "", description: (data.seo && data.seo.description) || "",
        telephone: st.phoneRaw || undefined, areaServed: Array.isArray(st.cities) && st.cities.length ? st.cities : undefined
      });
    }

    injectAccentStyle(data.theme && data.theme.accentHex);
    renderLogo($("brand-mark"), data.logo, st.name);
    var brandLink = document.querySelector(".brand-link");
    if (brandLink) brandLink.setAttribute("aria-label", (st.fullName || st.name || "Наверх") + " — наверх");

    var telHref = st.phoneRaw && st.phoneDisplay ? "tel:" + st.phoneRaw : "";
    applyLink($("header-phone"), telHref, st.phoneDisplay, false);
    applyLink($("header-primary-cta"), primary ? primary.href : telHref, primary ? primary.label : "Позвонить", Boolean(primary));
    applyLink($("faq-cta"), primary ? primary.href : telHref, primary ? (cp.faqCtaFallback || "Задать вопрос в " + primary.shortLabel) : "Позвонить " + st.phoneDisplay, Boolean(primary));

    var map = {
      "brand-title": st.name || "", "hero-title-main": data.hero && data.hero.title,
      "hero-title-accent": data.hero && data.hero.accent, "hero-lead": data.hero && data.hero.lead,
      "projects-title": cp.projectsTitle, "projects-lead": cp.projectsLead,
      "sketch-lead": cp.sketchLead, "measure-lead": cp.measureLead, "measure-region-note": cp.measureRegionNote,
      "sheet-title": cp.sheetTitle, "materials-lead": cp.materialsLead, "faq-lead": cp.faqLead,
      "submit-primary-label": primary ? primary.submitLabel : "Сформировать заявку",
      "craft-eyebrow": data.craft && data.craft.eyebrow, "craft-title": data.craft && data.craft.title, "craft-lead": data.craft && data.craft.lead,
      "footer-full-name": st.fullName || st.name || "", "footer-region": st.regionLabel || "", "footer-meta-text": st.footerMeta || ""
    };
    Object.keys(map).forEach(function (id) { setText(id, map[id]); });

    var sk = $("sketch-notes"); if (sk && cp.sketchPlaceholder) sk.placeholder = cp.sketchPlaceholder;
    var ci = $("client-city"); if (ci && cp.cityPlaceholder) ci.placeholder = cp.cityPlaceholder;
    var secBtn = $("submit-secondary-btn");
    if (secBtn) { secBtn.hidden = !secondary; if (secondary) secBtn.textContent = secondary.altLabel; }

    var ribbon = $("facts-ribbon");
    if (ribbon && Array.isArray(data.metrics)) {
      ribbon.textContent = "";
      ribbon.setAttribute("aria-label", "Ключевые параметры " + (st.fullName || ""));
      data.metrics.forEach(function (m) {
        var c = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
        c.className = "fact-cell"; dt.textContent = m.value || ""; dd.textContent = m.label || "";
        c.appendChild(dt); c.appendChild(dd); ribbon.appendChild(c);
      });
    }

    hydrateFounder(data.founder);

    var pWrap = $("footer-privacy-wrap"), pLink = $("footer-privacy-link");
    if (pWrap && pLink) { pWrap.hidden = !st.privacyUrl; if (st.privacyUrl) pLink.href = st.privacyUrl; }
    var fActs = $("footer-actions");
    if (fActs) {
      fActs.textContent = "";
      var addBtn = function (href, cls, txt, ext) { var a = document.createElement("a"); a.className = cls; applyLink(a, href, txt, ext); fActs.appendChild(a); };
      if (st.phoneRaw && st.phoneDisplay) addBtn("tel:" + st.phoneRaw, "btn btn-glass btn-sm", st.phoneDisplay, false);
      channels.forEach(function (c, i) { addBtn(c.href, i === 0 ? "btn btn-platinum btn-sm" : "btn btn-glass btn-sm", i === 0 ? c.label : c.shortLabel, true); });
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { getChannels: getChannels, deriveAccentCss: deriveAccentCss, COLOR_RE: COLOR_RE };
    return;
  }

  window.showroomGetChannels = getChannels;
  window.hydrateShowroomClient = hydrateClient;
})();
