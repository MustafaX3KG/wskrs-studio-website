import { img } from "./assets";
export type Project = { slug: string; title: string; contribution: string; format: string; year: string; image: string };
// Contribution/year values are concept placeholders unless confirmed by WSKRS. Imagery from wskrs.studio.
export const projects: Project[] = [
  { slug: "madonna", title: "Madonna", contribution: "Edit · Color · DCP", format: "Feature", year: "TBC", image: img.madonna_still },
  { slug: "the-matchmaker", title: "The Matchmaker", contribution: "Post supervision", format: "Feature", year: "TBC", image: img.matchmaker },
  { slug: "lift-like-a-girl", title: "Lift Like a Girl", contribution: "Finishing", format: "Documentary", year: "2020", image: img.lift_like_a_girl },
  { slug: "east-of-noon", title: "East of Noon", contribution: "Color · Mastering", format: "Feature", year: "2024", image: img.east_of_noon },
  { slug: "19b", title: "19B", contribution: "Sound finishing · DCP", format: "Feature", year: "2022", image: img["19b"] },
  { slug: "jai-le-cafard", title: "J’ai le Cafard", contribution: "Edit · VFX", format: "Short", year: "TBC", image: img.jai_le_cafard },
];
export const EMAIL = "whiskit@wskrs.studio";
export const PHONE = "+20 112 553 7701";
export const PHONE_HREF = "tel:+201125537701";

