import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Nav, Footer, useReveal } from "@/components/wskrs/Nav";
import { Timecode } from "@/components/wskrs/Section";
import { EMAIL, PHONE, PHONE_HREF } from "@/components/wskrs/data";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — WSKRS, Cairo post-production" },
      {
        name: "description",
        content:
          "Start an enquiry with WSKRS: editing, color, VFX, sound, mastering and DCP from Cairo.",
      },
      { property: "og:title", content: "Contact — WSKRS" },
      { property: "og:description", content: "Start an enquiry with WSKRS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

const services = [
  "Editorial",
  "Color",
  "VFX & GFX",
  "Sound finishing",
  "Mastering",
  "DCP & delivery",
];

function Contact() {
  useReveal();
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = [
      `Name: ${d.get("name")}`,
      `Production: ${d.get("production")}`,
      `Services: ${d.getAll("svc").join(", ") || "—"}`,
      `Timeline: ${d.get("timeline")}`,
      "",
      String(d.get("message") ?? ""),
    ].join("\n");
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(body)}`;
    setDone(true);
  };
  return (
    <>
      <Nav tone="dark" />
      <main id="main" className="px-5 pb-24 pt-28 md:px-10 md:pt-36">
        <Timecode t="SLATE IN · REC" className="mb-3 block" />
        <h1 className="font-soft text-[17vw] leading-[0.9] md:text-[10vw]">
          Have a film that needs its <span className="text-amber">final shape?</span>
        </h1>
        <div className="mt-14 grid gap-10 md:grid-cols-2 md:gap-6">
          <form onSubmit={submit} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-lg text-ink-soft">Your name</span>
                <input
                  name="name"
                  required
                  autoComplete="name"
                  className="w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-lg"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-lg text-ink-soft">Production / company</span>
                <input
                  name="production"
                  autoComplete="organization"
                  className="w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-lg"
                />
              </label>
            </div>
            <fieldset>
              <legend className="mb-3 text-lg text-ink-soft">What do you need?</legend>
              <div className="flex flex-wrap gap-2">
                {services.map((s) => (
                  <label key={s} className="cursor-pointer">
                    <input type="checkbox" name="svc" value={s} className="peer sr-only" />
                    <span className="inline-block rounded-full border-2 border-ink px-4 py-1.5 text-lg peer-checked:border-amber peer-checked:bg-amber peer-checked:text-screen peer-focus-visible:outline-2 peer-focus-visible:outline-amber">
                      {s}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block">
              <span className="mb-2 block text-lg text-ink-soft">Rough timeline</span>
              <input
                name="timeline"
                placeholder="e.g. picture lock in March"
                className="w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-lg"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-lg text-ink-soft">Tell us about the film</span>
              <textarea
                name="message"
                rows={5}
                required
                className="w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-lg"
              />
            </label>
            <button
              type="submit"
              className="rounded-full bg-amber px-8 py-4 font-display text-2xl text-screen transition-transform hover:-rotate-1 hover:scale-[1.02]"
            >
              Say hello →
            </button>
            {done && (
              <p className="text-lg text-ink-soft" role="status">
                Your mail app should have opened. If not, write to{" "}
                <a className="underline" href={`mailto:${EMAIL}`}>
                  {EMAIL}
                </a>
                .
              </p>
            )}
            <p className="text-sm text-ink-soft">
              This form opens your email app — no message is stored on this site.
            </p>
          </form>
          <aside className="space-y-6">
            <div className="card-round flex min-h-40 flex-col justify-between bg-screen p-8 text-paper">
              <span className="flex items-center gap-2 text-lg">
                <span className="anim-bob h-2.5 w-2.5 rounded-full bg-amber" /> Studio status
              </span>
              <span className="font-display text-4xl">
                Booking Q1 projects{" "}
                <span className="block text-base font-normal text-paper-dim">
                  [placeholder availability]
                </span>
              </span>
            </div>
            <div className="card-round bg-muted p-8">
              <span className="text-lg text-ink-soft">Or directly</span>
              <a
                href={`mailto:${EMAIL}`}
                className="mt-2 block font-display text-2xl underline-offset-4 hover:text-amber hover:underline"
              >
                {EMAIL}
              </a>
              <a
                href={PHONE_HREF}
                className="block font-display text-2xl underline-offset-4 hover:text-amber hover:underline"
              >
                {PHONE}
              </a>
              <p className="mt-4 text-lg text-ink-soft">Cairo, Egypt</p>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
