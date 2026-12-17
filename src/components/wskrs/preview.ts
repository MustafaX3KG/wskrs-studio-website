// Only the isolated dashboard build receives editor content and embedded media.
import type { Project } from "./data";
type Named = { title: string };
type Draft = {
  Homepage?: (Named & {
    id: string;
    visible: string;
    description: string;
    image: string;
    url: string;
    button: string;
  })[];
  Navigation?: (Named & { url: string; placement: string })[];
  "Website text"?: (Named & { value: string })[];
  "Film gallery"?: (Named & { slug: string; image: string; usage: string })[];
  "Partner gallery"?: (Named & { gallery: string; image: string })[];
  "Sound credits"?: (Named & { year: string })[];
  "Studio news"?: (Named & { url: string; image: string; caption: string })[];
  "Festival logos"?: (Named & { image: string })[];
  Projects: (Project & { selected: string })[];
  Team: (Named & {
    role: string;
    image: string;
    bio: string;
    founder: string;
    summary?: string;
    portfolio?: string;
  })[];
  Collaborations: (Named & { role: string; credit: string; bio: string; gallery: string })[];
  Services: (Named & { image: string; description: string; snippet?: string })[];
  Awards: (Named & { slug: string; festival: string; status: string })[];
  "Featured films": { slug: string; director: string }[];
  "About studio": (Named & { description: string; image?: string })[];
  Contact: {
    email: string;
    phone: string;
    location: string;
    instagram?: string;
    agency?: string;
    careers?: string;
  }[];
  Appearance: {
    image: string;
    scrollDistance?: string;
    hero?: string;
    footer?: string;
    upcoming?: string;
    motion?: string;
  }[];
};
type PreviewWindow = Window & { studioDraft: Draft; art: Record<string, string> };
const preview =
  import.meta.env.MODE === "studio-preview" && typeof window !== "undefined"
    ? (window as unknown as PreviewWindow)
    : undefined;
export const draft = preview?.studioDraft;
export const asset = (path: string) => preview?.art[path] ?? path;
