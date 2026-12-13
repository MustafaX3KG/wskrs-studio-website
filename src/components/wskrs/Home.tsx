import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { projects } from "./data";
import { img } from "./assets";
import { Rail } from "./Rail";
import { canRender3D } from "./webgl";
import { Timecode } from "./Section";
import { CanvasBoundary } from "./CanvasBoundary";

const ReelRing = lazy(() => import("./ReelRing"));
const GradeCompare = lazy(() => import("./GradeCompare"));

const reel = [img.reel_1, img.reel_2, img.reel_6, img.madonna_still, img.reel_3, img.reel_4];

/** Still-image slideshow the hero falls back to (also preferred with reduced motion). */
function reelFallback(i: number) {
  return reel.map((src, k) => (
    <img
      key={src}
      src={src}
      alt=""
      aria-hidden
      className={`absolute inset-0 h-full w-full object-cover ${k === i ? "anim-kenburns opacity-100" : "opacity-0"}`}
    />
  ));
}

function Hero() {
  const [i, setI] = useState(0);
  const [use3D, setUse3D] = useState(false);
  useEffect(() => {
    setUse3D(canRender3D());
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % reel.length), 3200);
    return () => clearInterval(id);
  }, []);
  return (
    <section
      className="relative h-[100svh] overflow-hidden bg-screen text-paper"
      aria-label="Showreel"
    >
      {use3D ? (
        <CanvasBoundary fallback={reelFallback(i)}>
          <Suspense fallback={null}>
            <ReelRing urls={reel} />
          </Suspense>
        </CanvasBoundary>
      ) : (
        reelFallback(i)
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-screen/40 via-transparent to-screen/70" />
      <div className="relative z-10 flex h-full flex-col justify-end px-3 pb-8 md:px-6">
        <h1 className="sr-only">WSKRS</h1>
        <img
          src="/assets/wskrs/logo-white.webp"
          alt="WSKRS"
          className="h-auto w-full drop-shadow-[0_8px_24px_rgba(0,0,0,0.3)]"
        />
        <div className="mt-4 flex items-end justify-between gap-6 px-2 md:px-4">
          <p className="max-w-lg text-xl md:text-3xl">
            Everything after <span className="font-soft text-amber">“Cut.”</span>
            <span className="block text-base text-paper/75 md:text-lg">
              Post-production from the heart of Cairo.
            </span>
          </p>
          <a
            href="#welcome"
            className="anim-bob grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-paper text-2xl hover:bg-amber hover:text-screen hover:border-amber"
            aria-label="Scroll to welcome"
          >
            ↓
          </a>
        </div>
      </div>
    </section>
  );
}

function Welcome() {
  return (
    <section id="welcome" className="px-5 py-28 md:px-10 md:py-48">
      <p className="reveal mx-auto max-w-[1500px] text-[8.5vw] font-medium leading-[1.05] tracking-[-0.03em] md:text-[4.6vw]">
        Welcome to WSKRS. We’re a Cairo-based post-production studio shaping films from first cut to
        final frame—editing, coloring, finishing and delivering stories{" "}
        <span className="font-soft text-amber">built to stay with you.</span>
      </p>
    </section>
  );
}

function Work() {
  return (
    <section id="work" className="pb-28 md:pb-40" aria-labelledby="work-h">
      <div className="mx-auto flex max-w-[1800px] items-end justify-between px-5 md:px-10">
        <h2 id="work-h" className="font-soft text-[19vw] md:text-[11vw]">
          The Latest <span className="text-amber">Cut</span>
        </h2>
        <Link
          to="/work"
          className="mb-4 shrink-0 rounded-full border-2 border-ink px-5 py-2 text-lg font-medium hover:bg-ink hover:text-paper"
        >
          All work
        </Link>
      </div>
      <Rail label="Selected work" className="mt-10">
        {projects.map((p) => {
          const card = (
            <>
              <div className="card-round edit-marks relative aspect-[23/24] bg-muted">
                <img
                  src={p.image}
                  alt={`Still from ${p.title}`}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <Timecode
                  t={`${p.slug.toUpperCase()} · ${p.format.toUpperCase()}`}
                  className="absolute bottom-3 left-3 z-10 rounded-full bg-screen/70 px-3 py-1 text-paper"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h3 className="font-display text-4xl md:text-5xl">{p.title}</h3>
                <span className="text-ink-soft">{p.year}</span>
              </div>
              <p className="mt-1 text-lg text-ink-soft">
                {p.contribution} · {p.format}
              </p>
            </>
          );
          return (
            <article
              key={p.slug}
              className="group w-[82vw] shrink-0 snap-start md:w-[calc(50vw-4.5rem)]"
            >
              <Link to="/work/$slug" params={{ slug: p.slug }} draggable={false} className="block">
                {card}
              </Link>
            </article>
          );
        })}
      </Rail>
    </section>
  );
}

const services = [
  { n: "Editorial", d: "First assembly to picture lock, in close dialogue with the director." },
  { n: "Color", d: "Look development and a final grade that serves the story." },
  { n: "VFX & GFX", d: "Clean-up, compositing and titles that sit invisibly in frame." },
  { n: "Sound Finishing", d: "Dialogue, design and mix for cinema, streaming and broadcast." },
  { n: "Mastering", d: "Masters and IMF packages, checked frame by frame." },
  { n: "DCP & Delivery", d: "Festival-ready DCPs, QC’d before they leave Cairo." },
];

function Services() {
  const [a, setA] = useState<number | null>(null);
  return (
    <section
      id="services"
      className="relative overflow-hidden px-5 py-28 md:px-10 md:py-40"
      aria-labelledby="svc-h"
    >
      <div className="mx-auto max-w-[1800px]">
        <h2 id="svc-h" className="font-soft text-[19vw] text-amber md:text-[13vw]">
          What we do
        </h2>
        <ul
          className="mt-10 flex flex-wrap items-baseline gap-x-[0.25em] font-display text-[13vw] leading-[0.95] md:text-[7.4vw]"
          onMouseLeave={() => setA(null)}
        >
          {services.map((s, i) => (
            <li key={s.n} className="relative">
              <button
                onMouseEnter={() => setA(i)}
                onFocus={() => setA(i)}
                onBlur={() => setA(null)}
                onClick={() => setA(a === i ? null : i)}
                aria-describedby={a === i ? "svc-note" : undefined}
                className={`text-left transition-colors duration-300 ${a === null || a === i ? "text-ink" : "text-ink/20"} ${a === i ? "italic" : ""}`}
              >
                {s.n}
                {i < services.length - 1 && <span className="text-amber">,</span>}
              </button>
            </li>
          ))}
        </ul>
        <p
          id="svc-note"
          aria-live="polite"
          className="mt-10 min-h-16 max-w-xl text-2xl md:text-3xl"
        >
          {a === null ? (
            <span className="text-ink-soft">All under one roof in Cairo. Hover a service.</span>
          ) : (
            <>
              <span className="text-amber">→ </span>
              {services[a]!.d}
            </>
          )}
        </p>
      </div>
    </section>
  );
}

function Magic() {
  const [v, setV] = useState(55);
  const [use3D, setUse3D] = useState(false);
  useEffect(() => setUse3D(canRender3D()), []);
  return (
    <section
      className="bg-screen px-5 py-24 text-paper md:px-10 md:py-36"
      aria-labelledby="magic-h"
    >
      <div className="mx-auto max-w-[1800px]">
        <div className="relative">
          <Timecode t="SC 12 · TK 03 · 23.976" className="mb-3 block text-paper-dim" />
          <h2 id="magic-h" className="relative z-10 font-display text-[22vw] md:text-[14vw]">
            WSKRS <span className="font-soft text-amber">×</span> Magic
          </h2>
          <p className="max-w-md text-xl text-paper/80 md:absolute md:bottom-6 md:right-0">
            A color-grading collaboration. Drag across the frame—from log scan to final grade.
          </p>
        </div>
        <div className="card-round relative mt-6 aspect-[4/5] select-none md:-mt-[4vw] md:aspect-[2.39/1]">
          {use3D ? (
            <CanvasBoundary
              fallback={
                <>
                  <img
                    src={img.reel_2}
                    alt="Frame before grading"
                    className="absolute inset-0 h-full w-full object-cover saturate-[0.2] contrast-[0.75] brightness-110"
                  />
                  <img
                    src={img.reel_2}
                    alt="Same frame after grading"
                    className="absolute inset-0 h-full w-full object-cover saturate-[1.25] contrast-[1.08]"
                    style={{ clipPath: `inset(0 0 0 ${v}%)` }}
                  />
                </>
              }
            >
              <Suspense fallback={null}>
                <GradeCompare src={img.reel_2} v={v} />
              </Suspense>
            </CanvasBoundary>
          ) : (
            <>
              <img
                src={img.reel_2}
                alt="Frame before grading"
                className="absolute inset-0 h-full w-full object-cover saturate-[0.2] contrast-[0.75] brightness-110"
              />
              <img
                src={img.reel_2}
                alt="Same frame after grading"
                className="absolute inset-0 h-full w-full object-cover saturate-[1.25] contrast-[1.08]"
                style={{ clipPath: `inset(0 0 0 ${v}%)` }}
              />
            </>
          )}
          <div
            className="absolute inset-y-0 z-10 w-1 -translate-x-1/2 bg-amber"
            style={{ left: `${v}%` }}
          />
          <span className="absolute left-4 top-4 z-10 rounded-full bg-screen/70 px-3 py-1">
            Before
          </span>
          <span className="absolute right-4 top-4 z-10 rounded-full bg-amber px-3 py-1 text-screen">
            After
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={v}
            onChange={(e) => setV(+e.target.value)}
            aria-label="Before and after split position"
            className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
        <p className="mt-4 text-sm text-paper-dim">
          Grade demo is illustrative; still from the WSKRS portfolio.
        </p>
      </div>
    </section>
  );
}

const founders = [
  { n: "Sara Abdallah", r: "Co-founder, Lead Editor & Post Producer", src: img.sara },
  { n: "Adham Yehia", r: "Co-founder & Editing Lead", src: img.adham },
  { n: "Ayman Shabrawy", r: "Co-founder & Creative Director", src: img.ayman },
];
const team = [
  { n: "Muhammad Al Attar", r: "VFX Compositor", src: img.attar },
  { n: "Zeina Belasy", r: "Editor", src: img.zeina },
  { n: "Alaa Ehab", r: "Editor", src: img.alaa },
];

function Studio() {
  return (
    <section id="studio" className="px-5 py-28 md:px-10 md:py-40" aria-labelledby="team-h">
      <div className="mx-auto max-w-[1800px]">
        <h2 id="team-h" className="font-soft text-[19vw] md:text-[12vw]">
          The <span className="text-amber">room</span>
        </h2>
        <p className="mt-6 max-w-2xl text-xl md:text-2xl">
          Founded by three editors who wanted every part of a film’s finish—picture, color, sound
          and delivery—to stay under one roof.
        </p>
        <div className="mt-16 grid gap-10 md:grid-cols-12 md:gap-6">
          {founders.map((f, i) => (
            <figure
              key={f.n}
              className={`reveal relative ${["md:col-span-6", "md:col-span-3 md:mt-48", "md:col-span-3 md:mt-16"][i]}`}
            >
              <div className={`card-round ${i === 0 ? "aspect-[4/5]" : "aspect-[3/4]"}`}>
                <img
                  src={f.src}
                  alt={`Portrait of ${f.n}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <figcaption className={i === 0 ? "-mt-16 relative z-10 px-4 md:-mt-24" : "mt-4"}>
                <span
                  className={`block font-display ${i === 0 ? "text-6xl text-paper md:text-8xl" : "text-4xl"}`}
                >
                  {f.n}
                </span>
                <span className={i === 0 ? "text-paper/85" : "text-ink-soft"}>{f.r}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="my-24 flex items-center justify-center gap-6" aria-hidden>
          <span className="font-soft text-5xl md:text-8xl">meow</span>
          <span className="anim-float relative h-20 w-20 overflow-hidden md:h-28 md:w-28">
            <img src="/assets/wskrs/logo-colored.webp" alt="" className="h-full max-w-none" />
          </span>
          <span className="font-soft text-5xl text-amber md:text-8xl">cut!</span>
        </div>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {team.map((t, i) => (
            <li key={t.n} className={`reveal ${i === 2 ? "col-span-2 md:col-span-1" : ""}`}>
              <div className="card-round aspect-square">
                <img
                  src={t.src}
                  alt={`Portrait of ${t.n}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <p className="mt-3 font-display text-3xl">{t.n}</p>
              <p className="text-ink-soft">{t.r}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const news = [
  {
    k: "Festival",
    t: "Madonna — festival selection",
    note: "Placeholder · to be confirmed",
    src: img.madonna_poster,
  },
  {
    k: "Studio",
    t: "New grading suite opening in Cairo",
    note: "Placeholder update",
    src: img.reel_5,
  },
  { k: "Collaboration", t: "WSKRS × Magic on color", note: "Collaboration note", src: img.reel_2 },
  {
    k: "Festival",
    t: "J’ai le Cafard on the circuit",
    note: "Placeholder · to be confirmed",
    src: img.jai_le_cafard,
  },
  {
    k: "Festival",
    t: "19B — festival screenings",
    note: "Placeholder · to be confirmed",
    src: img["19b"],
  },
];

function InTheWorld() {
  return (
    <section
      className="overflow-hidden bg-amber py-24 text-screen md:py-32"
      aria-labelledby="news-h"
    >
      <div className="group border-y-2 border-screen py-4" aria-hidden>
        <div className="anim-ticker flex w-max gap-10 whitespace-nowrap font-soft text-5xl md:text-7xl group-hover:[animation-play-state:paused]">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>
              Now showing <span className="text-cue">●</span> In the world{" "}
              <span className="text-cue">●</span>
            </span>
          ))}
        </div>
      </div>
      <h2 id="news-h" className="sr-only">
        Now showing, in the world
      </h2>
      <Rail label="News and festivals" className="mt-14">
        {news.map((n) => (
          <article key={n.t} className="w-[72vw] shrink-0 snap-start md:w-[26vw]">
            <div className="card-round aspect-[4/5] bg-screen">
              <img
                src={n.src}
                alt=""
                loading="lazy"
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-4 text-sm font-semibold uppercase tracking-wider">{n.k}</p>
            <h3 className="font-display text-3xl">{n.t}</h3>
            <p className="mt-1 text-screen/70">{n.note}</p>
          </article>
        ))}
      </Rail>
    </section>
  );
}

export function Home() {
  return (
    <>
      <Hero />
      <Welcome />
      <Work />
      <Services />
      <Magic />
      <Studio />
      <InTheWorld />
    </>
  );
}
