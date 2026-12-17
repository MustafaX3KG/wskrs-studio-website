import archive from "./archive.json";
import { draft, asset } from "./preview";
const baseTeam = [
  ...archive.team.map((person) => ({ ...person, photo: asset(person.photo) })),
  {
    name: "Muhammad Al Attar",
    role: "VFX compositor",
    photo: null,
    founder: false,
    bio: "Muhammad works on visual effects compositing at WSKRS, bringing separate image layers together into a finished shot.",
  },
];
const baseCollaborators = [
  {
    name: "Magic",
    role: "Color grading",
    credit: "Ahmed Ali · Colorist",
    bio: archive.collaborators[0]!,
  },
  {
    name: "Micheal Youssef",
    role: "Editing consultation",
    credit: "Micheal Youssef · Consulting editor",
    bio: archive.collaborators[1]!,
  },
  {
    name: "Moustafa Shaaban",
    role: "Sound design",
    credit: "Moustafa Shaaban · Sound designer",
    bio: archive.collaborators[2]!,
  },
] as const;
const baseServices = [
  ["Editorial", "editorial", "From the first assembly to picture lock."],
  ["Color", "color", "Shot matching, look development and final grading."],
  ["VFX & GFX", "vfx", "Compositing, clean-up, titles and motion graphics."],
  ["Sound finishing", "sound", "Dialogue editing, sound design and final mix."],
  ["Mastering", "mastering", "Frame-by-frame quality control and final masters."],
  ["DCP & delivery", "delivery", "Cinema packaging and delivery to the festival."],
] as const;

const summaries: Record<string, string> = {
  "Sara Abdallah": "Sara edits fiction and documentaries, including 19B and Lift Like a Girl.",
  "Adham Yehia": "Adham edits independent and experimental films, including East of Noon.",
  "Ayman Shabrawy": "Ayman brings design and filmmaking together in his creative direction.",
  "Zeina Belasy": "Zeina directs, shoots and edits films, web series and video art.",
  "Alaa Ehab": "Alaa works across cinema, theatre, advertising and experimental film.",
  "Muhammad Al Attar": "Muhammad combines visual effects and live action into finished shots.",
};
export function profileSlug(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}
export function portfolioFor(
  name: string,
  selection: string | undefined,
  films: { slug: string; credits: string }[],
) {
  if (selection) return films.filter((f) => selection.split(",").includes(f.slug));
  return films.filter((f) =>
    (f.credits || "").split("\n").some((line) => line.split(" · ")[1] === name),
  );
}
export const team = (
  draft?.Team.map((r) => ({
    name: r.title,
    role: r.role,
    photo: asset(r.image) || null,
    bio: r.bio,
    portfolio: r.portfolio,
    summary: r.summary,
    founder: r.founder === "Yes",
  })) ?? baseTeam.map((person) => ({ ...person, portfolio: "", summary: "" }))
).map((person) => ({
  ...person,
  slug: profileSlug(person.name),
  portfolio: person.portfolio,
  summary: person.summary || summaries[person.name] || person.bio.split(/(?<=\.)\s/)[0],
}));
export const collaborators =
  draft?.Collaborations.map((r) => ({ ...r, name: r.title })) ?? baseCollaborators;
export const services =
  draft?.Services.map((r) => [r.title, r.image, r.description] as const) ?? baseServices;
export function serviceImage(file: string, paused: boolean) {
  if (file.startsWith("data:")) return file;
  const src = file.startsWith("/") ? file : "/assets/wskrs/services/" + file + ".png";
  return asset(
    paused || !src.startsWith("/assets/wskrs/services/") ? src : src.replace(/\.png$/, ".gif"),
  );
}
