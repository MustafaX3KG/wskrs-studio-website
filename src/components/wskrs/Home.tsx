import { copy } from "@/components/wskrs/settings";
import { visible, safeLink } from "./settings";
import archive from "./archive.json";
import { draft, asset } from "./preview";
import { Services } from "./Services";
import { Team } from "./Team";
import { Collaborations } from "./Collaborations";
import { WorkCard } from "./WorkCard";
import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Nav } from "./Nav";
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
  const stage = about?.image ? asset(about.image) : img.stage;
  const ref = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (draft?.Appearance[0]?.motion === "Reduced" || !canRender3D() || !ref.current) return;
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
              style={{ backgroundImage: "url(" + stage + ")" }}
            >
              {active && (
                <CanvasBoundary fallback={null}>
                  <Suspense fallback={null}>
                    <Frame src={stage} />
                  </Suspense>
                </CanvasBoundary>
              )}
            </span>{" "}
            <em>“Cut.”</em>
          </>
        )}
      </h2>
      <div className="intro-row">
        <small>
          ↓&emsp;{copy("Based in")} {draft?.Contact[0]?.location ?? "Cairo, Egypt"}
        </small>
        <p>{about?.description ?? archive.about}</p>
        {visible.some((row) => row.id === "studio") && (
          <a className="ticket" href="#studio">
            {copy("Meet the team ↗")}
          </a>
        )}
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
          {copy("Selected ")}
          <em>{copy("work")}</em>
        </h2>
        <Link className="ticket" to="/work">
          {copy("All films ↗")}
        </Link>
      </div>
      <div className="work-grid">
        {selected.map((slug) => (
          <WorkCard key={slug} slug={slug} />
        ))}
      </div>
      {draft?.Appearance[0]?.upcoming !== "No" && (
        <>
          <div className="sheet-title mt-16">
            <h2>
              {copy("Coming ")}
              <em>{copy("soon")}</em>
            </h2>
          </div>
          <div className="work-grid">
            {Array.from(projectsBySlug.values())
              .filter((p) => p.format === "Upcoming")
              .map((p) => (
                <WorkCard key={p.slug} slug={p.slug} />
              ))}
          </div>
        </>
      )}
    </section>
  );
}

function Festivals() {
  return (
    <section id="festivals" className="sheet">
      <Chapter label="Festivals" number={7} />
      <div className="sheet-title">
        <h2>
          {copy("On the ")}
          <em>{copy("circuit")}</em>
        </h2>
        <small>
          {copy("Selections & awards")}&emsp;/&emsp;{copy("2020 — 2024")}
        </small>
      </div>
      <div className="festival-marks">
        {(draft?.["Festival logos"] ?? archive.festivals.map((f) => ({ ...f, title: f.name }))).map(
          (f) => (
            <img
              width="216"
              height="98"
              loading="lazy"
              key={f.title}
              alt={f.title}
              src={asset(f.image)}
            />
          ),
        )}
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
function News() {
  return (
    <section className="sheet" id="news">
      <div className="sheet-title">
        <h2>
          {visible.find((row) => row.id === "news")?.title !== "Studio news" ? (
            visible.find((row) => row.id === "news")?.title
          ) : (
            <>
              {copy("Studio ")}
              <em>{copy("news")}</em>
            </>
          )}
        </h2>
        <a
          className="ticket"
          href={safeLink(draft?.Contact[0]?.instagram ?? "https://www.instagram.com/wskrsstudio/")}
        >
          {copy("@wskrsstudio ↗")}
        </a>
      </div>
      <div className="studio-news" data-lenis-prevent-horizontal>
        {(draft?.["Studio news"] ?? archive.posts).map((post) => (
          <a href={safeLink(post.url)} key={post.url} target="_blank" rel="noreferrer">
            <img loading="lazy" alt="" src={asset(post.image)} />
            <span>{post.caption}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
const sections: Record<string, () => React.JSX.Element> = {
  welcome: Intro,
  work: Work,
  services: Services,
  studio: Team,
  collaborations: Collaborations,
  festivals: Festivals,
  news: News,
};
export function Home() {
  useMotion();
  return (
    <>
      {draft?.Appearance[0]?.hero === "No" ? <Nav tone="dark" /> : <Hero />}
      {visible.map(({ id, title, description, url, image, button }) => {
        if (id.startsWith("custom-"))
          return (
            <section key={id} id={id} className="sheet">
              <div className="sheet-title">
                <h2>{title}</h2>
                {url && (
                  <a className="ticket" href={safeLink(url)}>
                    {button || title} ↗
                  </a>
                )}
              </div>
              {image && (
                <img
                  src={asset(image)}
                  alt={title}
                  loading="lazy"
                  className="my-8 max-h-[80svh] w-full object-contain"
                />
              )}
              {description && (
                <p className="max-w-[65ch] whitespace-pre-line text-xl leading-relaxed">
                  {description}
                </p>
              )}
            </section>
          );
        const Section = sections[id];
        return Section ? <Section key={id} /> : null;
      })}
    </>
  );
}
