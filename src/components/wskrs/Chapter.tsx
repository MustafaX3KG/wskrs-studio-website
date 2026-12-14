import { Link } from "@tanstack/react-router";
import { Wordmark } from "./Wordmark";
import { useRef } from "react";

export function Chapter({ label, number }: { label: string; number: number }) {
  const menu = useRef<HTMLDetailsElement>(null);
  return (
    <header className="chapter">
      <a href="#main" aria-label="Back to top">
        <Wordmark />
      </a>
      <span>Cairo, EG&emsp;/&emsp;Post-production</span>
      <span className="chapter-id">
        {label}&emsp;(0{number} / 08)
      </span>
      <details
        ref={menu}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            menu.current?.querySelector("summary")?.focus();
            e.currentTarget.open = false;
          }
        }}
      >
        <summary>Menu&emsp;☰</summary>
        <nav
          aria-label={label + " navigation"}
          onClick={() => {
            if (menu.current) menu.current.open = false;
          }}
        >
          <Link to="/">Featured films</Link>
          <Link to="/work">All work</Link>
          <a href="/#services">Services</a>
          <a href="/#studio">Team</a>
          <a href="/#collaborations">Collaborations</a>
          <a href="/#festivals">Festivals</a>
          <Link to="/contact">Contact</Link>
        </nav>
      </details>
    </header>
  );
}
