/* =====================================================================
   AgriShield — Firebase Auth, Role Routing & Firestore Dashboards
   Roles:
     - farmer  : sign up publicly, calculate & save, view own history
     - officer : see ONLY assigned farmers, verify crop/storage, update market prices
     - admin   : manage users/roles, assign farmers to officers, update market prices
     - guest   : "Try without login" (sample data only, nothing saved)
   ===================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

window.__agriAuthReady = true;

const API = window.AgriShield;
const t = (key, vars) => API.t(key, vars);
const $ = (id) => document.getElementById(id);

const DEFAULT_MARKETS = {
  market1: {
    id: "market1",
    nameEn: "Market 1 (Oddanchatram)",
    nameTa: "சந்தை 1 (ஒட்டன்சத்திரம்)",
    nameKey: "market1Name",
    shortKey: "market1Short",
    color: "#1f6b43",
    todayPrice: 2250,
    history: [1980, 2020, 2060, 2110, 2090, 2160, 2210, 2250],
    forecast7d: { low: 2050, expected: 2490, high: 2740 }
  },
  market2: {
    id: "market2",
    nameEn: "Market 2 (Koyambedu)",
    nameTa: "சந்தை 2 (கோயம்பேடு)",
    nameKey: "market2Name",
    shortKey: "market2Short",
    color: "#b45309",
    todayPrice: 2430,
    history: [2160, 2200, 2250, 2280, 2310, 2350, 2390, 2430],
    forecast7d: { low: 2180, expected: 2810, high: 3090 }
  }
};

const els = {
  loading: $("auth-loading"),
  authView: $("auth-view"),
  configNotice: $("firebase-config-notice"),
  fileNotice: $("file-protocol-notice"),
  tabLogin: $("tab-login"),
  tabSignup: $("tab-signup"),
  tabReset: $("tab-reset"),
  loginForm: $("login-form"),
  signupForm: $("signup-form"),
  resetForm: $("reset-form"),
  authError: $("auth-error"),
  authSuccess: $("auth-success"),
  gotoResetBtn: $("goto-reset-btn"),
  googleSignInBtn: $("google-signin-btn"),
  tryGuestBtn: $("try-guest-btn"),
  loadingBackBtn: $("loading-back-btn"),
  authBackBtn: $("auth-back-btn"),

  appView: $("app-view"),
  sessionRoleBadge: $("session-role-badge"),
  sessionUserName: $("session-user-name"),
  sessionUserEmail: $("session-user-email"),
  guestLoginBtn: $("guest-login-btn"),
  logoutBtn: $("logout-btn"),
  dashFeedback: $("dashboard-feedback"),
  dashError: $("dashboard-error"),

  farmerWorkspace: $("farmer-workspace"),
  guestBanner: $("guest-mode-banner"),
  saveResultStatus: $("save-result-status"),
  historySection: $("farmer-history-section"),
  historyList: $("farmer-history-list"),
  refreshHistoryBtn: $("refresh-history-btn"),

  officerWorkspace: $("officer-workspace"),
  officerFarmersList: $("officer-farmers-list"),
  officerMarketEditor: $("officer-market-editor"),
  refreshOfficerBtn: $("refresh-officer-btn"),

  adminWorkspace: $("admin-workspace"),
  adminStats: $("admin-stats"),
  adminUsersList: $("admin-users-list"),
  adminMarketEditor: $("admin-market-editor"),
  refreshAdminBtn: $("refresh-admin-btn")
};

/* ---------------- STATE ---------------- */
const configured = isFirebaseConfigured();
let auth = null;
let db = null;
let currentUser = null;
let currentProfile = null;
let isGuestMode = false;
let isCreatingProfile = false;
let authCheckVersion = 0;
let userChoseGuest = false;
let cachedMarkets = null;
let cachedHistory = [];
let cachedOfficerData = { farmers: [], recordsByFarmer: {} };
let cachedAdminUsers = [];

/* ---------------- INIT FIREBASE ---------------- */
if (location.protocol === "file:") {
  els.fileNotice.hidden = false;
}

if (configured) {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (err) {
    console.error("Firebase init failed:", err);
    els.configNotice.hidden = false;
  }
} else {
  els.configNotice.hidden = false;
}

/* ---------------- HELPERS ---------------- */
function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysBetweenISO(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return 0;
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 0;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.floor((today - parsed) / 86400000);
  return Math.max(0, diff);
}

