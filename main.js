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
      { g: "Design & query", src: "leo-table-designer.webp", w: 1600, h: 866, name: "Table Designer · ER relationships", eng: "pg",
        text: "Design tables visually, link primary keys to foreign keys (1:N), mark NN / UQ / AI / IX, then generate DDL or switch to the ER diagram view." },
      { src: "leo-sql-editor.webp", w: 1600, h: 496, name: "SQL Editor", eng: "my",
        text: "Multi-tab editor with a schema browser that groups tables by relationship role: parent, child, master and orphan." },
      { g: "Performance & health", src: "leo-performance.webp", w: 1600, h: 930, name: "Performance Tuning", eng: "my",
        text: "DB load (AAS), queries/sec, rows read and buffer pool hit ratio from performance_schema, plus query optimizer, index tuning and deadlocks." },
      { src: "leo-monitoring.webp", w: 1600, h: 930, name: "Monitoring & Alerts", eng: "my",
        text: "Fleet health score, response time, throughput, connection usage and availability, with alerts and per-server health cards." },
      { g: "Replication & HA", src: "leo-replication.webp", w: 1600, h: 930, name: "Replication · MySQL", eng: "my",
        text: "GTID mode, binlog format and retention, replica lag, topology and a prioritised list of what to fix first." },
      { src: "leo-pg-replication.webp", w: 1600, h: 930, name: "Replication · PostgreSQL", eng: "pg",
        text: "The same screen on PostgreSQL: WAL archiving, replication slots, publications and subscriptions, and standby lag." },
      { g: "Release & change", src: "leo-deploy.webp", w: 1600, h: 930, name: "CI/CD Deployment", eng: "my",
        text: "Three-step schema deployment (target, scope & review, deploy) with dry run, parallel schemas and auto-rollback options." },
      { src: "leo-rollback.webp", w: 1600, h: 622, name: "Rollback Script Generator", eng: "my",
        text: "Paste a change set and get the matching undo script in reverse order, so every release can be reverted safely." },
      { src: "leo-migration.webp", w: 1600, h: 930, name: "Database Migration", eng: "my",
        text: "Copy schema, data and users from source to target with pre-checks, post-verification and environment presets." },
      { g: "Backup", src: "leo-backup.webp", w: 1600, h: 574, name: "Backup", eng: "my",
        text: "Parallel backups with thread control, free-space check and RDS-safe, per-table consistent locking." }
    ];
    const ENG = { my: "MySQL", pg: "PostgreSQL" };
    const list = $(".g-list");
    const tabs = [];
    screens.forEach((s, i) => {
      if (s.g) { const h = document.createElement("div"); h.className = "g-group"; h.textContent = s.g; list.appendChild(h); }
      const b = document.createElement("button");
      b.type = "button"; b.className = "g-tab"; b.setAttribute("role", "tab"); b.dataset.i = i;
      b.innerHTML = "<span>" + s.name.replace(" · ER relationships", "").replace("Replication · ", "Replication · ") + "</span><span class=\"tag " + s.eng + "\">" + (s.eng === "pg" ? "PG" : "MySQL") + "</span>";
      b.addEventListener("click", () => show(i));
      list.appendChild(b); tabs.push(b);
    });
    const title = $("#gTitle"), eng = $("#gEngine"), nm = $("#gName"), tx = $("#gText"), count = $("#gCount");
    let cur = 0;
    function show(i, first) {
      cur = (i + screens.length) % screens.length;
      const s = screens[cur];
      const apply = () => {
        gImg.src = s.src; gImg.width = s.w; gImg.height = s.h;
        gImg.alt = "Leo " + s.name + " screen on " + ENG[s.eng];
        gImg.classList.remove("fading");
      };
      if (first) apply();
      else { gImg.classList.add("fading"); const pre = new Image(); pre.onload = apply; pre.onerror = apply; pre.src = s.src; }
      title.textContent = "leo — " + s.name.split(" · ")[0];
      eng.textContent = ENG[s.eng]; eng.className = "eng-badge " + s.eng;
      nm.textContent = s.name; tx.textContent = s.text;
      count.textContent = String(cur + 1).padStart(2, "0") + " / " + String(screens.length).padStart(2, "0");
      tabs.forEach((t, k) => { t.classList.toggle("active", k === cur); t.setAttribute("aria-selected", String(k === cur)); });
      if (!first && window.innerWidth <= 1024) tabs[cur].scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }
    show(0, true);
    $("#gPrev").addEventListener("click", () => show(cur - 1));
    $("#gNext").addEventListener("click", () => show(cur + 1));
    $("#leo-screens").addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); show(cur + 1); }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); show(cur - 1); }
    });
    let sx = null;
    gImg.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    gImg.addEventListener("touchend", (e) => {
      if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    });
    const lb = $("#lightbox"), lbImg = $("#lbImg");
    const open = () => { lbImg.src = gImg.src; lbImg.alt = gImg.alt; if (lb.showModal) lb.showModal(); };
    gImg.addEventListener("click", open);
    $("#gZoom").addEventListener("click", open);
    $("#lbClose").addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  }

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
