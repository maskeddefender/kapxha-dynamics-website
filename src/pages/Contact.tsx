import { useRef, useState, type FormEvent } from "react";
import { PageHero } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { Faq } from "../components/Faq";
import { usePageMeta } from "../hooks/usePageMeta";
import { media } from "../content/media";
import { contactFaqs, inquiryTypes } from "../content/pages";
import { site } from "../content/site";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const field =
  "mt-2 block w-full min-h-12 border border-line bg-coal px-4 py-3 text-[1rem] text-bone placeholder:text-ash transition-colors duration-300 hover:border-bone/40 focus:border-bone";

export function Contact() {
  usePageMeta(
    "Contact — Nitimaan",
    "Get in touch with Nitimaan about partnerships, products and solutions, press or careers.",
  );
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    const next: Errors = {};
    if (!v("name")) next.name = "Please tell us your name.";
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) next.email = "Enter a valid email address.";
    if (v("message").length < 10) next.message = "Please write a few words about what you need.";
    setErrors(next);
    setSent(false);
    const first = (Object.keys(next) as (keyof Errors)[])[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const type = inquiryTypes.find((t) => t.id === v("type")) ?? inquiryTypes[0];
    const to = type.id === "careers" ? site.contact.careersEmail : type.id === "press" ? site.contact.pressEmail : site.contact.email;
    const lines = [v("message"), "", `— ${v("name")}`];
    if (v("org")) lines.push(`Organisation: ${v("org")}`);
    lines.push(`Reply to: ${v("email")}`);
    const body = lines.join("\n");
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(`${type.label} — ${v("name")}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${k}-err`} role="alert" className="mt-2 text-[0.85rem] text-accent">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: keyof Errors) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${k}-err` : undefined,
  });

  return (
    <>
      <PageHero
        eyebrow="Contact"
        lines={["Let’s talk", "about flight."]}
        slot={media.contact.hero}
        lead="Partnerships, products, press or careers — tell us what you have in mind."
      />

      <section className="bg-ink py-20 md:py-32">
        <div className="shell grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <h2 className="display-md">Reach us directly.</h2>
              <ul className="rule mt-10">
                {[
                  ["General", site.contact.email],
                  ["Careers", site.contact.careersEmail],
                  ["Press", site.contact.pressEmail],
                ].map(([label, mail]) => (
                  <li key={label} className="border-b border-line py-5">
                    <p className="eyebrow">{label}</p>
                    <a href={`mailto:${mail}`} className="inline-flex min-h-11 items-center break-all text-[1.05rem] hover:text-accent">
                      {mail}
                    </a>
                  </li>
                ))}
                <li className="border-b border-line py-5">
                  <p className="eyebrow">Location</p>
                  <p className="mt-1 text-[1.05rem] text-fog">{site.contact.location ?? "To be confirmed"}</p>
                </li>
              </ul>
            </Reveal>
          </div>

          <Reveal className="lg:col-span-7 lg:col-start-6" delay={0.1}>
            <form ref={form} onSubmit={submit} noValidate aria-label="Contact form" className="grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="type" className="eyebrow">
                  I’m writing about
                </label>
                <select id="type" name="type" defaultValue="general" className={`${field} appearance-none`}>
                  {inquiryTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="name" className="eyebrow">
                  Name
                </label>
                <input id="name" name="name" type="text" autoComplete="name" required className={field} {...a11y("name")} />
                {err("name")}
              </div>
              <div>
                <label htmlFor="email" className="eyebrow">
                  Email
                </label>
                <input id="email" name="email" type="email" autoComplete="email" required className={field} {...a11y("email")} />
                {err("email")}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="org" className="eyebrow">
                  Organisation <span className="normal-case tracking-normal">(optional)</span>
                </label>
                <input id="org" name="org" type="text" autoComplete="organization" className={field} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="message" className="eyebrow">
                  Message
                </label>
                <textarea id="message" name="message" rows={6} required className={`${field} resize-y`} {...a11y("message")} />
                {err("message")}
              </div>
              <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="group inline-flex min-h-12 items-center justify-center gap-3 bg-bone px-6 py-3.5 text-[0.95rem] font-medium text-ink transition-colors duration-300 hover:bg-accent"
                >
                  Send message
                  <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
                    →
                  </span>
                </button>
                <p className="text-[0.85rem] text-ash">Opens your email app with the message ready to send.</p>
              </div>
              {sent && (
                <p role="status" className="border border-line p-4 text-[0.95rem] text-fog sm:col-span-2">
                  Your email app should now be open. If nothing happened, write to{" "}
                  <a className="text-bone underline underline-offset-4" href={`mailto:${site.contact.email}`}>
                    {site.contact.email}
                  </a>
                  .
                </p>
              )}
            </form>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-24 md:py-32" aria-labelledby="faq">
        <div className="shell grid gap-12 md:grid-cols-12">
          <h2 id="faq" className="display-md md:col-span-4">
            Common questions
          </h2>
          <div className="md:col-span-7 md:col-start-6">
            <Faq items={contactFaqs} />
          </div>
        </div>
      </section>
    </>
  );
}