function formatTimestamp(ts) {
  if (!ts) return "—";
  const date = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(API.getLang() === "ta" ? "ta-IN" : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getStorageLabel(storageType) {
  if (storageType === "open") return t("storageOpen");
  if (storageType === "cold") return t("storageCold");
  return t("storageVentilated");
}

function getRoleLabel(role) {
  if (role === "admin") return t("roleAdmin");
  if (role === "officer") return t("roleOfficer");
  if (role === "farmer") return t("roleFarmer");
  return t("roleGuest");
}

function getRiskLabel(risk) {
  if (risk === "red") return t("riskRed");
  if (risk === "yellow") return t("riskYellow");
  return t("riskGreen");
}

function mapFirebaseError(err) {
  const code = err && err.code ? String(err.code) : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return t("errAuthInvalidCred");
    case "auth/email-already-in-use":
      return t("errAuthEmailInUse");
    case "auth/weak-password":
      return t("errAuthWeakPassword");
    case "auth/invalid-email":
      return t("errAuthEmail");
    case "auth/too-many-requests":
      return t("errAuthTooMany");
    case "auth/network-request-failed":
      return t("errAuthNetwork");
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return t("errAuthPopupClosed");
    case "auth/popup-blocked":
      return t("errAuthPopupBlocked");
    case "auth/account-exists-with-different-credential":
      return t("errAuthAccountExistsDiff");
    case "permission-denied":
      return t("errAuthPermission");
    default:
      return err && err.message ? `${t("errAuthGeneric")} (${code || err.message})` : t("errAuthGeneric");
  }
}

function clearAuthMessages() {
  els.authError.hidden = true;
  els.authError.textContent = "";
  els.authSuccess.hidden = true;
  els.authSuccess.textContent = "";
}

function showAuthError(msg) {
  els.authSuccess.hidden = true;
  els.authError.textContent = msg;
  els.authError.hidden = false;
}

function showAuthSuccess(msg) {
  els.authError.hidden = true;
  els.authSuccess.textContent = msg;
  els.authSuccess.hidden = false;
}

function clearDashMessages() {
  els.dashFeedback.hidden = true;
  els.dashFeedback.textContent = "";
  els.dashError.hidden = true;
  els.dashError.textContent = "";
}

function showDashFeedback(msg) {
  els.dashError.hidden = true;
  els.dashFeedback.textContent = msg;
  els.dashFeedback.hidden = false;
}

function showDashError(msg) {
  els.dashFeedback.hidden = true;
  els.dashError.textContent = msg;
  els.dashError.hidden = false;
}

function setAuthTab(tab) {
  clearAuthMessages();
  const map = {
    login: { tab: els.tabLogin, form: els.loginForm },
    signup: { tab: els.tabSignup, form: els.signupForm },
    reset: { tab: els.tabReset, form: els.resetForm }
  };
  Object.entries(map).forEach(([key, pair]) => {
    const active = key === tab;
    pair.tab.classList.toggle("is-active", active);
    pair.tab.setAttribute("aria-selected", String(active));
    pair.form.hidden = !active;
  });
}

function renderSessionBar(role, name, email) {
  els.sessionRoleBadge.className = `role-badge role-${role}`;
  els.sessionRoleBadge.textContent = getRoleLabel(role);
  els.sessionUserName.textContent = name || "";
  els.sessionUserEmail.textContent = email || "";
  const guest = role === "guest";
  els.guestLoginBtn.hidden = !guest;
  els.logoutBtn.hidden = guest;
}

function showAuthScreen() {
  clearDashMessages();
  authCheckVersion += 1;
  isGuestMode = false;
  userChoseGuest = false;
  API.setSaveEnabled(false);
  API.setLiveForecast(null);
  els.loading.hidden = true;
  els.appView.hidden = true;
  els.farmerWorkspace.hidden = true;
  els.officerWorkspace.hidden = true;
  els.adminWorkspace.hidden = true;
  els.authView.hidden = false;
}

function openGuestMode() {
  clearDashMessages();
  clearAuthMessages();
  authCheckVersion += 1;
  isGuestMode = true;
  userChoseGuest = true;
  currentUser = null;
  currentProfile = null;
  API.setSaveEnabled(false);
  API.setLiveForecast(null);

  els.loading.hidden = true;
  els.authView.hidden = true;
  els.appView.hidden = false;
  els.farmerWorkspace.hidden = false;
  els.officerWorkspace.hidden = true;
  els.adminWorkspace.hidden = true;

  els.guestBanner.hidden = false;
  els.historySection.hidden = true;
  els.saveResultStatus.hidden = true;

  renderSessionBar("guest", t("guestBannerTitle"), "");
  API.refreshForecast();
}

/* ---------------- LOAD LIVE MARKETS FROM FIRESTORE ---------------- */
async function loadLiveMarkets() {
  if (!db) return null;
  try {
    // Use explicit getDoc calls for 'market1' and 'market2' so queries match
    // firestore.rules strictly (unconstrained collection reads are denied).
    const [snap1, snap2] = await Promise.all([
      getDoc(doc(db, "markets", "market1")),
      getDoc(doc(db, "markets", "market2"))
    ]);

    const byId = {};
    if (snap1.exists()) byId.market1 = snap1.data();
    if (snap2.exists()) byId.market2 = snap2.data();

    if (!byId.market1 && !byId.market2) {
      cachedMarkets = null;
      return null;
    }

    const m1 = byId.market1 || { ...DEFAULT_MARKETS.market1, lastUpdated: todayISO() };
    const m2 = byId.market2 || { ...DEFAULT_MARKETS.market2, lastUpdated: todayISO() };
    cachedMarkets = { market1: m1, market2: m2 };

    const age1 = daysBetweenISO(m1.lastUpdated);
    const age2 = daysBetweenISO(m2.lastUpdated);
    const maxAge = Math.max(age1, age2);
    const oldestDate = age1 >= age2 ? m1.lastUpdated : m2.lastUpdated;
    const isMissing = !m1.forecast7d || !m2.forecast7d;

    return {
      isSample: false,
      isOld: maxAge > 2,
      isMissing,
      dataAgeDays: maxAge,
      lastUpdated: oldestDate || todayISO(),
      historyLabels: ["D-21", "D-18", "D-15", "D-12", "D-9", "D-6", "D-3", "TODAY"],
      markets: [
        {
          id: "market1",
          nameKey: "market1Name",
          shortKey: "market1Short",
          color: m1.color || DEFAULT_MARKETS.market1.color,
          todayPrice: Number(m1.todayPrice),
          history: Array.isArray(m1.history) && m1.history.length > 0 ? m1.history : DEFAULT_MARKETS.market1.history,
          forecast7d: m1.forecast7d || null
        },
        {
          id: "market2",
          nameKey: "market2Name",
          shortKey: "market2Short",
          color: m2.color || DEFAULT_MARKETS.market2.color,
          todayPrice: Number(m2.todayPrice),
          history: Array.isArray(m2.history) && m2.history.length > 0 ? m2.history : DEFAULT_MARKETS.market2.history,
          forecast7d: m2.forecast7d || null
        }
      ]
    };
  } catch (err) {
    console.warn("Could not load live markets:", err);
    return null;
  }
}

/* ---------------- ROLE DASHBOARD LOADERS ---------------- */
async function openFarmerDashboard(profile) {
  els.loading.hidden = true;
  els.authView.hidden = true;
  els.appView.hidden = false;
  els.farmerWorkspace.hidden = false;
  els.officerWorkspace.hidden = true;
  els.adminWorkspace.hidden = true;
  els.guestBanner.hidden = true;
  els.historySection.hidden = false;

  renderSessionBar("farmer", profile.name, profile.email);
  API.setSaveEnabled(true);

  const live = await loadLiveMarkets();
  API.setLiveForecast(live);
  API.refreshForecast();

  await loadFarmerHistory();
}

async function loadFarmerHistory() {
  if (!db || !currentUser) return;
  try {
    const q = query(collection(db, "forecasts"), where("farmerId", "==", currentUser.uid));
    const snap = await getDocs(q);
    cachedHistory = [];
    snap.forEach((d) => cachedHistory.push({ id: d.id, ...d.data() }));
    cachedHistory.sort((a, b) => {
      const ta = a.createdAt && typeof a.createdAt.toMillis === "function" ? a.createdAt.toMillis() : 0;
      const tb = b.createdAt && typeof b.createdAt.toMillis === "function" ? b.createdAt.toMillis() : 0;
      return tb - ta;
    });
    renderFarmerHistory();
    const verifiedRecords = cachedHistory.filter((r) => r.verified);
    const latestWithNote = verifiedRecords.find((r) => r.verificationNote);
    document.dispatchEvent(
      new CustomEvent("agrishield:role-alerts", {
        detail: {
          role: "farmer",
          verifiedCount: verifiedRecords.length,
          latestNote: latestWithNote ? latestWithNote.verificationNote : ""
        }
      })
    );
  } catch (err) {
    showDashError(mapFirebaseError(err));
  }
}

function renderFarmerHistory() {
  els.historyList.replaceChildren();
  if (!cachedHistory.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = t("noHistoryYet");
    els.historyList.appendChild(empty);
    return;
  }

  cachedHistory.forEach((rec) => {
    const card = document.createElement("article");
    card.className = "record-card";

    const head = document.createElement("div");
    head.className = "record-head";

    const titleBox = document.createElement("div");
    const h3 = document.createElement("h3");
    h3.className = "record-title";
    const optKey = rec.result && rec.result.bestAction === "wait" ? "optionWait7" : "optionSellToday";
    h3.textContent = t(optKey, { market: (rec.result && rec.result.bestMarketName) || "—" });
    const sub = document.createElement("p");
    sub.className = "record-sub";
    sub.textContent = `${t("labelDate")}: ${formatTimestamp(rec.createdAt)}`;
    titleBox.append(h3, sub);

    const vBadge = document.createElement("span");
    vBadge.className = rec.verified ? "verify-badge verify-yes" : "verify-badge verify-no";
    vBadge.textContent = rec.verified ? t("verifiedYes") : t("verifiedNo");
    head.append(titleBox, vBadge);

    const grid = document.createElement("div");
    grid.className = "record-details-grid";
    const items = [
      [t("moneyInHandLabel"), API.formatINR(rec.result ? rec.result.moneyInHand : 0)],
      [t("labelRisk"), getRiskLabel(rec.result ? rec.result.riskLevel : "green")],
      [t("labelQuantityShort"), `${API.formatQty(rec.inputs ? rec.inputs.quantity : 0)} qtl`],
      [t("labelStorageShort"), getStorageLabel(rec.inputs ? rec.inputs.storageType : "ventilated")],
      [t("labelSpoilageShort"), `${API.formatQty(rec.inputs ? rec.inputs.spoilage : 0)}%`],
      [t("fieldStorageCost"), API.formatINR(rec.inputs ? rec.inputs.storageCost : 0)]
    ];
    items.forEach(([label, value]) => {
      const div = document.createElement("div");
      div.className = "record-detail-item";
      const strong = document.createElement("strong");
      strong.textContent = label;
      div.append(strong, document.createTextNode(value));
      grid.appendChild(div);
    });

    card.append(head, grid);

    if (rec.verificationNote) {
      const note = document.createElement("div");
      note.className = "officer-note-box";
      const lbl = document.createElement("strong");
      lbl.textContent = `${t("officerNoteLabel")} `;
      note.append(lbl, document.createTextNode(rec.verificationNote));
      card.appendChild(note);
    }

    const actions = document.createElement("div");
    actions.className = "record-actions";
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-outline btn-danger-outline";
    delBtn.textContent = t("deleteBtn");
    delBtn.addEventListener("click", async () => {
      if (!window.confirm(t("confirmDeleteRecord"))) return;
      try {
        await deleteDoc(doc(db, "forecasts", rec.id));
        showDashFeedback(t("deletedMsg"));
        await loadFarmerHistory();
      } catch (err) {
        showDashError(mapFirebaseError(err));
      }
    });
    actions.appendChild(delBtn);
    card.appendChild(actions);

    els.historyList.appendChild(card);
  });
}

async function saveFarmerForecast(payload) {
  if (!db || !currentUser || !currentProfile || currentProfile.role !== "farmer") return;
  try {
    await addDoc(collection(db, "forecasts"), {
      farmerId: currentUser.uid,
      farmerName: currentProfile.name || currentUser.email,
      inputs: {
        quantity: Number(payload.inputs.quantity),
        storageType: payload.inputs.storageType,
        storageCost: Number(payload.inputs.storageCost),
        spoilage: Number(payload.inputs.spoilage),
        transport1: Number(payload.inputs.transport1),
        transport2: Number(payload.inputs.transport2)
      },
      result: {
        bestAction: payload.result.bestAction,
        bestMarketId: payload.result.bestMarketId,
        bestMarketName: payload.result.bestMarketName,
        moneyInHand: Number(payload.result.moneyInHand),
        riskLevel: payload.result.riskLevel,
        reason: payload.result.reason,
        sellableQty: Number(payload.result.sellableQty),
        totalStorageCost: Number(payload.result.totalStorageCost),
        dataSource: payload.result.dataSource
      },
      verified: false,
      verificationNote: "",
      verifiedBy: null,
      verifiedAt: null,
      createdAt: serverTimestamp()
    });
    els.saveResultStatus.textContent = t("savedSuccess");
    els.saveResultStatus.hidden = false;
    document.dispatchEvent(
      new CustomEvent("agrishield:saved-result", {
        detail: { amount: payload.result.moneyInHand }
      })
    );
    await loadFarmerHistory();
  } catch (err) {
    els.saveResultStatus.textContent = t("saveFailed", { msg: mapFirebaseError(err) });
    els.saveResultStatus.hidden = false;
  }
}

/* ---------------- FIELD OFFICER DASHBOARD ---------------- */
async function openOfficerDashboard(profile) {
  els.loading.hidden = true;
  els.authView.hidden = true;
  els.appView.hidden = false;
  els.farmerWorkspace.hidden = true;
  els.officerWorkspace.hidden = false;
  els.adminWorkspace.hidden = true;

  renderSessionBar("officer", profile.name, profile.email);
  API.setSaveEnabled(false);

  await Promise.all([loadOfficerData(), loadLiveMarkets()]);
  renderMarketEditors(els.officerMarketEditor);
}

async function loadOfficerData() {
  if (!db || !currentUser) return;
  try {
    const farmersQuery = query(
      collection(db, "users"),
      where("role", "==", "farmer"),
      where("assignedOfficerId", "==", currentUser.uid)
    );
    const farmersSnap = await getDocs(farmersQuery);
    const farmers = [];
    farmersSnap.forEach((d) => farmers.push({ id: d.id, ...d.data() }));
    farmers.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));

    const recordsByFarmer = {};
    // Query one assigned farmer at a time so each query matches firestore.rules
    // cleanly and stays well within Firestore's per-query get() evaluation limit.
    await Promise.all(
      farmers.map(async (farmer) => {
        const rq = query(collection(db, "forecasts"), where("farmerId", "==", farmer.id));
        const rSnap = await getDocs(rq);
        const list = [];
        rSnap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => {
          const ta = a.createdAt && typeof a.createdAt.toMillis === "function" ? a.createdAt.toMillis() : 0;
          const tb = b.createdAt && typeof b.createdAt.toMillis === "function" ? b.createdAt.toMillis() : 0;
          return tb - ta;
        });
        recordsByFarmer[farmer.id] = list;
      })
    );

    cachedOfficerData = { farmers, recordsByFarmer };
    renderOfficerFarmers();
    const pendingCount = Object.values(recordsByFarmer)
      .flat()
      .filter((r) => !r.verified).length;
    document.dispatchEvent(
      new CustomEvent("agrishield:role-alerts", {
        detail: { role: "officer", pendingCount }
      })
    );
  } catch (err) {
    showDashError(mapFirebaseError(err));
  }
}

