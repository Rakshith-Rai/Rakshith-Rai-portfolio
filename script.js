const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const splitNodes = qsa("[data-split]");
const navLinks = qsa("[data-nav-link]");
const counterNodes = qsa("[data-counter]");
const magneticNodes = qsa("[data-magnetic]");
const tiltNodes = qsa("[data-tilt]");

const showFallbackContent = () => {
  qsa("[data-reveal]").forEach((node) => node.classList.add("is-visible"));
  qsa(".split-word").forEach((word) => {
    word.style.opacity = "1";
    word.style.transform = "none";
  });
};

const splitText = () => {
  splitNodes.forEach((node) => {
    const original = node.textContent.trim();

    if (!original || node.dataset.splitReady === "true") {
      return;
    }

    node.dataset.splitReady = "true";
    node.setAttribute("aria-label", original);
    node.textContent = "";

    original.split(/\s+/).forEach((word, index, words) => {
      const span = document.createElement("span");
      span.className = "split-word";
      span.style.setProperty("--word-index", index);
      span.setAttribute("aria-hidden", "true");
      span.textContent = word;
      node.appendChild(span);

      if (index < words.length - 1) {
        node.appendChild(document.createTextNode(" "));
      }
    });
  });
};

const setActiveLink = (id) => {
  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
  });
};

const animateCounter = (node) => {
  const target = Number(node.dataset.counter || 0);
  const state = { value: 0 };
  window.gsap.to(state, {
    value: target,
    duration: 1.2,
    ease: "power3.out",
    onUpdate: () => {
      node.textContent = String(Math.round(state.value));
    },
  });
};

const prepareMotionState = () => {
  window.gsap.set(".hero .eyebrow", { opacity: 0, y: 18 });
  window.gsap.set(".hero .split-word", { opacity: 0, yPercent: 110 });
  window.gsap.set(".hero-text", { opacity: 0, y: 20 });
  window.gsap.set(".hero-actions .button", { opacity: 0, y: 16 });
  window.gsap.set(".hero-facts .fact-card", { opacity: 0, y: 18 });
  window.gsap.set(".portrait-stage", { opacity: 0, y: 28, scale: 0.9 });
  window.gsap.set(".portrait-panel, .portrait-frame, .portrait-grid, .portrait-spot, .portrait-window, .portrait-line, .portrait-image-main", { opacity: 0, y: 18 });
};

const setupMagnetic = () => {
  if (prefersReducedMotion || !window.matchMedia("(hover: hover)").matches) {
    return;
  }

  magneticNodes.forEach((node) => {
    node.addEventListener("pointermove", (event) => {
      const rect = node.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      window.gsap.to(node, {
        x: x * 0.12,
        y: y * 0.12,
        duration: 0.25,
        ease: "power2.out",
        overwrite: true,
      });
    });

    node.addEventListener("pointerleave", () => {
      window.gsap.to(node, {
        x: 0,
        y: 0,
        duration: 0.35,
        ease: "power3.out",
        overwrite: true,
      });
    });
  });
};

const setupTilt = () => {
  if (prefersReducedMotion || !window.matchMedia("(hover: hover)").matches) {
    return;
  }

  tiltNodes.forEach((node) => {
    node.addEventListener("pointermove", (event) => {
      if (window.innerWidth < 980) {
        return;
      }

      const rect = node.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      window.gsap.to(node, {
        rotateY: x * 12,
        rotateX: y * -12,
        y: -6,
        duration: 0.35,
        ease: "power2.out",
        transformPerspective: 1400,
        overwrite: true,
      });
    });

    node.addEventListener("pointerleave", () => {
      window.gsap.to(node, {
        rotateX: 0,
        rotateY: 0,
        y: 0,
        duration: 0.45,
        ease: "power3.out",
        overwrite: true,
      });
    });
  });
};

