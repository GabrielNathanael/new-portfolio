"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/motion/usePrefersReducedMotion";
import { mobileFadeProps, useCoarseMobile } from "@/components/motion/useCoarseMobile";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Toaster, toast } from "sonner";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { AtmosphereCanvas } from "@/components/motion/AtmosphereCanvas";
import {
  useStoryMotion,
  type StoryMotionApi,
} from "@/components/motion/useStoryMotion";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WA_NUMBER = "6281290265801";
const WA_MESSAGE = encodeURIComponent("Hi Gabriel, I'd like to get in touch!");

const socials = [
  { label: "GitHub", href: "https://github.com/GabrielNathanael", handle: "@GabrielNathanael" },
  { label: "LinkedIn", href: "https://linkedin.com/in/gabriel-nathanael-purba", handle: "Gabriel Nathanael Purba" },
  { label: "Instagram", href: "https://www.instagram.com/gabrielnathanaelp/", handle: "@gabrielnathanaelp" },
];

const ease = [0.16, 1, 0.3, 1] as const;

type FormState = { name: string; email: string; message: string };
type FormField = keyof FormState;

export default function ContactPage() {
  const [form, setForm] = useState<FormState>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<FormState>({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [focusedField, setFocusedField] = useState<FormField | null>(null);

  const shouldReduceMotion = usePrefersReducedMotion();
  const reduceMotion = !!shouldReduceMotion;
  const coarseMobile = useCoarseMobile();
  const fadeProps = mobileFadeProps(coarseMobile);

  const pageRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const setupHero = useCallback((api: StoryMotionApi) => {
    const { gsap, q, reduce } = api;
    if (reduce) return;

    const hero = q("[data-page-hero]")[0];
    const heading = q("[data-hero-title]")[0];
    const layers = q(".contact-hero [data-hero-el]");
    const rule = q("[data-hero-rule]");

    // Flash-free, deterministic intro: opacity is 1 in both from and to
    // states, so SSR and post-hydration look identical (no re-hide, no
    // `.from()` end-value capture). From-states are applied synchronously by
    // the explicit `fromTo` calls. Calm ~0.95s beats with a gentle stagger
    // (the old 0.6–0.65s beats settled in <400ms and felt snappy).
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (heading) {
      intro.fromTo(heading,
        { opacity: 1, y: 18, filter: "blur(6px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.95 }, 0);
    }
    if (layers.length) {
      intro.fromTo(layers,
        { opacity: 1, y: 14 },
        { opacity: 1, y: 0, stagger: 0.1, duration: 0.9 }, 0.1);
    }

    if (hero) {
      // Force-complete if the hero scrolls out mid-intro — no off-screen end.
      ScrollTrigger.create({
        trigger: hero,
        start: "bottom top",
        once: true,
        onLeave: () => intro.progress(1),
        onEnterBack: () => intro.progress(1),
      });
      // Gentle scroll-driven beat (no pin): yPercent/xPercent only, so it
      // never fights the intro's opacity/y props.
      const drift = gsap.timeline({
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      if (heading) drift.to(heading, { yPercent: -6, ease: "none" }, 0);
      if (layers.length) drift.to(layers, { yPercent: -8, ease: "none" }, 0);
      if (rule.length) drift.to(rule, { xPercent: 3, ease: "none" }, 0);
    }

    // Direct lines arrive one at a time — only AFTER the "Other ways to reach
    // me" heading reveal completes (that reveal ends when its top hits 40%).
    const channels = q("[data-contact-channel]");
    const channelsHeading = q("#channels-title")[0];
    if (channels.length) {
      gsap.set(channels, { y: 20, opacity: 0 });
      gsap.to(channels, {
        y: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: channelsHeading || q("[data-contact-channels]")[0],
          start: "top 38%",
          once: true,
        },
      });
    }
  }, []);

  useStoryMotion(pageRef, setupHero);

  // Swapping the form for the success view (and back) changes the document
  // height below the fold. Refresh scroll-driven triggers once the shared
  // AnimatePresence transition has settled so downstream reveals stay aligned.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 1000);
    return () => window.clearTimeout(id);
  }, [submitted]);

  const validate = () => {
    const next = { name: "", email: "", message: "" };
    let ok = true;
    if (!form.name.trim()) { next.name = "Name is required"; ok = false; }
    if (!form.email.trim()) { next.email = "Email is required"; ok = false; }
    else if (!EMAIL_REGEX.test(form.email)) { next.email = "Please enter a valid email"; ok = false; }
    if (!form.message.trim()) { next.message = "Message is required"; ok = false; }
    else if (form.message.trim().length < 10) { next.message = "Message must be at least 10 characters"; ok = false; }
    setErrors(next);
    return { ok, next };
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
    if (errors[name as FormField]) setErrors((s) => ({ ...s, [name]: "" }));
  };

  const focusFirstError = (nextErrors: FormState) => {
    if (nextErrors.name) { nameRef.current?.focus(); return; }
    if (nextErrors.email) { emailRef.current?.focus(); return; }
    if (nextErrors.message) { messageRef.current?.focus(); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { ok, next } = validate();
    if (!ok) {
      toast.error("Please fix the errors before submitting.");
      focusFirstError(next);
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch("https://formsubmit.co/ajax/gabrielnathanael81@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.message,
          _subject: `New Message from [${form.name}]`,
          _captcha: "false",
          _template: "box",
        }),
      });
      const data = await response.json();
      if (response.ok && (data.success === true || data.success === "true")) {
        setSubmitted(true);
        toast.success("Message sent. I'll get back to you soon.");
      } else {
        throw new Error("Failed");
      }
    } catch {
      toast.error("Failed to send message. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldMotion = (index: number) => ({
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    exit: reduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 },
    transition: reduceMotion ? { duration: 0 } : { duration: 0.7, delay: 0.06 * index, ease },
  });

  const fieldErrorId = (field: FormField) => `${field}-error`;

  const renderError = (field: FormField) => (
    <AnimatePresence initial={false}>
      {errors[field] ? (
        <motion.p
          id={fieldErrorId(field)}
          key={errors[field]}
          role="alert"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, height: 0 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, height: "auto" }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, height: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease }}
          className="mt-2 overflow-hidden text-xs text-[var(--accent)]"
        >
          {errors[field]}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );

  const inputBase =
    "w-full appearance-none rounded-none border-0 border-b bg-transparent px-0 py-3 text-base sm:text-[1.05rem] leading-relaxed text-[var(--foreground)] placeholder:text-[var(--foreground-faint)] outline-none transition-[border-color,color,box-shadow] duration-300 focus:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60";

  const inputBorder = (field: FormField) => ({
    borderColor: errors[field] ? "var(--accent)" : "var(--border)",
    boxShadow: focusedField === field ? "0 1px 0 0 var(--accent)" : "none",
  });

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--surface-raised)",
            color: "var(--foreground)",
            border: "1px solid var(--border)",
            borderRadius: "14px",
          },
        }}
      />

      <div className="story-root">
        <AtmosphereCanvas />
        <div ref={pageRef} className="page-story page-offset">
          {/* Opening */}
          <section data-page-hero className="contact-hero relative overflow-hidden" aria-labelledby="contact-title">
            <div className="contact-hero-stage pin-stage">
              <div className="container relative flex min-h-svh flex-col justify-center py-20 sm:py-24">
                <div className="max-w-5xl">
                  <p data-hero-el className="beat-index mb-5 text-[var(--foreground-faint)]">
                    An invitation
                  </p>
                  <h1
                    id="contact-title"
                    data-hero-title
                    data-split="lines"
                    className="display text-[clamp(2.4rem,7vw,6.4rem)] leading-[0.95] max-w-4xl"
                  >
                    Every good project
                    <br />
                    begins with a <span className="text-[var(--accent-strong)]">note</span>.
                  </h1>
                  <p
                    data-hero-el
                    className="mt-6 sm:mt-8 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--foreground-muted)]"
                  >
                    Have a role, a product, or a collaboration in mind? Write a few lines below — I read every message.
                  </p>
                </div>
                <div data-hero-rule className="edge-rule mt-10 sm:mt-14 w-full" aria-hidden="true" />
                <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm" data-hero-el>
                  <span className="beat-index">Or find me elsewhere</span>
                  <Link href="/about" className="explore-link">
                    Start with the person <span className="explore-arrow" aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Contact form */}
          <section className="container-grid pb-14 sm:pb-20" aria-labelledby="composer-title">
            <div className="grid grid-cols-12 gap-8 lg:gap-12">
              <motion.div {...fadeProps} className="col-span-12 lg:col-span-4 xl:col-span-3">
                <p data-from="left" className="kicker mb-4 text-[var(--accent-strong)]">
                  The message
                </p>
                <h2
                  id="composer-title"
                  data-split="words"
                  data-split-scroll
                  className="display text-[clamp(1.8rem,3.2vw,2.8rem)] leading-[1] mb-4"
                >
                  Compose
                </h2>
                <p data-from="right" className="text-[var(--foreground-muted)] leading-relaxed max-w-sm">
                  A short brief is enough — who you are, what you are building, and how I can help.
                </p>
              </motion.div>

              <div className="col-span-12 lg:col-span-8 xl:col-span-9">
                <motion.div {...fadeProps} data-from="bottom" className="max-w-3xl">
                  <AnimatePresence mode="wait" initial={false}>
                    {submitted ? (
                      <motion.div
                        key="success"
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, filter: "blur(6px)" }}
                        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, filter: "blur(4px)" }}
                        transition={reduceMotion ? { duration: 0 } : { duration: 0.7, ease }}
                        className="border-t border-b border-[var(--border)] py-8 sm:py-10"
                        aria-live="polite"
                      >
                        <p className="kicker mb-3">Message sent</p>
                        <p className="display text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.05] mb-3">Thank you for reaching out.</p>
                        <p className="text-[var(--foreground-muted)] leading-relaxed max-w-xl">
                          I&apos;ll get back to you within 24 hours on weekdays.
                        </p>
                        <motion.button
                          whileHover={reduceMotion ? undefined : { y: -2 }}
                          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                          onClick={() => { setSubmitted(false); setForm({ name: "", email: "", message: "" }); setErrors({ name: "", email: "", message: "" }); }}
                          className="btn btn-ghost mt-8 w-full sm:w-auto min-h-[44px]"
                        >
                          Send another message
                        </motion.button>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="form"
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-8 sm:gap-10"
                        noValidate
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                        transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease }}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
                          <motion.div {...fieldMotion(0)}>
                            <label htmlFor="name" className="text-label text-[var(--foreground-muted)] block mb-2">Name</label>
                            <input
                              ref={nameRef}
                              id="name"
                              name="name"
                              type="text"
                              autoComplete="name"
                              value={form.name}
                              onChange={handleChange}
                              onFocus={() => setFocusedField("name")}
                              onBlur={() => setFocusedField((f) => (f === "name" ? null : f))}
                              disabled={isSubmitting}
                              placeholder="Your name"
                              aria-invalid={errors.name ? true : undefined}
                              aria-describedby={errors.name ? fieldErrorId("name") : undefined}
                              className={`${inputBase} min-h-[44px]`}
                              style={inputBorder("name")}
                            />
                            {renderError("name")}
                          </motion.div>

                          <motion.div {...fieldMotion(1)}>
                            <label htmlFor="email" className="text-label text-[var(--foreground-muted)] block mb-2">Email</label>
                            <input
                              ref={emailRef}
                              id="email"
                              name="email"
                              type="email"
                              autoComplete="email"
                              value={form.email}
                              onChange={handleChange}
                              onFocus={() => setFocusedField("email")}
                              onBlur={() => setFocusedField((f) => (f === "email" ? null : f))}
                              disabled={isSubmitting}
                              placeholder="you@example.com"
                              aria-invalid={errors.email ? true : undefined}
                              aria-describedby={errors.email ? fieldErrorId("email") : undefined}
                              className={`${inputBase} min-h-[44px]`}
                              style={inputBorder("email")}
                            />
                            {renderError("email")}
                          </motion.div>
                        </div>

                        <motion.div {...fieldMotion(2)}>
                          <label htmlFor="message" className="text-label text-[var(--foreground-muted)] block mb-2">Message</label>
                          <textarea
                            ref={messageRef}
                            id="message"
                            name="message"
                            rows={7}
                            value={form.message}
                            onChange={handleChange}
                            onFocus={() => setFocusedField("message")}
                            onBlur={() => setFocusedField((f) => (f === "message" ? null : f))}
                            disabled={isSubmitting}
                            placeholder="Tell me about your project, role, or idea..."
                            aria-invalid={errors.message ? true : undefined}
                            aria-describedby={errors.message ? fieldErrorId("message") : undefined}
                            className={`${inputBase} resize-y min-h-[180px] py-4`}
                            style={inputBorder("message")}
                          />
                          {renderError("message")}
                        </motion.div>

                        <motion.div {...fieldMotion(3)} className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2 border-t border-[var(--border)]">
                          <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            whileHover={reduceMotion || isSubmitting ? undefined : { y: -2, scale: 1.01 }}
                            whileTap={reduceMotion || isSubmitting ? undefined : { scale: 0.985 }}
                            className="btn btn-accent w-full sm:w-auto min-h-[44px] disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              <motion.span
                                key={isSubmitting ? "sending" : "idle"}
                                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                                animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                                transition={reduceMotion ? undefined : { duration: 0.3 }}
                                className="inline-flex items-center gap-2"
                              >
                                {isSubmitting ? (
                                  <>
                                    <motion.span
                                      aria-hidden="true"
                                      className="inline-block h-4 w-4 rounded-full border-2 border-[color-mix(in_srgb,var(--accent-foreground)_35%,transparent)] border-t-[var(--accent-foreground)]"
                                      animate={reduceMotion ? undefined : { rotate: 360 }}
                                      transition={reduceMotion ? undefined : { repeat: Infinity, duration: 0.9, ease: "linear" }}
                                    />
                                    Sending...
                                  </>
                                ) : (
                                  "Send message"
                                )}
                              </motion.span>
                            </AnimatePresence>
                          </motion.button>
                          <p className="text-sm text-[var(--foreground-faint)]">Replies usually within 24 hours on weekdays.</p>
                        </motion.div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Direct contact details */}
          <section className="container-grid pb-16 sm:pb-24" aria-labelledby="channels-title">
            <div className="w-full">
            <div className="fx-line w-full" aria-hidden="true" />
            <div className="grid grid-cols-12 gap-8 lg:gap-12 pt-10 sm:pt-14">
              <motion.div {...fadeProps} className="col-span-12 lg:col-span-4">
                <p data-from="left" className="kicker mb-4 text-[var(--accent-strong)]">
                  Direct lines
                </p>
                <h2 id="channels-title" data-split="words" data-split-scroll className="display text-[clamp(1.7rem,3vw,2.6rem)] leading-[1] mb-4">
                  Other ways to reach me
                </h2>
                <p data-from="right" className="text-[var(--foreground-muted)] leading-relaxed max-w-sm">
                  Prefer a quicker channel? Email and WhatsApp are the most direct. I&apos;m open to full-time, freelance,
                  and collaboration inquiries.
                </p>
              </motion.div>

              <motion.div {...fadeProps} className="col-span-12 lg:col-span-8" data-contact-channels>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-0 border-t border-[var(--border)]">
                  <div data-contact-channel className="border-b border-[var(--border)] py-5 sm:py-6">
                    <p className="text-label text-[var(--foreground-faint)] mb-2">Email</p>
                    <a
                      href="mailto:gabrielnathanael81@gmail.com"
                      className="inline-flex max-w-full min-h-[44px] items-center break-all text-[var(--foreground)] hover:text-[var(--accent-strong)] transition-colors"
                    >
                      gabrielnathanael81@gmail.com
                    </a>
                  </div>

                  <div data-contact-channel className="border-b border-[var(--border)] py-5 sm:py-6">
                    <p className="text-label text-[var(--foreground-faint)] mb-2">WhatsApp</p>
                    <a
                      href={`https://wa.me/${WA_NUMBER}?text=${WA_MESSAGE}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center text-[var(--foreground)] hover:text-[var(--accent-strong)] transition-colors"
                    >
                      Start a chat ↗
                    </a>
                    <p className="mt-1 text-sm text-[var(--foreground-muted)]">Fastest for urgent matters.</p>
                  </div>

                  {socials.map((item) => (
                    <div key={item.label} data-contact-channel className="border-b border-[var(--border)] py-5 sm:py-6">
                      <p className="text-label text-[var(--foreground-faint)] mb-2">{item.label}</p>
                      <a
                        href={item.href}
                        target={item.href.startsWith("mailto:") ? undefined : "_blank"}
                        rel={item.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                        className="group inline-flex max-w-full min-h-[44px] items-center gap-2 break-words text-[var(--foreground)] hover:text-[var(--accent-strong)] transition-colors"
                      >
                        <span>{item.handle}</span>
                        <span aria-hidden="true" className="text-[var(--foreground-faint)] transition-colors group-hover:text-[var(--accent)]">↗</span>
                      </a>
                    </div>
                  ))}
                </div>

                <motion.div {...fadeProps} data-from="bottom" className="pt-10 sm:pt-14 max-w-2xl">
                  <p className="pull-statement display text-[clamp(1.35rem,2.4vw,2rem)] leading-[1.15] text-[var(--foreground)]">
                    I look forward to hearing what you&apos;re working on.
                  </p>
                  <p className="mt-3 text-[var(--foreground-muted)] leading-relaxed">
                    Thoughtful messages, clear ideas, and honest collaborations — always welcome.
                  </p>
                </motion.div>
              </motion.div>
            </div>
            </div>
          </section>

          <PageFlowFooter currentHref="/contact" />
        </div>
      </div>
    </>
  );
}