function renderOfficerFarmers() {
  els.officerFarmersList.replaceChildren();
  const { farmers, recordsByFarmer } = cachedOfficerData;

  if (!farmers.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = t("noAssignedFarmers");
    els.officerFarmersList.appendChild(empty);
    return;
  }

  farmers.forEach((farmer) => {
    const groupCard = document.createElement("article");
    groupCard.className = "record-card";

    const head = document.createElement("div");
    head.className = "record-head";
    const info = document.createElement("div");
    const h3 = document.createElement("h3");
    h3.className = "record-title";
    h3.textContent = t("farmerRecordsHeading", { name: farmer.name || farmer.email });
    const sub = document.createElement("p");
    sub.className = "record-sub";
    sub.textContent = farmer.email || "";
    info.append(h3, sub);
    head.appendChild(info);
    groupCard.appendChild(head);

    const records = recordsByFarmer[farmer.id] || [];
    if (!records.length) {
      const noRec = document.createElement("p");
      noRec.className = "empty-state";
      noRec.textContent = t("noFarmerRecords");
      groupCard.appendChild(noRec);
    } else {
      records.forEach((rec) => {
        const recBox = document.createElement("form");
        recBox.className = "officer-verify-form";

        const metaRow = document.createElement("div");
        metaRow.className = "record-head";
        const dateSpan = document.createElement("span");
        dateSpan.className = "record-sub";
        dateSpan.textContent = `${t("labelDate")}: ${formatTimestamp(rec.createdAt)} • ${API.formatINR(rec.result ? rec.result.moneyInHand : 0)}`;
        const badge = document.createElement("span");
        badge.className = rec.verified ? "verify-badge verify-yes" : "verify-badge verify-no";
        badge.textContent = rec.verified ? t("verifiedYes") : t("verifiedNo");
        metaRow.append(dateSpan, badge);
        recBox.appendChild(metaRow);

        const inputsGrid = document.createElement("div");
        inputsGrid.className = "form-grid";

        const qtyField = makeMiniNumberField(t("labelQuantity"), rec.inputs.quantity, 0.01);
        const storField = makeMiniSelectField(t("labelStorageType"), rec.inputs.storageType, [
          ["open", t("storageOpen")],
          ["ventilated", t("storageVentilated")],
          ["cold", t("storageCold")]
        ]);
        const costField = makeMiniNumberField(t("fieldStorageCost"), rec.inputs.storageCost, 0);
        const spoilField = makeMiniNumberField(t("fieldSpoilagePct"), rec.inputs.spoilage, 0, 100);

        inputsGrid.append(qtyField.wrap, storField.wrap, costField.wrap, spoilField.wrap);
        recBox.appendChild(inputsGrid);

        const checkLabel = document.createElement("label");
        checkLabel.className = "checkbox-row";
        const checkBox = document.createElement("input");
        checkBox.type = "checkbox";
        checkBox.checked = Boolean(rec.verified);
        checkLabel.append(checkBox, document.createTextNode(t("markVerifiedLabel")));
        recBox.appendChild(checkLabel);

        const noteInput = document.createElement("input");
        noteInput.type = "text";
        noteInput.className = "field-input";
        noteInput.maxLength = 500;
        noteInput.placeholder = t("verificationNotePlaceholder");
        noteInput.value = rec.verificationNote || "";
        recBox.appendChild(noteInput);

        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "btn-primary-sm";
        saveBtn.textContent = t("saveVerificationBtn");
        recBox.appendChild(saveBtn);

        recBox.addEventListener("submit", async (e) => {
          e.preventDefault();
          const quantity = Number(qtyField.input.value);
          const storageCost = Number(costField.input.value);
          const spoilage = Number(spoilField.input.value);

          if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(storageCost) || storageCost < 0 || !Number.isFinite(spoilage) || spoilage < 0 || spoilage > 100) {
            showDashError(t("errMarketNumbers"));
            return;
          }

          saveBtn.disabled = true;
          try {
            await updateDoc(doc(db, "forecasts", rec.id), {
              inputs: {
                quantity,
                storageType: storField.select.value,
                storageCost,
                spoilage,
                transport1: Number(rec.inputs.transport1 || 0),
                transport2: Number(rec.inputs.transport2 || 0)
              },
              verified: checkBox.checked,
              verificationNote: noteInput.value.trim(),
              verifiedBy: currentUser.uid,
              verifiedAt: serverTimestamp()
            });
            showDashFeedback(t("verificationSavedMsg", { name: farmer.name || farmer.email }));
            await loadOfficerData();
          } catch (err) {
            showDashError(mapFirebaseError(err));
          } finally {
            saveBtn.disabled = false;
          }
        });

        groupCard.appendChild(recBox);
      });
    }

    els.officerFarmersList.appendChild(groupCard);
  });
}

