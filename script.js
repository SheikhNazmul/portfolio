document.addEventListener("DOMContentLoaded", () => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const onView = (el, fn, opts = { threshold: 0.35 }) => {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fn(); io.disconnect(); } }, opts);
    io.observe(el);
  };

  /* nav */
  const nav = $(".nav"), toggle = $(".menu-toggle"), links = $(".nav-links");
  const setOpen = open => { links.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open)); toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation"); };
  toggle.addEventListener("click", () => setOpen(!links.classList.contains("open")));
  $$("a", links).forEach(a => a.addEventListener("click", () => setOpen(false)));
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const navMap = new Map($$("a", links).map(a => [a.getAttribute("href").slice(1), a]));
  const groupOf = id => (id.startsWith("case-") || id === "more") ? "deployments" : (id === "lab" ? "rules" : id === "top" ? "" : id);
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { const g = groupOf(e.target.id); navMap.forEach((a, id) => a.classList.toggle("active", id === g)); }
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => spy.observe(s));

  /* live Dhaka clock */
  const clock = $("[data-clock]");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });
    const tick = () => { clock.textContent = fmt.format(new Date()) + " BST"; };
    tick(); setInterval(tick, 20000);
  }

  /* section reveal */
  if (!reduced) {
    $$(".section-head, .role-head, .contrast, .loop, .case-index, .case-head, .case-row, .lab-grid, .more-grid, .rule-grid, .stack-grid, .about-grid").forEach(el => {
      el.classList.add("reveal");
      onView(el, () => el.classList.add("in"), { threshold: 0.12 });
    });
  }

  /* hero console: the loop typed out */
  const con = $("[data-console]");
  if (con) {
    const lines = [
      ["cmd", "$ fde run --site your-operation"],
      ["tag", "[embed]  ", "sit with the team, read the real inbox"],
      ["tag", "[map]    ", "pick the one workflow worth automating first"],
      ["tag", "[build]  ", "the smallest version that does real work"],
      ["tag", "[guard]  ", "read-only access · confirm before money moves"],
      ["tag", "[ship]   ", "in front of real users, in their language"],
      ["tag", "[operate]", " monitor · fix · extend"],
      ["ok", "✓ running in production. still here."]
    ];
    const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
    const render = (upto, partial) => {
      let html = "";
      lines.forEach((l, i) => {
        if (i > upto) return;
        const full = l.slice(1).join("");
        const text = i === upto && partial != null ? full.slice(0, partial) : full;
        if (l[0] === "cmd") html += `<span class="c-cmd">${esc(text)}</span>\n`;
        else if (l[0] === "ok") html += `\n<span class="c-ok">${esc(text)}</span>\n`;
        else { const tag = l[1]; html += `<span class="c-tag">${esc(text.slice(0, tag.length))}</span><span class="c-dim">${esc(text.slice(tag.length))}</span>\n`; }
      });
      con.innerHTML = html + '<span class="caret"></span>';
    };
    if (reduced) render(lines.length - 1);
    else {
      let i = 0, c = 0;
      const step = () => {
        const full = lines[i].slice(1).join("");
        c += lines[i][0] === "cmd" ? 1 : 2;
        render(i, Math.min(c, full.length));
        if (c >= full.length) { i++; c = 0; if (i >= lines.length) { setTimeout(() => { i = 0; step(); }, 6000); return; } setTimeout(step, 380); }
        else setTimeout(step, lines[i][0] === "cmd" ? 45 : 16);
      };
      setTimeout(step, 500);
    }
  }

  /* 3D tilt */
  if (finePointer && !reduced) {
    $$(".tilt").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        const max = el.classList.contains("console") ? 6 : 8;
        el.style.transform = `perspective(1200px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* the FDE loop */
  const loop = $("[data-loop]");
  if (loop) {
    const steps = [
      { t: "Embed", head: "Sit with the team and read the real inbox.", body: "Short sessions with the people who do the work. I look at the messages, ledgers, sheets and systems they handle every day, and learn the exceptions nobody writes down.", get: "A shared picture of how the work actually happens.", ex: "Small savings groups keep their records in a paper ledger or Excel. That is what Kisti Apa had to replace." },
      { t: "Map", head: "Pick the one workflow worth automating first.", body: "Not everything at once. I find the workflow that costs the most time or money and is safe to hand to software, then write the spec with the team and check it with them.", get: "A written spec your team has checked, and the access it needs, no more.", ex: "For an ISP, the first workflow was the hotline: who is calling, is the line down, is the bill paid." },
      { t: "Build", head: "The smallest version that does real work.", body: "A working agent or automation on real data, with the guardrails in code: read-only access, confirmation before anything costs money, a person for the hard cases.", get: "Software that handles one real job end to end.", ex: "In Jobab, the confirm-before-order rule lives in the order service, so it holds whatever the model says." },
      { t: "Ship", head: "In front of real users, in their language.", body: "On the channels they already use: WhatsApp, Messenger, the phone line, a dashboard. Bangla where the users are. Then I harden it from what breaks.", get: "A system in production, used by the people it was built for.", ex: "FiberOps answers subscribers in Bangla and can speak its replies with a Bangla voice." },
      { t: "Operate", head: "Stay after launch.", body: "Monitor, fix and extend as the business changes. Alerts go to the owner before customers notice. One person knows the system end to end.", get: "A system that keeps improving, and someone accountable for it.", ex: "If the language model fails, FiberOps falls back to a rule engine, so the hotline still answers." }
    ];
    const nodes = $$(".loop-node", loop), detail = $(".loop-detail", loop), ring = $(".ring-progress", loop);
    nodes.forEach(n => {
      const a = parseFloat(n.style.getPropertyValue("--a")) * Math.PI / 180;
      n.style.left = (50 + 37.5 * Math.cos(a)) + "%";
      n.style.top = (50 + 37.5 * Math.sin(a)) + "%";
    });
    let cur = 0, timer = null;
    const set = (i, user) => {
      cur = i; const s = steps[i];
      nodes.forEach((n, k) => n.setAttribute("aria-pressed", String(k === i)));
      $("[data-loop-title]", loop).textContent = s.t;
      $("[data-loop-index]", loop).textContent = `${i + 1} / 5`;
      $("[data-loop-kicker]", loop).textContent = `Step ${i + 1} · ${s.t}`;
      $("[data-loop-head]", loop).textContent = s.head;
      $("[data-loop-body]", loop).textContent = s.body;
      $("[data-loop-get]", loop).textContent = s.get;
      $("[data-loop-ex]", loop).textContent = s.ex;
      ring.style.strokeDasharray = `${(i + 1) * 20} 100`;
      if (!reduced) { detail.classList.remove("swap"); void detail.offsetWidth; detail.classList.add("swap"); }
      if (user && timer) { clearInterval(timer); timer = null; }
    };
    nodes.forEach((n, i) => n.addEventListener("click", () => set(i, true)));
    set(0);
    if (!reduced) onView(loop, () => { timer = setInterval(() => set((cur + 1) % 5), 5200); });
  }

  /* chats play when they scroll into view */
  $$("[data-chat]").forEach(chat => {
    const msgs = $$(".msg", chat), body = $(".chat-body", chat);
    if (reduced || !("IntersectionObserver" in window)) return;
    chat.classList.add("armed");
    onView(chat, () => {
      let i = 0;
      const next = () => {
        if (i >= msgs.length) return;
        const m = msgs[i];
        if (m.classList.contains("out")) {
          const t = document.createElement("div"); t.className = "typing"; t.innerHTML = "<i></i><i></i><i></i>";
          body.insertBefore(t, m);
          setTimeout(() => { t.remove(); m.classList.add("show"); i++; setTimeout(next, 650); }, 900);
        } else { m.classList.add("show"); i++; setTimeout(next, m.classList.contains("tool") ? 550 : 750); }
      };
      next();
    }, { threshold: 0.4 });
  });

  /* system maps: hover a step, a packet travels there */
  $$("[data-map]").forEach(map => {
    const flow = $(".flow", map), items = $$("[data-node]", map);
    const packet = document.createElement("i"); packet.className = "packet"; flow.appendChild(packet);
    let idx = 0, auto = null;
    const light = i => {
      idx = i; items.forEach((n, k) => n.classList.toggle("lit", k === i));
      const li = items[i]; packet.style.top = (li.offsetTop + li.offsetHeight / 2 - 5) + "px";
    };
    items.forEach((n, i) => {
      n.addEventListener("mouseenter", () => { stop(); light(i); });
      n.addEventListener("focus", () => { stop(); light(i); });
    });
    const stop = () => { if (auto) { clearInterval(auto); auto = null; } };
    light(0);
    addEventListener("resize", () => light(idx));
    if (!reduced) onView(map, () => { auto = setInterval(() => light((idx + 1) % items.length), 1500); });
  });

  /* chart bars grow on view */
  $$("[data-chart]").forEach(ch => { if (reduced) ch.classList.add("in"); else onView(ch, () => ch.classList.add("in")); });

  /* isometric stack */
  const iso = $("[data-iso]");
  if (iso) {
    const layers = $$(".iso-layer", iso), name = $("[data-layer-name]"), tools = $("[data-layer-tools]");
    const pick = l => { layers.forEach(x => x.setAttribute("aria-pressed", String(x === l))); name.textContent = l.textContent; tools.textContent = l.dataset.tools; };
    layers.forEach(l => { l.addEventListener("mouseenter", () => pick(l)); l.addEventListener("focus", () => pick(l)); l.addEventListener("click", () => pick(l)); });
  }

  /* copy email */
  $$("[data-copy]").forEach(b => b.addEventListener("click", async () => {
    const status = $(".copy-status");
    try { await navigator.clipboard.writeText(b.dataset.copy); status.textContent = "Address copied."; }
    catch { status.textContent = "Copy was blocked here. Select the address to copy it."; }
  }));
});
