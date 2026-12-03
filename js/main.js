/* =========================================================
   HAVANNA JUNGLE STAY — interactions (all pages)
   Libraries: GSAP + ScrollTrigger, Lenis, SplitType, Swiper,
   Vanilla-Tilt, canvas-confetti (all via CDN)
   ========================================================= */
(() => {
  "use strict";

  const WA_NUMBER = "917875522063";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const G = typeof window.gsap !== "undefined";
  const ST = G && typeof window.ScrollTrigger !== "undefined";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;
  const { firstVisit } = window.HAVANNA || { firstVisit: true };
  if (ST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- 1. procedural palm frond ---------- */
  (function buildPalm() {
    const g = $("#palm-g");
    if (!g) return;
    const P0 = [200, 395], C = [150, 210], P2 = [235, 15];
    const pt = (t) => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P2[1]];
    const tan = (t) => Math.atan2(2 * (1 - t) * (C[1] - P0[1]) + 2 * t * (P2[1] - C[1]), 2 * (1 - t) * (C[0] - P0[0]) + 2 * t * (P2[0] - C[0]));
    let d = "";
    for (let t = 0.12; t <= 0.97; t += 0.035) {
      const [x, y] = pt(t), a = tan(t);
      const L = 25 + 150 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t * 0.35);
      [-1, 1].forEach((side) => {
        const ang = a + side * (Math.PI / 3.1);
        const qx = x + Math.cos(ang) * L, qy = y + Math.sin(ang) * L + L * 0.18;
        const nx = Math.cos(ang + Math.PI / 2) * 7, ny = Math.sin(ang + Math.PI / 2) * 7;
        const mx = (x + qx) / 2, my = (y + qy) / 2;
        d += `M${x.toFixed(1)} ${y.toFixed(1)}Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${qx.toFixed(1)} ${qy.toFixed(1)}Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Z`;
      });
    }
    g.innerHTML = `<path d="M${P0} Q${C} ${P2}" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${d}" fill="currentColor"/>`;
  })();

  /* ---------- 2. smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    if (ST) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    lenis.stop();
  }
  const scrollTo = (target) => {
    if (target === "#top") return lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" });
    lenis ? lenis.scrollTo(target, { offset: -90, duration: 1.4 }) : $(target)?.scrollIntoView({ behavior: "smooth" });
  };

  /* ---------- 3. page transitions ---------- */
  const pt = $("#pt");
  const panels = pt ? $$(".pt__panel", pt) : [];
  const ptLabel = $(".pt__label");

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href.startsWith("#")) {
      e.preventDefault();
      document.body.classList.remove("menu-open");
      if (lenis) lenis.start();
      if (href.length > 1) scrollTo(href);
      return;
    }
    const internal = /^[\w-]+\.html(\?[^#]*)?(#.*)?$/.test(href);
    if (!internal || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    leave(href, a.textContent.replace(/[↗→↑🌴]/g, "").trim());
  });

  function leave(href, label) {
    document.body.classList.remove("menu-open");
    if (!G || !pt) { location.href = href; return; }
    if (ptLabel) ptLabel.textContent = label ? `→ ${label.toLowerCase()}` : "";
    gsap.timeline({ onComplete: () => (location.href = href) })
      .set(panels, { transformOrigin: "bottom" })
      .to(panels, { scaleY: 1, duration: .6, stagger: .09, ease: "expo.inOut" })
      .from(".pt__brand", { y: 30, opacity: 0, scale: .8, duration: .4, ease: "back.out(2)" }, "-=.2");
  }

  function enter(done) {
    if (!G || !pt) { pt && pt.classList.remove("pt--in"); done(); return; }
    gsap.set(panels, { scaleY: 1 });
    pt.classList.remove("pt--in");
    gsap.timeline({ onComplete: done })
      .to(".pt__brand", { scale: .85, opacity: 0, duration: .35, ease: "power2.in" })
      .set(panels, { transformOrigin: "top" })
      .to([...panels].reverse(), { scaleY: 0, duration: .7, stagger: .08, ease: "expo.inOut" }, "-=.05")
      .set(".pt__brand", { clearProps: "all" });
  }
  window.addEventListener("pageshow", (e) => { if (e.persisted && G) { gsap.set(panels, { scaleY: 0 }); if (lenis) lenis.start(); } });

  /* ---------- 4. loader / boot ---------- */
  const boot = () => {
    document.body.classList.remove("loading");
    if (lenis) lenis.start();
    sessionStorage.setItem("havanna-visited", "1");
    pageIntro();
  };

  if (firstVisit && $("#loader")) {
    document.body.classList.add("loading");
    const loader = $("#loader"), bar = $("#loaderBar"), pct = $("#loaderPct");
    let p = 0, loaded = false;
    window.addEventListener("load", () => (loaded = true));
    setTimeout(() => (loaded = true), 3500);
    const tick = () => {
      p = Math.min(loaded ? 100 : 88, p + (loaded ? 4 : Math.random() * 3));
      bar.style.width = p + "%"; pct.textContent = Math.round(p);
      if (p < 100) return requestAnimationFrame(tick);
      if (!G) { loader.remove(); return boot(); }
      gsap.timeline({ onComplete: () => loader.remove() })
        .to(".loader__inner", { y: -30, opacity: 0, duration: .45, ease: "power2.in" })
        .fromTo(loader, { clipPath: "circle(150% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)", duration: 1, ease: "expo.inOut", onStart: boot }, "-=.1");
    };
    requestAnimationFrame(tick);
  } else {
    enter(boot);
  }

  /* ---------- 5. intros ---------- */
  function splitChars(el) {
    if (!window.SplitType || !el) return [el];
    const s = new SplitType(el, { types: "words, chars", tagName: "span" });
    return s.chars;
  }

  function pageIntro() {
    if (!G || reduce) return;
    const tl = gsap.timeline({ delay: .1 });

    if ($(".hero")) {
      const lines = $$(".hero__title .ln > .inner");
      tl.from(".hero .lf", { y: 300, rotate: (i) => (i % 2 ? 25 : -25), opacity: 0, stagger: .06, duration: 1.4, ease: "expo.out" })
        .from(".hero__kicker", { y: 30, opacity: 0, duration: .7, ease: "back.out(2)" }, "<.2")
        .from(lines, { yPercent: 115, rotate: 4, duration: 1.1, stagger: .1, ease: "expo.out" }, "<.1")
        .from(".hero__sub", { y: 20, opacity: 0, duration: .7 }, "-=.7")
        .from(".hero__ctas .btn", { y: 20, opacity: 0, scale: .9, stagger: .1, duration: .6, ease: "back.out(2)" }, "-=.5")
        .from(".hero__meta > div", { y: 20, opacity: 0, stagger: .08, duration: .6 }, "-=.4")
        .from(".arch-frame", { clipPath: "inset(100% 0 0 0 round 999px 999px 26px 26px)", duration: 1.4, ease: "expo.inOut" }, .2)
        .from(".arch-frame img", { scale: 1.4, duration: 1.8, ease: "expo.out" }, "<.3")
        .from(".polaroid", { y: 120, rotate: (i) => (i ? 30 : -30), opacity: 0, stagger: .15, duration: 1.1, ease: "back.out(1.6)" }, "-=1.2")
        .from(".hero .spin-badge, .hero .sticker", { scale: 0, rotate: -90, stagger: .12, duration: .8, ease: "back.out(2.2)" }, "-=.8")
        .from(".scroll-cue", { opacity: 0, y: 10, duration: .5 }, "-=.3")
        .add(startRotator);
    }

    if ($(".phero")) {
      const chars = splitChars($(".phero__title"));
      tl.from(".phero__bg", { scale: 1.3, duration: 2, ease: "expo.out" })
        .from(chars, { yPercent: 120, rotate: 10, opacity: 0, stagger: .03, duration: 1, ease: "expo.out" }, "<.1")
        .from(".phero__crumb", { y: 20, opacity: 0, duration: .6 }, "<.2")
        .from(".phero__row > *", { y: 30, opacity: 0, stagger: .1, duration: .8, ease: "expo.out" }, "-=.6")
        .from(".phero .lf", { y: 200, opacity: 0, duration: 1.3, stagger: .1, ease: "expo.out" }, "<")
        .from(".phero__sticker", { scale: 0, rotate: -60, duration: .8, ease: "back.out(2.5)" }, "-=.6");
    }
  }

  /* rotating word in hero */
  function startRotator() {
    const words = $$(".rotator > span");
    if (!G || words.length < 2) return;
    // GSAP owns every transform (y:0 wipes any CSS offset) — prevents words stacking up
    gsap.set(words, { y: 0, yPercent: 110, rotate: 0, autoAlpha: 0 });
    gsap.set(words[0], { yPercent: 0, autoAlpha: 1 });
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      const cur = words[i], next = words[(i + 1) % words.length];
      gsap.to(cur, { yPercent: -110, rotate: -6, autoAlpha: 0, duration: .7, ease: "expo.inOut", overwrite: true });
      gsap.fromTo(next, { y: 0, yPercent: 110, rotate: 6, autoAlpha: 0 }, { yPercent: 0, rotate: 0, autoAlpha: 1, duration: .7, ease: "expo.inOut", overwrite: true });
      i = (i + 1) % words.length;
    }, 2300);
  }

  /* ---------- 6. cursor, magnetic, spotlight, scramble ---------- */
  const cursor = $("#cursor");
  if (cursor && G && canHover) {
    const xTo = gsap.quickTo(cursor, "x", { duration: .3, ease: "power3" });
    const yTo = gsap.quickTo(cursor, "y", { duration: .3, ease: "power3" });
    const label = $(".cursor__label", cursor);
    $$(".reveal-img, .strip__item, .masonry figure, .mood:not(.mood--end)").forEach((el) => el.dataset.cursor ||= "view");
    let cx = -1, cy = -1;
    const setState = (target) => {
      const lab = target ? target.closest("[data-cursor]") : null;
      const hov = target ? target.closest("a, button, label, summary") : null;
      cursor.classList.toggle("has-label", !!lab);
      cursor.classList.toggle("is-hover", !lab && !!hov);
      if (lab) label.textContent = lab.dataset.cursor;
    };
    window.addEventListener("mousemove", (e) => { cx = e.clientX; cy = e.clientY; xTo(cx); yTo(cy); });
    document.addEventListener("mouseover", (e) => setState(e.target));
    // content scrolls under a still mouse without firing mouseover — re-check on scroll
    window.addEventListener("scroll", () => { if (cx >= 0) setState(document.elementFromPoint(cx, cy)); }, { passive: true });
    document.addEventListener("mouseleave", () => { cx = -1; setState(null); });
  }

  if (G && canHover) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4, ease: "power3" });
      });
      el.addEventListener("mouseleave", () => gsap.to(el, { x: 0, y: 0, duration: .8, ease: "elastic.out(1, .4)" }));
    });
  }

  $$(".spot").forEach((el) => el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px");
    el.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  const glyphs = "!<>-_\\/[]{}—=+*^?#🌴🌺";
  $$("[data-scramble]").forEach((el) => {
    const original = el.textContent;
    let raf;
    el.addEventListener("mouseenter", () => {
      let frame = 0;
      cancelAnimationFrame(raf);
      const run = () => {
        el.textContent = original.split("").map((ch, i) => (i < frame / 2 || ch === " " ? ch : glyphs[Math.floor(Math.random() * glyphs.length)])).join("");
        if (frame++ < original.length * 2) raf = requestAnimationFrame(run);
        else el.textContent = original;
      };
      run();
    });
  });

  /* ---------- 7. nav, menu, progress ---------- */
  const nav = $("#nav");
  let lastY = 0;
  const progress = $(".progress span"), progLeaf = $(".progress i");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 60);
    nav.classList.toggle("hide", y > lastY && y > 500 && !document.body.classList.contains("menu-open"));
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? y / max : 0;
    if (progress) { progress.style.transform = `scaleX(${p})`; progLeaf.style.left = p * 100 + "%"; progLeaf.style.transform = `translateX(-50%) rotate(${p * 720}deg)`; }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  $("#burger").addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open && G) gsap.from("#menu .menu__links a", { yPercent: 100, opacity: 0, stagger: .06, duration: .7, ease: "expo.out", delay: .25 });
  });

  /* ---------- 8. hero parallax + fireflies ---------- */
  const hero = $(".hero");
  if (hero) {
    const ff = $(".hero__fireflies");
    if (ff) for (let i = 0; i < 18; i++) {
      const f = document.createElement("i");
      f.style.cssText = `left:${Math.random() * 100}%;top:${30 + Math.random() * 70}%;--d:${6 + Math.random() * 8}s;--delay:${-Math.random() * 10}s`;
      ff.appendChild(f);
    }
    if (G && !reduce) {
      const movers = $$("[data-depth]", hero).map((el) => ({
        d: +el.dataset.depth, x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }), y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }),
      }));
      hero.addEventListener("mousemove", (e) => {
        const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
        movers.forEach((m) => { m.x(-nx * 30 * m.d); m.y(-ny * 20 * m.d); });
      });
      if (ST) {
        const st = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
        $$(".jungle .lf", hero).forEach((lf) => {
          const left = lf.getBoundingClientRect().left + lf.getBoundingClientRect().width / 2 < innerWidth / 2;
          gsap.to(lf, { xPercent: left ? -50 : 50, yPercent: 20, scale: 1.2, ease: "none", scrollTrigger: st });
        });
        gsap.to(".hero__copy", { yPercent: 30, opacity: 0, ease: "none", scrollTrigger: st });
        gsap.to(".arch-frame img", { yPercent: -12, ease: "none", scrollTrigger: st });
        gsap.to(".polaroid--1", { yPercent: -60, rotate: -20, ease: "none", scrollTrigger: st });
        gsap.to(".polaroid--2", { yPercent: -120, rotate: 18, ease: "none", scrollTrigger: st });
      }
    }
  }

  /* ---------- 9. scroll animations ---------- */
  if (ST && !reduce) {
    // ticker velocity skew
    const tracks = $$(".ticker__track");
    if (tracks.length) ScrollTrigger.create({
      onUpdate: (self) => gsap.to(tracks, { skewX: gsap.utils.clamp(-12, 12, self.getVelocity() / -250), duration: .4, ease: "power3", overwrite: true }),
    });

    // inner hero bg parallax
    if ($(".phero")) gsap.to(".phero__inner", { yPercent: 25, opacity: .2, ease: "none", scrollTrigger: { trigger: ".phero", start: "top top", end: "bottom top", scrub: true } });

    // story words
    if ($("#storyText") && window.SplitType) {
      const s = new SplitType("#storyText", { types: "words" });
      gsap.to(s.words, { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: "#storyText", start: "top 80%", end: "bottom 45%", scrub: true } });
    }

    // split titles
    $$(".title.split, .title-sm.split").forEach((t) => {
      if (!window.SplitType) return;
      const s = new SplitType(t, { types: "lines, words, chars" });
      gsap.from(s.chars, { yPercent: 120, rotate: 6, opacity: 0, stagger: .015, duration: .9, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 88%" } });
    });

    // fade-ups
    $$("[data-fade]").forEach((el) => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } }));

    // counters
    $$("[data-count]").forEach((el) => {
      const o = { v: 0 };
      gsap.to(o, { v: +el.dataset.count, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%" }, onUpdate: () => (el.textContent = Math.round(o.v)) });
    });

    // batch card reveals
    [".stat", ".room-card", ".bento__item", ".note", ".hlist__row", ".dn", ".faq details", ".masonry figure", ".mosaic .reveal-img"].forEach((sel) => {
      if (!$(sel)) return;
      gsap.set(sel, { opacity: 0, y: 60 });
      ScrollTrigger.batch(sel, { start: "top 92%", onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, stagger: .08, duration: 1, ease: "expo.out", overwrite: true }) });
    });

    // image clip reveals with inner parallax
    $$(".reveal-img").forEach((wrap) => {
      if (wrap.closest(".mosaic")) return;
      const img = $("img", wrap);
      gsap.from(wrap, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: wrap, start: "top 88%" } });
      if (img) {
        gsap.from(img, { scale: 1.35, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: wrap, start: "top 88%" } });
        gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: wrap, scrub: true } });
      }
    });

    // stacked room cards scale down as next arrives
    const cards = $$(".stack__card");
    if (cards.length > 1 && matchMedia("(min-width: 901px)").matches) {
      cards.slice(0, -1).forEach((c, i) => {
        gsap.to(c, { scale: .92, filter: "brightness(.85)", ease: "none", scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 100px", scrub: true } });
      });
    }

    // horizontal moods (gallery page)
    const moods = $("#moodsTrack");
    if (moods) gsap.matchMedia().add("(min-width: 801px)", () => {
      const dist = () => moods.scrollWidth - innerWidth;
      gsap.to(moods, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: ".moods", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
    });

    // floating leaves in sections
    $$("section:not(.hero) .lf").forEach((l, i) => {
      gsap.to(l, { yPercent: i % 2 ? -25 : 25, rotate: "+=14", ease: "none", scrollTrigger: { trigger: l.closest("section"), scrub: true } });
    });

    // orbit pop-in
    if ($(".orbit")) gsap.from(".orbit__ring, .orbit__center", { scale: 0, opacity: 0, stagger: .15, duration: 1.2, ease: "back.out(1.6)", scrollTrigger: { trigger: ".orbit", start: "top 80%" } });

    // footer
    gsap.from(".footer__book", { y: 80, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".footer", start: "top 85%" } });

    window.addEventListener("load", () => ScrollTrigger.refresh());
  } else {
    $$("#storyText").forEach((el) => (el.style.opacity = 1));
    $$("[data-count]").forEach((el) => (el.textContent = el.dataset.count));
  }

  /* ---------- 10. infinite photo strip, speeds up with scroll ---------- */
  $$(".strip__row").forEach((row, i) => {
    row.innerHTML += row.innerHTML;
    if (!G || reduce) return;
    const tw = gsap.fromTo(row, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 45, ease: "none", repeat: -1 });
    if (ST) ScrollTrigger.create({
      trigger: row, onUpdate: (self) => {
        gsap.to(tw, { timeScale: 1 + Math.min(6, Math.abs(self.getVelocity()) / 300), duration: .2, overwrite: true });
        gsap.to(tw, { timeScale: 1, duration: 1.2, delay: .2 });
      },
    });
  });

  /* ---------- 11. hover list image preview ---------- */
  const preview = $(".hover-preview");
  if (preview && G && canHover) {
    const pImg = $("img", preview);
    const xTo = gsap.quickTo(preview, "x", { duration: .5, ease: "power3" });
    const yTo = gsap.quickTo(preview, "y", { duration: .5, ease: "power3" });
    // Track which row is under the pointer. Re-check on scroll too: rows can slide
    // out from under a still mouse, and mouseleave never fires in that case.
    let px = -1, py = -1, active = null;
    const update = () => {
      const el = px < 0 ? null : document.elementFromPoint(px, py);
      const row = el ? el.closest(".hlist__row[data-img]") : null;
      if (row === active) return;
      active = row;
      if (row) {
        pImg.src = row.dataset.img;
        gsap.to(preview, { opacity: 1, scale: 1, rotate: gsap.utils.random(-8, 8), duration: .5, ease: "back.out(1.7)", overwrite: "auto" });
      } else {
        gsap.to(preview, { opacity: 0, scale: .6, duration: .3, overwrite: "auto" });
      }
    };
    window.addEventListener("mousemove", (e) => { px = e.clientX; py = e.clientY; xTo(px - 150); yTo(py - 190); update(); });
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("mouseleave", () => { px = -1; update(); });
  }

  /* ---------- 12. gallery filter + lightbox ---------- */
  const masonry = $(".masonry");
  if (masonry) {
    const figs = $$("figure", masonry);
    $$(".filters button").forEach((b) => b.addEventListener("click", () => {
      $$(".filters button").forEach((x) => x.classList.toggle("is-active", x === b));
      const f = b.dataset.filter;
      figs.forEach((fig) => {
        const show = f === "all" || fig.dataset.cat === f;
        if (G) {
          if (show) { fig.classList.remove("is-hidden"); gsap.fromTo(fig, { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, y: 0, duration: .5, ease: "back.out(1.6)" }); }
          else fig.classList.add("is-hidden");
        } else fig.classList.toggle("is-hidden", !show);
      });
      if (ST) ScrollTrigger.refresh();
    }));

    const lb = $(".lightbox"), lbImg = $("img", lb), lbCap = $("p", lb);
    let idx = 0;
    const visible = () => figs.filter((f) => !f.classList.contains("is-hidden"));
    const show = (i) => {
      const v = visible(); idx = (i + v.length) % v.length;
      lbImg.src = $("img", v[idx]).src; lbCap.textContent = $("figcaption", v[idx])?.textContent || "";
      if (G) gsap.fromTo(lbImg, { scale: .9, opacity: 0 }, { scale: 1, opacity: 1, duration: .4, ease: "back.out(1.6)" });
    };
    figs.forEach((f) => f.addEventListener("click", () => { lb.classList.add("is-open"); lenis && lenis.stop(); show(visible().indexOf(f)); }));
    const close = () => { lb.classList.remove("is-open"); lenis && lenis.start(); };
    $(".lb-close").addEventListener("click", close);
    $(".lb-prev").addEventListener("click", () => show(idx - 1));
    $(".lb-next").addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* ---------- 13. libraries ---------- */
  if (window.VanillaTilt && canHover && $(".tilt")) VanillaTilt.init($$(".tilt"), { max: 6, speed: 800, glare: true, "max-glare": .18, scale: 1.01 });
  if (window.Swiper && $(".loveSwiper")) new Swiper(".loveSwiper", {
    effect: "cards", grabCursor: true, cardsEffect: { perSlideRotate: 4, perSlideOffset: 9 },
    autoplay: { delay: 4500, disableOnInteraction: false }, pagination: { el: ".swiper-pagination", clickable: true },
  });

  /* ---------- 14. falling leaves canvas ---------- */
  (function leaves() {
    const cv = $("#leafCanvas");
    if (!cv || reduce) return;
    const ctx = cv.getContext("2d");
    let W, H, dpr;
    const resize = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px"; };
    resize(); addEventListener("resize", resize);
    const day = ["#3f8f5e", "#6bbf59", "#9fd36a", "#2f7a4f", "#dcf34a", "#ff7aa8"];
    const night = ["#b9a4ff", "#ff9ec4", "#7f6bd6", "#ffe58a"];
    const make = (fresh) => ({ x: Math.random() * W, y: fresh ? -40 * dpr : Math.random() * H, s: (6 + Math.random() * 10) * dpr, vy: (.35 + Math.random() * .7) * dpr, vx: (Math.random() - .5) * .4 * dpr, r: Math.random() * 6.28, vr: (Math.random() - .5) * .03, sw: Math.random() * 6.28, ci: Math.floor(Math.random() * 10) });
    const ps = Array.from({ length: innerWidth < 700 ? 8 : 14 }, () => make(false));
    let mx = -999, my = -999;
    addEventListener("mousemove", (e) => { mx = e.clientX * dpr; my = e.clientY * dpr; });
    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      const pal = document.body.classList.contains("night") ? night : day;
      ps.forEach((p, i) => {
        p.sw += .02; p.x += p.vx + Math.sin(p.sw) * .6 * dpr; p.y += p.vy; p.r += p.vr;
        const dx = p.x - mx, dy = p.y - my, dist = Math.hypot(dx, dy);
        if (dist < 120 * dpr) { p.x += (dx / dist) * 3 * dpr; p.y += (dy / dist) * 2 * dpr; p.vr += .002; }
        if (p.y > H + 40 * dpr || p.x < -60 || p.x > W + 60) ps[i] = make(true);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.globalAlpha = .75; ctx.fillStyle = pal[p.ci % pal.length];
        ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.quadraticCurveTo(p.s * .8, 0, 0, p.s); ctx.quadraticCurveTo(-p.s * .8, 0, 0, -p.s); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(0, p.s); ctx.stroke();
        ctx.restore();
      });
      requestAnimationFrame(loop);
    };
    loop();
  })();

  /* ---------- 15. purple hours mode ---------- */
  const ffAll = $(".fireflies");
  for (let i = 0; i < 26; i++) {
    const f = document.createElement("i");
    f.style.cssText = `left:${Math.random() * 100}%;top:${20 + Math.random() * 80}%;--d:${6 + Math.random() * 8}s;--delay:${-Math.random() * 10}s`;
    ffAll.appendChild(f);
  }
  const burst = (emojis, opts = {}) => {
    if (!window.confetti) return;
    const shapes = confetti.shapeFromText ? emojis.map((t) => confetti.shapeFromText({ text: t, scalar: 2.2 })) : undefined;
    confetti({ particleCount: 40, spread: 90, startVelocity: 38, scalar: 2.2, shapes, origin: { y: .6 }, zIndex: 2000, ...opts });
  };
  const setNight = (on) => { document.body.classList.toggle("night", on); try { localStorage.setItem("havanna-night", on ? "1" : "0"); } catch (_) {} };
  try { if (localStorage.getItem("havanna-night") === "1") setNight(true); } catch (_) {}
  $("#modeToggle").addEventListener("click", (e) => {
    const on = !document.body.classList.contains("night");
    setNight(on);
    const r = e.currentTarget.getBoundingClientRect();
    burst(on ? ["🌙", "✨", "💜"] : ["☀️", "🌴", "🌺"], { particleCount: 18, spread: 70, origin: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height) / innerHeight } });
  });

  /* ---------- 16. booking → WhatsApp ---------- */
  const form = $("#bookForm");
  if (form) {
    const fName = $("#fName"), fIn = $("#fIn"), fOut = $("#fOut"), gOut = $("#guests"), err = $("#formError");
    const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const today = new Date();
    fIn.min = iso(today);
    fOut.min = iso(new Date(today.getTime() + 864e5));
    fIn.addEventListener("change", () => {
      if (!fIn.value) return;
      const n = new Date(fIn.value); n.setDate(n.getDate() + 1);
      fOut.min = iso(n);
      if (!fOut.value || fOut.value <= fIn.value) fOut.value = iso(n);
    });
    const qRoom = new URLSearchParams(location.search).get("room");
    if (qRoom) { const r = $(`input[name="room"][value="${qRoom}"]`); if (r) r.checked = true; }

    let guests = 2;
    $$(".stepper button").forEach((b) => b.addEventListener("click", () => {
      guests = Math.max(1, Math.min(4, guests + +b.dataset.step));
      gOut.textContent = guests;
      if (G) gsap.fromTo(gOut, { scale: 1.6 }, { scale: 1, duration: .4, ease: "back.out(3)" });
    }));

    const fmt = (v) => new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    const fail = (text, field) => { err.textContent = text; field.focus(); if (G) gsap.fromTo(form, { x: -10 }, { x: 0, duration: .5, ease: "elastic.out(1, .3)" }); };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      err.textContent = "";
      const name = fName.value.trim();
      if (!name) return fail("Tell us your name 🙂", fName);
      if (!fIn.value) return fail("Pick a check-in date 📅", fIn);
      if (!fOut.value || fOut.value <= fIn.value) return fail("Check-out should be after check-in", fOut);
      const nights = Math.round((new Date(fOut.value) - new Date(fIn.value)) / 864e5);
      const note = $("#fNote").value.trim();
      const room = $('input[name="room"]:checked').value;
      const msg = `Hi Havanna! 🌴\nI'd love to book a stay.\n\n👤 Name: ${name}\n🛏️ Room: ${room}\n📅 Check-in: ${fmt(fIn.value)}\n📅 Check-out: ${fmt(fOut.value)} (${nights} night${nights > 1 ? "s" : ""})\n👥 Guests: ${guests}${note ? `\n📝 Note: ${note}` : ""}\n\nIs it available? 😊`;
      burst(["🌴", "🌺", "🦩", "🥥"], { particleCount: 60 });
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    });
  }
})();