function makeMiniNumberField(labelText, initialValue, minVal = 0, maxVal = undefined) {
  const wrap = document.createElement("div");
  wrap.className = "field";
  const label = document.createElement("label");
  label.className = "field-label";
  label.textContent = labelText;
  const input = document.createElement("input");
  input.type = "number";
  input.step = "any";
  input.inputMode = "decimal";
  input.className = "field-input";
  input.min = String(minVal);
  if (maxVal !== undefined) input.max = String(maxVal);
  input.value = initialValue !== undefined && initialValue !== null ? String(initialValue) : "";
  wrap.append(label, input);
  return { wrap, input };
}

function makeMiniSelectField(labelText, initialValue, options) {
  const wrap = document.createElement("div");
  wrap.className = "field";
  const label = document.createElement("label");
  label.className = "field-label";
  label.textContent = labelText;
  const select = document.createElement("select");
  select.className = "field-input field-select";
  options.forEach(([val, txt]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = txt;
    if (val === initialValue) opt.selected = true;
    select.appendChild(opt);
  });
  wrap.append(label, select);
  return { wrap, select };
}

/* ---------------- SHARED MARKET PRICE EDITOR (OFFICER + ADMIN) ---------------- */
function renderMarketEditors(containerEl) {
  if (!containerEl) return;
  containerEl.replaceChildren();

  ["market1", "market2"].forEach((marketId) => {
    const fallback = DEFAULT_MARKETS[marketId];
    const current = (cachedMarkets && cachedMarkets[marketId]) || fallback;
    const f = current.forecast7d;

    const form = document.createElement("form");
    form.className = "market-editor-card";

    const title = document.createElement("h3");
    title.className = "market-editor-title";
    const swatch = document.createElement("span");
    swatch.className = "market-swatch";
    swatch.style.backgroundColor = current.color || fallback.color;
    swatch.setAttribute("aria-hidden", "true");
    title.append(swatch, document.createTextNode(t(fallback.nameKey)));
    form.appendChild(title);

    const todayField = makeMiniNumberField(t("labelTodayPrice"), current.todayPrice, 1);
    const lowField = makeMiniNumberField(t("labelLow7"), f ? f.low : "", 0);
    const expField = makeMiniNumberField(t("labelExpected7"), f ? f.expected : "", 0);
    const highField = makeMiniNumberField(t("labelHigh7"), f ? f.high : "", 0);

    const missingLabel = document.createElement("label");
    missingLabel.className = "checkbox-row";
    const missingCheck = document.createElement("input");
    missingCheck.type = "checkbox";
    missingCheck.checked = current.forecast7d === null;
    missingLabel.append(missingCheck, document.createTextNode(t("labelForecastMissingToggle")));

    const syncDisabled = () => {
      const dis = missingCheck.checked;
      lowField.input.disabled = dis;
      expField.input.disabled = dis;
      highField.input.disabled = dis;
    };
    syncDisabled();
    missingCheck.addEventListener("change", syncDisabled);

    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "btn-primary-sm";
    saveBtn.textContent = t("saveMarketBtn");

    form.append(
      todayField.wrap,
      missingLabel,
      lowField.wrap,
      expField.wrap,
      highField.wrap,
      saveBtn
    );

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!db || !currentUser) {
        showDashError(t("errLiveNotReady"));
        return;
      }

      const todayPrice = Number(todayField.input.value);
      if (!Number.isFinite(todayPrice) || todayPrice <= 0) {
        showDashError(t("errMarketNumbers"));
        return;
      }

      let forecast7d = null;
      if (!missingCheck.checked) {
        const low = Number(lowField.input.value);
        const expected = Number(expField.input.value);
        const high = Number(highField.input.value);
        if (
          !Number.isFinite(low) || !Number.isFinite(expected) || !Number.isFinite(high) ||
          low < 0 || expected < 0 || high < 0
        ) {
          showDashError(t("errMarketNumbers"));
          return;
        }
        if (!(low <= expected && expected <= high)) {
          showDashError(t("errMarketOrder"));
          return;
        }
        forecast7d = { low, expected, high };
      }

      const priorHistory = Array.isArray(current.history) && current.history.length > 0
        ? current.history.slice(-7)
        : fallback.history.slice(-7);
      const history = [...priorHistory, todayPrice];

      saveBtn.disabled = true;
      try {
        await setDoc(doc(db, "markets", marketId), {
          id: marketId,
          nameEn: fallback.nameEn,
          nameTa: fallback.nameTa,
          color: fallback.color,
          todayPrice,
          history,
          forecast7d,
          lastUpdated: todayISO(),
          updatedBy: currentUser.uid,
          updatedAt: serverTimestamp()
        });
        showDashFeedback(t("marketSavedMsg", { market: t(fallback.nameKey) }));
        document.dispatchEvent(
          new CustomEvent("agrishield:market-updated", {
            detail: { marketNameKey: fallback.nameKey }
          })
        );
        await loadLiveMarkets();
        renderMarketEditors(containerEl);
      } catch (err) {
        showDashError(mapFirebaseError(err));
      } finally {
        saveBtn.disabled = false;
      }
    });

    containerEl.appendChild(form);
  });
}

