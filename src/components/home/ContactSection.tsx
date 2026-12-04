"use client";

import { useState, type FormEvent } from "react";
import clsx from "clsx";
import { ArrowUpRightIcon, CheckIcon, InstagramIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons/UiIcons";
import { site, whatsappLink } from "@/data/site";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "h-12 w-full border border-ink/15 bg-white px-4 text-[14px] outline-none transition-colors placeholder:text-ink/35 focus:border-ink";

/**
 * "Get in touch" — direct lines on the left (call, WhatsApp, Instagram,
 * email), and an enquiry form on the right. The form emails the store
 * (site.formEndpoint) with the visitor's name, phone, email and what
 * they're interested in.
 */
export function ContactSection({ interests }: { interests: string[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("idle");

  const toggle = (label: string) =>
    setPicked((cur) => (cur.includes(label) ? cur.filter((x) => x !== label) : [...cur, label]));

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const payload = {
      name,
      phone: String(data.get("phone") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      interested_in: picked.length ? picked.join(", ") : "—",
      message: String(data.get("message") ?? "").trim() || "—",
      _subject: `New enquiry from ${name} — S.O.L website`,
      _replyto: String(data.get("email") ?? "").trim(),
      _template: "table",
      _captcha: "false",
    };
    setStatus("sending");
    try {
      const res = await fetch(site.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: string | boolean };
      if (!res.ok || String(json.success) !== "true") throw new Error("not sent");
      setStatus("sent");
      form.reset();
      setPicked([]);
    } catch {
      setStatus("error");
    }
  }

  const lines = [
    { icon: PhoneIcon, label: "Call us", value: site.phone.display, href: `tel:${site.phone.tel}` },
    { icon: WhatsAppIcon, label: "WhatsApp", value: "Chat with a stylist", href: whatsappLink("Hi S.O.L! I have a question."), external: true },
    { icon: InstagramIcon, label: "Instagram", value: site.instagram.handle, href: site.instagram.url, external: true },
    { icon: MailIcon, label: "Email", value: site.email, href: `mailto:${site.email}` },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="container-x scroll-mt-24 pt-16 md:pt-28">
      <div className="grid overflow-hidden bg-sand lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* Direct lines */}
        <div className="flex flex-col p-6 md:p-12">
          <p data-reveal className="eyebrow text-muted">
            Get in touch
          </p>
          <h2
            id="contact-title"
            data-reveal-text
            className="mt-3 text-[30px] leading-[1.08] font-semibold tracking-[-0.025em] md:text-[42px]"
          >
            Tell us what you’re looking for.
          </h2>
          <p data-reveal className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
            Leave your details and what you’re interested in — a stylist will get back to you with options, sizes and
            availability.
          </p>

          <ul data-reveal-stagger className="mt-8 border-t border-sand-2 lg:mt-auto lg:pt-0">
            {lines.map(({ icon: Icon, label, value, href, external }) => (
              <li key={label} className="border-b border-sand-2">
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group flex items-center gap-4 py-4"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white transition-colors duration-300 group-hover:bg-ink group-hover:text-white">
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] text-muted">{label}</span>
                    <span className="block truncate text-[15px] font-semibold transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-1 md:text-[16px]">
                      {value}
                    </span>
                  </span>
                  <ArrowUpRightIcon className="size-5 shrink-0 opacity-40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Enquiry form */}
        <div className="bg-white/60 p-6 md:p-12">
          {status === "sent" ? (
            <div role="status" className="flex h-full min-h-[420px] flex-col items-start justify-center">
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-ink text-white">
                <CheckIcon className="size-6" />
              </span>
              <p className="mt-6 text-[24px] font-semibold tracking-[-0.01em]">Thank you — we’ve got your details.</p>
              <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted">
                A stylist will reach out shortly. Want a faster reply? Message us on WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-8 text-[13px] font-semibold underline underline-offset-4 hover:no-underline"
              >
                Send another enquiry
              </button>
            </div>
          ) : (
            <form data-reveal onSubmit={submit} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-[13px] font-medium">
                  Name *
                  <input name="name" required autoComplete="name" placeholder="Your full name" className={field} />
                </label>
                <label className="grid gap-1.5 text-[13px] font-medium">
                  Contact number *
                  <input
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    pattern="[0-9+\s\-]{10,16}"
                    title="10-digit mobile number"
                    placeholder="+91 98765 43210"
                    className={field}
                  />
                </label>
              </div>
              <label className="grid gap-1.5 text-[13px] font-medium">
                Email *
                <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={field} />
              </label>

              <fieldset className="mt-1">
                <legend className="text-[13px] font-medium">Interested in</legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {[...interests, "Styling help", "Something else"].map((label) => {
                    const on = picked.includes(label);
                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(label)}
                        className={clsx(
                          "inline-flex h-9 items-center gap-1.5 border px-3.5 text-[13px] transition-colors duration-200",
                          on ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink",
                        )}
                      >
                        {on && <CheckIcon className="size-3.5" />}
                        {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <label className="grid gap-1.5 text-[13px] font-medium">
                Anything specific? <span className="sr-only">(optional)</span>
                <textarea
                  name="message"
                  rows={3}
                  placeholder="e.g. a black shirt for a wedding, size L"
                  className={clsx(field, "h-auto resize-none py-3")}
                />
              </label>

              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-2 h-12 bg-ink text-[13px] font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-black/80 disabled:opacity-60"
              >
                {status === "sending" ? "Sending…" : "Send details"}
              </button>

              {status === "error" && (
                <p role="alert" className="text-[13px] leading-relaxed text-[#9b2c2c]">
                  Sorry — that didn’t go through. Please try again, or reach us on{" "}
                  <a href={whatsappLink("Hi S.O.L! I'd like some help.")} target="_blank" rel="noreferrer" className="underline">
                    WhatsApp
                  </a>{" "}
                  or at{" "}
                  <a href={`mailto:${site.email}`} className="underline">
                    {site.email}
                  </a>
                  .
                </p>
              )}
              <p className="text-[12px] text-muted">We’ll only use your details to reply to this enquiry.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
