/* layout.js - المحرك المركزي لموقع صدفة حلوة */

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

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const SodfaLayout = {
  auth,
  db,
  dbRefs: { ref, set, get, push, update, remove, onValue },
  currentUser: null,
  userProfile: null,
  activePage: "home",
  isRegistering: false,
  onReadyCallback: null,

  // شريط التنقل بالأيقونات فقط (يظهر الاسم واللون الخاص عند التفعيل)
  navItems: [
    { key: "home", label: "الرئيسية", icon: "fa-house", colorClass: "nav-sky", url: "index.html" },
    { key: "online", label: "المتواجدين", icon: "fa-circle-dot", colorClass: "nav-emerald", url: "online.html" },
    { key: "members", label: "المسجلين", icon: "fa-users", colorClass: "nav-teal", url: "members.html" },
    { key: "chat", label: "الدردشة", icon: "fa-comments", colorClass: "nav-violet", url: "chat.html" },
    { key: "forums", label: "المنتديات", icon: "fa-newspaper", colorClass: "nav-amber", url: "forum.html" },
    { key: "friends", label: "الأصدقاء", icon: "fa-user-group", colorClass: "nav-rose", url: "user-friends.html" },
    { key: "photos", label: "الصور", icon: "fa-images", colorClass: "nav-indigo", url: "upload-photo.html" }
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
        }

        body {
          margin: 0;
          padding: 8px;
          font-family: Tahoma, Arial, sans-serif;
          background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 50%, #ede9fe 100%);
          background-attachment: fixed;
          color: #1e293b;
          text-align: right;
        }

        .site-wrapper {
          max-width: 760px;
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

        /* الكلاس الزجاجي اللامع ثلاثي الأبعاد */
        .glass-box {
          background: rgba(255, 255, 255, 0.84);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          border-top: 2px solid rgba(255, 255, 255, 0.98);
          border-left: 1px solid rgba(255, 255, 255, 0.85);
          border-right: 1px solid rgba(186, 230, 253, 0.75);
          border-bottom: 3px solid rgba(148, 163, 184, 0.35);
          box-shadow: 0 6px 18px rgba(14, 165, 233, 0.12), inset 0 1px 0 #ffffff;
        }

        /* الهيدر العلوي: يسار إشعارات ورسائل | وسط اسم الموقع | يمين المشترك */
        .header-table {
          display: table;
          width: 100%;
          table-layout: fixed;
        }

        .header-cell-left {
          display: table-cell;
          width: 34%;
          text-align: left;
          vertical-align: middle;
        }

        .header-cell-center {
          display: table-cell;
          width: 32%;
          text-align: center;
          vertical-align: middle;
        }

        .header-cell-right {
          display: table-cell;
          width: 34%;
          text-align: right;
          vertical-align: middle;
        }

        .brand-title {
          display: inline-block;
          font-size: 18px;
          font-weight: bold;
          color: #0284c7;
          padding: 8px 4px;
          margin: 6px 2px;
          text-shadow: 0 1px 0 #ffffff, 0 2px 6px rgba(2, 132, 199, 0.2);
          text-decoration: none;
        }

        .user-pill {
          display: inline-block;
          background: linear-gradient(180deg, #ffffff 0%, #f0f9ff 100%);
          border: 1px solid #bae6fd;
          border-bottom: 2px solid #7dd3fc;
          border-radius: 6px;
          padding: 8px;
          margin: 6px 2px;
          text-decoration: none;
          color: #0f172a;
          box-shadow: 0 3px 8px rgba(2, 132, 199, 0.12), inset 0 1px 0 #ffffff;
        }

        .user-pill-avatar {
          width: 28px;
          height: 28px;
          border-radius: 6px;
          vertical-align: middle;
          object-fit: cover;
          border: 1px solid #38bdf8;
        }

        .user-pill-name {
          font-size: 13px;
          font-weight: bold;
          vertical-align: middle;
          margin-right: 4px;
          color: #0369a1;
        }

        .header-icon-btn {
          display: inline-block;
          position: relative;
          background: linear-gradient(180deg, #ffffff 0%, #e0f2fe 100%);
          color: #0284c7;
          border: 1px solid #bae6fd;
          border-bottom: 2px solid #7dd3fc;
          border-radius: 6px;
          padding: 8px 9px;
          margin: 6px 2px;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 0 3px 8px rgba(2, 132, 199, 0.12), inset 0 1px 0 #ffffff;
        }

        .header-icon-btn:active {
          transform: translateY(1px);
        }

        .notif-badge {
          position: absolute;
          top: -4px;
          left: -4px;
          background: linear-gradient(180deg, #fb7185 0%, #e11d48 100%);
          color: #ffffff;
          font-size: 10px;
          font-weight: bold;
          padding: 2px 5px;
          border-radius: 6px;
          border: 1px solid #ffffff;
          box-shadow: 0 2px 5px rgba(225, 29, 72, 0.35);
        }

        /* شريط الانتقالات بالأيقونات */
        .nav-strip {
          text-align: center;
        }

        .nav-icon-btn {
          display: inline-block;
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          color: #475569;
          border: 1px solid #cbd5e1;
          border-bottom: 3px solid #94a3b8;
          border-radius: 6px;
          padding: 8px 10px;
          margin: 6px 3px;
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 0 3px 8px rgba(15, 23, 42, 0.08), inset 0 1px 0 #ffffff;
        }

        .nav-icon-btn .nav-text {
          display: none;
          margin-right: 5px;
          font-size: 12px;
        }

        .nav-icon-btn.active .nav-text {
          display: inline-block;
        }

        .nav-icon-btn.active.nav-sky {
          background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          border-color: #0284c7;
          border-bottom: 3px solid #0369a1;
          box-shadow: 0 4px 12px rgba(2, 132, 199, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.7);
        }

        .nav-icon-btn.active.nav-emerald {
          background: linear-gradient(180deg, #34d399 0%, #059669 100%);
          color: #ffffff;
          border-color: #059669;
          border-bottom: 3px solid #047857;
          box-shadow: 0 4px 12px rgba(5, 150, 105, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.7);
        }

        .nav-icon-btn.active.nav-teal {
          background: linear-gradient(180deg, #2dd4bf 0%, #0d9488 100%);
          color: #ffffff;
          border-color: #0d9488;
          border-bottom: 3px solid #0f766e;
          box-shadow: 0 4px 12px rgba(13, 148, 136, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.7);
        }

        .nav-icon-btn.active.nav-violet {
          background: linear-gradient(180deg, #a78bfa 0%, #7c3aed 100%);
          color: #ffffff;
          border-color: #7c3aed;
          border-bottom: 3px solid #5b21b6;
          box-shadow: 0 4px 12px rgba(124, 58, 237, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.7);
        }

        .nav-icon-btn.active.nav-amber {
          background: linear-gradient(180deg, #fbbf24 0%, #d97706 100%);
          color: #ffffff;
          border-color: #d97706;
          border-bottom: 3px solid #b45309;
          box-shadow: 0 4px 12px rgba(217, 119, 6, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.7);
        }

        .nav-icon-btn.active.nav-rose {
          background: linear-gradient(180deg, #fb7185 0%, #e11d48 100%);
          color: #ffffff;
          border-color: #e11d48;
          border-bottom: 3px solid #be123c;
          box-shadow: 0 4px 12px rgba(225, 29, 72, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.7);
        }

        .nav-icon-btn.active.nav-indigo {
          background: linear-gradient(180deg, #818cf8 0%, #4f46e5 100%);
          color: #ffffff;
          border-color: #4f46e5;
          border-bottom: 3px solid #3730a3;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.7);
        }

        /* حقول الإدخال والأزرار ثلاثية الأبعاد */
        .glass-input, .glass-textarea {
          display: block;
          width: calc(100% - 12px);
          margin: 6px;
          padding: 8px;
          border-radius: 6px;
          border: 1px solid #bae6fd;
          background: rgba(255, 255, 255, 0.94);
          color: #1e293b;
          font-family: Tahoma, Arial, sans-serif;
          font-size: 14px;
          text-align: right;
          box-shadow: inset 0 2px 5px rgba(2, 132, 199, 0.08);
          outline: none;
        }

        .glass-textarea {
          min-height: 85px;
          resize: vertical;
        }

        .input-group-table {
          display: table;
          width: calc(100% - 12px);
          margin: 6px;
          background: rgba(255, 255, 255, 0.95);
          border: 1px solid #bae6fd;
          border-bottom: 2px solid #cbd5e1;
          border-radius: 6px;
          box-shadow: inset 0 2px 4px rgba(2, 132, 199, 0.06);
        }

        .input-icon-cell {
          display: table-cell;
          width: 40px;
          text-align: center;
          vertical-align: middle;
          color: #0284c7;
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
          font-size: 14px;
          color: #1e293b;
          text-align: right;
          outline: none;
        }

        .btn-3d {
          display: inline-block;
          background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          border: none;
          border-radius: 6px;
          padding: 8px 14px;
          margin: 6px 4px;
          font-family: Tahoma, Arial, sans-serif;
          font-size: 13px;
          font-weight: bold;
          cursor: pointer;
          text-decoration: none;
          border-top: 1px solid rgba(255, 255, 255, 0.75);
          border-bottom: 3px solid #0369a1;
          box-shadow: 0 4px 10px rgba(2, 132, 199, 0.25);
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
          font-size: 14px;
          text-align: center;
        }

        .btn-soft {
          background: linear-gradient(180deg, #ffffff 0%, #e0f2fe 100%);
          color: #0284c7;
          border: 1px solid #bae6fd;
          border-bottom: 3px solid #7dd3fc;
          box-shadow: 0 3px 6px rgba(2, 132, 199, 0.12);
        }

        .btn-emerald {
          background: linear-gradient(180deg, #34d399 0%, #059669 100%);
          border-bottom: 3px solid #047857;
          box-shadow: 0 4px 10px rgba(5, 150, 105, 0.25);
        }

        .btn-amber {
          background: linear-gradient(180deg, #fbbf24 0%, #d97706 100%);
          border-bottom: 3px solid #b45309;
          box-shadow: 0 4px 10px rgba(217, 119, 6, 0.25);
        }

        .btn-violet {
          background: linear-gradient(180deg, #a78bfa 0%, #7c3aed 100%);
          border-bottom: 3px solid #5b21b6;
          box-shadow: 0 4px 10px rgba(124, 58, 237, 0.25);
        }

        .btn-danger {
          background: linear-gradient(180deg, #fb7185 0%, #e11d48 100%);
          border-bottom: 3px solid #be123c;
          box-shadow: 0 4px 10px rgba(225, 29, 72, 0.25);
        }

        .btn-google-3d {
          display: block;
          width: calc(100% - 12px);
          margin: 6px;
          padding: 10px 8px;
          border-radius: 6px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          color: #1e293b;
          font-family: Tahoma, Arial, sans-serif;
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
          border: 1px solid #cbd5e1;
          border-top: 2px solid #ffffff;
          border-bottom: 3px solid #94a3b8;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.10);
        }

        .google-icon-badge {
          color: #ea4335;
          font-size: 16px;
          margin-left: 6px;
          vertical-align: middle;
        }

        .auth-card {
          max-width: 440px;
          margin: 14px auto;
          padding: 8px;
          text-align: center;
        }

        .auth-welcome-icon {
          display: inline-block;
          width: 54px;
          height: 54px;
          line-height: 54px;
          border-radius: 6px;
          margin: 6px;
          font-size: 22px;
          color: #ffffff;
          background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
          border-top: 1px solid rgba(255, 255, 255, 0.8);
          border-bottom: 3px solid #0369a1;
          box-shadow: 0 6px 14px rgba(2, 132, 199, 0.25);
        }

        .auth-divider {
          margin: 12px 6px;
          padding: 4px;
          font-size: 12px;
          color: #64748b;
          border-bottom: 1px solid #cbd5e1;
          line-height: 0.1em;
        }

        .auth-divider span {
          background: #f4faff;
          padding: 0 10px;
          border-radius: 6px;
        }

        .rank-badge {
          display: inline-block;
          background: linear-gradient(180deg, #fef3c7 0%, #fde68a 100%);
          color: #92400e;
          border: 1px solid #fcd34d;
          border-radius: 6px;
          padding: 3px 8px;
          margin: 2px 4px;
          font-size: 11px;
          font-weight: bold;
        }

        .status-banner {
          background: #e0f2fe;
          color: #0369a1;
          border: 1px solid #7dd3fc;
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          font-size: 13px;
          text-align: center;
        }

        .section-heading {
          font-size: 16px;
          font-weight: bold;
          color: #0369a1;
          padding: 8px;
          margin: 6px;
          border-bottom: 1px solid #bae6fd;
        }

        .footer-box {
          text-align: center;
          font-size: 12px;
          color: #64748b;
        }
      `;
      document.head.appendChild(style);
    }
  },

  isAdmin: function () {
    if (!this.userProfile) return false;
    return this.userProfile.rank === "مدير الموقع" || this.userProfile.rank === "مشرف";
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

  renderHeader: function (pageType) {
    const headerTarget = document.getElementById("layout-header");
    if (!headerTarget) return;

    if (pageType === "auth") {
      headerTarget.innerHTML = `
        <div class="glass-box" style="text-align: center;">
          <a href="index.html" class="brand-title">
            <i class="fa-solid fa-feather-pointed"></i> صدفة حلوة
          </a>
        </div>
      `;
      return;
    }

    const userName = this.userProfile ? this.userProfile.name : "مشترك";
    const userAvatar = (this.userProfile && this.userProfile.avatar)
      ? this.userProfile.avatar
      : "https://via.placeholder.com/80/38bdf8/ffffff?text=U";

    let navHtml = "";
    for (let i = 0; i < this.navItems.length; i++) {
      const item = this.navItems[i];
      const isActive = item.key === this.activePage ? "active " + item.colorClass : "";
      navHtml += `
        <a href="${item.url}" class="nav-icon-btn ${isActive}">
          <i class="fa-solid ${item.icon}"></i>
          <span class="nav-text">${item.label}</span>
        </a>
      `;
    }

    const adminBtnHtml = this.isAdmin()
      ? `<a href="admin.html" class="header-icon-btn" title="لوحة الإدارة"><i class="fa-solid fa-shield-halved" style="color:#d97706;"></i></a>`
      : "";

    headerTarget.innerHTML = `
      <div class="glass-box">
        <div class="header-table">
          <!-- اليسار: الإشعارات والرسائل الخاصة ولوحة الإدارة -->
          <div class="header-cell-left">
            <a href="notifications.html" class="header-icon-btn" title="الإشعارات">
              <i class="fa-solid fa-bell"></i>
              <span class="notif-badge" id="notifCountBadge">0</span>
            </a>
            <a href="messages.html" class="header-icon-btn" title="الرسائل الخاصة">
              <i class="fa-solid fa-envelope"></i>
            </a>
            ${adminBtnHtml}
          </div>

          <!-- الوسط: اسم الموقع -->
          <div class="header-cell-center">
            <a href="index.html" class="brand-title">
              <i class="fa-solid fa-feather-pointed"></i> صدفة حلوة
            </a>
          </div>

          <!-- اليمين: صورة واسم المشترك -->
          <div class="header-cell-right">
            <a href="profile.html" class="user-pill" title="ملفي الشخصي">
              <span class="user-pill-name">${userName}</span>
              <img src="${userAvatar}" alt="صورة المشترك" class="user-pill-avatar">
            </a>
          </div>
        </div>
      </div>

      <!-- شريط الانتقالات بالأيقونات -->
      <div class="glass-box nav-strip" id="mainNavStrip">
        ${navHtml}
      </div>
    `;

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
    let color = "#0284c7";
    if (type === "like") {
      icon = "fa-heart";
      color = "#e11d48";
    } else if (type === "comment" || type === "reply") {
      icon = "fa-comment";
      color = "#0284c7";
    } else if (type === "friend") {
      icon = "fa-user-plus";
      color = "#059669";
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

  register: async function (name, email, password, avatarFile) {
    this.isRegistering = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      let avatarUrl = "https://via.placeholder.com/100/38bdf8/ffffff?text=" + encodeURIComponent(name.charAt(0));
      if (avatarFile) {
        avatarUrl = await this.uploadToImgBB(avatarFile);
      }

      const usersSnap = await get(ref(db, "users"));
      const assignedRank = usersSnap.exists() ? "عضو جديد" : "مدير الموقع";

      const profileData = {
        uid: cred.user.uid,
        name: name,
        email: email,
        avatar: avatarUrl,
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
        const usersSnap = await get(ref(db, "users"));
        const assignedRank = usersSnap.exists() ? "عضو جديد" : "مدير الموقع";
        const fallbackAvatar = "https://via.placeholder.com/100/38bdf8/ffffff?text=" + encodeURIComponent((user.displayName || "U").charAt(0));
        const profileData = {
          uid: user.uid,
          name: user.displayName || user.email.split("@")[0],
          email: user.email,
          avatar: user.photoURL || fallbackAvatar,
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
        } else {
          const usersSnap = await get(ref(db, "users"));
          const assignedRank = usersSnap.exists() ? "عضو جديد" : "مدير الموقع";
          this.userProfile = {
            uid: user.uid,
            name: user.displayName || user.email.split("@")[0],
            email: user.email,
            avatar: user.photoURL || "https://via.placeholder.com/100/38bdf8/ffffff?text=U",
            bio: "مرحباً بكم في ملفي الشخصي",
            city: "العراق",
            rank: assignedRank,
            banned: false
          };
          await set(ref(db, "users/" + user.uid), this.userProfile);
        }

        if (this.userProfile.banned) {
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
