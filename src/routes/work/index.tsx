import { copy } from "@/components/wskrs/settings";
import { WorkCard } from "@/components/wskrs/WorkCard";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Nav, Footer } from "@/components/wskrs/Nav";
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

type Filter = "All" | "Feature" | "Documentary" | "Short" | "Upcoming";
const filters: Filter[] = ["All", "Feature", "Documentary", "Short", "Upcoming"];
const isMatch = (p: Project, f: Filter) => f === "All" || p.format === f;

function WorkIndex() {
  const [f, setF] = useState<Filter>("All");
  const [editor, setEditor] = useState("");
  const editors = [
    ...new Set(projects.flatMap((p) => p.credits.match(/^Editor · (.+)$/m)?.[1] ?? [])),
  ];
  const shown = projects.filter(
    (p) => isMatch(p, f) && (!editor || p.credits.split("\n").includes("Editor · " + editor)),
  );
  return (
    <>
      <Nav tone="dark" />
      <main id="main" className="px-5 pt-28 md:px-10 md:pt-36">
        <Timecode t={copy("SEQ 01 · ALL TAKES")} className="mb-3 block" />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h1 className="slate-heading">
            {copy("The latest ")}
            <span className="text-amber">{copy("cut")}</span>
          </h1>
          <div className="flex flex-wrap gap-2 pb-3" role="group" aria-label="Filter by format">
            <select
              aria-label="Filter by editor"
              className="rounded-full bg-screen border px-4 py-2"
              value={editor}
              onChange={(e) => setEditor(e.target.value)}
            >
              <option value="">{copy("All editors")}</option>
              {editors.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            {filters.map((x) => (
              <button
                key={x}
                onClick={() => setF(x)}
                aria-pressed={f === x}
                className={`rounded-full border-2 px-4 py-1.5 text-lg transition-colors ${f === x ? "border-amber bg-amber text-screen" : "border-ink hover:bg-ink hover:text-screen"}`}
              >
                {copy(x)}
              </button>
            ))}
          </div>
        </div>
        <div className="work-grid mt-12 pb-28">
          {!shown.length && <p>{copy("No films match these filters.")}</p>}
          {shown.map((p) => (
            <WorkCard key={p.slug} slug={p.slug} />
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
