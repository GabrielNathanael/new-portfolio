"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

function initAtmosphere(canvas: HTMLCanvasElement, reduceMotion: boolean, isDark = false) {
  const noop = { destroy: () => {}, setScroll: (_s: number, _v: number) => {}, setDark: (_d: boolean) => {} };
  if (reduceMotion) return noop;

  let renderer: Renderer;
  try {
    renderer = new Renderer({
      canvas,
      alpha: true,
      antialias: false,
      dpr: Math.min(window.devicePixelRatio || 1, 1.75),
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
      uniform float uTime;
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
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = m * p;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        vec2 p = (uv - 0.5) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        float t = uTime * 0.06;
        float vel = clamp(uVelocity * 0.015, -0.25, 0.25);
        float flow = fbm(p * 1.35 + vec2(t, uScroll * 0.35));
        float flow2 = fbm(p * 2.2 - vec2(t * 0.7, uScroll * 0.5 + flow * 0.6));
        float bands = sin((p.y + flow * 0.4 - uScroll * 0.25) * 3.14159 * 2.2 + t) * 0.5 + 0.5;
        float caustic = smoothstep(0.25, 0.95, flow * 0.65 + flow2 * 0.55 + bands * 0.25);
        float vign = smoothstep(1.25, 0.15, length(p) + vel * 0.2);

        float d = clamp(uDark, 0.0, 1.0);
        vec3 baseL = vec3(0.953, 0.961, 0.969);
        vec3 tealL = vec3(0.0, 0.478, 0.541);
        vec3 warmL = vec3(0.541, 0.416, 0.247);
        vec3 mist2L = vec3(0.906, 0.922, 0.941);

        vec3 baseD = vec3(0.039, 0.047, 0.059);
        vec3 tealD = vec3(0.22, 0.85, 0.89);
        vec3 warmD = vec3(0.831, 0.635, 0.353);
        vec3 mist2D = vec3(0.055, 0.067, 0.082);

        vec3 base = mix(baseL, baseD, d);
        vec3 teal = mix(tealL, tealD, d);
        vec3 warm = mix(warmL, warmD, d);
        vec3 mist = mix(base, mix(mist2L, mist2D, d), uv.y * 0.35);

        vec3 col = mist;
        float tint1 = mix(0.22, 0.16, d);
        float tint2 = mix(0.08, 0.1, d);
        col = mix(col, mix(base, teal, 0.22), caustic * tint1 * (0.7 + vign));
        col = mix(col, mix(base, warm, 0.2), flow2 * tint2 * (0.6 + (1.0 - uv.y)));
        col += (caustic - 0.5) * mix(0.03, 0.015, d);

        float grain = (hash(uv * uResolution + uTime) - 0.5) * 0.04;
        col += grain * 0.12;

        float alphaL = clamp(0.55 + caustic * 0.18, 0.0, 0.85);
        float alphaD = clamp(0.35 + caustic * 0.22, 0.0, 0.7);
        float alpha = mix(alphaL, alphaD, d);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    uniforms: {
      uTime: { value: 0 },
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

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    program.uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height];
  };
  resize();
  window.addEventListener('resize', resize);

  let raf = 0;
  const startT = performance.now();
  const tick = () => {
    const now = (performance.now() - startT) / 1000;
    current.scroll += (target.scroll - current.scroll) * 0.08;
    current.velocity += (target.velocity - current.velocity) * 0.1;
    current.dark += (target.dark - current.dark) * 0.08;
    program.uniforms.uTime.value = now;
    program.uniforms.uScroll.value = current.scroll;
    program.uniforms.uVelocity.value = current.velocity;
    program.uniforms.uDark.value = current.dark;
    renderer.render({ scene, camera });
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    setScroll,
    setDark,
    destroy: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    },
  };
}

export default function HomeExperience({ projects, experiences, certificates, profile, totals }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeBtnRef = useRef<HTMLButtonElement>(null);
  const mobileThemeBtnRef = useRef<HTMLButtonElement>(null);
  const atmosphereRef = useRef<ReturnType<typeof initAtmosphere> | null>(null);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [railOpen, setRailOpen] = useState(false);
  const navIconCls = "w-[18px] h-[18px]";
  const homeIcon = <svg className={navIconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 3 10v10h6v-6h6v6h6V10L12 3Z"/></svg>;
  const navLinks = [
    { href: "/project", label: "Project", icon: <svg className={navIconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2 2 7l10 5 10-5-10-5Z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/></svg> },
    { href: "/experience", label: "Experience", icon: <svg className={navIconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg> },
    { href: "/certificates", label: "Certificates", icon: <svg className={navIconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.4 6 .9-4.35 4.2 1.03 6L12 16.8l-5.38 2.8 1.03-6L3.3 9.3l6-.9L12 3Z"/></svg> },
    { href: "/about", label: "About", icon: <svg className={navIconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.25"/><path d="M5 19.5c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5"/></svg> },
    { href: "/contact", label: "Contact", icon: <svg className={navIconCls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 3 9.5 14.5"/><path d="M21 3 14.5 21l-5-6.5L3 9.5 21 3Z"/></svg> },
  ];

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      if (window.innerWidth >= 768 && railOpen) {
        root.style.setProperty("--nav-rail-width", "14rem");
      } else {
        root.style.removeProperty("--nav-rail-width");
      }
    };
    apply();
    window.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      root.style.removeProperty("--nav-rail-width");
    };
  }, [railOpen]);

  useEffect(() => {
    if (!railOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRailOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [railOpen]);

  const toggleTheme = useCallback(async (ref?: React.RefObject<HTMLButtonElement | null>) => {
    const next = (resolvedTheme || theme) === "dark" ? "light" : "dark";
    const origin = (ref?.current ?? themeBtnRef.current);
    if (!document.startViewTransition || !origin) {
      setTheme(next);
      return;
    }
    const { top, left, width, height } = origin.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const transition = document.startViewTransition(() => {
      setTheme(next);
    });
    await transition.ready;
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 500,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  }, [resolvedTheme, theme, setTheme]);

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

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const isMobileViewport = window.innerWidth < 768;
    const simplifyMotion = isCoarsePointer || isMobileViewport;
    const scrubReveal = simplifyMotion ? 0.2 : 1;
    const scrubHero = simplifyMotion ? 0.25 : 1.1;
    const scrubParallax = simplifyMotion ? 0.12 : true;

    if (!registered) {
      gsap.registerPlugin(ScrollTrigger, SplitText);
      registered = true;
    }

    let lenis: Lenis | null = null;
    let nativeScrollCleanup: (() => void) | null = null;
    const isDarkNow = document.documentElement.classList.contains("dark");
    const atmosphere = canvasRef.current
      ? initAtmosphere(canvasRef.current, reduceMotion, isDarkNow)
      : { destroy: () => {}, setScroll: (_s: number, _v: number) => {}, setDark: (_d: boolean) => {} };
    atmosphereRef.current = atmosphere;
    const splits: SplitText[] = [];

    if (!reduceMotion && !simplifyMotion) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false });
      lenis.on("scroll", ScrollTrigger.update);
      const onTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
      (lenis as any).__onTick = onTick;
    } else if (!reduceMotion) {
      const syncNativeScroll = () => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        atmosphereRef.current?.setScroll(window.scrollY / maxScroll, 0);
      };
      syncNativeScroll();
      window.addEventListener("scroll", syncNativeScroll, { passive: true });
      nativeScrollCleanup = () => window.removeEventListener("scroll", syncNativeScroll);
    }

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const setSkew = gsap.quickTo(q(".vel-skew"), "skewX", { duration: simplifyMotion ? 0.25 : 0.6, ease: "power3.out" });
      const setYShift = gsap.quickTo(q(".vel-shift"), "y", { duration: simplifyMotion ? 0.25 : 0.6, ease: "power3.out" });

      if (lenis) {
        lenis.on("scroll", (e: any) => {
          const v = e.velocity || 0;
          const skew = gsap.utils.clamp(-4, 4, v / 120);
          const shift = gsap.utils.clamp(-10, 10, v / 60);
          setSkew(skew);
          setYShift(shift);
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const progress = typeof e.progress === "number" ? e.progress : window.scrollY / maxScroll;
          atmosphereRef.current?.setScroll(progress, v);
        });
      }

      // Kinetic typography splits
      const splitTargets = gsap.utils.toArray<HTMLElement>("[data-split]");
      splitTargets.forEach((el) => {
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
        gsap.set("[data-from], .reveal, .mask-panel, .hero-layer, .fx-line", { clearProps: "all", opacity: 1, x: 0, y: 0, scale: 1, filter: "none", clipPath: "inset(0% 0% 0% 0%)" });
      } else {
        // ===== PINNED HERO (signature, scrubbed) =====
        const hero = q(".hero-pin")[0] as HTMLElement | undefined;
        if (hero) {
          const heroTl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom bottom",
              scrub: scrubHero,
            },
          });

          // initial state: empty/waiting for scroll (reveals on scroll)
          gsap.set(q(".hero-bg-wash"), { opacity: 0.08, scale: 1.18 });
          gsap.set(q(".hero-band-left"), { xPercent: -45, opacity: 0 });
          gsap.set(q(".hero-band-right"), { xPercent: 45, opacity: 0 });
          gsap.set(q(".hero-band-top"), { yPercent: -45, opacity: 0 });
          gsap.set(q(".hero-band-bottom"), { yPercent: 45, opacity: 0 });
          gsap.set(q(".hero-meta"), { y: -35, opacity: 0 });
          gsap.set(q(".hero-cta"), { y: 35, opacity: 0 });
          gsap.set(q(".hero-side"), { x: 90, opacity: 0, clipPath: "inset(0% 0% 0% 100% round 22px)" });
          gsap.set(q(".hero-kicker"), { y: -24, opacity: 0 });
          gsap.set(q(".scroll-cue"), { opacity: 1, y: 0 });
          gsap.set(q(".site-nav-rail"), { opacity: 0, x: -20 });

          const titleLines = q(".hero-title .line");
          const titleWords = q(".hero-title .word");
          if (titleWords.length) {
            gsap.set(titleWords, { yPercent: 120, opacity: 0, filter: "blur(10px)" });
          } else if (titleLines.length) {
            gsap.set(titleLines, { yPercent: 110, opacity: 0, filter: "blur(10px)" });
          } else {
            gsap.set(q(".hero-title"), { y: 50, opacity: 0, filter: "blur(10px)" });
          }

          // scroll-scrubbed reveal: comes into view on scroll, then drifts/transitions
          heroTl
            .to(q(".scroll-cue"), { opacity: 0, y: 14, duration: 0.12 }, 0.08)
            .to(q(".site-nav-rail"), { opacity: 1, x: 0, duration: 0.2 }, 0.06)
            .to(q(".hero-bg-wash"), { opacity: 0.72, scale: 1, duration: 0.35 }, 0)
            .to(q(".hero-band-left"), { xPercent: 0, opacity: 0.5, duration: 0.28 }, 0.02)
            .to(q(".hero-band-right"), { xPercent: 0, opacity: 0.5, duration: 0.28 }, 0.04)
            .to(q(".hero-band-top"), { yPercent: 0, opacity: 0.38, duration: 0.26 }, 0.03)
            .to(q(".hero-band-bottom"), { yPercent: 0, opacity: 0.38, duration: 0.26 }, 0.05)
            .to(q(".hero-kicker"), { y: 0, opacity: 1, duration: 0.18 }, 0.1);

          if (titleWords.length) {
            heroTl.to(titleWords, { yPercent: 0, opacity: 1, filter: "blur(0px)", stagger: 0.015, duration: 0.35 }, 0.1);
          } else if (titleLines.length) {
            heroTl.to(titleLines, { yPercent: 0, opacity: 1, filter: "blur(0px)", stagger: 0.04, duration: 0.32 }, 0.1);
          } else {
            heroTl.to(q(".hero-title"), { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.32 }, 0.1);
          }

          heroTl
            .to(q(".hero-meta"), { y: 0, opacity: 1, duration: 0.22 }, 0.26)
            .to(q(".hero-side"), { x: 0, opacity: 1, clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 0.3 }, 0.22)
            .to(q(".hero-cta"), { y: 0, opacity: 1, duration: 0.2 }, 0.32)
            .to(q(".hero-stage-inner"), { yPercent: -10, scale: 0.982, opacity: 0.88, duration: 0.28 }, 0.68)
            .to(q(".hero-bg-wash"), { scale: 1.1, opacity: 0.5, duration: 0.26 }, 0.7)
            .to(q(".hero-band-left"), { xPercent: -12, opacity: 0.28, duration: 0.24 }, 0.7)
            .to(q(".hero-band-right"), { xPercent: 12, opacity: 0.28, duration: 0.24 }, 0.7);
        }

        // ===== Parallax depth (scrubbed) =====
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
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

        // ===== Flowing scrubbed reveals with direction + clip/mask =====
        const revealEls = gsap.utils.toArray<HTMLElement>("[data-from]");
        revealEls.forEach((el) => {
          const dir = el.dataset.from || "bottom";
          const clip = el.dataset.clip || "";
          const from: gsap.TweenVars = { opacity: 0 };
          if (dir === "left") { from.x = -90; from.y = 0; }
          else if (dir === "right") { from.x = 90; from.y = 0; }
          else if (dir === "top") { from.x = 0; from.y = -70; }
          else if (dir === "bottom") { from.x = 0; from.y = 70; }
          else if (dir === "scale") { from.scale = 0.92; from.y = 30; }

          if (clip === "left") from.clipPath = "inset(0% 100% 0% 0% round 22px)";
          else if (clip === "right") from.clipPath = "inset(0% 0% 0% 100% round 22px)";
          else if (clip === "top") from.clipPath = "inset(0% 0% 100% 0% round 22px)";
          else if (clip === "bottom") from.clipPath = "inset(100% 0% 0% 0% round 22px)";
          else if (clip === "center") from.clipPath = "inset(18% 18% 18% 18% round 22px)";

          const to: gsap.TweenVars = {
            opacity: 1, x: 0, y: 0, scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el.dataset.trigger ? (root.querySelector(el.dataset.trigger) as HTMLElement) || el : el,
              start: el.dataset.start || "top 88%",
              end: el.dataset.end || "top 35%",
              scrub: scrubReveal,
            },
          };
          if (clip) to.clipPath = "inset(0% 0% 0% 0% round 22px)";

          gsap.fromTo(el, from, to);
        });

        // Section headings / fx lines
        gsap.utils.toArray<HTMLElement>(".fx-line").forEach((el) => {
          gsap.fromTo(el, { scaleX: 0, opacity: 0.2 }, { scaleX: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 55%", scrub: scrubReveal } });
        });

        // Kinetic split lines in flowing sections (exclude hero, which is driven by pinned timeline)
        gsap.utils.toArray<HTMLElement>("[data-split-scroll]").forEach((el) => {
          if (el.closest(".hero-pin")) return;
          const lines = el.querySelectorAll(".line, .word");
          if (!lines.length) return;
          gsap.fromTo(lines, { yPercent: 110, opacity: 0 }, {
            yPercent: 0, opacity: 1, stagger: 0.04, ease: "none",
            scrollTrigger: { trigger: el, start: "top 85%", end: "top 40%", scrub: scrubReveal },
          });
        });
      }

    }, root);

    if (!reduceMotion) {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    const onResize = () => ScrollTrigger.refresh();
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      nativeScrollCleanup?.();
      atmosphereRef.current?.destroy();
      atmosphereRef.current = null;
      splits.forEach((s) => { try { s.revert(); } catch {} });
      ctx.revert();
      ScrollTrigger.getAll().forEach((t) => t.kill());
      if (lenis) {
        const onTick = (lenis as any).__onTick;
        if (onTick) gsap.ticker.remove(onTick);
        lenis.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    atmosphereRef.current?.setDark((resolvedTheme || theme) === "dark");
  }, [mounted, resolvedTheme, theme]);

  return (
    <div ref={rootRef} className="site-shell text-[var(--foreground)]">
      <canvas ref={canvasRef} className="atmo-canvas" aria-hidden="true" />

      {/* Desktop navigation */}
      {!railOpen && (
        <button
          type="button"
          onClick={() => setRailOpen(true)}
          aria-label="Open navigation"
          className="hidden md:inline-flex fixed left-4 top-4 z-50 h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_82%,transparent)] backdrop-blur-xl text-[var(--foreground)] hover:border-[color-mix(in_srgb,var(--accent)_35%,var(--border))] hover:text-[var(--accent)] shadow-[0_8px_24px_rgb(var(--shadow-color)/0.08)] transition-colors duration-200"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      )}
      {railOpen && (
        <aside
          data-nav-rail
          className="site-nav site-nav-rail hidden md:flex fixed left-0 top-0 bottom-0 z-50 w-[14rem] flex-col justify-between border-r border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_84%,transparent)] backdrop-blur-xl py-5 px-3 shadow-[0_20px_50px_rgb(var(--shadow-color)/0.12)]"
        >
          <div className="flex flex-col gap-2 w-full">
            <div className="flex items-center justify-between gap-2 px-1">
              <Link
                href="/"
                className="group/home flex items-center gap-3 h-10 rounded-xl px-2 no-underline text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface-raised)_92%,transparent)] transition-colors duration-200 min-w-0"
                aria-label="Home"
                onClick={(e) => { e.preventDefault(); setRailOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              >
                <span className="flex h-5 w-5 items-center justify-center shrink-0 text-[var(--foreground-faint)] group-hover/home:text-[var(--accent-strong)] transition-colors duration-200">
                  {homeIcon}
                </span>
                <span className="text-[0.72rem] font-medium tracking-[0.06em] text-[var(--foreground)] truncate">Gabriel Nathanael</span>
              </Link>
              <button
                type="button"
                onClick={() => setRailOpen(false)}
                aria-label="Close navigation"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface-raised)_92%,transparent)] transition-colors duration-200"
              >
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          </div>

          <nav aria-label="Primary" className="flex-1 flex items-center py-6 w-full">
            <ol className="flex flex-col gap-2 list-none m-0 p-0 w-full">
              {navLinks.map((link) => (
                <li key={link.href} className="w-full">
                  <Link
                    href={link.href}
                    onClick={() => setRailOpen(false)}
                    className="group/link relative flex items-center h-10 w-full gap-3 rounded-xl px-3 no-underline transition-all duration-200 text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface-raised)_92%,transparent)]"
                  >
                    <span className="flex h-5 w-5 items-center justify-center shrink-0 text-[var(--foreground-faint)] group-hover/link:text-[var(--accent-strong)] transition-colors duration-200">
                      {link.icon}
                    </span>
                    <span className="text-[0.78rem] font-medium tracking-[0.1em] uppercase whitespace-nowrap">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex flex-col gap-2 w-full">
            {mounted && (
              <button
                ref={themeBtnRef}
                onClick={() => toggleTheme(themeBtnRef)}
                aria-label="Toggle theme"
                className="relative flex items-center h-10 w-full gap-3 rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_55%,transparent)] px-3 text-[var(--foreground)] hover:border-[color-mix(in_srgb,var(--accent)_35%,var(--border))] hover:text-[var(--accent)] transition-colors duration-200"
              >
                <span className="flex h-5 w-5 items-center justify-center shrink-0">
                  {(resolvedTheme || theme) === "dark" ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3c.2 0 .4 0 .6.02A7 7 0 0 0 21 12.2c0 .2 0 .4 0 .59Z"/></svg>
                  )}
                </span>
                <span className="text-[0.78rem] font-medium tracking-[0.08em] uppercase whitespace-nowrap">Theme</span>
              </button>
            )}
          </div>
        </aside>
      )}

      {/* Mobile dock */}
      <nav
        aria-label="Mobile navigation"
        className="site-nav-mobile md:hidden fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pointer-events-none"
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="pointer-events-auto flex w-full max-w-[26rem] items-center gap-1 rounded-[1.75rem] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_88%,transparent)] backdrop-blur-xl p-1.5 shadow-[0_12px_40px_rgb(var(--shadow-color)/0.14)] [transform:translateZ(0)]">
          <ol className="flex flex-1 items-center gap-0.5 list-none m-0 p-0 min-w-0">
            <li className="flex-1 min-w-0">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                aria-label="Home"
                className="relative flex h-11 w-full items-center justify-center rounded-2xl text-[var(--accent)] bg-[color-mix(in_srgb,var(--accent-subtle)_45%,transparent)] transition-all duration-200"
              >
                <span className="flex h-5 w-5 items-center justify-center">{homeIcon}</span>
                <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              </button>
            </li>
            {navLinks.map((link) => (
              <li key={link.href} className="flex-1 min-w-0">
                <Link
                  href={link.href}
                  aria-label={link.label}
                  className="relative flex h-11 w-full items-center justify-center rounded-2xl no-underline text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface)_55%,transparent)] transition-all duration-200"
                >
                  <span className="flex h-5 w-5 items-center justify-center">{link.icon}</span>
                </Link>
              </li>
            ))}
          </ol>
          {mounted && (
            <button
              ref={mobileThemeBtnRef}
              onClick={() => toggleTheme(mobileThemeBtnRef)}
              aria-label="Toggle theme"
              className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-transparent text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:bg-[color-mix(in_srgb,var(--surface)_55%,transparent)] transition-colors duration-200"
            >
              {(resolvedTheme || theme) === "dark" ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3c.2 0 .4 0 .6.02A7 7 0 0 0 21 12.2c0 .2 0 .4 0 .59Z"/></svg>
              )}
            </button>
          )}
        </div>
      </nav>
      <div id="top" aria-hidden="true" />

      {/* ===== HERO / APERTURE (pinned signature) ===== */}
      <section className="hero-pin" aria-label="Opening">
        <div className="hero-sticky">
          <div className="hero-stage-inner relative w-full">
            <div className="hero-bg-wash absolute inset-[-10%] opacity-60" aria-hidden="true"
              style={{ background: "radial-gradient(60% 50% at 70% 35%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%), radial-gradient(40% 40% at 20% 70%, color-mix(in srgb, var(--warm) 10%, transparent), transparent 70%)" }} />
            <div className="hero-band-left absolute left-[-5%] top-[10%] h-[50vh] w-[22vw] rounded-full blur-3xl" aria-hidden="true" data-parallax="-18"
              style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--accent) 18%, transparent), transparent)" }} />
            <div className="hero-band-right absolute right-[-4%] bottom-[8%] h-[46vh] w-[20vw] rounded-full blur-3xl" aria-hidden="true" data-parallax="22"
              style={{ background: "linear-gradient(0deg, color-mix(in srgb, var(--warm) 14%, transparent), transparent)" }} />
            <div className="hero-band-top absolute left-[20%] top-[-8%] h-[22vh] w-[40vw] rounded-full blur-3xl" aria-hidden="true" data-parallax="12"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%)" }} />
            <div className="hero-band-bottom absolute right-[18%] bottom-[-10%] h-[24vh] w-[36vw] rounded-full blur-3xl" aria-hidden="true" data-parallax="-14"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--surface) 90%, transparent), transparent 70%)" }} />

            <div className="container relative h-full flex items-center py-14 pb-24 sm:py-16 sm:pb-28 lg:py-0">
              <div className="grid grid-cols-12 gap-5 sm:gap-6 lg:gap-10 items-start lg:items-end w-full">
                <div className="col-span-12 lg:col-span-7">
                  <h1 className="hero-title display vel-skew text-[clamp(2.45rem,10.5vw,8.5rem)] leading-[0.94] sm:leading-[0.96] mt-0 sm:mt-2 lg:mt-20" data-split="words">
                    Gabriel Nathanael Purba
                  </h1>

                  <div className="hero-meta mt-4 sm:mt-6 max-w-xl">
                    <p className="text-[clamp(1rem,1.5vw,1.35rem)] leading-relaxed text-[var(--foreground-muted)]">
                      Software engineer building <span className="text-[var(--foreground)] font-medium">thoughtful digital products</span> —
                      from clear interfaces to reliable systems, including AI-powered experiences.
                    </p>
                  </div>

                  <div className="hero-cta mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
                    <Link href="/project" className="btn btn-primary w-full sm:w-auto justify-center">View selected projects</Link>
                    <Link href="/contact" className="btn btn-ghost w-full sm:w-auto justify-center">Start a conversation</Link>
                  </div>
                </div>

                <div className="col-span-12 lg:col-span-5 lg:pb-4">
                  <div className="hero-side glass p-4 sm:p-6 lg:p-7 vel-shift">
                    <p className="kicker mb-2 sm:mb-3">Currently</p>
                    <p className="display text-[clamp(1.45rem,5.2vw,2.5rem)] leading-[1.05]">
                      {current?.position || "Software Engineer"}
                    </p>
                    <p className="mt-1.5 sm:mt-2 text-sm sm:text-base text-[var(--foreground-muted)]">
                      {current ? `${current.company}${current.location ? ` · ${current.location}` : ""}` : "Building digital products end to end"}
                    </p>
                    {current ? <p className="mt-1 text-xs sm:text-sm text-[var(--foreground-muted)]">{formatPeriod(current)}</p> : null}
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

            <div className="scroll-cue absolute bottom-5 sm:bottom-8 left-1/2 -translate-x-1/2 z-[5] flex flex-col items-center gap-1.5 text-[var(--foreground-muted)] pointer-events-none" aria-hidden="true">
              <span className="text-[0.7rem] sm:text-xs uppercase tracking-[0.22em] font-medium">Scroll down</span>
              <span className="scroll-cue-chevrons" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== WORK (flowing, scrubbed) ===== */}
      <section id="work" className="scene scene-flow" aria-label="Selected work">
        <div className="container">
          <div className="grid grid-cols-12 gap-6 lg:gap-10 items-end mb-12 lg:mb-16">
            <div className="col-span-12 lg:col-span-7" data-from="left" data-end="top 55%">
              <p className="kicker mb-3">Selected Projects</p>
              <h2 className="display vel-skew text-[clamp(2.4rem,5.6vw,5rem)] leading-[0.96]" data-split="words" data-split-scroll>
                Projects brought into focus.
              </h2>
              <div className="fx-line mt-6 max-w-md" />
            </div>
            <p className="col-span-12 lg:col-span-5 text-[var(--foreground-muted)] max-w-md lg:justify-self-end text-base sm:text-lg" data-from="right">
              A selection of work and personal projects, presented in detail.
            </p>
          </div>

          <div className="space-y-14 lg:space-y-24">
            {projectItems.map((project, i) => {
              const reverse = i % 2 === 1;
              const href = project.demoUrl || project.githubUrl;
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
                          priority={i === 0}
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
                      <span className="kicker">Project 0{i + 1}</span>
                      {project.year ? <span className="tag">{project.year}</span> : null}
                      {project.projectType ? <span className="tag">{project.projectType}</span> : null}
                    </div>
                    <h3 className="display vel-skew text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] mb-4">{project.title}</h3>
                    <p className="text-[var(--foreground-muted)] leading-relaxed text-base sm:text-lg mb-5">{project.description}</p>
                    {project.tags?.length ? (
                      <div className="mb-7">
                        <p className="kicker mb-2 !text-[0.68rem] !tracking-[0.16em]">Tech stack</p>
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
                      {!href ? <span className="text-[var(--foreground-muted)] font-normal">Details available on request</span> : null}
                    </div>
                  </div>
                </article>
              );
            })}
            {!projectItems.length && (
              <div className="panel p-8 text-[var(--foreground-muted)]" data-from="bottom">Project highlights will appear here soon.</div>
            )}
          </div>
        </div>
      </section>

      {/* ===== CREDENTIALS (flowing, masked proof) ===== */}
      <section id="credentials" className="scene scene-flow overflow-hidden" aria-label="Credentials">
        <div className="container relative">
          <div className="absolute right-[-6%] top-[5%] h-[38vh] w-[28vw] rounded-full blur-3xl" aria-hidden="true" data-parallax="26"
            style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%)" }} />
          <div className="grid grid-cols-12 gap-6 lg:gap-10 items-end mb-12 lg:mb-16 relative">
            <div className="col-span-12 lg:col-span-6" data-from="left" data-end="top 55%">
              <p className="kicker mb-3">Credentials</p>
              <h2 className="display vel-skew text-[clamp(2.2rem,4.8vw,4.4rem)] leading-[0.96]" data-split="words" data-split-scroll>
                Verified learning, in frame.
              </h2>
              <div className="fx-line mt-6 max-w-sm" />
            </div>
            <p className="col-span-12 lg:col-span-6 text-[var(--foreground-muted)] max-w-xl lg:justify-self-end text-base sm:text-lg" data-from="top">
              Selected certificates presented as proof of continuous growth.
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
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-[var(--foreground-muted)]">Certificate image</div>
                      )}
                    </div>
                    <div className="p-6 sm:p-7 lg:p-8 flex flex-col justify-center">
                      <p className="kicker mb-3">{cert.issuer} · {cert.year}</p>
                      <h3 className="display text-[clamp(1.6rem,2.4vw,2.3rem)] leading-[1.02]">{cert.title}</h3>
                    </div>
                  </div>
                </div>
              </article>
            ))}
            {!certItems.length && (
              <div className="col-span-12 panel p-8 text-[var(--foreground-muted)]" data-from="bottom">Certificates will appear here soon.</div>
            )}
          </div>
        </div>
      </section>

      {/* ===== STACK (tools & technologies) ===== */}
      <section id="stack" className="scene scene-flow" aria-label="Tech stack">
        <div className="container">
          <div className="grid grid-cols-12 gap-6 lg:gap-10 items-end mb-10 lg:mb-14">
            <div className="col-span-12 lg:col-span-7" data-from="left" data-end="top 55%">
              <p className="kicker mb-3">Stack</p>
              <h2 className="display vel-skew text-[clamp(2.2rem,4.8vw,4.4rem)] leading-[0.96]" data-split="words" data-split-scroll>
                Tools & technologies I build with.
              </h2>
              <div className="fx-line mt-6 max-w-sm" />
            </div>
            <p className="col-span-12 lg:col-span-5 text-[var(--foreground-muted)] max-w-md lg:justify-self-end text-base sm:text-lg" data-from="right">
              Languages, frameworks, and tools I use across the stack to ship reliable products.
            </p>
          </div>

          <div className="space-y-8 lg:space-y-10">
            {categoryOrder.map((cat, idx) => {
              const items = techStack.filter((t) => t.category === cat);
              if (!items.length) return null;
              const from = (["left", "right", "bottom", "top", "left"] as const)[idx % 5];
              return (
                <div key={cat} className="grid grid-cols-12 gap-4 lg:gap-6 items-start" data-from={from} data-end="top 45%">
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
                            className="group inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[color-mix(in srgb, var(--background) 60%, transparent)] px-3.5 py-2 sm:px-4 sm:py-2.5 backdrop-blur-sm transition-transform duration-300 ease-out hover:-translate-y-1"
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
      <section id="close" className="scene scene-flow" aria-label="Contact and close">
        <div className="container">
          <div className="glass relative overflow-hidden p-7 sm:p-10 lg:p-14">
            <div className="absolute -right-[8%] -top-[20%] h-[38vh] w-[30vw] rounded-full blur-3xl" aria-hidden="true"
              style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--warm) 12%, transparent), transparent 70%)" }} />
            <div className="relative grid grid-cols-12 gap-8 lg:gap-10 items-end">
              <div className="col-span-12 lg:col-span-7">
                <p className="kicker mb-4">Contact</p>
                <h2 className="display vel-skew text-[clamp(2.5rem,5.8vw,5.4rem)] leading-[0.94] mb-5">
                  Let&apos;s build something clear and enduring.
                </h2>
                <p className="text-[var(--foreground-muted)] max-w-xl text-base sm:text-lg leading-relaxed mb-8">
                  I&apos;m available for opportunities and collaborations. If you need someone to design, build, and ship
                  thoughtful digital products end to end, I&apos;d love to hear from you.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/contact" className="btn btn-primary">Contact</Link>
                  {profile?.resume ? <a href={profile.resume} target="_blank" rel="noreferrer" className="btn btn-ghost">View resume</a> : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

