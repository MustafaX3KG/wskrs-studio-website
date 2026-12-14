import { Team } from "./Team";
import { Collaborations } from "./Collaborations";
import { WorkCard } from "./WorkCard";
import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Hero } from "./Hero";
import { Chapter } from "./Chapter";
import { img } from "./assets";
import { films, projectsBySlug } from "./data";
import { CanvasBoundary } from "./CanvasBoundary";
import { canRender3D } from "./webgl";
import { useMotion } from "./motion";

const Frame = lazy(() => import("./FilmFrame"));
function Intro() {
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
      </h2>
      <div className="intro-row">
        <small>↓&emsp;Based in Cairo, Egypt</small>
        <p>
          WSKRS is a Cairo post-production studio. We work with filmmakers from the first assembly
          to the final cinema master.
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
        {["east-of-noon", "lift-like-a-girl", "madonna"].map((slug) => (
          <WorkCard key={slug} slug={slug} />
        ))}
      </div>
    </section>
  );
}

const services = [
  ["Editorial", "editorial", "From the first assembly to picture lock."],
  ["Color", "color", "Shot matching, look development and final grading."],
  ["VFX & GFX", "vfx", "Compositing, clean-up, titles and motion graphics."],
  ["Sound finishing", "sound", "Dialogue editing, sound design and final mix."],
  ["Mastering", "mastering", "Frame-by-frame quality control and final masters."],
  ["DCP & delivery", "delivery", "Cinema packaging and delivery to the festival."],
] as const;
function Services() {
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  const [name, file, note] = services[active]!;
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
          <img
            src={`/assets/wskrs/services/${file}.${paused ? "png" : "gif"}`}
            alt=""
            width="640"
            height="440"
            loading="lazy"
          />
          <figcaption>
            <small>{name}</small>
            <button onClick={() => setPaused(!paused)}>
              {paused ? "Play" : "Pause"} loop&emsp;/&emsp;02.34 s
            </button>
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
      {[...films].reverse().map((f) => {
        const p = projectsBySlug.get(f.slug)!;
        return (
          <Link key={p.slug} to="/work/$slug" params={{ slug: p.slug }} className="award">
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
