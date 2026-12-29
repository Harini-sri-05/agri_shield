/* =====================================================================
   AgriShield — Regional Weather (Open-Meteo Forecast API)
   Uses thresholds from weather-config.js, supports Tamil & English,
   never invents values on failure, and never saves user location.
   ===================================================================== */

(() => {
  "use strict";

  const API = window.AgriShield;
  const CFG = window.AGRISHIELD_WEATHER_CONFIG;
  if (!API || !CFG) return;

  const t = (key, vars) => API.t(key, vars);
  const $ = (id) => document.getElementById(id);

  const els = {
    districtSelect: $("weather-district-select"),
    useLocBtn: $("weather-use-location-btn"),
    existingUseLocBtn: $("use-location-btn"),
    status: $("weather-status"),
    content: $("weather-content"),
    warnings: $("weather-warnings"),
    currentGrid: $("weather-current-grid"),
    forecastGrid: $("weather-forecast-grid"),
    meta: $("weather-source-meta"),
    quickWeatherValue: $("quick-weather-value"),
    quickWeatherSub: $("quick-weather-sub")
  };

  if (!els.districtSelect || !els.content) return;

  // Kept strictly in memory — never written to localStorage, sessionStorage, or Firestore
  let activeWeatherOrigin = null; // { lat, lon, labelEn, labelTa, isGps }
  let lastWeatherPayload = null;
  let lastWeatherError = false;
  let activeFetchController = null;

  function wmoToIconAndKey(code) {
    const c = Number(code);
    if (c === 0) return { icon: "☀️", key: "wmoClear" };
    if (c === 1 || c === 2) return { icon: "⛅", key: "wmoPartlyCloudy" };
    if (c === 3) return { icon: "☁️", key: "wmoCloudy" };
    if (c === 45 || c === 48) return { icon: "🌫️", key: "wmoFog" };
    if (c >= 51 && c <= 57) return { icon: "🌦️", key: "wmoDrizzle" };
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return { icon: "🌧️", key: "wmoRain" };
    if (c >= 95) return { icon: "⛈️", key: "wmoThunder" };
    return { icon: "🌤️", key: "wmoPartlyCloudy" };
  }

  function populateDistricts() {
    const prev = els.districtSelect.value;
    els.districtSelect.replaceChildren();

    const opt0 = document.createElement("option");
    opt0.value = "";
    opt0.textContent = t("weatherChooseDistrictOpt");
    els.districtSelect.appendChild(opt0);

    CFG.districts.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d.id;
      opt.textContent = API.getLang() === "ta" ? d.nameTa : d.nameEn;
      els.districtSelect.appendChild(opt);
    });

    if (prev) els.districtSelect.value = prev;
  }

  function setStatus(text, isError = false) {
    if (!text) {
      els.status.hidden = true;
      els.status.textContent = "";
      els.status.classList.remove("is-error");
      return;
    }
    els.status.textContent = text;
    els.status.classList.toggle("is-error", isError);
    els.status.hidden = false;
  }

  function formatWeatherDate(dateStr) {
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(API.getLang() === "ta" ? "ta-IN" : "en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
  }

  function formatUpdatedTime(isoStr) {
    if (!isoStr) return "—";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleString(API.getLang() === "ta" ? "ta-IN" : "en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function buildWarnings(data) {
    const th = CFG.thresholds;
    const current = data.current;
    const daily = data.daily;

    const currentRain = Number(current.rain || 0);
    const humidity = Number(current.relative_humidity_2m);
    const temp = Number(current.temperature_2m);

    const maxRainProb = Array.isArray(daily.precipitation_probability_max)
      ? Math.max(...daily.precipitation_probability_max.map((n) => Number(n || 0)))
      : 0;
    const maxDailyRain = Array.isArray(daily.rain_sum)
      ? Math.max(...daily.rain_sum.map((n) => Number(n || 0)))
      : 0;

    const list = [];
    if (
      currentRain >= th.rainMm ||
      maxRainProb >= th.rainChancePct ||
      maxDailyRain >= th.rainMm
    ) {
      list.push({ level: "warn", key: "weatherWarnRain" });
    }
    if (Number.isFinite(humidity) && humidity >= th.highHumidityPct) {
      list.push({ level: "warn", key: "weatherWarnHumidity" });
    }
    if (Number.isFinite(temp) && temp >= th.highTempC) {
      list.push({ level: "warn", key: "weatherWarnHeat" });
    }
    if (list.length === 0) {
      list.push({ level: "ok", key: "weatherWarnClear" });
    }
    return list;
  }

  function renderQuickWeatherCard() {
    if (!els.quickWeatherValue || !els.quickWeatherSub) return;
    if (lastWeatherError || !lastWeatherPayload || !lastWeatherPayload.current) {
      els.quickWeatherValue.textContent = t("notAvailable");
      els.quickWeatherSub.textContent = lastWeatherError
        ? t("weatherUnavailable")
        : t("quickWeatherHint");
      return;
    }
    const cur = lastWeatherPayload.current;
    const wmo = wmoToIconAndKey(cur.weather_code);
    els.quickWeatherValue.textContent = `${wmo.icon} ${Number(cur.temperature_2m).toFixed(1)} °C`;
    els.quickWeatherSub.textContent = t("quickWeatherRainSub", {
      hum: Math.round(Number(cur.relative_humidity_2m)),
      rain: Number(cur.rain).toFixed(1)
    });
  }

  function renderWeather() {
    renderQuickWeatherCard();
    if (lastWeatherError) {
      els.content.hidden = true;
      setStatus(t("weatherUnavailable"), true);
      return;
    }

    if (!lastWeatherPayload) {
      els.content.hidden = true;
      if (!activeWeatherOrigin) {
        setStatus(t("weatherPrompt"), false);
      }
      return;
    }

    const data = lastWeatherPayload;
    const current = data.current;
    const daily = data.daily;

    const locLabel = activeWeatherOrigin
      ? activeWeatherOrigin.isGps
        ? t("weatherUsingCurrentLoc")
        : API.getLang() === "ta"
          ? activeWeatherOrigin.labelTa
          : activeWeatherOrigin.labelEn
      : "";

    setStatus(locLabel ? t("weatherShowingFor", { place: locLabel }) : "", false);

    // 1. Farm Warnings
    els.warnings.replaceChildren();
    buildWarnings(data).forEach((w) => {
      const div = document.createElement("div");
      div.className = w.level === "warn" ? "weather-alert is-warn" : "weather-alert is-ok";
      const icon = document.createElement("span");
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = w.level === "warn" ? "⚠️" : "✅";
      const txt = document.createElement("span");
      const activeCropName = API.getActiveCropName ? API.getActiveCropName() : "";
      txt.textContent = t(w.key, { crop: activeCropName });
      div.append(icon, txt);
      els.warnings.appendChild(div);
    });

    // 2. Current Temp, Humidity, Rain
    els.currentGrid.replaceChildren();
    const curWmo = wmoToIconAndKey(current.weather_code);
    const metrics = [
      {
        label: t("weatherTempLabel"),
        value: `${Number(current.temperature_2m).toFixed(1)} °C`,
        sub: `${curWmo.icon} ${t(curWmo.key)}`
      },
      {
        label: t("weatherHumidityLabel"),
        value: `${Math.round(Number(current.relative_humidity_2m))}%`,
        sub: t("weatherHumidityHint")
      },
      {
        label: t("weatherRainNowLabel"),
        value: `${Number(current.rain).toFixed(1)} mm`,
        sub: t("weatherRainNowHint")
      }
    ];

    metrics.forEach((m) => {
      const box = document.createElement("div");
      box.className = "weather-metric-card";
      const lbl = document.createElement("span");
      lbl.className = "weather-metric-label";
      lbl.textContent = m.label;
      const val = document.createElement("strong");
      val.className = "weather-metric-value";
      val.textContent = m.value;
      const sub = document.createElement("span");
      sub.className = "weather-metric-sub";
      sub.textContent = m.sub;
      box.append(lbl, val, sub);
      els.currentGrid.appendChild(box);
    });

    // 3. 7-day Forecast Cards
    els.forecastGrid.replaceChildren();
    const times = daily.time || [];
    for (let i = 0; i < Math.min(times.length, 7); i += 1) {
      const wmo = wmoToIconAndKey(daily.weather_code ? daily.weather_code[i] : 0);
      const tMax = daily.temperature_2m_max ? Math.round(daily.temperature_2m_max[i]) : "—";
      const tMin = daily.temperature_2m_min ? Math.round(daily.temperature_2m_min[i]) : "—";
      const pop =
        daily.precipitation_probability_max &&
        daily.precipitation_probability_max[i] != null
          ? Math.round(daily.precipitation_probability_max[i])
          : 0;

      const card = document.createElement("article");
      card.className = "forecast-day-card";

      const day = document.createElement("div");
      day.className = "forecast-day-name";
      day.textContent = i === 0 ? t("weatherTodayLabel") : formatWeatherDate(times[i]);

      const iconEl = document.createElement("div");
      iconEl.className = "forecast-day-icon";
      iconEl.setAttribute("aria-hidden", "true");
      iconEl.textContent = wmo.icon;

      const cond = document.createElement("div");
      cond.className = "forecast-day-cond";
      cond.textContent = t(wmo.key);

      const temps = document.createElement("div");
      temps.className = "forecast-day-temp";
      temps.textContent = `${tMax}° / ${tMin}°C`;

      const rainChance = document.createElement("div");
      rainChance.className = "forecast-day-rain";
      rainChance.textContent = t("weatherRainChance", { pct: pop });

      card.append(day, iconEl, cond, temps, rainChance);
      els.forecastGrid.appendChild(card);
    }

    // 4. Data source & last updated time
    els.meta.textContent = `${t("weatherSourceLine")} • ${t("weatherUpdatedLine", {
      time: formatUpdatedTime(current.time)
    })}`;

    els.content.hidden = false;
  }

  async function fetchWeatherForOrigin(origin) {
    if (!origin || !Number.isFinite(origin.lat) || !Number.isFinite(origin.lon)) return;
    activeWeatherOrigin = origin;
    lastWeatherError = false;
    setStatus(t("weatherLoading"), false);

    if (activeFetchController) {
      activeFetchController.abort();
    }
    const controller = new AbortController();
    activeFetchController = controller;
    const timer = setTimeout(() => controller.abort(), CFG.timeoutMs || 12000);

    try {
      const url = new URL(CFG.apiBaseUrl);
      url.searchParams.set("latitude", String(origin.lat));
      url.searchParams.set("longitude", String(origin.lon));
      url.searchParams.set("current", "temperature_2m,relative_humidity_2m,rain,weather_code");
      url.searchParams.set(
        "daily",
        "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,rain_sum"
      );
      url.searchParams.set("timezone", "auto");
      url.searchParams.set("forecast_days", "7");

      const resp = await fetch(url.toString(), { signal: controller.signal });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();

      if (
        !json ||
        !json.current ||
        !json.daily ||
        !Array.isArray(json.daily.time) ||
        json.daily.time.length === 0
      ) {
        throw new Error("Incomplete Open-Meteo response");
      }

      lastWeatherPayload = json;
      lastWeatherError = false;
      renderWeather();
    } catch (err) {
      if (err && err.name === "AbortError" && activeFetchController !== controller) {
        return;
      }
      lastWeatherPayload = null;
      lastWeatherError = true;
      renderWeather();
    } finally {
      clearTimeout(timer);
      if (activeFetchController === controller) {
        activeFetchController = null;
      }
    }
  }

  /* ---------------- EVENT WIRING ---------------- */
  els.districtSelect.addEventListener("change", () => {
    const id = els.districtSelect.value;
    if (!id) return;
    const district = CFG.districts.find((d) => d.id === id);
    if (!district) return;
    fetchWeatherForOrigin({
      lat: district.lat,
      lon: district.lon,
      labelEn: district.nameEn,
      labelTa: district.nameTa,
      isGps: false
    });
  });

  // Reuse the existing "Use my location" button in Nearby Markets
  els.useLocBtn.addEventListener("click", () => {
    if (els.existingUseLocBtn) {
      els.existingUseLocBtn.click();
    }
  });

  document.addEventListener("agrishield:location-updated", (e) => {
    const detail = e && e.detail;
    if (!detail || !Number.isFinite(detail.lat) || !Number.isFinite(detail.lon)) return;
    if (detail.mode === "gps") {
      els.districtSelect.value = "";
      fetchWeatherForOrigin({
        lat: detail.lat,
        lon: detail.lon,
        labelEn: "",
        labelTa: "",
        isGps: true
      });
    } else if (detail.districtEn) {
      const match = CFG.districts.find(
        (d) => d.nameEn.toLowerCase() === detail.districtEn.toLowerCase()
      );
      if (match) els.districtSelect.value = match.id;
      fetchWeatherForOrigin({
        lat: detail.lat,
        lon: detail.lon,
        labelEn: detail.districtEn,
        labelTa: detail.districtTa || detail.districtEn,
        isGps: false
      });
    }
  });

  document.addEventListener("agrishield:crop-changed", () => {
    renderWeather();
  });

  API.onLangChange(() => {
    populateDistricts();
    renderWeather();
  });

  populateDistricts();
  renderWeather();
})();