/* ---------------- ADMIN DASHBOARD ---------------- */
async function openAdminDashboard(profile) {
  els.loading.hidden = true;
  els.authView.hidden = true;
  els.appView.hidden = false;
  els.farmerWorkspace.hidden = true;
  els.officerWorkspace.hidden = true;
  els.adminWorkspace.hidden = false;

  renderSessionBar("admin", profile.name, profile.email);
  API.setSaveEnabled(false);

  await Promise.all([loadAdminUsers(), loadLiveMarkets()]);
  renderMarketEditors(els.adminMarketEditor);
}

async function loadAdminUsers() {
  if (!db) return;
  try {
    const snap = await getDocs(collection(db, "users"));
    cachedAdminUsers = [];
    snap.forEach((d) => cachedAdminUsers.push({ id: d.id, ...d.data() }));
    const roleRank = { admin: 0, officer: 1, farmer: 2 };
    cachedAdminUsers.sort((a, b) => {
      const diff = (roleRank[a.role] ?? 9) - (roleRank[b.role] ?? 9);
      return diff !== 0 ? diff : String(a.name || "").localeCompare(String(b.name || ""));
    });
    renderAdminDashboard();
    const unassignedCount = cachedAdminUsers.filter(
      (u) => u.role === "farmer" && !u.assignedOfficerId
    ).length;
    document.dispatchEvent(
      new CustomEvent("agrishield:role-alerts", {
        detail: { role: "admin", unassignedCount }
      })
    );
  } catch (err) {
    showDashError(mapFirebaseError(err));
  }
}

