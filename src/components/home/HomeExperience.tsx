"use client";

import { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { Renderer, Camera, Transform, Program, Mesh, Plane } from "ogl";
import type { Project, Experience, Certificate, Profile } from "@/lib/contentful/types";
import { techStack, techCategories, categoryOrder } from "@/lib/data/techstack";

let registered = false;

type Totals = { projects: number; experiences: number; certificates: number };

type Props = {
  projects: Project[];
  experiences: Experience[];
  certificates: Certificate[];
  profile: Profile | null;
  totals: Totals;
};

function formatPeriod(exp?: Experience) {
  if (!exp) return "";
  const start = exp.startDate ? new Date(exp.startDate).getFullYear() : "";
  const end = exp.iscurrent ? "Present" : exp.endDate ? new Date(exp.endDate).getFullYear() : "";
  if (start && end) return `${start} — ${end}`;
  return String(start || end || "");
}

function initAtmosphere(canvas: HTMLCanvasElement, reduceMotion: boolean, isDark = false, lowPower = false) {
  const noop = { destroy: () => {}, setScroll: (_s: number, _v: number) => {}, setDark: (_d: boolean) => {} };
  if (reduceMotion) return noop;

  let renderer: Renderer;
  try {
    renderer = new Renderer({
      canvas,
      alpha: true,
      antialias: false,
      // Touch/small viewports: cap the backing store so the full-screen fbm
      // shader doesn't burn fill rate on mobile GPUs.
      // Normalized backing store: same cost and appearance on every browser/GPU.
      dpr: 1,
    });
  } catch {
    return noop;
  }

  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);
  const camera = new Camera(gl, { fov: 35 });
  camera.position.z = 5;
  const scene = new Transform();
  const geometry = new Plane(gl, { width: 2, height: 2 });

  const program = new Program(gl, {
    vertex: `
      attribute vec2 uv;
      attribute vec3 position;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragment: `
      precision highp float;
      varying vec2 vUv;
      uniform float uScroll;
      uniform float uVelocity;
      uniform vec2 uResolution;
      uniform float uDark;

      float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p = m * p;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        vec2 p = (uv - 0.5) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        float t = uScroll * 0.6;
        float vel = clamp(uVelocity * 0.015, -0.25, 0.25);
        float flow = fbm(p * 1.35 + vec2(t, uScroll * 0.35));
        float flow2 = fbm(p * 2.2 - vec2(t * 0.7, uScroll * 0.5 + flow * 0.6));
        float bands = sin((p.y + flow * 0.4 - uScroll * 0.25) * 3.14159 * 2.2 + t) * 0.5 + 0.5;
        float caustic = smoothstep(0.25, 0.95, flow * 0.65 + flow2 * 0.55 + bands * 0.25);
        float vign = smoothstep(1.25, 0.15, length(p) + vel * 0.2);

        float d = clamp(uDark, 0.0, 1.0);
        // Vermilion / washi / muted clay — exact palette hex / 255.
        vec3 baseL = vec3(245.0, 240.0, 230.0) / 255.0;  // #F5F0E6 background
        vec3 accentL = vec3(188.0, 71.0, 73.0) / 255.0;  // #BC4749 accent
        vec3 warmL = vec3(165.0, 138.0, 114.0) / 255.0;  // #A58A72 muted accent
        vec3 mist2L = vec3(237.0, 229.0, 217.0) / 255.0; // #EDE5D9 surface

        vec3 baseD = vec3(24.0, 24.0, 23.0) / 255.0;     // #181817 background
        vec3 accentD = vec3(214.0, 101.0, 90.0) / 255.0; // #D6655A accent
        vec3 warmD = vec3(179.0, 154.0, 125.0) / 255.0;  // #B39A7D muted accent
        vec3 mist2D = vec3(36.0, 36.0, 34.0) / 255.0;    // #242422 surface

        vec3 base = mix(baseL, baseD, d);
        vec3 accent = mix(accentL, accentD, d);
        vec3 warm = mix(warmL, warmD, d);
        vec3 mist = mix(base, mix(mist2L, mist2D, d), uv.y * 0.35);

        vec3 col = mist;
        float tint1 = mix(0.22, 0.16, d);
        float tint2 = mix(0.08, 0.1, d);
        col = mix(col, mix(base, accent, 0.2), caustic * tint1 * (0.7 + vign));
        col = mix(col, mix(base, warm, 0.2), flow2 * tint2 * (0.6 + (1.0 - uv.y)));
        col += (caustic - 0.5) * mix(0.03, 0.015, d);

        float grain = (hash(uv * uResolution) - 0.5) * 0.04;
        col += grain * 0.12;

        // Keep the GPU-dependent shader from tinting the page background:
        // a low, fixed alpha keeps the exact Zen cream identical in every browser.
        float alphaL = caustic * 0.07;
        float alphaD = caustic * 0.06;
        float alpha = mix(alphaL, alphaD, d);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    uniforms: {
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uResolution: { value: [1, 1] },
      uDark: { value: isDark ? 1 : 0 },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const mesh = new Mesh(gl, { geometry, program });
  mesh.setParent(scene);

  const target = { scroll: 0, velocity: 0, dark: isDark ? 1 : 0 };
  const current = { scroll: 0, velocity: 0, dark: isDark ? 1 : 0 };

  const setScroll = (s: number, v: number) => {
    target.scroll = s;
    target.velocity = v;
  };
  const setDark = (d: boolean) => {
    target.dark = d ? 1 : 0;
  };

  let resizeRaf = 0;
  const applyResize = () => {
    resizeRaf = 0;
    renderer.setSize(window.innerWidth, window.innerHeight);
    program.uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height];
  };
  const resize = () => {
    if (!resizeRaf) resizeRaf = requestAnimationFrame(applyResize);
  };
  applyResize();
  window.addEventListener('resize', resize, { passive: true });

  let raf = 0;
  let visible = true;
  let frame = 0;
  const startT = performance.now();
  const onVisibility = () => { visible = !document.hidden; };
  document.addEventListener("visibilitychange", onVisibility);

  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    // Full-screen fbm is fill-rate bound; ~24fps is visually identical for
    // this slow, near-invisible drift and keeps integrated GPUs smooth.
    const frameNow = performance.now();
    if (frameNow - (frame as number) < (lowPower ? 84 : 42)) return;
    (frame as number) = frameNow;
    const now = (frameNow - startT) / 1000;
    current.scroll += (target.scroll - current.scroll) * 0.08;
    current.velocity += (target.velocity - current.velocity) * 0.1;
    current.dark += (target.dark - current.dark) * 0.08;
    program.uniforms.uScroll.value = current.scroll;
    program.uniforms.uVelocity.value = current.velocity;
    program.uniforms.uDark.value = current.dark;
    renderer.render({ scene, camera });
  };
  raf = requestAnimationFrame(tick);

  return {
    setScroll,
    setDark,
    destroy: () => {
      cancelAnimationFrame(raf);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener('resize', resize);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}

export default function HomeExperience({ projects, experiences, certificates, profile, totals }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const atmosphereRef = useRef<ReturnType<typeof initAtmosphere> | null>(null);
  const { theme, resolvedTheme } = useTheme();



  const projectItems = useMemo(() => projects.slice(0, 2), [projects]);
  const certItems = useMemo(() => certificates.slice(0, 2), [certificates]);
  const current = experiences.find((e) => e.iscurrent) || experiences[0];
  const coreStack = useMemo(() => {
    const names = ["TypeScript", "PHP", "Next.js", "React", "Laravel", "Node.js", "PostgreSQL", "Git"];
    return names.map((n) => techStack.find((t) => t.name === n)).filter(Boolean) as typeof techStack;
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (!registered) {
      gsap.registerPlugin(ScrollTrigger, SplitText);
      // Touch viewports: ignore the small vertical resizes from the mobile
      // browser toolbar showing/hiding while scrolling. Recalculating every
      // trigger start/end on those resizes causes the visible "jump" even
      // though slightly stale trigger positions are the lesser evil.
      ScrollTrigger.config({ ignoreMobileResize: true });
      registered = true;
    }

    const isDarkNow = document.documentElement.classList.contains("dark");
    const lowPower = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const atmosphere = canvasRef.current
      ? initAtmosphere(canvasRef.current, window.matchMedia("(prefers-reduced-motion: reduce)").matches || lowPower, isDarkNow, lowPower)
      : { destroy: () => {}, setScroll: (_s: number, _v: number) => {}, setDark: (_d: boolean) => {} };
    atmosphereRef.current = atmosphere;

    let lenis: Lenis | null = null;
    let onLenisTick: ((time: number) => void) | null = null;
    let nativeCleanup: (() => void) | null = null;
    let ctx: gsap.Context | null = null;
    let splits: SplitText[] = [];
    let disposed = false;
    let settleTimer = 0;
    let refreshRaf = 0;
    // Mobile browser chrome (address bar) show/hide fires window "resize"
    // with an unchanged width. Coarse-pointer resizes are therefore only
    // honoured when the width actually changes (rotation / breakpoint
    // crossing); height-only toolbar resizes must not tear down/rebuild
    // the whole animation world mid-scroll. Fine-pointer (desktop) window
    // resizes keep the previous behaviour.
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    let lastWidth = window.innerWidth;

    const destroyScroll = () => {
      nativeCleanup?.();
      nativeCleanup = null;
      if (lenis) {
        if (onLenisTick) gsap.ticker.remove(onLenisTick);
        lenis.destroy();
        lenis = null;
        onLenisTick = null;
      }
    };

    // One self-contained animation world. It is rebuilt when webfonts finish
    // loading (SplitText measures line breaks with the font available at that
    // moment) and after a resize settles (stale line masks otherwise overflow).
    const build = () => {
      ctx?.revert();
      ctx = null;
      splits.forEach((s) => { try { s.revert(); } catch {} });
      splits = [];
      destroyScroll();

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const simplifyMotion = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
      // Desktop keeps the cinematic scrubbed choreography (numeric scrub =
      // catch-up smoothing in seconds; `true` would be a direct 1:1 link).
      // Mobile/coarse gets a different behaviour entirely (see below):
      // hero entrance and section reveals play on a *time* base once, so a
      // fast flick cannot compress them away, and no scroll-linked work
      // (parallax/clip-path) runs continuously on the main thread.
      const scrubReveal = 1;
      const scrubHero = 0.85;
      const scrubParallax = 1;

      // Lenis only on fine-pointer desktop; touch/small viewports scroll
      // natively so there is no inertia loop fighting the finger.
      if (!reduceMotion && !simplifyMotion) {
        lenis = new Lenis({ duration: 0.85, smoothWheel: true, syncTouch: false });
        lenis.on("scroll", ScrollTrigger.update);
        onLenisTick = (time: number) => lenis?.raf(time * 1000);
        gsap.ticker.add(onLenisTick);
        gsap.ticker.lagSmoothing(500, 33);
      } else if (!reduceMotion) {
        const syncNativeScroll = () => {
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          atmosphereRef.current?.setScroll(window.scrollY / maxScroll, 0);
        };
        syncNativeScroll();
        window.addEventListener("scroll", syncNativeScroll, { passive: true });
        nativeCleanup = () => window.removeEventListener("scroll", syncNativeScroll);
      }

      ctx = gsap.context(() => {
        const q = gsap.utils.selector(root);
        const setSkew = gsap.quickTo(q(".vel-skew"), "skewX", { duration: simplifyMotion ? 0.25 : 0.6, ease: "power3.out" });
        const setYShift = gsap.quickTo(q(".vel-shift"), "y", { duration: simplifyMotion ? 0.25 : 0.6, ease: "power3.out" });

        if (lenis) {
          lenis.on("scroll", (e: any) => {
            const v = e.velocity || 0;
            setSkew(gsap.utils.clamp(-4, 4, v / 120));
            setYShift(gsap.utils.clamp(-10, 10, v / 60));
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const progress = typeof e.progress === "number" ? e.progress : window.scrollY / maxScroll;
            atmosphereRef.current?.setScroll(progress, v);
          });
        }

        // Kinetic typography splits — scoped to this component only.
        root.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
          try {
            const type = el.dataset.split || "lines";
            const split = new SplitText(el, {
              type: type.includes("chars") ? "lines,words,chars" : type.includes("words") ? "lines,words" : "lines",
              linesClass: "line",
              wordsClass: "word",
              charsClass: "char",
              mask: "lines",
            });
            splits.push(split);
          } catch {
            // fallback: leave as-is
          }
        });

        if (reduceMotion) {
          gsap.set("[data-from], [data-split-scroll] .line, [data-split-scroll] .word, [data-hero-el], .reveal, .mask-panel, .hero-layer, .hero-title, .hero-meta, .hero-cta, .hero-side, .fx-line", { clearProps: "all", opacity: 1, x: 0, y: 0, scale: 1, filter: "none", clipPath: "inset(0% 0% 0% 0%)" });
        } else {
          // ===== PINNED HERO (signature, scrubbed) =====
          const hero = q(".hero-pin")[0] as HTMLElement | undefined;
          if (hero) {
            // "Empty first, story on scroll": the hero starts with no visible
            // headline at all. Scrolling drives the entire reveal (pinned,
            // scrubbed). CSS already hides these on the very first paint.
            const titleLines = q(".hero-title .line");
            const titleWords = q(".hero-title .word");
            // Make the container visible while its split children begin fully
            // hidden — so the words can be revealed by the scroll timeline.
            gsap.set(q(".hero-title"), { opacity: 1 });
            gsap.set(q(".hero-bg-wash"), { opacity: 0.08, scale: 1.18 });
            gsap.set(q(".hero-band-left"), { xPercent: -45, opacity: 0 });
            gsap.set(q(".hero-band-right"), { xPercent: 45, opacity: 0 });
            gsap.set(q(".hero-band-top"), { yPercent: -45, opacity: 0 });
            gsap.set(q(".hero-band-bottom"), { yPercent: 45, opacity: 0 });
            gsap.set(q(".hero-meta"), { y: -35, opacity: 0 });
            gsap.set(q(".hero-cta"), { y: 35, opacity: 0 });
            gsap.set(q(".hero-side"), { x: 90, opacity: 0, clipPath: "inset(0% 0% 0% 100% round 22px)" });
            gsap.set(q(".scroll-cue"), { opacity: 1, y: 0 });
            // Reveal via transform + opacity only. Animating `filter: blur()`
            // repaints the text every frame; yPercent/opacity/stagger keep the
            // same word-by-word reveal without the repaint cost.
            if (titleWords.length) {
              gsap.set(titleWords, { yPercent: 120, opacity: 0, ...(simplifyMotion ? {} : { filter: "blur(4px)" }) });
            } else if (titleLines.length) {
              gsap.set(titleLines, { yPercent: 110, opacity: 0, ...(simplifyMotion ? {} : { filter: "blur(10px)" }) });
            } else {
              gsap.set(q(".hero-title"), { y: 50, opacity: 0, ...(simplifyMotion ? {} : { filter: "blur(10px)" }) });
            }

            if (simplifyMotion) {
              // Mobile/coarse behaviour: the name is identity, so it must
              // never depend on traversing a scroll band (the mobile hero
              // band is only ~16svh — one normal flick blows past it).
              // Entrance plays on a time base on load; decorative bands sit
              // at their final state, so no scroll-linked JS work runs for
              // the hero at all. `hero-ready` is added immediately because
              // the CSS visibility gate would otherwise keep meta/CTA/side
              // hidden until scroll progress exists.
              hero.classList.add("hero-ready");
              gsap.set(q(".hero-band-left"), { xPercent: 0, opacity: 0.28 });
              gsap.set(q(".hero-band-right"), { xPercent: 0, opacity: 0.28 });
              gsap.set(q(".hero-band-top"), { yPercent: 0, opacity: 0.2 });
              gsap.set(q(".hero-band-bottom"), { yPercent: 0, opacity: 0.2 });
              gsap.to(q(".hero-bg-wash"), { opacity: 0.42, scale: 1.04, duration: 1.4, ease: "power2.out" });

              if (titleWords.length) {
                gsap.to(titleWords, { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.09, delay: 0.15, ease: "power3.out" });
              } else if (titleLines.length) {
                gsap.to(titleLines, { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.12, delay: 0.15, ease: "power3.out" });
              } else {
                gsap.to(q(".hero-title"), { y: 0, opacity: 1, duration: 0.85, delay: 0.15, ease: "power3.out" });
              }
              gsap.to(q(".hero-meta"), { y: 0, opacity: 1, duration: 0.7, delay: 0.55, ease: "power3.out" });
              gsap.to(q(".hero-side"), { x: 0, opacity: 1, clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 0.8, delay: 0.65, ease: "power3.out" });
              gsap.to(q(".hero-cta"), { y: 0, opacity: 1, duration: 0.7, delay: 0.85, ease: "power3.out" });
            } else {
              // Desktop behaviour: pinned scrubbed signature, but the title
              // (and all hero content) completes in roughly the first half
              // of the timeline so even a fast trackpad flick or PageDown
              // cannot skip the name entirely at 180svh.
              const syncInteractive = () => {
                const p = heroTl?.scrollTrigger?.progress ?? 0;
                hero.classList.toggle("hero-ready", p >= 0.08);
              };
              const heroTl = gsap.timeline({
                defaults: { ease: "none" },
                scrollTrigger: {
                  trigger: hero, start: "top top", end: "bottom bottom", scrub: scrubHero,
                  onUpdate: syncInteractive, onRefresh: syncInteractive,
                },
              });
              heroTl
                .to(q(".scroll-cue"), { opacity: 0, y: 14, duration: 0.08 }, 0.02)
                .to(q(".hero-bg-wash"), { opacity: 0.5, scale: 1, duration: 0.3 }, 0)
                .to(q(".hero-band-left"), { xPercent: 0, opacity: 0.32, duration: 0.28 }, 0.02)
                .to(q(".hero-band-right"), { xPercent: 0, opacity: 0.32, duration: 0.28 }, 0.05)
                .to(q(".hero-band-top"), { yPercent: 0, opacity: 0.24, duration: 0.28 }, 0.26)
                .to(q(".hero-band-bottom"), { yPercent: 0, opacity: 0.24, duration: 0.28 }, 0.3);

              if (titleWords.length) {
                heroTl.to(titleWords, { yPercent: 0, opacity: 1, filter: "blur(0px)", stagger: 0.02, duration: 0.28 }, 0.06);
              } else if (titleLines.length) {
                heroTl.to(titleLines, { yPercent: 0, opacity: 1, filter: "blur(0px)", stagger: 0.04, duration: 0.28 }, 0.06);
              } else {
                heroTl.to(q(".hero-title"), { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.28 }, 0.06);
              }
              heroTl
                .to(q(".hero-side"), { x: 0, opacity: 1, clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 0.26 }, 0.2)
                .to(q(".hero-meta"), { y: 0, opacity: 1, duration: 0.22 }, 0.22)
                .to(q(".hero-cta"), { y: 0, opacity: 1, duration: 0.2 }, 0.32)
                .to(q(".hero-bg-wash"), { scale: 1.08, opacity: 0.42, duration: 0.24 }, 0.62)
                .to(q(".hero-band-left"), { xPercent: -6, opacity: 0.24, duration: 0.22 }, 0.66)
                .to(q(".hero-band-right"), { xPercent: 6, opacity: 0.24, duration: 0.22 }, 0.7)
                .to(q(".hero-stage-inner"), { yPercent: -10, scale: 0.982, opacity: 0.88, duration: 0.28 }, 0.74)
                .to(q(".hero-band-top"), { yPercent: -8, opacity: 0.14, duration: 0.2 }, 0.8)
                .to(q(".hero-band-bottom"), { yPercent: 8, opacity: 0.14, duration: 0.2 }, 0.84);
            }
          }
          // ===== Parallax depth (scrubbed, desktop only) =====
          // On mobile every parallax element is continuous scroll-linked
          // main-thread work moving against momentum scrolling — a direct
          // source of the shaky feel. Skip it entirely on coarse/small.
          const parallaxEls = simplifyMotion ? [] as HTMLElement[] : Array.from(root.querySelectorAll<HTMLElement>("[data-parallax]"));
          parallaxEls.forEach((el) => {
            // Shorter travel on touch/small screens keeps elements inside their
            // sections instead of drifting off-screen at narrow widths.
            const y = parseFloat(el.dataset.parallax || "40");
            gsap.fromTo(
              el,
              { y: -y },
              {
                y,
                ease: "none",
                scrollTrigger: {
                  trigger: el.closest("section, .hero-pin") || el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: scrubParallax,
                },
              }
            );
          });

          // ===== Flowing reveals with direction (+ clip/mask on desktop) =====
          // Desktop: scrubbed over a wide band. Mobile/coarse: play once on
          // a time base (transform + opacity only, shorter travel, no
          // clip-path paint) so a fast flick cannot compress the reveal
          // away and no continuous scroll-linked work runs.
          root.querySelectorAll<HTMLElement>("[data-from]").forEach((el) => {
            const dir = el.dataset.from || "bottom";
            const clip = simplifyMotion ? "" : el.dataset.clip || "";
            const from: gsap.TweenVars = { opacity: 0 };
            if (dir === "left") { from.x = simplifyMotion ? -40 : -90; from.y = 0; }
            else if (dir === "right") { from.x = simplifyMotion ? 40 : 90; from.y = 0; }
            else if (dir === "top") { from.x = 0; from.y = simplifyMotion ? -36 : -70; }
            else if (dir === "bottom") { from.x = 0; from.y = simplifyMotion ? 36 : 70; }
            else if (dir === "scale") { from.scale = simplifyMotion ? 0.96 : 0.92; from.y = simplifyMotion ? 16 : 30; }

            if (clip === "left") from.clipPath = "inset(0% 100% 0% 0% round 22px)";
            else if (clip === "right") from.clipPath = "inset(0% 0% 0% 100% round 22px)";
            else if (clip === "top") from.clipPath = "inset(0% 0% 100% 0% round 22px)";
            else if (clip === "bottom") from.clipPath = "inset(100% 0% 0% 0% round 22px)";
            else if (clip === "center") from.clipPath = "inset(18% 18% 18% 18% round 22px)";

            const triggerEl = el.dataset.trigger ? (root.querySelector(el.dataset.trigger) as HTMLElement) || el : el;

            if (simplifyMotion) {
              gsap.fromTo(el, from, {
                opacity: 1, x: 0, y: 0, scale: 1,
                duration: 0.85, ease: "power3.out",
                scrollTrigger: {
                  trigger: triggerEl,
                  start: el.dataset.start || "top 92%",
                  toggleActions: "play none none none",
                  once: true,
                },
              });
              return;
            }

            const to: gsap.TweenVars = {
              opacity: 1, x: 0, y: 0, scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: triggerEl,
                start: el.dataset.start || "top 100%",
                end: el.dataset.end || "top 20%",
                scrub: scrubReveal,
              },
            };
            if (clip) to.clipPath = "inset(0% 0% 0% 0% round 22px)";

            gsap.fromTo(el, from, to);
          });

          // Section headings / fx lines (mobile: play once on a time base)
          root.querySelectorAll<HTMLElement>(".fx-line").forEach((el) => {
            if (simplifyMotion) {
              gsap.fromTo(el, { scaleX: 0, opacity: 0.2 }, {
                scaleX: 1, opacity: 1, duration: 0.9, ease: "power3.out",
                scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none none", once: true },
              });
            } else {
              gsap.fromTo(el, { scaleX: 0, opacity: 0.2 }, { scaleX: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 100%", end: "top 35%", scrub: scrubReveal } });
            }
          });

          // Kinetic split lines in flowing sections (hero handled above)
          root.querySelectorAll<HTMLElement>("[data-split-scroll]").forEach((el) => {
            if (el.closest(".hero-pin")) return;
            const lines = el.querySelectorAll<HTMLElement>(".line, .word");
            if (!lines.length) return;
            if (simplifyMotion) {
              gsap.fromTo(lines, { yPercent: 110, opacity: 0 }, {
                yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "power3.out",
                scrollTrigger: { trigger: el, start: el.dataset.start || "top 92%", toggleActions: "play none none none", once: true },
              });
            } else {
              gsap.fromTo(lines, { yPercent: 110, opacity: 0 }, {
                yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "none",
                scrollTrigger: { trigger: el, start: el.dataset.start || "top 100%", end: el.dataset.end || "top 25%", scrub: scrubReveal },
              });
            }
          });
        }
      }, root);

      ScrollTrigger.refresh();
    };

    // Build exactly once. SplitText must measure with the final font, so wait
    // for fonts.ready (with a short fallback) rather than building twice and
    // causing a long task right as the user starts scrolling the hero.
    let built = false;
    let fontFallback = 0;
    const buildOnce = () => {
      if (!disposed && !built) {
        built = true;
        build();
      }
    };
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) {
      fonts.ready.then(buildOnce).catch(buildOnce);
      fontFallback = window.setTimeout(buildOnce, 400);
    } else {
      buildOnce();
    }

    const onResize = () => {
      if (disposed) return;
      // Ignore mobile toolbar show/hide: coarse-pointer resizes with an
      // unchanged width are height-only chrome changes, not layout changes.
      // Rebuilding the animation world for those is what caused mid-scroll
      // jumps/flicker on phones. Desktop resizes are unaffected.
      if (coarsePointer && window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      // Cheap, throttled refresh while the viewport is changing...
      if (!refreshRaf) {
        refreshRaf = requestAnimationFrame(() => {
          refreshRaf = 0;
          ScrollTrigger.refresh();
        });
      }
      // ...then one full rebuild (new line splits) after resizing settles.
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => { if (!disposed) build(); }, 180);
    };
    window.addEventListener("resize", onResize, { passive: true });
    const onLoad = () => { if (!disposed) ScrollTrigger.refresh(); };
    window.addEventListener("load", onLoad);

    return () => {
      disposed = true;
      clearTimeout(settleTimer);
      clearTimeout(fontFallback);
      if (refreshRaf) cancelAnimationFrame(refreshRaf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      ctx?.revert();
      splits.forEach((s) => { try { s.revert(); } catch {} });
      destroyScroll();
      atmosphere.destroy();
      atmosphereRef.current = null;
    };
  }, []);

  useEffect(() => {
    atmosphereRef.current?.setDark((resolvedTheme || theme) === "dark");
  }, [resolvedTheme, theme]);

  return (
    <div ref={rootRef} className="site-shell text-[var(--foreground)]">
      <canvas ref={canvasRef} className="atmo-canvas" aria-hidden="true" />

      <div id="top" aria-hidden="true" />

      {/* ===== HERO / APERTURE (pinned signature) ===== */}
      <section className="hero-pin z-[1]" aria-label="Opening">
        <div className="hero-sticky">
          <div className="hero-stage-inner relative w-full">
            <div className="hero-bg-wash absolute inset-[-10%] opacity-[0.12]" aria-hidden="true"
              style={{ background: "radial-gradient(60% 50% at 70% 35%, color-mix(in srgb, var(--background) 55%, transparent), transparent 70%), radial-gradient(40% 40% at 20% 70%, color-mix(in srgb, var(--background) 45%, transparent), transparent 70%)" }} />
            <div className="hero-band-left absolute left-[-5%] top-[10%] h-[50vh] w-[22vw] rounded-full" aria-hidden="true"
              style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--background) 40%, transparent), transparent)" }} />
            <div className="hero-band-right absolute right-[-4%] bottom-[8%] h-[46vh] w-[20vw] rounded-full" aria-hidden="true"
              style={{ background: "linear-gradient(0deg, color-mix(in srgb, var(--background) 35%, transparent), transparent)" }} />
            <div className="hero-band-top absolute left-[20%] top-[-8%] h-[22vh] w-[40vw] rounded-full" aria-hidden="true"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--background) 30%, transparent), transparent 70%)" }} />
            <div className="hero-band-bottom absolute right-[18%] bottom-[-10%] h-[24vh] w-[36vw] rounded-full" aria-hidden="true"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--background) 40%, transparent), transparent 70%)" }} />

            <div className="container relative h-full flex items-start pt-6 pb-16 sm:pt-12 sm:pb-28 lg:items-center lg:py-0">
              <div className="grid grid-cols-12 gap-5 sm:gap-6 lg:gap-10 items-start lg:items-end w-full">
                <div className="col-span-12 min-w-0 lg:col-span-7">
                  <h1 className="hero-title display vel-skew text-[clamp(2.45rem,10.5vw,8.5rem)] leading-[0.94] sm:leading-[0.96] mt-0 sm:mt-2 lg:mt-20" data-split="words">
                    Gabriel Nathanael Purba
                  </h1>

                  <div className="hero-meta mt-4 sm:mt-6 max-w-xl">
                    <p className="text-[clamp(1rem,1.5vw,1.35rem)] leading-relaxed text-[var(--foreground-muted)]">
                      Software engineer building <span className="accent-word font-medium">thoughtful digital products</span> —
                      from clear interfaces to reliable systems, including AI-powered experiences.
                    </p>
                    <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-[var(--foreground-muted)]">
                      <span className="beat-index">Curious who?</span>
                      <Link href="/about" className="explore-link">
                        Meet the person <span className="explore-arrow" aria-hidden="true">↗</span>
                      </Link>
                    </p>
                  </div>

                  <div className="hero-cta mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
                    <Link href="#work" className="btn btn-primary w-full sm:w-auto justify-center">Explore the work</Link>
                    <Link href="/contact" className="btn btn-ghost w-full sm:w-auto justify-center">Start a conversation</Link>
                  </div>
                </div>

                <div className="col-span-12 min-w-0 lg:col-span-5 lg:pb-4">
                  <div className="hero-side glass p-4 sm:p-6 lg:p-7 vel-shift">
                    <p className="kicker mb-2 sm:mb-3 text-[var(--accent-strong)]">Now</p>
                    <p className="display text-[clamp(1.45rem,5.2vw,2.5rem)] leading-[1.05]">
                      {current?.position || "Software Engineer"}
                    </p>
                    <p className="mt-1.5 sm:mt-2 text-sm sm:text-base text-[var(--foreground-muted)]">
                      {current ? `${current.company}${current.location ? ` — ${current.location}` : ""}` : "Building digital products end to end"}
                    </p>
                    {current ? <p className="mt-1 text-xs sm:text-sm text-[var(--foreground-muted)]">{formatPeriod(current)}</p> : null}
                    <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs sm:text-sm">
                      <span className="beat-index">The path so far</span>
                      <Link href="/experience" className="explore-link">
                        Follow the roles <span className="explore-arrow" aria-hidden="true">↗</span>
                      </Link>
                    </div>
                    <div className="mt-4 sm:mt-5">
                      <div className="rounded-xl border border-[var(--border)] bg-[color-mix(in srgb, var(--surface) 45%, transparent)] p-3 sm:p-4">
                        <p className="text-xs text-[var(--foreground-muted)] mb-2.5 sm:mb-3">Core stack</p>
                        <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
                          {coreStack.map((tech) => {
                            const Icon = tech.icon;
                            return (
                              <div key={tech.name} className="flex flex-col items-center gap-1 sm:gap-1.5 text-center min-w-0">
                                <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                                  <Icon className="h-3.5 w-3.5 sm:h-[18px] sm:w-[18px] text-[var(--foreground)]" />
                                </span>
                                <span className="text-[9px] sm:text-[11px] leading-tight text-[var(--foreground-muted)] break-words w-full">{tech.name}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>


            </div>

            <a href="#work" aria-label="Scroll to featured work" className="scroll-cue absolute bottom-5 sm:bottom-8 left-1/2 -translate-x-1/2 z-[5] flex flex-col items-center gap-1.5 text-[var(--foreground-muted)]">
              <span className="text-[0.7rem] sm:text-xs uppercase tracking-[0.22em] font-medium">Scroll down</span>
              <span className="scroll-cue-chevrons" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* ===== WORK (flowing, scrubbed) ===== */}
      <section id="work" className="scene scene-flow z-[1]" aria-label="Featured builds">
        <div className="container">
          <div className="grid grid-cols-12 gap-6 lg:gap-10 items-end mb-12 lg:mb-16">
            <div className="col-span-12 lg:col-span-7" data-from="left">
              <h2 className="display vel-skew text-[clamp(2.4rem,5.6vw,5rem)] leading-[0.96]" data-split="words" data-split-scroll>
                Projects brought into focus.
              </h2>
              <div className="fx-line mt-6 max-w-md" />
            </div>
            <p className="col-span-12 lg:col-span-5 text-[var(--foreground-muted)] max-w-md lg:justify-self-end text-base sm:text-lg" data-from="right">
              A selection of <span className="accent-word">work and personal projects</span>, presented in detail.{" "}
              <Link href="/project" className="explore-link">
                See every project <span className="explore-arrow" aria-hidden="true">↗</span>
              </Link>
            </p>
          </div>

          <div className="space-y-14 lg:space-y-24">
            {projectItems.map((project, i) => {
              const reverse = i % 2 === 1;
              return (
                <article key={project.id} className="frame-grid grid-cols-12" style={{ display: "grid" }}>
                  <div
                    className={`col-span-12 lg:col-span-7 ${reverse ? "lg:order-2" : ""}`}
                    data-from={reverse ? "right" : "left"}
                    data-clip={reverse ? "right" : "left"}
                  >
                    <div className="media-frame media-cover aspect-[16/10]" data-parallax={reverse ? "18" : "-18"}>
                      {project.image ? (
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          sizes="(min-width: 1024px) 58vw, 100vw"
                          className="object-cover"
                          priority={i < 2}
                          loading={i < 2 ? "eager" : undefined}
                          fetchPriority={i < 2 ? "high" : "auto"}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-[var(--foreground-muted)]">Project image</div>
                      )}
                    </div>
                  </div>
                  <div
                    className={`col-span-12 lg:col-span-5 ${reverse ? "lg:order-1" : ""}`}
                    data-from={reverse ? "left" : "right"}
                  >
                    <div className="meta-row mb-4">
                      {project.year ? <span className="tag">{project.year}</span> : null}
                      {project.projectType ? <span className="tag">{project.projectType}</span> : null}
                    </div>
                    <h3 className="display vel-skew text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] mb-4">{project.title}</h3>
                    <p className="text-[var(--foreground-muted)] leading-relaxed text-base sm:text-lg mb-5">{project.description}</p>
                    {project.tags?.length ? (
                      <div className="mb-7">
                        <p className="kicker mb-2 !text-[0.68rem] !tracking-[0.16em] text-[var(--accent-strong)]">Tech stack</p>
                        <div className="flex flex-wrap gap-2">
                          {project.tags.slice(0, 6).map((tag) => (
                            <span key={tag} className="tag">{tag}</span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    <div className="flex flex-wrap gap-5 font-semibold">
                      {project.demoUrl ? <a className="link-inline" href={project.demoUrl} target="_blank" rel="noreferrer">Live demo</a> : null}
                      {project.githubUrl ? <a className="link-inline" href={project.githubUrl} target="_blank" rel="noreferrer">Source code</a> : null}
                    </div>
                  </div>
                </article>
              );
            })}
                      </div>
        </div>
      </section>

      {/* ===== CREDENTIALS (flowing, masked proof) ===== */}
      <section id="credentials" className="scene scene-flow overflow-hidden z-[1]" aria-label="Verified learning">
        <div className="container relative">
          <div className="absolute right-[-6%] top-[5%] h-[38vh] w-[28vw] rounded-full blur-3xl" aria-hidden="true" data-parallax="26"
            style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--background) 30%, transparent), transparent 70%)" }} />
          <div className="grid grid-cols-12 gap-6 lg:gap-10 items-end mb-12 lg:mb-16 relative">
            <div className="col-span-12 lg:col-span-6" data-from="left">
              <h2 className="display vel-skew text-[clamp(2.2rem,4.8vw,4.4rem)] leading-[0.96]" data-split="words" data-split-scroll>
                Verified learning, in frame.
              </h2>
              <div className="fx-line mt-6 max-w-sm" />
            </div>
            <p className="col-span-12 lg:col-span-6 text-[var(--foreground-muted)] max-w-xl lg:justify-self-end text-base sm:text-lg" data-from="top">
              Selected certificates presented as proof of <span className="accent-word">continuous growth</span>.{" "}
              <Link href="/certificates" className="explore-link">
                Inspect the full record <span className="explore-arrow" aria-hidden="true">↗</span>
              </Link>
            </p>
          </div>

          <div className={`grid grid-cols-12 gap-6 ${certItems.length === 1 ? "" : "lg:gap-8"} relative`}>
            {certItems.map((cert, i) => (
              <article
                key={cert.id}
                className={`col-span-12 ${certItems.length === 1 ? "lg:col-span-10 lg:col-start-2" : "lg:col-span-6"}`}
                data-from={i % 2 === 0 ? "bottom" : "top"}
                data-clip={i % 2 === 0 ? "bottom" : "top"}
              >
                <div className="glass overflow-hidden h-full" data-parallax={i % 2 === 0 ? "-12" : "12"}>
                  <div className={`grid h-full ${certItems.length === 1 ? "lg:grid-cols-[1.35fr_1fr]" : "grid-cols-1"}`}>
                    <div className="media-frame rounded-none border-0 border-b lg:border-b-0 lg:border-r border-[var(--border)] aspect-[16/10] p-4 sm:p-6 lg:p-7 shadow-none">
                      {cert.image ? (
                        <Image
                          src={cert.image}
                          alt={cert.title}
                          fill
                          sizes="(min-width: 1024px) 50vw, 100vw"
                          className="object-contain p-4 sm:p-6 lg:p-7"
                          priority={i === 0}
                          loading={i === 0 ? "eager" : undefined}
                          fetchPriority={i === 0 ? "high" : "auto"}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-[var(--foreground-muted)]">Certificate image</div>
                      )}
                    </div>
                    <div className="p-6 sm:p-7 lg:p-8 flex flex-col justify-center">
                      <p className="kicker mb-3">{cert.issuer} — {cert.year}</p>
                      <h3 className="display text-[clamp(1.6rem,2.4vw,2.3rem)] leading-[1.02]">{cert.title}</h3>
                    </div>
                  </div>
                </div>
              </article>
            ))}
                      </div>
        </div>
      </section>

      {/* ===== STACK (tools & technologies) ===== */}
      <section id="stack" className="scene scene-flow z-[1]" aria-label="Tech stack">
        <div className="container">
          <div className="grid grid-cols-12 gap-6 lg:gap-10 items-end mb-10 lg:mb-14">
            <div className="col-span-12 lg:col-span-7" data-from="left">
              <p className="kicker mb-3 text-[var(--accent-strong)]">In practice</p>
              <h2 className="display vel-skew text-[clamp(2.2rem,4.8vw,4.4rem)] leading-[0.96]" data-split="words" data-split-scroll>
                Tools & technologies I build with.
              </h2>
              <div className="fx-line mt-6 max-w-sm" />
            </div>
            <p className="col-span-12 lg:col-span-5 text-[var(--foreground-muted)] max-w-md lg:justify-self-end text-base sm:text-lg" data-from="right">
              Languages, frameworks, and tools I use across the stack to <span className="accent-word">ship reliable products</span>.
            </p>
          </div>

          <div className="space-y-8 lg:space-y-10">
            {categoryOrder.map((cat, idx) => {
              const items = techStack.filter((t) => t.category === cat);
              if (!items.length) return null;
              const from = (["left", "right", "left", "right", "left"] as const)[idx % 5];
              return (
                <div key={cat} className="grid grid-cols-12 gap-4 lg:gap-6 items-start" data-from={from}>
                  <div className="col-span-12 md:col-span-3 lg:col-span-2 pt-2">
                    <p className="kicker">{techCategories[cat]}</p>
                  </div>
                  <div className="col-span-12 md:col-span-9 lg:col-span-10">
                    <div className="flex flex-wrap gap-2.5 sm:gap-3">
                      {items.map((tech) => {
                        const Icon = tech.icon;
                        return (
                          <div
                            key={tech.name}
                            className="group inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[color-mix(in srgb, var(--background) 60%, transparent)] px-3.5 py-2 sm:px-4 sm:py-2.5 transition-transform duration-300 ease-out hover:-translate-y-1"
                          >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--foreground)]">
                              <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </span>
                            <span className="text-sm sm:text-[0.95rem] font-medium text-[var(--foreground)]">{tech.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== PROFILE & CLOSE (resolve) ===== */}
      <section id="close" className="scene scene-flow z-[1]" aria-label="Contact and close">
        <div className="container">
          <div className="glass relative overflow-hidden p-7 sm:p-10 lg:p-14">
            <div className="absolute -right-[8%] -top-[20%] h-[38vh] w-[30vw] rounded-full blur-3xl" aria-hidden="true"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--background) 30%, transparent), transparent 70%)" }} />
            <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10 items-end">
              <div className="col-span-1 lg:col-span-7 min-w-0">
                <h2 className="display vel-skew text-[clamp(2rem,7.5vw,5.4rem)] leading-[0.94] mb-5 break-words">
                  Let&apos;s build something clear and enduring.
                </h2>
                <p className="text-[var(--foreground-muted)] max-w-xl text-base sm:text-lg leading-relaxed mb-8">
                  I&apos;m available for opportunities and collaborations. If you need someone to design, build, and ship
                  thoughtful digital products end to end, I&apos;d love to hear from you.
                </p>
                <div className="flex flex-wrap gap-3 w-full">
                  <Link href="/contact" className="btn btn-primary">Start a conversation</Link>
                  {profile?.resume ? <a href={profile.resume} target="_blank" rel="noreferrer" className="btn btn-ghost">View resume</a> : null}
                  <Link href="/about" className="explore-pill">More about me <span className="explore-arrow" aria-hidden="true">↗</span></Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

