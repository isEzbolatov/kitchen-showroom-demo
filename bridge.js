(function () {
  "use strict";

  var modalBackdrop = null;
  var escBound = false;

  var CITY_PREPOSITIONAL = {
    "Балашиха": "в Балашихе",
    "Воскресенск": "в Воскресенске",
    "Раменское": "в Раменском",
    "Жуковский": "в Жуковском",
    "Люберцы": "в Люберцах",
    "Мытищи": "в Мытищах",
    "Королёв": "в Королёве",
    "Коломна": "в Коломне",
    "Подольск": "в Подольске",
    "Домодедово": "в Домодедово",
    "Орехово-Зуево": "в Орехово-Зуево",
    "Москва": "в Москве"
  };

  function getWebApp() {
    if (window.Telegram && window.Telegram.WebApp) {
      return window.Telegram.WebApp;
    }
    return null;
  }

  function initTelegram() {
    var wa = getWebApp();
    if (!wa) return;
    try {
      wa.ready();
      wa.expand();
      if (typeof wa.setHeaderColor === "function") {
        wa.setHeaderColor("#11100F");
      }
      if (typeof wa.setBackgroundColor === "function") {
        wa.setBackgroundColor("#11100F");
      }
    } catch (_) {
      // Safe fallback outside Telegram
    }
  }

  function haptic(kind) {
    var wa = getWebApp();
    if (!wa || !wa.HapticFeedback) return;
    try {
      if (kind === "light" || kind === "medium") {
        wa.HapticFeedback.impactOccurred(kind);
      } else {
        wa.HapticFeedback.notificationOccurred("success");
      }
    } catch (_) {
      // Ignore
    }
  }

  function sanitizeText(raw, fallback, maxLen) {
    if (typeof raw !== "string") return fallback;
    var cleaned = raw.replace(/[\u0000-\u001F\u007F<>]/g, " ").replace(/\s+/g, " ").trim();
    if (!cleaned) return fallback;
    return cleaned.slice(0, maxLen || 120);
  }

  function sanitizePhoneHref(raw) {
    if (typeof raw !== "string") return "";
    var digits = raw.replace(/[^\d+]/g, "");
    if (!digits || digits.replace(/\D/g, "").length < 10) return "";
    if (/9000000000/.test(digits)) return "";
    return "tel:" + digits;
  }

  function sanitizeTgUsername(raw) {
    if (typeof raw !== "string") return "";
    return raw.replace(/^@+/, "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 32);
  }

  function sanitizeWhatsappDigits(raw) {
    if (typeof raw !== "string" && typeof raw !== "number") return "";
    var digits = String(raw).replace(/\D/g, "");
    if (digits.length === 11 && digits.charAt(0) === "8") {
      digits = "7" + digits.slice(1);
    } else if (digits.length === 10) {
      digits = "7" + digits;
    }
    if (digits.length < 10 || digits.length > 15) return "";
    if (/9000000000/.test(digits)) return "";
    return digits;
  }

  function sanitizeVkUrl(raw) {
    if (typeof raw !== "string") return "";
    var trimmed = raw.trim();
    if (!/^https:\/\/(vk\.com|vk\.ru)\/[a-zA-Z0-9_.-]+\/?$/.test(trimmed)) {
      return "";
    }
    return trimmed;
  }

  function sanitizeLeadChannel(raw) {
    if (typeof raw !== "string") return "";
    var c = raw.trim().toLowerCase();
    if (c === "whatsapp" || c === "vk" || c === "telegram") return c;
    return "";
  }

  function buildWhatsappMessageHref(waDigits, text) {
    var prefix = "https://wa.me/" + waDigits + "?text=";
    var str = String(text || "");
    var full = prefix + encodeURIComponent(str);
    if (full.length <= 2000) return full;

    var limit = str.length;
    var candidate = str;
    while (limit > 20) {
      limit = Math.floor(limit * 0.85);
      var slice = str.slice(0, limit);
      var lastBreak = Math.max(slice.lastIndexOf("\n"), slice.lastIndexOf(" "));
      if (lastBreak > Math.floor(limit * 0.5)) {
        slice = slice.slice(0, lastBreak);
      }
      candidate = slice.trim() + "...";
      if ((prefix + encodeURIComponent(candidate)).length <= 2000) {
        return prefix + encodeURIComponent(candidate);
      }
    }
    return "https://wa.me/" + waDigits;
  }

  function resolveLeadChannel(cfg) {
    var c = cfg || {};
    var requested = sanitizeLeadChannel(c.leadChannel) || "telegram";
    var waDigits = sanitizeWhatsappDigits(c.whatsappPhone || c.phone);
    var vkHref = sanitizeVkUrl(c.vkUrl);
    var tg = sanitizeTgUsername(c.telegramUsername) || "is_ezbolatov";

    if (requested === "whatsapp" && waDigits) {
      var phoneLabel = sanitizeText(c.phone, "", 32) || ("+" + waDigits);
      return {
        id: "whatsapp",
        shortLabel: "WhatsApp",
        name: "WhatsApp",
        inPrep: "в WhatsApp",
        directHref: "https://wa.me/" + waDigits,
        footerBtnLabel: "Написать в WhatsApp",
        primaryBtnLabel: "Отправить в WhatsApp (" + phoneLabel + ")",
        vkHref: vkHref,
        buildMessageHref: function (text) {
          return buildWhatsappMessageHref(waDigits, text);
        }
      };
    }

    if (requested === "vk" && vkHref) {
      return {
        id: "vk",
        shortLabel: "ВКонтакте",
        name: "ВКонтакте",
        inPrep: "во ВКонтакте",
        directHref: vkHref,
        footerBtnLabel: "Написать во ВКонтакте",
        primaryBtnLabel: "Открыть ВКонтакте",
        vkHref: vkHref,
        buildMessageHref: function () {
          return vkHref;
        }
      };
    }

    return {
      id: "telegram",
      shortLabel: "Telegram",
      name: "Telegram",
      inPrep: "в Telegram",
      directHref: "https://t.me/" + encodeURIComponent(tg),
      footerBtnLabel: "Написать в Telegram",
      primaryBtnLabel: "Отправить в Telegram (@" + tg + ")",
      vkHref: vkHref,
      buildMessageHref: function (text) {
        return "https://t.me/" + encodeURIComponent(tg) + "?text=" + encodeURIComponent(String(text || ""));
      }
    };
  }

  function inflectCityIn(city) {
    var c = sanitizeText(city, "", 60);
    if (!c) return "в вашем городе";
    if (CITY_PREPOSITIONAL[c]) return CITY_PREPOSITIONAL[c];
    return "в г. " + c;
  }

  function readPagePreset() {
    try {
      var el = document.getElementById("kitchen-preset");
      if (!el || !el.textContent) return {};
      var parsed = JSON.parse(el.textContent);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function applyQueryOverrides(base) {
    var cfg = Object.assign({}, base || {}, readPagePreset());
    var params = new URLSearchParams(window.location.search || "");

    cfg.leadChannel = sanitizeLeadChannel(cfg.leadChannel) || "telegram";
    cfg.whatsappPhone = sanitizeWhatsappDigits(cfg.whatsappPhone);
    cfg.vkUrl = sanitizeVkUrl(cfg.vkUrl);

    if (params.has("brand")) {
      cfg.brandName = sanitizeText(params.get("brand"), cfg.brandName, 70);
    }
    if (params.has("city")) {
      cfg.city = sanitizeText(params.get("city"), cfg.city, 60);
    }
    if (params.has("cityIn")) {
      cfg.cityIn = sanitizeText(params.get("cityIn"), "", 70);
    } else {
      cfg.cityIn = inflectCityIn(cfg.city);
    }
    if (params.has("address")) {
      var addr = sanitizeText(params.get("address"), "", 110);
      cfg.address = addr;
    }
    if (params.has("phone")) {
      var ph = sanitizeText(params.get("phone"), "", 32);
      cfg.phone = /900\D*000\D*00\D*00/.test(ph) ? "" : ph;
    }
    if (params.has("tg")) {
      var tg = sanitizeTgUsername(params.get("tg"));
      if (tg) cfg.telegramUsername = tg;
    }
    if (params.has("channel")) {
      var ch = sanitizeLeadChannel(params.get("channel"));
      if (ch) cfg.leadChannel = ch;
    }
    if (params.has("wa")) {
      var waDigits = sanitizeWhatsappDigits(params.get("wa"));
      if (waDigits) cfg.whatsappPhone = waDigits;
    }
    if (params.has("vk")) {
      var vkUrl = sanitizeVkUrl(params.get("vk"));
      if (vkUrl) cfg.vkUrl = vkUrl;
    }
    if (params.get("demo") === "0" || params.get("demo") === "false") {
      cfg.showDemoBadge = false;
    }
    cfg.showFooterStrip = params.get("demo") === "1" || params.get("demo") === "true";

    return cfg;
  }

  function formatRub(num) {
    var n = Math.round(Number(num) || 0);
    return n.toLocaleString("ru-RU") + " ₽";
  }

  function formatRangeRub(minNum, maxNum) {
    var a = Math.round(Number(minNum) || 0);
    var b = Math.round(Number(maxNum) || 0);
    if (b <= a) return formatRub(a);
    return a.toLocaleString("ru-RU") + " – " + b.toLocaleString("ru-RU") + " ₽";
  }

  function getNextDays(count) {
    var total = count || 6;
    var months = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
    var wk = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
    var list = [];
    var now = new Date();
    for (var i = 0; i < total; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      var prefix = i === 0 ? "Сегодня" : (i === 1 ? "Завтра" : wk[d.getDay()]);
      var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      list.push({
        id: iso,
        short: prefix,
        dateLabel: d.getDate() + " " + months[d.getMonth()],
        fullLabel: prefix + ", " + d.getDate() + " " + months[d.getMonth()]
      });
    }
    return list;
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(function () {
        fallbackCopy(text);
      });
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {
      // Ignore
    }
    document.body.removeChild(ta);
  }

  function closeLeadModal() {
    if (modalBackdrop && modalBackdrop.parentNode) {
      modalBackdrop.parentNode.removeChild(modalBackdrop);
    }
    modalBackdrop = null;
  }

  function openLeadModal(options) {
    closeLeadModal();
    haptic("medium");

    var opts = options || {};
    var ch = (opts.channel && typeof opts.channel.buildMessageHref === "function")
      ? opts.channel
      : resolveLeadChannel(opts);
    var leadText = String(opts.leadText || opts.telegramText || "");

    var backdrop = document.createElement("div");
    backdrop.className = "atelier-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "atelier-modal-title");

    var sheet = document.createElement("div");
    sheet.className = "atelier-modal-sheet";

    var head = document.createElement("div");
    head.className = "atelier-modal-head";

    var headText = document.createElement("div");
    var titleEl = document.createElement("h3");
    titleEl.id = "atelier-modal-title";
    titleEl.className = "atelier-modal-title";
    titleEl.textContent = opts.title || ("Спецификация расчёта для " + ch.name);

    var subEl = document.createElement("p");
    subEl.className = "atelier-modal-sub";
    subEl.textContent = opts.subtitle || "Все параметры уже собраны в аккуратную заявку: можно сразу открыть чат с мастером или скопировать текст.";

    headText.appendChild(titleEl);
    headText.appendChild(subEl);

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "atelier-modal-close";
    closeBtn.setAttribute("aria-label", "Закрыть окно");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", closeLeadModal);

    head.appendChild(headText);
    head.appendChild(closeBtn);
    sheet.appendChild(head);

    if (Array.isArray(opts.summaryRows) && opts.summaryRows.length > 0) {
      var list = document.createElement("div");
      list.className = "atelier-modal-rows";
      opts.summaryRows.forEach(function (row) {
        if (!row) return;
        var item = document.createElement("div");
        item.className = "atelier-modal-row";
        var k = document.createElement("span");
        k.className = "atelier-modal-k";
        k.textContent = String(row.label || "");
        var v = document.createElement("span");
        v.className = "atelier-modal-v";
        v.textContent = String(row.value || "");
        item.appendChild(k);
        item.appendChild(v);
        list.appendChild(item);
      });
      sheet.appendChild(list);
    }

    var preWrapLabel = document.createElement("div");
    preWrapLabel.className = "atelier-modal-label";
    preWrapLabel.textContent = "Готовый текст заявки";
    sheet.appendChild(preWrapLabel);

    var pre = document.createElement("pre");
    pre.className = "atelier-modal-pre";
    pre.textContent = leadText;
    sheet.appendChild(pre);

    var actions = document.createElement("div");
    actions.className = "atelier-modal-actions";

    var primaryLink = document.createElement("a");
    primaryLink.className = "btn btn-primary";
    primaryLink.href = ch.buildMessageHref(leadText);
    primaryLink.target = "_blank";
    primaryLink.rel = "noopener noreferrer";
    primaryLink.textContent = ch.primaryBtnLabel;
    primaryLink.addEventListener("click", function () {
      haptic("light");
      if (ch.id === "telegram") {
        var wa = getWebApp();
        if (wa && typeof wa.sendData === "function" && wa.initDataUnsafe && wa.initDataUnsafe.query_id === undefined) {
          try {
            if (leadText.length <= 3800) {
              wa.sendData(JSON.stringify({ type: "kitchen_quote_lead", text: leadText }));
            }
          } catch (_) {
            // Link still opens normally
          }
        }
      } else if (ch.id === "vk") {
        copyTextSafe(leadText);
      }
    });

    actions.appendChild(primaryLink);

    if (ch.vkHref && ch.id !== "vk") {
      var vkLink = document.createElement("a");
      vkLink.className = "btn btn-outline";
      vkLink.href = ch.vkHref;
      vkLink.target = "_blank";
      vkLink.rel = "noopener noreferrer";
      vkLink.textContent = "Написать во ВКонтакте";
      vkLink.addEventListener("click", function () {
        haptic("light");
        copyTextSafe(leadText);
      });
      actions.appendChild(vkLink);
    }

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-outline";
    copyBtn.textContent = "Скопировать текст";
    copyBtn.addEventListener("click", function () {
      haptic("light");
      copyTextSafe(leadText).then(function () {
        copyBtn.textContent = "Текст скопирован";
        setTimeout(function () {
          copyBtn.textContent = "Скопировать текст";
        }, 2000);
      });
    });

    actions.appendChild(copyBtn);
    sheet.appendChild(actions);

    backdrop.appendChild(sheet);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeLeadModal();
    });

    if (!escBound) {
      escBound = true;
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeLeadModal();
      });
    }

    document.body.appendChild(backdrop);
    modalBackdrop = backdrop;
    closeBtn.focus();
  }

  window.AtelierBridge = {
    initTelegram: initTelegram,
    haptic: haptic,
    applyQueryOverrides: applyQueryOverrides,
    resolveLeadChannel: resolveLeadChannel,
    sanitizePhoneHref: sanitizePhoneHref,
    sanitizeTgUsername: sanitizeTgUsername,
    sanitizeWhatsappDigits: sanitizeWhatsappDigits,
    sanitizeVkUrl: sanitizeVkUrl,
    formatRub: formatRub,
    formatRangeRub: formatRangeRub,
    getNextDays: getNextDays,
    openLeadModal: openLeadModal,
    closeLeadModal: closeLeadModal
  };
})();
