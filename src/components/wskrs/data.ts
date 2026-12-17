import archive from "./archive.json";
import { draft, asset } from "./preview";
import { img } from "./assets";
export type Project = {
  slug: string;
  title: string;
  contribution: string;
  format: string;
  year: string;
  image: string;
  intro: string;
  poster?: string;
  framing?: string;
  artwork?: Record<string, string>;
  captions?: string[];
  imdb?: string;
  trailer?: string;
  stills?: string[];
  credits: string;
};

const originals: Project[] = archive.films.map((film) => {
  const poster = asset(film.image);
  const alternates = film.alternate ? [asset(film.alternate)] : [];
  // Keep the wide hero stills and include the original poster on the film page.
  if (film.slug === "east-of-noon")
    return {
      ...film,
      image: img.east_of_noon,
      stills: [img.stage, img.cast, poster, ...alternates],
    };
  if (film.slug === "lift-like-a-girl")
    return { ...film, image: img.lift_like_a_girl, stills: [poster] };
  return {
    ...film,
    image: poster,
    ...(film.format !== "Upcoming" && { poster }),
    stills: film.slug === "madonna" ? [img.madonna_still] : alternates,
  };
});
export const projects: Project[] = draft
  ? draft.Projects.map((row) => {
      const original = originals.find((item) => item.slug === row.slug);
      const images = draft?.["Film gallery"]?.filter((g) => g.slug === row.slug);
      const gallery = images?.filter((g) => !g.usage || g.usage === "Gallery");
      return {
        ...original,
        ...row,
        image: asset(row.image),
        ...(gallery && {
          artwork: Object.fromEntries((images ?? []).map((g) => [g.usage, asset(g.image)])),
          stills: gallery.map((g) => asset(g.image)),
          captions: gallery.map((g) => g.title),
        }),
      } as Project;
    })
  : originals;
export const selected = draft?.Projects.filter((p) => Number(p.selected) > 0)
  .sort((a, b) => Number(a.selected) - Number(b.selected))
  .map((p) => p.slug) ?? ["east-of-noon", "lift-like-a-girl", "madonna"];
export const projectsBySlug = new Map(projects.map((p) => [p.slug, p]));
export const EMAIL = draft?.Contact[0]?.email ?? "whiskit@wskrs.studio";
export const PHONE = draft?.Contact[0]?.phone ?? "+20 112 553 7701";
export const PHONE_HREF = "tel:" + PHONE.replace(/[^+0-9]/g, "");

const originalFilms = [
  {
    slug: "lift-like-a-girl",
    director: "Mayye Zayed",
    distinction: "Bronze Pyramid",
    festival: "Cairo International Film Festival",
    status: "Winner",
  },
  {
    slug: "east-of-noon",
    director: "Hala Elkoussy",
    distinction: "Directors’ Fortnight",
    festival: "Cannes",
    status: "Selection",
  },
];

export const awards =
  draft?.Awards.map((r) => ({
    slug: r.slug,
    distinction: r.title,
    festival: r.festival,
    status: r.status,
  })) ?? originalFilms;
export const films =
  draft?.["Featured films"].map((r) => ({
    slug: r.slug,
    director: r.director,
    ...awardFor(r.slug),
  })) ?? originalFilms;
function awardFor(slug: string) {
  const { distinction, festival, status } = awards.find((a) => a.slug === slug) ?? {
    distinction: "",
    festival: "",
    status: "",
  };
  return { distinction, festival, status };
}
