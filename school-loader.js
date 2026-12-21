(function () {
  const LOADER_TITLE = "مدرسة دير أبي سعيد الثانوية للبنين";
  const LOADER_SUBTITLE = "جارٍ تحميل الصفحة...";
  const MIN_VISIBLE_MS = 1200; // غيّرها مثلاً لـ 2000 أو 3000 حسب التأخير اللي بدك إياه
  const MAX_WAIT_MS = 4500;

  if (document.getElementById("schoolPageLoader")) return;

  const style = document.createElement("style");
  style.id = "schoolPageLoaderStyle";
  style.textContent = `
    #schoolPageLoader {
      position: fixed;
      inset: 0;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
      background: linear-gradient(145deg, #091a2b 0%, #0F2942 100%);
      color: #ffffff;
      opacity: 1;
      visibility: visible;
      transition: opacity 0.35s ease, visibility 0.35s ease;
    }

    #schoolPageLoader.is-hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .school-loader-ring {
      position: relative;
      width: 78px;
      height: 78px;
      border-radius: 50%;
      display: grid;
      place-items: center;
    }

    .school-loader-ring::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 3px solid rgba(212, 175, 55, 0.22);
      border-top-color: #D4AF37;
      animation: schoolSpin 0.85s linear infinite;
    }

    .school-loader-logo {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid #D4AF37;
      background: #f7f5f0;
    }

    .school-loader-title {
      font-family: 'Cairo', 'Tajawal', sans-serif;
      font-size: 0.98rem;
      font-weight: 800;
      color: #D4AF37;
      text-align: center;
      padding: 0 16px;
    }

    .school-loader-sub {
      font-family: 'Tajawal', 'Cairo', sans-serif;
      font-size: 0.84rem;
      color: #d8e2ec;
    }

    @keyframes schoolSpin {
      to { transform: rotate(360deg); }
    }

    @media (prefers-reduced-motion: reduce) {
      .school-loader-ring::before { animation: none; }
      #schoolPageLoader { transition: none; }
    }
  `;
  document.head.appendChild(style);

  const loader = document.createElement("div");
  loader.id = "schoolPageLoader";
  loader.setAttribute("role", "status");
  loader.setAttribute("aria-live", "polite");

  const ring = document.createElement("div");
  ring.className = "school-loader-ring";

  const logo = document.createElement("img");
  logo.src = "images/Pictures/school-logo.jpg";
  logo.alt = LOADER_TITLE;
  logo.className = "school-loader-logo";
  logo.onerror = function () {
    this.style.display = "none";
  };

  const title = document.createElement("div");
  title.className = "school-loader-title";
  title.textContent = LOADER_TITLE;

  const sub = document.createElement("div");
  sub.className = "school-loader-sub";
  sub.textContent = LOADER_SUBTITLE;

  ring.appendChild(logo);
  loader.append(ring, title, sub);

  let shownAt = Date.now();
  let dismissed = false;
  let hideTimer = null;

  function mountLoader() {
    if (!document.body) return;
    if (!document.getElementById("schoolPageLoader")) {
      document.body.prepend(loader);
    }
    shownAt = Date.now();
    dismissed = false;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(forceHide, MAX_WAIT_MS);
  }

  function forceHide() {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(hideTimer);
    const el = document.getElementById("schoolPageLoader");
    if (!el) return;
    el.classList.add("is-hidden");
    setTimeout(() => el.remove(), 400);
  }

  function scheduleHide() {
    const elapsed = Date.now() - shownAt;
    const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(forceHide, remaining);
  }

  if (document.body) {
    mountLoader();
  } else {
    document.addEventListener("DOMContentLoaded", mountLoader, { once: true });
  }

  window.addEventListener("load", scheduleHide, { once: true });

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      link.target === "_blank" ||
      e.ctrlKey || e.metaKey || e.shiftKey || e.altKey
    ) return;

    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;

    mountLoader();
  });
})();