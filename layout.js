/* layout.js - المحرك المركزي لموقع صدفة حلوة (تصميم زجاجي حديث + الوضع الليلي + متوافق مع أندرويد وآيفون) */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getDatabase,
  ref,
  set,
  get,
  push,
  update,
  remove,
  onValue,
  onDisconnect
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCNo4LWXNNKewmpa8QA1ExPJQFMSWpFT3Y",
  authDomain: "chat-app-5eaee.firebaseapp.com",
  databaseURL: "https://chat-app-5eaee-default-rtdb.firebaseio.com",
  projectId: "chat-app-5eaee",
  storageBucket: "chat-app-5eaee.appspot.com",
  messagingSenderId: "166176049283",
  appId: "1:166176049283:android:f9c1974d8d40f239db73b6"
};

const SUPABASE_URL = "https://iobdsrydhjjgitjhduhn.supabase.co";
const SUPABASE_KEY = "sb_publishable_B0a3DxPYVxhs6qELZS65wQ_0sv3SBIn";
const SUPABASE_BUCKET = "images";
const ADMIN_UID = "GdIb2SnM1MN8uihnSjh7r6Pf8sx1";
const DARK_STORAGE_KEY = "sodfa_dark";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const SodfaLayout = {
  auth,
  db,
  ADMIN_UID,
  dbRefs: { ref, set, get, push, update, remove, onValue, onDisconnect },
  authHelpers: { sendPasswordResetEmail },
  currentUser: null,
  userProfile: null,
  activePage: "home",
  isRegistering: false,
  onReadyCallback: null,
  deferredInstallPrompt: null,
  _listenersStarted: false,
  _unreadNotifCount: 0,
  _unreadMsgCount: 0,
  _pendingFriendReqCount: 0,
  _pinnedAnnouncementData: null,

  /* ===== منظومة الحسابات الملكية والترقية (5 فئات) ===== */
  VIP_TIERS: {
    bronze:  { key: "bronze",  name: "برونزي", fullName: "الحساب البرونزي",   icon: "🥉", bonusPoints: 0, frameClass: "vip-frame-bronze",  badgeClass: "vip-badge-bronze",  bubbleClass: "vip-bubble-bronze",  photoClass: "vip-photo-bronze",  textClass: "vip-text-bronze" },
    silver:  { key: "silver",  name: "فضي",    fullName: "الحساب الفضي",      icon: "🥈", bonusPoints: 0, frameClass: "vip-frame-silver",  badgeClass: "vip-badge-silver",  bubbleClass: "vip-bubble-silver",  photoClass: "vip-photo-silver",  textClass: "vip-text-silver" },
    gold:    { key: "gold",    name: "ذهبي",   fullName: "الحساب الذهبي",     icon: "🥇", bonusPoints: 0, frameClass: "vip-frame-gold",    badgeClass: "vip-badge-gold",    bubbleClass: "vip-bubble-gold",    photoClass: "vip-photo-gold",    textClass: "vip-text-gold" },
    diamond: { key: "diamond", name: "ماسي",   fullName: "الحساب الماسي",     icon: "💎", bonusPoints: 0, frameClass: "vip-frame-diamond", badgeClass: "vip-badge-diamond", bubbleClass: "vip-bubble-diamond", photoClass: "vip-photo-diamond", textClass: "vip-text-diamond" },
    royal:   { key: "royal",   name: "ملكي",   fullName: "الحساب الملكي VIP", icon: "👑", bonusPoints: 0, frameClass: "vip-frame-royal",   badgeClass: "vip-badge-royal",   bubbleClass: "vip-bubble-royal",   photoClass: "vip-photo-royal",   textClass: "vip-text-royal" }
  },

  VIP_MEDALS: {
    bronze_star:   { label: "وسام البرونز",  icon: "🥉", cls: "medal-bronze" },
    silver_shield: { label: "درع الفضة",     icon: "🥈", cls: "medal-silver" },
    gold_crown:    { label: "تاج الذهب",     icon: "🥇", cls: "medal-gold" },
    diamond_gem:   { label: "جوهرة الماس",   icon: "💎", cls: "medal-diamond" },
    royal_king:    { label: "الوسام الملكي", icon: "👑", cls: "medal-royal" },
    top_active:    { label: "نجم التفاعل",   icon: "🔥", cls: "medal-fire" },
    best_writer:   { label: "قلم مبدع",      icon: "✍️", cls: "medal-gold" },
    old_member:    { label: "عضو عريق",      icon: "🏛️", cls: "medal-silver" },
    vip_heart:     { label: "محبوب الأعضاء", icon: "❤️", cls: "medal-royal" }
  },

  navItems: [
    { key: "home",    label: "الرئيسية",  icon: "fa-house",       url: "index.html" },
    { key: "online",  label: "المتواجدون", icon: "fa-circle-dot",  url: "online.html" },
    { key: "members", label: "المسجلين",  icon: "fa-users",       url: "members.html" },
    { key: "chat",    label: "الدردشة",   icon: "fa-comments",    url: "chat.html" },
    { key: "forums",  label: "المنتديات", icon: "fa-layer-group", url: "forum.html" },
    { key: "friends", label: "الأصدقاء",  icon: "fa-user-group",  url: "user-friends.html" },
    { key: "photos",  label: "الصور",     icon: "fa-images",      url: "upload-photo.html" },
    { key: "vip",     label: "الملكي",    icon: "fa-crown",       url: "vip.html" }
  ],

  escapeHtmlSafe: function (str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  /* ===== الوضع الليلي (Dark Mode) ===== */
  applySavedTheme: function () {
    const isDark = localStorage.getItem(DARK_STORAGE_KEY) === "1";
    document.body.classList.toggle("dark", isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", isDark ? "#172b3c" : "#D6EBF3");
    const themeLabel = document.getElementById("drawerThemeLabel");
    if (themeLabel) themeLabel.innerText = isDark ? "تفعيل المظهر الزجاجي" : "تفعيل الوضع الليلي";
  },

  toggleDarkMode: function () {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem(DARK_STORAGE_KEY, isDark ? "1" : "0");
    this.applySavedTheme();
    this.showToast(isDark ? "تم تفعيل الوضع الليلي 🌙" : "تم تفعيل المظهر الزجاجي ☀️");
  },

  /* ===== دوال الحسابات الملكية ===== */
  getUserVip: function (userObj) {
    if (!userObj || !userObj.vip || typeof userObj.vip !== "object") return null;
    const v = userObj.vip;
    if (!v.active || !v.tier || !this.VIP_TIERS[v.tier]) return null;
    if (v.expiresAt && Number(v.expiresAt) > 0 && Number(v.expiresAt) < Date.now()) return null;
    return v;
  },

  getVipTierInfo: function (userObj) { const v = this.getUserVip(userObj); return v ? this.VIP_TIERS[v.tier] : null; },
  getVipFrameClass: function (userObj) { const t = this.getVipTierInfo(userObj); return t ? t.frameClass : ""; },
  getVipBubbleClass: function (userObj) { const t = this.getVipTierInfo(userObj); return t ? t.bubbleClass : ""; },
  getVipPhotoClass: function (userObj) { const t = this.getVipTierInfo(userObj); return t ? t.photoClass : ""; },
  getVipTextClass: function (userObj) { const t = this.getVipTierInfo(userObj); return t ? t.textClass : ""; },

  renderVipBadge: function (userObj) {
    const t = this.getVipTierInfo(userObj);
    if (!t) return "";
    return `<span class="vip-verified-badge" title="${t.fullName}"><i class="fa-solid fa-check"></i></span>`;
  },

  renderVipCrown: function (userObj) {
    const t = this.getVipTierInfo(userObj);
    if (!t || t.key !== "royal") return "";
    return `<span class="vip-avatar-star" title="حساب ملكي VIP"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><defs><linearGradient id="sodfaStarGold" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" fill="url(#sodfaStarGold)" stroke="#92400e" stroke-width="1.3" stroke-linejoin="round"/></svg></span>`;
  },

  getCustomNameStyle: function (userObj) {
    const v = this.getUserVip(userObj);
    if (v && v.tier === "royal") {
      if (v.customNameColor && /^#[0-9A-Fa-f]{6}$/.test(v.customNameColor)) {
        return `color: ${v.customNameColor} !important; font-weight: 900; animation: sodfaFlameGlow 1.3s ease-in-out infinite alternate;`;
      }
      return "display:inline-block;background:linear-gradient(90deg,#ff2a00 0%,#ff9500 22%,#ffe600 45%,#ff0055 70%,#ff9500 88%,#ff2a00 100%) !important;background-size:240% auto !important;-webkit-background-clip:text !important;background-clip:text !important;-webkit-text-fill-color:transparent !important;color:transparent !important;animation:sodfaFireName 1.6s linear infinite,sodfaFlameGlow 1.1s ease-in-out infinite alternate !important;font-weight:900 !important;";
    }
    if (v && v.customNameColor && /^#[0-9A-Fa-f]{6}$/.test(v.customNameColor)) {
      return `color: ${v.customNameColor} !important; font-weight: 900;`;
    }
    if (v && v.tier === "diamond") return "color: #0284c7 !important; text-shadow: 0 0 8px rgba(56,189,248,0.55); font-weight: 900;";
    if (v && v.tier === "gold") return "color: #b45309 !important; text-shadow: 0 0 6px rgba(245,158,11,0.45); font-weight: 900;";
    return this.getNameColorStyle(userObj ? userObj.points : 0);
  },

  renderUserMedals: function (userObj) {
    const v = this.getUserVip(userObj);
    if (!v || !Array.isArray(v.medals) || !v.medals.length) return "";
    let itemsHtml = "";
    for (let i = 0; i < v.medals.length; i++) {
      const m = this.VIP_MEDALS[v.medals[i]];
      if (!m) continue;
      itemsHtml += `<span class="vip-medal-chip ${m.cls}">${m.icon} ${m.label}</span>`;
    }
    if (!itemsHtml) return "";
    return `<div class="vip-medals-panel"><div class="vip-medals-title"><i class="fa-solid fa-medal"></i> أوسمة وشرف العضو</div><div>${itemsHtml}</div></div>`;
  },

  /* ===== نظام النقاط وأوسمة البرتقال ===== */
  ORANGE_CONFIG: { SLICE_PTS: 250, SLICES_PER_ORANGE: 6, ORANGE_PTS: 1500, ORANGES_PER_TIER: 6, V_TIER_PTS: 9000, VIP_TIER_PTS: 18000 },

  ensureOrangeSvgDefs: function () {
    if (typeof document === "undefined" || !document.body || document.getElementById("sodfa-orange-svg-defs")) return;
    const holder = document.createElement("div");
    holder.id = "sodfa-orange-svg-defs";
    holder.setAttribute("aria-hidden", "true");
    holder.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
    holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" focusable="false"><defs>
      <linearGradient id="odSliceOuter" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#ffb703"/><stop offset="55%" stop-color="#fb8500"/><stop offset="100%" stop-color="#c2410c"/></linearGradient>
      <radialGradient id="odSliceInner" cx="50%" cy="20%" r="80%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="45%" stop-color="#fdba74"/><stop offset="100%" stop-color="#f97316"/></radialGradient>
      <radialGradient id="odFullSphere" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#fef08a"/><stop offset="32%" stop-color="#fb923c"/><stop offset="72%" stop-color="#ea580c"/><stop offset="100%" stop-color="#9a3412"/></radialGradient>
      <radialGradient id="odVSphere" cx="35%" cy="28%" r="72%"><stop offset="0%" stop-color="#fef08a"/><stop offset="30%" stop-color="#ff8c00"/><stop offset="74%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/></radialGradient>
      <radialGradient id="odVipSphere" cx="32%" cy="24%" r="75%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="28%" stop-color="#facc15"/><stop offset="65%" stop-color="#f97316"/><stop offset="100%" stop-color="#9a3412"/></radialGradient>
      <linearGradient id="odVipGoldRim" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fef08a"/><stop offset="38%" stop-color="#f59e0b"/><stop offset="68%" stop-color="#fffbeb"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
      <linearGradient id="odLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#4ade80"/><stop offset="100%" stop-color="#15803d"/></linearGradient>
    </defs></svg>`;
    document.body.appendChild(holder);
  },

  getOrangeLevel: function (points) {
    const cfg = this.ORANGE_CONFIG;
    const pts = Math.max(0, Math.floor(Number(points) || 0));
    const { SLICE_PTS, ORANGE_PTS, V_TIER_PTS, VIP_TIER_PTS, ORANGES_PER_TIER } = cfg;
    const CYCLE_PTS = ORANGE_PTS * ORANGES_PER_TIER;

    if (pts < SLICE_PTS) {
      return { points: pts, stage: "none", stageName: "قبل أول شيف", summaryText: "0 أشياف", fullOranges: 0, extraOranges: 0, slices: 0, vipCycles: 0, isVOrange: false, isVipOrange: false, nextSliceRemaining: SLICE_PTS - pts, nextOrangeRemaining: ORANGE_PTS - pts, nextStageName: "أول شيف برتقال", nextStageRemaining: SLICE_PTS - pts, stageProgressPct: Math.min(100, Math.round((pts / SLICE_PTS) * 100)) };
    }
    if (pts < V_TIER_PTS) {
      const fullOranges = Math.floor(pts / ORANGE_PTS);
      const rem = pts % ORANGE_PTS;
      const slices = Math.floor(rem / SLICE_PTS);
      const parts = [];
      if (fullOranges > 0) parts.push(`${fullOranges} برتقالة`);
      if (slices > 0) parts.push(`${slices} شيف`);
      return { points: pts, stage: "normal", stageName: fullOranges > 0 ? "مرحلة البرتقال الكامل" : "مرحلة الأشياف", summaryText: parts.join(" + ") || "0", fullOranges, extraOranges: 0, slices, vipCycles: 0, isVOrange: false, isVipOrange: false, nextSliceRemaining: SLICE_PTS - (rem % SLICE_PTS), nextOrangeRemaining: ORANGE_PTS - rem, nextStageName: "برتقالة V", nextStageRemaining: V_TIER_PTS - pts, stageProgressPct: Math.min(100, Math.round((pts / V_TIER_PTS) * 100)) };
    }
    if (pts < VIP_TIER_PTS) {
      const afterV = pts - V_TIER_PTS;
      const extraOranges = Math.floor(afterV / ORANGE_PTS);
      const rem = afterV % ORANGE_PTS;
      const slices = Math.floor(rem / SLICE_PTS);
      const parts = ["برتقالة V"];
      if (extraOranges > 0) parts.push(`${extraOranges} برتقالة`);
      if (slices > 0) parts.push(`${slices} شيف`);
      return { points: pts, stage: "v", stageName: "مرحلة برتقالة V", summaryText: parts.join(" + "), fullOranges: 0, extraOranges, slices, vipCycles: 0, isVOrange: true, isVipOrange: false, nextSliceRemaining: SLICE_PTS - (rem % SLICE_PTS), nextOrangeRemaining: ORANGE_PTS - rem, nextStageName: "برتقالة VIP الملكية", nextStageRemaining: VIP_TIER_PTS - pts, stageProgressPct: Math.min(100, Math.round((afterV / CYCLE_PTS) * 100)) };
    }
    return { points: pts, stage: "vip", stageName: "أعلى وسام: برتقالة VIP الملكية 👑", summaryText: "برتقالة VIP (الحد الأقصى)", fullOranges: 0, extraOranges: 0, slices: 0, vipCycles: 1, isVOrange: false, isVipOrange: true, isMaxOrange: true, nextSliceRemaining: 0, nextOrangeRemaining: 0, nextStageName: "وصلت للحد الأقصى 👑", nextStageRemaining: 0, stageProgressPct: 100 };
  },

  isRedName: function (points) { return (Number(points) || 0) >= this.ORANGE_CONFIG.V_TIER_PTS; },

  getNameColorStyle: function (points) {
    const pts = Number(points) || 0;
    if (pts >= 18000) return "background:linear-gradient(90deg,#ff3b00,#ffb700,#e11d48,#ff7b00,#ff3b00);background-size:250% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:sodfaFireName 1.8s linear infinite;filter:drop-shadow(0 0 4px rgba(245,158,11,0.55));font-weight:900;";
    if (pts >= 15000) return "color:#ec4899 !important;text-shadow:0 0 8px rgba(236,72,153,0.35);font-weight:900;";
    if (pts >= 12000) return "color:#059669 !important;text-shadow:0 0 7px rgba(16,185,129,0.35);font-weight:900;";
    if (pts >= 9000) return "color:#e11d48 !important;font-weight:900;";
    return "";
  },

  renderOrangeBadge: function (points) {
    this.ensureOrangeSvgDefs();
    const info = this.getOrangeLevel(points);
    if (info.stage === "none") return "";
    const sliceSvg = `<svg class="orange-badge-svg" viewBox="0 0 24 24" width="14" height="14" title="شيف برتقال"><path d="M2.5 13C2.5 18.4 6.75 22.5 12 22.5C17.25 22.5 21.5 18.4 21.5 13H2.5Z" fill="url(#odSliceOuter)" stroke="#b45309" stroke-width="1.15"/><path d="M4.8 14C5.5 17.8 8.4 20.3 12 20.3C15.6 20.3 18.5 17.8 19.2 14H4.8Z" fill="url(#odSliceInner)"/><line x1="12" y1="13.8" x2="12" y2="20.2" stroke="#fff7ed" stroke-width="1.25" stroke-linecap="round"/><line x1="12" y1="13.8" x2="7.3" y2="18.6" stroke="#fff7ed" stroke-width="1.15" stroke-linecap="round"/><line x1="12" y1="13.8" x2="16.7" y2="18.6" stroke="#fff7ed" stroke-width="1.15" stroke-linecap="round"/></svg>`;
    const fullSvg = `<svg class="orange-badge-svg" viewBox="0 0 24 24" width="15" height="15" title="برتقالة كاملة"><circle cx="12" cy="13.8" r="8.3" fill="url(#odFullSphere)" stroke="#c2410c" stroke-width="1.05"/><ellipse cx="9.2" cy="10.4" rx="2.6" ry="1.5" transform="rotate(-28 9.2 10.4)" fill="#ffffff" opacity="0.58"/><path d="M12.2 5.4C12.3 3.2 14.4 1.6 17 2.2C16.2 4.3 14.4 5.6 12.2 5.4Z" fill="url(#odLeafGrad)" stroke="#166534" stroke-width="0.65"/><path d="M12 5.7V3.5" stroke="#78350f" stroke-width="1.4" stroke-linecap="round"/></svg>`;
    const vSvg = `<svg class="orange-badge-svg orange-v-glow" viewBox="0 0 24 24" width="18" height="18" title="برتقالة V"><circle cx="12" cy="13.8" r="8.8" fill="url(#odVSphere)" stroke="#fde047" stroke-width="1.45"/><path d="M12.2 5C12.3 2.8 14.4 1.3 17.2 1.9C16.3 4 14.5 5.3 12.2 5Z" fill="url(#odLeafGrad)"/><text x="12" y="17.8" text-anchor="middle" fill="#ffffff" stroke="#7f1d1d" stroke-width="0.55" paint-order="stroke" font-size="11.2" font-weight="900" font-family="Arial,sans-serif">V</text></svg>`;
    const vipSvg = `<svg class="orange-badge-svg orange-vip-royal-glow" viewBox="0 0 26 26" width="21" height="21" title="برتقالة VIP الملكية"><circle cx="13" cy="14.5" r="9.6" fill="url(#odVipSphere)" stroke="url(#odVipGoldRim)" stroke-width="1.8"/><path d="M13.2 4.8C13.4 2.5 15.8 1.1 18.8 1.8C17.8 4 15.8 5.2 13.2 4.8Z" fill="url(#odLeafGrad)"/><rect x="4.8" y="11.3" width="16.4" height="7.4" rx="3.5" fill="rgba(124,45,18,0.78)" stroke="#fef08a" stroke-width="0.75"/><text x="13" y="16.9" text-anchor="middle" fill="#fffbeb" font-size="6.1" font-weight="900" font-family="Arial,sans-serif">VIP</text></svg>`;

    let html = `<span class="orange-badges-wrap" title="${info.summaryText} • ${info.points} نقطة">`;
    if (info.isVipOrange) html += vipSvg;
    else if (info.isVOrange) {
      html += vSvg;
      for (let i = 0; i < info.extraOranges; i++) html += fullSvg;
      for (let j = 0; j < info.slices; j++) html += sliceSvg;
    } else {
      for (let i = 0; i < info.fullOranges; i++) html += fullSvg;
      for (let j = 0; j < info.slices; j++) html += sliceSvg;
    }
    return html + `</span>`;
  },

  renderOrangeSummaryBox: function (points) {
    const info = this.getOrangeLevel(points);
    const badgeHtml = this.renderOrangeBadge(info.points);
    const fillCls = info.isVipOrange ? "orange-fill-vip" : (info.isVOrange ? "orange-fill-v" : "orange-fill-normal");
    return `
      <div class="orange-progress-card">
        <div class="orange-prog-head clearfix">
          <span class="orange-prog-stage"><i class="fa-solid fa-award" style="color:#ea580c;margin-left:4px;"></i> ${info.stageName}</span>
          <span class="orange-prog-summary">${info.summaryText}</span>
        </div>
        <div class="orange-prog-showcase">${badgeHtml || `<span style="font-size:11px;color:var(--muted);font-weight:700;">اجمع ${this.ORANGE_CONFIG.SLICE_PTS} نقطة للحصول على أول شيف برتقال 🍊</span>`}</div>
        <div class="orange-prog-track"><div class="orange-prog-fill ${fillCls}" style="width:${info.stageProgressPct}%;"></div></div>
        <div class="orange-prog-foot">${info.isMaxOrange ? `<strong>مبارك! وصلت إلى أعلى وسام: برتقالة VIP الملكية 👑</strong>` : `باقي <strong>${info.nextSliceRemaining}</strong> نقطة للشيف القادم • باقي <strong>${info.nextStageRemaining}</strong> نقطة إلى <strong>${info.nextStageName}</strong>`}</div>
      </div>`;
  },

  /* ===== نظام المستويات (Lv.1 - Lv.100) ===== */
  getLevelInfo: function (points) {
    const pts = Math.max(0, Number(points) || 0);
    let level = 1, levelStartPts = 0, stepPts = 40;
    while (level < 100) {
      stepPts = level < 15 ? (40 + (level - 1) * 20) : (350 + (level - 14) * 65);
      if (pts >= levelStartPts + stepPts) { levelStartPts += stepPts; level++; }
      else break;
    }
    const isMax = level >= 100;
    const nextLevelPts = isMax ? levelStartPts : (levelStartPts + stepPts);
    const remainingPts = isMax ? 0 : Math.max(0, nextLevelPts - pts);
    const progressPct = isMax ? 100 : Math.min(100, Math.max(0, Math.round(((pts - levelStartPts) / stepPts) * 100)));
    let tierClass = "lvl-t1";
    if (level >= 91) tierClass = "lvl-t10";
    else if (level >= 81) tierClass = "lvl-t9";
    else if (level >= 71) tierClass = "lvl-t8";
    else if (level >= 61) tierClass = "lvl-t7";
    else if (level >= 51) tierClass = "lvl-t6";
    else if (level >= 41) tierClass = "lvl-t5";
    else if (level >= 31) tierClass = "lvl-t4";
    else if (level >= 21) tierClass = "lvl-t3";
    else if (level >= 11) tierClass = "lvl-t2";
    return { level, currentPts: pts, levelStartPts, nextLevelPts, remainingPts, progressPct, isMax, tierClass };
  },

  renderLevelBadge: function (points) {
    const info = this.getLevelInfo(points);
    return `<span class="sodfa-lvl-badge ${info.tierClass}" title="المستوى ${info.level}">LV.${info.level}</span>`;
  },

  /* ===== نظام البلاغات المركزي ===== */
  _pendingReport: null,
  openReportModal: function (type, targetId, authorUid, authorName, snippet, linkUrl) {
    if (!this.currentUser) return;
    this._pendingReport = { type: type || "محتوى", targetId: targetId || "", authorUid: authorUid || "", authorName: authorName || "مشترك", snippet: String(snippet || "").substring(0, 140), linkUrl: linkUrl || "index.html" };
    let overlay = document.getElementById("sodfaReportModalOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "sodfaReportModalOverlay";
      overlay.className = "sodfa-report-overlay hidden";
      overlay.onclick = () => SodfaLayout.closeReportModal();
      overlay.innerHTML = `
        <div class="sodfa-report-box" onclick="event.stopPropagation()">
          <div style="background:linear-gradient(145deg,#fb7185 0%,#e11d48 100%);color:#fff;padding:8px 10px;border-radius:8px;font-size:12.5px;font-weight:900;margin-bottom:8px;">
            <i class="fa-solid fa-flag"></i> إبلاغ الإدارة عن محتوى مخالف
          </div>
          <div id="sodfaReportSummary" style="font-size:11px;color:var(--muted);background:var(--glass);border-radius:8px;padding:7px;margin:6px 0;border-right:3px solid #e11d48;"></div>
          <select id="sodfaReportReasonSelect" class="glass-input" style="font-size:12px;">
            <option value="إساءة أدب أو ألفاظ نابية">إساءة أدب أو ألفاظ نابية</option>
            <option value="صورة غير لائقة أو مخالفة">صورة غير لائقة أو مخالفة</option>
            <option value="إزعاج أو مضايقة الأعضاء">إزعاج أو مضايقة الأعضاء</option>
            <option value="إعلان مزعج أو روابط مشبوهة">إعلان مزعج أو روابط مشبوهة</option>
            <option value="سبب آخر">سبب آخر</option>
          </select>
          <textarea id="sodfaReportDetails" class="glass-textarea" style="min-height:56px;font-size:12px;" placeholder="تفاصيل إضافية (اختياري)..."></textarea>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
            <button type="button" id="sodfaReportSubmitBtn" class="btn-3d btn-danger" style="margin:0;" onclick="SodfaLayout.submitReportNow()"><i class="fa-solid fa-paper-plane"></i> إرسال</button>
            <button type="button" class="btn-3d btn-soft" style="margin:0;" onclick="SodfaLayout.closeReportModal()">إلغاء</button>
          </div>
        </div>`;
      document.body.appendChild(overlay);
    }
    const sumEl = document.getElementById("sodfaReportSummary");
    if (sumEl) sumEl.innerHTML = `<strong>البلاغ عن (${this.escapeHtmlSafe(this._pendingReport.type)})</strong> بواسطة: ${this.escapeHtmlSafe(this._pendingReport.authorName)}<div style="margin-top:3px;color:var(--text);">${this.escapeHtmlSafe(this._pendingReport.snippet || "محتوى مصور")}</div>`;
    const detEl = document.getElementById("sodfaReportDetails");
    if (detEl) detEl.value = "";
    overlay.classList.remove("hidden");
  },

  closeReportModal: function () {
    const overlay = document.getElementById("sodfaReportModalOverlay");
    if (overlay) overlay.classList.add("hidden");
    this._pendingReport = null;
  },

  submitReportNow: async function () {
    if (!this._pendingReport || !this.currentUser) return;
    const reasonSel = document.getElementById("sodfaReportReasonSelect");
    const detailsEl = document.getElementById("sodfaReportDetails");
    const btn = document.getElementById("sodfaReportSubmitBtn");
    const reason = reasonSel ? reasonSel.value : "محتوى مخالف";
    const details = detailsEl ? detailsEl.value.trim() : "";
    const fullReason = details ? `${reason} - ${details}` : reason;
    if (btn) btn.disabled = true;
    try {
      const repRef = push(ref(db, "reports"));
      await set(repRef, {
        id: repRef.key, ...this._pendingReport, reason: fullReason,
        reporterUid: this.currentUser.uid,
        reporterName: (this.userProfile && this.userProfile.name) ? this.userProfile.name : "مشترك",
        timestamp: Date.now()
      });
      if (this.currentUser.uid !== ADMIN_UID) {
        await this.sendNotification(ADMIN_UID, "system", `بلاغ جديد (${this._pendingReport.type}) من ${this.userProfile ? this.userProfile.name : "عضو"}: ${reason}`, "admin.html");
      }
      this.showToast("تم إرسال البلاغ للإدارة بنجاح ✓");
      this.closeReportModal();
    } catch (e) {
      this.showToast("تعذر إرسال البلاغ: " + e.message);
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  addPoints: async function (amount) {
    if (!this.currentUser || !amount) return;
    const uid = this.currentUser.uid;
    try {
      const ptsRef = ref(db, `users/${uid}/points`);
      const snap = await get(ptsRef);
      const updated = (snap.exists() ? (Number(snap.val()) || 0) : 0) + Number(amount);
      await set(ptsRef, updated);
      if (this.userProfile) this.userProfile.points = updated;
    } catch (e) { console.error("Add points error:", e); }
  },

  blockUser: async function (targetUid, targetName) {
    if (!this.currentUser || !targetUid || targetUid === this.currentUser.uid) return false;
    if (targetUid === ADMIN_UID) { this.showToast("لا يمكن حظر مدير الموقع"); return false; }
    if (!confirm(`هل تريد حظر (${targetName || "هذا العضو"}) ومنعه من مراسلتك؟`)) return false;
    await set(ref(db, `blocks/${this.currentUser.uid}/${targetUid}`), true);
    this.showToast(`تم حظر (${targetName || "العضو"}) ✓`);
    return true;
  },

  unblockUser: async function (targetUid, targetName) {
    if (!this.currentUser || !targetUid) return false;
    await remove(ref(db, `blocks/${this.currentUser.uid}/${targetUid}`));
    this.showToast(`تم فك الحظر عن (${targetName || "العضو"}) ✓`);
    return true;
  },

  setupPwaApp: function () {
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
    if (!document.getElementById("sodfa-manifest-link")) {
      const mLink = document.createElement("link");
      mLink.id = "sodfa-manifest-link"; mLink.rel = "manifest"; mLink.href = "manifest.json";
      document.head.appendChild(mLink);
    }
    if (!document.querySelector('meta[name="theme-color"]')) {
      const tMeta = document.createElement("meta");
      tMeta.name = "theme-color"; tMeta.content = "#D6EBF3";
      document.head.appendChild(tMeta);
    }
    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
      const aMeta = document.createElement("meta");
      aMeta.name = "apple-mobile-web-app-capable"; aMeta.content = "yes";
      document.head.appendChild(aMeta);
    }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      SodfaLayout.deferredInstallPrompt = e;
      const installBtn = document.getElementById("pwaInstallDrawerBtn");
      if (installBtn) installBtn.classList.remove("hidden");
    });
  },

  triggerPwaInstall: async function () {
    if (!SodfaLayout.deferredInstallPrompt) {
      SodfaLayout.showToast("للتثبيت: اضغط على قائمة المتصفح ثم (إضافة إلى الشاشة الرئيسية)");
      return;
    }
    SodfaLayout.deferredInstallPrompt.prompt();
    const choice = await SodfaLayout.deferredInstallPrompt.userChoice;
    if (choice && choice.outcome === "accepted") SodfaLayout.showToast("تم تثبيت تطبيق صدفة حلوة ✓");
    SodfaLayout.deferredInstallPrompt = null;
  },

  showToast: function (msg) {
    let toast = document.getElementById("sodfaGlobalToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "sodfaGlobalToast";
      toast.className = "sodfa-app-toast hidden";
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="fa-solid fa-circle-info" style="margin-left:5px;"></i> ${SodfaLayout.escapeHtmlSafe(msg)}`;
    toast.classList.remove("hidden");
    clearTimeout(window._sodfaToastTimer);
    window._sodfaToastTimer = setTimeout(() => toast.classList.add("hidden"), 2600);
  },

  showSplash: function () {
    if (document.getElementById("sodfaAppSplash")) return;
    const splash = document.createElement("div");
    splash.id = "sodfaAppSplash";
    splash.className = "sodfa-splash-screen";
    splash.innerHTML = `<div class="sodfa-splash-card"><div class="sodfa-splash-logo"><i class="fa-solid fa-clover"></i></div><div class="sodfa-splash-title">صدفة حلوة</div><div class="sodfa-splash-sub">جاري تجهيز التطبيق...</div></div>`;
    document.body.appendChild(splash);
  },

  hideSplash: function () {
    const splash = document.getElementById("sodfaAppSplash");
    if (splash) {
      splash.style.opacity = "0";
      setTimeout(() => { if (splash && splash.parentNode) splash.remove(); }, 250);
    }
  },

  injectStyles: function () {
    this.setupPwaApp();
    if (!document.getElementById("fa-library")) {
      const fa = document.createElement("link");
      fa.id = "fa-library"; fa.rel = "stylesheet";
      fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css";
      document.head.appendChild(fa);
    }
    if (!document.getElementById("sodfa-tajawal-font")) {
      const gFont = document.createElement("link");
      gFont.id = "sodfa-tajawal-font"; gFont.rel = "stylesheet";
      gFont.href = "https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap";
      document.head.appendChild(gFont);
    }

    if (!document.getElementById("sodfa-core-style")) {
      const style = document.createElement("style");
      style.id = "sodfa-core-style";
      style.textContent = `
        :root {
          --turquoise: #447F98;
          --slate: #629BB5;
          --platinum: #DADEE1;
          --glacier: #B9DBE1;
          --ice: #D6EBF3;
          --bg: #D6EBF3;
          --card: rgba(185, 219, 225, 0.64);
          --glass: rgba(214, 235, 243, 0.88);
          --text: #1c3542;
          --muted: #436271;
          --accent: #629BB5;
          --accent-dark: #447F98;
          --border: rgba(255, 255, 255, 0.92);
          --gloss: linear-gradient(180deg, rgba(255,255,255,.6) 0%, rgba(255,255,255,.12) 45%, rgba(255,255,255,0) 46%);
          --shadow: 0 10px 22px rgba(68, 127, 152, .16), 0 2px 6px rgba(28, 53, 66, .07), inset 0 1px 1px rgba(255,255,255,.92);
          --btn-3d: linear-gradient(180deg, #B9DBE1 0%, #629BB5 52%, #447F98 100%);
          --btn-shadow: 0 5px 12px rgba(68, 127, 152, .32), inset 0 1px 1px rgba(255,255,255,.88);
          --vip-grad: linear-gradient(135deg, #ffbe55 0%, #ff7b00 55%, #c94c00 100%);
        }

        body.dark {
          --bg: #172b3c;
          --card: rgba(35, 57, 76, 0.92);
          --glass: rgba(31, 52, 70, 0.92);
          --text: #e7f4ff;
          --muted: #a4b9c9;
          --accent: #269bdc;
          --accent-dark: #67c8ff;
          --border: rgba(255, 255, 255, 0.14);
          --gloss: linear-gradient(180deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,.03) 45%, rgba(255,255,255,0) 46%);
          --shadow: 0 10px 24px rgba(0, 0, 0, .42), inset 0 1px 1px rgba(255,255,255,.15);
          --btn-3d: linear-gradient(180deg, #7ad9ff 0%, #1689d4 54%, #085f9e 100%);
          --btn-shadow: 0 5px 14px rgba(0, 0, 0, .45), inset 0 1px 1px rgba(255,255,255,.75);
        }

        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }

        body {
          margin: 0;
          padding: 6px 8px calc(74px + env(safe-area-inset-bottom, 0px)) 8px;
          font-family: 'Tajawal', sans-serif !important;
          font-size: 13px;
          background:
            radial-gradient(at 12% 6%, #B9DBE1 0, transparent 44%),
            radial-gradient(at 88% 34%, #DADEE1 0, transparent 46%),
            radial-gradient(at 50% 95%, #B9DBE1 0, transparent 50%),
            var(--ice);
          color: var(--text);
          min-height: 100vh;
          text-align: right;
          transition: background .25s ease, color .25s ease;
        }

        body.dark {
          background:
            radial-gradient(at 12% 6%, #22425c 0, transparent 40%),
            radial-gradient(at 88% 36%, #1a354b 0, transparent 44%),
            radial-gradient(at 50% 95%, #122331 0, transparent 50%),
            var(--bg);
        }

        button, input, textarea, select { font-family: 'Tajawal', sans-serif !important; }
        button, a { -webkit-user-select: none; user-select: none; }

        .site-wrapper { max-width: 540px; margin: 0 auto; }
        .clearfix::after { content: ""; display: table; clear: both; }
        .hidden { display: none !important; }

        /* ===== الهيدر العلوي المثبت ===== */
        .sodfa-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 11px;
          margin: 2px 0 10px;
          background: var(--glass);
          border: 1px solid var(--border);
          border-radius: 11px;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: var(--shadow);
          position: sticky;
          top: 6px;
          z-index: 40;
          overflow: hidden;
        }
        .sodfa-header::before { content: ""; position: absolute; inset: 0; background: var(--gloss); pointer-events: none; }

        .sodfa-brand { display: flex; align-items: center; gap: 8px; text-decoration: none; position: relative; z-index: 1; min-width: 0; }
        .sodfa-brand-icon {
          width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center;
          color: #fff; font-size: 16px; background: var(--btn-3d); box-shadow: var(--btn-shadow);
          border: 1px solid var(--border); flex-shrink: 0;
        }
        .sodfa-brand-text h2 { margin: 0; font-size: 15px; font-weight: 900; line-height: 1.1; color: var(--turquoise); }
        body.dark .sodfa-brand-text h2 { color: var(--text); }
        .sodfa-brand-text small { display: block; font-size: 9px; color: var(--muted); letter-spacing: .5px; margin-top: 1px; font-weight: 700; }

        .sodfa-actions { display: flex; align-items: center; gap: 5px; position: relative; z-index: 1; }
        .sodfa-icon-btn {
          width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center;
          color: var(--turquoise); background: linear-gradient(180deg, #D6EBF3, #DADEE1);
          border: 1px solid var(--border); font-size: 14px; position: relative; text-decoration: none;
          box-shadow: 0 4px 10px rgba(68, 127, 152, .16), inset 0 1px 1px #fff; cursor: pointer;
          transition: transform .14s ease;
        }
        .sodfa-icon-btn:active { transform: translateY(1.5px); }
        body.dark .sodfa-icon-btn {
          color: #79ceff; background: linear-gradient(180deg, rgba(58,90,118,.95), rgba(30,50,68,.95));
          box-shadow: 0 4px 10px rgba(0,0,0,.35), inset 0 1px 1px rgba(255,255,255,.18);
        }
        .sodfa-badge {
          position: absolute; top: -4px; left: -4px; min-width: 16px; height: 16px; padding: 0 4px;
          border-radius: 999px; background: linear-gradient(180deg, #ff8524, #d65400); color: #fff;
          font-size: 9px; font-weight: 900; display: flex; align-items: center; justify-content: center;
          border: 1.5px solid #fff; box-shadow: 0 2px 6px rgba(214,84,0,.45);
        }
        .sodfa-badge.is-zero { display: none; }
        .sodfa-badge.badge-green { background: linear-gradient(135deg, #34d399, #059669); }

        /* ===== القائمة الجانبية ===== */
        .drawer-overlay {
          position: fixed; inset: 0; z-index: 1000;
          background: rgba(28, 53, 66, .45); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
          opacity: 0; visibility: hidden; transition: all .25s ease;
        }
        body.dark .drawer-overlay { background: rgba(12, 29, 43, .65); }
        .drawer-overlay.open { opacity: 1; visibility: visible; }

        .drawer-sidebar {
          position: fixed; top: 0; right: 0; bottom: 0; width: min(275px, 84%);
          padding: 14px 12px calc(20px + env(safe-area-inset-bottom, 0px));
          background: linear-gradient(180deg, #D6EBF3, #DADEE1);
          border-left: 1px solid var(--border); box-shadow: -10px 0 26px rgba(28, 53, 66, .22);
          transform: translateX(100%); transition: transform .26s ease; overflow-y: auto; z-index: 1001;
        }
        body.dark .drawer-sidebar { background: linear-gradient(180deg, #243f57, #192f42); }
        .drawer-overlay.open .drawer-sidebar { transform: translateX(0); }

        .side-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--border); }
        .side-user-box { display: flex; align-items: center; gap: 8px; min-width: 0; }
        .side-avatar { width: 38px; height: 38px; border-radius: 9px; object-fit: cover; border: 2px solid var(--turquoise); flex-shrink: 0; }
        .side-close {
          width: 30px; height: 30px; display: grid; place-items: center; border-radius: 8px;
          color: var(--turquoise); background: linear-gradient(180deg, #D6EBF3, #B9DBE1);
          border: 1px solid var(--border); cursor: pointer;
        }
        body.dark .side-close { background: var(--bg); color: var(--text); }

        .drawer-item {
          width: 100%; padding: 8px 10px; text-align: right; border-radius: 9px;
          background: linear-gradient(180deg, #D6EBF3, #B9DBE1); border: 1px solid var(--border);
          font-size: 12px; font-weight: 800; margin-bottom: 6px;
          display: flex; align-items: center; gap: 9px; color: var(--text); text-decoration: none;
          cursor: pointer; transition: transform .14s ease;
        }
        .drawer-item i { width: 18px; text-align: center; color: var(--turquoise); font-size: 13px; }
        .drawer-item:active { transform: translateY(1.5px); }
        body.dark .drawer-item { background: linear-gradient(180deg, rgba(54,84,110,.7), rgba(31,52,70,.8)); border-color: rgba(255,255,255,.12); }
        body.dark .drawer-item i { color: #79ceff; }

        .drawer-item.active { background: var(--btn-3d); color: #fff; box-shadow: var(--btn-shadow); }
        .drawer-item.active i { color: #fff; }
        .drawer-item.admin-only { background: linear-gradient(135deg, #0ea5e9, #2563eb); color: #fff; border: 0; }
        .drawer-item.admin-only i { color: #fff; }
        .drawer-item.vip-drawer-btn { background: var(--vip-grad); color: #fff; border: 1px solid rgba(255,255,255,.55); }
        .drawer-item.vip-drawer-btn i { color: #fff; }
        .drawer-item.logout-btn { color: #e11d48; margin-top: 8px; }
        .drawer-item.logout-btn i { color: #e11d48; }

        /* ===== الشريط السفلي الثابت (متوافق مع الآيفون والأندرويد) ===== */
        .mobile-bottom-bar {
          display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px;
          position: fixed; bottom: 0; left: 0; right: 0; z-index: 999;
          max-width: 540px; margin: 0 auto;
          padding: 6px 6px calc(8px + env(safe-area-inset-bottom, 0px));
          background: var(--glass); backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px);
          border: 1px solid var(--border); border-bottom: 0; border-radius: 12px 12px 0 0;
          box-shadow: 0 -8px 22px rgba(68, 127, 152, .2), inset 0 1px 1px rgba(255,255,255,.85);
        }
        .bottom-tab-item {
          color: var(--turquoise); text-align: center; font-size: 10px; font-weight: 800;
          border-radius: 9px; padding: 5px 2px; text-decoration: none; display: block;
          transition: transform .14s ease;
        }
        body.dark .bottom-tab-item { color: var(--text); }
        .bottom-tab-item:active { transform: translateY(1.5px); }
        .bottom-tab-item i { display: block; font-size: 15px; margin-bottom: 2px; }
        .bottom-tab-item.active {
          color: #fff; background: var(--btn-3d); box-shadow: var(--btn-shadow);
          border: 1px solid var(--border);
        }

        /* ===== البطاقات والأزرار والحقول الموحدة لباقي الصفحات ===== */
        .glass-box {
          background: var(--card); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
          border-radius: 11px; padding: 10px; margin: 8px 0;
          border: 1px solid var(--border); box-shadow: var(--shadow);
        }

        .glass-input, .glass-textarea {
          display: block; width: 100%; padding: 9px 10px; margin: 5px 0;
          border-radius: 9px; border: 1px solid var(--border);
          background: rgba(214, 235, 243, 0.9); color: var(--text);
          font-size: 13px; font-weight: 600; text-align: right; outline: none;
        }
        body.dark .glass-input, body.dark .glass-textarea { background: var(--bg); color: var(--text); border-color: var(--border); }
        .glass-textarea { min-height: 75px; resize: vertical; }

        .input-group-table {
          display: table; width: 100%; margin: 5px 0;
          background: rgba(214, 235, 243, 0.9); border: 1px solid var(--border); border-radius: 9px;
        }
        body.dark .input-group-table { background: var(--bg); }
        .input-icon-cell { display: table-cell; width: 36px; text-align: center; vertical-align: middle; color: var(--turquoise); font-size: 13px; border-left: 1px solid var(--border); }
        .input-field-cell { display: table-cell; vertical-align: middle; }
        .clean-input { width: 100%; border: 0; background: transparent; padding: 8px 9px; font-size: 13px; color: var(--text); text-align: right; outline: none; }

        .btn-3d {
          display: inline-flex; align-items: center; justify-content: center; gap: 5px;
          background: var(--btn-3d); color: #fff; border: 1px solid var(--border);
          border-radius: 9px; padding: 7px 12px; margin: 3px; font-size: 11.5px; font-weight: 800;
          cursor: pointer; text-decoration: none; box-shadow: var(--btn-shadow);
          transition: transform .14s ease;
        }
        .btn-3d:active { transform: translateY(1.5px); }
        .btn-full { display: flex; width: 100%; margin: 6px 0; padding: 9px 8px; font-size: 12.5px; }
        .btn-soft { background: linear-gradient(180deg, #D6EBF3, #DADEE1); color: var(--turquoise); box-shadow: 0 4px 10px rgba(68,127,152,.15); }
        body.dark .btn-soft { background: linear-gradient(180deg, #2c4c68, #192f42); color: var(--text); }
        .btn-emerald { background: linear-gradient(145deg, #34d399, #059669); color: #fff; }
        .btn-amber { background: linear-gradient(145deg, #fbbf24, #d97706); color: #fff; }
        .btn-danger { background: linear-gradient(145deg, #fb7185, #e11d48); color: #fff; }

        .rank-badge {
          display: inline-block; background: rgba(68,127,152,0.14); color: var(--turquoise);
          border: 1px solid rgba(68,127,152,0.25); border-radius: 6px; padding: 1px 6px;
          margin: 0 3px; font-size: 9.5px; font-weight: 800;
        }
        body.dark .rank-badge { color: #79ceff; background: rgba(121,206,255,0.12); }

        .status-banner {
          background: var(--glass); color: var(--turquoise); border: 1px solid var(--border);
          border-radius: 9px; padding: 9px; margin: 6px 0; font-size: 11.5px; text-align: center; font-weight: 800;
        }
        body.dark .status-banner { color: var(--text); }

        .section-heading {
          display: block; font-size: 13px; font-weight: 900; color: var(--turquoise);
          padding: 5px 2px; margin: 2px 0 6px; border-bottom: 1px dashed rgba(68,127,152,0.28);
        }
        body.dark .section-heading { color: var(--text); }
        .section-heading i { margin-left: 5px; }

        .site-pinned-banner {
          background: var(--btn-3d); color: #fff; border: 1px solid var(--border);
          border-radius: 10px; padding: 8px 10px; margin: 6px 0; font-size: 11.5px; font-weight: 800;
          box-shadow: var(--btn-shadow); text-align: right; line-height: 1.5;
        }
        .site-pinned-badge { display: inline-block; background: rgba(255,255,255,0.22); color: #fff; border-radius: 6px; padding: 1px 7px; font-size: 9.5px; margin-left: 5px; }

        .footer-box { text-align: center; font-size: 10.5px; font-weight: 700; color: var(--muted); padding: 8px; }

        /* ===== Toast & Splash ===== */
        .sodfa-app-toast {
          position: fixed; bottom: calc(74px + env(safe-area-inset-bottom, 0px)); left: 50%; transform: translateX(-50%);
          background: linear-gradient(180deg, var(--slate), var(--turquoise)); color: #fff;
          border: 1px solid rgba(255,255,255,.55); border-radius: 999px; padding: 8px 16px;
          font-size: 11.5px; font-weight: 800; z-index: 99998; box-shadow: 0 8px 20px rgba(28,53,66,.3);
          max-width: 90%; text-align: center; white-space: nowrap;
        }
        .sodfa-splash-screen {
          position: fixed; inset: 0; background: var(--bg); z-index: 99999;
          display: grid; place-items: center; transition: opacity .25s ease;
        }
        .sodfa-splash-card {
          background: var(--glass); border: 1px solid var(--border); border-radius: 14px;
          padding: 20px 28px; text-align: center; box-shadow: var(--shadow);
        }
        .sodfa-splash-logo {
          width: 48px; height: 48px; margin: 0 auto 8px; border-radius: 12px; display: grid; place-items: center;
          background: var(--btn-3d); color: #fff; font-size: 22px; box-shadow: var(--btn-shadow);
        }
        .sodfa-splash-title { font-size: 16px; font-weight: 900; color: var(--turquoise); }
        body.dark .sodfa-splash-title { color: var(--text); }
        .sodfa-splash-sub { font-size: 11px; font-weight: 700; color: var(--muted); margin-top: 3px; }

        /* ===== الأوسمة والمستويات والـ VIP ===== */
        .orange-badges-wrap { display: inline-flex; align-items: center; vertical-align: middle; margin: 0 2px; gap: 1px; }
        .orange-badge-svg { display: inline-block; vertical-align: middle; }
        .orange-v-glow { filter: drop-shadow(0 2px 4px rgba(225,29,72,0.45)); }
        .orange-vip-royal-glow { filter: drop-shadow(0 0 5px rgba(245,158,11,0.75)); }

        .orange-progress-card {
          background: var(--glass); border: 1px solid var(--border); border-right: 3px solid #f97316;
          border-radius: 9px; padding: 8px; margin: 6px 0; text-align: right;
        }
        .orange-prog-head { font-size: 11px; font-weight: 900; margin-bottom: 5px; }
        .orange-prog-stage { float: right; color: #ea580c; }
        .orange-prog-summary { float: left; background: rgba(249,115,22,0.14); color: #c2410c; border-radius: 6px; padding: 1px 6px; font-size: 9.5px; }
        .orange-prog-showcase { background: rgba(255,255,255,0.65); border-radius: 7px; padding: 6px; margin: 5px 0; text-align: center; }
        body.dark .orange-prog-showcase { background: rgba(0,0,0,0.2); }
        .orange-prog-track { width: 100%; height: 7px; background: rgba(253,186,116,0.35); border-radius: 99px; overflow: hidden; }
        .orange-prog-fill { height: 100%; border-radius: 99px; transition: width .4s ease; }
        .orange-fill-normal { background: linear-gradient(90deg,#fbbf24,#f97316); }
        .orange-fill-v { background: linear-gradient(90deg,#fb923c,#e11d48); }
        .orange-fill-vip { background: linear-gradient(90deg,#fde047,#f97316,#be123c); }
        .orange-prog-foot { font-size: 10px; font-weight: 700; color: var(--muted); margin-top: 5px; text-align: center; }

        .sodfa-lvl-badge {
          position: absolute; top: 3px; left: 3px; z-index: 6; padding: 1px 4px; border-radius: 4px;
          font-size: 6.5px; font-weight: 900; line-height: 1.15; color: #fff; border: 1px solid rgba(255,255,255,.85);
          box-shadow: 0 1px 4px rgba(0,0,0,0.3); pointer-events: none; letter-spacing: .1px;
        }
        .sodfa-lvl-badge.lvl-t1 { background: linear-gradient(135deg,#38bdf8,#0284c7); }
        .sodfa-lvl-badge.lvl-t2 { background: linear-gradient(135deg,#34d399,#059669); }
        .sodfa-lvl-badge.lvl-t3 { background: linear-gradient(135deg,#a78bfa,#7c3aed); }
        .sodfa-lvl-badge.lvl-t4 { background: linear-gradient(135deg,#f472b6,#db2777); }
        .sodfa-lvl-badge.lvl-t5 { background: linear-gradient(135deg,#fbbf24,#d97706); }
        .sodfa-lvl-badge.lvl-t6 { background: linear-gradient(135deg,#2dd4bf,#0d9488); }
        .sodfa-lvl-badge.lvl-t7 { background: linear-gradient(135deg,#818cf8,#4f46e5); }
        .sodfa-lvl-badge.lvl-t8 { background: linear-gradient(135deg,#fb7185,#e11d48); }
        .sodfa-lvl-badge.lvl-t9 { background: linear-gradient(135deg,#f59e0b,#92400e); }
        .sodfa-lvl-badge.lvl-t10 { background: linear-gradient(90deg,#ff3b00,#ffb700,#ff0040,#ff3b00); background-size: 220% auto; animation: sodfaFireName 2s linear infinite; }

        @keyframes sodfaFireName { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        @keyframes sodfaFlameGlow { 0% { filter: drop-shadow(0 0 3px rgba(255,102,0,.7)); } 100% { filter: drop-shadow(0 0 6px rgba(255,45,0,.95)); } }

        .vip-frame-bronze  { background: linear-gradient(135deg,#f59e0b,#92400e) !important; }
        .vip-frame-silver  { background: linear-gradient(135deg,#f1f5f9,#64748b) !important; }
        .vip-frame-gold    { background: linear-gradient(135deg,#fef08a,#ca8a04) !important; }
        .vip-frame-diamond { background: linear-gradient(135deg,#7dd3fc,#2563eb,#a855f7) !important; }
        .vip-frame-royal   { background: linear-gradient(135deg,#fde047,#e11d48,#7c3aed) !important; }

        .vip-avatar-star {
          position: absolute; bottom: 3px; right: 3px; z-index: 9;
          display: inline-flex; align-items: center; justify-content: center;
          width: 12px; height: 12px; line-height: 1; pointer-events: none;
          filter: drop-shadow(0 1px 2px rgba(0, 0, 0, .85)) drop-shadow(0 0 4px rgba(250, 204, 21, .9));
        }
        .vip-verified-badge {
          display: inline-flex; align-items: center; justify-content: center;
          vertical-align: middle; width: 15px; height: 15px; border-radius: 50%;
          background: linear-gradient(135deg, #38bdf8 0%, #0284c7 100%) !important;
          color: #ffffff !important; -webkit-text-fill-color: #ffffff !important;
          font-size: 8.5px; margin: 0 3px;
          border: 1px solid rgba(255,255,255,.9);
          box-shadow: 0 2px 6px rgba(2, 132, 199, .38);
        }
        .vip-verified-badge i {
          color: #ffffff !important; -webkit-text-fill-color: #ffffff !important;
        }
        .vip-name-badge { display: inline-block; vertical-align: middle; border-radius: 5px; padding: 1px 5px; margin: 0 2px; font-size: 9px; font-weight: 900; border: 1px solid rgba(255,255,255,.6); }
        .vip-badge-bronze  { background: linear-gradient(135deg,#d97706,#92400e); color: #fff; }
        .vip-badge-silver  { background: linear-gradient(135deg,#94a3b8,#475569); color: #fff; }
        .vip-badge-gold    { background: linear-gradient(135deg,#fde047,#ca8a04); color: #1e293b; }
        .vip-badge-diamond { background: linear-gradient(135deg,#38bdf8,#1d4ed8); color: #fff; }
        .vip-badge-royal   { background: var(--vip-grad); color: #fff; }

        .vip-bubble-bronze  { border-right: 3.5px solid #b45309 !important; }
        .vip-bubble-silver  { border-right: 3.5px solid #64748b !important; }
        .vip-bubble-gold    { border-right: 3.5px solid #d97706 !important; }
        .vip-bubble-diamond { border-right: 3.5px solid #0284c7 !important; }
        .vip-bubble-royal   { border-right: 3.5px solid #ea580c !important; }

        .vip-medals-panel { background: var(--glass); border: 1px solid rgba(245,158,11,0.4); border-radius: 9px; padding: 8px; margin: 6px 0; text-align: center; }
        .vip-medals-title { font-size: 11px; font-weight: 900; color: #d97706; margin-bottom: 5px; }
        .vip-medal-chip { display: inline-block; border-radius: 6px; padding: 3px 7px; margin: 2px; font-size: 10px; font-weight: 800; color: #fff; }
        .medal-bronze { background: linear-gradient(135deg,#d97706,#92400e); }
        .medal-silver { background: linear-gradient(135deg,#94a3b8,#475569); }
        .medal-gold   { background: linear-gradient(135deg,#f59e0b,#b45309); }
        .medal-diamond{ background: linear-gradient(135deg,#38bdf8,#1d4ed8); }
        .medal-royal  { background: var(--vip-grad); }
        .medal-fire   { background: linear-gradient(135deg,#f97316,#dc2626); }

        .sodfa-report-overlay { position: fixed; inset: 0; background: rgba(28,53,66,.52); backdrop-filter: blur(5px); z-index: 99995; }
        .sodfa-report-box {
          position: fixed; left: 50%; top: 50%; transform: translate(-50%,-50%);
          width: 92%; max-width: 350px; background: var(--glass); border: 1px solid var(--border);
          border-radius: 12px; padding: 12px; box-shadow: var(--shadow); text-align: right; z-index: 99996;
        }

        /* ===== طبقة توافق شاملة للهواتف والأجهزة اللوحية ===== */
        html { min-height: 100%; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
        *, *::before, *::after { box-sizing: border-box; }
        body { min-height: 100vh; min-height: 100svh; overflow-x: clip; }
        .site-wrapper { width: 100%; max-width: 540px; min-width: 0; }
        img, video, canvas, iframe { max-width: 100%; }
        img { height: auto; }
        button, input, select, textarea { max-width: 100%; }
        input, select, textarea { scroll-margin-bottom: 100px; }
        button, a, [role="button"] { touch-action: manipulation; }
        .mobile-bottom-bar { width: min(100%, 540px); padding-left: max(6px, env(safe-area-inset-left)); padding-right: max(6px, env(safe-area-inset-right)); }
        .drawer-sidebar { padding-top: max(14px, env(safe-area-inset-top)); }
        .sodfa-header { padding-left: max(8px, env(safe-area-inset-left)); padding-right: max(8px, env(safe-area-inset-right)); }
        table { max-width: 100%; }
        pre, code { overflow-wrap: anywhere; }
        .glass-input, .glass-textarea, input, select, textarea { min-width: 0; }
        @media (max-width: 430px) {
          body { padding-left: max(6px, env(safe-area-inset-left)); padding-right: max(6px, env(safe-area-inset-right)); }
          .site-wrapper { width: 100%; }
          .admin-stats-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
          .tier-tabs { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 3px; }
          .tier-tab { min-width: 0; padding-left: 1px; padding-right: 1px; font-size: 10px; overflow-wrap: anywhere; }
          .prof-stats-bar { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .prof-tabs { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .sodfa-header { gap: 5px; }
          .sodfa-brand { gap: 5px; }
          .sodfa-brand-text h2 { font-size: clamp(12px, 3.7vw, 15px); }
          .sodfa-actions { gap: 3px; }
          .sodfa-icon-btn { width: 32px; height: 32px; }
          .mobile-bottom-bar { gap: 2px; }
          .bottom-tab-item { font-size: clamp(8px, 2.5vw, 10px); padding-left: 1px; padding-right: 1px; }
        }
        @media (max-width: 360px) {
          body { padding-left: 5px; padding-right: 5px; padding-bottom: calc(70px + env(safe-area-inset-bottom, 0px)); }
          .admin-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .m-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .prof-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .prof-stats-bar { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 6px; }
          .tier-tabs { grid-template-columns: repeat(3, minmax(0, 1fr)); }
          .sodfa-brand-text small { font-size: 8px; }
          .sodfa-icon-btn { width: 29px; height: 30px; }
          .bottom-tab-item i { font-size: 14px; }
        }
        @media (max-width: 320px) {
          .sodfa-header { padding: 6px; }
          .sodfa-brand-icon { width: 30px; height: 30px; }
          .sodfa-brand-text h2 { font-size: 12px; }
          .sodfa-actions { gap: 2px; }
          .sodfa-icon-btn { width: 27px; height: 29px; font-size: 12px; }
          .bottom-tab-item { font-size: 8px; }
          .bottom-tab-item i { font-size: 13px; }
        }
        @media (orientation: landscape) and (max-height: 500px) {
          body { padding-bottom: calc(64px + env(safe-area-inset-bottom, 0px)); }
          .drawer-sidebar { overflow-y: auto; overscroll-behavior: contain; }
        }
        @media (hover: none) and (pointer: coarse) {
          button, .bottom-tab-item, .drawer-item, .sodfa-icon-btn { -webkit-tap-highlight-color: transparent; }
        }
        @supports (height: 100dvh) { body { min-height: 100dvh; } }
        @supports (overflow: clip) { body { overflow-x: clip; } }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
        }
      `;
      document.head.appendChild(style);
    }

    this.ensureOrangeSvgDefs();
    this.applySavedTheme();
  },

  isAdmin: function () { return !!(this.currentUser && this.currentUser.uid === ADMIN_UID); },
  isStaff: function () {
    if (this.isAdmin()) return true;
    const r = (this.userProfile && this.userProfile.rank) ? String(this.userProfile.rank).trim() : "";
    return ["المدير", "مدير الموقع", "أداري", "أدارية", "مشرف", "مشرفة"].includes(r);
  },

  formatTime: function (timestamp) {
    if (!timestamp) return "الآن";
    return new Date(timestamp).toLocaleString("ar-IQ", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" });
  },

  sendWelcomeMessageFromAdmin: async function (newUserUid, newUserName) {
    if (!newUserUid || newUserUid === ADMIN_UID) return;
    try {
      let managerAvatar = "male.jpg";
      const adminSnap = await get(ref(db, "users/" + ADMIN_UID));
      if (adminSnap.exists() && adminSnap.val().avatar) managerAvatar = adminSnap.val().avatar;
      const roomId = [ADMIN_UID, newUserUid].sort().join("_");
      const msgRef = push(ref(db, "privateMessages/" + roomId));
      await set(msgRef, {
        id: msgRef.key, senderUid: ADMIN_UID, senderName: "Manager", senderAvatar: managerAvatar, receiverUid: newUserUid,
        text: `أهلاً وسهلاً بك يا ${newUserName} في موقع صدفة حلوة 🌹\nنتمنى لك أوقاتاً ممتعة وتواصلاً جميلاً مع الأصدقاء.`,
        read: false, timestamp: Date.now()
      });
    } catch (e) {}
  },

  syncUserEverywhere: async function (uid, newName, newAvatar, extraUserFields) {
    const updates = {};
    updates[`users/${uid}/name`] = newName;
    updates[`users/${uid}/avatar`] = newAvatar;
    if (extraUserFields) Object.keys(extraUserFields).forEach((k) => { updates[`users/${uid}/${k}`] = extraUserFields[k]; });
    const onlineSnap = await get(ref(db, `online/${uid}`));
    if (onlineSnap.exists()) { updates[`online/${uid}/name`] = newName; updates[`online/${uid}/avatar`] = newAvatar; }
    await update(ref(db), updates);
  },

  syncUserRankEverywhere: async function (uid, newRank) {
    const updates = {};
    updates[`users/${uid}/rank`] = newRank;
    const onlineSnap = await get(ref(db, `online/${uid}`));
    if (onlineSnap.exists()) updates[`online/${uid}/rank`] = newRank;
    await update(ref(db), updates);
  },

  updateHeaderBadgesUI: function () {
    const setBadge = (id, count, isGreen) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerText = count > 99 ? "99+" : count;
      el.classList.toggle("is-zero", count <= 0);
      if (isGreen) el.classList.toggle("badge-green", count > 0);
    };
    setBadge("msgCountBadge", this._unreadMsgCount, false);
    setBadge("notifCountBadge", this._unreadNotifCount, false);
    setBadge("friendReqCountBadge", this._pendingFriendReqCount, true);

    const host = document.getElementById("sitePinnedAnnouncementHost");
    if (host) {
      const data = this._pinnedAnnouncementData;
      if (!data || !data.active || !data.text) {
        host.classList.add("hidden"); host.innerHTML = "";
      } else {
        host.classList.remove("hidden");
        host.innerHTML = `<div class="site-pinned-banner"><span class="site-pinned-badge"><i class="fa-solid fa-thumbtack"></i> إعلان</span><span>${SodfaLayout.escapeHtmlSafe(data.text)}</span></div>`;
      }
    }
  },

  renderHeader: function (pageType) {
    const headerTarget = document.getElementById("layout-header");
    if (!headerTarget) return;

    if (pageType === "auth") {
      headerTarget.innerHTML = `
        <header class="sodfa-header" style="justify-content:center;padding:12px;">
          <div class="sodfa-brand">
            <div class="sodfa-brand-icon"><i class="fa-solid fa-clover"></i></div>
            <div class="sodfa-brand-text"><h2>صدفة حلوة</h2><small>SODFA COMMUNITY</small></div>
          </div>
        </header>`;
      return;
    }

    const userName = this.escapeHtmlSafe(this.userProfile ? this.userProfile.name : "مشترك");
    const userRank = this.escapeHtmlSafe(this.isAdmin() ? ((this.userProfile && this.userProfile.rank) || "مدير الموقع") : ((this.userProfile && this.userProfile.rank) || "عضو"));
    const userAvatar = (this.userProfile && this.userProfile.avatar) ? this.userProfile.avatar : "male.jpg";
    const isDark = document.body.classList.contains("dark");

    headerTarget.innerHTML = `
      <header class="sodfa-header">
        <a href="index.html" class="sodfa-brand">
          <div class="sodfa-brand-icon"><i class="fa-solid fa-clover"></i></div>
          <div class="sodfa-brand-text">
            <h2>صدفة حلوة</h2>
            <small>SODFA COMMUNITY</small>
          </div>
        </a>
        <div class="sodfa-actions">
          <a href="user-friends.html?tab=requests" class="sodfa-icon-btn" title="طلبات الصداقة">
            <i class="fa-solid fa-user-plus"></i>
            <span class="sodfa-badge is-zero" id="friendReqCountBadge">0</span>
          </a>
          <a href="messages.html" class="sodfa-icon-btn" title="الرسائل الخاصة">
            <i class="fa-regular fa-envelope"></i>
            <span class="sodfa-badge is-zero" id="msgCountBadge">0</span>
          </a>
          <a href="notifications.html" class="sodfa-icon-btn" title="الإشعارات">
            <i class="fa-regular fa-bell"></i>
            <span class="sodfa-badge is-zero" id="notifCountBadge">0</span>
          </a>
          <button type="button" class="sodfa-icon-btn" id="drawerToggleBtn" title="القائمة">
            <i class="fa-solid fa-bars-staggered"></i>
          </button>
        </div>
      </header>

      <div id="sitePinnedAnnouncementHost" class="hidden"></div>

      <div class="drawer-overlay" id="sideDrawerOverlay">
        <aside class="drawer-sidebar">
          <div class="side-head">
            <div class="side-user-box">
              <img src="${userAvatar}" class="side-avatar" alt="avatar">
              <div style="min-width:0;">
                <strong style="font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${userName}</strong>
                <span style="font-size:10px;color:var(--muted);font-weight:800;">${userRank}</span>
              </div>
            </div>
            <button type="button" class="side-close" id="drawerCloseBtn" title="إغلاق"><i class="fa-solid fa-xmark"></i></button>
          </div>

          ${this.isAdmin() ? `<a href="admin.html" class="drawer-item admin-only ${this.activePage === 'admin' ? 'active' : ''}"><i class="fa-solid fa-shield-halved"></i> لوحة الإدارة الخاصة</a>` : ''}
          <a href="vip.html" class="drawer-item vip-drawer-btn ${this.activePage === 'vip' ? 'active' : ''}"><i class="fa-solid fa-crown"></i> الحسابات الملكية والترقية</a>
          <a href="index.html" class="drawer-item ${this.activePage === 'home' ? 'active' : ''}"><i class="fa-solid fa-house"></i> الرئيسية</a>
          <a href="profile.html" class="drawer-item ${this.activePage === 'profile' ? 'active' : ''}"><i class="fa-solid fa-user"></i> الملف الشخصي</a>
          <a href="edit-profile.html" class="drawer-item"><i class="fa-solid fa-user-pen"></i> تعديل الملف الشخصي</a>
          <a href="online.html" class="drawer-item ${this.activePage === 'online' ? 'active' : ''}"><i class="fa-solid fa-circle-dot"></i> المتواجدون الآن</a>
          <a href="members.html" class="drawer-item ${this.activePage === 'members' ? 'active' : ''}"><i class="fa-solid fa-users"></i> جميع المسجلين</a>
          <a href="chat.html" class="drawer-item ${this.activePage === 'chat' ? 'active' : ''}"><i class="fa-solid fa-comments"></i> غرفة الدردشة العامة</a>
          <a href="messages.html" class="drawer-item ${this.activePage === 'messages' ? 'active' : ''}"><i class="fa-solid fa-envelope"></i> الرسائل الخاصة</a>
          <a href="forum.html" class="drawer-item ${this.activePage === 'forums' || this.activePage === 'forum' ? 'active' : ''}"><i class="fa-solid fa-layer-group"></i> منتدى صدفة حلوة</a>
          <a href="user-friends.html" class="drawer-item ${this.activePage === 'friends' ? 'active' : ''}"><i class="fa-solid fa-user-group"></i> أصدقائي وطلبات الصداقة</a>
          <a href="user-photos.html" class="drawer-item"><i class="fa-solid fa-images"></i> ألبوم صوري</a>
          <a href="upload-photo.html" class="drawer-item ${this.activePage === 'photos' ? 'active' : ''}"><i class="fa-solid fa-cloud-arrow-up"></i> معرض وتنزيل الصور</a>
          <a href="photos.html" class="drawer-item"><i class="fa-solid fa-camera"></i> رفع صورة جديدة</a>
          <a href="notifications.html" class="drawer-item ${this.activePage === 'notifications' ? 'active' : ''}"><i class="fa-solid fa-bell"></i> الإشعارات</a>

          <button type="button" class="drawer-item ${this.deferredInstallPrompt ? '' : 'hidden'}" id="pwaInstallDrawerBtn" onclick="SodfaLayout.triggerPwaInstall()">
            <i class="fa-solid fa-mobile-screen-button"></i> تثبيت تطبيق صدفة حلوة
          </button>

          <button type="button" class="drawer-item" onclick="SodfaLayout.toggleDarkMode()">
            <i class="fa-solid fa-circle-half-stroke"></i> <span id="drawerThemeLabel">${isDark ? 'تفعيل المظهر الزجاجي' : 'تفعيل الوضع الليلي'}</span>
          </button>

          <button type="button" class="drawer-item logout-btn" id="drawerLogoutBtn">
            <i class="fa-solid fa-right-from-bracket"></i> تسجيل الخروج
          </button>
        </aside>
      </div>
    `;

    const overlay = document.getElementById("sideDrawerOverlay");
    const toggleBtn = document.getElementById("drawerToggleBtn");
    const closeBtn = document.getElementById("drawerCloseBtn");
    const logoutBtn = document.getElementById("drawerLogoutBtn");

    if (toggleBtn && overlay) toggleBtn.onclick = () => overlay.classList.add("open");
    if (closeBtn && overlay) closeBtn.onclick = () => overlay.classList.remove("open");
    if (overlay) overlay.onclick = (e) => { if (e.target === overlay) overlay.classList.remove("open"); };
    if (logoutBtn) logoutBtn.onclick = () => { if (confirm("هل تريد تسجيل الخروج؟")) this.logout(); };

    this.updateHeaderBadgesUI();

    if (this.currentUser && !this._listenersStarted) {
      this._listenersStarted = true;
      this.listenToUnreadNotifications();
      this.listenToUnreadMessages();
      this.listenToFriendRequests();
      this.listenToPinnedAnnouncement();
    }
  },

  renderFooter: function () {
    const footerTarget = document.getElementById("layout-footer");
    if (!footerTarget) return;
    footerTarget.innerHTML = `<div class="glass-box footer-box">جميع الحقوق محفوظة لموقع صدفة حلوة <i class="fa-regular fa-copyright"></i> 2026</div>`;
  },

  renderBottomBar: function () {
    const existing = document.getElementById("mobileBottomNavBar");
    if (existing) existing.remove();
    const bottomBar = document.createElement("nav");
    bottomBar.id = "mobileBottomNavBar";
    bottomBar.className = "mobile-bottom-bar";

    const tabs = [
      { key: "home",    label: "الرئيسية", icon: "fa-house",       url: "index.html" },
      { key: "chat",    label: "الدردشة",  icon: "fa-comments",    url: "chat.html" },
      { key: "forums",  label: "المنتدى",  icon: "fa-layer-group", url: "forum.html" },
      { key: "friends", label: "الأصدقاء", icon: "fa-user-group",  url: "user-friends.html" },
      { key: "profile", label: "حسابي",    icon: "fa-user",        url: "profile.html" }
    ];

    bottomBar.innerHTML = tabs.map((t) => `
      <a href="${t.url}" class="bottom-tab-item ${this.activePage === t.key ? "active" : ""}">
        <i class="fa-solid ${t.icon}"></i>
        <span>${t.label}</span>
      </a>`).join("");
    document.body.appendChild(bottomBar);
  },

  uploadToImgBB: async function (file) {
    if (!file) throw new Error("لم يتم اختيار ملف");
    const extMatch = (file.name || "").match(/\.([a-zA-Z0-9]+)$/);
    let ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
    if (!["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) {
      ext = file.type === "image/png" ? "png" : (file.type === "image/gif" ? "gif" : (file.type === "image/webp" ? "webp" : "jpg"));
    }
    const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${ext}`;
    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${uniqueName}`, {
      method: "POST",
      headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}`, "Content-Type": file.type || "image/jpeg" },
      body: file
    });
    if (!response.ok) throw new Error("فشل رفع الصورة");
    return `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/${uniqueName}`;
  },

  sendNotification: async function (targetUid, type, text, linkUrl) {
    if (!targetUid || !this.currentUser || targetUid === this.currentUser.uid || type === "message") return;
    let icon = "fa-bell", color = "#447F98";
    if (type === "like") { icon = "fa-heart"; color = "#e11d48"; }
    else if (type === "comment" || type === "reply") { icon = "fa-comment"; color = "#447F98"; }
    else if (type === "friend") { icon = "fa-user-plus"; color = "#10b981"; }
    else if (type === "system") { icon = "fa-award"; color = "#f59e0b"; }
    const notifRef = push(ref(db, "notifications/" + targetUid));
    await set(notifRef, { id: notifRef.key, icon, color, text, linkUrl: linkUrl || "index.html", read: false, timestamp: Date.now() });
  },

  listenToPinnedAnnouncement: function () {
    if (!this.currentUser) return;
    onValue(ref(db, "siteSettings/announcement"), (snap) => {
      this._pinnedAnnouncementData = snap.exists() ? snap.val() : null;
      this.updateHeaderBadgesUI();
    });
  },

  listenToFriendRequests: function () {
    if (!this.currentUser) return;
    onValue(ref(db, "friends/" + this.currentUser.uid), (snap) => {
      let pending = 0;
      if (snap.exists()) snap.forEach((c) => { const v = c.val(); if (v && v.status === "pending_received") pending++; });
      this._pendingFriendReqCount = pending;
      this.updateHeaderBadgesUI();
    });
  },

  listenToUnreadNotifications: function () {
    if (!this.currentUser) return;
    onValue(ref(db, "notifications/" + this.currentUser.uid), (snap) => {
      let unread = 0;
      if (snap.exists()) snap.forEach((c) => { const v = c.val(); if (v && !v.read) unread++; });
      this._unreadNotifCount = unread;
      this.updateHeaderBadgesUI();
    });
  },

  listenToUnreadMessages: function () {
    if (!this.currentUser) return;
    const myUid = this.currentUser.uid;
    onValue(ref(db, "privateMessages"), (snap) => {
      let unreadMsgs = 0;
      if (snap.exists()) {
        snap.forEach((room) => {
          if ((room.key || "").split("_").includes(myUid)) {
            room.forEach((mChild) => { const m = mChild.val(); if (m && m.senderUid !== myUid && !m.read) unreadMsgs++; });
          }
        });
      }
      this._unreadMsgCount = unreadMsgs;
      this.updateHeaderBadgesUI();
    });
  },

  register: async function (name, email, password, gender, avatarFile) {
    this.isRegistering = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      let avatarUrl = gender === "أنثى" ? "female.jpg" : "male.jpg";
      if (avatarFile) avatarUrl = await this.uploadToImgBB(avatarFile);
      const profileData = {
        uid: cred.user.uid, name, email, gender: gender || "ذكر", avatar: avatarUrl, coverUrl: "",
        bio: "مرحباً بكم في ملفي الشخصي على موقع صدفة حلوة", city: "العراق",
        rank: cred.user.uid === ADMIN_UID ? "مدير الموقع" : "عضو جديد", points: 0, banned: false, createdAt: Date.now()
      };
      await set(ref(db, "users/" + cred.user.uid), profileData);
      await this.sendWelcomeMessageFromAdmin(cred.user.uid, name);
      this.isRegistering = false;
      window.location.replace("index.html");
    } catch (err) { this.isRegistering = false; throw err; }
  },

  login: async function (email, password) {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.replace("index.html");
  },

  loginWithGoogle: async function () {
    this.isRegistering = true;
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(auth, provider);
      const user = cred.user;
      const userRef = ref(db, "users/" + user.uid);
      const snap = await get(userRef);
      if (!snap.exists()) {
        const newName = user.displayName || user.email.split("@")[0];
        await set(userRef, {
          uid: user.uid, name: newName, email: user.email, gender: "ذكر", avatar: user.photoURL || "male.jpg",
          coverUrl: "", bio: "مرحباً بكم في ملفي الشخصي على موقع صدفة حلوة", city: "العراق",
          rank: user.uid === ADMIN_UID ? "مدير الموقع" : "عضو جديد", points: 0, banned: false, createdAt: Date.now()
        });
        await this.sendWelcomeMessageFromAdmin(user.uid, newName);
      }
      this.isRegistering = false;
      window.location.replace("index.html");
    } catch (err) { this.isRegistering = false; throw err; }
  },

  logout: async function () {
    if (this.currentUser) await remove(ref(db, "online/" + this.currentUser.uid));
    await signOut(auth);
    window.location.replace("sign-in.html");
  },

  init: function (options) {
    const pageType = (options && options.pageType) ? options.pageType : "app";
    this.activePage = (options && options.activePage) ? options.activePage : "home";
    this.onReadyCallback = (options && options.onReady) ? options.onReady : null;

    this.injectStyles();
    if (pageType === "app") this.showSplash();
    this.renderHeader(pageType);
    this.renderFooter();
    if (pageType === "app") this.renderBottomBar();

    onAuthStateChanged(auth, async (user) => {
      if (this.isRegistering) return;
      if (user) {
        if (pageType === "auth") { window.location.replace("index.html"); return; }
        this.currentUser = user;
        const snap = await get(ref(db, "users/" + user.uid));
        if (snap.exists()) {
          this.userProfile = snap.val();
          if (user.uid === ADMIN_UID && !this.userProfile.rank) {
            this.userProfile.rank = "مدير الموقع";
            await update(ref(db, "users/" + user.uid), { rank: "مدير الموقع" });
          }
        } else {
          const newName = user.displayName || user.email.split("@")[0];
          this.userProfile = {
            uid: user.uid, name: newName, email: user.email, gender: "ذكر", avatar: user.photoURL || "male.jpg",
            coverUrl: "", bio: "مرحباً بكم في ملفي الشخصي", city: "العراق",
            rank: user.uid === ADMIN_UID ? "مدير الموقع" : "عضو جديد", points: 0, banned: false
          };
          await set(ref(db, "users/" + user.uid), this.userProfile);
          await this.sendWelcomeMessageFromAdmin(user.uid, newName);
        }

        if (this.userProfile.banned && user.uid !== ADMIN_UID) {
          alert("تم حظر هذا الحساب من قبل إدارة الموقع.");
          await this.logout();
          return;
        }

        const onlineRef = ref(db, "online/" + user.uid);
        await set(onlineRef, { uid: user.uid, name: this.userProfile.name, avatar: this.userProfile.avatar, rank: this.userProfile.rank || "عضو", lastSeen: Date.now() });
        onDisconnect(onlineRef).remove();

        onValue(ref(db, "users/" + user.uid), async (liveSnap) => {
          if (!liveSnap.exists() && user.uid !== ADMIN_UID) { alert("تم حذف هذا الحساب من قبل إدارة الموقع."); await this.logout(); return; }
          if (liveSnap.exists()) {
            const updatedProfile = liveSnap.val();
            if (updatedProfile.banned && user.uid !== ADMIN_UID) { alert("تم حظر هذا الحساب من قبل إدارة الموقع."); await this.logout(); return; }
            const changed = JSON.stringify(this.userProfile) !== JSON.stringify(updatedProfile);
            this.userProfile = updatedProfile;
            if (changed) this.renderHeader("app");
          }
        });

        this.renderHeader("app");
        this.renderBottomBar();
        this.hideSplash();
        if (this.onReadyCallback) this.onReadyCallback(this.userProfile);
      } else {
        if (pageType === "app") window.location.replace("sign-in.html");
      }
    });
  }
};

window.SodfaLayout = SodfaLayout;
export default SodfaLayout;
