import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EMAIL, PHONE, PHONE_HREF } from "./data";

const items = [
  ["Work", "/work"],
  ["Studio", "/#studio"],
  ["Services", "/#services"],
  ["Contact", "/contact"],
] as const;

export function Nav({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const onPaper = solid || tone === "dark";
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${open ? "bg-paper text-ink" : onPaper ? "bg-paper/90 text-ink backdrop-blur" : "text-paper"}`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-amber focus:px-3 focus:py-2 focus:text-screen"
      >
        Skip to content
      </a>
      <nav
        className="mx-auto grid max-w-[1800px] grid-cols-2 items-center px-5 py-4 md:grid-cols-5 md:px-10"
        aria-label="Primary"
      >
        <Link to="/" className="block w-28 md:w-32" aria-label="WSKRS home">
          <img
            src={
              onPaper || open ? "/assets/wskrs/logo-colored.webp" : "/assets/wskrs/logo-white.webp"
            }
            alt="WSKRS"
            className="h-auto w-full"
          />
        </Link>
        {items.map(([l, h]) => (
          <a
            key={l}
            href={h}
            className="hidden text-lg font-medium hover:text-amber md:block md:justify-self-center last:md:justify-self-end"
          >
            {l}
          </a>
        ))}
        <button
          className="justify-self-end text-lg font-medium md:hidden"
          aria-expanded={open}
          aria-controls="mnav"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>
      {open && (
        <ul id="mnav" className="h-[100svh] px-5 pt-6 md:hidden">
          {items.map(([l, h]) => (
            <li key={l}>
              <a
                href={h}
                onClick={() => setOpen(false)}
                className="block py-2 font-display text-7xl hover:text-amber"
              >
                {l}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer id="contact" className="bg-paper px-5 pb-8 pt-28 text-ink md:px-10 md:pt-40">
      <div className="mx-auto max-w-[1800px]">
        <div className="relative">
          <h2 className="font-display text-[17vw] md:text-[11vw]">
            Have a film that needs its <span className="font-soft text-amber">final shape?</span>
          </h2>
          <img
            src="/assets/wskrs/logo-colored.webp"
            alt=""
            aria-hidden
            className="anim-float absolute -top-6 right-2 w-28 md:right-10 md:w-52"
          />
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <a
            href={`mailto:${EMAIL}?subject=Project%20enquiry`}
            className="card-round group flex min-h-56 flex-col justify-between bg-amber p-8 text-screen transition-transform hover:-rotate-1"
          >
            <span className="text-lg font-medium">Start an enquiry</span>
            <span className="font-display text-5xl md:text-6xl">
              Say hello{" "}
              <span className="inline-block transition-transform group-hover:translate-x-2">→</span>
            </span>
          </a>
          <div className="card-round flex min-h-56 flex-col justify-between bg-screen p-8 text-paper">
            <span className="flex items-center gap-2 text-lg">
              <span className="h-2.5 w-2.5 rounded-full bg-amber anim-bob" /> Studio status
            </span>
            <span className="font-display text-4xl">
              Booking Q1 projects{" "}
              <span className="block text-base font-normal text-paper-dim">
                [placeholder availability]
              </span>
            </span>
          </div>
          <div className="card-round flex min-h-56 flex-col justify-between bg-muted p-8">
            <span className="text-lg">Find us</span>
            <span className="font-display text-4xl">Cairo, Egypt</span>
            <span className="space-y-1">
              <a
                href={`mailto:${EMAIL}`}
                className="block underline-offset-4 hover:text-amber hover:underline"
              >
                {EMAIL}
              </a>
              <a
                href={PHONE_HREF}
                className="block underline-offset-4 hover:text-amber hover:underline"
              >
                {PHONE}
              </a>
            </span>
          </div>
        </div>
        <div className="mt-24 flex flex-col justify-between gap-6 border-t border-border pt-6 text-sm md:flex-row md:items-end">
          <div className="flex gap-6 text-base">
            <a href="https://www.instagram.com/wskrs.studio/" className="hover:text-amber">
              Instagram [verify]
            </a>
            <a href="https://wskrs.studio/" className="hover:text-amber">
              Current site
            </a>
            <a href="/#work" className="hover:text-amber">
              Work
            </a>
          </div>
          <span className="text-ink-soft">
            © 2026 WSKRS Studio · Design concept, not the live site
          </span>
        </div>
        <img src="/assets/wskrs/logo-main.webp" alt="WSKRS" className="mt-14 h-auto w-full" />
      </div>
    </footer>
  );
}

export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("is-in")),
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
