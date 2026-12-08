/* layout.js - القالب المركزي وروح موقع صدفة حلوة */

const SodfaLayout = {
  // بيانات المستخدم الافتراضية (ستُربط تلقائياً مع Firebase في المرحلة القادمة)
  currentUser: {
    name: "بشير",
    avatar: "https://via.placeholder.com/80/38bdf8/ffffff?text=B"
  },

  // قائمة الإشعارات التجريبية
  notifications: [
    { id: 1, icon: "fa-heart", color: "#e11d48", text: "قام أحمد بالإعجاب في منشورك", time: "منذ دقيقتين" },
    { id: 2, icon: "fa-comment", color: "#0284c7", text: "قامت رسل بالتعليق على منشورك", time: "منذ 10 دقائق" }
  ],

  // تعريف أقسام شريط التنقل وألوانها الخاصة
  navItems: [
    { key: "home", label: "الرئيسية", icon: "fa-house", colorClass: "nav-sky", url: "index.html" },
    { key: "online", label: "المتواجدين", icon: "fa-circle-dot", colorClass: "nav-emerald", url: "#online" },
    { key: "chat", label: "الدردشة العامة", icon: "fa-comments", colorClass: "nav-violet", url: "#chat" },
    { key: "forums", label: "المنتديات", icon: "fa-newspaper", colorClass: "nav-amber", url: "#forums" },
    { key: "friends", label: "الأصدقاء", icon: "fa-user-group", colorClass: "nav-rose", url: "#friends" }
  ],

  // حقن مكتبة Font Awesome والتنسيقات الزجاجية ثلاثية الأبعاد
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
          max-width: 740px;
          margin: 0 auto;
        }

        .clearfix::after {
          content: "";
          display: table;
          clear: both;
        }

        /* الكلاس الزجاجي ثلاثي الأبعاد اللامع */
        .glass-box {
          background: rgba(255, 255, 255, 0.78);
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

        /* جدول الهيدر العلوي (يسار: إشعارات | وسط: اسم الموقع | يمين: المشترك) */
        .header-table {
          display: table;
          width: 100%;
          table-layout: fixed;
        }

        .header-cell-left {
          display: table-cell;
          width: 32%;
          text-align: left;
          vertical-align: middle;
        }

        .header-cell-center {
          display: table-cell;
          width: 36%;
          text-align: center;
          vertical-align: middle;
        }

        .header-cell-right {
          display: table-cell;
          width: 32%;
          text-align: right;
          vertical-align: middle;
        }

        .brand-title {
          display: inline-block;
          font-size: 19px;
          font-weight: bold;
          color: #0284c7;
          padding: 8px;
          margin: 6px;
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
          margin: 6px;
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
          background: rgba(255, 255, 255, 0.94);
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
          transition: all 0.2s ease;
        }

        .nav-icon-btn .nav-text {
          display: none;
          margin-right: 5px;
          font-size: 13px;
        }

        .nav-icon-btn.active .nav-text {
          display: inline-block;
        }

        /* الألوان الخاصة بكل قسم عند الضغط والتفعيل */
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

        /* أزرار ثلاثية الأبعاد عامة للموقع */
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
  renderHeader: function (activeKey) {
    const headerTarget = document.getElementById("layout-header");
    if (!headerTarget) return;

    let navHtml = "";
    for (let i = 0; i < this.navItems.length; i++) {
      const item = this.navItems[i];
      const isActive = item.key === activeKey ? "active " + item.colorClass : "";
      navHtml += `
        <button type="button" class="nav-icon-btn ${isActive}" data-key="${item.key}" data-color="${item.colorClass}" onclick="SodfaLayout.activateNav('${item.key}', '${item.url}')">
          <i class="fa-solid ${item.icon}"></i>
          <span class="nav-text">${item.label}</span>
        </button>
      `;
    }

    let notifListHtml = "";
    for (let j = 0; j < this.notifications.length; j++) {
      const n = this.notifications[j];
      notifListHtml += `
        <div class="notif-item">
          <i class="fa-solid ${n.icon}" style="color: ${n.color}; margin-left: 5px;"></i>
          <span>${n.text}</span>
          <span class="notif-time"><i class="fa-regular fa-clock"></i> ${n.time}</span>
        </div>
      `;
    }

    headerTarget.innerHTML = `
      <div class="glass-box">
        <div class="header-table">
          <!-- اليسار: الإشعارات والرسائل -->
          <div class="header-cell-left">
            <button type="button" class="header-icon-btn" onclick="SodfaLayout.toggleNotifs()" title="التنبيهات">
              <i class="fa-solid fa-bell"></i>
              <span class="notif-badge">${this.notifications.length}</span>
            </button>
            <a href="#messages" class="header-icon-btn" title="الرسائل الخاصة">
              <i class="fa-solid fa-envelope"></i>
              <span class="notif-badge">1</span>
            </a>
          </div>

          <!-- الوسط: اسم الموقع -->
          <div class="header-cell-center">
            <a href="index.html" class="brand-title">
              <i class="fa-solid fa-feather-pointed"></i> صدفة حلوة
            </a>
          </div>

          <!-- اليمين: صورة واسم المشترك -->
          <div class="header-cell-right">
            <a href="#profile" class="user-pill" title="ملفي الشخصي">
              <span class="user-pill-name">${this.currentUser.name}</span>
              <img src="${this.currentUser.avatar}" alt="صورة المشترك" class="user-pill-avatar">
            </a>
          </div>
        </div>

        <!-- قائمة الإشعارات المنسدلة -->
        <div id="notifDropdown" class="notif-dropdown">
          <div style="font-weight: bold; font-size: 13px; color: #0284c7; padding: 4px 8px;">
            <i class="fa-solid fa-bell"></i> التنبيهات الأخيرة
          </div>
          ${notifListHtml}
        </div>
      </div>

      <!-- شريط الانتقالات بالأيقونات -->
      <div class="glass-box nav-strip" id="mainNavStrip">
        ${navHtml}
      </div>
    `;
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

  // إظهار وإخفاء قائمة الإشعارات
  toggleNotifs: function () {
    const box = document.getElementById("notifDropdown");
    if (!box) return;
    box.style.display = box.style.display === "block" ? "none" : "block";
  },

  // تفعيل أيقونة القسم وإظهار اسمها ولونها الخاص عند الضغط
  activateNav: function (key, url) {
    const buttons = document.querySelectorAll("#mainNavStrip .nav-icon-btn");
    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i];
      const btnKey = btn.getAttribute("data-key");
      const btnColor = btn.getAttribute("data-color");
      btn.classList.remove("active", "nav-sky", "nav-emerald", "nav-violet", "nav-amber", "nav-rose");

      if (btnKey === key) {
        btn.classList.add("active", btnColor);
      }
    }

    // إذا كان الرابط صفحة مستقلة أخرى غير الحالية ينتقل إليها
    if (url && !url.startsWith("#") && !window.location.pathname.endsWith(url)) {
      window.location.href = url;
    }
  },

  // تشغيل القالب بالكامل
  init: function (options) {
    const activeKey = (options && options.activePage) ? options.activePage : "home";
    this.injectStyles();
    this.renderHeader(activeKey);
    this.renderFooter();
  }
};
