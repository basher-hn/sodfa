/* layout.js - المحرك المركزي لموقع صدفة حلوة */
/* ستايل Glass 3D الزجاجي اللامع الموحد + منظومة الحسابات الملكية (5 فئات) */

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
const PALETTE_STORAGE_KEY = "sodfa_seven_colors_map_v1";

const DEFAULT_SEVEN_COLORS = [
  "#09A8EC",
  "#8A8EA9",
  "#C1E0C8",
  "#DEE9DF",
  "#E3EBFA",
  "#909CF9",
  "#71ADB7"
];

const EXTRA_NEW_COLORS = [
  "#09A8EC", "#3498DB", "#2980B9", "#0F172A", "#0D9488", "#14B8A6",
  "#059669", "#10B981", "#71ADB7", "#8A8EA9", "#909CF9", "#7C3AED",
  "#9333EA", "#E11D48", "#EC4899", "#D97706", "#F59E0B", "#EA580C",
  "#C1E0C8", "#DEE9DF", "#EEF2F7", "#F1F5F9", "#64748B", "#2C3E50"
];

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
  selectedOldColor: DEFAULT_SEVEN_COLORS[0],
  selectedNewColor: "#0284C7",
  deferredInstallPrompt: null,
  _listenersStarted: false,
  _unreadNotifCount: 0,
  _unreadMsgCount: 0,
  _pendingFriendReqCount: 0,
  _pinnedAnnouncementData: null,

  /* ===== منظومة الحسابات الملكية والترقية (5 فئات) ===== */
  VIP_TIERS: {
    bronze: {
      key: "bronze",
      name: "برونزي",
      fullName: "الحساب البرونزي",
      icon: "🥉",
      bonusPoints: 0,
      frameClass: "vip-frame-bronze",
      badgeClass: "vip-badge-bronze",
      bubbleClass: "vip-bubble-bronze",
      photoClass: "vip-photo-bronze",
      textClass: "vip-text-bronze"
    },
    silver: {
      key: "silver",
      name: "فضي",
      fullName: "الحساب الفضي",
      icon: "🥈",
      bonusPoints: 0,
      frameClass: "vip-frame-silver",
      badgeClass: "vip-badge-silver",
      bubbleClass: "vip-bubble-silver",
      photoClass: "vip-photo-silver",
      textClass: "vip-text-silver"
    },
    gold: {
      key: "gold",
      name: "ذهبي",
      fullName: "الحساب الذهبي",
      icon: "🥇",
      bonusPoints: 0,
      frameClass: "vip-frame-gold",
      badgeClass: "vip-badge-gold",
      bubbleClass: "vip-bubble-gold",
      photoClass: "vip-photo-gold",
      textClass: "vip-text-gold"
    },
    diamond: {
      key: "diamond",
      name: "ماسي",
      fullName: "الحساب الماسي",
      icon: "💎",
      bonusPoints: 0,
      frameClass: "vip-frame-diamond",
      badgeClass: "vip-badge-diamond",
      bubbleClass: "vip-bubble-diamond",
      photoClass: "vip-photo-diamond",
      textClass: "vip-text-diamond"
    },
    royal: {
      key: "royal",
      name: "VIP",
      fullName: "الحساب الملكي VIP",
      icon: "",
      bonusPoints: 0,
      frameClass: "vip-frame-royal",
      badgeClass: "vip-badge-royal",
      bubbleClass: "vip-bubble-royal",
      photoClass: "vip-photo-royal",
      textClass: "vip-text-royal"
    }
  },

  VIP_MEDALS: {
    bronze_star:   { label: "وسام البرونز",   icon: "🥉", cls: "medal-bronze" },
    silver_shield: { label: "درع الفضة",      icon: "🥈", cls: "medal-silver" },
    gold_crown:    { label: "تاج الذهب",      icon: "🥇", cls: "medal-gold" },
    diamond_gem:   { label: "جوهرة الماس",    icon: "💎", cls: "medal-diamond" },
    royal_king:    { label: "الوسام الملكي",  icon: "👑", cls: "medal-royal" },
    top_active:    { label: "نجم التفاعل",    icon: "🔥", cls: "medal-fire" },
    best_writer:   { label: "قلم مبدع",       icon: "✍️", cls: "medal-gold" },
    old_member:    { label: "عضو عريق",       icon: "🏛️", cls: "medal-silver" },
    vip_heart:     { label: "محبوب الأعضاء",  icon: "❤️", cls: "medal-royal" }
  },

  navItems: [
    { key: "home", label: "الرئيسية", icon: "fa-house", url: "index.html" },
    { key: "online", label: "المتواجدون", icon: "fa-circle-dot", url: "online.html" },
    { key: "members", label: "المسجلين", icon: "fa-users", url: "members.html" },
    { key: "chat", label: "الدردشة", icon: "fa-comments", url: "chat.html" },
    { key: "forums", label: "المنتديات", icon: "fa-newspaper", url: "forum.html" },
    { key: "friends", label: "الأصدقاء", icon: "fa-user-group", url: "user-friends.html" },
    { key: "photos", label: "الصور", icon: "fa-images", url: "upload-photo.html" },
    { key: "vip", label: "الملكي", icon: "fa-crown", url: "vip.html" }
  ],

  escapeHtmlSafe: function (str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  /* ===== دوال الحسابات الملكية والرتب الـ 5 ===== */
  getUserVip: function (userObj) {
    if (!userObj || !userObj.vip || typeof userObj.vip !== "object") return null;
    const v = userObj.vip;
    if (!v.active || !v.tier || !this.VIP_TIERS[v.tier]) return null;
    if (v.expiresAt && Number(v.expiresAt) > 0 && Number(v.expiresAt) < Date.now()) {
      return null;
    }
    return v;
  },

  getVipTierInfo: function (userObj) {
    const v = this.getUserVip(userObj);
    return v ? this.VIP_TIERS[v.tier] : null;
  },

  getVipFrameClass: function (userObj) {
    const t = this.getVipTierInfo(userObj);
    return t ? t.frameClass : "";
  },

  getVipBubbleClass: function (userObj) {
    const t = this.getVipTierInfo(userObj);
    return t ? t.bubbleClass : "";
  },

  getVipPhotoClass: function (userObj) {
    const t = this.getVipTierInfo(userObj);
    return t ? t.photoClass : "";
  },

  getVipTextClass: function (userObj) {
    const t = this.getVipTierInfo(userObj);
    return t ? t.textClass : "";
  },

  renderVipBadge: function (userObj) {
    const t = this.getVipTierInfo(userObj);
    if (!t) return "";
    const labelText = t.icon ? `${t.icon} ${t.name}` : t.name;
    return `<span class="vip-name-badge ${t.badgeClass}" title="${t.fullName}">${labelText}</span>`;
  },

  renderVipCrown: function (userObj) {
    const t = this.getVipTierInfo(userObj);
    if (!t || t.key !== "royal") return "";
    return `<span class="vip-avatar-crown" title="حساب ملكي VIP">👑</span>`;
  },

  getCustomNameStyle: function (userObj) {
    const v = this.getUserVip(userObj);
    if (v && v.tier === "royal") {
      if (v.customNameColor && /^#[0-9A-Fa-f]{6}$/.test(v.customNameColor)) {
        return `color: ${v.customNameColor} !important; font-weight: 900; animation: sodfaFlameGlow 1.3s ease-in-out infinite alternate;`;
      }
      return "display: inline-block; background: linear-gradient(90deg, #ff2a00 0%, #ff9500 22%, #ffe600 45%, #ff0055 70%, #ff9500 88%, #ff2a00 100%) !important; background-size: 240% auto !important; -webkit-background-clip: text !important; background-clip: text !important; -webkit-text-fill-color: transparent !important; color: transparent !important; animation: sodfaFireName 1.6s linear infinite, sodfaFlameGlow 1.1s ease-in-out infinite alternate !important; font-weight: 900 !important;";
    }
    if (v && v.customNameColor && /^#[0-9A-Fa-f]{6}$/.test(v.customNameColor)) {
      return `color: ${v.customNameColor} !important; font-weight: 900;`;
    }
    if (v && v.tier === "diamond") {
      return "color: #0284c7 !important; text-shadow: 0 0 8px rgba(56, 189, 248, 0.55); font-weight: 900;";
    }
    if (v && v.tier === "gold") {
      return "color: #b45309 !important; text-shadow: 0 0 6px rgba(245, 158, 11, 0.45); font-weight: 900;";
    }
    return this.getNameColorStyle(userObj ? userObj.points : 0);
  },

  renderUserMedals: function (userObj) {
    const v = this.getUserVip(userObj);
    if (!v || !Array.isArray(v.medals) || !v.medals.length) return "";
    let itemsHtml = "";
    for (let i = 0; i < v.medals.length; i++) {
      const mKey = v.medals[i];
      const m = this.VIP_MEDALS[mKey];
      if (!m) continue;
      itemsHtml += `<span class="vip-medal-chip ${m.cls}">${m.icon} ${m.label}</span>`;
    }
    if (!itemsHtml) return "";
    return `
      <div class="vip-medals-panel">
        <div class="vip-medals-title"><i class="fa-solid fa-medal"></i> أوسمة وشرف العضو</div>
        <div>${itemsHtml}</div>
      </div>
    `;
  },

  /* ===== نظام النقاط وأوسمة البرتقال المتطور (دقيق ومتكامل للجوال) ===== */
  ORANGE_CONFIG: {
    SLICE_PTS: 250,
    SLICES_PER_ORANGE: 6,
    ORANGE_PTS: 1500,
    ORANGES_PER_TIER: 6,
    V_TIER_PTS: 9000,
    VIP_TIER_PTS: 18000
  },

  ensureOrangeSvgDefs: function () {
    if (typeof document === "undefined" || !document.body) return;
    if (document.getElementById("sodfa-orange-svg-defs")) return;
    const svgNS = "http://www.w3.org/2000/svg";
    const holder = document.createElement("div");
    holder.id = "sodfa-orange-svg-defs";
    holder.setAttribute("aria-hidden", "true");
    holder.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
    holder.innerHTML = `
      <svg xmlns="${svgNS}" width="0" height="0" focusable="false">
        <defs>
          <linearGradient id="odSliceOuter" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffb703"/>
            <stop offset="55%" stop-color="#fb8500"/>
            <stop offset="100%" stop-color="#c2410c"/>
          </linearGradient>
          <radialGradient id="odSliceInner" cx="50%" cy="20%" r="80%">
            <stop offset="0%" stop-color="#fffbeb"/>
            <stop offset="45%" stop-color="#fdba74"/>
            <stop offset="100%" stop-color="#f97316"/>
          </radialGradient>
          <radialGradient id="odFullSphere" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="32%" stop-color="#fb923c"/>
            <stop offset="72%" stop-color="#ea580c"/>
            <stop offset="100%" stop-color="#9a3412"/>
          </radialGradient>
          <radialGradient id="odVSphere" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="30%" stop-color="#ff8c00"/>
            <stop offset="74%" stop-color="#e11d48"/>
            <stop offset="100%" stop-color="#881337"/>
          </radialGradient>
          <radialGradient id="odVipSphere" cx="32%" cy="24%" r="75%">
            <stop offset="0%" stop-color="#fffbeb"/>
            <stop offset="28%" stop-color="#facc15"/>
            <stop offset="65%" stop-color="#f97316"/>
            <stop offset="100%" stop-color="#9a3412"/>
          </radialGradient>
          <linearGradient id="odVipGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="38%" stop-color="#f59e0b"/>
            <stop offset="68%" stop-color="#fffbeb"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
          <linearGradient id="odLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4ade80"/>
            <stop offset="100%" stop-color="#15803d"/>
          </linearGradient>
        </defs>
      </svg>
    `;
    document.body.appendChild(holder);
  },

  getOrangeLevel: function (points) {
    const cfg = this.ORANGE_CONFIG;
    const pts = Math.max(0, Math.floor(Number(points) || 0));
    const SLICE_PTS = cfg.SLICE_PTS;           // 250 نقطة لكل شيف
    const ORANGE_PTS = cfg.ORANGE_PTS;         // 1500 نقطة = 6 أشياف = برتقالة كاملة
    const V_TIER_PTS = cfg.V_TIER_PTS;         // 9000 نقطة = 6 برتقالات = برتقالة V
    const VIP_TIER_PTS = cfg.VIP_TIER_PTS;     // 18000 نقطة = برتقالة V + 6 برتقالات = برتقالة VIP
    const CYCLE_PTS = ORANGE_PTS * cfg.ORANGES_PER_TIER; // 9000 نقطة لكل مرحلة

    if (pts < SLICE_PTS) {
      return {
        points: pts,
        stage: "none",
        stageName: "قبل أول شيف",
        summaryText: "0 أشياف",
        fullOranges: 0,
        extraOranges: 0,
        slices: 0,
        vipCycles: 0,
        isVOrange: false,
        isVipOrange: false,
        nextSliceRemaining: SLICE_PTS - pts,
        nextOrangeRemaining: ORANGE_PTS - pts,
        nextStageName: "أول شيف برتقال",
        nextStageRemaining: SLICE_PTS - pts,
        stageProgressPct: Math.min(100, Math.round((pts / SLICE_PTS) * 100))
      };
    }

    if (pts < V_TIER_PTS) {
      const fullOranges = Math.floor(pts / ORANGE_PTS); // 0 إلى 5
      const rem = pts % ORANGE_PTS;
      const slices = Math.floor(rem / SLICE_PTS);       // 0 إلى 5
      const parts = [];
      if (fullOranges > 0) parts.push(`${fullOranges} برتقالة`);
      if (slices > 0) parts.push(`${slices} شيف`);

      return {
        points: pts,
        stage: "normal",
        stageName: fullOranges > 0 ? "مرحلة البرتقال الكامل" : "مرحلة الأشياف",
        summaryText: parts.join(" + ") || "0",
        fullOranges: fullOranges,
        extraOranges: 0,
        slices: slices,
        vipCycles: 0,
        isVOrange: false,
        isVipOrange: false,
        nextSliceRemaining: SLICE_PTS - (rem % SLICE_PTS),
        nextOrangeRemaining: ORANGE_PTS - rem,
        nextStageName: "برتقالة V",
        nextStageRemaining: V_TIER_PTS - pts,
        stageProgressPct: Math.min(100, Math.round((pts / V_TIER_PTS) * 100))
      };
    }

    if (pts < VIP_TIER_PTS) {
      const afterV = pts - V_TIER_PTS;
      const extraOranges = Math.floor(afterV / ORANGE_PTS); // 0 إلى 5
      const rem = afterV % ORANGE_PTS;
      const slices = Math.floor(rem / SLICE_PTS);           // 0 إلى 5
      const parts = ["برتقالة V"];
      if (extraOranges > 0) parts.push(`${extraOranges} برتقالة`);
      if (slices > 0) parts.push(`${slices} شيف`);

      return {
        points: pts,
        stage: "v",
        stageName: "مرحلة برتقالة V",
        summaryText: parts.join(" + "),
        fullOranges: 0,
        extraOranges: extraOranges,
        slices: slices,
        vipCycles: 0,
        isVOrange: true,
        isVipOrange: false,
        nextSliceRemaining: SLICE_PTS - (rem % SLICE_PTS),
        nextOrangeRemaining: ORANGE_PTS - rem,
        nextStageName: "برتقالة VIP الملكية",
        nextStageRemaining: VIP_TIER_PTS - pts,
        stageProgressPct: Math.min(100, Math.round((afterV / CYCLE_PTS) * 100))
      };
    }

    return {
      points: pts,
      stage: "vip",
      stageName: "أعلى وسام: برتقالة VIP الملكية (ماكس 👑)",
      summaryText: "برتقالة VIP (الحد الأقصى)",
      fullOranges: 0,
      extraOranges: 0,
      slices: 0,
      vipCycles: 1,
      isVOrange: false,
      isVipOrange: true,
      isMaxOrange: true,
      nextSliceRemaining: 0,
      nextOrangeRemaining: 0,
      nextStageName: "وصلت للحد الأقصى 👑",
      nextStageRemaining: 0,
      stageProgressPct: 100
    };
  },

  isRedName: function (points) {
    return (Number(points) || 0) >= this.ORANGE_CONFIG.V_TIER_PTS;
  },

  getNameColorStyle: function (points) {
    const pts = Number(points) || 0;
    if (pts >= 18000) {
      return "background: linear-gradient(90deg, #ff3b00, #ffb700, #e11d48, #ff7b00, #ff3b00); background-size: 250% auto; -webkit-background-clip: text; -webkit-text-fill-color: transparent; animation: sodfaFireName 1.8s linear infinite; filter: drop-shadow(0 0 4px rgba(245, 158, 11, 0.55)); font-weight: 900;";
    }
    if (pts >= 15000) {
      return "color: #ec4899 !important; text-shadow: 0 0 8px rgba(236, 72, 153, 0.35); font-weight: 900;";
    }
    if (pts >= 12000) {
      return "color: #059669 !important; text-shadow: 0 0 7px rgba(16, 185, 129, 0.35); font-weight: 900;";
    }
    if (pts >= 9000) {
      return "color: #e11d48 !important; font-weight: 900;";
    }
    return "";
  },

  renderOrangeBadge: function (points) {
    this.ensureOrangeSvgDefs();
    const info = this.getOrangeLevel(points);
    if (info.stage === "none") return "";

    const sliceSvg = `<svg class="orange-badge-svg" viewBox="0 0 24 24" width="15" height="15" title="شيف برتقال (${info.points} نقطة)"><path d="M2.5 13C2.5 18.4 6.75 22.5 12 22.5C17.25 22.5 21.5 18.4 21.5 13H2.5Z" fill="url(#odSliceOuter)" stroke="#b45309" stroke-width="1.15"/><path d="M4.8 14C5.5 17.8 8.4 20.3 12 20.3C15.6 20.3 18.5 17.8 19.2 14H4.8Z" fill="url(#odSliceInner)"/><line x1="12" y1="13.8" x2="12" y2="20.2" stroke="#fff7ed" stroke-width="1.25" stroke-linecap="round"/><line x1="12" y1="13.8" x2="7.3" y2="18.6" stroke="#fff7ed" stroke-width="1.15" stroke-linecap="round"/><line x1="12" y1="13.8" x2="16.7" y2="18.6" stroke="#fff7ed" stroke-width="1.15" stroke-linecap="round"/><path d="M6.2 14.9C8.2 14.4 10.2 14.4 11.4 14.7" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.75"/></svg>`;

    const fullSvg = `<svg class="orange-badge-svg" viewBox="0 0 24 24" width="16" height="16" title="برتقالة كاملة (${info.points} نقطة)"><circle cx="12" cy="13.8" r="8.3" fill="url(#odFullSphere)" stroke="#c2410c" stroke-width="1.05"/><ellipse cx="9.2" cy="10.4" rx="2.6" ry="1.5" transform="rotate(-28 9.2 10.4)" fill="#ffffff" opacity="0.58"/><path d="M12.2 5.4C12.3 3.2 14.4 1.6 17 2.2C16.2 4.3 14.4 5.6 12.2 5.4Z" fill="url(#odLeafGrad)" stroke="#166534" stroke-width="0.65"/><path d="M12 5.7V3.5" stroke="#78350f" stroke-width="1.4" stroke-linecap="round"/></svg>`;

    const vSvg = `<svg class="orange-badge-svg orange-v-glow" viewBox="0 0 24 24" width="20" height="20" title="برتقالة V (${info.points} نقطة)"><circle cx="12" cy="13.8" r="8.8" fill="url(#odVSphere)" stroke="#fde047" stroke-width="1.45"/><ellipse cx="8.8" cy="9.9" rx="2.7" ry="1.35" transform="rotate(-28 8.8 9.9)" fill="#ffffff" opacity="0.48"/><path d="M12.2 5C12.3 2.8 14.4 1.3 17.2 1.9C16.3 4 14.5 5.3 12.2 5Z" fill="url(#odLeafGrad)" stroke="#166534" stroke-width="0.65"/><path d="M12 5.3V3.2" stroke="#78350f" stroke-width="1.35" stroke-linecap="round"/><text x="12" y="17.8" text-anchor="middle" fill="#ffffff" stroke="#7f1d1d" stroke-width="0.55" paint-order="stroke" font-size="11.2" font-weight="900" font-family="Arial, sans-serif">V</text></svg>`;

    const vipSvg = `<svg class="orange-badge-svg orange-vip-royal-glow" viewBox="0 0 26 26" width="24" height="24" title="برتقالة VIP الملكية (${info.points} نقطة)"><circle cx="13" cy="14.5" r="9.6" fill="url(#odVipSphere)" stroke="url(#odVipGoldRim)" stroke-width="1.8"/><circle cx="13" cy="14.5" r="8.2" fill="none" stroke="#ffffff" stroke-width="0.55" opacity="0.5"/><ellipse cx="9.6" cy="9.9" rx="3.1" ry="1.4" transform="rotate(-24 9.6 9.9)" fill="#ffffff" opacity="0.65"/><path d="M13.2 4.8C13.4 2.5 15.8 1.1 18.8 1.8C17.8 4 15.8 5.2 13.2 4.8Z" fill="url(#odLeafGrad)" stroke="#166534" stroke-width="0.65"/><path d="M13 5.1V2.9" stroke="#78350f" stroke-width="1.45" stroke-linecap="round"/><path d="M6.4 5.5L7.1 3.7L7.8 5.5L9.5 6.2L7.8 6.9L7.1 8.6L6.4 6.9L4.7 6.2Z" fill="#fef08a"/><rect x="4.8" y="11.3" width="16.4" height="7.4" rx="3.5" fill="rgba(124, 45, 18, 0.78)" stroke="#fef08a" stroke-width="0.75"/><text x="13" y="16.9" text-anchor="middle" fill="#fffbeb" font-size="6.1" font-weight="900" letter-spacing="0.45" font-family="Arial, sans-serif">VIP</text></svg>`;

    let html = `<span class="orange-badges-wrap" title="${info.summaryText} • ${info.points} نقطة">`;
    if (info.isVipOrange) {
      html += vipSvg;
    } else if (info.isVOrange) {
      html += vSvg;
      for (let i = 0; i < info.extraOranges; i++) html += fullSvg;
      for (let j = 0; j < info.slices; j++) html += sliceSvg;
    } else {
      for (let i = 0; i < info.fullOranges; i++) html += fullSvg;
      for (let j = 0; j < info.slices; j++) html += sliceSvg;
    }
    html += `</span>`;
    return html;
  },

  renderOrangeSummaryBox: function (points) {
    const info = this.getOrangeLevel(points);
    const badgeHtml = this.renderOrangeBadge(info.points);
    const fillCls = info.isVipOrange ? "orange-fill-vip" : (info.isVOrange ? "orange-fill-v" : "orange-fill-normal");

    return `
      <div class="orange-progress-card">
        <div class="orange-prog-head clearfix">
          <span class="orange-prog-stage">
            <i class="fa-solid fa-award" style="color:#ea580c; margin-left:4px;"></i> ${info.stageName}
          </span>
          <span class="orange-prog-summary">${info.summaryText}</span>
        </div>

        <div class="orange-prog-showcase">
          ${badgeHtml || `<span style="font-size:11px; color:#64748b; font-weight:800;">اجمع ${this.ORANGE_CONFIG.SLICE_PTS} نقطة للحصول على أول شيف برتقال 🍊</span>`}
        </div>

        <div class="orange-prog-track">
          <div class="orange-prog-fill ${fillCls}" style="width:${info.stageProgressPct}%;"></div>
        </div>

        <div class="orange-prog-foot">
          ${info.isMaxOrange
            ? `<strong>مبارك! وصلت إلى أعلى وسام في الموقع: برتقالة VIP الملكية (ماكس 👑)</strong>`
            : `باقي <strong>${info.nextSliceRemaining}</strong> نقطة للشيف القادم &nbsp;•&nbsp; باقي <strong>${info.nextStageRemaining}</strong> نقطة إلى <strong>${info.nextStageName}</strong>`
          }
        </div>

        <div class="orange-rules-table">
          <div class="orange-rule-cell">
            <div class="orange-rule-pill">6 أشياف = برتقالة<br><span>1,500 نقطة</span></div>
          </div>
          <div class="orange-rule-cell">
            <div class="orange-rule-pill">6 برتقالات = V<br><span>9,000 نقطة</span></div>
          </div>
          <div class="orange-rule-cell">
            <div class="orange-rule-pill rule-vip">V + 6 برتقالات = VIP<br><span>18,000 نقطة</span></div>
          </div>
        </div>
      </div>
    `;
  },

  /* ===== نظام المستويات (من Lv.1 إلى Lv.100) ===== */
  getLevelInfo: function (points) {
    const pts = Math.max(0, Number(points) || 0);
    let level = 1;
    let levelStartPts = 0;
    let stepPts = 40;

    while (level < 100) {
      stepPts = level < 15 ? (40 + (level - 1) * 20) : (350 + (level - 14) * 65);
      if (pts >= levelStartPts + stepPts) {
        levelStartPts += stepPts;
        level++;
      } else {
        break;
      }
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

    return {
      level,
      currentPts: pts,
      levelStartPts,
      nextLevelPts,
      remainingPts,
      progressPct,
      isMax,
      tierClass
    };
  },

  renderLevelBadge: function (points) {
    const info = this.getLevelInfo(points);
    return `<span class="sodfa-lvl-badge ${info.tierClass}" title="المستوى ${info.level} • ${info.currentPts} نقطة">Lv.${info.level}</span>`;
  },

  /* ===== نظام البلاغات المركزي ===== */
  _pendingReport: null,

  openReportModal: function (type, targetId, authorUid, authorName, snippet, linkUrl) {
    if (!this.currentUser) return;
    this._pendingReport = {
      type: type || "محتوى",
      targetId: targetId || "",
      authorUid: authorUid || "",
      authorName: authorName || "مشترك",
      snippet: String(snippet || "").substring(0, 140),
      linkUrl: linkUrl || "index.html"
    };

    let overlay = document.getElementById("sodfaReportModalOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "sodfaReportModalOverlay";
      overlay.className = "sodfa-report-overlay hidden";
      overlay.onclick = () => SodfaLayout.closeReportModal();
      overlay.innerHTML = `
        <div class="sodfa-report-box" onclick="event.stopPropagation()">
          <div style="background:linear-gradient(145deg,#fb7185 0%,#e11d48 100%); color:#ffffff; padding:9px 12px; border-radius:6px; font-size:13px; font-weight:900; margin-bottom:8px;">
            <i class="fa-solid fa-flag"></i> إبلاغ الإدارة عن محتوى مخالف
          </div>
          <div id="sodfaReportSummary" style="font-size:11.5px; color:#475569; background:rgba(241,247,254,0.9); border-radius:6px; padding:8px; margin:6px 0; border-right:3px solid #e11d48;"></div>
          <select id="sodfaReportReasonSelect" class="glass-input" style="border-radius:6px; padding:8px; margin:6px 0; font-size:12px;">
            <option value="إساءة أدب أو ألفاظ نابية">إساءة أدب أو ألفاظ نابية</option>
            <option value="صورة غير لائقة أو مخالفة">صورة غير لائقة أو مخالفة</option>
            <option value="إزعاج أو مضايقة الأعضاء">إزعاج أو مضايقة الأعضاء</option>
            <option value="إعلان مزعج أو روابط مشبوهة">إعلان مزعج أو روابط مشبوهة</option>
            <option value="سبب آخر">سبب آخر</option>
          </select>
          <textarea id="sodfaReportDetails" class="glass-textarea" style="border-radius:6px; padding:8px; margin:6px 0; min-height:60px; font-size:12px;" placeholder="تفاصيل إضافية (اختياري)..."></textarea>
          <div class="clearfix" style="margin-top:8px;">
            <button type="button" id="sodfaReportSubmitBtn" class="btn-3d btn-danger" style="float:right; margin:0; padding:8px 14px;" onclick="SodfaLayout.submitReportNow()">
              <i class="fa-solid fa-paper-plane"></i> إرسال البلاغ
            </button>
            <button type="button" class="btn-3d btn-soft" style="float:left; margin:0; padding:8px 14px;" onclick="SodfaLayout.closeReportModal()">
              إلغاء
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    const sumEl = document.getElementById("sodfaReportSummary");
    if (sumEl) {
      sumEl.innerHTML = `<strong>البلاغ عن (${this.escapeHtmlSafe(this._pendingReport.type)})</strong> بواسطة: ${this.escapeHtmlSafe(this._pendingReport.authorName)}<div style="margin-top:3px; color:#0f172a;">${this.escapeHtmlSafe(this._pendingReport.snippet || "محتوى مصور")}</div>`;
    }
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
        id: repRef.key,
        type: this._pendingReport.type,
        targetId: this._pendingReport.targetId,
        authorUid: this._pendingReport.authorUid,
        authorName: this._pendingReport.authorName,
        snippet: this._pendingReport.snippet,
        linkUrl: this._pendingReport.linkUrl,
        reason: fullReason,
        reporterUid: this.currentUser.uid,
        reporterName: (this.userProfile && this.userProfile.name) ? this.userProfile.name : "مشترك",
        timestamp: Date.now()
      });

      if (this.currentUser.uid !== ADMIN_UID) {
        await this.sendNotification(
          ADMIN_UID,
          "system",
          `بلاغ جديد (${this._pendingReport.type}) من ${this.userProfile ? this.userProfile.name : "عضو"}: ${reason}`,
          "admin.html"
        );
      }

      this.showToast("تم إرسال البلاغ للإدارة بنجاح، شكراً لحرصك ✓");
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
      const current = snap.exists() ? (Number(snap.val()) || 0) : 0;
      const updated = current + Number(amount);
      await set(ptsRef, updated);
      if (this.userProfile) this.userProfile.points = updated;
    } catch (e) {
      console.error("Add points error:", e);
    }
  },

  /* ===== نظام الحظر بين المستخدمين ===== */
  blockUser: async function (targetUid, targetName) {
    if (!this.currentUser || !targetUid || targetUid === this.currentUser.uid) return false;
    if (targetUid === ADMIN_UID) {
      this.showToast("لا يمكن حظر مدير الموقع");
      return false;
    }
    if (!confirm(`هل تريد حظر (${targetName || "هذا العضو"}) ومنعه من مراسلتك؟`)) return false;
    const myUid = this.currentUser.uid;
    await set(ref(db, `blocks/${myUid}/${targetUid}`), true);
    this.showToast(`تم حظر (${targetName || "العضو"}) بنجاح ✓`);
    return true;
  },

  unblockUser: async function (targetUid, targetName) {
    if (!this.currentUser || !targetUid) return false;
    const myUid = this.currentUser.uid;
    await remove(ref(db, `blocks/${myUid}/${targetUid}`));
    this.showToast(`تم فك الحظر عن (${targetName || "العضو"}) ✓`);
    return true;
  },

  normalizeHex: function (hex) {
    if (!hex) return "";
    let clean = String(hex).trim();
    if (!clean.startsWith("#")) clean = "#" + clean;
    if (/^#[0-9A-Fa-f]{3}$/.test(clean)) {
      clean = "#" + clean[1] + clean[1] + clean[2] + clean[2] + clean[3] + clean[3];
    }
    return clean.toUpperCase();
  },

  loadColorMap: function () {
    const map = {};
    DEFAULT_SEVEN_COLORS.forEach((c) => {
      map[c.toUpperCase()] = c.toUpperCase();
    });

    try {
      const raw = localStorage.getItem(PALETTE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        Object.keys(parsed).forEach((k) => {
          const nk = SodfaLayout.normalizeHex(k);
          const nv = SodfaLayout.normalizeHex(parsed[k]);
          if (DEFAULT_SEVEN_COLORS.includes(nk) && /^#[0-9A-F]{6}$/.test(nv)) {
            map[nk] = nv;
          }
        });
      }
    } catch (e) {
      console.error("Color map load error:", e);
    }
    return map;
  },

  saveColorMap: function (map) {
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, JSON.stringify(map));
    } catch (e) {
      console.error("Color map save error:", e);
    }
  },

  applyColorReplacementsToPage: function () {
    const colorMap = SodfaLayout.loadColorMap();
    const cC1 = colorMap["#C1E0C8"] || "#C1E0C8";
    const c71 = colorMap["#71ADB7"] || "#71ADB7";
    const c8A = colorMap["#8A8EA9"] || "#8A8EA9";

    const hasChanges = Object.keys(colorMap).some((oldHex) => colorMap[oldHex] !== oldHex);

    let dynStyle = document.getElementById("sodfa-dynamic-color-override");
    if (!dynStyle) {
      dynStyle = document.createElement("style");
      dynStyle.id = "sodfa-dynamic-color-override";
      document.head.appendChild(dynStyle);
    }

    if (!hasChanges) {
      dynStyle.textContent = "";
      return;
    }

    const accentPrimary =
      colorMap["#09A8EC"] !== "#09A8EC" ? colorMap["#09A8EC"] :
      colorMap["#909CF9"] !== "#909CF9" ? colorMap["#909CF9"] :
      colorMap["#71ADB7"] !== "#71ADB7" ? colorMap["#71ADB7"] :
      colorMap["#8A8EA9"] !== "#8A8EA9" ? colorMap["#8A8EA9"] : "#0284c7";

    const accentSoft =
      colorMap["#E3EBFA"] !== "#E3EBFA" ? colorMap["#E3EBFA"] :
      colorMap["#C1E0C8"] !== "#C1E0C8" ? colorMap["#C1E0C8"] :
      colorMap["#DEE9DF"] !== "#DEE9DF" ? colorMap["#DEE9DF"] : "#eef2f7";

    const accentBorder =
      colorMap["#71ADB7"] !== "#71ADB7" ? colorMap["#71ADB7"] :
      colorMap["#8A8EA9"] !== "#8A8EA9" ? colorMap["#8A8EA9"] : "#d1d9e6";

    dynStyle.textContent = `
      body {
        background: ${accentSoft} !important;
        color: ${c8A} !important;
      }

      .app-brand-emblem,
      .app-nav-pill.active,
      .app-admin-quick-btn,
      .btn-3d,
      .f3d-gloss-header,
      .f3d-create-btn,
      .f3d-tab.active,
      .f3d-read-pill,
      .t3d-gloss-bar,
      .t3d-btn-primary,
      .m3d-gloss-header,
      .m3d-tab-btn.active,
      .m3d-pill-btn.primary,
      .on3d-gloss-header,
      .on3d-nav-pill.active,
      .on3d-action-pill.navy,
      .c3d-gloss-header,
      .c3d-send-btn,
      .uf3d-gloss-header,
      .uf3d-tab-btn.active,
      .uf3d-pill-btn.navy,
      .up3d-gloss-header,
      .up3d-tab-btn.active,
      .up3d-mini-btn,
      .admin-hero-banner,
      .admin-tab-btn.active,
      .page-nav-btn:not(:disabled),
      .feed-divider-bar,
      .pub-plus-badge {
        background: linear-gradient(135deg, ${accentPrimary} 0%, ${c71} 100%) !important;
        color: #ffffff !important;
        border-color: ${accentBorder} !important;
      }

      .glass-box,
      .app-header-shell,
      .app-user-strip,
      .mobile-bottom-bar,
      .f3d-glass-panel,
      .f3d-topic-row,
      .t3d-panel,
      .m3d-glass-panel,
      .m3d-member-card,
      .on3d-glass-panel,
      .on3d-user-card,
      .c3d-glass-panel,
      .c3d-msg-card,
      .uf3d-glass-panel,
      .uf3d-friend-card,
      .up3d-glass-panel,
      .up3d-photo-card,
      .admin-item-card,
      .post-card,
      .online-panel-3d,
      .pub-trigger-card,
      .publisher-body-box,
      .pagination-card-3d {
        background: ${accentSoft} !important;
        border-color: ${accentBorder} !important;
      }

      .f3d-topic-row,
      .m3d-member-card,
      .on3d-user-card,
      .c3d-msg-card,
      .uf3d-friend-card,
      .admin-item-card,
      .post-card {
        border-right-color: ${accentPrimary} !important;
      }

      a,
      .section-heading,
      .f3d-topic-link,
      .m3d-member-name,
      .on3d-user-link,
      .c3d-author-name,
      .uf3d-friend-name,
      .post-author-name {
        color: ${accentPrimary} !important;
      }

      .rank-badge,
      .app-user-rank-tag,
      .f3d-rank-tag,
      .t3d-rank-pill,
      .m3d-rank-badge,
      .on3d-rank-tag,
      .c3d-rank-badge,
      .uf3d-rank-tag,
      .status-banner,
      .online-count-tag,
      .c3d-online-pill,
      .on3d-live-badge,
      .uf3d-count-pill {
        background: ${cC1} !important;
        color: #2c3e50 !important;
        border-color: ${c71} !important;
      }
    `;
  },

  setupPwaApp: function () {
    if (!document.getElementById("sodfa-manifest-link")) {
      const mLink = document.createElement("link");
      mLink.id = "sodfa-manifest-link";
      mLink.rel = "manifest";
      mLink.href = "manifest.json";
      document.head.appendChild(mLink);
    }

    if (!document.querySelector('meta[name="theme-color"]')) {
      const tMeta = document.createElement("meta");
      tMeta.name = "theme-color";
      tMeta.content = "#0284c7";
      document.head.appendChild(tMeta);
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
      const aMeta = document.createElement("meta");
      aMeta.name = "apple-mobile-web-app-capable";
      aMeta.content = "yes";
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
    if (choice && choice.outcome === "accepted") {
      SodfaLayout.showToast("تم تثبيت تطبيق صدفة حلوة على جهازك ✓");
    }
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
    window._sodfaToastTimer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 2800);
  },

  showSplash: function () {
    if (document.getElementById("sodfaAppSplash")) return;
    const splash = document.createElement("div");
    splash.id = "sodfaAppSplash";
    splash.className = "sodfa-splash-screen";
    splash.innerHTML = `
      <div class="sodfa-splash-card">
        <div class="sodfa-splash-logo"><i class="fa-solid fa-feather-pointed"></i></div>
        <div class="sodfa-splash-title">صدفة حلوة</div>
        <div class="sodfa-splash-sub">جاري تجهيز التطبيق...</div>
      </div>
    `;
    document.body.appendChild(splash);
  },

  hideSplash: function () {
    const splash = document.getElementById("sodfaAppSplash");
    if (splash) {
      splash.style.opacity = "0";
      setTimeout(() => {
        if (splash && splash.parentNode) splash.remove();
      }, 280);
    }
  },

  injectStyles: function () {
    this.setupPwaApp();
    if (!document.getElementById("fa-library")) {
      const fa = document.createElement("link");
      fa.id = "fa-library";
      fa.rel = "stylesheet";
      fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css";
      document.head.appendChild(fa);
    }

    if (!document.getElementById("sodfa-tajawal-font")) {
      const gFont = document.createElement("link");
      gFont.id = "sodfa-tajawal-font";
      gFont.rel = "stylesheet";
      gFont.href = "https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800;900&display=swap";
      document.head.appendChild(gFont);
    }

    if (!document.getElementById("sodfa-core-style")) {
      const style = document.createElement("style");
      style.id = "sodfa-core-style";
      style.textContent = `
        :root {
          --color-ice: #eef2f7;
          --color-ice-glow: #0284c7;
          --color-gray-silver: #d1d9e6;
          --color-gray-dark: #64748b;
          --color-white: #ffffff;
          --color-ink: #0f172a;
          --color-ink-light: #334155;
          --color-ink-navy: #0284c7;
          --glass-bg: linear-gradient(145deg, rgba(255, 255, 255, 0.94), rgba(235, 245, 255, 0.88));
          --glass-border: 1px solid rgba(255, 255, 255, 0.96);
          --glass-shadow: 0 14px 30px rgba(15, 23, 42, 0.08), 0 4px 10px rgba(2, 132, 199, 0.12), inset 0 2px 2px #ffffff;
        }

        * {
          box-sizing: border-box;
          -webkit-tap-highlight-color: transparent;
        }

        body {
          margin: 0;
          padding: 4px 6px 78px 6px;
          font-family: 'Tajawal', 'Segoe UI', Tahoma, sans-serif !important;
          background: linear-gradient(135deg, #e8f1fb 0%, #f4f8fd 50%, #e1eef9 100%);
          color: #0f172a;
          text-align: right;
        }

        button, .btn-3d, .app-nav-pill, .drawer-item, .bottom-tab-item, .app-icon-btn {
          -webkit-user-select: none;
          user-select: none;
        }

        .sodfa-splash-screen {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #e8f1fb 0%, #f4f8fd 50%, #e1eef9 100%);
          z-index: 99999;
          text-align: center;
          padding-top: 34vh;
          transition: opacity 0.28s ease;
        }

        .sodfa-splash-card {
          display: inline-block;
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(235, 245, 255, 0.9));
          border: 1px solid rgba(255, 255, 255, 0.96);
          border-radius: 16px;
          padding: 20px 30px;
          margin: 6px;
          box-shadow: 0 14px 30px rgba(15, 23, 42, 0.1), inset 0 2px 2px #ffffff;
        }

        .sodfa-splash-logo {
          display: inline-block;
          width: 54px;
          height: 54px;
          line-height: 54px;
          border-radius: 14px;
          background: linear-gradient(145deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          font-size: 24px;
          margin-bottom: 8px;
          box-shadow: 0 8px 18px rgba(2, 132, 199, 0.35), inset 0 2px 2px rgba(255, 255, 255, 0.6);
        }

        .sodfa-splash-title {
          font-size: 18px;
          font-weight: 900;
          color: #0f172a;
        }

        .sodfa-splash-sub {
          font-size: 11px;
          font-weight: 700;
          color: #64748b;
          margin-top: 4px;
        }

        .sodfa-app-toast {
          position: fixed;
          top: 14px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(145deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 12px;
          padding: 9px 16px;
          font-size: 12px;
          font-weight: 800;
          z-index: 99998;
          box-shadow: 0 8px 20px rgba(2, 132, 199, 0.38);
          max-width: 90%;
          text-align: center;
        }

        .site-wrapper {
          max-width: 500px;
          margin: 0 auto;
        }

        .clearfix::after {
          content: "";
          display: table;
          clear: both;
        }

        .hidden {
          display: none !important;
        }

        .glass-box {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(235, 245, 255, 0.89));
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-radius: 16px;
          padding: 12px;
          margin: 8px 6px 12px 6px;
          border: 1px solid rgba(255, 255, 255, 0.96);
          box-shadow:
            0 14px 30px rgba(15, 23, 42, 0.08),
            0 4px 10px rgba(2, 132, 199, 0.12),
            inset 0 2px 2px #ffffff;
        }

        .app-header-shell {
          position: relative;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.92) 0%, rgba(235, 245, 255, 0.86) 50%, rgba(224, 240, 255, 0.94) 100%);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-radius: 16px;
          padding: 12px;
          margin: 8px 6px 12px 6px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow:
            0 14px 32px rgba(15, 23, 42, 0.08),
            0 4px 10px rgba(52, 152, 219, 0.12),
            inset 0 2px 3px rgba(255, 255, 255, 1);
          overflow: hidden;
          overflow: clip;
        }

        .app-header-shell::before {
          content: "";
          position: absolute;
          top: -45px;
          right: -35px;
          width: 140px;
          height: 140px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(52, 152, 219, 0.22) 0%, rgba(52, 152, 219, 0) 70%);
          pointer-events: none;
        }

        .app-header-shell::after {
          content: "";
          position: absolute;
          bottom: -55px;
          left: -30px;
          width: 150px;
          height: 150px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(46, 204, 113, 0.14) 0%, rgba(46, 204, 113, 0) 70%);
          pointer-events: none;
        }

        .app-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          position: relative;
          z-index: 2;
        }

        .app-brand-link {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          min-width: 0;
        }

        .app-brand-emblem {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(145deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          font-size: 17px;
          border: 1px solid rgba(255, 255, 255, 0.7);
          box-shadow:
            0 8px 18px rgba(2, 132, 199, 0.34),
            inset 0 2px 2px rgba(255, 255, 255, 0.65);
          flex-shrink: 0;
        }

        .app-brand-texts {
          display: flex;
          flex-direction: column;
          text-align: right;
        }

        .app-brand-name {
          font-size: 16px;
          font-weight: 900;
          color: #0f172a;
          letter-spacing: -0.2px;
          line-height: 1.2;
          white-space: nowrap;
        }

        .app-brand-sub {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          font-weight: 700;
          color: #64748b;
          margin-top: 2px;
        }

        .app-live-pulse {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
          display: inline-block;
        }

        .app-action-dock {
          display: flex;
          align-items: center;
          gap: 5px;
          background: rgba(255, 255, 255, 0.65);
          padding: 4px;
          border-radius: 14px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow:
            inset 0 1px 2px rgba(255, 255, 255, 0.9),
            0 4px 12px rgba(15, 23, 42, 0.05);
          flex-shrink: 0;
        }

        .app-icon-btn {
          position: relative;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          color: #0284c7;
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow:
            0 4px 10px rgba(15, 23, 42, 0.07),
            inset 0 1px 0 #ffffff;
          font-size: 13.5px;
          text-decoration: none;
          cursor: pointer;
          transition: transform 0.16s ease, box-shadow 0.16s ease;
        }

        .app-icon-btn:active { transform: scale(0.93); }

        .app-menu-btn {
          background: linear-gradient(145deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff !important;
          border: 1px solid rgba(255, 255, 255, 0.6);
          box-shadow:
            0 6px 14px rgba(2, 132, 199, 0.32),
            inset 0 1px 1px rgba(255, 255, 255, 0.6);
        }

        .app-badge-counter {
          position: absolute;
          top: -4px;
          left: -4px;
          min-width: 17px;
          height: 17px;
          padding: 0 4px;
          border-radius: 999px;
          background: linear-gradient(135deg, #fb7185 0%, #e11d48 100%);
          color: #ffffff;
          font-size: 9.5px;
          font-weight: 900;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid #ffffff;
          box-shadow: 0 3px 8px rgba(225, 29, 72, 0.4);
        }

        .app-badge-counter.badge-green {
          background: linear-gradient(135deg, #34d399 0%, #059669 100%);
          box-shadow: 0 3px 8px rgba(5, 150, 105, 0.4);
        }

        .app-user-strip {
          position: relative;
          z-index: 2;
          margin-top: 10px;
          padding: 8px 10px;
          border-radius: 13px;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.85), rgba(241, 247, 254, 0.72));
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow:
            0 6px 16px rgba(15, 23, 42, 0.05),
            inset 0 1px 1px #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .app-user-link {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          min-width: 0;
        }

        .app-avatar-wrap {
          position: relative;
          width: 42px;
          height: 42px;
          padding: 2px;
          border-radius: 12px;
          background: linear-gradient(135deg, #38bdf8, #818cf8);
          box-shadow: 0 5px 12px rgba(2, 132, 199, 0.24);
          flex-shrink: 0;
        }

        .app-avatar-img {
          width: 100%;
          height: 100%;
          border-radius: 10px;
          object-fit: cover;
          display: block;
          border: 1.5px solid #ffffff;
        }

        .app-avatar-dot {
          position: absolute;
          bottom: -2px;
          left: -2px;
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background: #10b981;
          border: 2px solid #ffffff;
          box-shadow: 0 0 6px rgba(16, 185, 129, 0.8);
        }

        .app-user-meta {
          display: flex;
          flex-direction: column;
          text-align: right;
          min-width: 0;
        }

        .app-user-title {
          font-size: 13.5px;
          font-weight: 900;
          color: #0f172a;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 155px;
        }

        .app-user-rank-tag {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          width: fit-content;
          margin-top: 2px;
          padding: 2px 8px;
          border-radius: 999px;
          background: rgba(2, 132, 199, 0.1);
          color: #0284c7;
          font-size: 10px;
          font-weight: 800;
        }

        .app-user-tools {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }

        .app-mini-pill-link,
        .app-admin-quick-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 11px;
          border-radius: 11px;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
          transition: transform 0.16s ease;
        }

        .app-mini-pill-link:active,
        .app-admin-quick-btn:active { transform: scale(0.95); }

        .app-mini-pill-link {
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          color: #0284c7;
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.06);
        }

        .app-admin-quick-btn {
          background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%);
          color: #ffffff !important;
          border: 1px solid rgba(255, 255, 255, 0.5);
          box-shadow: 0 5px 14px rgba(37, 99, 235, 0.3);
        }

        .app-nav-track {
          position: relative;
          z-index: 2;
          margin-top: 10px;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 5px;
          border-radius: 13px;
          background: rgba(226, 236, 247, 0.65);
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow: inset 0 2px 5px rgba(15, 23, 42, 0.06);
          overflow-x: auto;
          scrollbar-width: none;
        }

        .app-nav-track::-webkit-scrollbar { display: none; }

        .app-nav-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 12px;
          border-radius: 10px;
          font-size: 11.5px;
          font-weight: 800;
          color: #475569;
          background: rgba(255, 255, 255, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.9);
          text-decoration: none;
          white-space: nowrap;
          flex-shrink: 0;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
          transition: all 0.2s ease;
        }

        .app-nav-pill i { font-size: 11.5px; color: #0284c7; }

        .app-nav-pill.active {
          background: linear-gradient(135deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.65);
          box-shadow: 0 6px 14px rgba(2, 132, 199, 0.34), inset 0 1px 1px rgba(255, 255, 255, 0.6);
        }

        .app-nav-pill.active i { color: #ffffff; }

        .drawer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(15, 23, 42, 0.48);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          z-index: 1000;
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
        }

        .drawer-overlay.open { opacity: 1; visibility: visible; }

        .drawer-sidebar {
          position: fixed;
          top: 0;
          right: -285px;
          width: 274px;
          height: 100%;
          background: linear-gradient(160deg, rgba(255, 255, 255, 0.97), rgba(235, 245, 255, 0.96));
          backdrop-filter: blur(18px);
          box-shadow: -8px 0 28px rgba(15, 23, 42, 0.22);
          z-index: 1001;
          transition: right 0.3s cubic-bezier(0.1, 0.9, 0.2, 1);
          padding: 12px;
          border-left: 1px solid rgba(255, 255, 255, 0.95);
          overflow-y: auto;
        }

        .drawer-overlay.open .drawer-sidebar { right: 0; }

        .drawer-header-table {
          display: table;
          width: 100%;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(203, 213, 225, 0.65);
          margin-bottom: 10px;
        }

        .drawer-close-cell { display: table-cell; width: 36px; vertical-align: middle; text-align: left; }
        .drawer-user-cell { display: table-cell; vertical-align: middle; text-align: right; }

        .drawer-avatar {
          width: 44px;
          height: 44px;
          border-radius: 11px;
          object-fit: cover;
          border: 2px solid #38bdf8;
          vertical-align: middle;
          margin-left: 8px;
          box-shadow: 0 4px 10px rgba(2, 132, 199, 0.2);
        }

        .drawer-close {
          display: inline-block;
          width: 32px;
          height: 32px;
          line-height: 30px;
          text-align: center;
          border-radius: 10px;
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          color: #e11d48;
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.08);
          cursor: pointer;
          padding: 0;
        }

        .drawer-item {
          display: block;
          width: 100%;
          padding: 9px 12px;
          margin: 6px 0;
          border-radius: 11px;
          text-decoration: none;
          text-align: right;
          color: #0f172a;
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          font-size: 12.5px;
          font-weight: 800;
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.05), inset 0 1px 0 #ffffff;
          transition: all 0.2s;
          cursor: pointer;
        }

        .drawer-item:active { transform: scale(0.98); }

        .drawer-item.active {
          background: linear-gradient(145deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.6);
          box-shadow: 0 6px 14px rgba(2, 132, 199, 0.3);
        }

        .drawer-item i {
          display: inline-block;
          width: 20px;
          text-align: center;
          font-size: 13.5px;
          color: #0284c7;
          margin-left: 8px;
          vertical-align: middle;
        }

        .drawer-item.active i { color: #ffffff; }

        .drawer-item.admin-only {
          background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%);
          color: #ffffff;
          border: none;
        }
        .drawer-item.admin-only i { color: #ffffff; }

        .drawer-item.vip-drawer-btn {
          background: linear-gradient(135deg, #7c3aed 0%, #be123c 55%, #d97706 100%);
          color: #ffffff;
          border: 1px solid rgba(255, 215, 0, 0.55);
          box-shadow: 0 5px 14px rgba(190, 18, 60, 0.28);
        }
        .drawer-item.vip-drawer-btn i { color: #fde047; }

        .color-studio-box {
          background: rgba(241, 247, 254, 0.9);
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow: inset 0 2px 5px rgba(15, 23, 42, 0.06);
          border-radius: 12px;
          padding: 8px;
          margin: 6px 0;
        }

        .color-studio-title { font-size: 12px; font-weight: 800; color: #0284c7; margin-bottom: 6px; }

        .old-color-chip {
          display: inline-block;
          width: calc(33.33% - 6px);
          margin: 3px;
          padding: 6px 4px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.9);
          background: #ffffff;
          box-shadow: 0 3px 8px rgba(15, 23, 42, 0.05);
          text-align: center;
          cursor: pointer;
          vertical-align: top;
        }

        .old-color-chip.selected-old { border: 2px solid #0284c7; }
        .old-color-swatch { display: block; width: 100%; height: 20px; border-radius: 6px; border: 1px solid rgba(0, 0, 0, 0.12); margin-bottom: 3px; }
        .old-color-hex { display: block; font-size: 9px; font-weight: 800; color: #0f172a; }
        .new-color-dot-btn { display: inline-block; width: 24px; height: 24px; border-radius: 7px; margin: 2px; border: 1px solid rgba(0, 0, 0, 0.15); cursor: pointer; }
        .new-color-dot-btn.picked-new { border: 2px solid #0f172a; box-shadow: 0 0 0 2px #38bdf8; }

        .mobile-bottom-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: rgba(248, 251, 255, 0.94);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-top: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow: 0 -6px 20px rgba(15, 23, 42, 0.08);
          padding: 5px 0;
          z-index: 999;
        }

        .bottom-bar-table { display: table; width: 100%; max-width: 500px; margin: 0 auto; table-layout: fixed; text-align: center; }
        .bottom-tab-cell { display: table-cell; vertical-align: middle; }
        .bottom-tab-item { display: block; text-decoration: none; color: #64748b; font-size: 10px; font-weight: 800; }
        .bottom-tab-item i { display: inline-block; font-size: 15px; padding: 5px 12px; border-radius: 10px; margin-bottom: 2px; transition: all 0.2s; }
        .bottom-tab-item span { display: block; }
        .bottom-tab-item.active { color: #0284c7; }
        .bottom-tab-item.active i { background: linear-gradient(145deg, #38bdf8 0%, #0284c7 100%); color: #ffffff; box-shadow: 0 4px 10px rgba(2, 132, 199, 0.3); }

        .glass-input, .glass-textarea {
          display: block;
          width: 100%;
          padding: 9px 11px;
          margin: 6px 0;
          border-radius: 11px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          background: rgba(255, 255, 255, 0.88);
          color: #0f172a;
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          font-size: 13px;
          font-weight: 600;
          text-align: right;
          box-shadow: inset 0 2px 5px rgba(15, 23, 42, 0.06), 0 3px 10px rgba(15, 23, 42, 0.04);
          outline: none;
        }

        .glass-textarea { min-height: 75px; resize: vertical; }

        .input-group-table {
          display: table;
          width: 100%;
          margin: 6px 0;
          background: rgba(255, 255, 255, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 11px;
          box-shadow: inset 0 2px 5px rgba(15, 23, 42, 0.06);
        }

        .input-icon-cell { display: table-cell; width: 38px; text-align: center; vertical-align: middle; color: #0284c7; font-size: 14px; border-left: 1px solid rgba(2, 132, 199, 0.14); }
        .input-field-cell { display: table-cell; vertical-align: middle; }
        .clean-input { width: 100%; border: none; background: transparent; padding: 9px 10px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; font-size: 13px; color: #0f172a; text-align: right; outline: none; }

        .btn-3d {
          display: inline-block;
          background: linear-gradient(145deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.6);
          border-radius: 11px;
          padding: 8px 14px;
          margin: 4px;
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 0 6px 14px rgba(2, 132, 199, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.6);
          text-align: center;
          transition: transform 0.15s ease;
        }
        .btn-3d:active { transform: scale(0.96); }
        .btn-full { display: block; width: 100%; margin: 6px 0; padding: 10px 8px; font-size: 13px; }
        .btn-soft { background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%); color: #0284c7; border: 1px solid rgba(255, 255, 255, 0.95); box-shadow: 0 4px 10px rgba(15, 23, 42, 0.06), inset 0 1px 0 #ffffff; }
        .btn-emerald { background: linear-gradient(145deg, #34d399 0%, #059669 100%); color: #ffffff; box-shadow: 0 6px 14px rgba(5, 150, 105, 0.3); }
        .btn-amber { background: linear-gradient(145deg, #fbbf24 0%, #d97706 100%); color: #ffffff; box-shadow: 0 6px 14px rgba(217, 119, 6, 0.3); }
        .btn-violet { background: linear-gradient(145deg, #a78bfa 0%, #7c3aed 100%); color: #ffffff; box-shadow: 0 6px 14px rgba(124, 58, 237, 0.3); }
        .btn-danger { background: linear-gradient(145deg, #fb7185 0%, #e11d48 100%); color: #ffffff; border: 1px solid rgba(255, 255, 255, 0.55); box-shadow: 0 6px 14px rgba(225, 29, 72, 0.28); }

        .btn-google-3d {
          display: block;
          width: 100%;
          margin: 6px 0;
          padding: 10px 8px;
          border-radius: 11px;
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          color: #0f172a;
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.07);
        }

        .google-icon-badge { color: #ea4335; font-size: 15px; margin-left: 6px; vertical-align: middle; }
        .auth-card { max-width: 440px; margin: 14px auto; padding: 14px; text-align: center; }
        .auth-welcome-icon { display: inline-block; width: 52px; height: 52px; line-height: 52px; border-radius: 14px; margin: 6px; font-size: 22px; color: #ffffff; background: linear-gradient(145deg, #38bdf8 0%, #0284c7 100%); box-shadow: 0 8px 18px rgba(2, 132, 199, 0.35); }
        .auth-divider { margin: 12px 0; padding: 4px; font-size: 11px; color: #64748b; border-bottom: 1px solid rgba(203, 213, 225, 0.7); line-height: 0.1em; }
        .auth-divider span { background: #f1f7fe; padding: 0 10px; border-radius: 8px; }
        .rank-badge { display: inline-block; background: rgba(2, 132, 199, 0.1); color: #0284c7; border: 1px solid rgba(2, 132, 199, 0.22); border-radius: 999px; padding: 2px 8px; margin: 1px 3px; font-size: 10px; font-weight: 800; }
        .status-banner { background: rgba(241, 247, 254, 0.92); color: #0284c7; border: 1px solid rgba(255, 255, 255, 0.95); border-radius: 12px; padding: 10px; margin: 6px 4px; font-size: 12px; text-align: center; font-weight: 800; box-shadow: inset 0 2px 5px rgba(15, 23, 42, 0.05); }
        .section-heading { display: block; font-size: 14px; font-weight: 900; color: #0f172a; padding: 6px 2px; margin: 4px; border-bottom: 1.5px dashed rgba(2, 132, 199, 0.22); }
        .section-heading i { color: #0284c7; margin-left: 5px; }

        .site-pinned-banner {
          background: linear-gradient(145deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.6);
          border-radius: 13px;
          padding: 9px 12px;
          margin: 6px;
          font-size: 12px;
          font-weight: 800;
          box-shadow: 0 8px 18px rgba(2, 132, 199, 0.3);
          text-align: right;
          line-height: 1.5;
        }

        .site-pinned-badge { display: inline-block; background: rgba(255, 255, 255, 0.24); color: #ffffff; border-radius: 999px; padding: 2px 8px; font-size: 10px; margin-left: 6px; border: 1px solid rgba(255, 255, 255, 0.4); }
        .footer-box { text-align: center; font-size: 11px; font-weight: 700; color: #64748b; }
        .orange-badges-wrap { display: inline-block; vertical-align: middle; margin: 0 3px; line-height: 1; white-space: nowrap; }
        .orange-badge-svg { display: inline-block; vertical-align: middle; margin: 0 1px; }
        .orange-v-glow { filter: drop-shadow(0 2px 4px rgba(225, 29, 72, 0.45)); }
        .orange-vip-royal-glow { filter: drop-shadow(0 0 5px rgba(245, 158, 11, 0.75)); animation: sodfaVipOrangePulse 2.4s ease-in-out infinite; }
        .orange-vip-mult {
          display: inline-block;
          vertical-align: middle;
          background: linear-gradient(135deg, #f59e0b 0%, #b45309 100%);
          color: #fffbeb;
          border: 1px solid rgba(255, 255, 255, 0.75);
          border-radius: 6px;
          padding: 1px 4px;
          margin: 0 2px;
          font-size: 9px;
          font-weight: 900;
          line-height: 1.25;
          box-shadow: 0 2px 5px rgba(180, 83, 9, 0.32);
        }
        @keyframes sodfaVipOrangePulse {
          0%, 100% { filter: drop-shadow(0 0 4px rgba(245, 158, 11, 0.65)); }
          50% { filter: drop-shadow(0 0 8px rgba(234, 88, 12, 0.92)); }
        }
        .vip-red-name { color: #e11d48 !important; }

        /* ===== بطاقة تقدم نظام البرتقال 3D الزجاجية ===== */
        .orange-progress-card {
          background: linear-gradient(145deg, rgba(255, 251, 235, 0.94), rgba(255, 247, 237, 0.86));
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(251, 146, 60, 0.45);
          border-right: 4px solid #f97316;
          border-radius: 6px;
          padding: 8px;
          margin: 6px 0;
          box-shadow: 0 6px 16px rgba(234, 88, 12, 0.1), inset 0 1px 1px #ffffff;
          text-align: right;
        }
        .orange-prog-head { font-size: 11.5px; font-weight: 900; margin-bottom: 6px; }
        .orange-prog-stage { float: right; color: #c2410c; }
        .orange-prog-summary {
          float: left;
          background: rgba(249, 115, 22, 0.12);
          color: #9a3412;
          border: 1px solid rgba(249, 115, 22, 0.25);
          border-radius: 6px;
          padding: 1px 7px;
          font-size: 10px;
          font-weight: 800;
        }
        .orange-prog-showcase {
          background: rgba(255, 255, 255, 0.82);
          border: 1px solid rgba(255, 255, 255, 0.96);
          border-radius: 6px;
          padding: 8px 6px;
          margin: 6px 0;
          text-align: center;
          box-shadow: inset 0 1px 4px rgba(15, 23, 42, 0.06);
        }
        .orange-prog-track {
          width: 100%;
          height: 8px;
          background: rgba(253, 186, 116, 0.35);
          border-radius: 6px;
          overflow: hidden;
          box-shadow: inset 0 1px 3px rgba(15, 23, 42, 0.12);
        }
        .orange-prog-fill { height: 100%; border-radius: 6px; transition: width 0.5s ease; }
        .orange-fill-normal { background: linear-gradient(90deg, #fbbf24 0%, #f97316 100%); }
        .orange-fill-v { background: linear-gradient(90deg, #fb923c 0%, #e11d48 100%); }
        .orange-fill-vip { background: linear-gradient(90deg, #fde047 0%, #f97316 50%, #be123c 100%); }
        .orange-prog-foot {
          font-size: 10.5px;
          font-weight: 700;
          color: #64748b;
          margin-top: 6px;
          text-align: center;
          line-height: 1.5;
        }
        .orange-prog-foot strong { color: #c2410c; }
        .orange-rules-table {
          display: table;
          width: 100%;
          table-layout: fixed;
          margin-top: 6px;
          padding-top: 6px;
          border-top: 1px dashed rgba(234, 88, 12, 0.22);
          text-align: center;
        }
        .orange-rule-cell { display: table-cell; padding: 2px; vertical-align: top; }
        .orange-rule-pill {
          background: rgba(255, 255, 255, 0.88);
          border: 1px solid rgba(251, 146, 60, 0.3);
          border-radius: 6px;
          padding: 4px 2px;
          font-size: 9px;
          font-weight: 800;
          color: #7c2d12;
          line-height: 1.35;
        }
        .orange-rule-pill span { color: #ea580c; font-weight: 900; }
        .orange-rule-pill.rule-vip {
          background: linear-gradient(135deg, rgba(254, 240, 138, 0.55), rgba(255, 237, 213, 0.9));
          border-color: rgba(245, 158, 11, 0.55);
        }

        body, input, textarea, button, select {
          font-family: 'Tajawal', 'Segoe UI', Tahoma, sans-serif !important;
        }

        .sodfa-lvl-badge {
          position: absolute;
          top: -5px;
          right: -5px;
          z-index: 6;
          padding: 1px 5px;
          border-radius: 6px;
          font-size: 8.5px;
          font-weight: 900;
          line-height: 1.3;
          color: #ffffff;
          border: 1.5px solid #ffffff;
          box-shadow: 0 3px 7px rgba(15, 23, 42, 0.24);
          letter-spacing: 0.2px;
          pointer-events: none;
        }

        .sodfa-lvl-badge.lvl-t1  { background: linear-gradient(135deg, #38bdf8, #0284c7); }
        .sodfa-lvl-badge.lvl-t2  { background: linear-gradient(135deg, #34d399, #059669); }
        .sodfa-lvl-badge.lvl-t3  { background: linear-gradient(135deg, #a78bfa, #7c3aed); }
        .sodfa-lvl-badge.lvl-t4  { background: linear-gradient(135deg, #f472b6, #db2777); }
        .sodfa-lvl-badge.lvl-t5  { background: linear-gradient(135deg, #fbbf24, #d97706); }
        .sodfa-lvl-badge.lvl-t6  { background: linear-gradient(135deg, #2dd4bf, #0d9488); }
        .sodfa-lvl-badge.lvl-t7  { background: linear-gradient(135deg, #818cf8, #4f46e5); }
        .sodfa-lvl-badge.lvl-t8  { background: linear-gradient(135deg, #fb7185, #e11d48); }
        .sodfa-lvl-badge.lvl-t9  { background: linear-gradient(135deg, #f59e0b, #92400e); }
        .sodfa-lvl-badge.lvl-t10 {
          background: linear-gradient(90deg, #ff3b00, #ffb700, #ff0040, #ff3b00);
          background-size: 220% auto;
          animation: sodfaFireName 2s linear infinite;
          box-shadow: 0 0 8px rgba(255, 69, 0, 0.65);
        }

        @keyframes sodfaFireName {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        /* ===== ستايلات الحسابات الملكية والرتب الـ 5 (3D زجاجي لامع) ===== */
        .vip-frame-bronze  { background: linear-gradient(135deg, #f59e0b 0%, #92400e 100%) !important; box-shadow: 0 0 9px rgba(180, 83, 9, 0.55) !important; }
        .vip-frame-silver  { background: linear-gradient(135deg, #f1f5f9 0%, #64748b 100%) !important; box-shadow: 0 0 10px rgba(100, 116, 139, 0.6) !important; }
        .vip-frame-gold    { background: linear-gradient(135deg, #fef08a 0%, #ca8a04 100%) !important; box-shadow: 0 0 12px rgba(234, 179, 8, 0.72) !important; }
        .vip-frame-diamond { background: linear-gradient(135deg, #7dd3fc 0%, #2563eb 50%, #a855f7 100%) !important; box-shadow: 0 0 14px rgba(56, 189, 248, 0.78) !important; }
        .vip-frame-royal   {
          background: linear-gradient(135deg, #fde047 0%, #e11d48 50%, #7c3aed 100%) !important;
          box-shadow: 0 0 16px rgba(245, 158, 11, 0.88), inset 0 1px 2px #ffffff !important;
        }

        .vip-avatar-crown {
          position: absolute;
          top: -11px;
          left: -5px;
          z-index: 9;
          font-size: 13px;
          line-height: 1;
          filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.45));
          pointer-events: none;
        }

        .vip-name-badge {
          display: inline-block;
          vertical-align: middle;
          border-radius: 6px;
          padding: 1px 6px;
          margin: 0 3px;
          font-size: 9.5px;
          font-weight: 900;
          line-height: 1.4;
          border: 1px solid rgba(255, 255, 255, 0.75);
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.6);
          -webkit-background-clip: border-box !important;
          background-clip: border-box !important;
          animation: none !important;
          filter: none !important;
        }

        .vip-badge-bronze  { background: linear-gradient(135deg, #d97706, #92400e) !important; color: #ffffff !important; -webkit-text-fill-color: #ffffff !important; }
        .vip-badge-silver  { background: linear-gradient(135deg, #94a3b8, #475569) !important; color: #ffffff !important; -webkit-text-fill-color: #ffffff !important; }
        .vip-badge-gold    { background: linear-gradient(135deg, #fde047, #ca8a04) !important; color: #1e293b !important; -webkit-text-fill-color: #1e293b !important; }
        .vip-badge-diamond { background: linear-gradient(135deg, #38bdf8, #1d4ed8) !important; color: #ffffff !important; -webkit-text-fill-color: #ffffff !important; }
        .vip-badge-royal   {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 3px !important;
          margin: 0 2px !important;
          color: #d4af37 !important;
          -webkit-text-fill-color: #d4af37 !important;
          font-size: 11px !important;
          font-weight: 900 !important;
          letter-spacing: 0.6px;
          text-shadow: 0 1px 2px rgba(180, 130, 0, 0.35);
        }

        /* فقاعات الدردشة والتعليقات للرتب الـ 5 */
        .vip-bubble-bronze  { border-right: 4px solid #b45309 !important; }
        .vip-bubble-silver  { border-right: 4px solid #64748b !important; background: linear-gradient(145deg, #ffffff 0%, #f1f5f9 100%) !important; }
        .vip-bubble-gold    { border-right: 4px solid #d97706 !important; background: linear-gradient(145deg, #fffbeb 0%, #fef3c7 100%) !important; }
        .vip-bubble-diamond { border-right: 4px solid #0284c7 !important; background: linear-gradient(145deg, #f0f9ff 0%, #e0f2fe 100%) !important; box-shadow: 0 5px 15px rgba(14, 165, 233, 0.2) !important; }
        @keyframes sodfaFlameGlow {
          0%   { filter: drop-shadow(0 0 3px rgba(255, 102, 0, 0.7)) drop-shadow(0 -2px 5px rgba(255, 215, 0, 0.55)); }
          100% { filter: drop-shadow(0 0 7px rgba(255, 45, 0, 0.95)) drop-shadow(0 -4px 9px rgba(255, 195, 0, 0.85)); }
        }

        .vip-bubble-royal   {
          border: 1.5px solid rgba(245, 158, 11, 0.82) !important;
          border-right: 4px solid #ea580c !important;
          background: linear-gradient(145deg, rgba(255, 253, 244, 0.98) 0%, rgba(254, 243, 199, 0.92) 52%, rgba(255, 237, 213, 0.95) 100%) !important;
          color: #451a03 !important;
          box-shadow: 0 8px 22px rgba(217, 119, 6, 0.18), 0 0 12px rgba(251, 191, 36, 0.25), inset 0 2px 2px #ffffff !important;
        }
        .vip-bubble-royal .c3d-msg-body,
        .vip-bubble-royal .post-text-body,
        .vip-bubble-royal .t3d-content-well,
        .vip-bubble-royal .comment-text-content {
          color: #7c2d12 !important;
          background: rgba(255, 255, 255, 0.88) !important;
          border-color: rgba(245, 158, 11, 0.42) !important;
          font-weight: 800 !important;
        }
        .vip-bubble-royal .f3d-topic-link {
          color: #9a3412 !important;
        }
        .vip-bubble-royal .c3d-msg-time,
        .vip-bubble-royal .post-time-sub,
        .vip-bubble-royal .f3d-detail-line {
          color: #b45309 !important;
        }

        /* إطارات صور الـ VIP الفخمة بكل الموقع */
        .vip-photo-bronze  { border: 2.5px solid #b45309 !important; box-shadow: 0 6px 16px rgba(180, 83, 9, 0.35) !important; }
        .vip-photo-silver  { border: 2.5px solid #94a3b8 !important; box-shadow: 0 6px 16px rgba(100, 116, 139, 0.4) !important; }
        .vip-photo-gold    { border: 2.5px solid #f59e0b !important; box-shadow: 0 6px 18px rgba(245, 158, 11, 0.48) !important; }
        .vip-photo-diamond { border: 2.5px solid #38bdf8 !important; box-shadow: 0 6px 20px rgba(56, 189, 248, 0.55) !important; }
        .vip-photo-royal   {
          border: 3px solid #facc15 !important;
          box-shadow: 0 0 0 2px rgba(190, 18, 60, 0.65), 0 8px 24px rgba(245, 158, 11, 0.55) !important;
        }

        /* ستايل كتابة الـ VIP الفخمة */
        .vip-text-bronze  { color: #78350f !important; font-weight: 800 !important; }
        .vip-text-silver  { color: #334155 !important; font-weight: 800 !important; }
        .vip-text-gold    { color: #92400e !important; font-weight: 800 !important; }
        .vip-text-diamond { color: #0369a1 !important; font-weight: 800 !important; }
        .vip-text-royal   { color: #9a3412 !important; font-weight: 800 !important; text-shadow: 0 1px 2px rgba(251, 191, 36, 0.35); }

        /* صندوق الأوسمة 3D في الملف الشخصي */
        .vip-medals-panel {
          background: linear-gradient(145deg, rgba(255, 251, 235, 0.92), rgba(241, 247, 254, 0.88));
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(245, 158, 11, 0.45);
          border-radius: 6px;
          padding: 8px;
          margin: 6px 0;
          box-shadow: 0 6px 14px rgba(15, 23, 42, 0.08), inset 0 1px 1px #ffffff;
          text-align: center;
        }

        .vip-medals-title {
          font-size: 11.5px;
          font-weight: 900;
          color: #b45309;
          margin-bottom: 6px;
        }

        .vip-medal-chip {
          display: inline-block;
          vertical-align: middle;
          border-radius: 6px;
          padding: 5px 8px;
          margin: 3px;
          font-size: 10.5px;
          font-weight: 900;
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.65);
          box-shadow: 0 3px 8px rgba(15, 23, 42, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.55);
        }

        .medal-bronze  { background: linear-gradient(135deg, #d97706, #92400e); }
        .medal-silver  { background: linear-gradient(135deg, #94a3b8, #475569); }
        .medal-gold    { background: linear-gradient(135deg, #f59e0b, #b45309); }
        .medal-diamond { background: linear-gradient(135deg, #38bdf8, #1d4ed8); }
        .medal-royal   { background: linear-gradient(135deg, #7c3aed, #be123c, #d97706); }
        .medal-fire    { background: linear-gradient(135deg, #f97316, #dc2626); }

        .sodfa-report-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(15, 23, 42, 0.52);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          z-index: 99995;
        }

        .sodfa-report-box {
          position: fixed;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 92%;
          max-width: 360px;
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.98), rgba(235, 245, 255, 0.95));
          border: 1px solid rgba(255, 255, 255, 0.96);
          border-radius: 6px;
          padding: 12px;
          box-shadow: 0 18px 36px rgba(15, 23, 42, 0.28), inset 0 2px 2px #ffffff;
          text-align: right;
          z-index: 99996;
        }
      `;
      document.head.appendChild(style);
    }

    SodfaLayout.ensureOrangeSvgDefs();
    SodfaLayout.applyColorReplacementsToPage();
  },

  renderSevenColorStudioHtml: function () {
    const colorMap = SodfaLayout.loadColorMap();
    const activeOld = SodfaLayout.normalizeHex(SodfaLayout.selectedOldColor);
    const activeNew = SodfaLayout.normalizeHex(colorMap[activeOld] || SodfaLayout.selectedNewColor);

    let oldCardsHtml = "";
    for (let i = 0; i < DEFAULT_SEVEN_COLORS.length; i++) {
      const hex = DEFAULT_SEVEN_COLORS[i];
      const currentAssigned = colorMap[hex] || hex;
      const isSelected = hex === activeOld ? "selected-old" : "";
      oldCardsHtml += `
        <div class="old-color-chip ${isSelected}" onclick="SodfaLayout.chooseOldColor('${hex}')">
          <span class="old-color-swatch" style="background:${currentAssigned};"></span>
          <span class="old-color-hex">${hex}</span>
          <span class="old-color-hex" style="color:#0284c7;">← ${currentAssigned}</span>
        </div>
      `;
    }

    let paletteDotsHtml = "";
    for (let j = 0; j < EXTRA_NEW_COLORS.length; j++) {
      const pHex = EXTRA_NEW_COLORS[j].toUpperCase();
      const pickedCls = pHex === activeNew ? "picked-new" : "";
      paletteDotsHtml += `
        <span class="new-color-dot-btn ${pickedCls}" style="background:${pHex};" title="${pHex}" onclick="SodfaLayout.pickReplacementColor('${pHex}')"></span>
      `;
    }

    return `
      <div class="color-studio-box" id="sevenColorStudioBox">
        <div class="color-studio-title">
          <i class="fa-solid fa-palette"></i> التحكم بالألوان السبعة (بضغطة واحدة)
        </div>

        <div style="font-size:10.5px; color:#64748b; margin-bottom:4px;">
          1. اختر اللون القديم المراد تغييره:
        </div>
        <div>${oldCardsHtml}</div>

        <div style="font-size:10.5px; color:#64748b; margin:8px 0 4px 0;">
          2. اختر اللون الجديد للون <strong style="color:#0f172a;">${activeOld}</strong>:
        </div>
        <div style="text-align:center;">${paletteDotsHtml}</div>

        <div style="margin-top:6px;">
          <input type="text" id="customReplacementHexInput" class="glass-input" style="margin:4px 0; padding:6px; font-size:11px; text-align:left;" value="${activeNew}" placeholder="#0284C7" />
        </div>

        <div class="clearfix" style="margin-top:4px;">
          <button type="button" class="btn-3d" style="float:right; margin:2px 0; padding:6px 10px; font-size:11px;" onclick="SodfaLayout.applySingleColorChange()">
            <i class="fa-solid fa-check"></i> تطبيق اللون
          </button>
          <button type="button" class="btn-3d btn-soft" style="float:left; margin:2px 0; padding:6px 10px; font-size:11px;" onclick="SodfaLayout.resetSevenColors()">
            <i class="fa-solid fa-rotate-left"></i> استعادة السبعة
          </button>
        </div>
      </div>
    `;
  },

  refreshColorStudioUi: function () {
    const studioHost = document.getElementById("sevenColorStudioHost");
    if (studioHost) {
      studioHost.innerHTML = SodfaLayout.renderSevenColorStudioHtml();
    }
  },

  chooseOldColor: function (hex) {
    const normalized = SodfaLayout.normalizeHex(hex);
    SodfaLayout.selectedOldColor = normalized;
    const map = SodfaLayout.loadColorMap();
    SodfaLayout.selectedNewColor = map[normalized] || normalized;
    SodfaLayout.refreshColorStudioUi();
  },

  pickReplacementColor: function (hex) {
    SodfaLayout.selectedNewColor = SodfaLayout.normalizeHex(hex);
    const input = document.getElementById("customReplacementHexInput");
    if (input) input.value = SodfaLayout.selectedNewColor;
    SodfaLayout.refreshColorStudioUi();
  },

  applySingleColorChange: function () {
    const input = document.getElementById("customReplacementHexInput");
    const chosenHex = SodfaLayout.normalizeHex(input ? input.value : SodfaLayout.selectedNewColor);
    if (!/^#[0-9A-F]{6}$/.test(chosenHex)) {
      alert("يرجى إدخال كود لون صحيح بصيغة #RRGGBB");
      return;
    }

    const oldHex = SodfaLayout.normalizeHex(SodfaLayout.selectedOldColor);
    const map = SodfaLayout.loadColorMap();
    map[oldHex] = chosenHex;
    SodfaLayout.selectedNewColor = chosenHex;
    SodfaLayout.saveColorMap(map);
    SodfaLayout.applyColorReplacementsToPage();
    SodfaLayout.refreshColorStudioUi();
  },

  resetSevenColors: function () {
    localStorage.removeItem(PALETTE_STORAGE_KEY);
    SodfaLayout.selectedOldColor = DEFAULT_SEVEN_COLORS[0];
    SodfaLayout.selectedNewColor = DEFAULT_SEVEN_COLORS[0];
    SodfaLayout.applyColorReplacementsToPage();
    SodfaLayout.refreshColorStudioUi();
  },

  isAdmin: function () {
    return !!(this.currentUser && this.currentUser.uid === ADMIN_UID);
  },

  isStaff: function () {
    if (this.isAdmin()) return true;
    const r = (this.userProfile && this.userProfile.rank) ? String(this.userProfile.rank).trim() : "";
    return ["المدير", "مدير الموقع", "أداري", "أدارية", "مشرف", "مشرفة"].includes(r);
  },

  formatTime: function (timestamp) {
    if (!timestamp) return "الآن";
    return new Date(timestamp).toLocaleString("ar-IQ", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short"
    });
  },

  sendWelcomeMessageFromAdmin: async function (newUserUid, newUserName) {
    if (!newUserUid || newUserUid === ADMIN_UID) return;
    try {
      let managerAvatar = "male.jpg";
      const adminSnap = await get(ref(db, "users/" + ADMIN_UID));
      if (adminSnap.exists() && adminSnap.val().avatar) {
        managerAvatar = adminSnap.val().avatar;
      }

      const roomId = [ADMIN_UID, newUserUid].sort().join("_");
      const msgRef = push(ref(db, "privateMessages/" + roomId));
      await set(msgRef, {
        id: msgRef.key,
        senderUid: ADMIN_UID,
        senderName: "Manager",
        senderAvatar: managerAvatar,
        receiverUid: newUserUid,
        text: `أهلاً وسهلاً بك يا ${newUserName} في موقع صدفة حلوة 🌹\nنتمنى لك أوقاتاً ممتعة وتواصلاً جميلاً مع الأصدقاء. إذا احتجت أي مساعدة أنا بالخدمة دائماً!`,
        read: false,
        timestamp: Date.now()
      });
    } catch (e) {
      console.error("Welcome message error:", e);
    }
  },

  syncUserEverywhere: async function (uid, newName, newAvatar, extraUserFields) {
    const updates = {};

    updates[`users/${uid}/name`] = newName;
    updates[`users/${uid}/avatar`] = newAvatar;
    if (extraUserFields) {
      Object.keys(extraUserFields).forEach((k) => {
        updates[`users/${uid}/${k}`] = extraUserFields[k];
      });
    }

    const onlineSnap = await get(ref(db, `online/${uid}`));
    if (onlineSnap.exists()) {
      updates[`online/${uid}/name`] = newName;
      updates[`online/${uid}/avatar`] = newAvatar;
    }

    const postsSnap = await get(ref(db, "posts"));
    if (postsSnap.exists()) {
      postsSnap.forEach((postChild) => {
        const pId = postChild.key;
        const p = postChild.val();
        if (p.authorUid === uid) {
          updates[`posts/${pId}/authorName`] = newName;
          updates[`posts/${pId}/authorAvatar`] = newAvatar;
        }
        if (p.comments) {
          Object.keys(p.comments).forEach((cId) => {
            if (p.comments[cId].authorUid === uid) {
              updates[`posts/${pId}/comments/${cId}/authorName`] = newName;
              updates[`posts/${pId}/comments/${cId}/authorAvatar`] = newAvatar;
            }
          });
        }
      });
    }

    const topicsSnap = await get(ref(db, "topics"));
    if (topicsSnap.exists()) {
      topicsSnap.forEach((topicChild) => {
        const tId = topicChild.key;
        const t = topicChild.val();
        if (t.authorUid === uid) {
          updates[`topics/${tId}/authorName`] = newName;
          updates[`topics/${tId}/authorAvatar`] = newAvatar;
        }
        if (t.replies) {
          Object.keys(t.replies).forEach((rId) => {
            if (t.replies[rId].authorUid === uid) {
              updates[`topics/${tId}/replies/${rId}/authorName`] = newName;
              updates[`topics/${tId}/replies/${rId}/authorAvatar`] = newAvatar;
            }
          });
        }
      });
    }

    const chatSnap = await get(ref(db, "publicChat"));
    if (chatSnap.exists()) {
      chatSnap.forEach((msgChild) => {
        const mId = msgChild.key;
        const m = msgChild.val();
        if (m.authorUid === uid) {
          updates[`publicChat/${mId}/authorName`] = newName;
          updates[`publicChat/${mId}/authorAvatar`] = newAvatar;
        }
      });
    }

    const galSnap = await get(ref(db, "gallery"));
    if (galSnap.exists()) {
      galSnap.forEach((galChild) => {
        const gId = galChild.key;
        const g = galChild.val();
        if (g.authorUid === uid) {
          updates[`gallery/${gId}/authorName`] = newName;
          updates[`gallery/${gId}/authorAvatar`] = newAvatar;
        }
      });
    }

    const friendsSnap = await get(ref(db, "friends"));
    if (friendsSnap.exists()) {
      friendsSnap.forEach((ownerChild) => {
        const ownerUid = ownerChild.key;
        const ownerFriends = ownerChild.val();
        if (ownerFriends && ownerFriends[uid]) {
          updates[`friends/${ownerUid}/${uid}/name`] = newName;
          updates[`friends/${ownerUid}/${uid}/avatar`] = newAvatar;
        }
      });
    }

    const pmSnap = await get(ref(db, "privateMessages"));
    if (pmSnap.exists()) {
      pmSnap.forEach((roomChild) => {
        const roomId = roomChild.key;
        roomChild.forEach((pmChild) => {
          const pmId = pmChild.key;
          const pm = pmChild.val();
          if (pm.senderUid === uid) {
            updates[`privateMessages/${roomId}/${pmId}/senderName`] = newName;
            updates[`privateMessages/${roomId}/${pmId}/senderAvatar`] = newAvatar;
          }
        });
      });
    }

    await update(ref(db), updates);
  },

  syncUserRankEverywhere: async function (uid, newRank) {
    const updates = {};
    updates[`users/${uid}/rank`] = newRank;

    const onlineSnap = await get(ref(db, `online/${uid}`));
    if (onlineSnap.exists()) {
      updates[`online/${uid}/rank`] = newRank;
    }

    const postsSnap = await get(ref(db, "posts"));
    if (postsSnap.exists()) {
      postsSnap.forEach((postChild) => {
        const pId = postChild.key;
        const p = postChild.val();
        if (p.authorUid === uid) {
          updates[`posts/${pId}/authorRank`] = newRank;
        }
        if (p.comments) {
          Object.keys(p.comments).forEach((cId) => {
            if (p.comments[cId].authorUid === uid) {
              updates[`posts/${pId}/comments/${cId}/authorRank`] = newRank;
            }
          });
        }
      });
    }

    const topicsSnap = await get(ref(db, "topics"));
    if (topicsSnap.exists()) {
      topicsSnap.forEach((topicChild) => {
        const tId = topicChild.key;
        const t = topicChild.val();
        if (t.authorUid === uid) {
          updates[`topics/${tId}/authorRank`] = newRank;
        }
        if (t.replies) {
          Object.keys(t.replies).forEach((rId) => {
            if (t.replies[rId].authorUid === uid) {
              updates[`topics/${tId}/replies/${rId}/authorRank`] = newRank;
            }
          });
        }
      });
    }

    const chatSnap = await get(ref(db, "publicChat"));
    if (chatSnap.exists()) {
      chatSnap.forEach((msgChild) => {
        const mId = msgChild.key;
        const m = msgChild.val();
        if (m.authorUid === uid) {
          updates[`publicChat/${mId}/authorRank`] = newRank;
        }
      });
    }

    const friendsSnap = await get(ref(db, "friends"));
    if (friendsSnap.exists()) {
      friendsSnap.forEach((ownerChild) => {
        const ownerUid = ownerChild.key;
        const ownerFriends = ownerChild.val();
        if (ownerFriends && ownerFriends[uid]) {
          updates[`friends/${ownerUid}/${uid}/rank`] = newRank;
        }
      });
    }

    await update(ref(db), updates);
  },

  updateHeaderBadgesUI: function () {
    const msgBadge = document.getElementById("msgCountBadge");
    if (msgBadge) msgBadge.innerText = this._unreadMsgCount;

    const notifBadge = document.getElementById("notifCountBadge");
    if (notifBadge) notifBadge.innerText = this._unreadNotifCount;

    const friendReqBadge = document.getElementById("friendReqCountBadge");
    if (friendReqBadge) {
      friendReqBadge.innerText = this._pendingFriendReqCount;
      friendReqBadge.classList.toggle("badge-green", this._pendingFriendReqCount > 0);
    }

    const friendReqLink = document.getElementById("headerFriendReqBtn");
    if (friendReqLink) {
      friendReqLink.title = this._pendingFriendReqCount > 0
        ? `لديك ${this._pendingFriendReqCount} طلب صداقة`
        : "طلبات الصداقة";
    }

    const host = document.getElementById("sitePinnedAnnouncementHost");
    if (host) {
      const data = this._pinnedAnnouncementData;
      if (!data || !data.active || !data.text) {
        host.classList.add("hidden");
        host.innerHTML = "";
      } else {
        host.classList.remove("hidden");
        host.innerHTML = `
          <div class="site-pinned-banner">
            <span class="site-pinned-badge"><i class="fa-solid fa-thumbtack"></i> إعلان الإدارة</span>
            <span>${SodfaLayout.escapeHtmlSafe(data.text)}</span>
          </div>
        `;
      }
    }
  },

  renderHeader: function (pageType) {
    const headerTarget = document.getElementById("layout-header");
    if (!headerTarget) return;

    if (pageType === "auth") {
      headerTarget.innerHTML = `
        <div class="app-header-shell" style="text-align: center; padding: 14px 8px;">
          <div class="app-brand-emblem" style="width: 48px; height: 48px; font-size: 20px; margin: 0 auto 8px auto;">
            <i class="fa-solid fa-feather-pointed"></i>
          </div>
          <div style="font-size: 19px; font-weight: 900; color: #0f172a;">صدفة حلوة</div>
          <div style="font-size: 11px; font-weight: 700; color: #64748b; margin-top: 2px;">
            مجتمع التواصل والدردشة الراقية
          </div>
        </div>
      `;
      SodfaLayout.applyColorReplacementsToPage();
      return;
    }

    const userName = this.escapeHtmlSafe(this.userProfile ? this.userProfile.name : "مشترك");
    const userRank = this.escapeHtmlSafe(this.isAdmin() ? ((this.userProfile && this.userProfile.rank) ? this.userProfile.rank : "مدير الموقع") : ((this.userProfile && this.userProfile.rank) ? this.userProfile.rank : "عضو"));
    const userAvatar = (this.userProfile && this.userProfile.avatar) ? this.userProfile.avatar : "male.jpg";
    const vipFrameCls = this.getVipFrameClass(this.userProfile);

    let navStripHtml = "";
    for (let i = 0; i < this.navItems.length; i++) {
      const item = this.navItems[i];
      const isActive = item.key === this.activePage ? "active" : "";
      navStripHtml += `
        <a href="${item.url}" class="app-nav-pill ${isActive}" ${isActive ? 'id="activeAppNavPill"' : ''}>
          ${item.label} <i class="fa-solid ${item.icon}"></i>
        </a>
      `;
    }

    headerTarget.innerHTML = `
      <div class="app-header-shell" dir="rtl">
        <div class="app-top-bar">
          <a href="index.html" class="app-brand-link">
            <div class="app-brand-emblem">
              <i class="fa-solid fa-feather-pointed"></i>
            </div>
            <div class="app-brand-texts">
              <span class="app-brand-name">صدفة حلوة</span>
              <span class="app-brand-sub">
                <span class="app-live-pulse"></span> متصل الآن
              </span>
            </div>
          </a>

          <div class="app-action-dock">
            <a href="user-friends.html?tab=requests" class="app-icon-btn" id="headerFriendReqBtn" title="طلبات الصداقة">
              <i class="fa-solid fa-user-plus"></i>
              <span class="app-badge-counter" id="friendReqCountBadge">${this._pendingFriendReqCount}</span>
            </a>
            <a href="messages.html" class="app-icon-btn" title="الرسائل الخاصة">
              <i class="fa-solid fa-envelope"></i>
              <span class="app-badge-counter" id="msgCountBadge">${this._unreadMsgCount}</span>
            </a>
            <a href="notifications.html" class="app-icon-btn" title="الإشعارات">
              <i class="fa-solid fa-bell"></i>
              <span class="app-badge-counter" id="notifCountBadge">${this._unreadNotifCount}</span>
            </a>
            <button type="button" class="app-icon-btn app-menu-btn" id="drawerToggleBtn" title="القائمة الرئيسية">
              <i class="fa-solid fa-bars"></i>
            </button>
          </div>
        </div>

        <div class="app-user-strip">
          <a href="profile.html" class="app-user-link">
            <div class="app-avatar-wrap ${vipFrameCls}">
              ${this.renderVipCrown(this.userProfile)}
              <img src="${userAvatar}" class="app-avatar-img" alt="avatar">
              ${this.renderLevelBadge(this.userProfile ? this.userProfile.points : 0)}
              <span class="app-avatar-dot"></span>
            </div>
            <div class="app-user-meta">
              <span class="app-user-title" style="${this.getCustomNameStyle(this.userProfile)}">${userName} ${this.renderVipBadge(this.userProfile)} ${this.renderOrangeBadge(this.userProfile ? this.userProfile.points : 0)}</span>
              <span class="app-user-rank-tag">
                <i class="fa-solid fa-crown" style="font-size: 9px;"></i> ${userRank}
              </span>
            </div>
          </a>

          <div class="app-user-tools">
            ${this.isAdmin() ? `
              <a href="admin.html" class="app-admin-quick-btn" title="لوحة الإدارة">
                <i class="fa-solid fa-shield-halved"></i> الإدارة
              </a>
            ` : `
              <a href="edit-profile.html" class="app-mini-pill-link" title="تعديل الملف">
                <i class="fa-solid fa-pen"></i> تعديل
              </a>
            `}
            <a href="photos.html" class="app-mini-pill-link" title="رفع صورة">
              <i class="fa-solid fa-camera"></i>
            </a>
          </div>
        </div>

        <div class="app-nav-track" id="appNavTrackContainer">
          ${navStripHtml}
        </div>
      </div>

      <div id="sitePinnedAnnouncementHost" class="hidden"></div>

      <div class="drawer-overlay" id="sideDrawerOverlay">
        <div class="drawer-sidebar">
          <div class="drawer-header-table">
            <div class="drawer-close-cell">
              <button type="button" class="drawer-close" id="drawerCloseBtn" title="إغلاق">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div class="drawer-user-cell">
              <div style="display: inline-block; vertical-align: middle; text-align: right; margin-left: 8px;">
                <strong style="font-size: 13px; color: #0f172a; display: block;">${userName}</strong>
                <span style="font-size: 10px; color: #0284c7; font-weight: 800;">${userRank}</span>
              </div>
              <img src="${userAvatar}" class="drawer-avatar" alt="avatar">
            </div>
          </div>

          <div dir="rtl">
            ${this.isAdmin() ? `
              <a href="admin.html" class="drawer-item admin-only ${this.activePage === 'admin' ? 'active' : ''}">
                <i class="fa-solid fa-shield-halved"></i> لوحة الإدارة الخاصة
              </a>
            ` : ''}
            <a href="vip.html" class="drawer-item vip-drawer-btn ${this.activePage === 'vip' ? 'active' : ''}">
              <i class="fa-solid fa-crown"></i> الحسابات الملكية والترقية
            </a>
            <a href="index.html" class="drawer-item ${this.activePage === 'home' ? 'active' : ''}">
              <i class="fa-solid fa-house"></i> الرئيسية
            </a>
            <a href="profile.html" class="drawer-item ${this.activePage === 'profile' ? 'active' : ''}">
              <i class="fa-solid fa-user"></i> الملف الشخصي
            </a>
            <a href="edit-profile.html" class="drawer-item">
              <i class="fa-solid fa-user-pen"></i> تعديل الملف الشخصي
            </a>
            <a href="online.html" class="drawer-item ${this.activePage === 'online' ? 'active' : ''}">
              <i class="fa-solid fa-circle-dot"></i> المتواجدون الآن
            </a>
            <a href="members.html" class="drawer-item ${this.activePage === 'members' ? 'active' : ''}">
              <i class="fa-solid fa-users"></i> جميع المسجلين
            </a>
            <a href="chat.html" class="drawer-item ${this.activePage === 'chat' ? 'active' : ''}">
              <i class="fa-solid fa-comments"></i> غرفة الدردشة العامة
            </a>
            <a href="messages.html" class="drawer-item ${this.activePage === 'messages' ? 'active' : ''}">
              <i class="fa-solid fa-envelope"></i> الرسائل الخاصة
            </a>
            <a href="forum.html" class="drawer-item ${this.activePage === 'forums' || this.activePage === 'forum' ? 'active' : ''}">
              <i class="fa-solid fa-newspaper"></i> منتدى صدفة حلوة
            </a>
            <a href="user-friends.html" class="drawer-item ${this.activePage === 'friends' ? 'active' : ''}">
              <i class="fa-solid fa-user-group"></i> أصدقائي وطلبات الصداقة
            </a>
            <a href="user-photos.html" class="drawer-item">
              <i class="fa-solid fa-images"></i> ألبوم صوري
            </a>
            <a href="upload-photo.html" class="drawer-item ${this.activePage === 'photos' ? 'active' : ''}">
              <i class="fa-solid fa-cloud-arrow-up"></i> معرض وتنزيل الصور
            </a>
            <a href="photos.html" class="drawer-item">
              <i class="fa-solid fa-camera"></i> رفع صورة جديدة
            </a>
            <a href="notifications.html" class="drawer-item ${this.activePage === 'notifications' ? 'active' : ''}">
              <i class="fa-solid fa-bell"></i> الإشعارات
            </a>

            <button type="button" class="drawer-item ${this.deferredInstallPrompt ? '' : 'hidden'}" id="pwaInstallDrawerBtn" style="color: #059669;" onclick="SodfaLayout.triggerPwaInstall()">
              <i class="fa-solid fa-mobile-screen-button" style="color: #059669;"></i> تثبيت تطبيق صدفة حلوة
            </button>

            <button type="button" class="drawer-item" id="toggleSevenColorStudioBtn">
              <i class="fa-solid fa-palette"></i> تغيير ألوان الموقع (7 ألوان)
            </button>
            <div id="sevenColorStudioHost" class="hidden">
              ${SodfaLayout.renderSevenColorStudioHtml()}
            </div>

            <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(203, 213, 225, 0.7);">
              <button type="button" class="drawer-item" style="color: #e11d48;" id="drawerLogoutBtn">
                <i class="fa-solid fa-right-from-bracket" style="color: #e11d48;"></i> تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const navTrack = document.getElementById("appNavTrackContainer");
    const activePill = document.getElementById("activeAppNavPill");
    if (navTrack && activePill) {
      try {
        const trackRect = navTrack.getBoundingClientRect();
        const pillRect = activePill.getBoundingClientRect();
        const delta = (pillRect.left + pillRect.width / 2) - (trackRect.left + trackRect.width / 2);
        navTrack.scrollLeft += delta;
      } catch (e) {}
    }

    const overlay = document.getElementById("sideDrawerOverlay");
    const toggleBtn = document.getElementById("drawerToggleBtn");
    const closeBtn = document.getElementById("drawerCloseBtn");
    const logoutBtn = document.getElementById("drawerLogoutBtn");
    const studioToggleBtn = document.getElementById("toggleSevenColorStudioBtn");
    const studioHost = document.getElementById("sevenColorStudioHost");

    if (toggleBtn && overlay) {
      toggleBtn.onclick = () => overlay.classList.add("open");
    }
    if (closeBtn && overlay) {
      closeBtn.onclick = () => overlay.classList.remove("open");
    }
    if (overlay) {
      overlay.onclick = (e) => {
        if (e.target === overlay) overlay.classList.remove("open");
      };
    }
    if (studioToggleBtn && studioHost) {
      studioToggleBtn.onclick = () => {
        studioHost.classList.toggle("hidden");
        SodfaLayout.refreshColorStudioUi();
      };
    }
    if (logoutBtn) {
      logoutBtn.onclick = () => {
        if (confirm("هل تريد تسجيل الخروج؟")) this.logout();
      };
    }

    this.updateHeaderBadgesUI();

    if (this.currentUser && !this._listenersStarted) {
      this._listenersStarted = true;
      this.listenToUnreadNotifications();
      this.listenToUnreadMessages();
      this.listenToFriendRequests();
      this.listenToPinnedAnnouncement();
    }

    SodfaLayout.applyColorReplacementsToPage();
  },

  renderFooter: function () {
    const footerTarget = document.getElementById("layout-footer");
    if (!footerTarget) return;

    footerTarget.innerHTML = `
      <div class="glass-box footer-box">
        جميع الحقوق محفوظة لموقع صدفة حلوة <i class="fa-regular fa-copyright"></i> 2026
      </div>
    `;
    SodfaLayout.applyColorReplacementsToPage();
  },

  renderBottomBar: function () {
    let existing = document.getElementById("mobileBottomNavBar");
    if (existing) existing.remove();

    const bottomBar = document.createElement("div");
    bottomBar.id = "mobileBottomNavBar";
    bottomBar.className = "mobile-bottom-bar";

    const tabs = [
      { key: "home", label: "الرئيسية", icon: "fa-house", url: "index.html" },
      { key: "chat", label: "الدردشة", icon: "fa-comments", url: "chat.html" },
      { key: "forums", label: "المنتدى", icon: "fa-newspaper", url: "forum.html" },
      { key: "friends", label: "الأصدقاء", icon: "fa-user-group", url: "user-friends.html" },
      { key: "profile", label: "الملف", icon: "fa-user", url: "profile.html" }
    ];

    let html = `<div class="bottom-bar-table">`;
    for (let i = 0; i < tabs.length; i++) {
      const t = tabs[i];
      const activeCls = this.activePage === t.key ? "active" : "";
      html += `
        <div class="bottom-tab-cell">
          <a href="${t.url}" class="bottom-tab-item ${activeCls}">
            <i class="fa-solid ${t.icon}"></i>
            <span>${t.label}</span>
          </a>
        </div>
      `;
    }
    html += `</div>`;

    bottomBar.innerHTML = html;
    document.body.appendChild(bottomBar);
    SodfaLayout.applyColorReplacementsToPage();
  },

  uploadToImgBB: async function (file) {
    if (!file) throw new Error("لم يتم اختيار ملف");
    const extMatch = (file.name || "").match(/\.([a-zA-Z0-9]+)$/);
    let ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
    if (!["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) {
      if (file.type === "image/png") ext = "png";
      else if (file.type === "image/gif") ext = "gif";
      else if (file.type === "image/webp") ext = "webp";
      else ext = "jpg";
    }
    const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${ext}`;

    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${SUPABASE_BUCKET}/${uniqueName}`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`,
        "Content-Type": file.type || "image/jpeg"
      },
      body: file
    });

    if (!response.ok) {
      let errMsg = "فشل رفع الصورة";
      try {
        const errData = await response.json();
        if (errData && (errData.message || errData.error)) {
          errMsg = errData.message || errData.error;
        }
      } catch (e) {}
      throw new Error(errMsg);
    }

    return `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_BUCKET}/${uniqueName}`;
  },

  sendNotification: async function (targetUid, type, text, linkUrl) {
    if (!targetUid || !this.currentUser || targetUid === this.currentUser.uid) return;
    if (type === "message") return;
    let icon = "fa-bell";
    let color = "#0284c7";
    if (type === "like") {
      icon = "fa-heart";
      color = "#e11d48";
    } else if (type === "comment" || type === "reply") {
      icon = "fa-comment";
      color = "#0284c7";
    } else if (type === "friend") {
      icon = "fa-user-plus";
      color = "#10b981";
    } else if (type === "system") {
      icon = "fa-award";
      color = "#f59e0b";
    }

    const notifRef = push(ref(db, "notifications/" + targetUid));
    await set(notifRef, {
      id: notifRef.key,
      icon,
      color,
      text,
      linkUrl: linkUrl || "index.html",
      read: false,
      timestamp: Date.now()
    });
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
    const myFriendsRef = ref(db, "friends/" + this.currentUser.uid);
    onValue(myFriendsRef, (snapshot) => {
      let pending = 0;
      if (snapshot.exists()) {
        snapshot.forEach((child) => {
          const val = child.val();
          if (val && val.status === "pending_received") {
            pending++;
          }
        });
      }
      this._pendingFriendReqCount = pending;
      this.updateHeaderBadgesUI();
    });
  },

  listenToUnreadNotifications: function () {
    if (!this.currentUser) return;
    const notifRef = ref(db, "notifications/" + this.currentUser.uid);
    onValue(notifRef, (snapshot) => {
      let unread = 0;
      if (snapshot.exists()) {
        snapshot.forEach((child) => {
          const val = child.val();
          if (val && !val.read) unread++;
        });
      }
      this._unreadNotifCount = unread;
      this.updateHeaderBadgesUI();
    });
  },

  listenToUnreadMessages: function () {
    if (!this.currentUser) return;
    const myUid = this.currentUser.uid;
    const pmRef = ref(db, "privateMessages");
    onValue(pmRef, (snapshot) => {
      let unreadMsgs = 0;
      if (snapshot.exists()) {
        snapshot.forEach((roomChild) => {
          const roomId = roomChild.key || "";
          if (roomId.split("_").includes(myUid)) {
            roomChild.forEach((msgChild) => {
              const m = msgChild.val();
              if (m && m.senderUid !== myUid && !m.read) {
                unreadMsgs++;
              }
            });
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

      if (avatarFile) {
        avatarUrl = await this.uploadToImgBB(avatarFile);
      }

      const assignedRank = cred.user.uid === ADMIN_UID ? "مدير الموقع" : "عضو جديد";

      const profileData = {
        uid: cred.user.uid,
        name: name,
        email: email,
        gender: gender || "ذكر",
        avatar: avatarUrl,
        coverUrl: "",
        bio: "مرحباً بكم في ملفي الشخصي على موقع صدفة حلوة",
        city: "العراق",
        rank: assignedRank,
        points: 0,
        banned: false,
        createdAt: Date.now()
      };

      await set(ref(db, "users/" + cred.user.uid), profileData);
      await this.sendWelcomeMessageFromAdmin(cred.user.uid, name);
      this.isRegistering = false;
      window.location.replace("index.html");
    } catch (err) {
      this.isRegistering = false;
      throw err;
    }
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
        const assignedRank = user.uid === ADMIN_UID ? "مدير الموقع" : "عضو جديد";
        const newName = user.displayName || user.email.split("@")[0];
        const profileData = {
          uid: user.uid,
          name: newName,
          email: user.email,
          gender: "ذكر",
          avatar: user.photoURL || "male.jpg",
          coverUrl: "",
          bio: "مرحباً بكم في ملفي الشخصي على موقع صدفة حلوة",
          city: "العراق",
          rank: assignedRank,
          banned: false,
          createdAt: Date.now()
        };
        await set(userRef, profileData);
        await this.sendWelcomeMessageFromAdmin(user.uid, newName);
      }
      this.isRegistering = false;
      window.location.replace("index.html");
    } catch (err) {
      this.isRegistering = false;
      throw err;
    }
  },

  logout: async function () {
    if (this.currentUser) {
      await remove(ref(db, "online/" + this.currentUser.uid));
    }
    await signOut(auth);
    window.location.replace("sign-in.html");
  },

  init: function (options) {
    const pageType = (options && options.pageType) ? options.pageType : "app";
    this.activePage = (options && options.activePage) ? options.activePage : "home";
    this.onReadyCallback = (options && options.onReady) ? options.onReady : null;

    this.injectStyles();
    if (pageType === "app") {
      this.showSplash();
    }
    this.renderHeader(pageType);
    this.renderFooter();
    if (pageType === "app") {
      this.renderBottomBar();
    }

    onAuthStateChanged(auth, async (user) => {
      if (this.isRegistering) return;

      if (user) {
        if (pageType === "auth") {
          window.location.replace("index.html");
          return;
        }

        this.currentUser = user;
        const snap = await get(ref(db, "users/" + user.uid));
        if (snap.exists()) {
          this.userProfile = snap.val();
          if (user.uid === ADMIN_UID && !this.userProfile.rank) {
            this.userProfile.rank = "مدير الموقع";
            await update(ref(db, "users/" + user.uid), { rank: "مدير الموقع" });
          }
        } else {
          const assignedRank = user.uid === ADMIN_UID ? "مدير الموقع" : "عضو جديد";
          const newName = user.displayName || user.email.split("@")[0];
          this.userProfile = {
            uid: user.uid,
            name: newName,
            email: user.email,
            gender: "ذكر",
            avatar: user.photoURL || "male.jpg",
            coverUrl: "",
            bio: "مرحباً بكم في ملفي الشخصي",
            city: "العراق",
            rank: assignedRank,
            banned: false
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
        await set(onlineRef, {
          uid: user.uid,
          name: this.userProfile.name,
          avatar: this.userProfile.avatar,
          rank: this.userProfile.rank || "عضو",
          lastSeen: Date.now()
        });
        onDisconnect(onlineRef).remove();

        onValue(ref(db, "users/" + user.uid), async (liveSnap) => {
          if (!liveSnap.exists() && user.uid !== ADMIN_UID) {
            alert("تم حذف هذا الحساب من قبل إدارة الموقع.");
            await this.logout();
            return;
          }
          if (liveSnap.exists()) {
            const updatedProfile = liveSnap.val();
            if (updatedProfile.banned && user.uid !== ADMIN_UID) {
              alert("تم حظر هذا الحساب من قبل إدارة الموقع.");
              await this.logout();
              return;
            }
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
        if (pageType === "app") {
          window.location.replace("sign-in.html");
        }
      }
    });
  }
};

window.SodfaLayout = SodfaLayout;
export default SodfaLayout;
