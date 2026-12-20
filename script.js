// =========================================================
// Alvin Jose · Portfolio scripts (no dependencies)
// =========================================================
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- footer year ----------
  document.getElementById("year").textContent = new Date().getFullYear();

  // ---------- typing effect ----------
  const roles = [
    "Senior Software Engineer",
    "Java Backend Developer",
    "Spring Boot Microservices",
    "Kafka & Event-Driven Systems",
    "Distributed Systems Builder",
  ];
  const typedEl = document.getElementById("typed");
  let r = 0, c = 0, deleting = false;
  function type() {
    const word = roles[r];
    typedEl.textContent = word.slice(0, c);
    if (!deleting && c < word.length) { c++; setTimeout(type, 65); }
    else if (!deleting) { deleting = true; setTimeout(type, 1600); }
    else if (c > 0) { c--; setTimeout(type, 30); }
    else { deleting = false; r = (r + 1) % roles.length; setTimeout(type, 300); }
  }
  if (reduceMotion) typedEl.textContent = roles[0]; else type();

  // ---------- nav: scrolled state + mobile menu + active link ----------
  const nav = document.getElementById("nav");
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");
  window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 30), { passive: true });
  menuBtn.addEventListener("click", () => {
    menuBtn.setAttribute("aria-expanded", menuBtn.classList.toggle("open"));
    navLinks.classList.toggle("open");
  });
  navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    menuBtn.classList.remove("open");
    navLinks.classList.remove("open");
  }));

  const sections = document.querySelectorAll("main section[id]");
  const linkFor = id => navLinks.querySelector(`a[href="#${id}"]`);
  const activeObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const link = linkFor(e.target.id);
      if (link && e.isIntersecting) {
        navLinks.querySelectorAll("a.active").forEach(x => x.classList.remove("active"));
        link.classList.add("active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(s => activeObs.observe(s));

  // ---------- scroll reveal (staggered) ----------
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const siblings = [...e.target.parentElement.children].filter(x => x.classList.contains("reveal"));
      e.target.style.transitionDelay = `${Math.min(siblings.indexOf(e.target), 6) * 90}ms`;
      e.target.classList.add("visible");
      revealObs.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObs.observe(el));

  // ---------- count-up stats ----------
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, target = +el.dataset.count, suffix = el.dataset.suffix || "";
      const start = performance.now(), dur = 1400;
      const step = now => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countObs.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach(el => countObs.observe(el));

  // ---------- 3D tilt on cards ----------
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".tilt").forEach(card => {
      card.addEventListener("mousemove", ev => {
        const b = card.getBoundingClientRect();
        const x = (ev.clientX - b.left) / b.width - 0.5;
        const y = (ev.clientY - b.top) / b.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  // ---------- resume button: hide if resume.pdf isn't uploaded ----------
  const resumeBtn = document.getElementById("resumeBtn");
  if (location.protocol.startsWith("http")) {
    fetch("resume.pdf", { method: "HEAD" })
      .then(res => { if (!res.ok) resumeBtn.remove(); })
      .catch(() => resumeBtn.remove());
  }

  // ---------- background: connected particle network ----------
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");
  const colors = ["#2dd4bf", "#818cf8", "#38bdf8"];
  let w, h, particles = [], mouse = { x: -999, y: -999 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(Math.floor((w * h) / 16000), 90);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6, c: colors[(Math.random() * colors.length) | 0],
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
        if (d < 14000) {
          ctx.strokeStyle = `rgba(148,163,184,${0.14 * (1 - d / 14000)})`;
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      const mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
      if (md < 26000) {
        ctx.strokeStyle = `rgba(45,212,191,${0.35 * (1 - md / 26000)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  resize();
  if (!reduceMotion) draw();
})();
