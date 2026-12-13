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
    var telegramText = String(opts.telegramText || "");
    var username = sanitizeTgUsername(opts.telegramUsername || "") || "is_ezbolatov";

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
    titleEl.textContent = opts.title || "Спецификация расчёта для Telegram";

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
    pre.textContent = telegramText;
    sheet.appendChild(pre);

    var actions = document.createElement("div");
    actions.className = "atelier-modal-actions";

    var tgUrl = "https://t.me/" + encodeURIComponent(username) + "?text=" + encodeURIComponent(telegramText);
    var primaryLink = document.createElement("a");
    primaryLink.className = "btn btn-primary";
    primaryLink.href = tgUrl;
    primaryLink.target = "_blank";
    primaryLink.rel = "noopener noreferrer";
    primaryLink.textContent = "Отправить в Telegram (@" + username + ")";
    primaryLink.addEventListener("click", function () {
      haptic("light");
      var wa = getWebApp();
      if (wa && typeof wa.sendData === "function" && wa.initDataUnsafe && wa.initDataUnsafe.query_id === undefined) {
        try {
          if (telegramText.length <= 3800) {
            wa.sendData(JSON.stringify({ type: "kitchen_quote_lead", text: telegramText }));
          }
        } catch (_) {
          // Link still opens normally
        }
      }
    });

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-outline";
    copyBtn.textContent = "Скопировать текст";
    copyBtn.addEventListener("click", function () {
      haptic("light");
      copyTextSafe(telegramText).then(function () {
        copyBtn.textContent = "Текст скопирован";
        setTimeout(function () {
          copyBtn.textContent = "Скопировать текст";
        }, 2000);
      });
    });

    actions.appendChild(primaryLink);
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
    sanitizePhoneHref: sanitizePhoneHref,
    sanitizeTgUsername: sanitizeTgUsername,
    formatRub: formatRub,
    formatRangeRub: formatRangeRub,
    getNextDays: getNextDays,
    openLeadModal: openLeadModal,
    closeLeadModal: closeLeadModal
  };
})();
