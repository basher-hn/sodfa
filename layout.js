/* layout.js - المحرك المركزي لموقع صدفة حلوة */
/* ستايل نيومورفيزم #eef2f7 و #E0E5EC مع السمائي #3498db و #2980b9 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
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
  "#09A8EC", "#0284C7", "#1E3A8A", "#0F172A", "#0D9488", "#14B8A6",
  "#059669", "#10B981", "#71ADB7", "#8A8EA9", "#909CF9", "#7C3AED",
  "#9333EA", "#E11D48", "#EC4899", "#D97706", "#F59E0B", "#EA580C",
  "#C1E0C8", "#DEE9DF", "#E3EBFA", "#F1F5F9", "#64748B", "#334155"
];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const SodfaLayout = {
  auth,
  db,
  ADMIN_UID,
  dbRefs: { ref, set, get, push, update, remove, onValue },
  currentUser: null,
  userProfile: null,
  activePage: "home",
  isRegistering: false,
  onReadyCallback: null,
  selectedOldColor: DEFAULT_SEVEN_COLORS[0],
  selectedNewColor: "#3498DB",

  navItems: [
    { key: "home", label: "الرئيسية", icon: "fa-home", url: "index.html" },
    { key: "online", label: "المتواجدون", icon: "fa-circle", url: "online.html" },
    { key: "members", label: "المسجلين", icon: "fa-users", url: "members.html" },
    { key: "chat", label: "الدردشة", icon: "fa-comments", url: "chat.html" },
    { key: "forums", label: "المنتديات", icon: "fa-newspaper-o", url: "forum.html" },
    { key: "friends", label: "الأصدقاء", icon: "fa-user-plus", url: "user-friends.html" },
    { key: "photos", label: "الصور", icon: "fa-picture-o", url: "upload-photo.html" }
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
      colorMap["#8A8EA9"] !== "#8A8EA9" ? colorMap["#8A8EA9"] : "#3498DB";

    const accentSoft =
      colorMap["#E3EBFA"] !== "#E3EBFA" ? colorMap["#E3EBFA"] :
      colorMap["#C1E0C8"] !== "#C1E0C8" ? colorMap["#C1E0C8"] :
      colorMap["#DEE9DF"] !== "#DEE9DF" ? colorMap["#DEE9DF"] : "#EEF2F7";

    const accentBorder =
      colorMap["#71ADB7"] !== "#71ADB7" ? colorMap["#71ADB7"] :
      colorMap["#8A8EA9"] !== "#8A8EA9" ? colorMap["#8A8EA9"] : "#71ADB7";

    dynStyle.textContent = `
      body {
        background-color: ${accentSoft} !important;
        color: ${c8A} !important;
      }

      .navtop,
      .master-header,
      .bar1top,
      .button,
      .btn-master-node,
      .btn-master-dl,
      .action-pill.button.liked,
      .page-nav-btn.button.btn-master-node:not(:disabled),
      .feed-divider-bar.master-header.bar1top {
        background: linear-gradient(135deg, ${accentPrimary} 0%, ${c71} 100%) !important;
        color: #ffffff !important;
        border-color: ${accentBorder} !important;
      }

      .blok,
      .bar1,
      .info,
      .imperial-bar,
      .curtain-menu,
      .file-display-card,
      .master-card,
      .online-panel-3d.blok,
      .publisher-body-box.blok,
      .pagination-card-3d.blok {
        background: ${accentSoft} !important;
        border-color: ${accentBorder} !important;
      }

      a,
      .section-heading,
      .post-author-name,
      .comment-author {
        color: ${accentPrimary} !important;
      }

      .rank-badge,
      .master-badge,
      .online-count-tag.master-badge {
        background: ${cC1} !important;
        color: #2c3e50 !important;
        border-color: ${c71} !important;
      }
    `;
  },

  injectStyles: function () {
    if (!document.getElementById("fa-library")) {
      const fa = document.createElement("link");
      fa.id = "fa-library";
      fa.rel = "stylesheet";
      fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css";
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
          --color-ink-light: #2c3e50;
          --color-ink-navy: #3498db;
          --glass-bg: #eef2f7;
          --glass-border: 1px solid rgba(255, 255, 255, 0.8);
          --glass-shadow: 8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff;
        }

        * {
          box-sizing: border-box;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
          -webkit-tap-highlight-color: transparent;
        }

        .fa {
          font-family: 'FontAwesome' !important;
        }

        body {
          margin: 0;
          padding: 6px 6px 74px 6px;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
          font-weight: 700;
          font-size: 16px;
          line-height: 1.6;
          text-align: right;
          background-color: #E0E5EC;
          color: #2c3e50;
        }

        img {
          max-width: 100%;
          height: auto;
        }

        .site-wrapper.bashir-master-node {
          max-width: 500px;
          width: 100%;
          margin: 6px auto;
          padding: 8px;
          background: #eef2f7;
          border-radius: 8px;
          box-shadow: 15px 15px 30px #d1d9e6, -15px -15px 30px #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.8);
          overflow: visible;
        }

        .clearfix::after {
          content: "";
          display: table;
          clear: both;
        }

        .hidden {
          display: none !important;
        }

        /* بطاقة نيومورفيزم مستخرجة من main-css و index */
        .blok.glass-box {
          border: 1px solid rgba(255, 255, 255, 0.8);
          background-color: #E0E5EC;
          padding: 8px;
          border-radius: 8px;
          box-shadow: 9px 9px 16px #B8BFC9, -9px -9px 16px #FFFFFF;
          text-align: center;
          margin: 6px;
          max-width: none;
        }

        /* الهيدر */
        .bashir-ghost-nav.imperial-bar.mobile-header-3d {
          background: #eef2f7;
          padding: 8px;
          display: block;
          border-radius: 8px;
          margin: 6px;
          box-shadow: 8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.8);
          position: relative;
          z-index: 9999;
        }

        .navtop.master-header.mobile-brand-row {
          text-align: center;
          padding: 10px 14px;
          background: linear-gradient(135deg, #3498db, #2980b9);
          border-radius: 8px;
          box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
          margin-bottom: 8px;
          display: block;
          color: #ffffff;
        }

        .imperial-logo.navlogo.mobile-brand-title {
          font-size: 19px;
          font-weight: 900;
          color: #ffffff;
          text-decoration: none;
          display: inline-block;
          text-shadow: 1px 1px 4px rgba(0, 0, 0, 0.2);
        }

        .logo-shell {
          background: #eef2f7;
          width: 34px;
          height: 34px;
          line-height: 34px;
          display: inline-block;
          text-align: center;
          border-radius: 8px;
          color: #3498db;
          margin-left: 6px;
          vertical-align: middle;
          box-shadow: inset 3px 3px 6px #d1d9e6, inset -3px -3px 6px #ffffff;
        }

        .mobile-user-bar {
          display: block;
          width: 100%;
          padding: 2px;
        }

        .mobile-user-pill {
          float: right;
          display: inline-block;
          background: #eef2f7;
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 8px;
          padding: 6px 8px;
          text-decoration: none;
          color: #2c3e50;
          box-shadow: 4px 4px 8px #d1d9e6, -4px -4px 8px #ffffff;
          vertical-align: middle;
        }

        .mobile-user-avatar {
          float: right;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          object-fit: cover;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
          margin-left: 6px;
        }

        .mobile-user-info {
          float: right;
          text-align: right;
        }

        .mobile-user-name {
          display: block;
          font-size: 11px;
          font-weight: 800;
          color: #2c3e50;
          max-width: 90px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mobile-user-rank {
          display: block;
          font-size: 9px;
          color: #5d6d7e;
          font-weight: 700;
        }

        .mobile-header-actions {
          float: left;
          padding-top: 2px;
        }

        .toggle-btn.navtoggle.mob-icon-btn {
          display: inline-block;
          position: relative;
          width: 36px;
          height: 36px;
          line-height: 36px;
          text-align: center;
          margin: 0 2px;
          background: #eef2f7;
          color: #3498db;
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 8px;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 4px 4px 8px #d1d9e6, -4px -4px 8px #ffffff;
          font-size: 15px;
          padding: 0;
          vertical-align: middle;
        }

        .toggle-btn.navtoggle.mob-icon-btn:active {
          box-shadow: inset 2px 2px 5px #d1d9e6, inset -2px -2px 5px #ffffff;
        }

        .mob-notif-badge {
          position: absolute;
          top: -4px;
          left: -4px;
          background: #e74c3c;
          color: #ffffff;
          font-size: 9px;
          font-weight: bold;
          padding: 1px 4px;
          line-height: normal;
          border-radius: 6px;
          border: 1px solid #ffffff;
        }

        /* شريط التمرير الأفقي العلوي */
        .mob-nav-strip {
          white-space: nowrap;
          overflow-x: auto;
          padding: 6px 2px;
          margin-top: 6px;
          scrollbar-width: none;
        }
        .mob-nav-strip::-webkit-scrollbar {
          display: none;
        }

        .mob-nav-pill {
          display: inline-block;
          background: #eef2f7;
          color: #5d6d7e;
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 8px;
          padding: 6px 10px;
          margin: 0 3px;
          font-size: 11px;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 3px 3px 6px #d1d9e6, -3px -3px 6px #ffffff;
        }

        .mob-nav-pill.active {
          background: linear-gradient(135deg, #3498db, #2980b9);
          color: #ffffff;
          box-shadow: 0 4px 10px rgba(52, 152, 219, 0.3);
        }

        /* القائمة الجانبية المتنقلة (Drawer) */
        .drawer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(44, 62, 80, 0.45);
          backdrop-filter: blur(6px);
          z-index: 10000;
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
        }

        .drawer-overlay.open {
          opacity: 1;
          visibility: visible;
        }

        .curtain-menu.drawer-sidebar {
          display: block;
          opacity: 1;
          position: fixed;
          top: 0;
          right: -290px;
          width: 280px;
          height: 100%;
          background: rgba(238, 242, 247, 0.98);
          backdrop-filter: blur(15px);
          box-shadow: 10px 10px 20px rgba(163, 177, 198, 0.35);
          z-index: 10001;
          transition: right 0.3s ease;
          padding: 8px;
          margin: 0;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.8);
          overflow-y: auto;
        }

        .drawer-overlay.open .curtain-menu.drawer-sidebar {
          right: 0;
        }

        .drawer-header {
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(52, 152, 219, 0.15);
          margin-bottom: 8px;
        }

        .drawer-avatar {
          float: right;
          width: 44px;
          height: 44px;
          border-radius: 8px;
          object-fit: cover;
          border: 2px solid #ffffff;
          box-shadow: 3px 3px 6px #d1d9e6, -3px -3px 6px #ffffff;
          margin-left: 8px;
        }

        .drawer-close {
          float: left;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #eef2f7;
          color: #e74c3c;
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 3px 3px 6px #d1d9e6, -3px -3px 6px #ffffff;
          cursor: pointer;
        }

        .drawer-item {
          display: block;
          width: 100%;
          padding: 9px 10px;
          margin: 6px 0;
          border-radius: 8px;
          text-decoration: none;
          color: #2c3e50;
          font-size: 12.5px;
          font-weight: 700;
          background: #eef2f7;
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 4px 4px 8px #d1d9e6, -4px -4px 8px #ffffff;
          text-align: right;
          cursor: pointer;
          overflow: hidden;
        }

        .drawer-item:active {
          box-shadow: inset 2px 2px 5px #d1d9e6, inset -2px -2px 5px #ffffff;
        }

        .drawer-item.active {
          background: linear-gradient(135deg, #3498db, #2980b9);
          color: #ffffff;
        }

        .drawer-item i {
          float: right;
          width: 20px;
          line-height: 18px;
          text-align: center;
          font-size: 13px;
          margin-left: 8px;
          color: #3498db;
        }

        .drawer-item.active i {
          color: #ffffff;
        }

        .drawer-item.admin-only {
          background: #eef2f7;
          color: #2c3e50;
        }

        /* لوحة التحكم بالألوان السبعة */
        .color-studio-box.input-deep-zone {
          background: #eef2f7;
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 8px;
          padding: 8px;
          margin: 6px 0;
          box-shadow: inset 4px 4px 8px #d1d9e6, inset -4px -4px 8px #ffffff;
        }

        .color-studio-title {
          font-size: 12px;
          font-weight: 800;
          color: #3498db;
          margin-bottom: 6px;
        }

        .old-color-chip {
          display: inline-block;
          width: calc(33.33% - 6px);
          margin: 3px;
          padding: 6px 4px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.8);
          background: #eef2f7;
          box-shadow: 3px 3px 6px #d1d9e6, -3px -3px 6px #ffffff;
          text-align: center;
          cursor: pointer;
          vertical-align: top;
        }

        .old-color-chip.selected-old {
          box-shadow: inset 2px 2px 5px #d1d9e6, inset -2px -2px 5px #ffffff;
          border: 1px solid #3498db;
        }

        .old-color-swatch {
          display: block;
          width: 100%;
          height: 20px;
          border-radius: 6px;
          border: 1px solid rgba(44, 62, 80, 0.2);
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
          border: 2px solid #ffffff;
          box-shadow: 2px 2px 4px #d1d9e6;
          cursor: pointer;
        }

        .new-color-dot-btn.picked-new {
          border: 2px solid #3498db;
        }

        /* شريط التنقل السفلي الثابت */
        .mobile-bottom-bar.imperial-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: #eef2f7;
          border-top: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff;
          padding: 6px 0;
          margin: 0;
          border-radius: 0;
          z-index: 9990;
          display: block;
          text-align: center;
        }

        .bottom-tab-item {
          display: inline-block;
          text-decoration: none;
          color: #5d6d7e;
          font-size: 10px;
          font-weight: 700;
          width: 19%;
          text-align: center;
          vertical-align: middle;
        }

        .bottom-tab-item i {
          display: block;
          width: 34px;
          margin: 0 auto 2px auto;
          font-size: 15px;
          padding: 4px;
          border-radius: 8px;
        }

        .bottom-tab-item.active {
          color: #3498db;
        }

        .bottom-tab-item.active i {
          background: #eef2f7;
          color: #3498db;
          box-shadow: inset 3px 3px 6px #d1d9e6, inset -3px -3px 6px #ffffff;
        }

        /* حقول الإدخال والأزرار المستخرجة من main-css و index */
        .textbox.glass-input, .textarea.glass-textarea {
          display: block;
          width: 100%;
          padding: 8px;
          margin: 6px 0;
          border-radius: 8px;
          border: none;
          background: #E0E5EC;
          color: #2c3e50;
          font-size: 13px;
          text-align: right;
          box-shadow: inset 4px 4px 8px #B8BFC9, inset -4px -4px 8px #FFFFFF;
          outline: none;
        }

        .textarea.glass-textarea {
          min-height: 75px;
          height: auto;
          resize: vertical;
        }

        .input-group-table {
          display: table;
          width: 100%;
          margin: 6px 0;
          background: #E0E5EC;
          border-radius: 8px;
          box-shadow: inset 4px 4px 8px #B8BFC9, inset -4px -4px 8px #FFFFFF;
        }

        .input-icon-cell {
          display: table-cell;
          width: 38px;
          text-align: center;
          vertical-align: middle;
          color: #3498db;
          font-size: 14px;
          border-left: 1px solid rgba(184, 191, 201, 0.5);
        }

        .input-field-cell {
          display: table-cell;
          vertical-align: middle;
        }

        .clean-input {
          width: 100%;
          border: none;
          background: transparent;
          padding: 8px;
          font-size: 13px;
          color: #2c3e50;
          text-align: right;
          outline: none;
        }

        .button.btn-master-node.btn-3d {
          display: inline-block;
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #3498db, #2980b9);
          color: #ffffff;
          border: none;
          border-radius: 8px;
          padding: 8px 12px;
          margin: 6px;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 4px 4px 10px #d1d9e6, -4px -4px 10px #ffffff;
          text-align: center;
          transition: all 0.3s ease;
        }

        .button.btn-master-node.btn-3d:active {
          transform: translateY(1px);
        }

        .btn-full {
          display: block;
          width: calc(100% - 12px);
          margin: 6px;
          padding: 10px;
          font-size: 13px;
        }

        .btn-soft {
          background: #eef2f7 !important;
          color: #3498db !important;
          border: 1px solid rgba(255, 255, 255, 0.8) !important;
        }

        .btn-emerald {
          background: linear-gradient(135deg, #3498db, #2980b9) !important;
        }

        .btn-amber {
          background: linear-gradient(135deg, #3498db, #2980b9) !important;
        }

        .btn-violet {
          background: linear-gradient(135deg, #3498db, #2980b9) !important;
        }

        .button.btn-del.btn-master-del.btn-danger {
          background: #eef2f7 !important;
          color: #e74c3c !important;
          box-shadow: 3px 3px 6px #d1d9e6, -3px -3px 6px #ffffff !important;
        }

        .btn-google-3d {
          display: block;
          width: calc(100% - 12px);
          margin: 6px;
          padding: 10px;
          border-radius: 8px;
          background: #eef2f7;
          color: #2c3e50;
          font-size: 13px;
          font-weight: bold;
          cursor: pointer;
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 4px 4px 10px #d1d9e6, -4px -4px 10px #ffffff;
        }

        .google-icon-badge {
          color: #e74c3c;
          font-size: 15px;
          margin-left: 6px;
          vertical-align: middle;
        }

        .auth-card {
          max-width: 440px;
          margin: 6px auto;
          padding: 8px;
          text-align: center;
        }

        .auth-welcome-icon {
          display: inline-block;
          width: 52px;
          height: 52px;
          line-height: 52px;
          border-radius: 8px;
          margin: 6px;
          font-size: 22px;
          color: #ffffff;
          background: linear-gradient(135deg, #3498db, #2980b9);
          box-shadow: 4px 4px 10px #d1d9e6, -4px -4px 10px #ffffff;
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
          border-radius: 8px;
        }

        .master-badge.rank-badge {
          display: inline-block;
          background: rgba(52, 152, 219, 0.1);
          color: #3498db;
          border: 1px solid rgba(52, 152, 219, 0.2);
          border-radius: 50px;
          padding: 2px 10px;
          margin: 1px 3px;
          font-size: 10px;
          font-weight: 800;
        }

        .info.status-banner {
          border: none;
          background-color: #E0E5EC;
          color: #3498db;
          border-radius: 8px;
          padding: 8px;
          margin: 6px;
          max-width: none;
          box-shadow: inset 4px 4px 8px #B8BFC9, inset -4px -4px 8px #FFFFFF;
          font-size: 12px;
          text-align: center;
          font-weight: bold;
        }

        .section-heading {
          font-size: 14px;
          font-weight: bold;
          color: #3498db;
          padding: 8px;
          margin: 6px 0;
          border-bottom: 1px solid #d1d9e6;
        }

        .footer.footer-box {
          text-align: center;
          font-size: 12px;
          margin-top: 6px;
          line-height: 150%;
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
      <div class="color-studio-box input-deep-zone" id="sevenColorStudioBox">
        <div class="color-studio-title">
          <i class="fa fa-paint-brush"></i> التحكم بالألوان السبعة (بضغطة واحدة)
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
          <input type="text" id="customReplacementHexInput" class="textbox glass-input input-master" style="margin:4px 0; padding:8px; font-size:11px; text-align:left; height:auto;" value="${activeNew}" placeholder="#3498DB" />
        </div>

        <div class="clearfix" style="margin-top:4px;">
          <button type="button" class="button btn-master-node btn-3d" style="float:right; margin:2px 0; padding:8px 10px; font-size:11px; width:auto;" onclick="SodfaLayout.applySingleColorChange()">
            <i class="fa fa-check"></i> تطبيق اللون
          </button>
          <button type="button" class="button btn-master-node btn-3d btn-soft" style="float:left; margin:2px 0; padding:8px 10px; font-size:11px; width:auto;" onclick="SodfaLayout.resetSevenColors()">
            <i class="fa fa-undo"></i> استعادة السبعة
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

      const notifRef = push(ref(db, "notifications/" + newUserUid));
      await set(notifRef, {
        id: notifRef.key,
        icon: "fa-envelope",
        color: "#3498db",
        text: "لديك رسالة ترحيبية جديدة من Manager",
        linkUrl: "messages.html?uid=" + ADMIN_UID,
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
          if (uid === ADMIN_UID) {
            updates[`posts/${pId}/authorRank`] = "مدير الموقع";
          }
        }
        if (p.comments) {
          Object.keys(p.comments).forEach((cId) => {
            if (p.comments[cId].authorUid === uid) {
              updates[`posts/${pId}/comments/${cId}/authorName`] = newName;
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

  renderHeader: function (pageType) {
    const headerTarget = document.getElementById("layout-header");
    if (!headerTarget) return;

    if (pageType === "auth") {
      headerTarget.innerHTML = `
        <div class="bashir-ghost-nav imperial-bar mobile-header-3d">
          <div class="navtop master-header mobile-brand-row">
            <span class="imperial-logo navlogo mobile-brand-title">
              <span class="logo-shell"><i class="fa fa-hdd-o"></i></span>
              <span>صدفة حلوة</span>
            </span>
          </div>
        </div>
      `;
      SodfaLayout.applyColorReplacementsToPage();
      return;
    }

    const userName = this.userProfile ? this.userProfile.name : "مشترك";
    const userRank = this.isAdmin() ? "مدير الموقع" : ((this.userProfile && this.userProfile.rank) ? this.userProfile.rank : "عضو");
    const userAvatar = (this.userProfile && this.userProfile.avatar)
      ? this.userProfile.avatar
      : "male.jpg";

    let navStripHtml = "";
    for (let i = 0; i < this.navItems.length; i++) {
      const item = this.navItems[i];
      const isActive = item.key === this.activePage ? "active" : "";
      navStripHtml += `
        <a href="${item.url}" class="mob-nav-pill ${isActive}">
          <i class="fa ${item.icon}"></i> ${item.label}
        </a>
      `;
    }

    headerTarget.innerHTML = `
      <div class="bashir-ghost-nav imperial-bar mobile-header-3d">
        <div class="navtop master-header mobile-brand-row">
          <a href="index.html" class="imperial-logo navlogo mobile-brand-title">
            <span class="logo-shell"><i class="fa fa-hdd-o"></i></span>
            <span>صدفة حلوة</span>
          </a>
        </div>

        <div class="mobile-user-bar clearfix">
          <a href="profile.html" class="mobile-user-pill clearfix">
            <img src="${userAvatar}" class="mobile-user-avatar" alt="avatar">
            <div class="mobile-user-info">
              <span class="mobile-user-name">${userName}</span>
              <span class="mobile-user-rank"><i class="fa fa-certificate" style="color:#3498db;"></i> ${userRank}</span>
            </div>
          </a>

          <div class="mobile-header-actions">
            <a href="notifications.html" class="toggle-btn navtoggle mob-icon-btn" title="الإشعارات">
              <i class="fa fa-bell"></i>
              <span class="mob-notif-badge" id="notifCountBadge">0</span>
            </a>
            <a href="messages.html" class="toggle-btn navtoggle mob-icon-btn" title="الرسائل الخاصة">
              <i class="fa fa-envelope"></i>
              <span class="mob-notif-badge" id="msgCountBadge">0</span>
            </a>
            <button type="button" class="toggle-btn navtoggle mob-icon-btn" id="drawerToggleBtn" title="القائمة">
              <i class="fa fa-bars"></i>
            </button>
          </div>
        </div>

        <div class="mob-nav-strip">
          ${navStripHtml}
        </div>
      </div>

      <!-- القائمة الجانبية (Drawer) -->
      <div class="drawer-overlay" id="sideDrawerOverlay">
        <div class="curtain-menu drawer-sidebar">
          <div class="drawer-header clearfix">
            <button type="button" class="drawer-close" id="drawerCloseBtn">
              <i class="fa fa-times"></i>
            </button>
            <img src="${userAvatar}" class="drawer-avatar" alt="avatar">
            <div style="overflow:hidden; padding-top:2px;">
              <strong style="font-size:13px; color:#2c3e50;">${userName}</strong>
              <div style="font-size:10px; color:#5d6d7e;">${userRank}</div>
            </div>
          </div>

          <div class="drawer-menu-list">
            ${this.isAdmin() ? `
              <a href="admin.html" class="drawer-item admin-only ${this.activePage === 'admin' ? 'active' : ''}">
                <i class="fa fa-shield"></i> لوحة الإدارة الخاصة
              </a>
            ` : ''}
            <a href="index.html" class="drawer-item ${this.activePage === 'home' ? 'active' : ''}">
              <i class="fa fa-home"></i> الرئيسية
            </a>
            <a href="profile.html" class="drawer-item ${this.activePage === 'profile' ? 'active' : ''}">
              <i class="fa fa-user"></i> الملف الشخصي
            </a>
            <a href="edit-profile.html" class="drawer-item">
              <i class="fa fa-pencil"></i> تعديل الملف الشخصي
            </a>
            <a href="online.html" class="drawer-item ${this.activePage === 'online' ? 'active' : ''}">
              <i class="fa fa-circle"></i> المتواجدون الآن
            </a>
            <a href="members.html" class="drawer-item ${this.activePage === 'members' ? 'active' : ''}">
              <i class="fa fa-users"></i> جميع المسجلين
            </a>
            <a href="chat.html" class="drawer-item ${this.activePage === 'chat' ? 'active' : ''}">
              <i class="fa fa-comments"></i> غرفة الدردشة العامة
            </a>
            <a href="messages.html" class="drawer-item ${this.activePage === 'messages' ? 'active' : ''}">
              <i class="fa fa-envelope"></i> الرسائل الخاصة
            </a>
            <a href="forum.html" class="drawer-item ${this.activePage === 'forums' || this.activePage === 'forum' ? 'active' : ''}">
              <i class="fa fa-newspaper-o"></i> منتدى صدفة حلوة
            </a>
            <a href="user-friends.html" class="drawer-item ${this.activePage === 'friends' ? 'active' : ''}">
              <i class="fa fa-user-plus"></i> أصدقائي
            </a>
            <a href="user-photos.html" class="drawer-item">
              <i class="fa fa-picture-o"></i> ألبوم صوري
            </a>
            <a href="upload-photo.html" class="drawer-item ${this.activePage === 'photos' ? 'active' : ''}">
              <i class="fa fa-cloud-upload"></i> معرض وتنزيل الصور
            </a>
            <a href="photos.html" class="drawer-item">
              <i class="fa fa-camera"></i> رفع صورة جديدة
            </a>
            <a href="notifications.html" class="drawer-item ${this.activePage === 'notifications' ? 'active' : ''}">
              <i class="fa fa-bell"></i> الإشعارات
            </a>

            <!-- زر فتح/إغلاق لوحة التحكم بالألوان السبعة -->
            <button type="button" class="drawer-item" id="toggleSevenColorStudioBtn">
              <i class="fa fa-paint-brush"></i> تغيير ألوان الموقع (7 ألوان)
            </button>
            <div id="sevenColorStudioHost" class="hidden">
              ${SodfaLayout.renderSevenColorStudioHtml()}
            </div>

            <div style="margin-top:8px; padding-top:8px; border-top:1px solid #d1d9e6;">
              <button type="button" class="drawer-item" id="drawerLogoutBtn">
                <i class="fa fa-power-off" style="color:#e74c3c;"></i> تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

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

    if (this.currentUser) {
      this.listenToUnreadNotifications();
      this.listenToUnreadMessages();
    }

    SodfaLayout.applyColorReplacementsToPage();
  },

  renderFooter: function () {
    const footerTarget = document.getElementById("layout-footer");
    if (!footerTarget) return;

    footerTarget.innerHTML = `
      <div class="blok glass-box footer footer-box">
        جميع الحقوق محفوظة لموقع صدفة حلوة <i class="fa fa-copyright"></i> 2026
      </div>
    `;
    SodfaLayout.applyColorReplacementsToPage();
  },

  renderBottomBar: function () {
    let existing = document.getElementById("mobileBottomNavBar");
    if (existing) existing.remove();

    const bottomBar = document.createElement("div");
    bottomBar.id = "mobileBottomNavBar";
    bottomBar.className = "bashir-ghost-nav imperial-bar mobile-bottom-bar";

    const tabs = [
      { key: "home", label: "الرئيسية", icon: "fa-home", url: "index.html" },
      { key: "chat", label: "الدردشة", icon: "fa-comments", url: "chat.html" },
      { key: "forums", label: "المنتدى", icon: "fa-newspaper-o", url: "forum.html" },
      { key: "friends", label: "الأصدقاء", icon: "fa-user-plus", url: "user-friends.html" },
      { key: "profile", label: "الملف", icon: "fa-user", url: "profile.html" }
    ];

    let html = "";
    for (let i = 0; i < tabs.length; i++) {
      const t = tabs[i];
      const activeCls = this.activePage === t.key ? "active" : "";
      html += `
        <a href="${t.url}" class="bottom-tab-item ${activeCls}">
          <i class="fa ${t.icon}"></i>
          <span>${t.label}</span>
        </a>
      `;
    }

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
      color = "#3498db";
    } else if (type === "message") {
      icon = "fa-envelope";
      color = "#3498db";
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

  init: function (options) {
    const pageType = (options && options.pageType) ? options.pageType : "app";
    this.activePage = (options && options.activePage) ? options.activePage : "home";
    this.onReadyCallback = (options && options.onReady) ? options.onReady : null;

    this.injectStyles();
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
          if (user.uid === ADMIN_UID && this.userProfile.rank !== "مدير الموقع") {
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

        this.renderHeader("app");
        this.renderBottomBar();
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