const setupHeroInteraction = () => {
  const heroVisual = qs(".hero-visual");
  const portraitImage = qs(".portrait-image-main");
  const frontFrame = qs(".portrait-frame-front");
  const lines = qsa(".portrait-line");

  if (!heroVisual) {
    return;
  }

  if (!prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
    heroVisual.addEventListener("pointermove", (event) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = clamp(((event.clientX - rect.left) / rect.width) * 100, 12, 88);
      const y = clamp(((event.clientY - rect.top) / rect.height) * 100, 10, 74);

      window.gsap.to(heroVisual, {
        "--hero-spot-x": `${x}%`,
        "--hero-spot-y": `${y}%`,
        duration: 0.28,
        ease: "power2.out",
        overwrite: true,
      });

      if (portraitImage) {
        window.gsap.to(portraitImage, {
          xPercent: (x - 50) * -0.12,
          yPercent: (y - 40) * -0.08,
          duration: 0.32,
          ease: "power2.out",
          overwrite: true,
        });
      }

      if (frontFrame) {
        window.gsap.to(frontFrame, {
          x: (x - 50) * 0.12,
          y: (y - 40) * 0.08,
          duration: 0.34,
          ease: "power2.out",
          overwrite: true,
        });
      }

      if (lines.length) {
        window.gsap.to(lines, {
          x: (x - 50) * 0.1,
          y: (y - 40) * -0.06,
          duration: 0.34,
          ease: "power2.out",
          overwrite: true,
          stagger: 0.02,
        });
      }
    });

    heroVisual.addEventListener("pointerleave", () => {
      window.gsap.to(heroVisual, {
        "--hero-spot-x": "52%",
        "--hero-spot-y": "34%",
        duration: 0.45,
        ease: "power3.out",
        overwrite: true,
      });

      window.gsap.to([portraitImage, frontFrame, ...lines].filter(Boolean), {
        x: 0,
        y: 0,
        xPercent: 0,
        yPercent: 0,
        duration: 0.45,
        ease: "power3.out",
        overwrite: true,
      });
    });
  }

  if (!prefersReducedMotion) {
    window.gsap.to(".portrait-frame-back", {
      y: -8,
      rotate: -7.5,
      duration: 3.6,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    window.gsap.to(".portrait-frame-front", {
      y: 6,
      rotate: 4.8,
      duration: 3.1,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    window.gsap.to(".portrait-spot", {
      x: 18,
      y: -10,
      duration: 4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
  }
};

const setupNavigation = () => {
  qsa("main section[id]").forEach((section) => {
    window.ScrollTrigger.create({
      trigger: section,
      start: "top 55%",
      end: "bottom 45%",
      onToggle: (self) => {
        if (self.isActive) {
          setActiveLink(section.id);
        }
      },
    });
  });
};

const setupCounters = () => {
  counterNodes.forEach((node) => {
    window.ScrollTrigger.create({
      trigger: node,
      start: "top 82%",
      once: true,
      onEnter: () => animateCounter(node),
    });
  });
};

const setupScrollMeter = () => {
  window.ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      document.documentElement.style.setProperty("--scroll-progress", self.progress.toFixed(4));
    },
  });
};

const setupHeroAnimation = () => {
  const hero = qs(".hero");
  const heroWords = qsa(".hero .split-word");
  const heroText = qs(".hero-text");
  const heroActions = qsa(".hero-actions .button");
  const heroFacts = qsa(".hero-facts .fact-card");
  const portrait = qs(".portrait-stage");
  const portraitLayers = qsa(".portrait-panel, .portrait-frame, .portrait-grid, .portrait-spot, .portrait-window, .portrait-line, .portrait-image-main");
  const header = qs(".site-header");
  const eyebrow = qs(".hero .eyebrow");

  const intro = window.gsap.timeline({ defaults: { ease: "power3.out" } });

  intro
    .from(header, { y: -18, opacity: 0, duration: 0.6 })
    .to(eyebrow, { y: 0, opacity: 1, duration: 0.45 }, "-=0.25")
    .to(
      heroWords,
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.05,
      },
      "-=0.15",
    )
    .to(heroText, { y: 0, opacity: 1, duration: 0.55 }, "-=0.45")
    .to(heroActions, { y: 0, opacity: 1, duration: 0.45, stagger: 0.08 }, "-=0.28")
    .to(heroFacts, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 }, "-=0.22")
    .to(
      portrait,
      {
        scale: 1,
        y: 0,
        opacity: 1,
        duration: 0.9,
      },
      "-=0.9",
    )
    .to(
      portraitLayers,
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.06,
      },
      "-=0.7",
    );

  if (!prefersReducedMotion) {
    window.gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: 0.9,
      },
    })
      .to(".hero-copy", { y: -26, ease: "none" }, 0)
      .to(".portrait-stage", { y: -42, ease: "none" }, 0)
      .to(".portrait-image-main", { y: -26, ease: "none" }, 0)
      .to(".hero-grid-lines", { y: -54, ease: "none" }, 0);
  }
};

const setupRevealAnimations = () => {
  qsa("section:not(.hero) [data-reveal]").forEach((node) => {
    const words = qsa(".split-word", node);

    if (words.length) {
      window.ScrollTrigger.create({
        trigger: node,
        start: "top 82%",
        once: true,
        onEnter: () => {
          window.gsap.fromTo(
            words,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.045,
              ease: "power3.out",
              overwrite: true,
            },
          );
        },
      });
      return;
    }

    window.ScrollTrigger.create({
      trigger: node,
      start: "top 84%",
      once: true,
      onEnter: () => {
        window.gsap.fromTo(
          node,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            overwrite: true,
          },
        );
      },
    });
  });
};

const setupProjectCards = () => {
  window.gsap.from(".project-story", {
    y: 24,
    opacity: 0,
    duration: 0.65,
    stagger: 0.1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: ".project-grid",
      start: "top 78%",
      once: true,
    },
  });
};

const initGsap = () => {
  if (!window.gsap || !window.ScrollTrigger) {
    showFallbackContent();
    return;
  }

  window.gsap.registerPlugin(window.ScrollTrigger);

  if (prefersReducedMotion) {
    showFallbackContent();
    return;
  }

  prepareMotionState();
  setupScrollMeter();
  setupHeroAnimation();
  setupHeroInteraction();
  setupRevealAnimations();
  setupCounters();
  setupProjectCards();
  setupNavigation();
  setupMagnetic();
  setupTilt();
  window.ScrollTrigger.refresh();
};

splitText();
setActiveLink("home");
window.addEventListener("load", initGsap);
