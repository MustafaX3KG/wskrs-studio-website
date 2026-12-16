import { draft } from "./preview";
import { services, serviceImage } from "./catalog";
import { Team } from "./Team";
import { Collaborations } from "./Collaborations";
import { WorkCard } from "./WorkCard";
import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Hero } from "./Hero";
import { Chapter } from "./Chapter";
import { img } from "./assets";
import { awards, selected, projectsBySlug } from "./data";
import { CanvasBoundary } from "./CanvasBoundary";
import { canRender3D } from "./webgl";
import { useMotion } from "./motion";

const Frame = lazy(() => import("./FilmFrame"));
function Intro() {
  const about = draft?.["About studio"][0];
  const ref = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!canRender3D() || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setActive(!!entry?.isIntersecting), {
      rootMargin: "160px",
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section id="welcome" className="sheet">
      <Chapter label="The studio" number={2} />
      <h2 className="statement">
        {about && about.title !== "Everything after “Cut.”" ? (
          about.title
        ) : (
          <>
            Everything
            <br />
            after{" "}
            <span
              className="window-frame"
              ref={ref}
              aria-hidden="true"
              style={{ backgroundImage: "url(" + img.stage + ")" }}
            >
              {active && (
                <CanvasBoundary fallback={null}>
                  <Suspense fallback={null}>
                    <Frame src={img.stage} />
                  </Suspense>
                </CanvasBoundary>
              )}
            </span>{" "}
            <em>“Cut.”</em>
          </>
        )}
      </h2>
      <div className="intro-row">
        <small>↓&emsp;Based in {draft?.Contact[0]?.location ?? "Cairo, Egypt"}</small>
        <p>
          {about?.description ??
            "WSKRS is a Cairo post-production studio. We work with filmmakers from the first assembly to the final cinema master."}
        </p>
        <a className="ticket" href="#studio">
          Meet the team ↗
        </a>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section id="work" className="sheet">
      <Chapter label="Portfolio" number={3} />
      <div className="sheet-title">
        <h2>
          Selected <em>work</em>
        </h2>
        <Link className="ticket" to="/work">
          All films ↗
        </Link>
      </div>
      <div className="work-grid">
        {selected.map((slug) => (
          <WorkCard key={slug} slug={slug} />
        ))}
      </div>
    </section>
  );
}

function Services() {
  const [active, setActive] = useState(Math.min(1, services.length - 1));
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  const [name, file, note] = services[active]!;
  const loop = !file.startsWith("data:") && !!file;
  return (
    <section id="services" className="sheet">
      <Chapter label="Services" number={4} />
      <div className="service-layout">
        <div>
          <h2>
            What we <em>do</em>
          </h2>
          <div className="service-list">
            {services.map(([title], i) => (
              <button
                key={title}
                type="button"
                aria-pressed={i === active}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
              >
                {title}
                <small>0{i + 1}</small>
              </button>
            ))}
          </div>
        </div>
        <figure>
          {file && (
            <img src={serviceImage(file, paused)} alt="" width="640" height="440" loading="lazy" />
          )}
          <figcaption>
            <small>{name}</small>
            {loop && (
              <button onClick={() => setPaused(!paused)}>
                {paused ? "Play" : "Pause"} loop&emsp;/&emsp;02.34 s
              </button>
            )}
          </figcaption>
          <p>{note}</p>
        </figure>
      </div>
    </section>
  );
}
function Festivals() {
  return (
    <section id="festivals" className="sheet">
      <Chapter label="Festivals" number={7} />
      <div className="sheet-title">
        <h2>
          On the <em>circuit</em>
        </h2>
        <small>Selections & awards&emsp;/&emsp;2020 — 2024</small>
      </div>
      {[...awards].reverse().map((f, i) => {
        const p = projectsBySlug.get(f.slug)!;
        return (
          <Link key={p.slug + i} to="/work/$slug" params={{ slug: p.slug }} className="award">
            <small>{p.year}</small>
            <img src={p.image} alt="" loading="lazy" />
            <div>
              <small>
                {f.festival} · {f.status}
              </small>
              <h3>{f.distinction}</h3>
              {p.title}
            </div>
            <span>↗</span>
          </Link>
        );
      })}
    </section>
  );
}
export function Home() {
  useMotion();
  return (
    <>
      <Hero />
      <Intro />
      <Work />
      <Services />
      <Team />
      <Collaborations />
      <Festivals />
    </>
  );
}
