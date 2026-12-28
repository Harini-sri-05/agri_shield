/* =====================================================================
   AgriShield — Floating Chat & Voice Assistant (Tamil & English)
   Talks to the Python Flask backend (/api/assistant/*), which calls Sarvam AI.
   Never stores or exposes SARVAM_API_KEY in the browser.
   ===================================================================== */

(() => {
  "use strict";

  const API = window.AgriShield;
  if (!API) return;

  const t = (key, vars) => API.t(key, vars);
  const $ = (id) => document.getElementById(id);

  const MAX_MESSAGE_CHARS = 500;
  const MIN_SEND_INTERVAL_MS = 1200;

  // When served directly by Flask (`python backend/app.py`), use relative paths.
  // When served separately on localhost (e.g., Live Server / http.server :8000),
  // default to the local Flask port 5000.
  const isLocalSeparateServer =
    (location.hostname === "localhost" || location.hostname === "127.0.0.1") &&
    location.port !== "" &&
    location.port !== "5000";
  const API_BASE =
    window.AGRISHIELD_API_BASE ||
    (isLocalSeparateServer ? "http://127.0.0.1:5000" : "");

  const els = {
    fab: $("ask-agrishield-btn"),
    panel: $("assistant-panel"),
    closeBtn: $("assistant-close-btn"),
    samples: $("assistant-samples"),
    status: $("assistant-status"),
    messages: $("assistant-messages"),
    form: $("assistant-form"),
    input: $("assistant-input"),
    micBtn: $("assistant-mic-btn"),
    sendBtn: $("assistant-send-btn"),
    charCount: $("assistant-char-count")
  };

  if (!els.fab || !els.panel) return;

  const state = {
    open: false,
    busy: false,
    recording: false,
    lastSendTime: 0,
    mediaRecorder: null,
    mediaStream: null,
    audioChunks: [],
    recordTimer: null,
    activeAudio: null,
    activeListenBtn: null,
    history: [],
    messages: []
  };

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

  function updateCharCounter() {
    const len = els.input.value.length;
    els.charCount.textContent = `${len} / ${MAX_MESSAGE_CHARS}`;
  }

  function stopCurrentAudio() {
    if (state.activeAudio) {
      try {
        state.activeAudio.pause();
        state.activeAudio.currentTime = 0;
      } catch (_err) {
        // Ignore cleanup errors
      }
      state.activeAudio = null;
    }
    if (state.activeListenBtn) {
      state.activeListenBtn.classList.remove("is-playing");
      state.activeListenBtn.textContent = t("listenBtn");
      state.activeListenBtn = null;
    }
  }

  function renderSampleChips() {
    els.samples.replaceChildren();
    ["sampleQ1", "sampleQ2", "sampleQ3"].forEach((key) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sample-chip";
      btn.textContent = t(key);
      btn.addEventListener("click", () => {
        els.input.value = t(key);
        updateCharCounter();
        sendMessage(t(key));
      });
      els.samples.appendChild(btn);
    });
  }

  function getStorageDisplay(val) {
    if (val === "open") return t("storageOpen");
    if (val === "cold") return t("storageCold");
    return t("storageVentilated");
  }

  function formatProposedLine(key, val) {
    switch (key) {
      case "quantity":
        return `${t("labelQuantity")}: ${API.formatQty(val)}`;
      case "storageType":
        return `${t("labelStorageType")}: ${getStorageDisplay(val)}`;
      case "storageCost":
        return `${t("labelStorageCost")}: ${API.formatINR(val)}`;
      case "spoilage":
        return `${t("labelSpoilage")}: ${API.formatQty(val)}%`;
      case "transport1":
        return `${t("labelTransportTemplate", { market: t("market1Short") })}: ${API.formatINR(val)}`;
      case "transport2":
        return `${t("labelTransportTemplate", { market: t("market2Short") })}: ${API.formatINR(val)}`;
      default:
        return `${key}: ${val}`;
    }
  }

  function appendMessage(msg) {
    state.messages.push(msg);
    renderMessages();
  }

  function renderMessages() {
    els.messages.replaceChildren();

    state.messages.forEach((msg) => {
      const box = document.createElement("div");
      box.className = msg.role === "user" ? "chat-msg chat-msg-user" : "chat-msg chat-msg-bot";

      const p = document.createElement("p");
      p.className = "chat-msg-text";
      p.textContent = msg.isWelcome ? t("assistantWelcome") : msg.text;
      box.appendChild(p);

      // Confirmation card for proposed form values (farmer must confirm before applying)
      if (msg.role === "assistant" && msg.proposedInputs && !msg.confirmDone) {
        const card = document.createElement("div");
        card.className = "confirm-card";

        const title = document.createElement("p");
        title.className = "confirm-card-title";
        title.textContent = t("confirmTitle");
        card.appendChild(title);

        const list = document.createElement("ul");
        list.className = "confirm-list";
        Object.entries(msg.proposedInputs).forEach(([k, v]) => {
          const li = document.createElement("li");
          li.textContent = formatProposedLine(k, v);
          list.appendChild(li);
        });
        card.appendChild(list);

        const actions = document.createElement("div");
        actions.className = "confirm-actions";

        const applyBtn = document.createElement("button");
        applyBtn.type = "button";
        applyBtn.className = "btn-primary-sm";
        applyBtn.textContent = t("confirmApplyBtn");
        applyBtn.addEventListener("click", () => {
          API.applyFormValues(msg.proposedInputs);
          msg.confirmDone = true;
          const farmerWs = $("farmer-workspace");
          const isCalcVisible = farmerWs && !farmerWs.hidden;
          appendMessage({
            role: "assistant",
            text: isCalcVisible ? t("confirmAppliedMsg") : t("confirmAppliedLoginNote")
          });
        });

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn-outline";
        cancelBtn.textContent = t("confirmCancelBtn");
        cancelBtn.addEventListener("click", () => {
          msg.confirmDone = true;
          appendMessage({
            role: "assistant",
            text: t("confirmCanceledMsg")
          });
        });

        actions.append(applyBtn, cancelBtn);
        card.appendChild(actions);
        box.appendChild(card);
      }

      // "Listen" button on assistant replies (Sarvam AI Bulbul TTS)
      if (msg.role === "assistant") {
        const actionsRow = document.createElement("div");
        actionsRow.className = "chat-msg-actions";

        const listenBtn = document.createElement("button");
        listenBtn.type = "button";
        listenBtn.className = "listen-btn";
        listenBtn.textContent = t("listenBtn");
        listenBtn.addEventListener("click", () => {
          const speakText = msg.isWelcome ? t("assistantWelcome") : msg.text;
          playReplyAudio(speakText, listenBtn);
        });

        actionsRow.appendChild(listenBtn);
        box.appendChild(actionsRow);
      }

      els.messages.appendChild(box);
    });

    els.messages.scrollTop = els.messages.scrollHeight;
  }

  async function playReplyAudio(text, btn) {
    if (state.activeListenBtn === btn) {
      stopCurrentAudio();
      return;
    }

    stopCurrentAudio();
    setStatus("");
    btn.disabled = true;
    btn.textContent = t("listenLoadingBtn");

    try {
      const resp = await fetch(`${API_BASE}/api/assistant/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          lang: API.getLang()
        })
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.audioBase64) {
        setStatus(data.message || t("assistantVoiceFallback"), true);
        btn.textContent = t("listenBtn");
        btn.disabled = false;
        return;
      }

      const audio = new Audio(`data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`);
      state.activeAudio = audio;
      state.activeListenBtn = btn;
      btn.disabled = false;
      btn.classList.add("is-playing");
      btn.textContent = t("listenStopBtn");

      audio.addEventListener("ended", stopCurrentAudio, { once: true });
      audio.addEventListener(
        "error",
        () => {
          stopCurrentAudio();
          setStatus(t("assistantVoiceFallback"), true);
        },
        { once: true }
      );

      await audio.play();
    } catch (_err) {
      stopCurrentAudio();
      btn.disabled = false;
      btn.textContent = t("listenBtn");
      setStatus(t("assistantVoiceFallback"), true);
    }
  }

  async function sendMessage(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return;

    if (text.length > MAX_MESSAGE_CHARS) {
      setStatus(t("assistantTooLong"), true);
      return;
    }

    const now = Date.now();
    if (state.busy || now - state.lastSendTime < MIN_SEND_INTERVAL_MS) {
      setStatus(t("assistantRateWait"), true);
      return;
    }

    state.lastSendTime = now;
    state.busy = true;
    els.sendBtn.disabled = true;
    els.micBtn.disabled = true;
    setStatus(t("assistantThinking"));

    els.input.value = "";
    updateCharCounter();
    appendMessage({ role: "user", text });

    try {
      const resp = await fetch(`${API_BASE}/api/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          lang: API.getLang(),
          history: state.history.slice(-8),
          appContext: API.getAssistantContext()
        })
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.reply) {
        setStatus(data.message || t("assistantOfflineFallback"), true);
        return;
      }

      setStatus("");
      state.history.push({ role: "user", content: text });
      state.history.push({ role: "assistant", content: data.reply });

      appendMessage({
        role: "assistant",
        text: data.reply,
        proposedInputs: data.proposedInputs || null
      });
    } catch (_err) {
      setStatus(t("assistantOfflineFallback"), true);
    } finally {
      state.busy = false;
      els.sendBtn.disabled = false;
      els.micBtn.disabled = false;
      els.input.focus();
    }
  }

  function stopMicStream() {
    if (state.recordTimer) {
      clearTimeout(state.recordTimer);
      state.recordTimer = null;
    }
    if (state.mediaStream) {
      state.mediaStream.getTracks().forEach((tr) => tr.stop());
      state.mediaStream = null;
    }
    state.recording = false;
    els.micBtn.classList.remove("is-recording");
    els.micBtn.setAttribute("aria-pressed", "false");
    els.micBtn.setAttribute("aria-label", t("micStartLabel"));
  }

  async function transcribeAudioBlob(blob) {
    setStatus(t("micProcessing"));
    els.micBtn.disabled = true;

    try {
      const formData = new FormData();
      formData.append("file", blob, "voice.webm");
      formData.append("lang", API.getLang());

      const resp = await fetch(`${API_BASE}/api/assistant/stt`, {
        method: "POST",
        body: formData
      });
      const data = await resp.json().catch(() => ({}));

      if (!resp.ok || !data.transcript) {
        setStatus(data.message || t("assistantVoiceFallback"), true);
        return;
      }

      setStatus("");
      els.input.value = data.transcript.slice(0, MAX_MESSAGE_CHARS);
      updateCharCounter();
      await sendMessage(els.input.value);
    } catch (_err) {
      setStatus(t("assistantVoiceFallback"), true);
    } finally {
      els.micBtn.disabled = false;
    }
  }

  async function toggleMic() {
    if (state.recording && state.mediaRecorder) {
      state.mediaRecorder.stop();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatus(t("micUnsupported"), true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.mediaStream = stream;
      state.audioChunks = [];

      const preferredTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
      const mimeType = preferredTypes.find((mt) => MediaRecorder.isTypeSupported(mt)) || "";
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      state.mediaRecorder = recorder;
      state.recording = true;
      els.micBtn.classList.add("is-recording");
      els.micBtn.setAttribute("aria-pressed", "true");
      els.micBtn.setAttribute("aria-label", t("micStopLabel"));
      setStatus(t("micListening"));

      recorder.addEventListener("dataavailable", (e) => {
        if (e.data && e.data.size > 0) {
          state.audioChunks.push(e.data);
        }
      });

      recorder.addEventListener(
        "stop",
        () => {
          const blob = new Blob(state.audioChunks, { type: recorder.mimeType || "audio/webm" });
          stopMicStream();
          if (blob.size > 0) {
            transcribeAudioBlob(blob);
          }
        },
        { once: true }
      );

      recorder.start();
      // Sarvam STT REST limit is 30 seconds — auto-stop cleanly at 25s
      state.recordTimer = setTimeout(() => {
        if (state.recording && state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
          state.mediaRecorder.stop();
        }
      }, 25000);
    } catch (_err) {
      stopMicStream();
      setStatus(t("micPermissionDenied"), true);
    }
  }

  function openPanel() {
    state.open = true;
    els.panel.hidden = false;
    els.fab.setAttribute("aria-expanded", "true");
    els.input.focus();
  }

  function closePanel() {
    state.open = false;
    els.panel.hidden = true;
    els.fab.setAttribute("aria-expanded", "false");
    stopCurrentAudio();
    if (state.recording && state.mediaRecorder) {
      state.mediaRecorder.stop();
    }
    els.fab.focus();
  }

  /* ---------------- EVENT LISTENERS ---------------- */
  els.fab.addEventListener("click", () => {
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
    }
  });

  els.input.addEventListener("input", updateCharCounter);

  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendMessage(els.input.value);
  });

  els.micBtn.addEventListener("click", toggleMic);

  API.onLangChange(() => {
    renderSampleChips();
    renderMessages();
    els.micBtn.setAttribute("aria-label", state.recording ? t("micStopLabel") : t("micStartLabel"));
  });

  /* Initial render */
  renderSampleChips();
  updateCharCounter();
  appendMessage({ role: "assistant", isWelcome: true, text: "" });
})();
