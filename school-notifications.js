(function () {
  const SNAPSHOT_KEY = "deir_site_snapshot_v2";
  const SESSION_NOTIFIED_KEY = "deir_session_notified_v2";
  const LOGO_PATH = "images/Pictures/school-logo.jpg";

  function getTodayStr() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  function showInPageToast(title, body) {
    let container = document.getElementById("deirToastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "deirToastContainer";
      container.style.cssText = [
        "position:fixed",
        "bottom:20px",
        "left:20px",
        "z-index:9999",
        "display:flex",
        "flex-direction:column",
        "gap:8px",
        "max-width:340px",
        "direction:rtl"
      ].join(";");
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.style.cssText = [
      "background:#091a2b",
      "color:#fff",
      "border:1px solid rgba(212,175,55,0.65)",
      "border-right:4px solid #D4AF37",
      "border-radius:10px",
      "padding:12px 14px",
      "box-shadow:0 10px 24px rgba(0,0,0,0.28)",
      "font-family:'Cairo','Tajawal',sans-serif",
      "font-size:0.88rem"
    ].join(";");

    const strong = document.createElement("div");
    strong.style.cssText = "color:#D4AF37;font-weight:800;margin-bottom:4px;";
    strong.textContent = title;

    const msg = document.createElement("div");
    msg.style.cssText = "color:#e8eef5;line-height:1.45;";
    msg.textContent = body;

    toast.appendChild(strong);
    toast.appendChild(msg);
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 5000);
  }

  async function notifyUser(title, body, forceToastFallback = false) {
    if ("Notification" in window) {
      const permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();

      if (permission === "granted") {
        try {
          new Notification(title, {
            body,
            icon: LOGO_PATH,
            tag: "deir-school-updates"
          });
          return true;
        } catch (_) {
          // يسقط للتنبيه الداخلي إذا منع المتصفح الإنشاء المباشر
        }
      }
    }

    if (forceToastFallback) {
      showInPageToast(title, body);
    }
    return false;
  }

  function bindNotifyButtons() {
    document.querySelectorAll("[data-enable-notifications]").forEach((btn) => {
      if (btn.dataset.notifyBound) return;
      btn.dataset.notifyBound = "1";

      btn.addEventListener("click", async () => {
        const todayStr = getTodayStr();
        const exams = Array.isArray(window.examsData) ? window.examsData : [];
        const todaysExams = exams.filter((item) => item.date === todayStr);

        const body = todaysExams.length
          ? `امتحانات اليوم (${todayStr}): ${todaysExams
              .slice(0, 3)
              .map((e) => `${e.grade} - ${e.subject}`)
              .join(" | ")}`
          : `تم تفعيل تنبيهات مدرسة دير أبي سعيد الثانوية للبنين (${todayStr}).`;

        await notifyUser("مدرسة دير أبي سعيد الثانوية للبنين", body, true);
      });
    });
  }

  function checkSnapshotChanges() {
    const exams = Array.isArray(window.examsData) ? window.examsData : [];
    const payload = {
      title: document.title,
      examsCount: exams.length,
      examsSample: exams.slice(0, 15)
    };

    const currentSnapshot = JSON.stringify(payload);
    const prevSnapshot = localStorage.getItem(SNAPSHOT_KEY);
    const sessionKey = `${window.location.pathname}::${currentSnapshot}`;

    if (
      prevSnapshot &&
      prevSnapshot !== currentSnapshot &&
      sessionStorage.getItem(SESSION_NOTIFIED_KEY) !== sessionKey
    ) {
      sessionStorage.setItem(SESSION_NOTIFIED_KEY, sessionKey);
      notifyUser(
        "مدرسة دير أبي سعيد الثانوية للبنين",
        `تم رصد تحديث في الصفحة: ${document.title}`,
        true
      );
    }

    localStorage.setItem(SNAPSHOT_KEY, currentSnapshot);
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindNotifyButtons();
    checkSnapshotChanges();
  });
})();