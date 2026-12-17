import { copy } from "@/components/wskrs/settings";
import { Link } from "@tanstack/react-router";
import { team } from "./catalog";
import { useState, useRef, useEffect } from "react";
import { Chapter } from "./Chapter";

import "./team.css";

export function Team() {
  const [preview, setPreview] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [start, setStart] = useState(0);
  const [size, setSize] = useState(4);
  const touch = useRef<number | null>(null);
  const active = pinned ?? preview;
  const first = Math.min(start, Math.max(0, team.length - size));
  const last = Math.min(first + size, team.length);
  function close() {
    setPinned(null);
    setPreview(null);
  }
  useEffect(() => {
    const tablet = matchMedia("(max-width:950px)");
    const mobile = matchMedia("(max-width:680px)");
    function resize() {
      close();
      setSize(mobile.matches ? 2 : tablet.matches ? 3 : 4);
    }
    resize();
    tablet.addEventListener("change", resize);
    mobile.addEventListener("change", resize);
    return () => {
      tablet.removeEventListener("change", resize);
      mobile.removeEventListener("change", resize);
    };
  }, []);
  function move(dir: number) {
    close();
    setStart(Math.max(0, Math.min(team.length - size, first + size * dir)));
  }
  return (
    <section
      className="sheet people"
      id="studio"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <Chapter label="People" number={5} />
      <div className="sheet-title">
        <h2>
          {copy("In the ")}
          <em>{copy("cutting room")}</em>
        </h2>
        <div className="paging">
          <small aria-live="polite">
            {first + 1} – {last} / {team.length}
          </small>
          <button disabled={first === 0} onClick={() => move(-1)} aria-label="Previous people">
            ←
          </button>
          <button disabled={last === team.length} onClick={() => move(1)} aria-label="Next people">
            →
          </button>
        </div>
      </div>
      <div
        className="team-rail"
        role="region"
        aria-label="Studio team"
        onPointerDown={(e) => {
          touch.current = e.pointerType === "touch" ? e.clientX : null;
        }}
        onPointerCancel={() => {
          touch.current = null;
        }}
        onPointerUp={(e) => {
          if (touch.current !== null) {
            const dx = e.clientX - touch.current;
            if (Math.abs(dx) > 55) move(dx < 0 ? 1 : -1);
            touch.current = null;
          }
        }}
      >
        {team.slice(first, last).map(({ name, role, photo, summary, slug, founder }, offset) => {
          const i = first + offset;
          const open = active === i;
          return (
            <div
              key={name}
              className={open ? "member expanded" : "member"}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && pinned === null) setPreview(i);
              }}
              onPointerLeave={() => setPreview(null)}
              onClick={(e) => {
                if (open && pinned === null && !(e.target as HTMLElement).closest("button,a")) {
                  setPinned(i);
                  setPreview(null);
                }
              }}
            >
              <button
                type="button"
                className="member-toggle"
                aria-expanded={open}
                aria-controls={`bio-${i}`}
                aria-label={`${name}, ${role}`}
                onClick={() => {
                  setPreview(null);
                  setPinned(pinned === i ? null : i);
                }}
              >
                <span className="portrait">
                  {photo ? (
                    <img src={photo} alt="" loading="lazy" />
                  ) : (
                    name
                      .split(" ")
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")
                  )}
                </span>
                <span className="member-name">{name}</span>
                <small>{role}</small>
              </button>
              <div hidden={!open} id={`bio-${i}`} className="member-bio">
                <button
                  className="bio-close"
                  aria-label={`Close ${name} biography`}
                  onClick={(e) => {
                    e.currentTarget
                      .closest(".member")
                      ?.querySelector<HTMLButtonElement>(".member-toggle")
                      ?.focus();
                    close();
                  }}
                >
                  ×
                </button>
                <small>{founder ? copy("Co-founder") : role}</small>
                <h3>{name}</h3>
                <p>{summary}</p>
                <Link
                  className="portfolio-link"
                  to="/team/$member"
                  params={{ member: slug }}
                  aria-label={`View ${name}’s portfolio`}
                >
                  {copy("View portfolio ↗")}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
