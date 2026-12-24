/* مِعمار عبيدا الحلبي: مشاركة + تنزيل مباشر */
(function () {
  'use strict';
  if (window.__memarShareInstall) return;
  window.__memarShareInstall = true;

  var APP_URL = 'https://alhlbybyda-wq.github.io/memar-obaida/';
  var APP_TITLE = 'مِعمار عبيدا الحلبي';
  var SHARE_TEXT = '🌹 جرّب برنامج مِعمار عبيدا الحلبي لقياس المخططات وحساب الكميات\nافتحه من هون ونزّله على تلفونك:';

  var deferredPrompt = null;
  var hideTimer = null;

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
  }
  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function isInAppBrowser() {
    return /FBAN|FBAV|Instagram|WhatsApp|Line\//i.test(navigator.userAgent);
  }

  var style = document.createElement('style');
  style.textContent = [
    '#memar-share-bar{position:fixed;top:calc(10px + env(safe-area-inset-top));left:110px;z-index:2147483000;display:flex;gap:8px;direction:rtl;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif;transition:opacity .25s ease,transform .25s ease}',
    '#memar-share-bar.memar-hidden{opacity:0;pointer-events:none;transform:translateY(-10px)}',
    '.memar-action-btn{appearance:none;border:1px solid rgba(255,255,255,.35);border-radius:999px;min-height:40px;padding:8px 14px;color:#fff;font-size:14px;font-weight:800;line-height:1;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.28);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}',
    '.memar-action-btn:active{transform:scale(.96)}',
    '#memar-share-btn{background:rgba(37,99,235,.92)}',
    '#memar-install-btn{background:rgba(22,163,74,.94)}',
    '#memar-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translate(-50%,16px);z-index:2147483002;background:rgba(15,23,42,.95);color:#fff;border-radius:999px;padding:11px 18px;font:700 14px system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif;opacity:0;pointer-events:none;transition:.25s ease;direction:rtl;white-space:nowrap;max-width:92vw}',
    '#memar-toast.memar-show{opacity:1;transform:translate(-50%,0)}',
    '#memar-modal{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.58);display:none;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif}',
    '#memar-modal.memar-open{display:flex}',
    '.memar-card{background:#fff;color:#111827;width:min(420px,100%);border-radius:20px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.35)}',
    '.memar-card h2{margin:0 0 12px;font-size:21px;line-height:1.4}',
    '.memar-card p,.memar-card li{font-size:16px;line-height:1.9}',
    '.memar-card ol{margin:8px 0;padding-inline-start:24px}',
    '.memar-card-actions{display:flex;gap:10px;margin-top:18px}',
    '.memar-card-actions button{flex:1;border:0;border-radius:13px;padding:13px 10px;font-size:15px;font-weight:800;cursor:pointer}',
    '.memar-primary{background:#16a34a;color:#fff}',
    '.memar-secondary{background:#e5e7eb;color:#111827}'
  ].join('');
  document.head.appendChild(style);

  var bar = document.createElement('div');
  bar.id = 'memar-share-bar';
  bar.innerHTML =
    '<button type="button" class="memar-action-btn" id="memar-share-btn" aria-label="شارك البرنامج">📤 شارك</button>' +
    '<button type="button" class="memar-action-btn" id="memar-install-btn" aria-label="نزّل التطبيق">⬇️ نزّل التطبيق</button>';

  var toast = document.createElement('div');
  toast.id = 'memar-toast';
  toast.setAttribute('role', 'status');

  var modal = document.createElement('div');
  modal.id = 'memar-modal';
  modal.innerHTML =
    '<div class="memar-card" role="dialog" aria-modal="true" aria-labelledby="memar-modal-title">' +
      '<h2 id="memar-modal-title">⬇️ تنزيل التطبيق</h2>' +
      '<div id="memar-modal-body"></div>' +
      '<div class="memar-card-actions">' +
        '<button type="button" class="memar-primary" id="memar-copy-btn">نسخ الرابط</button>' +
        '<button type="button" class="memar-secondary" id="memar-close-btn">إغلاق</button>' +
      '</div>' +
    '</div>';

  function mount() {
    document.body.appendChild(bar);
    document.body.appendChild(toast);
    document.body.appendChild(modal);
    if (isStandalone()) {
      document.getElementById('memar-install-btn').style.display = 'none';
    }
    bind();
  }

  var toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('memar-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('memar-show');
    }, 2600);
  }

  function copyLink() {
    function done() { showToast('اننسخ الرابط ✅ الصقه وابعته'); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(APP_URL).then(done).catch(function () {
        fallbackCopy(done);
      });
    } else {
      fallbackCopy(done);
    }
  }
  function fallbackCopy(done) {
    var input = document.createElement('textarea');
    input.value = APP_URL;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    try { document.execCommand('copy'); done(); }
    catch (e) { window.prompt('انسخ الرابط:', APP_URL); }
    input.remove();
  }

  function shareApp() {
    if (navigator.share) {
      navigator.share({ title: APP_TITLE, text: SHARE_TEXT, url: APP_URL })
        .catch(function (err) {
          if (err && err.name !== 'AbortError') copyLink();
        });
    } else {
      var wa = 'https://wa.me/?text=' + encodeURIComponent(SHARE_TEXT + '\n' + APP_URL);
      window.open(wa, '_blank', 'noopener');
    }
  }

  function showInstallHelp() {
    var body = document.getElementById('memar-modal-body');
    if (isInAppBrowser()) {
      body.innerHTML =
        '<p>انت فاتح البرنامج من داخل تطبيق تاني، والتنزيل ما بيشتغل من هون.</p>' +
        '<ol><li>اكبس <b>نسخ الرابط</b> تحت</li>' +
        '<li>افتح متصفح <b>Chrome</b></li>' +
        '<li>الصق الرابط وافتحه</li>' +
        '<li>ارجع اكبس <b>⬇️ نزّل التطبيق</b></li></ol>';
    } else if (isIOS()) {
      body.innerHTML =
        '<p>على الآيفون التنزيل من سفاري:</p>' +
        '<ol><li>افتح الرابط بمتصفح <b>Safari</b></li>' +
        '<li>اكبس زر المشاركة <b>مربع وسهم لفوق</b></li>' +
        '<li>اختار <b>إضافة إلى الشاشة الرئيسية</b></li>' +
        '<li>اكبس <b>إضافة</b></li></ol>';
    } else {
      body.innerHTML =
        '<p>إذا ما طلعت نافذة التنزيل لحالها:</p>' +
        '<ol><li>افتح الرابط بمتصفح <b>Chrome</b></li>' +
        '<li>اكبس النقاط الثلاث <b>⋮</b> فوق</li>' +
        '<li>اختار <b>تثبيت التطبيق</b> أو <b>إضافة إلى الشاشة الرئيسية</b></li>' +
        '<li>اكبس <b>تثبيت</b></li></ol>' +
        '<p>وإذا البرنامج منزّل عندك من قبل، افتحه من أيقونته على الشاشة ✅</p>';
    }
    modal.classList.add('memar-open');
  }

  function installApp() {
    if (isStandalone()) {
      showToast('البرنامج منزّل عندك ✅');
      return;
    }
    if (!deferredPrompt) {
      showInstallHelp();
      return;
    }
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function (choice) {
      if (choice && choice.outcome === 'accepted') {
        showToast('عم يتنزّل التطبيق ✅');
        document.getElementById('memar-install-btn').style.display = 'none';
      }
      deferredPrompt = null;
    }).catch(function () {
      deferredPrompt = null;
      showInstallHelp();
    });
  }

  function bind() {
    document.getElementById('memar-share-btn').addEventListener('click', shareApp);
    document.getElementById('memar-install-btn').addEventListener('click', installApp);
    document.getElementById('memar-copy-btn').addEventListener('click', copyLink);
    document.getElementById('memar-close-btn').addEventListener('click', function () {
      modal.classList.remove('memar-open');
    });
    modal.addEventListener('click', function (event) {
      if (event.target === modal) modal.classList.remove('memar-open');
    });

    /* إخفاء الزرين وقت لمس المخطط والقياس، ورجوعهن بعد ما ترفع إصبعك */
    document.addEventListener('pointerdown', function (event) {
      if (event.target.closest('#memar-share-bar,#memar-modal')) return;
      clearTimeout(hideTimer);
      bar.classList.add('memar-hidden');
    }, { passive: true });

    function showLater() {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () {
        bar.classList.remove('memar-hidden');
      }, 1800);
    }
    document.addEventListener('pointerup', showLater, { passive: true });
    document.addEventListener('pointercancel', showLater, { passive: true });
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    var btn = document.getElementById('memar-install-btn');
    if (btn && !isStandalone()) btn.style.display = '';
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    var btn = document.getElementById('memar-install-btn');
    if (btn) btn.style.display = 'none';
    showToast('تنزّل التطبيق ✅ بتلاقيه على شاشتك');
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
