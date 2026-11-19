"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Toaster, toast } from "sonner";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WA_NUMBER = "6281290265801";
const WA_MESSAGE = encodeURIComponent("Hi Gabriel, I'd like to get in touch!");

const socials = [
  { label: "GitHub", href: "https://github.com/GabrielNathanael", handle: "@GabrielNathanael" },
  { label: "LinkedIn", href: "https://linkedin.com/in/gabriel-nathanael-purba", handle: "Gabriel Nathanael Purba" },
  { label: "Instagram", href: "https://www.instagram.com/gabrielnathanaelp/", handle: "@gabrielnathanaelp" },
  { label: "Email", href: "mailto:gabrielnathanael81@gmail.com", handle: "gabrielnathanael81@gmail.com" },
];

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.08 * i, ease: [0.16, 1, 0.3, 1] } }),
};

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const validate = () => {
    const next = { name: "", email: "", message: "" };
    let ok = true;
    if (!form.name.trim()) { next.name = "Name is required"; ok = false; }
    if (!form.email.trim()) { next.email = "Email is required"; ok = false; }
    else if (!EMAIL_REGEX.test(form.email)) { next.email = "Please enter a valid email"; ok = false; }
    if (!form.message.trim()) { next.message = "Message is required"; ok = false; }
    else if (form.message.trim().length < 10) { next.message = "Message must be at least 10 characters"; ok = false; }
    setErrors(next);
    return ok;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
    if (errors[name as keyof typeof errors]) setErrors((s) => ({ ...s, [name]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors before submitting.");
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

      <div className="page-offset">
        <section className="container-grid pt-8 pb-10 sm:pt-12 sm:pb-14">
          <div className="border-b border-[var(--border)] pb-8 sm:pb-10">
            <motion.h1 variants={reveal} initial="hidden" animate="show" custom={0} className="display text-[clamp(2.2rem,7vw,6.2rem)] leading-[0.96] max-w-4xl">
              Let&apos;s start a <span className="text-[var(--accent-strong)]">conversation</span>.
            </motion.h1>
            <motion.p variants={reveal} initial="hidden" animate="show" custom={1} className="mt-5 max-w-2xl text-[var(--foreground-muted)] text-base sm:text-lg leading-relaxed">
              Have a project, role, or collaboration in mind? Send a message and I&apos;ll get back to you as soon as I can.
            </motion.p>
          </div>
        </section>

        <section className="container-grid pb-16 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <div>
                <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-8 border-b border-[var(--border)] pb-5">
                  <h2 className="display text-[clamp(1.5rem,3vw,2.4rem)] leading-none">Send a message</h2>
                  <span className="text-label text-[var(--foreground-faint)]">Form</span>
                </div>

                {submitted ? (
                  <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="border-l-2 border-[var(--accent)] pl-5 sm:pl-6 py-2">
                    <p className="kicker mb-2">Message sent</p>
                    <p className="text-[var(--foreground)] text-lg font-medium mb-2">Thanks for reaching out.</p>
                    <p className="text-[var(--foreground-muted)]">I&apos;ll get back to you within 24 hours on weekdays.</p>
                    <button onClick={() => { setSubmitted(false); setForm({ name: "", email: "", message: "" }); }} className="btn btn-ghost mt-6 w-full sm:w-auto min-h-[44px]">Send another message</button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="name" className="text-label text-[var(--foreground-muted)] block mb-2">Name</label>
                        <input id="name" name="name" type="text" value={form.name} onChange={handleChange} disabled={isSubmitting} placeholder="Your name"
                          className="w-full rounded-xl border bg-transparent px-4 py-3 text-[var(--foreground)] placeholder:text-[var(--foreground-faint)] outline-none transition-colors focus:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))]"
                          style={{ borderColor: errors.name ? "var(--accent)" : "var(--border)" }} />
                        {errors.name && <p className="mt-2 text-xs text-[var(--accent)]">{errors.name}</p>}
                      </div>
                      <div>
                        <label htmlFor="email" className="text-label text-[var(--foreground-muted)] block mb-2">Email</label>
                        <input id="email" name="email" type="email" value={form.email} onChange={handleChange} disabled={isSubmitting} placeholder="you@example.com"
                          className="w-full rounded-xl border bg-transparent px-4 py-3 text-[var(--foreground)] placeholder:text-[var(--foreground-faint)] outline-none transition-colors focus:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))]"
                          style={{ borderColor: errors.email ? "var(--accent)" : "var(--border)" }} />
                        {errors.email && <p className="mt-2 text-xs text-[var(--accent)]">{errors.email}</p>}
                      </div>
                    </div>
                    <div>
                      <label htmlFor="message" className="text-label text-[var(--foreground-muted)] block mb-2">Message</label>
                      <textarea id="message" name="message" rows={7} value={form.message} onChange={handleChange} disabled={isSubmitting} placeholder="Tell me about your project, opportunity, or idea..."
                        className="w-full rounded-xl border bg-transparent px-4 py-3 text-[var(--foreground)] placeholder:text-[var(--foreground-faint)] outline-none transition-colors focus:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] resize-y min-h-[160px]"
                        style={{ borderColor: errors.message ? "var(--accent)" : "var(--border)" }} />
                      {errors.message && <p className="mt-2 text-xs text-[var(--accent)]">{errors.message}</p>}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-1">
                      <button type="submit" disabled={isSubmitting} className="btn btn-accent w-full sm:w-auto min-h-[44px] disabled:opacity-60 disabled:cursor-not-allowed">
                        {isSubmitting ? "Sending..." : "Send message"}
                      </button>
                      <a href={`https://wa.me/${WA_NUMBER}?text=${WA_MESSAGE}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full sm:w-auto min-h-[44px]">
                        WhatsApp
                      </a>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>

            <motion.aside
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex flex-col"
            >
              <div className="border-t border-[var(--border)] py-6 sm:py-7">
                <p className="kicker mb-3">Availability</p>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-50" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--accent)]" />
                  </span>
                  <span className="text-sm font-medium text-[var(--foreground)]">Open to opportunities</span>
                </div>
                <p className="text-sm text-[var(--foreground-muted)] leading-relaxed">Full-time, freelance, and collaboration inquiries are welcome.</p>
              </div>

              <div className="border-t border-b border-[var(--border)] py-6 sm:py-7">
                <p className="kicker mb-3">Response time</p>
                <p className="text-[var(--foreground-muted)] leading-relaxed">
                  I typically respond within <span className="text-[var(--foreground)] font-medium">24 hours</span> on weekdays. For urgent matters, WhatsApp is the fastest way to reach me.
                </p>
              </div>
            </motion.aside>
          </div>
        </section>
      </div>
    </>
  );
}
