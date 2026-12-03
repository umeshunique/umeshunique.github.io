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

  /* ---------- Tab-wise pages (one section group at a time) ---------- */
  const links = $$(".nav-link");
  const pageSecs = $$("[data-page]");
  const order = [];
  pageSecs.forEach((s) => { if (!order.includes(s.dataset.page)) order.push(s.dataset.page); });
  const labelOf = (pg) => { const l = links.find((x) => x.getAttribute("href") === "#" + pg); return l ? l.textContent.trim() : pg; };
  // which page owns a given id (e.g. #action lives on the About page)
  const pageFor = (id) => { const el = id && document.getElementById(id); const sec = el && el.closest("[data-page]"); return sec ? sec.dataset.page : null; };

  // prev / next pager at the end of every page
  order.forEach((pg, i) => {
    const secs = pageSecs.filter((s) => s.dataset.page === pg);
    const last = secs[secs.length - 1];
    secs[0].classList.add("page-first");
    const nav = document.createElement("nav");
    nav.className = "pager container"; nav.setAttribute("aria-label", "Page navigation");
    const prev = order[i - 1], next = order[i + 1];
    nav.innerHTML =
      (prev ? '<a class="pager-btn prev" href="#' + prev + '"><span>Previous</span><b>&larr; ' + labelOf(prev) + "</b></a>" : "<span></span>") +
      '<span class="pager-dots">' + order.map((o) => '<a href="#' + o + '" class="' + (o === pg ? "on" : "") + '" aria-label="' + labelOf(o) + '"></a>').join("") + "</span>" +
      (next ? '<a class="pager-btn next" href="#' + next + '"><span>Next</span><b>' + labelOf(next) + " &rarr;</b></a>" : "<span></span>");
    last.appendChild(nav);
  });

  let current = null;
  function showPage(pg, targetId, push) {
    if (!order.includes(pg)) pg = order[0];
    const changed = pg !== current;
    current = pg;
    pageSecs.forEach((s) => s.classList.toggle("page-on", s.dataset.page === pg));
    links.forEach((l) => {
      const on = l.getAttribute("href") === "#" + pg;
      l.classList.toggle("active", on);
      if (on) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current");
    });
    // reveal everything on the new page right away
    pageSecs.filter((s) => s.dataset.page === pg).forEach((s) => $$(".reveal", s).forEach((el) => el.classList.add("visible")));
    const hash = "#" + (targetId || pg);
    if (push && location.hash !== hash) history.pushState(null, "", hash);
    const target = targetId && targetId !== pg ? document.getElementById(targetId) : null;
    if (target) target.scrollIntoView({ behavior: changed ? "auto" : "smooth" });
    else window.scrollTo({ top: 0, behavior: changed ? "auto" : "smooth" });
    window.dispatchEvent(new Event("scroll"));
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute("href").slice(1);
    const pg = pageFor(id);
    if (!pg) return;
    e.preventDefault();
    showPage(pg, id, true);
  });
  window.addEventListener("popstate", () => { const id = location.hash.slice(1); showPage(pageFor(id) || order[0], id, false); });
  // keyboard: Alt + arrow keys move between pages
  document.addEventListener("keydown", (e) => {
    if (!e.altKey || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    const i = order.indexOf(current) + (e.key === "ArrowRight" ? 1 : -1);
    if (order[i]) { e.preventDefault(); showPage(order[i], null, true); }
  });
  { const id = location.hash.slice(1); showPage(pageFor(id) || order[0], id || null, false); }

  if ("IntersectionObserver" in window) {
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
    const screens = [
      { src: "leo-monitoring.webp", tab: "Monitoring", path: "monitoring", name: "Monitoring & Alerts", eng: "my", anim: "monitoring",
        text: "A fleet-level health view: one score, the vital signs behind it, and the alerts that need a human.",
        points: ["Fleet health score with healthy, warning and critical counts", "Avg response time, throughput, peak connection usage and 24h availability", "Per-server cards with connection usage and cache hit rate"],
        skills: ["CloudWatch-style alerting", "Connection management", "SLOs & uptime"] },
      { src: "leo-performance.webp", tab: "Performance", path: "performance", name: "Performance Tuning", eng: "my", anim: "performance",
        text: "Where slow queries get found and fixed, straight from the engine's own instrumentation.",
        points: ["DB load as average active sessions (AAS)", "Queries/sec, rows read and buffer pool hit ratio from performance_schema", "Query and index optimizers that suggest the fix"],
        skills: ["performance_schema", "EXPLAIN plans", "Index tuning", "Slow query log"] },
      { src: "leo-replication.webp", tab: "Replication", path: "replication/mysql", name: "Replication & HA on MySQL", eng: "my", anim: "point-in-time",
        text: "MySQL replication health: a scored verdict, binlog retention and topology, with a prioritised list of what to fix first.",
        points: ["Replication score with GTID mode, binlog format and binlog retention", "Replica lag from performance_schema, and the replication topology", "Prioritised findings, like a single point of failure, fixed first"],
        skills: ["GTID / binlog", "Read replicas", "Failover & DR"] },
      { src: "leo-pg-logical.webp", tab: "Logical replication", path: "replication/postgres/logical", name: "Logical Replication on PostgreSQL", eng: "pg", anim: "ha-failover",
        text: "A PostgreSQL-only view: what this database publishes, what it subscribes to, and which tables would break a logical copy.",
        points: ["Publications this database sends and subscriptions it receives", "Enable / disable a subscription with the exact ALTER SUBSCRIPTION shown before it runs", "Tables without a primary key, with the REPLICA IDENTITY fix explained"],
        skills: ["Publications & subscriptions", "Logical slots", "REPLICA IDENTITY", "Zero-downtime upgrades"] },
      { src: "leo-sql-editor.webp", tab: "SQL editor", path: "sql/query-1", name: "SQL Editor with live output", eng: "pg", anim: "query-tuning",
        text: "A schema audit run against PostgreSQL: biggest tables, index weight and tables missing a primary key, returned in 434 ms.",
        points: ["Catalog query over pg_class, pg_index, pg_attribute and pg_constraint", "Result grid with timing, row count, filter and export", "Schema browser that classifies tables as parent, child, master or orphan"],
        skills: ["PostgreSQL catalogs", "Index sizing", "Schema review", "PL/pgSQL"] },
      { src: "leo-deploy.webp", tab: "CI/CD deploy", path: "release/deploy", name: "Run Deployment", eng: "my", anim: "deploy",
        text: "Schema releases the way I run them at work: gated, repeatable and reversible.",
        points: ["Three steps: target, scope & review, live progress", "Dry run, incremental or full redeploy, parallel schemas", "Approval gates and auto-rollback on failure"],
        skills: ["Database CI/CD", "Versioned migrations", "Automated rollback"] },
      { src: "leo-migration.webp", tab: "Migration", path: "migration", name: "Database Migration", eng: "my", anim: "migration",
        text: "Move schema, data and users between servers without guesswork.",
        points: ["Source to target copy of schema, data and users", "Pre-checks before anything moves", "Post-migration verification and environment presets"],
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
          cnt = $("#gCount"), url = $("#gUrl"), prog = $("#gProg"), play = $("#gPlay"), gAnim = $("#gAnim");
    let cur = 0;
    const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    function show(i, first) {
      cur = (i + screens.length) % screens.length;
      const s = screens[cur];
      const apply = () => { gImg.src = s.src; gImg.alt = "Leo " + s.name + " screen"; gImg.classList.remove("fading"); };
      if (first) apply(); else { gImg.classList.add("fading"); setTimeout(apply, 160); }
      eng.textContent = ENG[s.eng]; eng.className = "eng-badge " + s.eng;
      nm.textContent = s.name; tx.textContent = s.text;
      pts.innerHTML = s.points.map((p) => "<li>" + esc(p) + "</li>").join("");
      sk.innerHTML = s.skills.map((p) => "<li>" + esc(p) + "</li>").join("");
      cnt.textContent = (cur + 1) + " / " + screens.length;
      url.textContent = "leo.local/" + s.path;
      if (gAnim && s.anim) gAnim.src = "anim/" + s.anim + ".svg";
      tabs.forEach((t, k) => { t.classList.toggle("active", k === cur); t.setAttribute("aria-selected", String(k === cur)); });
      ths.forEach((t, k) => t.classList.toggle("active", k === cur));
      if (!first) tabs[cur].scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      restartBar();
    }
    /* autoplay with a progress bar; pauses on hover, focus or any manual choice */
    const DUR = 6500;
    let playing = !reduce, timer = null, hover = false, offscreen = false;
    function restartBar() {
      clearTimeout(timer);
      prog.style.transition = "none"; prog.style.width = "0";
      if (!playing || hover || offscreen) return;
      void prog.offsetWidth;
      prog.style.transition = "width " + DUR + "ms linear"; prog.style.width = "100%";
      timer = setTimeout(() => show(cur + 1), DUR);
    }
    function setPlay(on) {
      playing = on;
      play.innerHTML = '<svg class="ic"><use href="#i-' + (on ? "pause" : "play") + '"/></svg>';
      play.setAttribute("aria-label", on ? "Pause slideshow" : "Play slideshow");
      restartBar();
    }
    stop = () => setPlay(false);
    play.addEventListener("click", () => setPlay(!playing));
    const stage = $(".sc-stage");
    stage.addEventListener("mouseenter", () => { hover = true; restartBar(); });
    stage.addEventListener("mouseleave", () => { hover = false; restartBar(); });
    // only run while the showcase is on screen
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
      li.firstChild.addEventListener("click", () => { go(i); actPlay = false; restart(); });
      list.appendChild(li); return li;
    });
    let ai = 0, actPlay = !reduce, actTimer = null, actOff = true;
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
    $(".act-stage").addEventListener("mouseenter", () => { actOff = true; restart(); });
    $(".act-stage").addEventListener("mouseleave", () => { actOff = false; restart(); });
    go(0);
  }

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
