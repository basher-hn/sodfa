/* layout.js - المحرك المركزي لموقع صدفة حلوة */
/* ستايل Neumorphism 3D الزجاجي اللامع بهوية تطبيقات الهواتف الذكية */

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

const IMGBB_API_KEY = "667663e1005fafc2386b8866e7849219";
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
  dbRefs: { ref, set, get, push, update, remove, onValue },
  authHelpers: { sendPasswordResetEmail },
  currentUser: null,
  userProfile: null,
  activePage: "home",
  isRegistering: false,
  onReadyCallback: null,
  selectedOldColor: DEFAULT_SEVEN_COLORS[0],
  selectedNewColor: "#3498DB",
  deferredInstallPrompt: null,

  navItems: [
    { key: "home", label: "الرئيسية", icon: "fa-house", url: "index.html" },
    { key: "online", label: "المتواجدون", icon: "fa-circle-dot", url: "online.html" },
    { key: "members", label: "المسجلين", icon: "fa-users", url: "members.html" },
    { key: "chat", label: "الدردشة", icon: "fa-comments", url: "chat.html" },
    { key: "forums", label: "المنتديات", icon: "fa-newspaper", url: "forum.html" },
    { key: "friends", label: "الأصدقاء", icon: "fa-user-group", url: "user-friends.html" },
    { key: "photos", label: "الصور", icon: "fa-images", url: "upload-photo.html" }
  ],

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
    const cDE = colorMap["#DEE9DF"] || "#DEE9DF";
    const cE3 = colorMap["#E3EBFA"] || "#E3EBFA";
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
      colorMap["#8A8EA9"] !== "#8A8EA9" ? colorMap["#8A8EA9"] : "#3498db";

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
      tMeta.content = "#3498db";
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
    toast.innerHTML = `<i class="fa-solid fa-circle-info" style="margin-left:5px;"></i> ${msg}`;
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

    if (!document.getElementById("sodfa-core-style")) {
      const style = document.createElement("style");
      style.id = "sodfa-core-style";
      style.textContent = `
        :root {
          --color-ice: #eef2f7;
          --color-ice-glow: #3498db;
          --color-gray-silver: #d1d9e6;
          --color-gray-dark: #5d6d7e;
          --color-white: #ffffff;
          --color-ink: #2c3e50;
          --color-ink-light: #34495e;
          --color-ink-navy: #3498db;
          --glass-bg: #eef2f7;
          --glass-border: 1px solid rgba(255, 255, 255, 0.85);
          --glass-shadow: 8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff;
        }

        * {
          box-sizing: border-box;
          -webkit-tap-highlight-color: transparent;
        }

        html, body {
          overscroll-behavior-y: none;
        }

        body {
          margin: 0;
          padding: 4px 6px 76px 6px;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: #eef2f7;
          color: #2c3e50;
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
          background: #eef2f7;
          z-index: 99999;
          text-align: center;
          padding-top: 34vh;
          transition: opacity 0.28s ease;
        }

        .sodfa-splash-card {
          display: inline-block;
          background: #eef2f7;
          border: 1px solid rgba(255, 255, 255, 0.92);
          border-radius: 6px;
          padding: 18px 28px;
          margin: 6px;
          box-shadow: 8px 8px 18px #d1d9e6, -8px -8px 18px #ffffff;
        }

        .sodfa-splash-logo {
          display: inline-block;
          width: 54px;
          height: 54px;
          line-height: 54px;
          border-radius: 6px;
          background: linear-gradient(135deg, #3498db 0%, #2471a3 100%);
          color: #ffffff;
          font-size: 24px;
          margin-bottom: 8px;
          box-shadow: 0 6px 16px rgba(52, 152, 219, 0.35);
        }

        .sodfa-splash-title {
          font-size: 18px;
          font-weight: 900;
          color: #1e293b;
        }

        .sodfa-splash-sub {
          font-size: 11px;
          font-weight: 700;
          color: #5d6d7e;
          margin-top: 4px;
        }

        .sodfa-app-toast {
          position: fixed;
          top: 14px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, #2980b9 0%, #1f618d 100%);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 6px;
          padding: 8px 14px;
          font-size: 12px;
          font-weight: 800;
          z-index: 99998;
          box-shadow: 0 6px 18px rgba(41, 128, 185, 0.38);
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

        /* التصميم الزجاجي المجسم 3D (Neumorphism) */
        .glass-box {
          background: #eef2f7;
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow: 8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff;
        }

        /* =========================================================
           هيدر التطبيق الذكي 3D الزجاجي (Native App Bar Look)
           ========================================================= */
        .app-header-shell {
          position: relative;
          background: linear-gradient(145deg, rgba(246, 249, 252, 0.94), rgba(232, 238, 246, 0.92));
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow: 0 10px 24px rgba(44, 62, 80, 0.08), 6px 6px 14px #d1d9e6, -6px -6px 14px #ffffff;
          overflow: hidden;
        }

        /* لمعة زجاجية علوية ناعمة */
        .app-header-gloss-line {
          position: absolute;
          top: 0;
          left: 8px;
          right: 8px;
          height: 2px;
          background: linear-gradient(90deg, rgba(52,152,219,0.1), rgba(52,152,219,0.65), rgba(52,152,219,0.1));
          border-radius: 6px;
        }

        .app-top-table {
          display: table;
          width: 100%;
          table-layout: fixed;
        }

        .app-actions-cell {
          display: table-cell;
          width: 132px;
          vertical-align: middle;
          text-align: left;
          white-space: nowrap;
        }

        .app-brand-cell {
          display: table-cell;
          vertical-align: middle;
          text-align: right;
        }

        .app-brand-link {
          display: inline-block;
          text-decoration: none;
          vertical-align: middle;
        }

        .app-brand-texts {
          display: inline-block;
          vertical-align: middle;
          text-align: right;
          margin-left: 8px;
        }

        .app-brand-name {
          display: block;
          font-size: 16.5px;
          font-weight: 900;
          color: #1e293b;
          line-height: 1.15;
          letter-spacing: 0.2px;
        }

        .app-brand-tagline {
          display: block;
          font-size: 9.5px;
          font-weight: 700;
          color: #5d6d7e;
          margin-top: 2px;
        }

        .app-live-pulse {
          display: inline-block;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #2ecc71;
          margin-left: 3px;
          vertical-align: middle;
          box-shadow: 0 0 6px #2ecc71;
        }

        .app-brand-emblem {
          display: inline-block;
          width: 38px;
          height: 38px;
          line-height: 38px;
          text-align: center;
          border-radius: 6px;
          background: linear-gradient(135deg, #3498db 0%, #2471a3 100%);
          color: #ffffff;
          font-size: 16px;
          vertical-align: middle;
          border: 1px solid rgba(255, 255, 255, 0.65);
          box-shadow: 0 5px 12px rgba(52, 152, 219, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.55);
        }

        .app-action-dock {
          display: inline-block;
          background: rgba(238, 242, 247, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 6px;
          padding: 3px;
          box-shadow: inset 2px 2px 5px #d1d9e6, inset -2px -2px 5px #ffffff;
        }

        .app-icon-btn {
          display: inline-block;
          position: relative;
          width: 34px;
          height: 34px;
          line-height: 34px;
          text-align: center;
          background: linear-gradient(145deg, #f4f7fb, #e5ebf3);
          color: #2980b9;
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 6px;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 2px 2px 5px #cfd8e5, -2px -2px 5px #ffffff;
          font-size: 13.5px;
          margin: 0 1px;
          padding: 0;
          vertical-align: middle;
          transition: all 0.2s ease;
        }

        .app-icon-btn:active {
          box-shadow: inset 2px 2px 4px #cbd5e1, inset -2px -2px 4px #ffffff;
          transform: scale(0.96);
        }

        .app-menu-btn {
          background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
          color: #ffffff !important;
          border: none;
          box-shadow: 0 3px 8px rgba(52, 152, 219, 0.35);
        }

        .app-badge-counter {
          position: absolute;
          top: -4px;
          left: -3px;
          min-width: 15px;
          height: 15px;
          line-height: 14px;
          background: linear-gradient(135deg, #ff5e62, #e74c3c);
          color: #ffffff;
          font-size: 9px;
          font-weight: 900;
          padding: 0 3px;
          border-radius: 6px;
          border: 1.5px solid #ffffff;
          box-shadow: 0 2px 4px rgba(231, 76, 60, 0.4);
          text-align: center;
        }

        /* شريط ملف العضو المصغر داخل الهيدر */
        .app-user-strip {
          margin-top: 8px;
          background: rgba(255, 255, 255, 0.62);
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 6px;
          padding: 6px 8px;
          box-shadow: inset 2px 2px 5px rgba(209, 217, 230, 0.65), inset -2px -2px 5px #ffffff;
        }

        .app-user-table {
          display: table;
          width: 100%;
        }

        .app-user-tools-cell {
          display: table-cell;
          vertical-align: middle;
          text-align: left;
          white-space: nowrap;
        }

        .app-user-profile-cell {
          display: table-cell;
          vertical-align: middle;
          text-align: right;
        }

        .app-user-link {
          display: inline-block;
          text-decoration: none;
          vertical-align: middle;
        }

        .app-user-meta {
          display: inline-block;
          vertical-align: middle;
          text-align: right;
          margin-left: 8px;
        }

        .app-user-title {
          display: block;
          font-size: 12.5px;
          font-weight: 900;
          color: #2c3e50;
          max-width: 135px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.25;
        }

        .app-user-rank-tag {
          display: inline-block;
          background: rgba(52, 152, 219, 0.13);
          color: #2980b9;
          border: 1px solid rgba(52, 152, 219, 0.25);
          border-radius: 6px;
          padding: 1px 6px;
          font-size: 9.5px;
          font-weight: 800;
          margin-top: 2px;
        }

        .app-avatar-wrap {
          position: relative;
          display: inline-block;
          width: 38px;
          height: 38px;
          padding: 2px;
          border-radius: 6px;
          background: #eef2f7;
          box-shadow: 2px 2px 5px #cfd8e5, -2px -2px 5px #ffffff;
          vertical-align: middle;
        }

        .app-avatar-img {
          width: 100%;
          height: 100%;
          border-radius: 5px;
          object-fit: cover;
          border: 1.5px solid #ffffff;
          display: block;
        }

        .app-avatar-dot {
          position: absolute;
          bottom: -2px;
          left: -2px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #2ecc71;
          border: 2px solid #ffffff;
        }

        .app-mini-pill-link {
          display: inline-block;
          background: #eef2f7;
          color: #3498db;
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 6px;
          padding: 5px 8px;
          font-size: 10.5px;
          font-weight: 800;
          text-decoration: none;
          box-shadow: 2px 2px 5px #d1d9e6, -2px -2px 5px #ffffff;
          margin-right: 3px;
          vertical-align: middle;
        }

        .app-admin-quick-btn {
          display: inline-block;
          background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
          color: #ffffff !important;
          border-radius: 6px;
          padding: 5px 8px;
          font-size: 10.5px;
          font-weight: 800;
          text-decoration: none;
          box-shadow: 0 3px 8px rgba(52, 152, 219, 0.32);
          vertical-align: middle;
        }

        /* شريط التبويبات المدمج كشريط تطبيقات */
        .app-nav-track {
          margin-top: 8px;
          background: rgba(209, 217, 230, 0.36);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 6px;
          padding: 4px;
          white-space: nowrap;
          overflow-x: auto;
          scrollbar-width: none;
          box-shadow: inset 2px 2px 4px rgba(185, 196, 212, 0.55), inset -2px -2px 4px rgba(255, 255, 255, 0.8);
        }

        .app-nav-track::-webkit-scrollbar {
          display: none;
        }

        .app-nav-pill {
          display: inline-block;
          padding: 6px 10px;
          margin: 0 2px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 800;
          color: #4a607a;
          text-decoration: none;
          vertical-align: middle;
          transition: all 0.2s ease;
        }

        .app-nav-pill i {
          margin-left: 4px;
          font-size: 11px;
          color: #3498db;
        }

        .app-nav-pill.active {
          background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
          color: #ffffff;
          box-shadow: 0 3px 10px rgba(52, 152, 219, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.45);
        }

        .app-nav-pill.active i {
          color: #ffffff;
        }

        /* القائمة الجانبية 3D المتنقلة (Drawer) بدون flex */
        .drawer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(30, 41, 59, 0.48);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          z-index: 1000;
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
        }

        .drawer-overlay.open {
          opacity: 1;
          visibility: visible;
        }

        .drawer-sidebar {
          position: fixed;
          top: 0;
          right: -285px;
          width: 272px;
          height: 100%;
          background: rgba(238, 242, 247, 0.98);
          backdrop-filter: blur(16px);
          box-shadow: -8px 0 26px rgba(30, 41, 59, 0.25);
          z-index: 1001;
          transition: right 0.3s cubic-bezier(0.1, 0.9, 0.2, 1);
          padding: 12px;
          border-left: 1px solid rgba(255, 255, 255, 0.9);
          overflow-y: auto;
        }

        .drawer-overlay.open .drawer-sidebar {
          right: 0;
        }

        .drawer-header-table {
          display: table;
          width: 100%;
          padding-bottom: 10px;
          border-bottom: 1px solid #d1d9e6;
          margin-bottom: 10px;
        }

        .drawer-close-cell {
          display: table-cell;
          width: 36px;
          vertical-align: middle;
          text-align: left;
        }

        .drawer-user-cell {
          display: table-cell;
          vertical-align: middle;
          text-align: right;
        }

        .drawer-avatar {
          width: 44px;
          height: 44px;
          border-radius: 6px;
          object-fit: cover;
          border: 2px solid #3498db;
          vertical-align: middle;
          margin-left: 8px;
        }

        .drawer-close {
          display: inline-block;
          width: 32px;
          height: 32px;
          line-height: 30px;
          text-align: center;
          border-radius: 6px;
          background: #eef2f7;
          color: #e74c3c;
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow: 3px 3px 6px #d1d9e6, -3px -3px 6px #ffffff;
          cursor: pointer;
          padding: 0;
        }

        .drawer-item {
          display: block;
          width: 100%;
          padding: 9px 12px;
          margin: 6px 0;
          border-radius: 6px;
          text-decoration: none;
          text-align: right;
          color: #2c3e50;
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          font-size: 12.5px;
          font-weight: bold;
          background: #eef2f7;
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow: 4px 4px 8px #d1d9e6, -4px -4px 8px #ffffff;
          transition: all 0.2s;
          cursor: pointer;
        }

        .drawer-item:active {
          box-shadow: inset 2px 2px 5px #d1d9e6, inset -2px -2px 5px #ffffff;
        }

        .drawer-item.active {
          background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
          color: #ffffff;
          border: none;
          box-shadow: 0 4px 10px rgba(52, 152, 219, 0.35);
        }

        .drawer-item i {
          display: inline-block;
          width: 20px;
          text-align: center;
          font-size: 13.5px;
          color: #3498db;
          margin-right: 8px;
          vertical-align: middle;
        }

        .drawer-item.active i {
          color: #ffffff;
        }

        .drawer-item.admin-only {
          background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
          color: #ffffff;
          border: none;
        }

        .drawer-item.admin-only i {
          color: #ffffff;
        }

        /* لوحة التحكم بالألوان السبعة */
        .color-studio-box {
          background: #eef2f7;
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow: inset 3px 3px 6px #d1d9e6, inset -3px -3px 6px #ffffff;
          border-radius: 6px;
          padding: 8px;
          margin: 6px 0;
        }

        .color-studio-title {
          font-size: 12px;
          font-weight: bold;
          color: #3498db;
          margin-bottom: 6px;
        }

        .old-color-chip {
          display: inline-block;
          width: calc(33.33% - 6px);
          margin: 3px;
          padding: 6px 4px;
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          background: #eef2f7;
          box-shadow: 2px 2px 5px #d1d9e6, -2px -2px 5px #ffffff;
          text-align: center;
          cursor: pointer;
          vertical-align: top;
        }

        .old-color-chip.selected-old {
          border: 2px solid #3498db;
        }

        .old-color-swatch {
          display: block;
          width: 100%;
          height: 20px;
          border-radius: 6px;
          border: 1px solid rgba(0, 0, 0, 0.15);
          margin-bottom: 3px;
        }

        .old-color-hex {
          display: block;
          font-size: 9px;
          font-weight: bold;
          color: #2c3e50;
        }

        .new-color-dot-btn {
          display: inline-block;
          width: 24px;
          height: 24px;
          border-radius: 6px;
          margin: 2px;
          border: 1px solid rgba(0, 0, 0, 0.15);
          cursor: pointer;
        }

        .new-color-dot-btn.picked-new {
          border: 2px solid #2c3e50;
          box-shadow: 0 0 0 2px #3498db;
        }

        /* شريط التنقل السفلي الثابت للجوال (بدون flex) */
        .mobile-bottom-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: rgba(238, 242, 247, 0.96);
          backdrop-filter: blur(15px);
          -webkit-backdrop-filter: blur(15px);
          border-top: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 -6px 16px rgba(163, 177, 198, 0.25);
          padding: 5px 0;
          z-index: 999;
        }

        .bottom-bar-table {
          display: table;
          width: 100%;
          max-width: 500px;
          margin: 0 auto;
          table-layout: fixed;
          text-align: center;
        }

        .bottom-tab-cell {
          display: table-cell;
          vertical-align: middle;
        }

        .bottom-tab-item {
          display: block;
          text-decoration: none;
          color: #5d6d7e;
          font-size: 10px;
          font-weight: bold;
        }

        .bottom-tab-item i {
          display: inline-block;
          font-size: 15px;
          padding: 5px 12px;
          border-radius: 6px;
          margin-bottom: 2px;
          transition: all 0.2s;
        }

        .bottom-tab-item span {
          display: block;
        }

        .bottom-tab-item.active {
          color: #3498db;
        }

        .bottom-tab-item.active i {
          background: #eef2f7;
          color: #3498db;
          box-shadow: inset 3px 3px 6px #d1d9e6, inset -3px -3px 6px #ffffff;
        }

        /* حقول الإدخال والأزرار 3D المشتركة */
        .glass-input, .glass-textarea {
          display: block;
          width: 100%;
          padding: 8px 10px;
          margin: 6px 0;
          border-radius: 6px;
          border: 2px dashed rgba(52, 152, 219, 0.35);
          background: #eef2f7;
          color: #2c3e50;
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          font-size: 13px;
          text-align: right;
          box-shadow: inset 4px 4px 8px #d1d9e6, inset -4px -4px 8px #ffffff;
          outline: none;
        }

        .glass-textarea {
          min-height: 75px;
          resize: vertical;
        }

        .input-group-table {
          display: table;
          width: 100%;
          margin: 6px 0;
          background: #eef2f7;
          border: 1px solid rgba(255, 255, 255, 0.75);
          border-radius: 6px;
          box-shadow: inset 4px 4px 8px #d1d9e6, inset -4px -4px 8px #ffffff;
        }

        .input-icon-cell {
          display: table-cell;
          width: 38px;
          text-align: center;
          vertical-align: middle;
          color: #3498db;
          font-size: 14px;
          border-left: 1px solid rgba(52, 152, 219, 0.15);
        }

        .input-field-cell {
          display: table-cell;
          vertical-align: middle;
        }

        .clean-input {
          width: 100%;
          border: none;
          background: transparent;
          padding: 9px 10px;
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          font-size: 13px;
          color: #2c3e50;
          text-align: right;
          outline: none;
        }

        .btn-3d {
          display: inline-block;
          background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
          color: #ffffff;
          border: none;
          border-radius: 6px;
          padding: 8px 14px;
          margin: 4px;
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 4px 4px 10px rgba(52, 152, 219, 0.32), -2px -2px 6px rgba(255, 255, 255, 0.8);
          text-align: center;
        }

        .btn-3d:active {
          transform: scale(0.97);
        }

        .btn-full {
          display: block;
          width: 100%;
          margin: 6px 0;
          padding: 10px 8px;
          font-size: 13px;
        }

        .btn-soft {
          background: #eef2f7;
          color: #3498db;
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow: 4px 4px 8px #d1d9e6, -4px -4px 8px #ffffff;
        }

        .btn-emerald {
          background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
          color: #ffffff;
        }

        .btn-amber {
          background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
          color: #ffffff;
        }

        .btn-violet {
          background: linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%);
          color: #ffffff;
        }

        .btn-danger {
          background: #eef2f7;
          color: #e74c3c;
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow: 3px 3px 6px #d1d9e6, -3px -3px 6px #ffffff;
        }

        .btn-google-3d {
          display: block;
          width: 100%;
          margin: 6px 0;
          padding: 10px 8px;
          border-radius: 6px;
          background: #eef2f7;
          color: #2c3e50;
          font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
          font-size: 13px;
          font-weight: bold;
          cursor: pointer;
          border: 1px solid rgba(255, 255, 255, 0.85);
          box-shadow: 4px 4px 8px #d1d9e6, -4px -4px 8px #ffffff;
        }

        .google-icon-badge {
          color: #ea4335;
          font-size: 15px;
          margin-left: 6px;
          vertical-align: middle;
        }

        .auth-card {
          max-width: 440px;
          margin: 14px auto;
          padding: 12px;
          text-align: center;
        }

        .auth-welcome-icon {
          display: inline-block;
          width: 52px;
          height: 52px;
          line-height: 52px;
          border-radius: 6px;
          margin: 6px;
          font-size: 22px;
          color: #ffffff;
          background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
          box-shadow: 4px 4px 10px rgba(52, 152, 219, 0.35);
        }

        .auth-divider {
          margin: 12px 0;
          padding: 4px;
          font-size: 11px;
          color: #5d6d7e;
          border-bottom: 1px solid #d1d9e6;
          line-height: 0.1em;
        }

        .auth-divider span {
          background: #eef2f7;
          padding: 0 10px;
          border-radius: 6px;
        }

        .rank-badge {
          display: inline-block;
          background: rgba(52, 152, 219, 0.12);
          color: #3498db;
          border: 1px solid rgba(52, 152, 219, 0.25);
          border-radius: 6px;
          padding: 2px 6px;
          margin: 1px 3px;
          font-size: 10px;
          font-weight: bold;
        }

        .status-banner {
          background: #eef2f7;
          color: #3498db;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 6px;
          padding: 8px;
          margin: 6px 4px;
          font-size: 12px;
          text-align: center;
          font-weight: bold;
          box-shadow: inset 4px 4px 8px #d1d9e6, inset -4px -4px 8px #ffffff;
        }

        .section-heading {
          display: block;
          font-size: 14px;
          font-weight: bold;
          color: #2c3e50;
          padding: 6px 2px;
          margin: 4px;
          border-bottom: 2px dashed rgba(52, 152, 219, 0.25);
        }

        .section-heading i {
          color: #3498db;
          margin-left: 5px;
        }

        .site-pinned-banner {
          background: linear-gradient(135deg, #2980b9 0%, #1f618d 100%);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.45);
          border-radius: 6px;
          padding: 8px 10px;
          margin: 6px;
          font-size: 12px;
          font-weight: bold;
          box-shadow: 0 4px 12px rgba(41, 128, 185, 0.3);
          text-align: right;
          line-height: 1.5;
        }

        .site-pinned-badge {
          display: inline-block;
          background: rgba(255, 255, 255, 0.22);
          color: #ffffff;
          border-radius: 6px;
          padding: 2px 7px;
          font-size: 10px;
          margin-left: 6px;
          border: 1px solid rgba(255, 255, 255, 0.35);
        }


        /* ===== نافذة الرسائل الخاصة السريعة من الهيدر (3D زجاجي لامع بدون flex) ===== */
        .sodfa-pm-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(30, 41, 59, 0.46);
          backdrop-filter: blur(7px);
          -webkit-backdrop-filter: blur(7px);
          z-index: 99992;
          padding: 8px;
          overflow-y: auto;
        }

        .sodfa-pm-modal-card {
          max-width: 480px;
          margin: 16px auto;
          padding: 8px;
          border-radius: 6px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(232, 240, 248, 0.92));
          border-top: 1px solid #ffffff;
          border-left: 1px solid rgba(255, 255, 255, 0.9);
          border-right: 1px solid rgba(255, 255, 255, 0.9);
          border-bottom: 3px solid rgba(52, 152, 219, 0.35);
          box-shadow: 0 14px 30px rgba(30, 41, 59, 0.25), inset 0 1px 2px #ffffff;
          text-align: right;
        }

        .sodfa-pm-modal-head {
          background: linear-gradient(180deg, #4aa8e8 0%, #3498db 49%, #2471a3 51%, #1f618d 100%);
          color: #ffffff;
          border-top: 1px solid rgba(255, 255, 255, 0.7);
          border-bottom: 2px solid rgba(0, 0, 0, 0.28);
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          font-size: 13.5px;
          font-weight: 900;
          box-shadow: 0 5px 12px rgba(52, 152, 219, 0.32), inset 0 1px 1px rgba(255, 255, 255, 0.65);
        }

        .sodfa-pm-thread-item {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(236, 243, 250, 0.88));
          border-top: 1px solid #ffffff;
          border-left: 1px solid rgba(255, 255, 255, 0.85);
          border-right: 4px solid #3498db;
          border-bottom: 2px solid rgba(52, 152, 219, 0.22);
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          cursor: pointer;
          box-shadow: 0 5px 12px rgba(52, 152, 219, 0.14), inset 0 1px 1px #ffffff;
        }

        .sodfa-pm-thread-item.has-unread {
          background: linear-gradient(180deg, #f3f9ff 0%, #dfeefb 100%);
          border-right-color: #27ae60;
        }

        .sodfa-pm-ava-box {
          position: relative;
          float: right;
          width: 46px;
          height: 46px;
          padding: 8px;
          margin: 6px;
          border-radius: 6px;
          background: linear-gradient(180deg, #ffffff, #e6eef7);
          border-top: 1px solid #ffffff;
          border-bottom: 2px solid rgba(52, 152, 219, 0.25);
          box-shadow: 0 4px 10px rgba(52, 152, 219, 0.16), inset 0 1px 1px #ffffff;
          box-sizing: content-box;
        }

        .sodfa-pm-ava-box img {
          width: 46px;
          height: 46px;
          border-radius: 6px;
          object-fit: cover;
          display: block;
        }

        .sodfa-pm-online-dot {
          position: absolute;
          bottom: 4px;
          left: 4px;
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background: #2ecc71;
          border: 2px solid #ffffff;
          box-shadow: 0 0 6px rgba(46, 204, 113, 0.8);
        }

        .sodfa-pm-left-meta {
          float: left;
          text-align: left;
          padding: 8px;
          margin: 6px;
        }

        .sodfa-pm-unread-num {
          display: inline-block;
          background: linear-gradient(180deg, #32e074 0%, #25d366 50%, #16a085 100%);
          color: #ffffff;
          font-size: 11px;
          font-weight: 900;
          padding: 8px;
          margin: 6px;
          border-radius: 6px;
          border-top: 1px solid rgba(255, 255, 255, 0.75);
          border-bottom: 2px solid rgba(0, 0, 0, 0.25);
          box-shadow: 0 3px 8px rgba(37, 211, 102, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.6);
        }

        .sodfa-pm-seen-ticks {
          color: #0284c7;
          font-weight: 900;
          margin-left: 4px;
        }

        .sodfa-pm-quick-msg {
          padding: 8px;
          margin: 6px;
          border-radius: 6px;
          font-size: 12.5px;
          font-weight: 600;
          line-height: 1.5;
          -webkit-user-select: none;
          user-select: none;
          -webkit-touch-callout: none;
          cursor: pointer;
        }

        .sodfa-pm-quick-msg.mine {
          float: right;
          max-width: 82%;
          background: linear-gradient(180deg, #5ab4f0 0%, #3498db 50%, #2471a3 100%);
          color: #ffffff;
          border-top: 1px solid rgba(255, 255, 255, 0.7);
          border-bottom: 2px solid rgba(0, 0, 0, 0.28);
          box-shadow: 0 5px 12px rgba(52, 152, 219, 0.32), inset 0 1px 1px rgba(255, 255, 255, 0.6);
        }

        .sodfa-pm-quick-msg.theirs {
          float: left;
          max-width: 82%;
          background: linear-gradient(180deg, #ffffff 0%, #eef3f8 100%);
          color: #2c3e50;
          border-top: 1px solid #ffffff;
          border-bottom: 2px solid rgba(52, 152, 219, 0.22);
          box-shadow: 0 4px 10px rgba(44, 62, 80, 0.12), inset 0 1px 1px #ffffff;
        }

        .footer-box {
          text-align: center;
          font-size: 11px;
          color: #5d6d7e;
        }
      `;
      document.head.appendChild(style);
    }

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
          <span class="old-color-hex" style="color:#3498db;">← ${currentAssigned}</span>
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

        <div style="font-size:10.5px; color:#5d6d7e; margin-bottom:4px;">
          1. اختر اللون القديم المراد تغييره:
        </div>
        <div>${oldCardsHtml}</div>

        <div style="font-size:10.5px; color:#5d6d7e; margin:8px 0 4px 0;">
          2. اختر اللون الجديد للون <strong style="color:#2c3e50;">${activeOld}</strong>:
        </div>
        <div style="text-align:center;">${paletteDotsHtml}</div>

        <div style="margin-top:6px;">
          <input type="text" id="customReplacementHexInput" class="glass-input" style="margin:4px 0; padding:6px; font-size:11px; text-align:left;" value="${activeNew}" placeholder="#3498DB" />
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

  renderHeader: function (pageType) {
    const headerTarget = document.getElementById("layout-header");
    if (!headerTarget) return;

    if (pageType === "auth") {
      headerTarget.innerHTML = `
        <div class="app-header-shell" style="text-align: center; padding: 12px 8px;">
          <div class="app-header-gloss-line"></div>
          <div class="app-brand-emblem" style="width: 44px; height: 44px; line-height: 44px; font-size: 19px; margin-bottom: 6px;">
            <i class="fa-solid fa-feather-pointed"></i>
          </div>
          <div style="font-size: 19px; font-weight: 900; color: #1e293b;">صدفة حلوة</div>
          <div style="font-size: 11px; font-weight: 700; color: #5d6d7e; margin-top: 2px;">
            مجتمع التواصل والدردشة الراقية
          </div>
        </div>
      `;
      SodfaLayout.applyColorReplacementsToPage();
      return;
    }

    const userName = this.userProfile ? this.userProfile.name : "مشترك";
    const userRank = this.isAdmin() ? ((this.userProfile && this.userProfile.rank) ? this.userProfile.rank : "مدير الموقع") : ((this.userProfile && this.userProfile.rank) ? this.userProfile.rank : "عضو");
    const userAvatar = (this.userProfile && this.userProfile.avatar)
      ? this.userProfile.avatar
      : "male.jpg";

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
      <div class="app-header-shell">
        <div class="app-header-gloss-line"></div>

        <!-- الصف الأول: أيقونات التحكم السريعة يساراً + شعار وهوية التطبيق يميناً -->
        <div class="app-top-table">
          <div class="app-actions-cell">
            <div class="app-action-dock">
              <button type="button" class="app-icon-btn app-menu-btn" id="drawerToggleBtn" title="القائمة الرئيسية">
                <i class="fa-solid fa-bars"></i>
              </button>
              <button type="button" id="headerQuickMsgBtn" class="app-icon-btn" title="الرسائل الخاصة">
                <i class="fa-solid fa-envelope"></i>
                <span class="app-badge-counter" id="msgCountBadge">0</span>
              </button>
              <a href="notifications.html" class="app-icon-btn" title="الإشعارات">
                <i class="fa-solid fa-bell"></i>
                <span class="app-badge-counter" id="notifCountBadge">0</span>
              </a>
            </div>
          </div>

          <div class="app-brand-cell">
            <a href="index.html" class="app-brand-link">
              <div class="app-brand-texts">
                <span class="app-brand-name">صدفة حلوة</span>
                <span class="app-brand-tagline">
                  مجتمع التواصل <span class="app-live-pulse"></span>
                </span>
              </div>
              <div class="app-brand-emblem">
                <i class="fa-solid fa-feather-pointed"></i>
              </div>
            </a>
          </div>
        </div>

        <!-- الصف الثاني: كبسولة العضو الشخصية على اليمين + أزرار سريعة على اليسار -->
        <div class="app-user-strip">
          <div class="app-user-table">
            <div class="app-user-tools-cell">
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

            <div class="app-user-profile-cell">
              <a href="profile.html" class="app-user-link">
                <div class="app-user-meta">
                  <span class="app-user-title">${userName}</span>
                  <span class="app-user-rank-tag">
                    ${userRank} <i class="fa-solid fa-crown" style="font-size: 8.5px;"></i>
                  </span>
                </div>
                <div class="app-avatar-wrap">
                  <img src="${userAvatar}" class="app-avatar-img" alt="avatar">
                  <span class="app-avatar-dot"></span>
                </div>
              </a>
            </div>
          </div>
        </div>

        <!-- الصف الثالث: شريط تنقل التطبيق المدمج -->
        <div class="app-nav-track" id="appNavTrackContainer">
          ${navStripHtml}
        </div>
      </div>

      <div id="sitePinnedAnnouncementHost" class="hidden"></div>

      <!-- القائمة الجانبية (Drawer) -->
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
                <strong style="font-size: 13px; color: #2c3e50; display: block;">${userName}</strong>
                <span style="font-size: 10px; color: #3498db; font-weight: bold;">${userRank}</span>
              </div>
              <img src="${userAvatar}" class="drawer-avatar" alt="avatar">
            </div>
          </div>

          <div>
            ${this.isAdmin() ? `
              <a href="admin.html" class="drawer-item admin-only ${this.activePage === 'admin' ? 'active' : ''}">
                لوحة الإدارة الخاصة <i class="fa-solid fa-shield-halved"></i>
              </a>
            ` : ''}
            <a href="index.html" class="drawer-item ${this.activePage === 'home' ? 'active' : ''}">
              الرئيسية <i class="fa-solid fa-house"></i>
            </a>
            <a href="profile.html" class="drawer-item ${this.activePage === 'profile' ? 'active' : ''}">
              الملف الشخصي <i class="fa-solid fa-user"></i>
            </a>
            <a href="edit-profile.html" class="drawer-item">
              تعديل الملف الشخصي <i class="fa-solid fa-user-pen"></i>
            </a>
            <a href="online.html" class="drawer-item ${this.activePage === 'online' ? 'active' : ''}">
              المتواجدون الآن <i class="fa-solid fa-circle-dot"></i>
            </a>
            <a href="members.html" class="drawer-item ${this.activePage === 'members' ? 'active' : ''}">
              جميع المسجلين <i class="fa-solid fa-users"></i>
            </a>
            <a href="chat.html" class="drawer-item ${this.activePage === 'chat' ? 'active' : ''}">
              غرفة الدردشة العامة <i class="fa-solid fa-comments"></i>
            </a>
            <a href="messages.html" class="drawer-item ${this.activePage === 'messages' ? 'active' : ''}">
              الرسائل الخاصة <i class="fa-solid fa-envelope"></i>
            </a>
            <a href="forum.html" class="drawer-item ${this.activePage === 'forums' || this.activePage === 'forum' ? 'active' : ''}">
              منتدى صدفة حلوة <i class="fa-solid fa-newspaper"></i>
            </a>
            <a href="user-friends.html" class="drawer-item ${this.activePage === 'friends' ? 'active' : ''}">
              أصدقائي <i class="fa-solid fa-user-group"></i>
            </a>
            <a href="user-photos.html" class="drawer-item">
              ألبوم صوري <i class="fa-solid fa-images"></i>
            </a>
            <a href="upload-photo.html" class="drawer-item ${this.activePage === 'photos' ? 'active' : ''}">
              معرض وتنزيل الصور <i class="fa-solid fa-cloud-arrow-up"></i>
            </a>
            <a href="photos.html" class="drawer-item">
              رفع صورة جديدة <i class="fa-solid fa-camera"></i>
            </a>
            <a href="notifications.html" class="drawer-item ${this.activePage === 'notifications' ? 'active' : ''}">
              الإشعارات <i class="fa-solid fa-bell"></i>
            </a>

            <!-- زر تثبيت التطبيق على الهاتف -->
            <button type="button" class="drawer-item ${this.deferredInstallPrompt ? '' : 'hidden'}" id="pwaInstallDrawerBtn" style="color: #27ae60;" onclick="SodfaLayout.triggerPwaInstall()">
              تثبيت تطبيق صدفة حلوة <i class="fa-solid fa-mobile-screen-button" style="color: #27ae60;"></i>
            </button>

            <!-- زر فتح/إغلاق لوحة التحكم بالألوان السبعة -->
            <button type="button" class="drawer-item" id="toggleSevenColorStudioBtn">
              تغيير ألوان الموقع (7 ألوان) <i class="fa-solid fa-palette"></i>
            </button>
            <div id="sevenColorStudioHost" class="hidden">
              ${SodfaLayout.renderSevenColorStudioHtml()}
            </div>

            <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid #d1d9e6;">
              <button type="button" class="drawer-item" style="color: #e74c3c;" id="drawerLogoutBtn">
                تسجيل الخروج <i class="fa-solid fa-right-from-bracket" style="color: #e74c3c;"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    // تمرير شريط الأقسام تلقائياً لإظهار القسم النشط
    const activePill = document.getElementById("activeAppNavPill");
    if (activePill && activePill.scrollIntoView) {
      try {
        activePill.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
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
    const quickMsgBtn = document.getElementById("headerQuickMsgBtn");
    if (quickMsgBtn) {
      quickMsgBtn.onclick = () => this.openQuickMessagesModal();
    }

    if (logoutBtn) {
      logoutBtn.onclick = () => {
        if (confirm("هل تريد تسجيل الخروج؟")) this.logout();
      };
    }

    if (this.currentUser) {
      this.listenToUnreadNotifications();
      this.listenToUnreadMessages();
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
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
      method: "POST",
      body: formData
    });
    const data = await response.json();
    if (data && data.success) {
      return data.data.url;
    }
    throw new Error("فشل رفع الصورة");
  },

  sendNotification: async function (targetUid, type, text, linkUrl) {
    if (!targetUid || !this.currentUser || targetUid === this.currentUser.uid) return;
    if (type === "message") return;
    let icon = "fa-bell";
    let color = "#3498db";
    if (type === "like") {
      icon = "fa-heart";
      color = "#e74c3c";
    } else if (type === "comment" || type === "reply") {
      icon = "fa-comment";
      color = "#3498db";
    } else if (type === "friend") {
      icon = "fa-user-plus";
      color = "#2ecc71";
    } else if (type === "message") {
      icon = "fa-envelope";
      color = "#3498db";
    } else if (type === "system") {
      icon = "fa-award";
      color = "#f39c12";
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
      const host = document.getElementById("sitePinnedAnnouncementHost");
      if (!host) return;
      if (!snap.exists()) {
        host.classList.add("hidden");
        host.innerHTML = "";
        return;
      }
      const data = snap.val();
      if (!data || !data.active || !data.text) {
        host.classList.add("hidden");
        host.innerHTML = "";
        return;
      }
      host.classList.remove("hidden");
      host.innerHTML = `
        <div class="site-pinned-banner">
          <span class="site-pinned-badge"><i class="fa-solid fa-thumbtack"></i> إعلان الإدارة</span>
          <span>${data.text}</span>
        </div>
      `;
    });
  },

  listenToUnreadNotifications: function () {
    if (!this.currentUser) return;
    const notifRef = ref(db, "notifications/" + this.currentUser.uid);
    onValue(notifRef, (snapshot) => {
      const badgeEl = document.getElementById("notifCountBadge");
      if (!badgeEl) return;

      let unread = 0;
      if (snapshot.exists()) {
        snapshot.forEach((child) => {
          const val = child.val();
          if (!val.read) unread++;
        });
      }
      badgeEl.innerText = unread;
    });
  },

  listenToUnreadMessages: function () {
    if (!this.currentUser) return;
    const myUid = this.currentUser.uid;
    const pmRef = ref(db, "privateMessages");
    onValue(pmRef, (snapshot) => {
      const badgeEl = document.getElementById("msgCountBadge");
      if (!badgeEl) return;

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
      badgeEl.innerText = unreadMsgs;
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


  _quickPmUnsub: null,
  _quickPmOnline: {},
  _quickPmUsers: {},
  _quickPmThreadList: [],
  _quickPmActivePartner: null,
  _quickPmActiveRoomUnsub: null,
  _quickPmActiveMsgs: {},
  _quickPmSelectedKey: null,
  _quickPmPressTimer: null,

  openQuickMessagesModal: async function () {
    if (!this.currentUser) {
      window.location.href = "messages.html";
      return;
    }

    let overlay = document.getElementById("sodfaQuickPmOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "sodfaQuickPmOverlay";
      overlay.className = "sodfa-pm-modal-overlay";
      overlay.onclick = (e) => {
        if (e.target === overlay) SodfaLayout.closeQuickMessagesModal();
      };
      overlay.innerHTML = `
        <div class="sodfa-pm-modal-card" onclick="event.stopPropagation()">
          <div class="sodfa-pm-modal-head clearfix">
            <button type="button" class="btn-3d btn-soft" style="float:left; margin:0; padding:8px;" onclick="SodfaLayout.closeQuickMessagesModal()">
              <i class="fa-solid fa-xmark"></i>
            </button>
            <div style="padding:8px; margin:0; display:inline-block;">
              <i class="fa-solid fa-envelope"></i> الرسائل الخاصة
            </div>
          </div>

          <div id="sodfaQuickPmThreadsPane">
            <div class="status-banner">جاري تحميل المحادثات...</div>
          </div>

          <div id="sodfaQuickPmRoomPane" class="hidden">
            <div class="glass-box clearfix" style="padding:8px; margin:6px;">
              <button type="button" class="btn-3d btn-soft" style="float:left; padding:8px; margin:6px;" onclick="SodfaLayout.backQuickPmThreads()">
                <i class="fa-solid fa-arrow-left"></i> المحادثات
              </button>
              <div id="sodfaQuickPmPartnerTitle" style="font-size:13.5px; font-weight:900; color:#2980b9; padding:8px; margin:6px;">المحادثة</div>
              <div id="sodfaQuickPmPartnerSub" style="font-size:11px; font-weight:700; color:#5d6d7e; padding:8px; margin:6px;"></div>
            </div>

            <div id="sodfaQuickPmStage" class="glass-box" style="height:250px; overflow-y:auto; padding:8px; margin:6px;"></div>

            <div class="glass-box" style="padding:8px; margin:6px;">
              <input type="text" id="sodfaQuickPmInput" class="glass-input" style="padding:8px; margin:6px; width:auto; display:block;" placeholder="اكتب رسالتك هنا..." onkeydown="if(event.key==='Enter') SodfaLayout.sendQuickPmMessage()">
              <div style="text-align:left; padding:8px; margin:6px;">
                <button type="button" class="btn-3d" style="padding:8px; margin:6px;" onclick="SodfaLayout.sendQuickPmMessage()">
                  <i class="fa-solid fa-paper-plane"></i> إرسال
                </button>
                <a id="sodfaQuickPmFullPageLink" href="messages.html" class="btn-3d btn-soft" style="padding:8px; margin:6px;">
                  فتح الصفحة الكاملة
                </a>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    overlay.classList.remove("hidden");
    SodfaLayout.backQuickPmThreads();

    try {
      const uSnap = await get(ref(db, "users"));
      SodfaLayout._quickPmUsers = {};
      if (uSnap.exists()) {
        uSnap.forEach((c) => {
          const val = c.val() || {};
          SodfaLayout._quickPmUsers[val.uid || c.key] = { uid: val.uid || c.key, ...val };
        });
      }
    } catch (e) {}

    onValue(ref(db, "online"), (oSnap) => {
      SodfaLayout._quickPmOnline = oSnap.val() || {};
      SodfaLayout.renderQuickPmThreads();
    });

    const myUid = SodfaLayout.currentUser.uid;
    if (SodfaLayout._quickPmUnsub) {
      SodfaLayout._quickPmUnsub();
    }
    SodfaLayout._quickPmUnsub = onValue(ref(db, "privateMessages"), (snap) => {
      const threads = [];
      if (snap.exists()) {
        snap.forEach((roomChild) => {
          const roomId = roomChild.key || "";
          const parts = roomId.split("_");
          if (parts.includes(myUid)) {
            const partnerUid = parts[0] === myUid ? parts[1] : parts[0];
            let lastMsg = null;
            let unreadCount = 0;
            roomChild.forEach((mChild) => {
              const m = mChild.val();
              if (!m || typeof m !== "object") return;
              if (!lastMsg || (m.timestamp || 0) > (lastMsg.timestamp || 0)) {
                lastMsg = m;
              }
              if (m.senderUid !== myUid && !m.read) {
                unreadCount++;
              }
            });
            if (lastMsg) {
              threads.push({ partnerUid, lastMsg, unreadCount });
            }
          }
        });
      }
      threads.sort((a, b) => (b.lastMsg.timestamp || 0) - (a.lastMsg.timestamp || 0));
      SodfaLayout._quickPmThreadList = threads;
      SodfaLayout.renderQuickPmThreads();
    });
  },

  renderQuickPmThreads: function () {
    const pane = document.getElementById("sodfaQuickPmThreadsPane");
    if (!pane || !this.currentUser) return;
    const myUid = this.currentUser.uid;
    const list = SodfaLayout._quickPmThreadList || [];

    if (list.length === 0) {
      pane.innerHTML = `
        <div class="status-banner" style="padding:8px; margin:6px;">لا توجد رسائل خاصة حالياً</div>
        <div style="text-align:center; padding:8px; margin:6px;">
          <a href="messages.html" class="btn-3d" style="padding:8px; margin:6px;">الانتقال إلى الرسائل الخاصة</a>
        </div>
      `;
      return;
    }

    let html = "";
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      const u = SodfaLayout._quickPmUsers[t.partnerUid] || {};
      const name = u.name || t.lastMsg.senderName || "مشترك";
      const avatar = u.avatar || t.lastMsg.senderAvatar || (u.gender === "أنثى" ? "female.jpg" : "male.jpg");
      const isOnline = !!SodfaLayout._quickPmOnline[t.partnerUid];
      const isReadByPartner = t.lastMsg.senderUid === myUid && !!t.lastMsg.read && !isOnline && t.unreadCount === 0;
      const preview = t.lastMsg.text ? t.lastMsg.text : (t.lastMsg.imageUrl ? "📷 صورة مرفقة" : "رسالة");

      html += `
        <div class="sodfa-pm-thread-item clearfix ${t.unreadCount > 0 ? "has-unread" : ""}" onclick="SodfaLayout.openQuickPmConversation('${t.partnerUid}')">
          <div class="sodfa-pm-left-meta">
            <div style="font-size:10px; font-weight:700; color:#667781;">${SodfaLayout.formatTime(t.lastMsg.timestamp)}</div>
            ${t.unreadCount > 0 ? `<span class="sodfa-pm-unread-num">${t.unreadCount}</span>` : ""}
          </div>
          <div class="sodfa-pm-ava-box">
            <img src="${avatar}" alt="صورة">
            ${isOnline ? `<span class="sodfa-pm-online-dot"></span>` : ""}
          </div>
          <div style="overflow:hidden; padding:8px; margin:6px;">
            <div style="font-size:13.5px; font-weight:900; color:#2980b9;">${name}</div>
            <div style="font-size:11.5px; font-weight:600; color:#5d6d7e; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${isReadByPartner ? `<span class="sodfa-pm-seen-ticks">✓✓</span>` : ""}${preview}
            </div>
          </div>
        </div>
      `;
    }

    html += `
      <div style="text-align:center; padding:8px; margin:6px;">
        <a href="messages.html" class="btn-3d btn-soft" style="padding:8px; margin:6px;">إدارة كافة المحادثات والتعديل</a>
      </div>
    `;
    pane.innerHTML = html;
  },

  backQuickPmThreads: function () {
    if (SodfaLayout._quickPmActiveRoomUnsub) {
      SodfaLayout._quickPmActiveRoomUnsub();
      SodfaLayout._quickPmActiveRoomUnsub = null;
    }
    SodfaLayout._quickPmActivePartner = null;
    const threadsPane = document.getElementById("sodfaQuickPmThreadsPane");
    const roomPane = document.getElementById("sodfaQuickPmRoomPane");
    if (threadsPane) threadsPane.classList.remove("hidden");
    if (roomPane) roomPane.classList.add("hidden");
  },

  openQuickPmConversation: function (partnerUid) {
    if (!this.currentUser) return;
    if (SodfaLayout._quickPmActiveRoomUnsub) {
      SodfaLayout._quickPmActiveRoomUnsub();
      SodfaLayout._quickPmActiveRoomUnsub = null;
    }
    SodfaLayout._quickPmActivePartner = partnerUid;
    const myUid = this.currentUser.uid;
    const roomId = [myUid, partnerUid].sort().join("_");
    const u = SodfaLayout._quickPmUsers[partnerUid] || {};
    const name = u.name || "مشترك";
    const isOnline = !!SodfaLayout._quickPmOnline[partnerUid];

    document.getElementById("sodfaQuickPmThreadsPane").classList.add("hidden");
    document.getElementById("sodfaQuickPmRoomPane").classList.remove("hidden");
    document.getElementById("sodfaQuickPmPartnerTitle").innerText = name;
    document.getElementById("sodfaQuickPmPartnerSub").innerHTML = isOnline
      ? `<span style="color:#27ae60;"><i class="fa-solid fa-circle-dot"></i> متصل الآن</span> — اضغط مطولاً على رسالتك لحذفها`
      : `غير متصل حالياً — اضغط مطولاً على رسالتك لحذفها`;
    document.getElementById("sodfaQuickPmFullPageLink").href = "messages.html?uid=" + partnerUid;

    SodfaLayout._quickPmActiveRoomUnsub = onValue(ref(db, "privateMessages/" + roomId), async (snap) => {
      const stage = document.getElementById("sodfaQuickPmStage");
      if (!stage) return;
      SodfaLayout._quickPmActiveMsgs = {};
      const readUpdates = {};
      const arr = [];

      if (snap.exists()) {
        snap.forEach((child) => {
          const m = child.val();
          if (!m || typeof m !== "object") return;
          const obj = { key: child.key, ...m };
          SodfaLayout._quickPmActiveMsgs[child.key] = obj;
          arr.push(obj);
          if (m.senderUid !== myUid && !m.read) {
            readUpdates[`privateMessages/${roomId}/${child.key}/read`] = true;
          }
        });
      }

      if (Object.keys(readUpdates).length > 0) {
        try { await update(ref(db), readUpdates); } catch (e) {}
      }

      arr.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
      if (arr.length === 0) {
        stage.innerHTML = `<div class="status-banner" style="padding:8px; margin:6px;">لا توجد رسائل في هذه المحادثة</div>`;
        return;
      }

      let html = "";
      for (let i = 0; i < arr.length; i++) {
        const m = arr[i];
        const mine = m.senderUid === myUid;
        html += `
          <div class="clearfix" style="padding:8px; margin:6px;">
            <div class="sodfa-pm-quick-msg ${mine ? "mine" : "theirs"}"
              ontouchstart="SodfaLayout.beginQuickMsgPress('${m.key}')"
              ontouchend="SodfaLayout.cancelQuickMsgPress()"
              ontouchmove="SodfaLayout.cancelQuickMsgPress()"
              onmousedown="SodfaLayout.beginQuickMsgPress('${m.key}')"
              onmouseup="SodfaLayout.cancelQuickMsgPress()"
              onmouseleave="SodfaLayout.cancelQuickMsgPress()"
              oncontextmenu="event.preventDefault(); SodfaLayout.promptDeleteQuickMsg('${m.key}')">
              <div>${m.text || (m.imageUrl ? "📷 صورة مرفقة" : "")}</div>
              <div style="font-size:9.5px; opacity:0.85; margin-top:4px; text-align:left;">
                ${SodfaLayout.formatTime(m.timestamp)} ${mine ? (m.read ? "✓✓" : "✓") : ""}
              </div>
            </div>
          </div>
        `;
      }
      stage.innerHTML = html;
      stage.scrollTop = stage.scrollHeight;
    });
  },

  beginQuickMsgPress: function (msgKey) {
    clearTimeout(SodfaLayout._quickPmPressTimer);
    SodfaLayout._quickPmPressTimer = setTimeout(() => {
      SodfaLayout.promptDeleteQuickMsg(msgKey);
    }, 480);
  },

  cancelQuickMsgPress: function () {
    clearTimeout(SodfaLayout._quickPmPressTimer);
  },

  promptDeleteQuickMsg: async function (msgKey) {
    clearTimeout(SodfaLayout._quickPmPressTimer);
    if (!this.currentUser || !SodfaLayout._quickPmActivePartner) return;
    const m = SodfaLayout._quickPmActiveMsgs[msgKey];
    if (!m) return;
    const canDel = m.senderUid === this.currentUser.uid || this.isAdmin();
    if (!canDel) {
      SodfaLayout.showToast("يمكنك حذف رسائلك الخاصة فقط");
      return;
    }
    if (!confirm("هل تريد حذف هذه الرسالة؟")) return;
    const roomId = [this.currentUser.uid, SodfaLayout._quickPmActivePartner].sort().join("_");
    try {
      await remove(ref(db, `privateMessages/${roomId}/${msgKey}`));
      SodfaLayout.showToast("تم حذف الرسالة ✓");
    } catch (e) {
      SodfaLayout.showToast("تعذر حذف الرسالة");
    }
  },

  sendQuickPmMessage: async function () {
    if (!this.currentUser || !SodfaLayout._quickPmActivePartner) return;
    const inp = document.getElementById("sodfaQuickPmInput");
    const txt = (inp ? inp.value : "").trim();
    if (!txt) return;
    const roomId = [this.currentUser.uid, SodfaLayout._quickPmActivePartner].sort().join("_");
    const msgRef = push(ref(db, "privateMessages/" + roomId));
    try {
      await set(msgRef, {
        id: msgRef.key,
        senderUid: this.currentUser.uid,
        senderName: this.userProfile ? this.userProfile.name : "مشترك",
        senderAvatar: (this.userProfile && this.userProfile.avatar) ? this.userProfile.avatar : "male.jpg",
        receiverUid: SodfaLayout._quickPmActivePartner,
        text: txt,
        imageUrl: "",
        read: false,
        timestamp: Date.now()
      });
      if (inp) inp.value = "";
    } catch (e) {
      SodfaLayout.showToast("تعذر إرسال الرسالة");
    }
  },

  closeQuickMessagesModal: function () {
    SodfaLayout.backQuickPmThreads();
    if (SodfaLayout._quickPmUnsub) {
      SodfaLayout._quickPmUnsub();
      SodfaLayout._quickPmUnsub = null;
    }
    const overlay = document.getElementById("sodfaQuickPmOverlay");
    if (overlay) overlay.classList.add("hidden");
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
            this.userProfile = updatedProfile;
            this.renderHeader("app");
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
