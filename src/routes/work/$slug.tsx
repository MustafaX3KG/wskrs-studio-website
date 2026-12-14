import { createFileRoute, Link } from "@tanstack/react-router";
import { CaseStudy } from "@/components/wskrs/CaseStudy";
import { projectsBySlug } from "@/components/wskrs/data";
import { SITE_URL, projectJsonLd } from "@/components/wskrs/seo";

export const Route = createFileRoute("/work/$slug")({
  validateSearch: undefined,
  head: ({ params }) => {
    const p = projectsBySlug.get(params.slug);
    const title = p ? `${p.title} — Case study · WSKRS` : "Work · WSKRS";
    const desc = p?.intro?.slice(0, 150) || "WSKRS — Cairo post-production studio.";
    const meta: Record<string, string>[] = [
      { title },
      { name: "description", content: desc },
      { property: "og:title", content: title },
      { property: "og:description", content: desc },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (p) {
      meta.push({ property: "og:image", content: `${SITE_URL}${p.image}` });
      meta.push({ "script:ld+json": projectJsonLd(p) } as never);
    }
    return { meta };
  },
  component: WorkCase,
});

function WorkCase() {
  const { slug } = Route.useParams();
  const project = projectsBySlug.get(slug);
  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 text-center text-ink">
        <h1 className="font-display text-7xl">404</h1>
        <p className="text-xl">That film isn’t in our reel.</p>
        <Link
          to="/"
          className="rounded-full border-2 border-ink px-5 py-2 hover:bg-ink hover:text-screen"
        >
          Back home
        </Link>
      </div>
    );
  }
  return <CaseStudy project={project} />;
}
