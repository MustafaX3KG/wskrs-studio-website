import { copy } from "@/components/wskrs/settings";
import { safeLink } from "./settings";
import { useReveal } from "./useReveal";
import { Link } from "@tanstack/react-router";
import type { Project } from "./data";
import { projects } from "./data";
import { Nav, Footer } from "./Nav";
import { Timecode } from "./Section";

/** Full case-study page for one project. Shared by all /work/:slug routes. */
export function CaseStudy({ project }: { project: Project }) {
  useReveal();
  const idx = projects.findIndex((item) => item.slug === project.slug);
  const next = projects[(idx + 1) % projects.length]!;

  return (
    <>
      <Nav />
      <main id="main">
        <section className="relative h-[100svh] overflow-hidden bg-screen">
          <img
            src={project.image}
            alt={`Still from ${project.title}`}
            className={
              (project.framing ? project.framing === "Contain" : project.poster)
                ? "absolute inset-0 h-full w-full object-contain"
                : "anim-kenburns absolute inset-0 h-full w-full object-cover"
            }
          />
          <div className="absolute inset-0 bg-gradient-to-t from-screen/80 via-transparent to-screen/85" />
          <Timecode
            t={`${project.format.toUpperCase()}${project.year === "TBC" ? "" : " · " + project.year}`}
            className="absolute left-3 top-20 text-paper/80 md:left-6"
          />
          <h1 className="absolute bottom-6 left-3 font-display max-w-[95%] text-[12vw] leading-[0.75] tracking-[-0.06em] text-paper md:left-6 md:text-[8vw]">
            {project.title}
          </h1>
        </section>

        <section className="mx-auto grid max-w-[1800px] gap-10 px-5 py-24 md:grid-cols-12 md:px-10 md:py-36">
          <p className="whitespace-pre-line text-2xl font-medium leading-[1.05] tracking-[-0.03em] md:col-span-8 md:text-4xl">
            {project.intro || project.title}
          </p>
          <dl className="space-y-6 text-lg md:col-span-3 md:col-start-10">
            <div>
              <dt className="text-ink-soft">{copy("WSKRS did")}</dt>
              <dd className="font-display text-3xl">{project.contribution}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">{copy("Format")}</dt>
              <dd>
                {project.format} {project.year !== "TBC" && "· " + project.year}
              </dd>
            </div>
            <div className="flex flex-wrap gap-5 text-amber">
              {project.imdb && (
                <a href={safeLink(project.imdb)} target="_blank" rel="noreferrer">
                  {copy("IMDb ↗")}
                </a>
              )}
              {project.trailer && (
                <a href={safeLink(project.trailer)} target="_blank" rel="noreferrer">
                  {copy("Watch video ↗")}
                </a>
              )}
            </div>
          </dl>
        </section>

        {project.stills?.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={project.captions?.[i] || `${project.title}, frame ${i + 1}`}
            className="reveal mb-6 max-h-[95svh] w-full object-contain"
            loading="lazy"
          />
        ))}
        <section className="mx-auto max-w-[1800px] px-5 py-20 text-sm md:px-10">
          <h2 className="font-display text-5xl mb-4">{copy("Credits")}</h2>
          <p className="whitespace-pre-line text-lg leading-relaxed">{project.credits}</p>
        </section>

        <Link
          to="/work/$slug"
          params={{ slug: next.slug }}
          className="group relative block h-[60svh] overflow-hidden bg-screen text-paper"
        >
          <img
            src={next.artwork?.["Next film"] || next.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="relative flex h-full flex-col justify-end p-5 md:p-10">
            <span className="text-xl">{copy("Next film →")}</span>
            <span className="font-display text-[14vw] leading-[0.8] tracking-[-0.05em] group-hover:text-amber md:text-[8vw]">
              {next.title}
            </span>
          </div>
          {next && <span className="sr-only">Next project: {next.title}</span>}
        </Link>
      </main>
      <Footer />
    </>
  );
}
