import { copy } from "@/components/wskrs/settings";
import { Wordmark } from "./Wordmark";
import { Link } from "@tanstack/react-router";
import { useRef } from "react";
import { films, projectsBySlug } from "./data";
import "./hero.css";

function Laurel() {
  return (
    <svg aria-hidden="true" width="40" height="84" viewBox="0 0 40 84" fill="currentColor">
      <path d="M35 81Q-9 53 23 5" stroke="currentColor" fill="none" />
      {Array.from({ length: 12 }, (_, i) => {
        const t = i / 12,
          x = 35 * (1 - t) ** 2 - 18 * (1 - t) * t + 23 * t * t,
          y = 81 * (1 - t) ** 2 + 106 * t * (1 - t) + 5 * t * t;
        return (
          <g
            key={i}
            transform={`translate(${x} ${y}) rotate(${((Math.atan2(-88 + 152 * t, 56 + 40 * t) * 180) / Math.PI).toFixed(3)})`}
          >
            <path d="M0 0Q-7 -2 -7 -10Q-1 -6 0 0M0 0Q6 -2 6 -9Q1 -6 0 0" />
          </g>
        );
      })}
    </svg>
  );
}

import { menu, visible, safeLink } from "./settings";
const nextId = visible[0]?.id ?? "contact";
export function Hero() {
  const track = useRef<HTMLDivElement>(null);
  function go(index: number) {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduced ? "instant" : "smooth";
    if (index === films.length) {
      document.getElementById(nextId)?.scrollIntoView({ behavior });
      return;
    }
    const card = el.children[index] as HTMLElement;
    el.scrollTo({ top: card.offsetTop - (el.clientHeight - card.clientHeight) / 2, behavior });
    card.focus({ preventScroll: true });
  }
  return (
    <section className="cinema" aria-label="Featured films">
      <a href={"#" + nextId} className="sr-only focus:not-sr-only focus:absolute focus:z-50">
        {copy("Skip films")}
      </a>
      <header>
        <Link to="/" aria-label="WSKRS home">
          <Wordmark />
        </Link>
        <nav aria-label="Primary">
          {menu("Primary").map(({ title, url }, i) => (
            <a key={i} href={safeLink(url).replace(/^\/#/, "#")}>
              {title}
              {url === "/contact" ? " ↗" : ""}
            </a>
          ))}
        </nav>
      </header>
      <div
        className="film-track"
        ref={track}
        tabIndex={0}
        role="region"
        aria-label="Scroll through films"
        onKeyDown={(e) => {
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
          const el = e.currentTarget;
          if (el.children.length === 1) {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              go(1);
            }
            return;
          }
          const current = Math.round(
            el.scrollTop /
              ((el.children[1] as HTMLElement).offsetTop -
                (el.children[0] as HTMLElement).offsetTop),
          );
          if (!current && e.key === "ArrowUp") return;
          e.preventDefault();
          go(current + (e.key === "ArrowDown" ? 1 : -1));
        }}
      >
        {films.map(({ slug, director, distinction, festival, status }, i) => {
          const film = projectsBySlug.get(slug)!;
          const words = film.title.trim().split(/\s+/);
          const split = Math.ceil(words.length / 2);

          return (
            <article key={slug} tabIndex={-1} className="film-frame" aria-label={film.title}>
              <img
                className="film-photo"
                src={film.artwork?.["Featured film"] || film.image}
                alt=""
                fetchPriority={i ? "auto" : "high"}
              />
              {distinction && (
                <div className="festival">
                  <Laurel />
                  <div>
                    <small>
                      {status} · {film.year}
                    </small>
                    <strong>{distinction}</strong>
                    <span>{festival}</span>
                  </div>
                  <Laurel />
                </div>
              )}
              <div className="film-info">
                <h2>
                  {words.slice(0, split).join(" ")}
                  {words.length > 1 && (
                    <>
                      <br />
                      <em>{words.slice(split).join(" ")}</em>
                    </>
                  )}
                </h2>
                <dl>
                  {[
                    [copy("Director"), director],
                    [copy("Year"), film.year],
                    [copy("Category"), film.format],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="film-step">
                <span>
                  0{i + 1} / 0{films.length}
                </span>
                {i > 0 && (
                  <button aria-label="Previous film" onClick={() => go(i - 1)}>
                    ↑
                  </button>
                )}
                <button
                  onClick={() => go(i + 1)}
                  aria-label={
                    i === films.length - 1 ? "Continue to studio introduction" : "Next film"
                  }
                >
                  ↓
                </button>
              </div>
              <Link
                className="film-ticket"
                to="/work/$slug"
                params={{ slug }}
                aria-label={`Explore ${film.title}`}
              >
                {copy("Explore ")}
                <span>→</span>
              </Link>
            </article>
          );
        })}
      </div>
      <h1 className="sr-only">{copy("WSKRS Studio — Selected films")}</h1>
    </section>
  );
}