function renderAdminDashboard() {
  const counts = {
    total: cachedAdminUsers.length,
    farmer: cachedAdminUsers.filter((u) => u.role === "farmer").length,
    officer: cachedAdminUsers.filter((u) => u.role === "officer").length,
    admin: cachedAdminUsers.filter((u) => u.role === "admin").length
  };

  els.adminStats.replaceChildren();
  [
    [t("statTotalUsers"), counts.total],
    [t("statFarmers"), counts.farmer],
    [t("statOfficers"), counts.officer],
    [t("statAdmins"), counts.admin]
  ].forEach(([label, num]) => {
    const box = document.createElement("div");
    box.className = "stat-card";
    const lbl = document.createElement("span");
    lbl.className = "stat-label";
    lbl.textContent = label;
    const val = document.createElement("span");
    val.className = "stat-num";
    val.textContent = String(num);
    box.append(lbl, val);
    els.adminStats.appendChild(box);
  });

  els.adminUsersList.replaceChildren();
  if (!cachedAdminUsers.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = t("noUsersFound");
    els.adminUsersList.appendChild(empty);
    return;
  }

  const officers = cachedAdminUsers.filter((u) => u.role === "officer");

  cachedAdminUsers.forEach((userDoc) => {
    const isSelf = currentUser && userDoc.id === currentUser.uid;
    const card = document.createElement("form");
    card.className = "admin-user-card";

    const head = document.createElement("div");
    head.className = "record-head";
    const info = document.createElement("div");
    const h3 = document.createElement("h3");
    h3.className = "record-title";
    h3.textContent = isSelf ? `${userDoc.name || userDoc.email} ${t("youTag")}` : (userDoc.name || userDoc.email);
    const sub = document.createElement("p");
    sub.className = "record-sub";
    sub.textContent = userDoc.email || "";
    info.append(h3, sub);

    const badge = document.createElement("span");
    badge.className = `role-badge role-${userDoc.role}`;
    badge.textContent = getRoleLabel(userDoc.role);
    head.append(info, badge);
    card.appendChild(head);

    if (!isSelf) {
      const controls = document.createElement("div");
      controls.className = "admin-user-controls";

      const roleField = makeMiniSelectField(t("labelRole"), userDoc.role, [
        ["farmer", t("roleFarmer")],
        ["officer", t("roleOfficer")],
        ["admin", t("roleAdmin")]
      ]);

      const officerOptions = [["", t("unassignedOption")]];
      officers.forEach((o) => officerOptions.push([o.id, o.name || o.email]));
      const assignField = makeMiniSelectField(
        t("labelAssignOfficer"),
        userDoc.assignedOfficerId || "",
        officerOptions
      );

      const syncOfficerVisibility = () => {
        assignField.select.disabled = roleField.select.value !== "farmer";
        if (roleField.select.value !== "farmer") {
          assignField.select.value = "";
        }
      };
      syncOfficerVisibility();
      roleField.select.addEventListener("change", syncOfficerVisibility);

      const saveBtn = document.createElement("button");
      saveBtn.type = "submit";
      saveBtn.className = "btn-primary-sm";
      saveBtn.textContent = t("saveUserBtn");

      controls.append(roleField.wrap, assignField.wrap, saveBtn);
      card.appendChild(controls);

      card.addEventListener("submit", async (e) => {
        e.preventDefault();
        const newRole = roleField.select.value;
        const assignedOfficerId = newRole === "farmer" && assignField.select.value ? assignField.select.value : null;
        saveBtn.disabled = true;
        try {
          await updateDoc(doc(db, "users", userDoc.id), {
            name: userDoc.name || userDoc.email,
            role: newRole,
            assignedOfficerId,
            updatedAt: serverTimestamp()
          });
          showDashFeedback(t("userUpdatedMsg", { name: userDoc.name || userDoc.email }));
          await loadAdminUsers();
        } catch (err) {
          showDashError(mapFirebaseError(err));
        } finally {
          saveBtn.disabled = false;
        }
      });
    }

    els.adminUsersList.appendChild(card);
  });
}

