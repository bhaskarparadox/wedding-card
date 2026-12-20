/**
 * Motion engine — ported from the source site's hand-authored main.js (GSAP 3 + ScrollTrigger).
 *
 * The original logic is preserved line-for-line so the animation feel, timing and ease
 * curves match the reference exactly. The only changes:
 *   - gsap + ScrollTrigger come from npm instead of window globals
 *   - the wedding date is passed in from wedding.config.ts (no hard-coded Date)
 *   - petal counts come from config
 *
 * Call startMotion() once after the DOM is mounted (see components/MotionProvider.tsx).
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type MotionOptions = {
  weddingDateISO: string;
  pointerTrailEnabled: boolean;
};

// Guard against double-invocation (StrictMode, HMR fast-refresh). The engine
// mutates the DOM and installs many ScrollTriggers + infinite tweens; running
// twice wraps split-words inside split-words and double-fires triggers.
let activeCleanup: (() => void) | null = null;

export function startMotion(opts: MotionOptions): () => void {
  // If a prior install exists (fast-refresh, StrictMode), tear it down first.
  if (activeCleanup) activeCleanup();

  gsap.registerPlugin(ScrollTrigger);

  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const K = RM ? 0.45 : 1;
  const T = RM ? 1.4 : 1;

  const WEDDING = new Date(opts.weddingDateISO).getTime();
  const $ = <E extends Element = Element>(s: string, r: ParentNode = document) =>
    r.querySelector(s) as E | null;
  const $$ = <E extends Element = Element>(s: string, r: ParentNode = document) =>
    [...r.querySelectorAll(s)] as E[];
  const bn = (s: string | number) =>
    String(s).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
  const html = document.documentElement;
  const cleanups: Array<() => void> = [];

  // -- helpers --------------------------------------------------------
  function splitWords(el: Element) {
    const words = (el.textContent || "").trim().split(/\s+/);
    el.textContent = "";
    words.forEach((w, i) => {
      const outer = document.createElement("span");
      outer.className = "w";
      const inner = document.createElement("span");
      inner.textContent = w;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return $$(".w > span", el);
  }

  function buildToran(el: HTMLElement) {
    const strands = $(".strands", el) as HTMLElement | null;
    const leaves = $(".leaves", el) as HTMLElement | null;
    if (!strands || !leaves) return;
    strands.textContent = "";
    leaves.textContent = "";
    const w = el.clientWidth || innerWidth;
    const n = Math.max(7, Math.round(w / 42));
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0;
      const len = 3 + Math.round(2 * (1 + Math.cos(t * Math.PI * 4)));
      const s = document.createElement("span");
      s.className = "strand";
      s.style.animationDelay = (-Math.random() * 3).toFixed(2) + "s";
      for (let k = 0; k < len; k++) {
        const m = document.createElement("span");
        m.className = "mg" + ((k + i) % 2 ? " y" : "");
        s.appendChild(m);
      }
      const b = document.createElement("span");
      b.className = "bell";
      s.appendChild(b);
      strands.appendChild(s);
    }
    for (let i = 0; i < Math.round(w / 30); i++) {
      const l = document.createElement("span");
      l.className = "mango";
      leaves.appendChild(l);
    }
  }

  // -- petals canvas engine ------------------------------------------
  class Petals {
    c: HTMLCanvasElement;
    x: CanvasRenderingContext2D;
    n: number;
    p: any[] = [];
    visible = false;
    running = false;
    w = 0;
    h = 0;
    constructor(canvas: HTMLCanvasElement) {
      this.c = canvas;
      this.x = canvas.getContext("2d")!;
      this.n = +(canvas.dataset.count || 30);
      this.resize();
      const ro = new ResizeObserver(() => this.resize());
      ro.observe(canvas);
      const io = new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        if (this.visible) this.loop();
      });
      io.observe(canvas);
      cleanups.push(() => {
        ro.disconnect();
        io.disconnect();
      });
    }
    resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      this.w = this.c.clientWidth;
      this.h = this.c.clientHeight;
      this.c.width = Math.max(1, this.w * d);
      this.c.height = Math.max(1, this.h * d);
      this.x.setTransform(d, 0, 0, d, 0, 0);
      if (!this.p.length) for (let i = 0; i < this.n; i++) this.p.push(this.make(true));
    }
    make(anywhere: boolean) {
      const kinds = [
        ["#c1121f", "#ec5266"],
        ["#ee7f00", "#ffc94a"],
        ["#fffaf0", "#efdcbc"],
        ["#d4a04a", "#f3d58f"],
      ];
      return {
        x: Math.random() * this.w,
        y: anywhere ? Math.random() * this.h : -20,
        r: 4 + Math.random() * 6,
        vy: (0.35 + Math.random() * 0.8) * (RM ? 0.5 : 1),
        sw: Math.random() * 6.28,
        ss: 0.01 + Math.random() * 0.02,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.05,
        c: kinds[(Math.random() * kinds.length) | 0],
      };
    }
    loop() {
      if (this.running) return;
      this.running = true;
      const step = () => {
        if (!this.visible) {
          this.running = false;
          return;
        }
        const x = this.x;
        x.clearRect(0, 0, this.w, this.h);
        for (const p of this.p) {
          p.y += p.vy;
          p.sw += p.ss;
          p.rot += p.vr;
          if (p.y > this.h + 20) Object.assign(p, this.make(false));
          x.save();
          x.translate(p.x + Math.sin(p.sw) * 18 * K, p.y);
          x.rotate(p.rot);
          const g = x.createLinearGradient(-p.r, 0, p.r, 0);
          g.addColorStop(0, p.c[0]);
          g.addColorStop(1, p.c[1]);
          x.fillStyle = g;
          x.globalAlpha = 0.85;
          x.beginPath();
          x.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
          x.fill();
          x.restore();
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  // -- alpona mandala -------------------------------------------------
  function drawAlpona(c: HTMLCanvasElement, colour: string) {
    const s = c.clientWidth;
    if (!s) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    c.width = c.height = Math.round(s * d);
    const x = c.getContext("2d")!;
    x.setTransform(d, 0, 0, d, ((s / 2) * d), ((s / 2) * d));
    const R = (s / 2) * 0.96;
    const TAU = Math.PI * 2;
    x.strokeStyle = x.fillStyle = colour;
    x.lineWidth = Math.max(1.2, s / 300);
    x.lineCap = x.lineJoin = "round";
    const ring = (n: number, f: () => void, off = 0) => {
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate(off + (i * TAU) / n);
        f();
        x.restore();
      }
    };
    const circ = (r: number) => {
      x.beginPath();
      x.arc(0, 0, r, 0, TAU);
      x.stroke();
    };
    const dot = (y: number, r: number) => {
      x.beginPath();
      x.arc(0, y, r, 0, TAU);
      x.fill();
    };
    const petal = (r0: number, r1: number, w: number) => {
      const a = r0 + (r1 - r0) * 0.35;
      const b = r1 - (r1 - r0) * 0.1;
      x.beginPath();
      x.moveTo(0, -r0);
      x.bezierCurveTo(w, -a, w * 0.5, -b, 0, -r1);
      x.bezierCurveTo(-w * 0.5, -b, -w, -a, 0, -r0);
      x.stroke();
    };
    circ(R * 0.3);
    circ(R * 0.33);
    ring(40, () => dot(-R * 0.36, R * 0.006));
    ring(16, () => {
      petal(R * 0.38, R * 0.6, R * 0.12);
      petal(R * 0.42, R * 0.54, R * 0.05);
      dot(-R * 0.63, R * 0.009);
    });
    ring(16, () => dot(-R * 0.47, R * 0.008), Math.PI / 16);
    circ(R * 0.67);
    circ(R * 0.69);
    ring(24, () => {
      x.beginPath();
      x.moveTo(0, -R * 0.71);
      x.quadraticCurveTo(R * 0.09, -R * 0.79, 0, -R * 0.88);
      x.quadraticCurveTo(-R * 0.04, -R * 0.79, 0, -R * 0.71);
      x.stroke();
      x.beginPath();
      x.arc(-R * 0.018, -R * 0.88, R * 0.018, 0, Math.PI * 1.5);
      x.stroke();
    });
    const n = 48;
    const rr = R * 0.92 * Math.sin(Math.PI / n);
    ring(n, () => {
      x.beginPath();
      x.arc(0, -R * 0.92, rr, Math.PI, 0);
      x.stroke();
      dot(-R * 0.985, R * 0.005);
    });
  }

  // -- music ----------------------------------------------------------
  const VOLUME = 0.55;
  const audio = $("#music") as HTMLAudioElement | null;
  const musicBtn = $("#musicBtn") as HTMLButtonElement | null;
  let gainNode: GainNode | null = null;
  let actx: AudioContext | null = null;
  let wantMusic = true;

  function setupGain() {
    const AC =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC || gainNode || !audio) return;
    try {
      actx = new AC();
      gainNode = actx!.createGain();
      gainNode.gain.value = 0;
      actx!.createMediaElementSource(audio).connect(gainNode).connect(actx!.destination);
    } catch {
      gainNode = null;
    }
  }
  function fadeTo(v: number, secs: number) {
    if (gainNode && actx) {
      const g = gainNode.gain;
      const now = actx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(v, now + secs);
    } else if (audio) {
      gsap.to(audio, { volume: v, duration: secs, ease: "sine.inOut" });
    }
  }
  function playMusic() {
    if (!audio) return;
    if (actx && actx.state === "suspended") actx.resume();
    if (!gainNode) audio.volume = 0;
    const p = audio.play();
    if (p && (p as any).catch) (p as any).catch(() => setMusicUI(false));
    fadeTo(VOLUME, 2.5);
    setMusicUI(true);
  }
  function pauseMusic() {
    if (!audio) return;
    fadeTo(0, 0.6);
    gsap.delayedCall(0.65, () => {
      if (!wantMusic) audio.pause();
    });
    setMusicUI(false);
  }
  function setMusicUI(on: boolean) {
    if (!musicBtn) return;
    musicBtn.setAttribute("aria-pressed", String(on));
  }
  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      wantMusic = !wantMusic;
      wantMusic ? playMusic() : pauseMusic();
    });
  }
  const onVis = () => {
    if (!opened || !wantMusic || !audio) return;
    if (document.hidden) audio.pause();
    else playMusic();
  };
  document.addEventListener("visibilitychange", onVis);
  cleanups.push(() => document.removeEventListener("visibilitychange", onVis));

  // -- envelope -------------------------------------------------------
  html.classList.add("locked");
  const envScreen = $("#envelope") as HTMLElement | null;
  const envBtn = $("#openEnv") as HTMLButtonElement | null;
  let opened = false;
  const envIdle =
    envBtn &&
    gsap.timeline({ repeat: -1, yoyo: true }).to(envBtn, {
      y: -8 * K,
      rotation: -0.6 * K,
      duration: 2.2,
      ease: "sine.inOut",
    });
  gsap.to(".env-seal", {
    scale: 1.06,
    duration: 0.9,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });
  gsap.from([".env-top", envBtn!, ".env-to", ".env-hint"], {
    opacity: 0,
    y: 24 * K,
    stagger: 0.12,
    duration: 0.9 * T,
    ease: "power3.out",
  });
  gsap.from(".env-prop.l", { xPercent: -140, duration: 1.1 * T, ease: "power3.out", delay: 0.3 });
  gsap.from(".env-prop.r", { xPercent: 140, duration: 1.1 * T, ease: "power3.out", delay: 0.3 });

  // Extracted so BOTH the button tap AND the backdrop tap can call the
  // same open logic directly, with no synthetic-event dispatch (which
  // Chrome occasionally drops when wedged between GSAP tweens).
  const openEnvelope = () => {
      if (opened || !envBtn) return;
      opened = true;
      setupGain();
      playMusic();
      envIdle?.kill();
      gsap.killTweensOf(".env-seal");
      const letter = $(".env-letter") as HTMLElement | null;
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        onComplete() {
          envScreen?.remove();
          html.classList.remove("locked");
          window.scrollTo(0, 0);
          ScrollTrigger.refresh();
          if (musicBtn) musicBtn.hidden = false;
          if (musicBtn)
            gsap.from(musicBtn, { scale: 0, rotation: -90, duration: 0.7, ease: "back.out(2)" });

          // Defer heroIntro until (1) fonts are ready — otherwise Galada
          // swaps in mid-stagger and the names reflow visibly — and (2)
          // two rAF ticks have elapsed so the layout thrash from
          // envScreen.remove + ScrollTrigger.refresh has settled. Without
          // this, the first 1-2 frames of the intro visibly stutter.
          const run = () =>
            requestAnimationFrame(() => requestAnimationFrame(heroIntro));
          const fonts = (document as any).fonts;
          if (fonts?.ready) fonts.ready.then(run);
          else run();
        },
      });
      // Text fade now anchored to the seal-shrink moment (not at t=0), so
      // "সাধন ও প্রিয়াঙ্কা" + the eyebrow/hint disappear visually AS the
      // envelope breaks — not seconds before it does anything.
      tl.to(envBtn, { y: 0, rotation: 0, duration: 0.3 })
        .to(".env-seal", { scale: 1.2, duration: 0.18 })
        .to(".env-seal", {
          scale: 0,
          rotation: -140,
          opacity: 0,
          duration: 0.45 * T,
          ease: "back.in(2)",
        })
        .to(
          [".env-top", ".env-to", ".env-hint", ".env-prop"],
          { opacity: 0, y: 12, duration: 0.5 * T, ease: "power2.in" },
          "<"
        )
        .to(".env-paan", { y: -36, scale: 1.2, rotation: 8, opacity: 0, duration: 0.5 * T }, "<")
        .to(".env-flap", { rotateX: 180, duration: 0.9 * T }, "-=0.1")
        .set(".env-flap", { zIndex: 1 }, "-=0.45")
        .to(letter!, { yPercent: -58, duration: 0.9 * T, ease: "power3.out" })
        .set(letter!, { zIndex: 9 })
        .to(
          [".env-back", ".env-front", ".env-lines", ".env-flap"],
          { y: () => innerHeight, rotation: 5, opacity: 0, duration: 0.9 * T, ease: "power2.in" },
          "+=0.15"
        )
        .to(
          letter!,
          {
            x: () => {
              const r = letter!.getBoundingClientRect();
              return innerWidth / 2 - (r.left + r.width / 2);
            },
            y: () => {
              const r = letter!.getBoundingClientRect();
              return innerHeight / 2 - (r.top + r.height / 2);
            },
            scale: () => {
              const r = letter!.getBoundingClientRect();
              return Math.max(innerWidth / r.width, innerHeight / r.height) * 1.08;
            },
            duration: 1.1 * T,
            ease: "power3.inOut",
          },
          "<"
        )
        .to(".env-letter-in", { opacity: 0, duration: 0.35 }, "<0.15")
        .to(".env-bg", { opacity: 0, duration: 0.5 }, "<0.4")
        .to(letter!, { opacity: 0, duration: 0.5 });
  };

  // Wire BOTH surfaces to the same openEnvelope() — the button itself,
  // and the whole backdrop (tap-anywhere). `opened` guard inside the
  // function makes double-fire a no-op.
  envBtn?.addEventListener("click", openEnvelope);
  if (envScreen) {
    envScreen.addEventListener("click", () => openEnvelope());
    envScreen.style.cursor = "pointer";
  }

  // -- hero -----------------------------------------------------------
  // Build EVERY .toran element (hero + envelope screen) so both show
  // a live marigold garland.
  const torans = $$(".toran") as HTMLElement[];
  torans.forEach((t) => buildToran(t));
  const toran = torans[0] ?? null; // keep the "primary" alias for parallax refs
  let toranTimer: any;
  const onResize = () => {
    clearTimeout(toranTimer);
    toranTimer = setTimeout(() => torans.forEach((t) => buildToran(t)), 250);
  };
  addEventListener("resize", onResize);
  cleanups.push(() => removeEventListener("resize", onResize));
  $$("canvas.petals").forEach((c) => new Petals(c as HTMLCanvasElement));

  // ─ Butterfly flight paths ──────────────────────────────────────────
  // Each .butterfly-wrap meanders along a non-linear path with GSAP;
  // the inner <img> is flipped (scaleX ±1) whenever the x-direction
  // reverses so the butterfly's body always faces forward (butterflies
  // don't fly backward — they bank and turn). Wing-flap is baked into
  // the WebP; vertical bob is a CSS keyframe on the img.
  $$(".butterfly-wrap").forEach((bf, i) => {
    const img = bf.querySelector("img") as HTMLImageElement | null;
    const amp = K;
    const rng = (min: number, max: number) => min + Math.random() * (max - min);
    const sideX = i === 0 ? 1 : i === 1 ? -1 : 1;
    const sideY = i === 1 ? 1 : -1;

    // Flip the inner img to face the direction of travel. Called
    // just before each tween starts so the facing update is baked in
    // before the motion begins.
    const face = (targetX: number) => {
      if (!img) return;
      const curX = Number(gsap.getProperty(bf, "x")) || 0;
      // When the WebP's native butterfly faces LEFT, we want scaleX: 1
      // when moving left, scaleX: -1 when moving right. (Adjust the
      // sign here if the artwork's default facing is reversed.)
      const facingRight = targetX > curX;
      gsap.to(img, { scaleX: facingRight ? -1 : 1, duration: 0.25, ease: "sine.inOut" });
    };

    const fly = () => {
      const tl = gsap.timeline({ onComplete: fly });
      const w1 = { x: rng(80, 160) * amp * sideX,  y: rng(30, 70) * amp * sideY,   rot: rng(-12, -6) * amp,  d: rng(2.2, 3.0) };
      const w2 = { x: rng(140, 220) * amp * sideX, y: rng(-40, 20) * amp * sideY,  rot: rng(4, 10) * amp,    d: rng(1.6, 2.4) };
      const w3 = { x: rng(60, 140) * amp * sideX,  y: rng(60, 120) * amp * sideY,  rot: rng(14, 22) * amp,   d: rng(2.6, 3.4) };
      const w4 = { x: rng(-20, 40) * amp * sideX,  y: rng(30, 70) * amp * sideY,   rot: rng(-8, 0) * amp,    d: rng(2.0, 2.8) };
      const w5 = { x: 0, y: 0, rot: 0, d: rng(2.2, 3.0) };

      tl.call(() => face(w1.x))
        .to(bf, { x: w1.x, y: w1.y, rotation: w1.rot, duration: w1.d, ease: "sine.inOut" })
        .call(() => face(w2.x))
        .to(bf, { x: w2.x, y: w2.y, rotation: w2.rot, duration: w2.d, ease: "sine.inOut" })
        .call(() => face(w3.x))
        .to(bf, { x: w3.x, y: w3.y, rotation: w3.rot, duration: w3.d, ease: "sine.inOut" })
        .call(() => face(w4.x))
        .to(bf, { x: w4.x, y: w4.y, rotation: w4.rot, duration: w4.d, ease: "sine.inOut" })
        .call(() => face(w5.x))
        .to(bf, { x: w5.x, y: w5.y, rotation: w5.rot, duration: w5.d, ease: "sine.inOut" });
    };
    gsap.delayedCall(i * 0.8, fly);
  });

  // Pre-apply every heroIntro "from" state NOW, before the envelope opens.
  // Without this, there's a visible flash when the envelope removes: the
  // hero paints at its CSS default (names/props/mantra all visible), then
  // gsap.from() in heroIntro snaps them to the hidden state, then tweens
  // them back in. Pre-setting means the hero is already in its from state
  // the instant it becomes visible, so heroIntro just plays the tween in.
  gsap.set(".title-wrap", { "--reveal": 0 } as any);
  gsap.set(".toran", { yPercent: -100, opacity: 0 });
  gsap.set(".frame", { opacity: 0, scale: 1.04 });
  gsap.set(".mantra", { opacity: 0, y: -12 });
  gsap.set(".hero-names > *", { opacity: 0, y: 34 * K, scale: 0.9 });
  gsap.set(".hero-sub", { opacity: 0, y: 10 });
  gsap.set(".hero-prop.kalash", { xPercent: -160, rotation: -12 });
  gsap.set(".hero-prop.kula", { xPercent: 160, rotation: 12 });
  gsap.set(".scroll-cue", { opacity: 0, y: 12 });

  function heroIntro() {
    // Elements are pre-staged in their from-state at startMotion init to
    // avoid a visible flash when the envelope removes. So this timeline
    // uses .to() with explicit natural-state targets, NOT .from() (which
    // would record the pre-set hidden state as "current" and tween 0→0).
    gsap
      .timeline({ defaults: { ease: "power3.out" } })
      .to(".toran", { yPercent: 0, opacity: 1, duration: 0.7 * T })
      .to(".frame", { opacity: 1, scale: 1, duration: 0.7 * T }, "<")
      .to(".title-wrap", { "--reveal": 1, duration: 1.5 * T, ease: "power1.inOut" } as any, "<")
      .to(".mantra", { opacity: 1, y: 0, duration: 0.6 }, "-=1.2")
      .to(
        ".hero-names > *",
        { opacity: 1, y: 0, scale: 1, stagger: 0.12, duration: 0.8 * T },
        "-=0.7"
      )
      .to(".hero-sub", { opacity: 1, y: 0, duration: 0.6 }, "-=0.4")
      .to(".hero-prop.kalash", { xPercent: 0, rotation: 0, duration: 1 * T }, "-=1.0")
      .to(".hero-prop.kula", { xPercent: 0, rotation: 0, duration: 1 * T }, "<")
      .to(".scroll-cue", { opacity: 1, y: 0, duration: 0.5 }, "-=0.3");
  }

  gsap.to(".hero-inner", {
    yPercent: -16 * K,
    opacity: 0.25,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero-prop.kalash", {
    yPercent: -40 * K,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero-prop.kula", {
    yPercent: -22 * K,
    rotation: 6 * K,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".progress", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
  });

  // -- section titles -------------------------------------------------
  $$("section:not(.hero) .sec-title").forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 40 * K,
      scale: 0.94,
      duration: 1 * T,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 86%" },
    });
  });
  $$("section:not(.hero) .eyebrow").forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      letterSpacing: ".5em",
      duration: 1.1 * T,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  // -- families -------------------------------------------------------
  gsap.from(".fam-card.groom", {
    xPercent: -28 * K,
    rotation: -7 * K,
    opacity: 0,
    ease: "power2.out",
    scrollTrigger: { trigger: ".fam-card.groom", start: "top 92%", end: "top 50%", scrub: 1 },
  });
  gsap.from(".fam-card.bride", {
    xPercent: 28 * K,
    rotation: 7 * K,
    opacity: 0,
    ease: "power2.out",
    scrollTrigger: { trigger: ".fam-card.bride", start: "top 92%", end: "top 50%", scrub: 1 },
  });
  // One-way reveal (was scrub: 1 which made shutters close again when the
  // user scrolled back above the section). Now the shutters open once when
  // the portrait enters view and stay open for the rest of the visit.
  $$(".portrait").forEach((win) => {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: win,
          start: "top 78%",
          toggleActions: "play none none none",
        },
      })
      .to($(".shutter.l", win)!, { rotationY: -112, duration: 1.1, ease: "power2.inOut" }, 0)
      .to($(".shutter.r", win)!, { rotationY: 112, duration: 1.1, ease: "power2.inOut" }, 0)
      .fromTo($("img", win)!, { scale: 1.18 }, { scale: 1, duration: 1.1, ease: "power2.out" }, 0);
  });
  // Knot used to be an SVG with two draw-on-scroll strokes; now it's a
  // transparent PNG so we just scale+fade it in once when it enters view.
  gsap.from(".knot img", {
    opacity: 0,
    scale: 0.5,
    rotation: -20,
    duration: 1 * T,
    ease: "back.out(1.7)",
    scrollTrigger: { trigger: ".knot", start: "top 80%", toggleActions: "play none none none" },
  });
  gsap.from(".knot-label", {
    opacity: 0,
    scale: 0.6,
    duration: 0.8,
    ease: "back.out(2)",
    scrollTrigger: { trigger: ".knot", start: "top 60%", toggleActions: "play none none none" },
  });

  // -- date: scratch ----------------------------------------
  // (Alpona was previously a canvas painted procedurally by drawAlpona();
  // it's now a static /assets/alpona.webp image that just spins via CSS,
  // no JS painting needed.)

  gsap.from(".scratch-wrap", {
    scale: 0.6,
    rotation: -14 * K,
    opacity: 0,
    duration: 1.2 * T,
    ease: "back.out(1.5)",
    scrollTrigger: { trigger: ".scratch-wrap", start: "top 82%" },
  });
  gsap.from(".date-prop.l", {
    xPercent: -120,
    rotation: -10 * K,
    duration: 1.2 * T,
    ease: "back.out(1.3)",
    scrollTrigger: { trigger: ".date-inner", start: "top 55%" },
  });
  gsap.from(".date-prop.r", {
    xPercent: 120,
    rotation: 10 * K,
    duration: 1.2 * T,
    ease: "back.out(1.3)",
    scrollTrigger: { trigger: ".date-inner", start: "top 55%" },
  });
  const nudge = gsap.to(".scratch-wrap", {
    rotation: 3 * K,
    duration: 1.4,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
    transformOrigin: "50% 0%",
  });

  const LEAF =
    "M0.5,0.1 C0.38,-0.02 0.02,0 0.02,0.36 C0.02,0.62 0.3,0.82 0.5,1 C0.7,0.82 0.98,0.62 0.98,0.36 C0.98,0 0.62,-0.02 0.5,0.1 Z";
  const scratchEl = $("#scratch") as HTMLElement | null;
  const cover = scratchEl ? ($(".scratch-cover", scratchEl) as HTMLCanvasElement | null) : null;
  const cctx = cover?.getContext("2d") || null;
  let W = 0,
    H = 0,
    dpr = 1,
    scratched = false,
    revealed = false,
    last: [number, number] | null = null,
    moves = 0;

  function paintCover() {
    if (!cctx || !cover || !scratchEl) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = scratchEl.clientWidth;
    H = scratchEl.clientHeight;
    cover.width = W * dpr;
    cover.height = H * dpr;
    const x = cctx;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.globalCompositeOperation = "source-over";
    const g = x.createRadialGradient(W * 0.42, H * 0.34, 10, W * 0.5, H * 0.5, Math.max(W, H) * 0.7);
    g.addColorStop(0, "#3f8f3b");
    g.addColorStop(0.55, "#1f5f2c");
    g.addColorStop(1, "#0f3818");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(190,232,150,.38)";
    x.lineCap = "round";
    x.lineWidth = 2.4;
    x.beginPath();
    x.moveTo(W * 0.5, H * 0.1);
    x.quadraticCurveTo(W * 0.53, H * 0.55, W * 0.5, H * 0.98);
    x.stroke();
    x.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const y0 = H * (0.2 + i * 0.16),
        y1 = H * (0.2 + i * 0.18);
      [-1, 1].forEach((sd) => {
        x.beginPath();
        x.moveTo(W * 0.5, y0);
        x.quadraticCurveTo(W * (0.5 + sd * 0.2), y0 - H * 0.02, W * (0.5 + sd * (0.4 - i * 0.07)), y1);
        x.stroke();
      });
    }
    const leaf = new Path2D(LEAF);
    [
      [0.9, 1.8],
      [0.78, 1.2],
    ].forEach(([s, lw]) => {
      x.save();
      x.translate((W * (1 - s)) / 2, (H * (1 - s)) / 2 + H * 0.025);
      x.scale(W * s, H * s);
      x.lineWidth = lw / W;
      x.setLineDash([3 / W, 5 / W]);
      x.strokeStyle = "#e9c66c";
      x.stroke(leaf);
      x.restore();
    });
    x.setLineDash([]);
    x.strokeStyle = "rgba(243,213,143,.9)";
    x.lineWidth = 1.3;
    for (let k = 0; k < 12; k++) {
      const a = Math.PI * (0.95 + k * 0.1);
      const cx = W * 0.5 + Math.cos(a) * W * 0.31;
      const cy = H * 0.42 + Math.sin(a) * H * 0.22;
      if (k > 10) break;
      x.beginPath();
      x.arc(cx, cy, 6, 0, Math.PI * 1.6);
      x.stroke();
      x.beginPath();
      x.arc(cx + 4, cy - 3, 2.5, Math.PI, Math.PI * 2.6);
      x.stroke();
    }
    const r = W * 0.17,
      cx = W * 0.5,
      cy = H * 0.44;
    const rg = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
    rg.addColorStop(0, "#ef3a4c");
    rg.addColorStop(1, "#8f0b1a");
    x.fillStyle = rg;
    x.beginPath();
    x.arc(cx, cy, r, 0, Math.PI * 2);
    x.fill();
    x.setLineDash([2, 4]);
    x.strokeStyle = "#f3d58f";
    x.lineWidth = 1.6;
    x.beginPath();
    x.arc(cx, cy, r + 7, 0, Math.PI * 2);
    x.stroke();
    x.setLineDash([]);
    x.fillStyle = "#fff3d6";
    x.textAlign = "center";
    x.textBaseline = "middle";
    // Simple clean sans-serif — clearer than the cursive Great Vibes
    x.font = `600 ${Math.round(W * 0.08)}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    x.fillText("Scratch", cx, cy - W * 0.04);
    x.font = `500 ${Math.round(W * 0.062)}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    x.fillText("the paan", cx, cy + W * 0.045);
    const sh = x.createLinearGradient(0, 0, W, H);
    sh.addColorStop(0.25, "rgba(255,255,255,0)");
    sh.addColorStop(0.42, "rgba(255,255,255,.14)");
    sh.addColorStop(0.55, "rgba(255,255,255,0)");
    x.fillStyle = sh;
    x.fillRect(0, 0, W, H);
  }
  // No font preload needed — scratch card now uses system sans-serif
  // which is available immediately.
  paintCover();
  if (scratchEl) {
    const ro2 = new ResizeObserver(() => {
      if (!scratched && !revealed) paintCover();
    });
    ro2.observe(scratchEl);
    cleanups.push(() => ro2.disconnect());
  }

  const pointAt = (e: PointerEvent): [number, number] => {
    const r = cover!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  function scratchLine(a: [number, number], b: [number, number]) {
    if (!cctx) return;
    scratched = true;
    cctx.globalCompositeOperation = "destination-out";
    cctx.lineCap = cctx.lineJoin = "round";
    cctx.lineWidth = Math.max(34, W * 0.13);
    cctx.beginPath();
    cctx.moveTo(a[0], a[1]);
    cctx.lineTo(b[0] + 0.01, b[1]);
    cctx.stroke();
  }
  function clearedShare() {
    if (!cctx || !cover) return 0;
    const data = cctx.getImageData(0, 0, cover.width, cover.height).data;
    let clear = 0,
      total = 0;
    for (let i = 3; i < data.length; i += 4 * 23) {
      total++;
      if (data[i] < 40) clear++;
    }
    return clear / total;
  }
  const DONE_AT = 0.25;
  if (cover) {
    cover.addEventListener("pointerdown", (e) => {
      if (revealed) return;
      e.preventDefault();
      nudge.pause();
      gsap.to(".scratch-wrap", { rotation: 0, duration: 0.3 });
      cover.setPointerCapture(e.pointerId);
      last = pointAt(e);
      scratchLine(last, last);
    });
    cover.addEventListener("pointermove", (e) => {
      if (!last || revealed) return;
      const p = pointAt(e);
      scratchLine(last, p);
      last = p;
      if (++moves % 8 === 0 && clearedShare() > DONE_AT) revealDate();
    });
    (["pointerup", "pointercancel"] as const).forEach((t) =>
      cover.addEventListener(t, () => {
        last = null;
        if (!revealed && scratched && clearedShare() > DONE_AT) revealDate();
      })
    );
  }
  $("#revealBtn")?.addEventListener("click", revealDate);

  function revealDate() {
    if (revealed) return;
    revealed = true;
    nudge.kill();
    if (cover) cover.style.pointerEvents = "none";
    gsap.to(cover!, { opacity: 0, scale: 1.15, duration: 0.9, ease: "power2.out" });
    gsap.to(".scratch-wrap", { rotation: 0, duration: 0.4 });
    gsap.from(".scratch-under > *", {
      y: 24 * K,
      opacity: 0,
      scale: 0.8,
      stagger: 0.12,
      duration: 0.8,
      ease: "back.out(2.2)",
      delay: 0.2,
    });
    gsap.to("#revealBtn", {
      opacity: 0,
      height: 0,
      margin: 0,
      padding: 0,
      duration: 0.4,
      onComplete() {
        $("#revealBtn")?.remove();
      },
    });
    $("#countdown")?.classList.remove("hidden-cd");
    gsap.from(".cd", { y: 20 * K, stagger: 0.08, duration: 0.7, ease: "back.out(2)", delay: 0.3 });
    burst();
  }

  function burst() {
    const host = $("#date") as HTMLElement | null;
    if (!host || !scratchEl) return;
    const hr = host.getBoundingClientRect();
    const sr = scratchEl.getBoundingClientRect();
    const ox = sr.left - hr.left + sr.width / 2;
    const oy = sr.top - hr.top + sr.height * 0.45;
    const colours = ["#c1121f", "#ee7f00", "#fffaf0", "#d4a04a", "#ffd447", "#e8455a"];
    for (let i = 0; i < 46; i++) {
      const s = document.createElement("span");
      s.className = "confetti";
      const size = 6 + Math.random() * 8;
      Object.assign(s.style, {
        width: size + "px",
        height: size * 0.7 + "px",
        background: colours[i % colours.length],
      });
      host.appendChild(s);
      const ang = Math.random() * Math.PI * 2;
      const dist = (90 + Math.random() * 190) * K;
      gsap
        .timeline({ onComplete: () => s.remove() })
        .set(s, { x: ox, y: oy, rotation: Math.random() * 360 })
        .to(s, {
          x: ox + Math.cos(ang) * dist,
          y: oy + Math.sin(ang) * dist * 0.7 - 80 * K,
          rotation: "+=" + (200 + Math.random() * 300),
          duration: 0.9,
          ease: "power3.out",
        })
        .to(s, {
          y: "+=" + (180 + Math.random() * 160),
          opacity: 0,
          duration: 1.4,
          ease: "power1.in",
        });
    }
  }

  const units = $$("#countdown [data-u]");
  const countdownEl = $("#countdown") as HTMLElement | null;
  const postWeddingEl = $("#postWedding") as HTMLElement | null;
  const envDaysEl = $("#envCountdownDays") as HTMLElement | null;
  function tick() {
    const remaining = WEDDING - Date.now();
    // Update envelope-screen days-remaining teaser (if present)
    if (envDaysEl) {
      const daysRem = Math.max(0, Math.floor(remaining / 86400_000));
      const t = bn(String(daysRem));
      if (envDaysEl.textContent !== t) envDaysEl.textContent = t;
    }
    // After the wedding passes, swap the countdown cells for the thank-you
    // line so guests who revisit the page later don't see a stuck 00:00:00.
    if (remaining <= 0 && postWeddingEl && countdownEl) {
      if (countdownEl.style.display !== "none") {
        countdownEl.style.display = "none";
        postWeddingEl.hidden = false;
        gsap.from(postWeddingEl, {
          opacity: 0,
          y: 16,
          duration: 0.9,
          ease: "power3.out",
        });
      }
      return;
    }
    const s = Math.max(0, Math.floor(remaining / 1000));
    const v = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
    units.forEach((u, i) => {
      const t = bn(String(v[i]).padStart(2, "0"));
      if (u.textContent !== t) {
        u.textContent = t;
        if (revealed)
          gsap.fromTo(
            u,
            { yPercent: -35, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.35, ease: "power2.out" }
          );
      }
    });
  }
  tick();
  const tickTimer = setInterval(tick, 1000);
  cleanups.push(() => clearInterval(tickTimer));

  // -- letter ---------------------------------------------------------
  gsap.set(".polaroid", { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  gsap.fromTo(
    ".p1",
    { x: "-8%", rotation: 3 },
    {
      x: "-56%",
      rotation: -5 * K,
      ease: "power1.out",
      scrollTrigger: { trigger: ".photo-fan", start: "top 92%", end: "top 40%", scrub: 1 },
    }
  );
  gsap.fromTo(
    ".p2",
    { x: "8%", y: -4, rotation: -3 },
    {
      x: "56%",
      y: 8,
      rotation: 5 * K,
      ease: "power1.out",
      scrollTrigger: { trigger: ".photo-fan", start: "top 92%", end: "top 40%", scrub: 1 },
    }
  );
  $$(".letter .split").forEach((p) => {
    gsap.from(splitWords(p), {
      opacity: 0.12,
      y: 14 * K,
      filter: "blur(3px)",
      stagger: 0.05,
      ease: "none",
      scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 58%", scrub: 1 },
    });
  });
  gsap.from(".invite-ribbon", {
    clipPath: "polygon(50% 0, 50% 0, 50% 50%, 50% 100%, 50% 100%, 50% 50%)",
    duration: 1 * T,
    ease: "power3.inOut",
    scrollTrigger: { trigger: ".invite-ribbon", start: "top 88%" },
  });
  gsap.to(".deco-l", {
    yPercent: -30 * K,
    ease: "none",
    scrollTrigger: { trigger: ".letter", start: "top bottom", end: "bottom top", scrub: true },
  });
  gsap.to(".deco-r", {
    yPercent: 30 * K,
    ease: "none",
    scrollTrigger: { trigger: ".letter", start: "top bottom", end: "bottom top", scrub: true },
  });

  // -- schedule -------------------------------------------------------
  // Per-card reveal: alternate x direction (left ↔ right) with a slight
  // banking rotation, so the two cards feel like they arrive from
  // different sides. Followed by icon scale-bounce for a "land" moment.
  $$(".ev-card").forEach((card, i) => {
    const fromLeft = i % 2 === 0;
    gsap.set(card, {
      opacity: 0,
      x: (fromLeft ? -48 : 48) * K,
      y: 20 * K,
      rotation: (fromLeft ? -3 : 3) * K,
      scale: 0.94,
    });
    gsap.to(card, {
      opacity: 1,
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      duration: 1 * T,
      ease: "power3.out",
      delay: i * 0.18,
      scrollTrigger: { trigger: card, start: "top 85%", toggleActions: "play none none none" },
    });
    // Icon pop-in — scales + rotates with back ease once card enters
    const icon = card.querySelector(".ev-icon > img") as HTMLElement | null;
    if (icon) {
      gsap.from(icon, {
        scale: 0.4,
        rotation: -18 * K,
        opacity: 0,
        duration: 1.1 * T,
        ease: "back.out(2)",
        delay: i * 0.18 + 0.2,
        scrollTrigger: { trigger: card, start: "top 80%", toggleActions: "play none none none" },
      });
    }
  });
  // Horizontal thread on desktop — vertical pattern CSS-handles mobile
  gsap.to(".thread i", {
    scaleX: 1,
    duration: 1.5 * T,
    ease: "power2.out",
    scrollTrigger: { trigger: "#schedule", start: "top 65%", toggleActions: "play none none none" },
  });

  // -- venue ----------------------------------------------------------
  gsap.fromTo(
    ".route",
    { strokeDasharray: 1, strokeDashoffset: 1 },
    {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: { trigger: ".map-card", start: "top 80%", end: "center 45%", scrub: 1 },
    }
  );
  gsap.from(".pin", {
    y: -70,
    opacity: 0,
    duration: 1 * T,
    ease: "bounce.out",
    scrollTrigger: { trigger: ".map-card", start: "top 55%" },
  });
  gsap.from(".map-card", {
    rotationX: 18 * K,
    y: 50 * K,
    opacity: 0,
    duration: 1.2 * T,
    ease: "power3.out",
    scrollTrigger: { trigger: ".map-card", start: "top 88%" },
  });
  gsap.from(".venue-info > *", {
    y: 30 * K,
    opacity: 0,
    stagger: 0.1,
    duration: 0.9 * T,
    ease: "power3.out",
    scrollTrigger: { trigger: ".venue-info", start: "top 82%" },
  });
  const map = $("#mapCard") as HTMLElement | null;
  if (map && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const rx = gsap.quickTo(map, "rotationX", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(map, "rotationY", { duration: 0.5, ease: "power3" });
    map.addEventListener("pointermove", (e) => {
      const r = map.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10 * K);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 10 * K);
    });
    map.addEventListener("pointerleave", () => {
      rx(0);
      ry(0);
    });
  }

  // -- reception (আনন্দ আয়োজন) --------------------------------------
  // Arch portrait zoom-and-reveal
  gsap.fromTo(
    ".reception-img img",
    { scale: 1.3 },
    {
      scale: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".reception-img",
        start: "top bottom",
        end: "bottom 40%",
        scrub: true,
      },
    }
  );
  gsap.from(".reception-img", {
    clipPath: "inset(100% 0 0 0 round 999px 999px 10px 10px)",
    duration: 1.3 * T,
    ease: "power3.inOut",
    scrollTrigger: { trigger: ".reception-img", start: "top 80%", toggleActions: "play none none none" },
  });
  // Kalash + kula props slide in from their respective sides
  gsap.from(".reception-prop.l", {
    xPercent: -80,
    opacity: 0,
    rotation: -15 * K,
    duration: 1.1 * T,
    ease: "back.out(1.4)",
    scrollTrigger: { trigger: ".reception-img", start: "top 60%", toggleActions: "play none none none" },
  });
  gsap.from(".reception-prop.r", {
    xPercent: 80,
    opacity: 0,
    rotation: 15 * K,
    duration: 1.1 * T,
    ease: "back.out(1.4)",
    scrollTrigger: { trigger: ".reception-img", start: "top 60%", toggleActions: "play none none none" },
  });
  // Formal body text — word-by-word scrub reveal (like the letter paragraphs)
  const receptionBody = $(".reception-body");
  if (receptionBody) {
    gsap.from(splitWords(receptionBody), {
      opacity: 0.15,
      y: 14 * K,
      filter: "blur(2px)",
      stagger: 0.04,
      ease: "none",
      scrollTrigger: {
        trigger: receptionBody,
        start: "top 85%",
        end: "bottom 65%",
        scrub: 1,
      },
    });
  }
  // Signed-by line fades in with a soft scale after body is read
  gsap.from(".reception-signed", {
    opacity: 0,
    y: 20 * K,
    scale: 0.92,
    duration: 1 * T,
    ease: "power3.out",
    scrollTrigger: { trigger: ".reception-signed", start: "top 90%", toggleActions: "play none none none" },
  });
  // Date + venue meta blocks stagger up together
  gsap.from(".reception-meta > *", {
    opacity: 0,
    y: 24 * K,
    stagger: 0.14,
    duration: 0.9 * T,
    ease: "power3.out",
    scrollTrigger: { trigger: ".reception-meta", start: "top 88%", toggleActions: "play none none none" },
  });

  // -- pointer trail --------------------------------------------------
  if (opts.pointerTrailEnabled) {
    const trailColours = ["#c1121f", "#ee7f00", "#d4a04a", "#e8455a", "#ffd447"];
    let lastTrail = 0,
      live = 0;
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastTrail < (RM ? 120 : 45) || live > 24) return;
      lastTrail = now;
      live++;
      const p = document.createElement("span");
      p.className = "trail";
      p.style.background = trailColours[(Math.random() * trailColours.length) | 0];
      document.body.appendChild(p);
      gsap.set(p, {
        x: e.clientX - 5,
        y: e.clientY - 4,
        rotation: Math.random() * 360,
        scale: 0.6 + Math.random() * 0.7,
      });
      gsap.to(p, {
        x: "+=" + (Math.random() - 0.5) * 60 * K,
        y: "+=" + (40 + Math.random() * 60) * K,
        rotation: "+=" + (120 + Math.random() * 200),
        opacity: 0,
        duration: 1.1 + Math.random() * 0.6,
        ease: "power1.in",
        onComplete() {
          p.remove();
          live--;
        },
      });
    };
    addEventListener("pointermove", onMove, { passive: true });
    cleanups.push(() => removeEventListener("pointermove", onMove));
  }

  if (document.fonts)
    (document as any).fonts.ready.then(() => ScrollTrigger.refresh());
  const onLoad = () => ScrollTrigger.refresh();
  addEventListener("load", onLoad);
  cleanups.push(() => removeEventListener("load", onLoad));

  activeCleanup = () => {
    // Kill every ScrollTrigger this call registered (schedule pin, shutters,
    // parallax, knot stroke, route, arch reveal, title/eyebrow reveals…).
    ScrollTrigger.getAll().forEach((t) => t.kill());
    // Kill every tween (idle bob, seal pulse, alpona spin, countdown digits,
    // confetti, pointer trail petals, etc.).
    gsap.globalTimeline.clear();
    // Release observers, timers, and event listeners registered above.
    cleanups.forEach((fn) => fn());
    // Make sure the html scroll lock is released even if the envelope
    // never opened (user unmounts during dialog).
    html.classList.remove("locked");
    activeCleanup = null;
  };
  return activeCleanup;
}
