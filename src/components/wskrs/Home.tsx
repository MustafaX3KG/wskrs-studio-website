import archive from "./archive.json";
import { draft, asset } from "./preview";
import { Services } from "./Services";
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
        <p>{about?.description ?? archive.about}</p>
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
      <div className="sheet-title mt-16">
        <h2>
          Coming <em>soon</em>
        </h2>
      </div>
      <div className="work-grid">
        {Array.from(projectsBySlug.values())
          .filter((p) => p.format === "Upcoming")
          .map((p) => (
            <WorkCard key={p.slug} slug={p.slug} />
          ))}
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
      <div className="festival-marks">
        {archive.festivals.map((f) => (
          <img
            width="216"
            height="98"
            loading="lazy"
            key={f.name}
            alt={f.name}
            src={asset(f.image)}
          />
        ))}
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
      <section className="sheet">
        <div className="sheet-title">
          <h2>
            Studio <em>news</em>
          </h2>
          <a className="ticket" href="https://www.instagram.com/wskrsstudio/">
            @wskrsstudio ↗
          </a>
        </div>
        <div className="studio-news" data-lenis-prevent-horizontal>
          {archive.posts.map((post) => (
            <a href={post.url} key={post.url} target="_blank" rel="noreferrer">
              <img loading="lazy" alt="" src={asset(post.image)} />
              <span>{post.caption}</span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
