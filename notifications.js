/* =====================================================================
   AgriShield — Farmer & User Notifications (In-App Bell + Browser Alerts)
   Works in Tamil & English, grounded strictly in real app calculations,
   markets.json trends, and Firebase role events.
   ===================================================================== */

(() => {
  "use strict";

  const API = window.AgriShield;
  if (!API) return;

  const t = (key, vars) => API.t(key, vars);
  const $ = (id) => document.getElementById(id);

  const els = {
    btn: $("notify-btn"),
    badge: $("notify-badge"),
    panel: $("notify-panel"),
    closeBtn: $("notify-close-btn"),
    enableBrowserBtn: $("enable-browser-notify-btn"),
    markReadBtn: $("mark-all-read-btn"),
    permStatus: $("notify-permission-status"),
    list: $("notify-list")
  };

  if (!els.btn || !els.panel) return;

  const state = {
    open: false,
    readIds: new Set(),
    rolePayload: null,
    eventAlerts: [], // transient real-time action alerts (saved result, published market, etc.)
    marketAlertItem: null,
    browserPromptMsg: null // { key, ok }
  };

  function buildMarketAlertFromJson(markets) {
    if (!Array.isArray(markets) || markets.length === 0) return;
    let bestGainMarket = null;
    let bestDiff = 0;

    markets.forEach((m) => {
      const diff = Number(m.price) - Number(m.previousPrice || m.price);
      if (diff > bestDiff) {
        bestDiff = diff;
        bestGainMarket = m;
      }
    });

    if (bestGainMarket && bestDiff > 0) {
      state.marketAlertItem = {
        id: `market-up-${bestGainMarket.id}-${bestGainMarket.updatedDate}`,
        tagKey: "notifyTagMarket",
        isWarn: false,
        getTitle: () =>
          t("notifyMarketTrendTitle", {
            market:
              API.getLang() === "ta" && bestGainMarket.nameTa
                ? bestGainMarket.nameTa
                : bestGainMarket.name
          }),
        getBody: () =>
          t("notifyMarketTrendBody", {
            price: API.formatINR(bestGainMarket.price),
            diff: API.formatINR(bestDiff),
            date: bestGainMarket.updatedDate
          })
      };
    }
  }

  function collectAlerts() {
    const alerts = [];

    // 1. Real-time role & action alerts
    state.eventAlerts.forEach((a) => alerts.push(a));

    // 2. Role status alerts from Firestore (Farmer verified / Officer pending / Admin unassigned)
    if (state.rolePayload) {
      const rp = state.rolePayload;
      if (rp.role === "farmer" && rp.verifiedCount > 0) {
        alerts.push({
          id: `role-farmer-verified-${rp.verifiedCount}`,
          tagKey: "notifyTagFarmer",
          isWarn: false,
          getTitle: () => t("notifyVerifiedTitle"),
          getBody: () => {
            const base = t("notifyVerifiedBody", { count: rp.verifiedCount });
            return rp.latestNote
              ? `${base} ${t("notifyVerifiedNoteSuffix", { note: rp.latestNote })}`
              : base;
          }
        });
      } else if (rp.role === "officer" && rp.pendingCount > 0) {
        alerts.push({
          id: `role-officer-pending-${rp.pendingCount}`,
          tagKey: "notifyTagOfficer",
          isWarn: true,
          getTitle: () => t("notifyPendingVerifyTitle"),
          getBody: () => t("notifyPendingVerifyBody", { count: rp.pendingCount })
        });
      } else if (rp.role === "admin" && rp.unassignedCount > 0) {
        alerts.push({
          id: `role-admin-unassigned-${rp.unassignedCount}`,
          tagKey: "notifyTagAdmin",
          isWarn: true,
          getTitle: () => t("notifyUnassignedTitle"),
          getBody: () => t("notifyUnassignedBody", { count: rp.unassignedCount })
        });
      }
    }

    // 3. Forecast decision & low-confidence alerts from current app state
    const ctx = API.getAssistantContext ? API.getAssistantContext() : null;
    if (ctx && ctx.forecast && (ctx.forecast.isOld || ctx.forecast.isMissing)) {
      alerts.push({
        id: `data-low-conf-${ctx.forecast.lastUpdated || "none"}-${ctx.forecast.isMissing}`,
        tagKey: "notifyTagData",
        isWarn: true,
        getTitle: () => t("notifyOldDataTitle"),
        getBody: () => t("notifyOldDataBody")
      });
    }

    if (ctx && ctx.latestResult) {
      const r = ctx.latestResult;
      alerts.push({
        id: `decision-${r.bestAction}-${r.bestMarketName}-${r.moneyInHandINR}`,
        tagKey: "notifyTagDecision",
        isWarn: r.riskLevel === "red",
        getTitle: () => t("notifyDecisionTitle"),
        getBody: () => {
          const optKey = r.bestAction === "wait" ? "optionWait7" : "optionSellToday";
          const riskKey =
            r.riskLevel === "red"
              ? "riskRed"
              : r.riskLevel === "yellow"
                ? "riskYellow"
                : "riskGreen";
          return t("notifyDecisionBody", {
            option: t(optKey, { market: r.bestMarketName }),
            amount: API.formatINR(r.moneyInHandINR),
            risk: t(riskKey)
          });
        }
      });
    }

    // 4. Sample market trend alert from markets.json
    if (state.marketAlertItem) {
      alerts.push(state.marketAlertItem);
    }

    return alerts;
  }

  function renderNotifications() {
    const alerts = collectAlerts();
    const unreadCount = alerts.filter((a) => !state.readIds.has(a.id)).length;

    if (unreadCount > 0) {
      els.badge.textContent = unreadCount > 9 ? "9+" : String(unreadCount);
      els.badge.hidden = false;
    } else {
      els.badge.hidden = true;
    }

    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      els.enableBrowserBtn.textContent = t("browserNotifyEnabledBtn");
      els.enableBrowserBtn.disabled = true;
    } else {
      els.enableBrowserBtn.textContent = t("enableBrowserNotify");
      els.enableBrowserBtn.disabled = false;
    }

    if (state.browserPromptMsg) {
      els.permStatus.textContent = t(state.browserPromptMsg.key);
      els.permStatus.classList.toggle("is-ok", Boolean(state.browserPromptMsg.ok));
      els.permStatus.hidden = false;
    } else {
      els.permStatus.hidden = true;
    }

    els.list.replaceChildren();
    if (alerts.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = t("notifyEmpty");
      els.list.appendChild(empty);
      return;
    }

    alerts.forEach((item) => {
      const isUnread = !state.readIds.has(item.id);
      const card = document.createElement("article");
      card.className = isUnread ? "notify-item is-unread" : "notify-item";

      const top = document.createElement("div");
      top.className = "notify-item-top";

      const h3 = document.createElement("h3");
      h3.className = "notify-item-title";
      h3.textContent = item.getTitle();

      const tag = document.createElement("span");
      tag.className = item.isWarn ? "notify-tag is-warn" : "notify-tag";
      tag.textContent = t(item.tagKey);

      top.append(h3, tag);

      const p = document.createElement("p");
      p.className = "notify-item-body";
      p.textContent = item.getBody();

      card.append(top, p);
      els.list.appendChild(card);
    });
  }

  function pushBrowserNotification(title, body) {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") {
      return;
    }
    try {
      new Notification(title, { body });
    } catch (_err) {
      // Ignore if browser blocks Notification constructor in current context
    }
  }

  function openPanel() {
    state.open = true;
    els.panel.hidden = false;
    els.btn.setAttribute("aria-expanded", "true");
    renderNotifications();
  }

  function closePanel() {
    state.open = false;
    els.panel.hidden = true;
    els.btn.setAttribute("aria-expanded", "false");
  }

  /* ---------------- EVENT LISTENERS ---------------- */
  els.btn.addEventListener("click", () => {
    if (state.open) {
      closePanel();
    } else {
      openPanel();
    }
  });

  els.closeBtn.addEventListener("click", closePanel);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.open) {
      closePanel();
      els.btn.focus();
    }
  });

  els.markReadBtn.addEventListener("click", () => {
    collectAlerts().forEach((a) => state.readIds.add(a.id));
    renderNotifications();
  });

  els.enableBrowserBtn.addEventListener("click", async () => {
    if (typeof Notification === "undefined") {
      state.browserPromptMsg = { key: "notifyBrowserUnsupported", ok: false };
      renderNotifications();
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        state.browserPromptMsg = { key: "notifyBrowserGranted", ok: true };
        renderNotifications();
        const alerts = collectAlerts();
        if (alerts.length > 0) {
          pushBrowserNotification(`AgriShield — ${alerts[0].getTitle()}`, alerts[0].getBody());
        }
      } else {
        state.browserPromptMsg = { key: "notifyBrowserDenied", ok: false };
        renderNotifications();
      }
    } catch (_err) {
      state.browserPromptMsg = { key: "notifyBrowserUnsupported", ok: false };
      renderNotifications();
    }
  });

  document.addEventListener("agrishield:forecast-updated", (e) => {
    renderNotifications();
    if (e && e.detail && e.detail.isUserAction) {
      const ctx = API.getAssistantContext ? API.getAssistantContext() : null;
      if (ctx && ctx.latestResult) {
        const r = ctx.latestResult;
        const optKey = r.bestAction === "wait" ? "optionWait7" : "optionSellToday";
        const body = t("notifyDecisionBody", {
          option: t(optKey, { market: r.bestMarketName }),
          amount: API.formatINR(r.moneyInHandINR),
          risk: t(r.riskLevel === "red" ? "riskRed" : r.riskLevel === "yellow" ? "riskYellow" : "riskGreen")
        });
        pushBrowserNotification(`AgriShield — ${t("notifyDecisionTitle")}`, body);
      }
    }
  });

  document.addEventListener("agrishield:role-alerts", (e) => {
    const prevVerified = state.rolePayload ? state.rolePayload.verifiedCount : 0;
    state.rolePayload = e.detail || null;
    renderNotifications();
    if (
      state.rolePayload &&
      state.rolePayload.role === "farmer" &&
      state.rolePayload.verifiedCount > prevVerified
    ) {
      pushBrowserNotification(
        `AgriShield — ${t("notifyVerifiedTitle")}`,
        t("notifyVerifiedBody", { count: state.rolePayload.verifiedCount })
      );
    }
  });

  document.addEventListener("agrishield:saved-result", (e) => {
    const amount = e && e.detail ? e.detail.amount : 0;
    state.eventAlerts.unshift({
      id: `saved-${Date.now()}`,
      tagKey: "notifyTagFarmer",
      isWarn: false,
      getTitle: () => t("notifySavedRecordTitle"),
      getBody: () => t("notifySavedRecordBody", { amount: API.formatINR(amount) })
    });
    state.eventAlerts = state.eventAlerts.slice(0, 5);
    renderNotifications();
  });

  document.addEventListener("agrishield:market-updated", (e) => {
    const key = e && e.detail ? e.detail.marketNameKey : "market1Name";
    const alertObj = {
      id: `mkt-pub-${Date.now()}`,
      tagKey: "notifyTagMarket",
      isWarn: false,
      getTitle: () => t("notifyPricesPublishedTitle"),
      getBody: () => t("notifyPricesPublishedBody", { market: t(key) })
    };
    state.eventAlerts.unshift(alertObj);
    state.eventAlerts = state.eventAlerts.slice(0, 5);
    renderNotifications();
    pushBrowserNotification(`AgriShield — ${alertObj.getTitle()}`, alertObj.getBody());
  });

  API.onLangChange(() => {
    renderNotifications();
  });

  /* Load sample market trend highlight from markets.json */
  fetch("./markets.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      if (json && Array.isArray(json.markets)) {
        buildMarketAlertFromJson(json.markets);
        renderNotifications();
      }
    })
    .catch(() => {
      // Ignore if markets.json cannot be fetched over file://
    });

  renderNotifications();
})();
