/* Umesh Kumar Vangari — Portfolio interactions */
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const header = $("#header");
  const toggle = $("#navToggle");
  const menu = $("#navMenu");
  const toTop = $("#toTop");
  const toast = $("#toast");

  /* ---------- Toast ---------- */
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    menu.classList.toggle("open", open);
    toggle.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => {
    if (menu.classList.contains("open") && !menu.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  /* ---------- Header + back-to-top on scroll ---------- */
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 20);
    toTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Active nav link (scroll spy) ---------- */
  const links = $$(".nav-link");
  const sections = links.map((l) => $(l.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = "#" + entry.target.id;
          links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));

    /* ---------- Reveal on scroll ---------- */
    const revealer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach((el, i) => {
      // stagger siblings inside the same grid
      const parent = el.parentElement;
      const idx = Array.prototype.indexOf.call(parent.children, el);
      el.style.transitionDelay = Math.min(idx, 5) * 70 + "ms";
      revealer.observe(el);
    });
  } else {
    $$(".reveal").forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Typing effect (real titles only) ---------- */
  const typed = $("#typed");
  const roles = ["Senior Database Administrator", "PostgreSQL DBA", "MySQL DBA", "AWS RDS · EC2 · S3"];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typed && !reduce) {
    let r = 0, c = roles[0].length, deleting = true;
    const tick = () => {
      const word = roles[r];
      typed.textContent = word.slice(0, c);
      let delay = deleting ? 40 : 75;
      if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 300; }
      else if (!deleting && c === roles[r].length) { deleting = true; delay = 2200; }
      c += deleting ? -1 : 1;
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2600);
  }

  /* ---------- Resume download guard ----------
     If the PDF hasn't been added to /assets yet, show a friendly message
     instead of a broken download. */
  $$(".resume-link").forEach((link) => {
    link.addEventListener("click", async (e) => {
      if (link.dataset.verified === "1") return;
      e.preventDefault();
      try {
        const res = await fetch(link.getAttribute("href"), { method: "HEAD", cache: "no-store" });
        if (!res.ok) throw new Error("missing");
        $$(".resume-link").forEach((l) => (l.dataset.verified = "1"));
        link.click();
        showToast("Downloading resume…");
      } catch (_) {
        // Fallback for file:// previews, where fetch is blocked: try direct navigation.
        if (location.protocol === "file:") {
          link.dataset.verified = "1";
          link.click();
          return;
        }
        showToast("Resume is being updated — please reach out by email for a copy.");
      }
    });
  });

  /* ---------- Copy email ---------- */
  $$(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const ta = document.createElement("textarea");
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (__) {}
        ta.remove();
      }
      showToast("Email copied to clipboard");
    });
  });


  /* ---------- Leo screen gallery ---------- */
  const gImg = $("#gImg");
  if (gImg) {
    const screens = [
      ["leo-sql-editor.webp", "SQL Editor", "Multi-tab SQL editor with schema browser, table relationship groups (parent, child, master, orphan), formatting and row limits.", "Leo SQL Editor with a query listing the largest tables"],
      ["leo-performance.webp", "Performance Tuning", "Live DB load (AAS), queries/sec, rows read and buffer pool hit ratio from performance_schema, plus query optimizer, index tuning and deadlock views.", "Leo Performance Tuning dashboard"],
      ["leo-monitoring.webp", "Monitoring & Alerts", "Fleet health score, response time, throughput, connection usage and availability, with alerts, alarms and per-server health cards.", "Leo Monitoring and Alerts dashboard"],
      ["leo-replication.webp", "Replication & HA", "Replication health score, replica lag, GTID and binlog status, topology view, and guided fixes, with failover and DR tabs.", "Leo Replication and High Availability screen"],
      ["leo-deploy.webp", "CI/CD Deployment", "Step-by-step schema deployment: choose target, review scope, then deploy, with dry run, parallel schemas and auto-rollback options.", "Leo Run Deployment wizard"],
      ["leo-rollback.webp", "Rollback Scripts", "Generates the matching undo script for a change set, e.g. ADD COLUMN becomes DROP COLUMN, in reverse order.", "Leo Rollback Script Generator with sample SQL and generated rollback"],
      ["leo-migration.webp", "Database Migration", "Copy schema, data and users from a source to a target database, with pre-checks, post-verification and environment presets.", "Leo Database Migration screen"],
      ["leo-backup.webp", "Backup", "Parallel backups with thread control, destination and free-space checks, and RDS-safe locking.", "Leo Backup screen"]
    ];
    const tabs = $$(".g-tab"), cap = $("#gCap"), title = $("#gTitle");
    // preload neighbours lazily after first view
    let cur = 0;
    function show(i) {
      cur = (i + screens.length) % screens.length;
      const [src, name, text, alt] = screens[cur];
      gImg.classList.add("fading");
      const pre = new Image();
      pre.onload = () => { gImg.src = src; gImg.alt = alt; gImg.classList.remove("fading"); };
      pre.src = src;
      title.textContent = "leo — " + name;
      cap.innerHTML = "<strong>" + name + ".</strong> " + text;
      tabs.forEach((t, k) => { t.classList.toggle("active", k === cur); t.setAttribute("aria-selected", String(k === cur)); });
      tabs[cur].scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    }
    cap.innerHTML = "<strong>" + screens[0][1] + ".</strong> " + screens[0][2];
    tabs.forEach((t) => t.addEventListener("click", () => show(+t.dataset.i)));
    $("#gPrev").addEventListener("click", () => show(cur - 1));
    $("#gNext").addEventListener("click", () => show(cur + 1));
    $("#leo-screens").addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
    // swipe on touch
    let sx = null;
    gImg.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    gImg.addEventListener("touchend", (e) => {
      if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    });
    // lightbox
    const lb = $("#lightbox"), lbImg = $("#lbImg");
    const open = () => {
      lbImg.src = gImg.src; lbImg.alt = gImg.alt;
      if (lb.showModal) lb.showModal(); else window.open(gImg.src, "_blank");
    };
    gImg.addEventListener("click", open);
    $("#gZoom").addEventListener("click", open);
    $("#lbClose").addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  }

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
