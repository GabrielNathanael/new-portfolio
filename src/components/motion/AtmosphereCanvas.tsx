"use client";

import { useEffect, useRef } from "react";
import { Renderer, Camera, Transform, Program, Mesh, Plane } from "ogl";

/**
 * A self-contained, lightweight WebGL atmosphere for the inner storytelling
 * pages. It reuses the same FBM shader language as the landing page so the
 * whole site shares one visual identity, but drives its own scroll/theme state
 * internally (no coupling to a page's GSAP timeline).
 *
 * Fully inert when the visitor prefers reduced motion or WebGL is unavailable.
 * Inert on touch/small viewports too (same policy as the landing hero): a
 * fullscreen FBM shader costs GPU fill-rate on every scroll frame there, and
 * the CSS gradient atmosphere underneath carries the look. It also stops
 * rendering entirely while the tab is hidden.
 */
export function AtmosphereCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMq.matches) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const compact = coarse || window.innerWidth < 768;
    if (compact) return;
    const dprCap = 1;
    const octaves = 3;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        canvas,
        alpha: true,
        antialias: false,
        dpr: Math.min(window.devicePixelRatio || 1, dprCap),
      });
    } catch {
      return;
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
          for (int i = 0; i < ${octaves}; i++) {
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
          vec3 baseD = vec3(24.0, 24.0, 23.0) / 255.0;     // #181817 background
          vec3 accentD = vec3(214.0, 101.0, 90.0) / 255.0; // #D6655A accent
          vec3 warmD = vec3(179.0, 154.0, 125.0) / 255.0;  // #B39A7D muted accent

          vec3 base = mix(baseL, baseD, d);
          vec3 accent = mix(accentL, accentD, d);
          vec3 warm = mix(warmL, warmD, d);
          vec3 mist = mix(base, mix(base, base, d), uv.y * 0.05);

          vec3 col = mist;
          float tint1 = mix(0.22, 0.16, d);
          float tint2 = mix(0.08, 0.1, d);
          col = mix(col, mix(base, accent, 0.2), caustic * tint1 * (0.7 + vign));
          col = mix(col, mix(base, warm, 0.2), flow2 * tint2 * (0.6 + (1.0 - uv.y)));
          col += (caustic - 0.5) * mix(0.03, 0.015, d);

          float grain = (hash(uv * uResolution) - 0.5) * 0.04;
          col += grain * 0.12;

          float alphaL = caustic * 0.06;
          float alphaD = caustic * 0.05;
          gl_FragColor = vec4(col, mix(alphaL, alphaD, d));
        }
      `,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uVelocity: { value: 0 },
        uResolution: { value: [1, 1] },
        uDark: { value: document.documentElement.classList.contains("dark") ? 1 : 0 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new Mesh(gl, { geometry, program });
    mesh.setParent(scene);

    const applySize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      program.uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height];
    };
    applySize();
    let resizeRaf = 0;
    const resize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        applySize();
      });
    };
    window.addEventListener("resize", resize, { passive: true });

    const target = { scroll: 0, velocity: 0 };
    const current = { scroll: 0, velocity: 0, dark: program.uniforms.uDark.value as number };
    let lastY = window.scrollY;
    let lastT = performance.now();

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      target.scroll = window.scrollY / max;
      const now = performance.now();
      const dt = Math.max(16, now - lastT);
      target.velocity = ((window.scrollY - lastY) / dt) * 16.67;
      lastY = window.scrollY;
      lastT = now;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // --- Frame loop with sleep states --------------------------------------
    let raf = 0;
    let running = false;
    let lastFrame = performance.now();
    let elapsed = 0;

    const frame = () => {
      if (!running) return;
      const now = performance.now();
      // Clamp the delta so returning to a hidden tab does not jump the shader.
      const dt = Math.min(100, now - lastFrame);
      lastFrame = now;
      elapsed += dt;

      current.scroll += (target.scroll - current.scroll) * 0.08;
      current.velocity += (target.velocity - current.velocity) * 0.1;
      const darkTarget = document.documentElement.classList.contains("dark") ? 1 : 0;
      current.dark += (darkTarget - current.dark) * 0.06;
      program.uniforms.uTime.value = elapsed / 1000;
      program.uniforms.uScroll.value = current.scroll;
      program.uniforms.uVelocity.value = current.velocity;
      program.uniforms.uDark.value = current.dark;
      renderer.render({ scene, camera });
      raf = requestAnimationFrame(frame);
    };

    const canRun = () => !reduceMq.matches && !document.hidden;
    const start = () => {
      if (running || !canRun()) return;
      running = true;
      lastFrame = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    const onReduceChange = () => {
      if (reduceMq.matches) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);
    reduceMq.addEventListener?.("change", onReduceChange);
    start();

    return () => {
      stop();
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMq.removeEventListener?.("change", onReduceChange);
    };
  }, []);

  return <canvas ref={canvasRef} className={`story-atmo ${className}`} aria-hidden="true" />;
}
