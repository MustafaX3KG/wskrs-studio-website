import { copy } from "@/components/wskrs/settings";
import { draft } from "./preview";
import { Chapter } from "./Chapter";
import { Wordmark } from "./Wordmark";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EMAIL, PHONE, PHONE_HREF } from "./data";

import { menu, safeLink } from "./settings";
const items = menu("Primary").map(({ title, url }) => [title, safeLink(url)] as const);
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
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${open ? "bg-background text-ink" : onPaper ? "bg-background/90 text-ink backdrop-blur" : "text-paper"}`}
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
        <Link to="/" className="block w-20 md:w-28" aria-label="WSKRS home">
          <Wordmark />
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
          {open ? copy("Close") : copy("Menu")}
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
  if (draft?.Appearance[0]?.footer === "No") return null;
  return (
    <footer className="sheet closing" id="contact">
      <Chapter label="Contact" number={8} />
      <div className="closing-main">
        <h2>
          {copy("Tell us about")}
          <br />
          <em>{copy("your film.")}</em>
        </h2>
        <div>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <a href={PHONE_HREF}>{PHONE}</a>
          <Link className="ticket" to="/contact">
            {copy("Start an enquiry ↗")}
          </Link>
        </div>
      </div>
      <div className="endline">
        <small>{draft?.Contact[0]?.location ?? "Cairo, Egypt"}</small>
        <a href={safeLink(draft?.Contact[0]?.agency ?? "https://threekg.com")}>
          {copy("© WSKRS Studio · By 3KG")}
        </a>
        <a href="#main">{copy("Back to top ↑")}</a>
      </div>
      <Link className="closing-logo" to="/" aria-label="WSKRS home">
        <Wordmark />
      </Link>
    </footer>
  );
}
