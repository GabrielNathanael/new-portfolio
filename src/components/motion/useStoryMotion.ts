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
  scrubReveal: number | boolean;
  scrubHero: number;
  scrubParallax: number | boolean;
  splits: SplitText[];
};

/**
 * Shared scroll-story engine for the inner pages.
 *
 * Provides: plugin registration, Lenis smooth scroll (fine-pointer desktop
 * only), SplitText kinetic headings, scrubbed parallax, directional clip
 * reveals, velocity skew, reduced-motion fallbacks and full cleanup. Pages can
 * add their own bespoke pinned scenes through `onSetup`, which runs *inside*
 * the gsap.context so its animations are reverted automatically.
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
    // Numeric scrub = catch-up smoothing in seconds (`true` would be a
    // direct 1:1 link). Shared reveals below play once on a time base for
    // coarse/small screens; these values remain for bespoke onSetup scenes.
    const scrubReveal = simplify ? 1 : 0.6;
    const scrubHero = simplify ? 0.6 : 0.6;
    const scrubParallax: number | boolean = simplify ? 0.6 : 0.6;

    if (!registered) {
      gsap.registerPlugin(ScrollTrigger, SplitText);
      // Ignore small vertical toolbar resizes on touch devices instead of
      // recalculating every trigger start/end mid-scroll (visible jumps).
      ScrollTrigger.config({ ignoreMobileResize: true });
      registered = true;
    }

    // --- Lenis lifecycle ---------------------------------------------------
    // Smooth scrolling is strictly opt-in: no reduced motion, no touch/coarse
    // pointers, no small viewports. Native scrolling is the fallback so touch
    // devices never get two competing scroll systems ("double scrolling").
    let lenis: Lenis | null = null;
    let onTick: ((time: number) => void) | null = null;
    const lenisUnsubs: Array<() => void> = [];
    let lagSmoothingChanged = false;
    let resetVelocityFx: (() => void) | null = null;

    const stopLenis = () => {
      // Unsubscribe explicitly (Lenis.destroy also clears its emitter, but
      // doing it here keeps cleanup correct if the library changes).
      lenisUnsubs.splice(0).forEach((off) => off());
      // Never leave elements frozen at their last scroll velocity when Lenis
      // is torn down mid-session.
      resetVelocityFx?.();
      resetVelocityFx = null;
      if (onTick) {
        gsap.ticker.remove(onTick);
        onTick = null;
      }
      // lagSmoothing is global state — restore the GSAP defaults on teardown
      // so other animations on the next route are not left unsmoothed.
      if (lagSmoothingChanged) {
        gsap.ticker.lagSmoothing(500, 33);
        lagSmoothingChanged = false;
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
    };

    if (!reduce && !simplify && options?.lenis !== false) {
      lenis = new Lenis({ duration: 0.85, smoothWheel: true, syncTouch: false });
      lenisUnsubs.push(lenis.on("scroll", ScrollTrigger.update));
      onTick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
      lagSmoothingChanged = true;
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
          lenisUnsubs.push(
            lenis.on("scroll", (e: { velocity?: number }) => {
              const v = e.velocity || 0;
              setSkew?.(gsap.utils.clamp(-3, 3, v / 130));
              setShift?.(gsap.utils.clamp(-10, 10, v / 60));
            })
          );
          resetVelocityFx = () => {
            if (skewEls.length) gsap.set(skewEls, { skewX: 0 });
            if (shiftEls.length) gsap.set(shiftEls, { y: 0 });
          };
        }

        // --- Parallax depth (desktop only; scroll-linked main-thread work
        // on mobile is a direct source of shaky momentum scrolling) ---
        const parallaxEls = simplify ? [] as HTMLElement[] : gsap.utils.toArray<HTMLElement>("[data-parallax]", root);
        parallaxEls.forEach((el) => {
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
          const clip = simplify ? "" : el.dataset.clip || "";
          const from: gsap.TweenVars = { opacity: 0 };
          if (dir === "left") { from.x = simplify ? -40 : -90; from.y = 0; }
          else if (dir === "right") { from.x = simplify ? 40 : 90; from.y = 0; }
          else if (dir === "top") { from.x = 0; from.y = simplify ? -36 : -70; }
          else if (dir === "bottom") { from.x = 0; from.y = simplify ? 36 : 70; }
          else if (dir === "scale") { from.scale = simplify ? 0.96 : 0.92; from.y = simplify ? 16 : 30; }

          if (clip === "left") from.clipPath = "inset(0% 100% 0% 0% round 18px)";
          else if (clip === "right") from.clipPath = "inset(0% 0% 0% 100% round 18px)";
          else if (clip === "top") from.clipPath = "inset(0% 0% 100% 0% round 18px)";
          else if (clip === "bottom") from.clipPath = "inset(100% 0% 0% 0% round 18px)";
          else if (clip === "center") from.clipPath = "inset(16% 16% 16% 16% round 18px)";

          const triggerEl = el.dataset.trigger
            ? (root.querySelector(el.dataset.trigger) as HTMLElement) || el
            : el;

          if (simplify) {
            // Time-based play-once reveal: scroll velocity cannot compress
            // it away, and no clip-path paint runs on touch devices.
            gsap.fromTo(el, from, {
              opacity: 1, x: 0, y: 0, scale: 1,
              duration: 0.85, ease: "power3.out",
              scrollTrigger: {
                trigger: triggerEl,
                start: el.dataset.start || "top 90%",
                toggleActions: "play none none none",
                once: true,
              },
            });
            return;
          }

          const to: gsap.TweenVars = {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: triggerEl,
              start: el.dataset.start || "top 88%",
              end: el.dataset.end || "top 35%",
              scrub: scrubReveal,
            },
          };
          if (clip) to.clipPath = "inset(0% 0% 0% 0% round 18px)";
          gsap.fromTo(el, from, to);
        });

        // --- Expanding rules (mobile: play once on a time base) ---
        gsap.utils.toArray<HTMLElement>(".fx-line", root).forEach((el) => {
          if (simplify) {
            gsap.fromTo(el, { scaleX: 0, opacity: 0.2 }, {
              scaleX: 1, opacity: 1, duration: 0.9, ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none", once: true },
            });
            return;
          }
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
                end: "top 45%",
                scrub: scrubReveal,
              },
            }
          );
        });

        // --- Kinetic section headings (hero is driven by its own pin) ---
        gsap.utils.toArray<HTMLElement>("[data-split-scroll]", root).forEach((el) => {
          if (el.closest("[data-page-hero]")) return;
          const lines = el.querySelectorAll<HTMLElement>(".line, .word");
          if (!lines.length) return;
          if (simplify) {
            gsap.fromTo(lines, { yPercent: 110, opacity: 0 }, {
              yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: el.dataset.start || "top 90%",
                toggleActions: "play none none none",
                once: true,
              },
            });
            return;
          }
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
                start: el.dataset.start || "top 85%",
                end: el.dataset.end || "top 40%",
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

    // --- Refresh discipline ------------------------------------------------
    // ScrollTrigger already refreshes itself on resize/load. Schedule a single
    // coalesced refresh per frame instead of one per event (which used to
    // cause visible jank while resizing) and also refresh after webfonts land.
    let cancelled = false;
    let refreshRaf = 0;
    const scheduleRefresh = () => {
      if (refreshRaf) return;
      refreshRaf = requestAnimationFrame(() => {
        refreshRaf = 0;
        if (!cancelled) ScrollTrigger.refresh();
      });
    };
    scheduleRefresh();
    document.fonts?.ready.then(() => {
      if (!cancelled) scheduleRefresh();
    });

    // Ignore height-only resizes on coarse pointers: those are the mobile
    // browser toolbar showing/hiding mid-scroll, and refreshing trigger
    // positions for them is exactly what produces visible jumps.
    let lastWidth = window.innerWidth;
    const onResize = () => {
      if (coarse && window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      scheduleRefresh();
    };
    const onLoad = () => scheduleRefresh();
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("load", onLoad);

    // If the viewport becomes touch-sized/coarse (or motion preference turns
    // on) mid-session, drop Lenis immediately so native scrolling takes over.
    const layoutMq = window.matchMedia("(pointer: coarse), (max-width: 767px)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onModeChange = () => {
      if ((layoutMq.matches || reduceMq.matches) && lenis) stopLenis();
    };
    layoutMq.addEventListener?.("change", onModeChange);
    reduceMq.addEventListener?.("change", onModeChange);

    return () => {
      cancelled = true;
      if (refreshRaf) cancelAnimationFrame(refreshRaf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onLoad);
      layoutMq.removeEventListener?.("change", onModeChange);
      reduceMq.removeEventListener?.("change", onModeChange);
      ctx.revert();
      splits.forEach((s) => {
        try { s.revert(); } catch { /* noop */ }
      });
      stopLenis();
    };
  }, [rootRef]);
}
