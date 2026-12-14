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

  /* ---------- Header name shows only once the hero heading is off screen ---------- */
  const heroTitle = $(".hero-title");
  if (heroTitle && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-name");
    new IntersectionObserver((en) => header.classList.toggle("show-name", !en[0].isIntersecting),
      { rootMargin: "-" + (header.offsetHeight || 72) + "px 0px 0px 0px" }).observe(heroTitle);
  }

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
  const roles = ["Lead Database Administrator", "PostgreSQL DBA", "MySQL DBA", "AWS Aurora & RDS", "Database DevOps (CI/CD)", "Cloud Database Engineer"];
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


  /* ---------- Skills switch ---------- */
  const swBtns = $$(".sw-btn");
  swBtns.forEach((b) => b.addEventListener("click", () => {
    swBtns.forEach((x) => { const on = x === b; x.classList.toggle("active", on); x.setAttribute("aria-selected", String(on)); });
    $$("[data-panel]").forEach((p) => {
      const on = p.dataset.panel === b.dataset.group;
      p.hidden = !on;
      if (on) $$(".skill-card", p).forEach((c) => c.classList.add("visible"));
    });
  }));

  /* ---------- KPI count-up ---------- */
  const counters = $$("[data-count]");
  if ("IntersectionObserver" in window && !reduce) {
    const co = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        obs.unobserve(en.target);
        const el = en.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
        const step = (t) => {
          const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
          el.textContent = v; if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = "0"; requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  }

  /* ---------- Leo screen showcase ---------- */
  const gImg = $("#gImg");
  const lb = $("#lightbox"), lbImg = $("#lbImg");
  const openLb = (src, alt) => { if (!lb || !lb.showModal) return; lbImg.src = src; lbImg.alt = alt || ""; lb.showModal(); stop(); };
  if (lb) {
    $("#lbClose").addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  }
  let stop = () => {};
  if (gImg) {
    // hs: highlight boxes on the screenshot, in % of the image [x, y, w, h, short label]; one per point
    const screens = [
      { src: "leo-monitoring.webp", tab: "Monitoring", path: "monitoring", name: "Monitoring & Alerts", eng: "my",
        text: "A fleet-level health view: one score, the vital signs behind it, and the alerts that need a human.",
        points: ["Fleet health score with healthy, warning and critical counts, plus open alerts", "Avg response time, throughput, peak connection usage and 24h availability", "Per-server cards with connection usage and cache hit rate"],
        hs: [[2, 28, 95, 13, "One health score for the whole fleet"], [1, 43.5, 73.5, 21, "Vital signs with live sparklines"], [1, 80, 48, 19.5, "Each server: connections & cache hit"]],
        skills: ["CloudWatch-style alerting", "Connection management", "SLOs & uptime"] },
      { src: "leo-performance.webp", tab: "Performance", path: "performance", name: "Performance Tuning", eng: "my",
        text: "Where slow queries get found and fixed, straight from the engine's own instrumentation.",
        points: ["DB load as average active sessions (AAS), lock waits and deadlocks", "Queries/sec, rows read and buffer pool hit ratio from performance_schema", "Query, index and object optimizers that suggest the fix"],
        hs: [[2, 28, 95, 12.5, "DB load now, lock waits, deadlocks"], [1, 43.5, 73.5, 21, "Metrics from performance_schema"], [1, 67.5, 51, 8, "Optimizers that suggest the fix"]],
        skills: ["performance_schema", "EXPLAIN plans", "Index tuning", "Slow query log"] },
      { src: "leo-replication.webp", tab: "Replication", path: "replication/mysql", name: "Replication & HA on MySQL", eng: "my",
        text: "MySQL replication health: a scored verdict, binlog retention and topology, with a prioritised list of what to fix first.",
        points: ["Replication score with a plain-English verdict, replicas, broken links and errant GTIDs", "Replication topology: this server and every replica attached to it", "Prioritised findings, like a single point of failure, fixed first"],
        hs: [[2, 29.5, 95.5, 13, "Replication score and verdict"], [2, 66, 55.5, 22.5, "Live replication topology"], [58, 66, 39.5, 15, "What to fix first"]],
        skills: ["GTID / binlog", "Read replicas", "Failover & DR"] },
      { src: "leo-pg-logical.webp", tab: "Logical replication", path: "replication/postgres/logical", name: "Logical Replication on PostgreSQL", eng: "pg",
        text: "A PostgreSQL-only view: what this database publishes, what it subscribes to, and which tables would break a logical copy.",
        points: ["Publications this database sends to other servers", "Subscriptions it receives, enabled or disabled with the exact ALTER SUBSCRIPTION shown first", "Tables without a primary key, with the REPLICA IDENTITY fix explained"],
        hs: [[2, 43, 31.5, 43.5, "Publications it sends"], [34, 43, 31.5, 41, "Subscriptions, with the SQL shown"], [66, 43, 32, 56, "Tables that would break a copy"]],
        skills: ["Publications & subscriptions", "Logical slots", "REPLICA IDENTITY", "Zero-downtime upgrades"] },
      { src: "leo-sql-editor.webp", tab: "SQL editor", path: "sql/query-1", name: "SQL Editor with live output", eng: "pg",
        text: "A schema audit run against PostgreSQL: biggest tables, index weight and tables missing a primary key, returned in 434 ms.",
        points: ["Catalog query over pg_class, pg_index, pg_attribute and pg_constraint", "Result grid with timing, row count, filter and export", "Schema browser that classifies tables as parent, child, master or orphan"],
        hs: [[27, 18.5, 72.5, 30.5, "Schema-audit SQL on the catalogs"], [27, 49.5, 60, 50, "Results in 434 ms"], [0.5, 14, 26, 33, "Tables grouped by role"]],
        skills: ["PostgreSQL catalogs", "Index sizing", "Schema review", "PL/pgSQL"] },
      { src: "leo-deploy.webp", tab: "CI/CD deploy", path: "release/deploy", name: "Run Deployment", eng: "my",
        text: "Schema releases the way I run them at work: gated, repeatable and reversible.",
        points: ["Three steps: target, scope & review, then live progress", "Pick where to deploy, merge from an upstream environment, test DB first", "Dry run, full redeploy, auto-rollback and parallel schemas"],
        hs: [[1.5, 26, 97, 10.5, "Target → review → deploy"], [1.5, 40, 75.5, 49, "Where to deploy"], [78.5, 40, 20, 40, "Dry run, rollback, parallelism"]],
        skills: ["Database CI/CD", "Versioned migrations", "Automated rollback"] },
      { src: "leo-migration.webp", tab: "Migration", path: "migration", name: "Database Migration", eng: "my",
        text: "Move schema, data and users between servers without guesswork.",
        points: ["Pick source and target: environment, server and database, or a quick preset", "Choose the scope: schema, data, users and permissions", "Pre-check before anything moves, row-count verification after"],
        hs: [[2, 20, 96.5, 22, "Source → target"], [2, 44.5, 96.5, 11, "What to copy"], [2, 58, 96.5, 21.5, "Checks before and after"]],
        skills: ["Cutover planning", "Data validation", "Zero data loss"] }
    ];
    const ENG = { my: "MySQL", pg: "PostgreSQL" };
    const tabsWrap = $(".sc-tabs"), thumbs = $("#gThumbs");
    const tabs = screens.map((s, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "g-tab"; b.setAttribute("role", "tab");
      b.innerHTML = s.tab + ' <span class="tag">' + (s.eng === "pg" ? "PG" : "MySQL") + "</span>";
      b.addEventListener("click", () => { show(i); stop(); });
      tabsWrap.appendChild(b); return b;
    });
    const ths = screens.map((s, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "g-thumb"; b.setAttribute("aria-label", "Show " + s.name);
      b.innerHTML = '<img src="' + s.src + '" alt="" loading="lazy" decoding="async"><span>' + s.name + "</span>";
      b.addEventListener("click", () => { show(i); stop(); });
      thumbs.appendChild(b); return b;
    });
    window.addEventListener("load", () => screens.forEach((s) => { const im = new Image(); im.src = s.src; }));
    const eng = $("#gEngine"), nm = $("#gName"), tx = $("#gText"), pts = $("#gPoints"), sk = $("#gSkills"),
          cnt = $("#gCount"), url = $("#gUrl"), prog = $("#gProg"), play = $("#gPlay"),
          zoomWrap = $("#gZoomWrap"), hsBox = $("#hsBox"), hsTip = $("#hsTip");
    let cur = 0, step = 0;
    const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

    /* move the highlight (and a gentle zoom) to one area of the screenshot */
    function spot(k) {
      const s = screens[cur], h = s.hs[k];
      if (!h) return;
      step = k;
      const [x, y, w, hh, label] = h;
      hsBox.style.left = x + "%"; hsBox.style.top = y + "%"; hsBox.style.width = w + "%"; hsBox.style.height = hh + "%";
      hsBox.classList.remove("pulse"); void hsBox.offsetWidth; hsBox.classList.add("pulse");
      const scale = reduce ? 1 : (w > 70 ? 1.03 : w > 45 ? 1.07 : 1.12);
      zoomWrap.style.transformOrigin = (x + w / 2) + "% " + (y + hh / 2) + "%";
      zoomWrap.style.transform = "scale(" + scale + ")";
      // callout sits under the box, or above it when the box is low on the screen
      hsTip.innerHTML = '<b>' + (k + 1) + "</b>" + esc(label);
      hsTip.classList.toggle("above", y + hh > 78);
      const cx = Math.min(Math.max(x + w / 2, 18), 82);
      hsTip.style.left = cx + "%";
      hsTip.style.top = (y + hh > 78 ? y : y + hh) + "%";
      hsTip.classList.remove("show"); void hsTip.offsetWidth; hsTip.classList.add("show");
      $$("li", pts).forEach((li, i) => li.classList.toggle("on", i === k));
    }
    function show(i, first) {
      cur = (i + screens.length) % screens.length;
      const s = screens[cur];
      const apply = () => { gImg.src = s.src; gImg.alt = "Leo " + s.name + " screen"; gImg.classList.remove("fading"); hsBox.parentElement.classList.remove("fading"); spot(0); };
      eng.textContent = ENG[s.eng]; eng.className = "eng-badge " + s.eng;
      nm.textContent = s.name; tx.textContent = s.text;
      pts.innerHTML = s.points.map((p, k) => '<li><button type="button"><span class="pt-n">' + (k + 1) + "</span>" + esc(p) + "</button></li>").join("");
      $$("button", pts).forEach((b, k) => b.addEventListener("click", () => { stop(); spot(k); }));
      sk.innerHTML = s.skills.map((p) => "<li>" + esc(p) + "</li>").join("");
      cnt.textContent = (cur + 1) + " / " + screens.length;
      url.textContent = "leo.local/" + s.path;
      zoomWrap.style.transform = "scale(1)";
      if (first) apply(); else { gImg.classList.add("fading"); hsBox.parentElement.classList.add("fading"); hsTip.classList.remove("show"); setTimeout(apply, 220); }
      tabs.forEach((t, k) => { t.classList.toggle("active", k === cur); t.setAttribute("aria-selected", String(k === cur)); });
      ths.forEach((t, k) => t.classList.toggle("active", k === cur));
      if (!first) tabs[cur].scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      step = 0;
      restartBar();
    }
    /* autoplay: walk through each highlight, then the next screen; pauses off-screen or on any manual choice */
    const STEP = 3000;
    let playing = !reduce, timer = null, offscreen = false;
    function restartBar() {
      clearTimeout(timer);
      prog.style.transition = "none"; prog.style.width = "0";
      if (!playing || offscreen) return;
      const n = screens[cur].hs.length, left = (n - step) * STEP;
      void prog.offsetWidth;
      prog.style.width = (step / n * 100) + "%"; void prog.offsetWidth;
      prog.style.transition = "width " + left + "ms linear"; prog.style.width = "100%";
      const tick = () => {
        if (step + 1 < n) { spot(step + 1); timer = setTimeout(tick, STEP); }
        else show(cur + 1);
      };
      timer = setTimeout(tick, STEP);
    }
    function setPlay(on) {
      playing = on;
      play.innerHTML = '<svg class="ic"><use href="#i-' + (on ? "pause" : "play") + '"/></svg>';
      play.setAttribute("aria-label", on ? "Pause tour" : "Play tour");
      restartBar();
    }
    stop = () => setPlay(false);
    play.addEventListener("click", () => setPlay(!playing));
    const stage = $(".sc-stage");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { offscreen = !en[0].isIntersecting; restartBar(); }, { threshold: 0.25 }).observe(stage);
    }
    show(0, true);
    setPlay(playing);
    $("#gPrev").addEventListener("click", () => { show(cur - 1); stop(); });
    $("#gNext").addEventListener("click", () => { show(cur + 1); stop(); });
    $("#leo-screens").addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { show(cur + 1); stop(); }
      if (e.key === "ArrowLeft") { show(cur - 1); stop(); }
    });
    let sx = null;
    gImg.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    gImg.addEventListener("touchend", (e) => {
      if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { show(cur + (dx < 0 ? 1 : -1)); stop(); }
    });
    gImg.addEventListener("click", () => openLb(gImg.src, gImg.alt));
    $("#gZoom").addEventListener("click", () => openLb(gImg.src, gImg.alt));
  }
  $$(".tile[data-full]").forEach((t) => t.addEventListener("click", () => {
    const im = $("img", t); openLb(t.dataset.full, im ? im.alt : "");
  }));

  /* ---------- "In action" animated carousel (Leo sign-in illustrations) ---------- */
  const actImg = $("#actImg");
  if (actImg) {
    const slides = [
      ["deploy", "Ship schema changes safely", "Promote Local → Dev → QA with reviewed, repeatable deployments."],
      ["backup", "Back up and restore with confidence", "Scheduled snapshots, verification and point-in-time recovery."],
      ["performance", "Find slow queries before users do", "Live performance, locks, index health and slow-log analysis."],
      ["security", "Control who can touch what", "Users, roles, grants and a full audit trail across servers."],
      ["compare", "Compare and sync any two databases", "See schema and data differences and generate the sync script."],
      ["ha-failover", "Stay online when a server fails", "Replication, automatic failover, RPO and RTO for MySQL and PostgreSQL."],
      ["query-tuning", "Tune queries with EXPLAIN", "Spot full scans, add the right index and prove the speed-up."],
      ["point-in-time", "Recover to the exact second", "Replay binlogs and WAL to undo a bad change without losing the rest."],
      ["vacuum", "Keep PostgreSQL lean", "Track dead tuples, tune autovacuum and stop transaction ID wraparound."],
      ["monitoring", "Know before your users do", "Health scores, live metrics and alerts across every server."],
      ["migration", "Move between MySQL and PostgreSQL", "Map types, copy rows and verify counts before cutover."]
    ];
    const list = $("#actList"), title = $("#actTitle"), text = $("#actText"), count = $("#actCount"), bar = $("#actProg");
    const items = slides.map((sl, i) => {
      const li = document.createElement("li");
      li.innerHTML = '<button type="button"><span>' + String(i + 1).padStart(2, "0") + "</span>" + sl[1] + "</button>";
      li.firstChild.addEventListener("click", () => go(i));
      list.appendChild(li); return li;
    });
    let ai = 0, actPlay = true, actTimer = null, actOff = true;
    const ADUR = 5200;
    function restart() {
      clearTimeout(actTimer);
      bar.style.transition = "none"; bar.style.width = "0";
      if (!actPlay || actOff) return;
      void bar.offsetWidth;
      bar.style.transition = "width " + ADUR + "ms linear"; bar.style.width = "100%";
      actTimer = setTimeout(() => go(ai + 1), ADUR);
    }
    function go(i) {
      ai = (i + slides.length) % slides.length;
      const sl = slides[ai];
      actImg.classList.add("fading");
      setTimeout(() => { actImg.src = "anim/" + sl[0] + ".svg"; actImg.classList.remove("fading"); }, 180);
      title.textContent = sl[1]; text.textContent = sl[2];
      count.textContent = String(ai + 1).padStart(2, "0") + " / " + slides.length;
      items.forEach((li, k) => li.classList.toggle("active", k === ai));
      restart();
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { actOff = !en[0].isIntersecting; restart(); }, { threshold: 0.3 }).observe($("#act"));
    } else actOff = false;
    go(0);
  }

  /* ---------- Resume preview ----------
     Desktop: show the PDF in a pop-up viewer.
     Phones / browsers without a built-in PDF viewer: open it in a new tab. */
  const rModal = document.getElementById("resumeModal");
  if (rModal) {
    const frame = rModal.querySelector(".rm-frame");
    const canInline = () =>
      typeof rModal.showModal === "function" &&
      navigator.pdfViewerEnabled !== false &&
      !window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
    document.querySelectorAll(".resume-preview").forEach((link) => {
      link.addEventListener("click", (e) => {
        if (!canInline()) return; // let the link open the PDF in a new tab
        e.preventDefault();
        if (!frame.getAttribute("src")) frame.setAttribute("src", link.getAttribute("href") + "#view=FitH");
        rModal.showModal();
        document.body.style.overflow = "hidden";
      });
    });
    const closeR = () => rModal.close();
    rModal.querySelector(".rm-close").addEventListener("click", closeR);
    rModal.addEventListener("click", (e) => { if (e.target === rModal) closeR(); });
    rModal.addEventListener("close", () => { document.body.style.overflow = ""; });
  }

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
