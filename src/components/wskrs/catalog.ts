import { img } from "./assets";
import { draft, asset } from "./preview";
const baseTeam = [
  {
    name: "Sara Abdallah",
    role: "Lead editor / Post producer",
    photo: img.sara,
    founder: true,
    bio: "Sara edits fiction and documentary films. Her first film, In the Shadow of a Man, premiered in Berlin in 2012. Her editing credits include 19B and Lift Like a Girl.",
  },
  {
    name: "Adham Yehia",
    role: "Editing lead",
    photo: img.adham,
    founder: true,
    bio: "Based in Cairo, Adham works across fiction, documentary and experimental film. He edited East of Noon, Memento Mare and Hani.",
  },
  {
    name: "Ayman Shabrawy",
    role: "Creative director",
    photo: img.ayman,
    founder: true,
    bio: "Ayman brings design, filmmaking and creative direction to WSKRS. His early collaborations included the BBC, Universal Sports and independent filmmakers.",
  },
  {
    name: "Zeina Belasy",
    role: "Editor",
    photo: img.zeina,
    bio: "Zeina directs, shoots and edits fiction, documentaries and video art. Her film Sharbat won the audience award at the two.five competition in 2024.",
  },
  {
    name: "Alaa Ehab",
    role: "Editor",
    photo: img.alaa,
    bio: "Alaa is a visual artist and editor. Her work spans theatre, advertising and branded films, alongside assistant editing for cinema.",
  },
  {
    name: "Muhammad Al Attar",
    role: "VFX compositor",
    photo: null,
    bio: "Muhammad works on visual effects compositing at WSKRS, bringing separate image layers together into a finished shot.",
  },
];
const baseCollaborators = [
  {
    name: "Magic",
    role: "Color grading",
    credit: "Ahmed Ali · Colorist",
    bio: "Ahmed Ali, known as Magic, grades features, shorts, commercials and music videos. He works with WSKRS on the look of each film, from the first color tests to matching skin tones and light across cuts.",
  },
  {
    name: "Micheal Youssef",
    role: "Editing consultation",
    credit: "Micheal Youssef · Consulting editor",
    bio: "Micheal brings an editor’s eye to independent films and documentaries. He trained at Cairo’s Jesuit Film School and worked on Mother of the Unborn and Roshmia.",
  },
  {
    name: "Moustafa Shaaban",
    role: "Sound design",
    credit: "Moustafa Shaaban · Sound designer",
    bio: "Moustafa records sound on set and builds the mix in post. He brings dialogue, footsteps, room tone and effects together for stereo and 5.1 screenings.",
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

export const team =
  draft?.Team.map((r) => ({
    name: r.title,
    role: r.role,
    photo: asset(r.image) || null,
    bio: r.bio,
    founder: r.founder === "Yes",
  })) ?? baseTeam;
export const collaborators =
  draft?.Collaborations.map((r) => ({ ...r, name: r.title })) ?? baseCollaborators;
export const services =
  draft?.Services.map((r) => [r.title, r.image, r.description] as const) ?? baseServices;
export function serviceImage(file: string, paused: boolean) {
  if (file.startsWith("data:")) return file;
  const src = file.startsWith("/") ? file : "/assets/wskrs/services/" + file + ".png";
  return asset(paused ? src : src.replace(/\.png$/, ".gif"));
}
