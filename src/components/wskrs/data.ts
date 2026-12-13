import { img } from "./assets";
export type Project = {
  slug: string;
  title: string;
  contribution: string;
  format: string;
  year: string;
  image: string;
  /** Long description for the case study page. Placeholder until confirmed. */
  intro?: string;
  /** Poster image URL for the case study page. */
  poster?: string;
  /** Extra stills for the case study gallery. */
  stills?: string[];
  /** Director / producer credits line. Placeholder until confirmed. */
  credits?: string;
};
// Contribution/year values are concept placeholders unless confirmed by WSKRS. Imagery from wskrs.studio.
export const projects: Project[] = [
  {
    slug: "madonna",
    title: "Madonna",
    contribution: "Edit · Color · DCP",
    format: "Feature",
    year: "TBC",
    image: img.madonna_still,
    intro:
      "[Placeholder introduction — a short, human paragraph from the production about the film and what it asked of post.]",
    poster: img.madonna_poster,
    stills: [img.madonna_detail_a, img.madonna_detail_b],
    credits:
      "Director [placeholder] · Producer [placeholder] · Post production WSKRS · Post producer Sara Abdallah",
  },
  {
    slug: "the-matchmaker",
    title: "The Matchmaker",
    contribution: "Post supervision",
    format: "Feature",
    year: "TBC",
    image: img.matchmaker,
    intro:
      "[Placeholder introduction — post supervision across editorial, conform and delivery for this feature.]",
    stills: [img.reel_3],
    credits: "Credits to be confirmed",
  },
  {
    slug: "lift-like-a-girl",
    title: "Lift Like a Girl",
    contribution: "Finishing",
    format: "Documentary",
    year: "2020",
    image: img.lift_like_a_girl,
    intro: "[Placeholder introduction — finishing and delivery for this documentary feature.]",
    stills: [img.reel_4],
    credits: "Credits to be confirmed",
  },
  {
    slug: "east-of-noon",
    title: "East of Noon",
    contribution: "Color · Mastering",
    format: "Feature",
    year: "2024",
    image: img.east_of_noon,
    intro:
      "[Placeholder introduction — look development, grade and mastering for this feature, including festival deliverables.]",
    stills: [img.reel_5],
    credits: "Credits to be confirmed",
  },
  {
    slug: "19b",
    title: "19B",
    contribution: "Sound finishing · DCP",
    format: "Feature",
    year: "2022",
    image: img["19b"],
    intro:
      "[Placeholder introduction — dialogue edit, sound design and final mix, plus cinema-ready DCPs.]",
    stills: [img.reel_6],
    credits: "Credits to be confirmed",
  },
  {
    slug: "jai-le-cafard",
    title: "J’ai le Cafard",
    contribution: "Edit · VFX",
    format: "Short",
    year: "TBC",
    image: img.jai_le_cafard,
    intro: "[Placeholder introduction — editorial and small-scope VFX for this short fiction.]",
    stills: [img.reel_1],
    credits: "Credits to be confirmed",
  },
];
export const projectsBySlug = new Map(projects.map((p) => [p.slug, p]));
export const EMAIL = "whiskit@wskrs.studio";
export const PHONE = "+20 112 553 7701";
export const PHONE_HREF = "tel:+201125537701";
