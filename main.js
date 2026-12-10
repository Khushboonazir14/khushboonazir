(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  lucide.createIcons();
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* Theme (hero images are swapped by setHero() in index.html) */
  $("#themeBtn").addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    setHero();
  });

  /* Mobile menu */
  const menuBtn = $("#menuBtn");
  const menu = $("#menu");
  const inertEls = [$("main"), $("footer")];
  const isOpen = () => document.body.classList.contains("menu-open");
  const setMenu = (open, returnFocus = false) => {
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    inertEls.forEach((el) => (el.inert = open));
    if (open) menu.querySelector("a").focus({ preventScroll: true });
    else if (returnFocus) menuBtn.focus();
  };
  menuBtn.addEventListener("click", () => setMenu(!isOpen()));
  addEventListener("keydown", (e) => e.key === "Escape" && isOpen() && setMenu(false, true));
  matchMedia("(min-width: 821px)").addEventListener("change", () => setMenu(false));

  /* In-page links: close the menu, then scroll */
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const el = id === "#top" ? document.body : $(id);
      if (!el) return;
      e.preventDefault();
      setMenu(false);
      el.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" });
      history.replaceState(null, "", id);
    })
  );

  /* Copy email */
  const copyBtn = $("#copyEmail");
  const label = copyBtn.querySelector("span");
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    try { await navigator.clipboard.writeText(email); label.textContent = "Copied"; }
    catch (e) { label.textContent = "Copy failed"; }
    setTimeout(() => (label.textContent = email), 1600);
  });

  /* Motion (skipped entirely when reduced motion is requested) */
  const mm = gsap.matchMedia();

  // Hero: the stage is CSS-sticky, so image and text stay locked together
  // while the scroll scrubs the crossfade (no JS pinning, no mobile jitter).
  mm.add(
    { motion: "(prefers-reduced-motion: no-preference)", mobile: "(max-width: 768px)" },
    (ctx) => {
      const { motion, mobile } = ctx.conditions;
      if (!motion) return;
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "bottom bottom",
            scrub: mobile ? true : 0.5,
          },
        })
        .to(".hero-img.b", { opacity: 1, duration: 0.7 }, 0)
        .fromTo(".hero-media", { scale: 1 }, { scale: mobile ? 1.08 : 1.06, duration: 1 }, 0)
        .to(".hero-text", { y: mobile ? -32 : -24, duration: 1 }, 0)
        .to(".scroll", { opacity: 0, duration: 0.15 }, 0);
    }
  );

  // Section reveals
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const items = ".block .eyebrow, .block h2, .about p, blockquote, .row, .more, .col, .entry, .actions";
    gsap.set(items, { y: 20, opacity: 0 });
    ScrollTrigger.batch(items, {
      start: "top 90%",
      once: true,
      onEnter: (els) =>
        gsap.to(els, { y: 0, opacity: 1, duration: 0.9, ease: "power2.out", stagger: 0.1, overwrite: true }),
    });
  });

  // Desktop-only hero tilt
  mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
    gsap.set(".hero-stage", { transformPerspective: 1200 });
    const rotY = gsap.quickTo(".hero-stage", "rotationY", { duration: 1, ease: "power3.out" });
    const rotX = gsap.quickTo(".hero-stage", "rotationX", { duration: 1, ease: "power3.out" });
    const move = (e) => {
      rotY((e.clientX / innerWidth - 0.5) * 3);
      rotX(-(e.clientY / innerHeight - 0.5) * 3);
    };
    addEventListener("mousemove", move);
    return () => removeEventListener("mousemove", move);
  });

  addEventListener("load", () => ScrollTrigger.refresh());
})();