/* ---------------- PROFILE LOADING ---------------- */
async function loadUserProfile(uid) {
  const ref = doc(db, "users", uid);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const snap = await getDoc(ref);
    if (snap.exists()) return snap.data();
    if (!isCreatingProfile) break;
    await new Promise((r) => setTimeout(r, 350));
  }
  return null;
}

/* ---------------- EVENT WIRING ---------------- */
els.tabLogin.addEventListener("click", () => setAuthTab("login"));
els.tabSignup.addEventListener("click", () => setAuthTab("signup"));
els.tabReset.addEventListener("click", () => setAuthTab("reset"));
els.gotoResetBtn.addEventListener("click", () => setAuthTab("reset"));

els.tryGuestBtn.addEventListener("click", openGuestMode);
if (els.loadingBackBtn) {
  els.loadingBackBtn.addEventListener("click", openGuestMode);
}
if (els.authBackBtn) {
  els.authBackBtn.addEventListener("click", openGuestMode);
}
if (els.googleSignInBtn) {
  els.googleSignInBtn.addEventListener("click", async () => {
    clearAuthMessages();
    if (!auth || !db) {
      showAuthError(t("errAuthNotConfigured"));
      return;
    }

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    els.googleSignInBtn.disabled = true;
    userChoseGuest = false;
    isCreatingProfile = true;
    try {
      const cred = await signInWithPopup(auth, provider);
      try {
        await recordUserLogin(cred.user, cred.user.email || "");
      } catch (profileErr) {
        console.warn("Could not save Google user profile:", profileErr);
      }
    } catch (err) {
      showAuthError(mapFirebaseError(err));
    } finally {
      isCreatingProfile = false;
      els.googleSignInBtn.disabled = false;
    }
  });
}
els.guestLoginBtn.addEventListener("click", () => {
  showAuthScreen();
  setAuthTab("login");
});

document.querySelectorAll(".pw-toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = $(btn.getAttribute("data-target"));
    if (!target) return;
    const show = target.type === "password";
    target.type = show ? "text" : "password";
    btn.setAttribute("aria-pressed", String(show));
    btn.textContent = show ? t("hidePassword") : t("showPassword");
  });
});

async function recordUserLogin(user, fallbackEmail) {
  if (!db || !user || !user.uid) return;
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);
  if (snap.exists()) {
    await updateDoc(userRef, {
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return;
  }
  const email = user.email || fallbackEmail || "";
  const rawName = user.displayName || (email ? email.split("@")[0] : "Farmer");
  await setDoc(userRef, {
    uid: user.uid,
    name: rawName.trim().slice(0, 100) || "Farmer",
    email,
    role: "farmer",
    assignedOfficerId: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp()
  });
}

// LOGIN
els.loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthMessages();
  if (!auth) {
    showAuthError(t("errAuthNotConfigured"));
    return;
  }

  const email = $("login-email").value.trim();
  const password = $("login-password").value;
  if (!email || !password) {
    showAuthError(t("errAuthFields"));
    return;
  }

  const btn = $("login-submit-btn");
  btn.disabled = true;
  userChoseGuest = false;
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    try {
      await recordUserLogin(cred.user, email);
    } catch (profileErr) {
      console.warn("Could not update lastLoginAt:", profileErr);
    }
  } catch (err) {
    showAuthError(mapFirebaseError(err));
  } finally {
    btn.disabled = false;
  }
});

