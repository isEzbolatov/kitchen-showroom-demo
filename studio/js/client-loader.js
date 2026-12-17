(function () {
  "use strict";

  var DEFAULT_SLUG = "caramel";
  var SLUG_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
  var HEX_RE = /^#[0-9a-fA-F]{6}$/;
  var WA_RE = /^\d{10,15}$/;
  var PHONE_RE = /^\+?\d{7,15}$/;
  var CTRL_RE = /[\u0000-\u001F\u007F]/;
  var hasOwn = Object.prototype.hasOwnProperty;

  function isForbiddenKey(k) {
    return k === "__proto__" || k === "constructor" || k === "prototype";
  }

  function isValidSlug(val) {
    return typeof val === "string" && SLUG_RE.test(val);
  }

  function isPlainObject(val) {
    return val !== null && typeof val === "object" && !Array.isArray(val);
  }

  function deepMerge(base, patch) {
    var out = {};
    var k;
    if (isPlainObject(base)) {
      var bKeys = Object.keys(base);
      for (var i = 0; i < bKeys.length; i++) {
        k = bKeys[i];
        if (isForbiddenKey(k) || !hasOwn.call(base, k)) continue;
        out[k] = Array.isArray(base[k]) ? base[k].slice() : isPlainObject(base[k]) ? deepMerge(base[k], null) : base[k];
      }
    }
    if (!isPlainObject(patch)) return out;
    var pKeys = Object.keys(patch);
    for (var j = 0; j < pKeys.length; j++) {
      k = pKeys[j];
      if (isForbiddenKey(k) || !hasOwn.call(patch, k)) continue;
      var pv = patch[k];
      if (pv === undefined) continue;
      if (Array.isArray(pv)) {
        out[k] = pv.slice();
      } else if (k === "channels" && isPlainObject(pv)) {
        // Atomic replace preserves client key order for CTA priority
        out[k] = deepMerge(null, pv);
      } else if (isPlainObject(pv) && isPlainObject(out[k])) {
        out[k] = deepMerge(out[k], pv);
      } else {
        out[k] = isPlainObject(pv) ? deepMerge(null, pv) : pv;
      }
    }
    return out;
  }

  function safeUrl(raw, baseHref) {
    if (typeof raw !== "string") return "";
    var s = raw.trim();
    if (!s || CTRL_RE.test(s) || s.indexOf("\\") !== -1 || s.indexOf("//") === 0 || /^https?:(?!\/\/)/i.test(s)) return "";
    var decoded = s;
    try {
      decoded = decodeURIComponent(s);
    } catch (_) {
      return "";
    }
    if (CTRL_RE.test(decoded) || decoded.indexOf("\\") !== -1 || /(^|\/)\.\.(\/|$)/.test(decoded)) return "";
    try {
      var base = baseHref || (typeof location !== "undefined" ? location.href : "https://example.invalid/studio/");
      var parsed = new URL(s, base);
      var p = parsed.protocol;
      if (p === "https:" || p === "http:") return s;
      return "";
    } catch (_) {
      return "";
    }
  }

  function sanitizeData(merged, defaults, baseHref) {
    var d = merged;
    if (!Array.isArray(d.heroSlides) || !d.heroSlides.length) d.heroSlides = defaults.heroSlides.slice();
    if (!Array.isArray(d.projects) || !d.projects.length) d.projects = defaults.projects.slice();
    if (!Array.isArray(d.tones) || !d.tones.length) d.tones = defaults.tones.slice();

    d.heroSlides = d.heroSlides.map(function (sl) {
      return deepMerge(sl, { src: safeUrl(sl.src, baseHref), thumb: safeUrl(sl.thumb || sl.src, baseHref) });
    });
    d.projects = d.projects.map(function (pr) {
      var photos = Array.isArray(pr.photos) ? pr.photos.map(function (ph) {
        return deepMerge(ph, { src: safeUrl(ph.src, baseHref) });
      }) : [];
      return deepMerge(pr, { photos: photos });
    });
    d.tones = d.tones.map(function (t) {
      return deepMerge(t, {
        hex: HEX_RE.test(t.hex || "") ? t.hex : "#C8BCAF",
        lowerHex: HEX_RE.test(t.lowerHex || "") ? t.lowerHex : null
      });
    });

    if (d.theme) {
      d.theme.defaultMode = d.theme.defaultMode === "dark" ? "dark" : "light";
      d.theme.accentHex = HEX_RE.test(d.theme.accentHex || "") ? d.theme.accentHex : null;
    }
    if (d.studio) {
      var rawPhone = typeof d.studio.phoneRaw === "string" ? d.studio.phoneRaw.trim() : "";
      var rawDisp = typeof d.studio.phoneDisplay === "string" ? d.studio.phoneDisplay.trim() : "";
      if (!PHONE_RE.test(rawPhone) || !rawDisp) {
        d.studio.phoneRaw = "";
        d.studio.phoneDisplay = "";
      } else {
        d.studio.phoneRaw = rawPhone;
        d.studio.phoneDisplay = rawDisp;
      }
      d.studio.privacyUrl = d.studio.privacyUrl ? safeUrl(d.studio.privacyUrl, baseHref) || null : null;
      var ch = isPlainObject(d.studio.channels) ? d.studio.channels : {};
      var cleanCh = {};
      Object.keys(ch).forEach(function (k) {
        var v = ch[k];
        if (k === "vk" || k === "telegram") {
          cleanCh[k] = typeof v === "string" ? safeUrl(v, baseHref) || null : null;
        } else if (k === "whatsapp") {
          var digits = typeof v === "string" ? v.trim() : "";
          cleanCh[k] = WA_RE.test(digits) ? digits : null;
        }
      });
      d.studio.channels = cleanCh;
    }
    if (d.logo && d.logo.type === "image") {
      d.logo.src = safeUrl(d.logo.src, baseHref);
      if (!d.logo.src) d.logo = null;
    }
    if (d.founder && isPlainObject(d.founder)) {
      d.founder.photo = safeUrl(d.founder.photo, baseHref);
    } else {
      d.founder = null;
    }
    if (d.craft && isPlainObject(d.craft)) {
      d.craft.fallbackLight = safeUrl(d.craft.fallbackLight, baseHref);
      d.craft.fallbackDark = safeUrl(d.craft.fallbackDark, baseHref);
      if (isPlainObject(d.craft.video)) {
        d.craft.video = {
          light: safeUrl(d.craft.video.light, baseHref),
          dark: safeUrl(d.craft.video.dark, baseHref),
          posterLight: safeUrl(d.craft.video.posterLight, baseHref),
          posterDark: safeUrl(d.craft.video.posterDark, baseHref)
        };
      } else {
        d.craft.video = null;
      }
    }
    return d;
  }

  function getRequestedSlug() {
    try {
      var params = new URLSearchParams(location.search);
      var raw = params.get("client");
      return isValidSlug(raw) ? raw : DEFAULT_SLUG;
    } catch (_) {
      return DEFAULT_SLUG;
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { isValidSlug: isValidSlug, deepMerge: deepMerge, safeUrl: safeUrl, sanitizeData: sanitizeData };
    return;
  }

  window.showroomSafeUrl = safeUrl;
  window.showroomGetSlug = getRequestedSlug;

  function boot(clientObj, activeSlug) {
    var defaults = window.SHOWROOM_DEFAULTS;
    if (!defaults) return;
    var merged = deepMerge(defaults, clientObj || {});
    merged.slug = activeSlug;
    var data = sanitizeData(merged, defaults, location.href);
    window.SHOWROOM_DATA = data;
    if (typeof window.hydrateShowroomClient === "function") window.hydrateShowroomClient(data);
    if (typeof window.initShowroomApp === "function") window.initShowroomApp();
    window.SHOWROOM_READY = true;
    document.dispatchEvent(new CustomEvent("showroom:ready"));
  }

  function loadClientScript(slug, allowFallback) {
    window.SHOWROOM_CLIENT = undefined;
    var ver = window.SHOWROOM_ASSET_VERSION || "1";
    var sc = document.createElement("script");
    sc.src = "clients/" + slug + ".js?v=" + encodeURIComponent(ver);
    sc.onload = function () { boot(window.SHOWROOM_CLIENT, slug); };
    sc.onerror = function () {
      if (allowFallback && slug !== DEFAULT_SLUG) {
        loadClientScript(DEFAULT_SLUG, false);
      } else {
        boot({}, DEFAULT_SLUG);
      }
    };
    document.body.appendChild(sc);
  }

  var targetSlug = getRequestedSlug();
  loadClientScript(targetSlug, targetSlug !== DEFAULT_SLUG);
})();
