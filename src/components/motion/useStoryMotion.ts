"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

let registered = false;

type Selector = ReturnType<typeof gsap.utils.selector>;

export type StoryMotionApi = {
  gsap: typeof gsap;
  q: Selector;
  reduce: boolean;
  simplify: boolean;
  scrubReveal: number;
  scrubHero: number;
  scrubParallax: number | boolean;
  splits: SplitText[];
};

/**
 * Shared scroll-story engine for the inner pages.
 *
 * Provides: plugin registration, Lenis smooth scroll (desktop only),
 * SplitText kinetic headings, scrubbed parallax, directional clip reveals,
 * velocity skew, reduced-motion fallbacks and full cleanup. Pages can add
 * their own bespoke pinned scenes through `onSetup`, which runs *inside* the
 * gsap.context so its animations are reverted automatically.
 */
export function useStoryMotion(
  rootRef: RefObject<HTMLElement | null>,
  onSetup?: (api: StoryMotionApi) => void,
  options?: { lenis?: boolean }
) {
  const setupRef = useRef(onSetup);
  useEffect(() => {
    setupRef.current = onSetup;
  }, [onSetup]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const simplify = coarse || window.innerWidth < 768;
    const scrubReveal = simplify ? 0.2 : 1;
    const scrubHero = simplify ? 0.25 : 1.1;
    const scrubParallax: number | boolean = simplify ? 0.12 : true;

    if (!registered) {
      gsap.registerPlugin(ScrollTrigger, SplitText);
      registered = true;
    }

    let lenis: Lenis | null = null;
    let onTick: ((time: number) => void) | null = null;
    if (!reduce && !simplify && options?.lenis !== false) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false });
      lenis.on("scroll", ScrollTrigger.update);
      onTick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    }

    const splits: SplitText[] = [];
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);

      // --- Split kinetic headings (used by both hero + section titles) ---
      gsap.utils.toArray<HTMLElement>("[data-split]", root).forEach((el) => {
        try {
          const type = el.dataset.split || "lines";
          const split = new SplitText(el, {
            type: type.includes("chars")
              ? "lines,words,chars"
              : type.includes("words")
                ? "lines,words"
                : "lines",
            linesClass: "line",
            wordsClass: "word",
            charsClass: "char",
            mask: "lines",
          });
          splits.push(split);
        } catch {
          // leave the element as-is if SplitText cannot run
        }
      });

      if (reduce) {
        const els = q(
          "[data-from], [data-split-scroll] .line, [data-split-scroll] .word, .reveal, .fx-line, [data-hero-el], .pin-layer"
        );
        if (els.length) {
          gsap.set(els, {
            clearProps: "transform",
            opacity: 1,
            visibility: "visible",
            x: 0,
            y: 0,
            scale: 1,
            filter: "none",
            clipPath: "inset(0% 0% 0% 0%)",
          });
        }
      } else {
        // --- Velocity-reactive skew (Lenis only) ---
        const skewEls = q(".vel-skew");
        const shiftEls = q(".vel-shift");
        if (lenis && (skewEls.length || shiftEls.length)) {
          const setSkew = skewEls.length
            ? gsap.quickTo(skewEls, "skewX", { duration: 0.6, ease: "power3.out" })
            : null;
          const setShift = shiftEls.length
            ? gsap.quickTo(shiftEls, "y", { duration: 0.6, ease: "power3.out" })
            : null;
          lenis.on("scroll", (e: { velocity?: number }) => {
            const v = e.velocity || 0;
            setSkew?.(gsap.utils.clamp(-3, 3, v / 130));
            setShift?.(gsap.utils.clamp(-10, 10, v / 60));
          });
        }

        // --- Parallax depth ---
        gsap.utils.toArray<HTMLElement>("[data-parallax]", root).forEach((el) => {
          const y = parseFloat(el.dataset.parallax || "40");
          gsap.fromTo(
            el,
            { y: -y },
            {
              y,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section") || el,
                start: "top bottom",
                end: "bottom top",
                scrub: scrubParallax,
              },
            }
          );
        });

        // --- Directional, clip-masked reveals ---
        gsap.utils.toArray<HTMLElement>("[data-from]", root).forEach((el) => {
          const dir = el.dataset.from || "bottom";
          const clip = el.dataset.clip || "";
          const from: gsap.TweenVars = { opacity: 0 };
          if (dir === "left") { from.x = -90; from.y = 0; }
          else if (dir === "right") { from.x = 90; from.y = 0; }
          else if (dir === "top") { from.x = 0; from.y = -70; }
          else if (dir === "bottom") { from.x = 0; from.y = 70; }
          else if (dir === "scale") { from.scale = 0.92; from.y = 30; }

          if (clip === "left") from.clipPath = "inset(0% 100% 0% 0% round 18px)";
          else if (clip === "right") from.clipPath = "inset(0% 0% 0% 100% round 18px)";
          else if (clip === "top") from.clipPath = "inset(0% 0% 100% 0% round 18px)";
          else if (clip === "bottom") from.clipPath = "inset(100% 0% 0% 0% round 18px)";
          else if (clip === "center") from.clipPath = "inset(16% 16% 16% 16% round 18px)";

          const to: gsap.TweenVars = {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el.dataset.trigger
                ? root.querySelector(el.dataset.trigger) || el
                : el,
              start: el.dataset.start || "top 88%",
              end: el.dataset.end || "top 35%",
              scrub: scrubReveal,
            },
          };
          if (clip) to.clipPath = "inset(0% 0% 0% 0% round 18px)";
          gsap.fromTo(el, from, to);
        });

        // --- Expanding rules ---
        gsap.utils.toArray<HTMLElement>(".fx-line", root).forEach((el) => {
          gsap.fromTo(
            el,
            { scaleX: 0, opacity: 0.2 },
            {
              scaleX: 1,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                end: "top 55%",
                scrub: scrubReveal,
              },
            }
          );
        });

        // --- Kinetic section headings (hero is driven by its own pin) ---
        gsap.utils.toArray<HTMLElement>("[data-split-scroll]", root).forEach((el) => {
          if (el.closest("[data-page-hero]")) return;
          const lines = el.querySelectorAll(".line, .word");
          if (!lines.length) return;
          gsap.fromTo(
            lines,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              stagger: 0.04,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                end: "top 40%",
                scrub: scrubReveal,
              },
            }
          );
        });
      }

      setupRef.current?.({
        gsap,
        q,
        reduce,
        simplify,
        scrubReveal,
        scrubHero,
        scrubParallax,
        splits,
      });
    }, root);

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const onResize = () => ScrollTrigger.refresh();
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onLoad);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      ctx.revert();
      splits.forEach((s) => {
        try { s.revert(); } catch { /* noop */ }
      });
      if (lenis) {
        if (onTick) gsap.ticker.remove(onTick);
        lenis.destroy();
      }
    };
  }, [rootRef]);
}
