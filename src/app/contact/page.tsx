"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Toaster, toast } from "sonner";
import { SiGithub, SiInstagram } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa";
import { PageFlowFooter } from "@/components/layout/PageFlowFooter";
import { EASE_M3_DECELERATE, Reveal } from "@/components/motion/Reveal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { CircularProgress } from "@/components/ui/CircularProgress";
import { HeroShapes } from "@/components/ui/HeroShapes";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const socials = [
  { label: "GitHub", href: "https://github.com/GabrielNathanael", handle: "@GabrielNathanael", icon: SiGithub },
  { label: "LinkedIn", href: "https://linkedin.com/in/gabriel-nathanael-purba", handle: "Gabriel Nathanael Purba", icon: FaLinkedinIn },
  { label: "Instagram", href: "https://www.instagram.com/gabrielnathanaelp/", handle: "@gabrielnathanaelp", icon: SiInstagram },
];

type FormState = { name: string; email: string; message: string };
type FormField = keyof FormState;

export default function ContactPage() {
  const [form, setForm] = useState<FormState>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<FormState>({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const reduce = !!useReducedMotion();

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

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

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((state) => ({ ...state, [name]: value }));
    if (errors[name as FormField]) setErrors((state) => ({ ...state, [name]: "" }));
  };

  const focusFirstError = (nextErrors: FormState) => {
    if (nextErrors.name) { nameRef.current?.focus(); return; }
    if (nextErrors.email) { emailRef.current?.focus(); return; }
    if (nextErrors.message) messageRef.current?.focus();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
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

  return (
    <>
      <Toaster position="bottom-center" toastOptions={{ className: "md-snackbar" }} />

      <div className="md-page">
        {/* ============================= HERO ============================= */}
        <section className="relative overflow-hidden pt-6 pb-8 sm:pt-10" aria-labelledby="contact-title">
          <HeroShapes variant="contact" />
          <Reveal className="relative">
            <p className="md-label-large md-text-primary inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-tertiary)]" aria-hidden="true" />
              Contact
            </p>
            <h1 id="contact-title" className="md-display-large mt-4 max-w-4xl">
              Every good project begins with a{" "}
              <span className="text-[var(--md-sys-color-primary)]">note</span>
            </h1>
            <p className="md-body-large md-text-variant mt-5 max-w-2xl">
              Have a role, a product, or a collaboration in mind? Write a few lines below — I
              read every message.
            </p>
          </Reveal>
        </section>

        {/* ======================== FORM + CHANNELS ====================== */}
        <section className="pb-8" aria-label="Contact form and channels">
          <div className="grid overflow-hidden rounded-[28px] lg:grid-cols-12">
            {/* Channels panel */}
            <div className="md-contact-panel order-2 flex flex-col gap-6 p-6 sm:p-8 lg:order-1 lg:col-span-5 lg:p-10">
              <div>
                <h2 className="md-headline-medium">Let&apos;s talk</h2>
                <p className="md-body-medium mt-2 max-w-sm opacity-90">
                  Full-time, freelance, or collaboration — all welcome. Prefer a quicker channel?
                  Email is the most direct.
                </p>
              </div>

              <ul className="flex flex-col gap-4">
                <li className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-primary)]">
                    <MaterialIcon name="mail" size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="md-label-medium opacity-80">Email</p>
                    <a
                      href="mailto:gabrielnathanael81@gmail.com"
                      className="md-title-small break-all hover:underline"
                    >
                      gabrielnathanael81@gmail.com
                    </a>
                  </div>
                </li>

                {socials.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.label} className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-primary)]">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="md-label-medium opacity-80">{item.label}</p>
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="md-title-small inline-flex items-center gap-1 break-all hover:underline"
                        >
                          {item.handle} <MaterialIcon name="arrow_outward" size={15} />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-auto rounded-[16px] bg-[color-mix(in_srgb,var(--md-sys-color-surface-container-lowest)_55%,transparent)] p-4">
                <p className="md-title-small">Replies usually within 24 hours on weekdays</p>
              </div>
            </div>

            {/* Form */}
            <div className="order-1 bg-[var(--md-sys-color-surface)] p-6 sm:p-8 lg:order-2 lg:col-span-7 lg:p-10">
              <h2 className="md-headline-small">Send a message</h2>
              <p className="md-body-medium mt-1 text-[var(--md-sys-color-on-surface-variant)]">
                A short brief is enough — who you are, what you are building, and how I can help.
              </p>

              <AnimatePresence mode="wait" initial={false}>
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
                    animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: reduce ? 0 : 0.3, ease: EASE_M3_DECELERATE }}
                    className="mt-6 md-card md-card--outlined flex flex-col items-start gap-3 rounded-[16px] p-5"
                    aria-live="polite"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]">
                      <MaterialIcon name="check_circle" size={26} filled />
                    </span>
                    <p className="md-title-large">Message sent</p>
                    <p className="md-body-medium text-[var(--md-sys-color-on-surface-variant)]">
                      Thank you for reaching out. I&apos;ll get back to you within 24 hours on
                      weekdays.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({ name: "", email: "", message: "" });
                        setErrors({ name: "", email: "", message: "" });
                      }}
                      className="md-btn md-btn--tonal"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={false}
                    animate={{ opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: reduce ? 0 : 0.25, ease: EASE_M3_DECELERATE }}
                    className="mt-6 flex flex-col gap-6"
                  >
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className={`md-field ${errors.name ? "md-field--error" : ""}`}>
                        <input
                          ref={nameRef}
                          id="name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={form.name}
                          onChange={handleChange}
                          disabled={isSubmitting}
                          placeholder=" "
                          aria-invalid={errors.name ? true : undefined}
                          aria-describedby={errors.name ? "name-error" : undefined}
                          className="md-field__input"
                        />
                        <label htmlFor="name" className="md-field__label">Name</label>
                        {errors.name ? (
                          <p id="name-error" role="alert" className="md-field__support">{errors.name}</p>
                        ) : null}
                      </div>

                      <div className={`md-field ${errors.email ? "md-field--error" : ""}`}>
                        <input
                          ref={emailRef}
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={handleChange}
                          disabled={isSubmitting}
                          placeholder=" "
                          aria-invalid={errors.email ? true : undefined}
                          aria-describedby={errors.email ? "email-error" : undefined}
                          className="md-field__input"
                        />
                        <label htmlFor="email" className="md-field__label">Email</label>
                        {errors.email ? (
                          <p id="email-error" role="alert" className="md-field__support">{errors.email}</p>
                        ) : null}
                      </div>
                    </div>

                    <div className={`md-field md-field--textarea ${errors.message ? "md-field--error" : ""}`}>
                      <textarea
                        ref={messageRef}
                        id="message"
                        name="message"
                        rows={7}
                        value={form.message}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        placeholder=" "
                        aria-invalid={errors.message ? true : undefined}
                        aria-describedby={errors.message ? "message-error" : undefined}
                        className="md-field__input"
                      />
                      <label htmlFor="message" className="md-field__label">Message</label>
                      {errors.message ? (
                        <p id="message-error" role="alert" className="md-field__support">{errors.message}</p>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-3 border-t border-[var(--md-sys-color-outline-variant)] pt-5 sm:flex-row sm:items-center">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="md-btn md-btn--filled min-h-11"
                      >
                        {isSubmitting ? (
                          <>
                            <CircularProgress size={18} label="Sending message" />
                            Sending…
                          </>
                        ) : (
                          <>
                            Send message <MaterialIcon name="send" size={18} />
                          </>
                        )}
                      </button>
                      <p className="md-body-small text-[var(--md-sys-color-on-surface-variant)]">
                        Replies usually within 24 hours on weekdays.
                      </p>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ============================ CLOSING ========================== */}
        <section className="md-section" aria-label="Closing">
          <Reveal>
            <div className="md-card md-card--primary rounded-[24px] p-6 sm:p-8">
              <p className="md-headline-small max-w-2xl">
                I look forward to hearing what you&apos;re working on
              </p>
              <p className="md-body-medium mt-2 max-w-xl opacity-90">
                Thoughtful messages, clear ideas, and honest collaborations — always welcome.
              </p>
              <Link href="/about" className="md-btn md-btn--filled mt-5">
                Start with the person <MaterialIcon name="arrow_forward" size={18} />
              </Link>
            </div>
          </Reveal>
        </section>

        <PageFlowFooter currentHref="/contact" />
      </div>
    </>
  );
}
