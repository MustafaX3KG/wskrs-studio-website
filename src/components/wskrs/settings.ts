import { draft } from "./preview";
export const examples = new Map([
  ["Editorial", "Features · Documentaries · Commercials"],
  ["Color", "Skin tones · Contrast · Shot continuity"],
  ["VFX & GFX", "CGI · Object removal · Title sequences"],
  ["Sound finishing", "Foley · Ambience · Stereo and 5.1 mixes"],
  ["Mastering", "Streaming · Broadcast · Archive masters"],
  ["DCP & delivery", "Encoding · Subtitles · Projection tests"],
]);

const credits = [
  ["One More Show", "2025"],
  ["The Brink of Dreams", "2024"],
  ["Soad", "2021"],
  ["In the Last Days of the City", "2016"],
];
const frames = [1, 0, 5, 6, 7, 8, 2, 3, 4];
const posters = [
  "Mother of the Unborn",
  "Roshmia",
  "Madaniya",
  "Film poster 4",
  "Film poster 5",
  "Film poster 6",
  "Film poster 7",
];
const media = "/assets/wskrs/collaborations/";

export const groups = {
  Homepage: ["welcome", "work", "services", "studio", "collaborations", "festivals", "news"].map(
    (id, i) => ({
      id,
      title: [
        "The studio",
        "Portfolio",
        "Services",
        "People",
        "Collaborations",
        "Festivals",
        "Studio news",
      ][i]!,
      visible: "Yes",
      description: "",
      image: "",
      button: "",
      url: "",
    }),
  ),
  Navigation: [
    ["Work", "/work", "Primary"],
    ["Services", "/#services", "Primary"],
    ["Studio", "/#studio", "Primary"],
    ["Contact", "/contact", "Primary"],
    ["Featured films", "/", "Menu"],
    ["All work", "/work", "Menu"],
    ["Services", "/#services", "Menu"],
    ["Team", "/#studio", "Menu"],
    ["Collaborations", "/#collaborations", "Menu"],
    ["Festivals", "/#festivals", "Menu"],
    ["Contact", "/contact", "Menu"],
  ].map(([title, url, placement]) => ({ title: title!, url: url!, placement: placement! })),
  "Partner gallery": [
    ...frames.map((id) => ({
      gallery: "Color",
      title: "Color study " + (id + 1),
      image: media + "grade-" + id + ".webp",
    })),
    ...posters.map((title, i) => ({
      gallery: "Editing",
      title,
      image: media + "poster-" + i + ".webp",
    })),
    { gallery: "Sound", title: "Sound finishing", image: "/assets/wskrs/services/sound.png" },
  ],
  "Sound credits": credits.map(([title, year]) => ({ title: title!, year: year! })),
};
export const layout = draft?.Homepage ?? groups.Homepage;
export const visible = layout.filter((row) => row.visible !== "No");
export function menu(placement: string) {
  return (draft?.Navigation ?? groups.Navigation).filter(
    (link) =>
      link.placement === placement &&
      !layout.some((row) => row.visible === "No" && link.url === "/#" + row.id),
  );
}
export function copy(key: string) {
  return (
    (draft?.["Website text"]?.find((row) => row.title === key)?.value ?? key).trimEnd() +
    (key.endsWith(" ") ? " " : "")
  );
}
export function safeLink(value: string) {
  return /^(https:\/\/|\/(?![/\\])|#)/i.test(value) && !/[\s\\]/.test(value) ? value : "#";
}

export const labels = [
  "All",
  "Feature",
  "Documentary",
  "Short",
  "Upcoming",
  "WSKRS Studio — Selected films",
  "clip",
  "Based in",
  "Meet the team ↗",
  "Selected ",
  "work",
  "All films ↗",
  "Coming ",
  "soon",
  "On the ",
  "circuit",
  "Selections & awards",
  "2020 — 2024",
  "Studio ",
  "news",
  "@wskrsstudio ↗",
  "In the ",
  "cutting room",
  "View portfolio ↗",
  "Co-founder",
  "Skip films",
  "Explore ",
  "Director",
  "Year",
  "Category",
  "What we ",
  "do",
  "Selected sound credits",
  "Film posters",
  "Color studies",
  "Stop",
  "Play",
  "Cairo, EG",
  "Post-production",
  "Menu",
  "Contact",
  "Tell us about",
  "your film.",
  "Start an enquiry ↗",
  "© WSKRS Studio · By 3KG",
  "Back to top ↑",
  "Close",
  "WSKRS did",
  "IMDb ↗",
  "Watch video ↗",
  "Credits",
  "Next film →",
  "Format",
  "Your name",
  "Production / company",
  "What do you need?",
  "Rough timeline",
  "Tell us about the film",
  "Say hello →",
  "Your mail app should have opened. If not, write to",
  "This form opens your email app — no message is stored on this site.",
  "Or directly",
  "Careers",
  "Tell us which position interests you and attach your CV to your email.",
  "Email your CV ↗",
  "e.g. picture lock in March",
  "SLATE IN · REC",
  "The latest ",
  "All editors",
  "No films match these filters.",
  "cut",
  "SEQ 01 · ALL TAKES",
  "← Back to the team",
];
