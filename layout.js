/* layout.js - القالب المركزي وربط Firebase و ImgBB لموقع صدفة حلوة */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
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

// إعدادات مشروع Firebase الخاصة بك
const firebaseConfig = {
  apiKey: "AIzaSyCNo4LWXNNKewmpa8QA1ExPJQFMSWpFT3Y",
  authDomain: "chat-app-5eaee.firebaseapp.com",
  databaseURL: "https://chat-app-5eaee-default-rtdb.firebaseio.com",
  projectId: "chat-app-5eaee",
  storageBucket: "chat-app-5eaee.appspot.com",
  messagingSenderId: "166176049283",
  appId: "1:166176049283:android:f9c1974d8d40f239db73b6"
};

// مفتاح رفع الصور ImgBB الخاص بك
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
  activeSection: "home",
  onReadyCallback: null,

  // أقسام شريط التنقل بالأيقونات وألوانها الخاصة عند الضغط
  navItems: [
    { key: "home", label: "الرئيسية", icon: "fa-house", colorClass: "nav-sky" },
    { key: "online", label: "المتواجدين", icon: "fa-circle-dot", colorClass: "nav-emerald" },
    { key: "chat", label: "الدردشة العامة", icon: "fa-comments", colorClass: "nav-violet" },
    { key: "forums", label: "المنتديات", icon: "fa-newspaper", colorClass: "nav-amber" },
    { key: "friends", label: "الأصدقاء", icon: "fa-user-group", colorClass: "nav-rose" }
  ],

  // حقن مكتبة Font Awesome والتنسيقات الزجاجية ثلاثية الأبعاد المشرقة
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
          max-width: 750px;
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
          background: rgba(255, 255, 255, 0.80);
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

        /* جدول الهيدر العلوي */
        .header-table {
          display: table;
          width: 100%;
          table-layout: fixed;
        }

        .header-cell-left {
          display: table-cell;
          width: 33%;
          text-align: left;
          vertical-align: middle;
        }

        .header-cell-center {
          display: table-cell;
          width: 34%;
          text-align: center;
          vertical-align: middle;
        }

        .header-cell-right {
          display: table-cell;
          width: 33%;
          text-align: right;
          vertical-align: middle;
        }

        .brand-title {
          display: inline-block;
          font-size: 18px;
          font-weight: bold;
          color: #0284c7;
          padding: 8px;
          margin: 6px;
          text-shadow: 0 1px 0 #ffffff, 0 2px 6px rgba(2, 132, 199, 0.2);
          text-decoration: none;
          cursor: pointer;
        }

        .user-pill {
          display: inline-block;
          background: linear-gradient(180deg, #ffffff 0%, #f0f9ff 100%);
          border: 1px solid #bae6fd;
          border-bottom: 2px solid #7dd3fc;
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          text-decoration: none;
          color: #0f172a;
          cursor: pointer;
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
          padding: 8px 10px;
          margin: 6px 3px;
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

        /* قائمة الإشعارات المنسدلة */
        .notif-dropdown {
          display: none;
          background: rgba(255, 255, 255, 0.95);
          border: 1px solid #bae6fd;
          border-bottom: 3px solid #7dd3fc;
          border-radius: 6px;
          padding: 8px;
          margin: 6px;
          box-shadow: 0 8px 20px rgba(14, 165, 233, 0.18);
        }

        .notif-item {
          padding: 8px;
          margin: 6px;
          border-radius: 6px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          font-size: 13px;
          color: #334155;
        }

        .notif-time {
          display: block;
          font-size: 11px;
          color: #64748b;
          margin-top: 3px;
        }

        /* شريط الانتقالات الذكي بالأيقونات */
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
          padding: 8px 12px;
          margin: 6px 4px;
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 0 3px 8px rgba(15, 23, 42, 0.08), inset 0 1px 0 #ffffff;
        }

        .nav-icon-btn .nav-text {
          display: none;
          margin-right: 5px;
          font-size: 13px;
        }

        .nav-icon-btn.active .nav-text {
          display: inline-block;
        }

        /* الألوان الخاصة بكل قسم عند الضغط */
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

        /* حقول الإدخال والأزرار ثلاثية الأبعاد */
        .glass-input {
          display: block;
          width: calc(100% - 12px);
          margin: 6px;
          padding: 8px;
          border-radius: 6px;
          border: 1px solid #bae6fd;
          background: rgba(255, 255, 255, 0.90);
          color: #1e293b;
          font-family: Tahoma, Arial, sans-serif;
          font-size: 14px;
          text-align: right;
          box-shadow: inset 0 2px 5px rgba(2, 132, 199, 0.08);
          outline: none;
        }

        .btn-3d {
          display: inline-block;
          background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
          color: #ffffff;
          border: none;
          border-radius: 6px;
          padding: 8px 16px;
          margin: 6px;
          font-size: 13px;
          font-weight: bold;
          cursor: pointer;
          border-top: 1px solid rgba(255, 255, 255, 0.75);
          border-bottom: 3px solid #0369a1;
          box-shadow: 0 4px 10px rgba(2, 132, 199, 0.25);
        }

        .btn-3d:active {
          transform: translateY(2px);
          border-bottom-width: 1px;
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

        .btn-danger {
          background: linear-gradient(180deg, #fb7185 0%, #e11d48 100%);
          border-bottom: 3px solid #be123c;
          box-shadow: 0 4px 10px rgba(225, 29, 72, 0.25);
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

  // بناء الهيدر العلوي وشريط التنقل
  renderHeader: function () {
    const headerTarget = document.getElementById("layout-header");
    if (!headerTarget) return;

    const userName = this.userProfile ? this.userProfile.name : "زائر";
    const userAvatar = (this.userProfile && this.userProfile.avatar)
      ? this.userProfile.avatar
      : "https://via.placeholder.com/80/38bdf8/ffffff?text=U";

    let navHtml = "";
    for (let i = 0; i < this.navItems.length; i++) {
      const item = this.navItems[i];
      const isActive = item.key === this.activeSection ? "active " + item.colorClass : "";
      navHtml += `
        <button type="button" class="nav-icon-btn ${isActive}" data-key="${item.key}" data-color="${item.colorClass}" onclick="SodfaLayout.switchSection('${item.key}')">
          <i class="fa-solid ${item.icon}"></i>
          <span class="nav-text">${item.label}</span>
        </button>
      `;
    }

    headerTarget.innerHTML = `
      <div class="glass-box">
        <div class="header-table">
          <!-- اليسار: الإشعارات والرسائل الخاصة -->
          <div class="header-cell-left">
            <button type="button" class="header-icon-btn" onclick="SodfaLayout.toggleNotifs()" title="التنبيهات">
              <i class="fa-solid fa-bell"></i>
              <span class="notif-badge" id="notifCountBadge">0</span>
            </button>
            <button type="button" class="header-icon-btn" onclick="SodfaLayout.switchSection('messages')" title="الرسائل الخاصة">
              <i class="fa-solid fa-envelope"></i>
            </button>
          </div>

          <!-- الوسط: اسم الموقع -->
          <div class="header-cell-center">
            <span class="brand-title" onclick="SodfaLayout.switchSection('home')">
              <i class="fa-solid fa-feather-pointed"></i> صدفة حلوة
            </span>
          </div>

          <!-- اليمين: صورة واسم المشترك -->
          <div class="header-cell-right">
            <span class="user-pill" onclick="SodfaLayout.switchSection('profile')" title="ملفي الشخصي">
              <span class="user-pill-name">${userName}</span>
              <img src="${userAvatar}" alt="صورة المشترك" class="user-pill-avatar">
            </span>
          </div>
        </div>

        <!-- قائمة الإشعارات المنسدلة الحية من Firebase -->
        <div id="notifDropdown" class="notif-dropdown">
          <div style="font-weight: bold; font-size: 13px; color: #0284c7; padding: 4px 8px;">
            <i class="fa-solid fa-bell"></i> التنبيهات المباشرة
          </div>
          <div id="notifListContainer">
            <div class="notif-item">لا توجد تنبيهات جديدة حالياً</div>
          </div>
        </div>
      </div>

      <!-- شريط الانتقالات بالأيقونات -->
      <div class="glass-box nav-strip" id="mainNavStrip">
        ${navHtml}
      </div>
    `;

    if (this.currentUser) {
      this.listenToNotifications();
    }
  },

  // بناء الفوتر السفلي
  renderFooter: function () {
    const footerTarget = document.getElementById("layout-footer");
    if (!footerTarget) return;

    footerTarget.innerHTML = `
      <div class="glass-box footer-box">
        جميع الحقوق محفوظة لموقع صدفة حلوة <i class="fa-regular fa-copyright"></i> 2026
      </div>
    `;
  },

  toggleNotifs: function () {
    const box = document.getElementById("notifDropdown");
    if (!box) return;
    box.style.display = box.style.display === "block" ? "none" : "block";
  },

  // التبديل بين أقسام الموقع وتغيير لون الأيقونة النشطة
  switchSection: function (sectionKey) {
    this.activeSection = sectionKey;

    const buttons = document.querySelectorAll("#mainNavStrip .nav-icon-btn");
    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i];
      const btnKey = btn.getAttribute("data-key");
      const btnColor = btn.getAttribute("data-color");
      btn.classList.remove("active", "nav-sky", "nav-emerald", "nav-violet", "nav-amber", "nav-rose");

      if (btnKey === sectionKey) {
        btn.classList.add("active", btnColor);
      }
    }

    const sections = document.querySelectorAll(".app-section");
    for (let j = 0; j < sections.length; j++) {
      sections[j].classList.add("hidden");
    }

    const target = document.getElementById("section-" + sectionKey);
    if (target) {
      target.classList.remove("hidden");
    }

    if (window.onSectionChanged) {
      window.onSectionChanged(sectionKey);
    }
  },

  // دالة رفع أي صورة إلى ImgBB وإرجاع رابطها المباشر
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
    throw new Error("فشل رفع الصورة إلى ImgBB");
  },

  // إرسال تنبيه تلقائي لصاحب المنشور في Firebase
  sendNotification: async function (targetUid, type, text) {
    if (!targetUid || !this.currentUser || targetUid === this.currentUser.uid) return;
    const icon = type === "like" ? "fa-heart" : "fa-comment";
    const color = type === "like" ? "#e11d48" : "#0284c7";
    const notifRef = push(ref(db, "notifications/" + targetUid));
    await set(notifRef, {
      icon,
      color,
      text,
      timestamp: Date.now()
    });
  },

  // الاستماع للتنبيهات الفورية للمشترك الحالي
  listenToNotifications: function () {
    if (!this.currentUser) return;
    const notifRef = ref(db, "notifications/" + this.currentUser.uid);
    onValue(notifRef, (snapshot) => {
      const listEl = document.getElementById("notifListContainer");
      const badgeEl = document.getElementById("notifCountBadge");
      if (!listEl || !badgeEl) return;

      if (!snapshot.exists()) {
        badgeEl.innerText = "0";
        listEl.innerHTML = `<div class="notif-item">لا توجد تنبيهات جديدة حالياً</div>`;
        return;
      }

      const items = [];
      snapshot.forEach((child) => {
        items.push(child.val());
      });
      items.sort((a, b) => b.timestamp - a.timestamp);

      badgeEl.innerText = items.length;
      let html = "";
      for (let i = 0; i < items.length; i++) {
        const n = items[i];
        const dateStr = new Date(n.timestamp).toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit" });
        html += `
          <div class="notif-item">
            <i class="fa-solid ${n.icon}" style="color: ${n.color}; margin-left: 5px;"></i>
            <span>${n.text}</span>
            <span class="notif-time"><i class="fa-regular fa-clock"></i> ${dateStr}</span>
          </div>
        `;
      }
      listEl.innerHTML = html;
    });
  },

  // تسجيل حساب جديد
  register: async function (name, email, password) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const defaultAvatar = "https://via.placeholder.com/100/38bdf8/ffffff?text=" + encodeURIComponent(name.charAt(0));
    const profileData = {
      uid: cred.user.uid,
      name: name,
      email: email,
      avatar: defaultAvatar,
      createdAt: Date.now()
    };
    await set(ref(db, "users/" + cred.user.uid), profileData);
    return profileData;
  },

  // تسجيل الدخول
  login: async function (email, password) {
    return await signInWithEmailAndPassword(auth, email, password);
  },

  // تسجيل الخروج
  logout: async function () {
    if (this.currentUser) {
      await remove(ref(db, "online/" + this.currentUser.uid));
    }
    await signOut(auth);
  },

  // تشغيل النظام ومراقبة حالة المشترك
  init: function (onReady) {
    this.onReadyCallback = onReady;
    this.injectStyles();
    this.renderHeader();
    this.renderFooter();

    onAuthStateChanged(auth, async (user) => {
      if (user) {
        this.currentUser = user;
        const snap = await get(ref(db, "users/" + user.uid));
        if (snap.exists()) {
          this.userProfile = snap.val();
        } else {
          this.userProfile = {
            uid: user.uid,
            name: user.email.split("@")[0],
            email: user.email,
            avatar: "https://via.placeholder.com/100/38bdf8/ffffff?text=U"
          };
          await set(ref(db, "users/" + user.uid), this.userProfile);
        }

        // تسجيل التواجد المباشر في قسم المتواجدين
        const onlineRef = ref(db, "online/" + user.uid);
        await set(onlineRef, {
          uid: user.uid,
          name: this.userProfile.name,
          avatar: this.userProfile.avatar,
          lastSeen: Date.now()
        });
        onDisconnect(onlineRef).remove();

        this.renderHeader();
        if (this.onReadyCallback) this.onReadyCallback(true, this.userProfile);
      } else {
        this.currentUser = null;
        this.userProfile = null;
        this.renderHeader();
        if (this.onReadyCallback) this.onReadyCallback(false, null);
      }
    });
  }
};

window.SodfaLayout = SodfaLayout;
export default SodfaLayout;
