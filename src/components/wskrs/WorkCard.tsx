import { asset } from "./preview";
import { Link } from "@tanstack/react-router";
import { projectsBySlug } from "./data";
import { img } from "./assets";

export function WorkCard({ slug }: { slug: string }) {
  const p = projectsBySlug.get(slug)!;
  return (
    <Link className="work-card" to="/work/$slug" params={{ slug }}>
      <div>
        <img
          src={
            p.artwork?.["Work card"] ||
            (slug === "east-of-noon" && p.image === asset("/assets/wskrs/stills/noon-film.jpg")
              ? img.cast
              : p.image)
          }
          alt=""
          loading="lazy"
        />
      </div>
      <h3>
        {p.title} <span>↗</span>
      </h3>
      <small>
        {p.format}
        {p.year !== "TBC" && " · " + p.year}
      </small>
    </Link>
  );
}