// PUBLIC SIGN UP (FARMER ONLY — NEVER STORES PASSWORD)
els.signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthMessages();
  if (!auth || !db) {
    showAuthError(t("errAuthNotConfigured"));
    return;
  }

  const name = $("signup-name").value.trim();
  const email = $("signup-email").value.trim();
  const password = $("signup-password").value;
  const confirm = $("signup-confirm").value;

  if (!name) {
    showAuthError(t("errAuthName"));
    return;
  }
  if (!email || !email.includes("@")) {
    showAuthError(t("errAuthEmail"));
    return;
  }
  if (password.length < 6) {
    showAuthError(t("errAuthPasswordShort"));
    return;
  }
  if (password !== confirm) {
    showAuthError(t("errAuthPasswordMismatch"));
    return;
  }

  const btn = $("signup-submit-btn");
  btn.disabled = true;
  userChoseGuest = false;
  isCreatingProfile = true;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, "users", cred.user.uid), {
      uid: cred.user.uid,
      name,
      email: cred.user.email || email,
      role: "farmer",
      assignedOfficerId: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp()
    });
    showAuthSuccess(t("signupSuccessMsg"));
    $("signup-form").reset();
  } catch (err) {
    showAuthError(mapFirebaseError(err));
  } finally {
    isCreatingProfile = false;
    btn.disabled = false;
  }
});

// FORGOT PASSWORD
els.resetForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthMessages();
  if (!auth) {
    showAuthError(t("errAuthNotConfigured"));
    return;
  }

  const email = $("reset-email").value.trim();
  if (!email || !email.includes("@")) {
    showAuthError(t("errAuthEmail"));
    return;
  }

  const btn = $("reset-submit-btn");
  btn.disabled = true;
  try {
    await sendPasswordResetEmail(auth, email);
    showAuthSuccess(t("resetSentMsg", { email }));
  } catch (err) {
    showAuthError(mapFirebaseError(err));
  } finally {
    btn.disabled = false;
  }
});

// LOGOUT
els.logoutBtn.addEventListener("click", async () => {
  if (!auth) {
    showAuthScreen();
    return;
  }
  try {
    await signOut(auth);
  } catch (err) {
    showDashError(mapFirebaseError(err));
  }
});

// REFRESH BUTTONS
els.refreshHistoryBtn.addEventListener("click", loadFarmerHistory);
els.refreshOfficerBtn.addEventListener("click", loadOfficerData);
els.refreshAdminBtn.addEventListener("click", loadAdminUsers);

// AUTO-SAVE FARMER FORECASTS (never fires in Guest mode)
API.onCalculated((payload) => {
  saveFarmerForecast(payload);
});

// RE-RENDER DYNAMIC LABELS WHEN LANGUAGE SWITCHES
API.onLangChange(() => {
  document.querySelectorAll(".pw-toggle").forEach((btn) => {
    const target = $(btn.getAttribute("data-target"));
    if (target) {
      btn.textContent = target.type === "password" ? t("showPassword") : t("hidePassword");
    }
  });

  if (isGuestMode) {
    renderSessionBar("guest", t("guestBannerTitle"), "");
    return;
  }
  if (!currentProfile) return;

  renderSessionBar(currentProfile.role, currentProfile.name, currentProfile.email);
  if (currentProfile.role === "farmer") {
    renderFarmerHistory();
    const verifiedRecords = cachedHistory.filter((r) => r.verified);
    const latestWithNote = verifiedRecords.find((r) => r.verificationNote);
    document.dispatchEvent(
      new CustomEvent("agrishield:role-alerts", {
        detail: {
          role: "farmer",
          verifiedCount: verifiedRecords.length,
          latestNote: latestWithNote ? latestWithNote.verificationNote : ""
        }
      })
    );
  } else if (currentProfile.role === "officer") {
    renderOfficerFarmers();
    renderMarketEditors(els.officerMarketEditor);
  } else if (currentProfile.role === "admin") {
    renderAdminDashboard();
    const unassignedCount = cachedAdminUsers.filter(
      (u) => u.role === "farmer" && !u.assignedOfficerId
    ).length;
    document.dispatchEvent(
      new CustomEvent("agrishield:role-alerts", {
        detail: { role: "admin", unassignedCount }
      })
    );
    renderMarketEditors(els.adminMarketEditor);
  }
});

/* ---------------- OBSERVE AUTH STATE ---------------- */
if (auth) {
  els.authView.hidden = true;
  els.loading.hidden = false;

  onAuthStateChanged(auth, async (user) => {
    const myVersion = ++authCheckVersion;
    clearDashMessages();
    if (!user) {
      currentUser = null;
      currentProfile = null;
      if (!isGuestMode && !userChoseGuest) {
        showAuthScreen();
      }
      return;
    }

    // If the user explicitly clicked Back/Guest during a slow check, do not override guest mode
    if (isGuestMode && userChoseGuest) {
      return;
    }

    currentUser = user;
    isGuestMode = false;
    userChoseGuest = false;

    try {
      const profile = await loadUserProfile(user.uid);
      if (myVersion !== authCheckVersion || isGuestMode) return;
      if (!profile) {
        showAuthScreen();
        showAuthError(t("errAuthProfileMissing"));
        await signOut(auth);
        return;
      }
      currentProfile = profile;

      if (profile.role === "admin") {
        await openAdminDashboard(profile);
      } else if (profile.role === "officer") {
        await openOfficerDashboard(profile);
      } else {
        await openFarmerDashboard(profile);
      }
    } catch (err) {
      console.error(err);
      if (myVersion !== authCheckVersion || isGuestMode) return;
      showAuthScreen();
      showAuthError(mapFirebaseError(err));
    }
  });
} else {
  showAuthScreen();
}
