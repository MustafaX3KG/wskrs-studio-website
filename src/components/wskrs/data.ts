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
  stills?: string[];
  credits: string;
};

// Project summaries and editorial credits adapted from the WSKRS portfolio.
const originals: Project[] = [
  {
    slug: "madonna",
    title: "Madonna",
    format: "Feature",
    year: "TBC",
    image: img.madonna_poster,
    poster: img.madonna_poster,
    intro:
      "A painting disappears from an Egyptian monastery. Two priests trying to keep the theft quiet find themselves on opposite sides of an old dispute.",
    contribution: "Editorial",
    credits: "Editor · Sara Abdallah",
  },
  {
    slug: "the-matchmaker",
    title: "The Matchmaker",
    format: "Feature",
    year: "TBC",
    image: img.matchmaker,
    poster: img.matchmaker,
    intro:
      "An office worker follows his intern to a desert resort. Once there, he finds that his desire has made him part of a stranger story.",
    contribution: "Editorial",
    credits: "Director · Abdulmohsen Aldhabaan / Editor · Sara Abdallah",
  },
  {
    slug: "lift-like-a-girl",
    title: "Lift Like a Girl",
    format: "Documentary",
    year: "2020",
    image: img.lift_like_a_girl,
    intro:
      "In a vacant lot in Alexandria, teenage weightlifter Zebiba trains with Captain Ramadan. The camera follows her from practice to competition as she pursues a place among Egypt’s champions.",
    contribution: "Editorial",
    credits: "Director · Mayye Zayed / Editor · Sara Abdallah",
  },
  {
    slug: "east-of-noon",
    title: "East of Noon",
    format: "Feature",
    year: "2024",
    image: img.east_of_noon,
    stills: [img.stage, img.cast],
    intro:
      "In a world cut off from time, a young musician named Abdo uses his music to challenge the elders who hold power over him.",
    contribution: "Editorial",
    credits: "Director · Hala Elkoussy / Editor · Adham Yehia",
  },
  {
    slug: "19b",
    title: "19B",
    format: "Feature",
    year: "2022",
    image: img["19b"],
    poster: img["19b"],
    intro:
      "A watchman has spent decades caring for an empty villa. A young stranger’s arrival threatens the small world he has built inside its walls.",
    contribution: "Editorial",
    credits: "Director · Ahmad Abdalla / Editor · Sara Abdallah",
  },
  {
    slug: "jai-le-cafard",
    title: "J’ai le Cafard",
    format: "Short",
    year: "TBC",
    image: img.jai_le_cafard,
    poster: img.jai_le_cafard,
    intro:
      "A woman hiding her depression at work finds an unlikely confidant in a dying cockroach. Their friendship soon takes a troubling turn.",
    contribution: "Editorial",
    credits: "Editor · Sara Abdallah",
  },
];
export const projects: Project[] = draft
  ? draft.Projects.map((row) => {
      const original = originals.find((item) => item.slug === row.slug);
      return { ...original, ...row, image: asset(row.image) } as Project;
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
