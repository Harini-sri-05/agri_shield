/* =====================================================================
   AgriShield — Search Bar, Voice Search, Teachable Machine Image Search,
   and Nearby Markets (markets.json + Geolocation + Leaflet/OpenStreetMap)
   ===================================================================== */

(() => {
  "use strict";

  const API = window.AgriShield;
  if (!API) return;

  const t = (key, vars) => API.t(key, vars);
  const $ = (id) => document.getElementById(id);

  const CONFIDENCE_THRESHOLD = 0.6;

  const els = {
    searchInput: $("agri-search-input"),
    searchClearBtn: $("search-clear-btn"),
    voiceBtn: $("voice-search-btn"),
    voiceHeardBox: $("voice-heard-box"),
    imageBtn: $("image-search-btn"),
    imageInput: $("image-search-input"),
    imageResultBox: $("image-result-box"),
    searchResultsBox: $("search-results-box"),

    useLocationBtn: $("use-location-btn"),
    districtSelect: $("district-select"),
    nearbyStatus: $("nearby-status"),
    nearbyResultsWrap: $("nearby-results-wrap"),
    nearbySection: $("nearby-markets-section"),
    nearbyMapEl: $("nearby-map"),
    nearbyListEl: $("nearby-list"),
    quickMarketValue: $("quick-market-value"),
    quickMarketSub: $("quick-market-sub")
  };

  if (!els.searchInput) return;

  let marketsData = [];
  let tmModel = null;
  let lastImagePrediction = null; // { previewUrl, crop, confidence, status }
  let lastVoiceState = null; // { type: 'text'|'status'|'error', value }
  let activeOrigin = null; // { lat, lon, mode: 'gps'|'district', districtName } — memory-only, NEVER saved
  let leafletMap = null;
  let leafletMarkersLayer = null;

  /* -------------------------------------------------------------------
     1. LOAD markets.json
     ------------------------------------------------------------------- */
  async function loadMarketsJson() {
    try {
      const resp = await fetch("./markets.json", { cache: "no-store" });
      if (!resp.ok) throw new Error("Failed to load markets.json");
      const json = await resp.json();
      marketsData = Array.isArray(json.markets) ? json.markets : [];
      populateDistrictDropdown();
      renderQuickMarketCard(null);
      if (els.searchInput.value.trim()) {
        runSearch(els.searchInput.value);
      }
    } catch (err) {
      console.warn("markets.json load warning:", err);
      renderQuickMarketCard(null);
      setNearbyStatus(t("nearbyLoadError"), true);
    }
  }

  function renderQuickMarketCard(topMarket) {
    if (!els.quickMarketValue || !els.quickMarketSub) return;
    const item = topMarket || (marketsData.length > 0 ? marketsData[0] : null);
    if (!item) {
      els.quickMarketValue.textContent = t("notAvailable");
      els.quickMarketSub.textContent = "";
      return;
    }
    els.quickMarketValue.textContent = getMarketDisplayName(item);
    if (Number.isFinite(item.distanceKm)) {
      els.quickMarketSub.textContent = `${t("distKm", { km: item.distanceKm.toFixed(1) })} • ${API.formatINR(item.price)}/qtl`;
    } else {
      els.quickMarketSub.textContent = `${API.formatINR(item.price)}/qtl • ${t("quickNearbySampleHint")}`;
    }
  }

  function getMarketDisplayName(m) {
    return API.getLang() === "ta" && m.nameTa ? m.nameTa : m.name;
  }

  function getDistrictDisplayName(m) {
    return API.getLang() === "ta" && m.districtTa ? m.districtTa : m.district;
  }

  /* -------------------------------------------------------------------
     2. SEARCH BAR (Crops + Markets in Tamil or English)
     ------------------------------------------------------------------- */
  function runSearch(rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    els.searchClearBtn.hidden = q.length === 0;

    if (!q) {
      els.searchResultsBox.hidden = true;
      els.searchResultsBox.replaceChildren();
      return;
    }

    const crops = (API.CROPS || []).filter((c) => {
      return (
        c.en.toLowerCase().includes(q) ||
        c.ta.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
      );
    });

    const markets = marketsData.filter((m) => {
      return (
        (m.name && m.name.toLowerCase().includes(q)) ||
        (m.nameTa && m.nameTa.toLowerCase().includes(q)) ||
        (m.district && m.district.toLowerCase().includes(q)) ||
        (m.districtTa && m.districtTa.toLowerCase().includes(q))
      );
    });

    els.searchResultsBox.replaceChildren();

    if (crops.length === 0 && markets.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = t("searchNoResults");
      els.searchResultsBox.appendChild(empty);
      els.searchResultsBox.hidden = false;
      return;
    }

    if (crops.length > 0) {
      const group = document.createElement("div");
      const h = document.createElement("p");
      h.className = "search-group-title";
      h.textContent = t("searchResultsCrops");
      group.appendChild(h);

      const list = document.createElement("div");
      list.className = "search-result-list";

      crops.forEach((crop) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-result-item";

        const left = document.createElement("span");
        const name = document.createElement("span");
        name.className = "search-result-name";
        name.textContent = `${crop.icon} ${crop.en} (${crop.ta})`;
        left.appendChild(name);

        const tag = document.createElement("span");
        tag.className = crop.active ? "search-tag search-tag-ready" : "search-tag search-tag-soon";
        tag.textContent = crop.active ? t("cropReadyTag") : t("cropComingSoon");

        btn.append(left, tag);
        btn.addEventListener("click", () => {
          if (crop.active) {
            API.selectCrop(crop.id, { scrollToForm: true });
          } else {
            showImageNotice(
              t("imageComingSoonMsg", {
                crop: API.getLang() === "ta" ? crop.ta : crop.en
              }),
              "warn"
            );
          }
        });
        list.appendChild(btn);
      });

      group.appendChild(list);
      els.searchResultsBox.appendChild(group);
    }

    if (markets.length > 0) {
      const group = document.createElement("div");
      const h = document.createElement("p");
      h.className = "search-group-title";
      h.textContent = t("searchResultsMarkets");
      group.appendChild(h);

      const list = document.createElement("div");
      list.className = "search-result-list";

      markets.forEach((m) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-result-item";

        const left = document.createElement("div");
        const name = document.createElement("div");
        name.className = "search-result-name";
        name.textContent = getMarketDisplayName(m);
        const sub = document.createElement("div");
        sub.className = "search-result-sub";
        sub.textContent = `${getDistrictDisplayName(m)} • ${t("updatedOnLabel", { date: m.updatedDate })}`;
        left.append(name, sub);

        const right = document.createElement("span");
        right.className = "search-tag search-tag-ready";
        right.textContent = `${API.formatINR(m.price)}/qtl`;

        btn.append(left, right);
        btn.addEventListener("click", () => {
          // Center nearby markets around the chosen market's district/location (not saved)
          activeOrigin = {
            lat: m.latitude,
            lon: m.longitude,
            mode: "district",
            districtName: getDistrictDisplayName(m)
          };
          renderNearbyMarkets();
          if (els.nearbySection) {
            els.nearbySection.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
        list.appendChild(btn);
      });

      group.appendChild(list);
      els.searchResultsBox.appendChild(group);
    }

    els.searchResultsBox.hidden = false;
  }

  /* -------------------------------------------------------------------
     3. VOICE SEARCH (Browser Web Speech API: ta-IN / en-IN)
     ------------------------------------------------------------------- */
  const SpeechRecognitionCtor =
    window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let activeRecognition = null;

  function renderVoiceBox() {
    if (!lastVoiceState) {
      els.voiceHeardBox.hidden = true;
      els.voiceHeardBox.replaceChildren();
      return;
    }

    els.voiceHeardBox.className = "voice-heard-box";
    els.voiceHeardBox.replaceChildren();

    if (lastVoiceState.type === "error") {
      els.voiceHeardBox.classList.add("is-error");
      els.voiceHeardBox.textContent = lastVoiceState.value;
    } else if (lastVoiceState.type === "status") {
      els.voiceHeardBox.classList.add("is-warn");
      els.voiceHeardBox.textContent = lastVoiceState.value;
    } else {
      const row = document.createElement("div");
      row.className = "voice-heard-row";
      const lbl = document.createElement("strong");
      lbl.textContent = t("voiceHeardPrefix");
      const val = document.createElement("span");
      val.textContent = `"${lastVoiceState.value}"`;
      row.append(lbl, val);

      const hint = document.createElement("p");
      hint.className = "voice-heard-hint";
      hint.textContent = t("voiceEditHint");
      els.voiceHeardBox.append(row, hint);
    }

    els.voiceHeardBox.hidden = false;
  }

  if (!SpeechRecognitionCtor) {
    // Hide the voice search button completely when unsupported
    if (els.voiceBtn) els.voiceBtn.hidden = true;
  } else {
    els.voiceBtn.addEventListener("click", () => {
      if (activeRecognition) {
        activeRecognition.stop();
        return;
      }

      const recognition = new SpeechRecognitionCtor();
      recognition.lang = API.getLang() === "ta" ? "ta-IN" : "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      activeRecognition = recognition;
      els.voiceBtn.classList.add("is-recording");
      els.voiceBtn.setAttribute("aria-pressed", "true");
      lastVoiceState = { type: "status", value: t("voiceSearchListening") };
      renderVoiceBox();

      recognition.addEventListener("result", (event) => {
        const transcript =
          event.results &&
          event.results[0] &&
          event.results[0][0] &&
          event.results[0][0].transcript
            ? event.results[0][0].transcript.trim()
            : "";

        if (transcript) {
          els.searchInput.value = transcript;
          lastVoiceState = { type: "text", value: transcript };
          renderVoiceBox();
          runSearch(transcript);
          els.searchInput.focus();
        } else {
          lastVoiceState = { type: "error", value: t("voiceSearchError") };
          renderVoiceBox();
        }
      });

      recognition.addEventListener("error", (event) => {
        const msgKey =
          event.error === "not-allowed" || event.error === "service-not-allowed"
            ? "voicePermissionError"
            : "voiceSearchError";
        lastVoiceState = { type: "error", value: t(msgKey) };
        renderVoiceBox();
      });

      recognition.addEventListener("end", () => {
        activeRecognition = null;
        els.voiceBtn.classList.remove("is-recording");
        els.voiceBtn.setAttribute("aria-pressed", "false");
      });

      try {
        recognition.start();
      } catch (_err) {
        activeRecognition = null;
        els.voiceBtn.classList.remove("is-recording");
        els.voiceBtn.setAttribute("aria-pressed", "false");
        lastVoiceState = { type: "error", value: t("voiceSearchError") };
        renderVoiceBox();
      }
    });
  }

  /* -------------------------------------------------------------------
     4. IMAGE SEARCH (TensorFlow.js + Teachable Machine in /model)
     ------------------------------------------------------------------- */
  function matchCropFromClassName(className) {
    const norm = String(className || "").trim().toLowerCase();
    return (API.CROPS || []).find((c) => {
      return (
        norm.includes(c.id) ||
        norm.includes(c.en.toLowerCase()) ||
        norm.includes(c.ta.toLowerCase())
      );
    });
  }

  function showImageNotice(message, mode = "info") {
    lastImagePrediction = { status: "notice", message, mode };
    renderImageResult();
  }

  function renderImageResult() {
    if (!lastImagePrediction) {
      els.imageResultBox.hidden = true;
      els.imageResultBox.replaceChildren();
      return;
    }

    els.imageResultBox.className = "image-result-box";
    els.imageResultBox.replaceChildren();

    if (lastImagePrediction.status === "notice") {
      if (lastImagePrediction.mode === "error") els.imageResultBox.classList.add("is-error");
      if (lastImagePrediction.mode === "warn") els.imageResultBox.classList.add("is-warn");
      els.imageResultBox.textContent = lastImagePrediction.message;
      els.imageResultBox.hidden = false;
      return;
    }

    const wrap = document.createElement("div");
    wrap.className = "image-result-flex";

    if (lastImagePrediction.previewUrl) {
      const thumb = document.createElement("img");
      thumb.src = lastImagePrediction.previewUrl;
      thumb.alt = "";
      thumb.className = "image-preview-thumb";
      wrap.appendChild(thumb);
    }

    const body = document.createElement("div");
    body.className = "image-result-body";

    const p = document.createElement("p");
    p.className = "image-result-text";

    const pct = Math.round((lastImagePrediction.confidence || 0) * 100);
    const crop = lastImagePrediction.crop;
    const cropName = crop
      ? API.getLang() === "ta"
        ? `${crop.ta} (${crop.en})`
        : `${crop.en} (${crop.ta})`
      : lastImagePrediction.rawLabel;

    if (lastImagePrediction.status === "scanning") {
      p.textContent = t("imageScanning");
      body.appendChild(p);
    } else if (lastImagePrediction.status === "low") {
      els.imageResultBox.classList.add("is-warn");
      p.textContent = t("imageNotSure", { pct });
      body.appendChild(p);
    } else if (lastImagePrediction.status === "confirm") {
      p.textContent = t("imageConfirmQuestion", { crop: cropName, pct });
      body.appendChild(p);

      const actions = document.createElement("div");
      actions.className = "image-confirm-actions";

      const yesBtn = document.createElement("button");
      yesBtn.type = "button";
      yesBtn.className = "btn-primary-sm";
      yesBtn.textContent = t("imageConfirmYes");
      yesBtn.addEventListener("click", () => {
        if (crop && crop.active) {
          lastImagePrediction.status = "confirmed-crop";
          els.searchInput.value = API.getLang() === "ta" ? crop.ta : crop.en;
          runSearch(els.searchInput.value);
          API.selectCrop(crop.id, { scrollToForm: true });
        } else {
          lastImagePrediction.status = "confirmed-soon";
        }
        renderImageResult();
      });

      const noBtn = document.createElement("button");
      noBtn.type = "button";
      noBtn.className = "btn-outline";
      noBtn.textContent = t("imageConfirmNo");
      noBtn.addEventListener("click", () => {
        lastImagePrediction = null;
        renderImageResult();
      });

      actions.append(yesBtn, noBtn);
      body.appendChild(actions);
    } else if (lastImagePrediction.status === "confirmed-crop") {
      p.textContent = t("imageSelectedCrop", { crop: cropName });
      body.appendChild(p);
    } else if (lastImagePrediction.status === "confirmed-soon") {
      els.imageResultBox.classList.add("is-warn");
      p.textContent = t("imageComingSoonMsg", { crop: cropName });
      body.appendChild(p);
    }

    wrap.appendChild(body);
    els.imageResultBox.appendChild(wrap);
    els.imageResultBox.hidden = false;
  }

  async function ensureTeachableModel() {
    if (tmModel) return tmModel;
    if (typeof window.tmImage === "undefined" || typeof window.tf === "undefined") {
      throw new Error("TFJS_UNAVAILABLE");
    }
    tmModel = await window.tmImage.load("./model/model.json", "./model/metadata.json");
    return tmModel;
  }

  async function handleImageSelected(file) {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);

    lastImagePrediction = { status: "scanning", previewUrl };
    renderImageResult();

    try {
      const imgEl = new Image();
      imgEl.src = previewUrl;
      await new Promise((resolve, reject) => {
        imgEl.onload = resolve;
        imgEl.onerror = reject;
      });

      const model = await ensureTeachableModel();
      const predictions = await model.predict(imgEl);
      predictions.sort((a, b) => b.probability - a.probability);

      const top = predictions[0];
      if (!top) {
        lastImagePrediction = { status: "low", previewUrl, confidence: 0 };
        renderImageResult();
        return;
      }

      const matchedCrop = matchCropFromClassName(top.className);
      if (top.probability < CONFIDENCE_THRESHOLD || !matchedCrop) {
        lastImagePrediction = {
          status: "low",
          previewUrl,
          confidence: top.probability,
          rawLabel: top.className
        };
      } else {
        lastImagePrediction = {
          status: "confirm",
          previewUrl,
          crop: matchedCrop,
          rawLabel: top.className,
          confidence: top.probability
        };
      }
      renderImageResult();
    } catch (err) {
      const isLibMissing = err && err.message === "TFJS_UNAVAILABLE";
      showImageNotice(t(isLibMissing ? "imageTfMissing" : "imageModelMissing"), "warn");
    } finally {
      els.imageInput.value = "";
    }
  }

  /* -------------------------------------------------------------------
     5. NEARBY MARKETS (Geolocation + markets.json + Leaflet/OSM)
     ------------------------------------------------------------------- */
  function setNearbyStatus(text, isWarn = false) {
    if (!text) {
      els.nearbyStatus.hidden = true;
      els.nearbyStatus.textContent = "";
      els.nearbyStatus.classList.remove("is-warn");
      return;
    }
    els.nearbyStatus.textContent = text;
    els.nearbyStatus.classList.toggle("is-warn", isWarn);
    els.nearbyStatus.hidden = false;
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function populateDistrictDropdown() {
    if (!els.districtSelect) return;
    const prevValue = els.districtSelect.value;
    els.districtSelect.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = t("chooseDistrictPlaceholder");
    els.districtSelect.appendChild(placeholder);

    const seen = new Map();
    marketsData.forEach((m) => {
      if (!seen.has(m.district)) {
        seen.set(m.district, {
          district: m.district,
          districtTa: m.districtTa || m.district,
          latitude: m.latitude,
          longitude: m.longitude
        });
      }
    });

    seen.forEach((info, key) => {
      const opt = document.createElement("option");
      opt.value = key;
      opt.textContent = API.getLang() === "ta" ? info.districtTa : info.district;
      els.districtSelect.appendChild(opt);
    });

    if (prevValue && seen.has(prevValue)) {
      els.districtSelect.value = prevValue;
    }
  }

  function renderNearbyMap(origin, nearestThree) {
    if (typeof window.L === "undefined") {
      els.nearbyMapEl.textContent = t("nearbyMapOffline");
      return;
    }

    if (!leafletMap) {
      els.nearbyMapEl.replaceChildren();
      leafletMap = window.L.map(els.nearbyMapEl).setView([origin.lat, origin.lon], 8);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: "&copy; OpenStreetMap contributors"
      }).addTo(leafletMap);
      leafletMarkersLayer = window.L.layerGroup().addTo(leafletMap);
    }

    leafletMarkersLayer.clearLayers();
    const bounds = [];

    const originMarker = window.L.circleMarker([origin.lat, origin.lon], {
      radius: 8,
      color: "#174325",
      fillColor: "#ea7a1a",
      fillOpacity: 0.95,
      weight: 2.5
    }).bindPopup(t("youAreHereLabel"));
    originMarker.addTo(leafletMarkersLayer);
    bounds.push([origin.lat, origin.lon]);

    nearestThree.forEach((m, idx) => {
      const marker = window.L.marker([m.latitude, m.longitude]);
      const popupHtml = [
        `<strong>${idx + 1}. ${escapeHtml(getMarketDisplayName(m))}</strong>`,
        `${escapeHtml(API.formatINR(m.price))}/qtl`,
        `${escapeHtml(t("distStraightLabel"))}: ${m.distanceKm.toFixed(1)} km`,
        `${escapeHtml(t("updatedOnLabel", { date: m.updatedDate }))}`
      ].join("<br>");
      marker.bindPopup(popupHtml);
      marker.addTo(leafletMarkersLayer);
      bounds.push([m.latitude, m.longitude]);
    });

    if (bounds.length > 0) {
      leafletMap.fitBounds(bounds, { padding: [32, 32], maxZoom: 11 });
    }
    setTimeout(() => {
      if (leafletMap) leafletMap.invalidateSize();
    }, 100);
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function renderNearbyMarkets() {
    if (!activeOrigin || marketsData.length === 0) return;

    const ranked = marketsData
      .map((m) => ({
        ...m,
        distanceKm: haversineKm(activeOrigin.lat, activeOrigin.lon, m.latitude, m.longitude)
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3);

    els.nearbyResultsWrap.hidden = false;

    if (activeOrigin.mode === "gps") {
      setNearbyStatus(t("nearbyLocationReady"), false);
    } else {
      setNearbyStatus(
        t("nearbyDistrictSelected", { district: activeOrigin.districtName }),
        false
      );
    }

    els.nearbyListEl.replaceChildren();
    ranked.forEach((m, idx) => {
      const card = document.createElement("article");
      card.className = "nearby-market-card";

      const head = document.createElement("div");
      head.className = "nearby-market-head";

      const title = document.createElement("h3");
      title.className = "nearby-market-name";
      title.textContent = `${idx + 1}. ${getMarketDisplayName(m)}`;

      const dist = document.createElement("span");
      dist.className = "nearby-market-dist";
      dist.title = t("distStraightLabel");
      dist.textContent = `${t("distStraightLabel")}: ${t("distKm", {
        km: m.distanceKm.toFixed(1)
      })}`;
      head.append(title, dist);

      const meta = document.createElement("div");
      meta.className = "nearby-market-meta";

      const price = document.createElement("span");
      price.className = "nearby-price";
      price.textContent = `${API.formatINR(m.price)}/qtl`;

      const diff = Number(m.price) - Number(m.previousPrice || m.price);
      const trend = document.createElement("span");
      if (diff > 0) {
        trend.className = "trend-up";
        trend.textContent = t("trendUp", { diff: API.formatINR(diff) });
      } else if (diff < 0) {
        trend.className = "trend-down";
        trend.textContent = t("trendDown", { diff: API.formatINR(Math.abs(diff)) });
      } else {
        trend.className = "trend-same";
        trend.textContent = t("trendSame");
      }

      meta.append(price, trend);

      const updated = document.createElement("div");
      updated.className = "nearby-updated";
      updated.textContent = `${getDistrictDisplayName(m)} • ${t("updatedOnLabel", {
        date: m.updatedDate
      })}`;

      card.append(head, meta, updated);
      els.nearbyListEl.appendChild(card);
    });

    renderNearbyMap(activeOrigin, ranked);
    renderQuickMarketCard(ranked[0] || null);
  }

  function requestGeolocation() {
    if (marketsData.length === 0) {
      setNearbyStatus(t("nearbyLoadError"), true);
      return;
    }

    if (!navigator.geolocation) {
      setNearbyStatus(t("nearbyLocationUnsupported"), true);
      return;
    }

    setNearbyStatus(t("nearbyLocating"), false);
    els.useLocationBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        els.useLocationBtn.disabled = false;
        // Kept strictly in memory — never saved to localStorage, sessionStorage, or Firestore
        activeOrigin = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          mode: "gps",
          districtName: ""
        };
        if (els.districtSelect) els.districtSelect.value = "";
        renderNearbyMarkets();
        document.dispatchEvent(
          new CustomEvent("agrishield:location-updated", {
            detail: { lat: activeOrigin.lat, lon: activeOrigin.lon, mode: "gps" }
          })
        );
      },
      () => {
        els.useLocationBtn.disabled = false;
        setNearbyStatus(t("nearbyLocationDenied"), true);
        if (els.districtSelect) els.districtSelect.focus();
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 }
    );
  }

  /* -------------------------------------------------------------------
     6. EVENT WIRING
     ------------------------------------------------------------------- */
  els.searchInput.addEventListener("input", () => {
    runSearch(els.searchInput.value);
  });

  els.searchClearBtn.addEventListener("click", () => {
    els.searchInput.value = "";
    lastVoiceState = null;
    renderVoiceBox();
    runSearch("");
    els.searchInput.focus();
  });

  els.imageBtn.addEventListener("click", () => {
    els.imageInput.click();
  });

  els.imageInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      handleImageSelected(file);
    }
  });

  els.useLocationBtn.addEventListener("click", requestGeolocation);

  document.addEventListener("agrishield:location-updated", (e) => {
    const detail = e && e.detail;
    if (!detail || detail.mode !== "district" || !detail.districtEn) return;

    const targetDistrict = String(detail.districtEn).trim().toLowerCase();
    const matchingMarket = marketsData.find(
      (m) => m.district && m.district.toLowerCase() === targetDistrict
    );

    if (!matchingMarket) {
      activeOrigin = null;
      if (els.districtSelect) els.districtSelect.value = "";
      if (els.nearbyResultsWrap) els.nearbyResultsWrap.hidden = true;
      if (els.nearbyListEl) els.nearbyListEl.replaceChildren();
      renderQuickMarketCard(null);
      const displayDistrict =
        API.getLang() === "ta" && detail.districtTa
          ? detail.districtTa
          : detail.districtEn;
      setNearbyStatus(t("nearbyNoDistrictData", { district: displayDistrict }), true);
      return;
    }

    if (els.districtSelect) els.districtSelect.value = matchingMarket.district;
    activeOrigin = {
      lat: matchingMarket.latitude,
      lon: matchingMarket.longitude,
      mode: "district",
      districtName: getDistrictDisplayName(matchingMarket)
    };
    renderNearbyMarkets();
  });

  els.districtSelect.addEventListener("change", () => {
    const selectedDistrict = els.districtSelect.value;
    if (!selectedDistrict) return;
    const sampleMarket = marketsData.find((m) => m.district === selectedDistrict);
    if (!sampleMarket) return;
    activeOrigin = {
      lat: sampleMarket.latitude,
      lon: sampleMarket.longitude,
      mode: "district",
      districtName: getDistrictDisplayName(sampleMarket)
    };
    renderNearbyMarkets();
    document.dispatchEvent(
      new CustomEvent("agrishield:location-updated", {
        detail: {
          lat: sampleMarket.latitude,
          lon: sampleMarket.longitude,
          mode: "district",
          districtEn: sampleMarket.district,
          districtTa: sampleMarket.districtTa || sampleMarket.district
        }
      })
    );
  });

  API.onLangChange(() => {
    populateDistrictDropdown();
    renderQuickMarketCard(null);
    if (els.searchInput.value.trim()) {
      runSearch(els.searchInput.value);
    }
    if (lastVoiceState) {
      renderVoiceBox();
    }
    if (lastImagePrediction) {
      renderImageResult();
    }
    if (activeOrigin) {
      if (activeOrigin.mode === "district") {
        const match = marketsData.find(
          (m) => m.district === els.districtSelect.value || m.latitude === activeOrigin.lat
        );
        if (match) activeOrigin.districtName = getDistrictDisplayName(match);
      }
      renderNearbyMarkets();
    }
  });

  loadMarketsJson();
})();
