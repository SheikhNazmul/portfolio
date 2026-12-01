document.addEventListener("DOMContentLoaded", () => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;

  /* nav: mobile menu, solid background after scrolling, active section */
  const nav = document.querySelector(".nav"), toggle = document.querySelector(".menu-toggle"), links = document.querySelector(".nav-links");
  const setOpen = open => { links.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open)); toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation"); };
  toggle.addEventListener("click", () => setOpen(!links.classList.contains("open")));
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setOpen(false)));
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const navMap = new Map([...links.querySelectorAll("a")].map(a => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) navMap.forEach((a, id) => a.classList.toggle("active", id === e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach(s => spy.observe(s));

  /* 3D tilt on cards and the portrait */
  if (finePointer && !reduced) {
    document.querySelectorAll(".tilt").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        const max = el.classList.contains("featured") ? 5 : 9;
        el.style.transform = `perspective(1200px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* skills: 3D tag sphere you can drag */
  const sphere = document.querySelector(".tag-sphere");
  if (sphere) {
    const tags = [...sphere.children];
    if (reduced) sphere.classList.add("static");
    else {
      const n = tags.length, golden = Math.PI * (3 - Math.sqrt(5));
      const pts = tags.map((_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * golden; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
      let ax = 0.0016, ay = 0.0032, dragging = false, last = null, visible = true;
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(sphere);
      sphere.addEventListener("pointerdown", e => { dragging = true; last = [e.clientX, e.clientY]; sphere.setPointerCapture(e.pointerId); });
      sphere.addEventListener("pointermove", e => {
        if (!dragging) return;
        ay = (e.clientX - last[0]) * 0.004; ax = (e.clientY - last[1]) * -0.004; last = [e.clientX, e.clientY];
      });
      const stop = () => { dragging = false; };
      sphere.addEventListener("pointerup", stop); sphere.addEventListener("pointercancel", stop);

      const frame = () => {
        if (visible) {
          const R = Math.min(sphere.clientWidth, sphere.clientHeight) * 0.42;
          const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
          pts.forEach((p, i) => {
            let [x, y, z] = p;
            [x, z] = [x * cy + z * sy, -x * sy + z * cy];
            [y, z] = [y * cx - z * sx, y * sx + z * cx];
            p[0] = x; p[1] = y; p[2] = z;
            const k = (z + 1.6) / 2.6;
            const el = tags[i];
            el.style.transform = `translate(-50%,-50%) translate3d(${(x * R).toFixed(1)}px,${(y * R).toFixed(1)}px,0) scale(${(0.6 + k * 0.55).toFixed(3)})`;
            el.style.opacity = (0.25 + k * 0.75).toFixed(2);
            el.style.zIndex = String(Math.round(k * 100));
          });
          if (!dragging) { ax += (0.0016 - ax) * 0.03; ay += (0.0032 - ay) * 0.03; }
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  }

  /* contact form opens the visitor's email app */
  document.querySelectorAll(".contact-form").forEach(form => form.addEventListener("submit", e => {
    if (!form.reportValidity()) { e.preventDefault(); return; }
    const status = form.querySelector(".form-status");
    if (status) status.textContent = "Opening your email app to send the message…";
  }));
});
