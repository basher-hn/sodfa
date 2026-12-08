/* layout.js - المحرك المركزي لموقع صدفة حلوة */
/* تصميم 3D زجاجي لامع للجوال - الألوان: الثلجي، الرمادي، الأبيض، الحبري */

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

  navItems: [
    { key: "home", label: "الرئيسية", icon: "fa-house", url: "index.html" },
    { key: "online", label: "المتواجدين", icon: "fa-circle-dot", url: "online.html" },
    { key: "members", label: "المسجلين", icon: "fa-users", url: "members.html" },
    { key: "chat", label: "الدردشة", icon: "fa-comments", url: "chat.html" },
    { key: "forums", label: "المنتديات", icon: "fa-newspaper", url: "forum.html" },
    { key: "friends", label: "الأصدقاء", icon: "fa-user-group", url: "user-friends.html" },
    { key: "photos", label: "الصور", icon: "fa-images", url: "upload-photo.html" }
  ],

  injectStyles: function () {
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
        * {
          box-sizing: border-box;
          -webkit-tap-highlight-color: transparent;
        }

        body {
          margin: 0;
          padding: 8px 8px 72px 8px;
          font-family: Tahoma, Arial, sans-serif;
          background: linear-gradient(135deg, #e0f2fe 0%, #f1f5f9 50%, #bae6fd 100%);
          background-attachment: fixed;
          color: #0f172a;
          text-align: right;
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

        /* الكلاس الزجاجي 3D اللامع */
        .glass-box {
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          border-top: 2px solid #ffffff;
          border-left: 1px solid rgba(255, 255, 255, 0.92);
          border-right: 1px solid #cbd5e1;
          border-bottom: 3px solid #94a3b8;
          box-shadow: 0 6px 18px rgba(15, 23, 42, 0.12), inset 0 1px 0 #ffffff;
        }

        /* الهيدر 3D المخصص للجوال */
        .mobile-header-3d {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(224, 242, 254, 0.92) 100%);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          border-top: 2px solid #ffffff;
          border-left: 1px solid #ffffff;
          border-right: 1px solid #bae6fd;
          border-bottom: 3px solid #7dd3fc;
          box-shadow: 0 8px 22px rgba(15, 23, 42, 0.14), inset 0 1px 0 #ffffff;
        }

        .mobile-brand-row {
          text-align: center;
          padding: 8px;
          margin: 6px;
          background: linear-gradient(180deg, #1e3a8a 0%, #0f172a 100%);
          border-radius: 6px;
          border-top: 1px solid rgba(255, 255, 255, 0.45);
          border-bottom: 3px solid #020617;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.35), inset 0 1px 0 rgba(224, 242, 254, 0.3);
        }

        .mobile-brand-title {
          font-size: 19px;
          font-weight: bold;
          color: #ffffff;
          text-decoration: none;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.6);
        }

        .mobile-brand-title i {
          color: #7dd3fc;
          margin-left: 5px;
        }

        .mobile-user-table {
          display: table;
          width: 100%;
          table-layout: fixed;
        }

        .mobile-user-right {
          display: table-cell;
          width: 44%;
          text-align: right;
          vertical-align: middle;
        }

        .mobile-user-left {
          display: table-cell;
          width: 56%;
          text-align: left;
          vertical-align: middle;
          white-space: nowrap;
        }

        .mobile-user-pill {
          display: inline-block;
          background: linear-gradient(180deg, #ffffff 0%, #f0f9ff 100%);
          border: 1px solid #bae6fd;
          border-bottom: 3px solid #7dd3fc;
          border-radius: 6px;
          padding: 8px;
          margin: 6px 2px;
          text-decoration: none;
          color: #0f172a;
          box-shadow: 0 3px 8px rgba(15, 23, 42, 0.08), inset 0 1px 0 #ffffff;
          max-width: 100%;
        }

        .mobile-user-avatar {
          width: 26px;
          height: 26px;
          border-radius: 6px;
          vertical-align: middle;
          object-fit: cover;
          border: 1px solid #1e3a8a;
        }

        .mobile-user-info {
          display: inline-block;
          vertical-align: middle;
          margin-right: 4px;
          text-align: right;
        }

        .mobile-user-name {
          display: block;
          font-size: 11px;
          font-weight: bold;
          color: #1e3a8a;
          max-width: 68px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .mobile-user-rank {
          display: block;
          font-size: 9px;
          color: #64748b;
        }

        .mob-icon-btn {
          display: inline-block;
          position: relative;
          background: linear-gradient(180deg, #ffffff 0%, #e0f2fe 100%);
          color: #1e3a8a;
          border: 1px solid #bae6fd;
          border-bottom: 3px solid #7dd3fc;
          border-radius: 6px;
          padding: 8px 7px;
          margin: 6px 1px;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 0 3px 6px rgba(15, 23, 42, 0.08), inset 0 1px 0 #ffffff;
          font-size: 12px;
          vertical-align: middle;
        }

        .mob-icon-btn:active {
          transform: translateY(1px);
          border-bottom-width: 1px;
        }

        .mob-notif-badge {
          position: absolute;
          top: -4px;
          left: -4px;
          background: linear-gradient(180deg, #1e3a8a 0%, #0f172a 100%);
          color: #ffffff;
          font-size: 9px;
          font-weight: bold;
          padding: 1px 4px;
          border-radius: 6px;
          border: 1px solid #ffffff;
        }

        /* شريط التمرير الأفقي العلوي */
        .mob-nav-strip {
          white-space: nowrap;
          overflow-x: auto;
          padding: 4px 2px;
          margin-top: 4px;
          border-top: 1px solid #cbd5e1;
          scrollbar-width: none;
        }
        .mob-nav-strip::-webkit-scrollbar {
          display: none;
        }

        .mob-nav-pill {
          display: inline-block;
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          color: #1e293b;
          border: 1px solid #cbd5e1;
          border-bottom: 3px solid #94a3b8;
          border-radius: 6px;
          padding: 8px 10px;
          margin: 6px 2px;
          font-size: 11px;
          font-weight: bold;
          text-decoration: none;
          box-shadow: 0 2px 5px rgba(15, 23, 42, 0.06);
        }

        .mob-nav-pill.active {
          background: linear-gradient(180deg, #1e3a8a 0%, #0f172a 100%);
          color: #ffffff;
          border-color: #0f172a;
          border-bottom: 3px solid #020617;
          box-shadow: 0 3px 8px rgba(15, 23, 42, 0.28), inset 0 1px 0 rgba(224, 242, 254, 0.35);
        }

        /* القائمة الجانبية 3D (Drawer) */
        .drawer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(15, 23, 42, 0.62);
          backdrop-filter: blur(4px);
          z-index: 1000;
          display: none;
        }

        .drawer-overlay.open {
          display: block;
        }

        .drawer-sidebar {
          position: fixed;
          top: 0;
          right: 0;
          width: 265px;
          height: 100%;
          background: linear-gradient(180deg, #ffffff 0%, #e0f2fe 100%);
          box-shadow: -6px 0 24px rgba(15, 23, 42, 0.32);
          z-index: 1001;
          padding: 8px;
          border-left: 2px solid #7dd3fc;
          overflow-y: auto;
        }

        .drawer-header {
          padding: 8px;
          margin: 6px;
          border-bottom: 1px solid #cbd5e1;
        }

        .drawer-avatar {
          float: right;
          width: 42px;
          height: 42px;
          border-radius: 6px;
          object-fit: cover;
          border: 2px solid #1e3a8a;
          margin-left: 8px;
        }

        .drawer-close {
          float: left;
          border-radius: 6px;
          padding: 8px 10px;
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          color: #0f172a;
          border: 1px solid #cbd5e1;
          border-bottom: 3px solid #94a3b8;
          cursor: pointer;
        }

        .drawer-item {
          display: block;
          padding: 8px 10px;
          margin: 6px;
          border-radius: 6px;
          text-decoration: none;
          color: #0f172a;
          font-size: 13px;
          font-weight: bold;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #cbd5e1;
          border-bottom: 3px solid #94a3b8;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
        }

        .drawer-item.active {
          background: linear-gradient(180deg, #1e3a8a 0%, #0f172a 100%);
          color: #ffffff;
          border-color: #0f172a;
          border-bottom: 3px solid #020617;
        }

        .drawer-item i {
          width: 20px;
          text-align: center;
          margin-left: 6px;
        }

        .drawer-item.admin-only {
          background: linear-gradient(180deg, #e0f2fe 0%, #bae6fd 100%);
          color: #0f172a;
          border-color: #38bdf8;
          border-bottom: 3px solid #1e3a8a;
        }

        /* شريط التنقل السفلي الثابت للجوال */
        .mobile-bottom-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(224, 242, 254, 0.95) 100%);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-top: 2px solid #ffffff;
          box-shadow: 0 -4px 16px rgba(15, 23, 42, 0.14);
          display: table;
          width: 100%;
          table-layout: fixed;
          padding: 4px 0;
          z-index: 999;
        }

        .bottom-tab-item {
          display: table-cell;
          text-align: center;
          vertical-align: middle;
          text-decoration: none;
          color: #64748b;
          font-size: 10px;
          font-weight: bold;
          padding: 4px 2px;
        }

        .bottom-tab-item i {
          display: block;
          font-size: 15px;
          padding: 4px 8px;
          margin: 0 auto 2px auto;
          width: 36px;
          border-radius: 6px;
        }

        .bottom-tab-item.active {
          color: #1e3a8a;
        }

        .bottom-tab-item.active i {
          background: linear-gradient(180deg, #1e3a8a 0%, #0f172a 100%);
          color: #ffffff;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.25);
        }

        /* حقول الإدخال المشتركة */
        .glass-input, .glass-textarea {
          display: block;
          width: calc(100% - 12px);
          margin: 6px;
          padding: 8px;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          background: rgba(255, 255, 255, 0.96);
          color: #0f172a;
          font-family: Tahoma, Arial, sans-serif;
          font-size: 13px;
          text-align: right;
          box-shadow: inset 0 2px 4px rgba(15, 23, 42, 0.06);
          outline: none;
        }

        .glass-textarea {
          min-height: 75px;
          resize: vertical;
        }

        .input-group-table {
          display: table;
          width: calc(100% - 12px);
          margin: 6px;
          background: rgba(255, 255, 255, 0.96);
          border: 1px solid #cbd5e1;
          border-bottom: 2px solid #94a3b8;
          border-radius: 6px;
          box-shadow: inset 0 2px 4px rgba(15, 23, 42, 0.06);
        }

        .input-icon-cell {
          display: table-cell;
          width: 40px;
          text-align: center;
          vertical-align: middle;
          color: #1e3a8a;
          font-size: 14px;
          border-left: 1px solid #e0f2fe;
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
          font-family: Tahoma, Arial, sans-serif;
          font-size: 13px;
          color: #0f172a;
          text-align: right;
          outline: none;
        }

        /* الأزرار 3D المشتركة */
        .btn-3d {
          display: inline-block;
          background: linear-gradient(180deg, #1e3a8a 0%, #0f172a 100%);
          color: #ffffff;
          border: none;
          border-radius: 6px;
          padding: 8px 14px;
          margin: 6px 4px;
          font-family: Tahoma, Arial, sans-serif;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
          text-decoration: none;
          border-top: 1px solid rgba(255, 255, 255, 0.35);
          border-bottom: 3px solid #020617;
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.22);
          text-align: center;
        }

        .btn-3d:active {
          transform: translateY(2px);
          border-bottom-width: 1px;
        }

        .btn-full {
          display: block;
          width: calc(100% - 12px);
          margin: 6px;
          padding: 10px 8px;
          font-size: 13px;
        }

        .btn-soft {
          background: linear-gradient(180deg, #ffffff 0%, #e0f2fe 100%);
          color: #1e3a8a;
          border: 1px solid #bae6fd;
          border-bottom: 3px solid #7dd3fc;
          box-shadow: 0 3px 6px rgba(15, 23, 42, 0.08);
        }

        .btn-emerald {
          background: linear-gradient(180deg, #1e3a8a 0%, #1d4ed8 100%);
          color: #ffffff;
          border-bottom: 3px solid #0f172a;
        }

        .btn-amber {
          background: linear-gradient(180deg, #334155 0%, #1e293b 100%);
          color: #ffffff;
          border-bottom: 3px solid #020617;
        }

        .btn-violet {
          background: linear-gradient(180deg, #1e3a8a 0%, #0f172a 100%);
          color: #ffffff;
          border-bottom: 3px solid #020617;
        }

        .btn-danger {
          background: linear-gradient(180deg, #475569 0%, #0f172a 100%);
          color: #ffffff;
          border-bottom: 3px solid #020617;
        }

        .btn-google-3d {
          display: block;
          width: calc(100% - 12px);
          margin: 6px;
          padding: 10px 8px;
          border-radius: 6px;
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          color: #0f172a;
          font-family: Tahoma, Arial, sans-serif;
          font-size: 13px;
          font-weight: bold;
          cursor: pointer;
          border: 1px solid #cbd5e1;
          border-top: 2px solid #ffffff;
          border-bottom: 3px solid #94a3b8;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.10);
        }

        .google-icon-badge {
          color: #1e3a8a;
          font-size: 15px;
          margin-left: 6px;
          vertical-align: middle;
        }

        .auth-card {
          max-width: 440px;
          margin: 12px auto;
          padding: 8px;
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
          background: linear-gradient(180deg, #1e3a8a 0%, #0f172a 100%);
          border-top: 1px solid rgba(255, 255, 255, 0.4);
          border-bottom: 3px solid #020617;
          box-shadow: 0 6px 14px rgba(15, 23, 42, 0.25);
        }

        .auth-divider {
          margin: 12px 6px;
          padding: 4px;
          font-size: 11px;
          color: #64748b;
          border-bottom: 1px solid #cbd5e1;
          line-height: 0.1em;
        }

        .auth-divider span {
          background: #f1f5f9;
          padding: 0 10px;
          border-radius: 6px;
        }

        .rank-badge {
          display: inline-block;
          background: linear-gradient(180deg, #e0f2fe 0%, #bae6fd 100%);
          color: #1e3a8a;
          border: 1px solid #7dd3fc;
          border-radius: 6px;
          padding: 3px 7px;
          margin: 2px 3px;
          font-size: 10px;
          font-weight: bold;
        }

        .status-banner {
          background: #e0f2fe;
          color: #1e3a8a;
          border: 1px solid #7dd3fc;
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          font-size: 12px;
          text-align: center;
          font-weight: bold;
        }

        .section-heading {
          font-size: 14px;
          font-weight: bold;
          color: #1e3a8a;
          padding: 8px;
          margin: 6px;
          border-bottom: 1px solid #cbd5e1;
        }

        .footer-box {
          text-align: center;
          font-size: 11px;
          color: #64748b;
        }
      `;
      document.head.appendChild(style);
    }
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
        <div class="mobile-header-3d">
          <div class="mobile-brand-row">
            <span class="mobile-brand-title">
              <i class="fa-solid fa-feather-pointed"></i> صدفة حلوة
            </span>
          </div>
        </div>
      `;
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
          <i class="fa-solid ${item.icon}"></i> ${item.label}
        </a>
      `;
    }

    headerTarget.innerHTML = `
      <div class="mobile-header-3d">
        <div class="mobile-brand-row">
          <a href="index.html" class="mobile-brand-title">
            <i class="fa-solid fa-feather-pointed"></i> صدفة حلوة
          </a>
        </div>

        <div class="mobile-user-table">
          <div class="mobile-user-right">
            <a href="profile.html" class="mobile-user-pill">
              <img src="${userAvatar}" class="mobile-user-avatar" alt="صورة">
              <div class="mobile-user-info">
                <span class="mobile-user-name">${userName}</span>
                <span class="mobile-user-rank"><i class="fa-solid fa-award" style="color:#1e3a8a;"></i> ${userRank}</span>
              </div>
            </a>
          </div>

          <div class="mobile-user-left">
            <a href="notifications.html" class="mob-icon-btn" title="الإشعارات">
              <i class="fa-solid fa-bell"></i>
              <span class="mob-notif-badge" id="notifCountBadge">0</span>
            </a>
            <a href="messages.html" class="mob-icon-btn" title="الرسائل">
              <i class="fa-solid fa-envelope"></i>
            </a>
            ${this.isAdmin() ? `
              <a href="admin.html" class="mob-icon-btn" title="لوحة الإدارة">
                <i class="fa-solid fa-shield-halved"></i>
              </a>
            ` : ""}
            <button type="button" class="mob-icon-btn" id="drawerToggleBtn" title="القائمة">
              <i class="fa-solid fa-bars"></i>
            </button>
          </div>
        </div>

        <div class="mob-nav-strip">
          ${navStripHtml}
        </div>
      </div>

      <!-- القائمة الجانبية الشاملة -->
      <div class="drawer-overlay" id="sideDrawerOverlay">
        <div class="drawer-sidebar">
          <div class="drawer-header clearfix">
            <img src="${userAvatar}" class="drawer-avatar" alt="صورة">
            <div style="float:right; padding-top:4px;">
              <strong style="font-size:13px; color:#1e3a8a;">${userName}</strong>
              <div style="font-size:10px; color:#64748b;">${userRank}</div>
            </div>
            <button type="button" class="drawer-close" id="drawerCloseBtn">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div>
            ${this.isAdmin() ? `
              <a href="admin.html" class="drawer-item admin-only ${this.activePage === 'admin' ? 'active' : ''}">
                <i class="fa-solid fa-shield-halved"></i> لوحة الإدارة الخاصة
              </a>
            ` : ''}
            <a href="index.html" class="drawer-item ${this.activePage === 'home' ? 'active' : ''}">
              <i class="fa-solid fa-house"></i> الصفحة الرئيسية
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
              <i class="fa-solid fa-comments"></i> الدردشة العامة
            </a>
            <a href="messages.html" class="drawer-item ${this.activePage === 'messages' ? 'active' : ''}">
              <i class="fa-solid fa-envelope"></i> الرسائل الخاصة
            </a>
            <a href="forum.html" class="drawer-item ${this.activePage === 'forums' ? 'active' : ''}">
              <i class="fa-solid fa-newspaper"></i> المنتديات
            </a>
            <a href="user-friends.html" class="drawer-item ${this.activePage === 'friends' ? 'active' : ''}">
              <i class="fa-solid fa-user-group"></i> أصدقائي
            </a>
            <a href="user-photos.html" class="drawer-item">
              <i class="fa-solid fa-images"></i> ألبوم صوري
            </a>
            <a href="photos.html" class="drawer-item">
              <i class="fa-solid fa-camera"></i> رفع صورة جديدة
            </a>
            <a href="upload-photo.html" class="drawer-item ${this.activePage === 'photos' ? 'active' : ''}">
              <i class="fa-solid fa-download"></i> معرض وتنزيل الصور
            </a>
            <a href="notifications.html" class="drawer-item ${this.activePage === 'notifications' ? 'active' : ''}">
              <i class="fa-solid fa-bell"></i> الإشعارات
            </a>
            <button type="button" class="drawer-item" style="width:calc(100% - 12px); text-align:right; cursor:pointer;" id="drawerLogoutBtn">
              <i class="fa-solid fa-right-from-bracket"></i> تسجيل الخروج
            </button>
          </div>
        </div>
      </div>
    `;

    const overlay = document.getElementById("sideDrawerOverlay");
    const toggleBtn = document.getElementById("drawerToggleBtn");
    const closeBtn = document.getElementById("drawerCloseBtn");
    const logoutBtn = document.getElementById("drawerLogoutBtn");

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
    if (logoutBtn) {
      logoutBtn.onclick = () => {
        if (confirm("هل تريد تسجيل الخروج؟")) this.logout();
      };
    }

    if (this.currentUser) {
      this.listenToUnreadNotifications();
    }
  },

  renderFooter: function () {
    const footerTarget = document.getElementById("layout-footer");
    if (!footerTarget) return;

    footerTarget.innerHTML = `
      <div class="glass-box footer-box">
        جميع الحقوق محفوظة لموقع صدفة حلوة <i class="fa-regular fa-copyright"></i> 2026
      </div>
    `;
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

    let html = "";
    for (let i = 0; i < tabs.length; i++) {
      const t = tabs[i];
      const activeCls = this.activePage === t.key ? "active" : "";
      html += `
        <a href="${t.url}" class="bottom-tab-item ${activeCls}">
          <i class="fa-solid ${t.icon}"></i>
          <span>${t.label}</span>
        </a>
      `;
    }

    bottomBar.innerHTML = html;
    document.body.appendChild(bottomBar);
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
    let color = "#1e3a8a";
    if (type === "like") {
      icon = "fa-heart";
      color = "#1e3a8a";
    } else if (type === "comment" || type === "reply") {
      icon = "fa-comment";
      color = "#1e3a8a";
    } else if (type === "friend") {
      icon = "fa-user-plus";
      color = "#0f172a";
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
        const profileData = {
          uid: user.uid,
          name: user.displayName || user.email.split("@")[0],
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
          this.userProfile = {
            uid: user.uid,
            name: user.displayName || user.email.split("@")[0],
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
