import { copy } from "@/components/wskrs/settings";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { team, portfolioFor } from "@/components/wskrs/catalog";
import { projects } from "@/components/wskrs/data";
import { Nav, Footer } from "@/components/wskrs/Nav";
import { WorkCard } from "@/components/wskrs/WorkCard";

export const Route = createFileRoute("/team/$member")({
  loader: ({ params }) => {
    const person = team.find((m) => m.slug === params.member);
    if (!person) throw notFound();
    return person;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.name + " — WSKRS Studio" },
      { name: "description", content: loaderData?.summary ?? "" },
    ],
  }),
  component: Portfolio,
});

function Portfolio() {
  const person = Route.useLoaderData();
  const work = portfolioFor(person.name, person.portfolio, projects);
  return (
    <>
      <Nav tone="dark" />
      <main id="main" className="mx-auto max-w-[1800px] px-5 pt-28 md:px-10 md:pt-36">
        <Link to="/" hash="studio" className="text-amber">
          {copy("← Back to the team")}
        </Link>
        <article className="my-10 grid items-start gap-8 md:grid-cols-[2fr_3fr] md:gap-16">
          <div className="grid aspect-[4/5] place-items-center overflow-hidden rounded-2xl bg-neutral-900 font-display text-9xl text-amber">
            {person.photo ? (
              <img
                className="size-full object-cover grayscale"
                src={person.photo}
                alt={person.name}
              />
            ) : (
              person.name
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")
            )}
          </div>
          <div>
            <p className="text-amber uppercase tracking-wider">
              {person.founder && copy("Co-founder") + " / "}
              {person.role}
            </p>
            <h1 className="my-6 font-display text-[clamp(3rem,8vw,9rem)] leading-[0.9] uppercase wrap-anywhere">
              {person.name}
            </h1>
            <p className="max-w-[58ch] whitespace-pre-line text-lg leading-relaxed text-neutral-300 md:text-xl">
              {person.bio}
            </p>
          </div>
        </article>
        {work.length > 0 && (
          <section className="py-16">
            <h2 className="slate-heading mb-10">
              {copy("Selected ")}
              <span className="text-amber">{copy("work")}</span>
            </h2>
            <div className="work-grid">
              {work.map((f) => (
                <WorkCard key={f.slug} slug={f.slug} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
