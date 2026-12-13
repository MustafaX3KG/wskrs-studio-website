import { Link } from "@tanstack/react-router";
import type { Project } from "./data";
import { projects, projectsBySlug } from "./data";
import { Nav, Footer, useReveal } from "./Nav";
import { Timecode } from "./Section";

/** Full case-study page for one project. Shared by all /work/:slug routes. */
export function CaseStudy({ project }: { project: Project }) {
  useReveal();
  const idx = projectsBySlugOrder.indexOf(project.slug);
  const next = projects[(idx + 1) % projects.length]!;

  return (
    <>
      <Nav />
      <main id="main">
        <section className="relative h-[100svh] overflow-hidden bg-screen">
          <img
            src={project.image}
            alt={`Still from ${project.title}`}
            className="anim-kenburns absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-screen/70 to-transparent" />
          <Timecode
            t={`${project.format.toUpperCase()} · ${project.year}`}
            className="absolute left-3 top-20 text-paper/80 md:left-6"
          />
          <h1 className="absolute bottom-6 left-3 font-display text-[27vw] leading-[0.75] tracking-[-0.06em] text-paper md:left-6 md:text-[22vw]">
            {project.title}
          </h1>
        </section>

        <section className="mx-auto grid max-w-[1800px] gap-10 px-5 py-24 md:grid-cols-12 md:px-10 md:py-36">
          <p className="text-[7.5vw] font-medium leading-[1.05] tracking-[-0.03em] md:col-span-8 md:text-[3.6vw]">
            {project.intro}
          </p>
          <dl className="space-y-6 text-lg md:col-span-3 md:col-start-10">
            <div>
              <dt className="text-ink-soft">WSKRS did</dt>
              <dd className="font-display text-3xl">{project.contribution}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Format</dt>
              <dd>
                {project.format} · {project.year}
              </dd>
            </div>
          </dl>
        </section>

        <div className="space-y-4 md:space-y-6">
          <img
            src={project.image}
            alt={`${project.title}, wide frame`}
            loading="lazy"
            className="reveal aspect-[4/5] w-full object-cover md:aspect-[2.39/1]"
          />
          {project.poster ? (
            <div className="grid gap-4 px-0 md:grid-cols-2 md:gap-6">
              <img
                src={project.poster}
                alt={`${project.title} poster`}
                loading="lazy"
                className="reveal aspect-[4/5] w-full object-cover"
              />
              {project.stills?.[0] && (
                <img
                  src={project.stills[0]}
                  alt={`${project.title}, detail crop`}
                  loading="lazy"
                  className="reveal aspect-[4/5] w-full object-cover md:mt-32"
                />
              )}
            </div>
          ) : (
            project.stills?.map((s, i) => (
              <img
                key={s}
                src={s}
                alt={`${project.title}, detail ${i + 1}`}
                loading="lazy"
                className={`reveal aspect-[2.39/1] w-full object-cover ${i % 2 ? "md:px-24" : ""}`}
              />
            ))
          )}
        </div>

        <section className="mx-auto max-w-[1800px] px-5 py-20 text-sm md:px-10">
          <p className="text-ink-soft">Credits: {project.credits}</p>
        </section>

        <Link
          to="/work"
          className="group relative block h-[60svh] overflow-hidden bg-screen text-paper"
        >
          <img
            src={next.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="relative flex h-full flex-col justify-end p-5 md:p-10">
            <span className="text-xl">Back to all work →</span>
            <span className="font-display text-[14vw] leading-[0.8] tracking-[-0.05em] group-hover:text-amber md:text-[10vw]">
              The Latest Cut
            </span>
          </div>
          {next && <span className="sr-only">Next project: {next.title}</span>}
        </Link>
      </main>
      <Footer />
    </>
  );
}

/** Slug order helper kept outside the component render. */
const projectsBySlugOrder = projectsBySlug ? Array.from(projectsBySlug.keys()) : [];
