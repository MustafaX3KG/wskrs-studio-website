import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Nav, Footer, useReveal } from "@/components/wskrs/Nav";
import { Timecode } from "@/components/wskrs/Section";
import { projects, type Project } from "@/components/wskrs/data";

export const Route = createFileRoute("/work/")({
  head: () => ({
    meta: [
      { title: "Work — WSKRS, Cairo in the cutting room" },
      {
        name: "description",
        content: "All films finished by WSKRS: features, documentaries and shorts from Cairo.",
      },
      { property: "og:title", content: "Work — WSKRS" },
      {
        property: "og:description",
        content: "Features, documentaries and shorts finished by WSKRS, Cairo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkIndex,
});

type Filter = "All" | "Feature" | "Documentary" | "Short";
const filters: Filter[] = ["All", "Feature", "Documentary", "Short"];
const isMatch = (p: Project, f: Filter) => f === "All" || p.format === f;

function WorkIndex() {
  useReveal();
  const [f, setF] = useState<Filter>("All");
  const shown = projects.filter((p) => isMatch(p, f));
  return (
    <>
      <Nav tone="dark" />
      <main id="main" className="px-5 pt-28 md:px-10 md:pt-36">
        <Timecode t="SEQ 01 · ALL TAKES" className="mb-3 block" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h1 className="font-soft text-[19vw] leading-[0.9] md:text-[11vw]">
            The latest <span className="text-amber">cut</span>
          </h1>
          <div className="flex gap-2 pb-3" role="group" aria-label="Filter by format">
            {filters.map((x) => (
              <button
                key={x}
                onClick={() => setF(x)}
                aria-pressed={f === x}
                className={`rounded-full border-2 px-4 py-1.5 text-lg transition-colors ${f === x ? "border-amber bg-amber text-screen" : "border-ink hover:bg-ink hover:text-paper"}`}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-12 grid gap-x-6 gap-y-14 pb-28 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p, i) => (
            <article key={p.slug} className={`reveal group ${i % 3 === 1 ? "lg:mt-16" : ""}`}>
              <div className="card-round edit-marks relative aspect-[23/24] bg-muted">
                <img
                  src={p.image}
                  alt={`Still from ${p.title}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <Timecode
                  t={`${p.slug.toUpperCase()} · ${p.format.toUpperCase()}`}
                  className="absolute bottom-3 left-3 rounded-full bg-screen/70 px-3 py-1 text-paper"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-4xl">{p.title}</h2>
                <span className="text-ink-soft">{p.year}</span>
              </div>
              <p className="mt-1 text-lg text-ink-soft">
                {p.contribution} · {p.format}
              </p>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
