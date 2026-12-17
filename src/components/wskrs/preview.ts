// Only the isolated dashboard build receives editor content and embedded media.
import type { Project } from "./data";
type Named = { title: string };
type Draft = {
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
  Services: (Named & { image: string; description: string })[];
  Awards: (Named & { slug: string; festival: string; status: string })[];
  "Featured films": { slug: string; director: string }[];
  "About studio": (Named & { description: string })[];
  Contact: { email: string; phone: string; location: string }[];
  Appearance: { image: string }[];
};
type PreviewWindow = Window & { studioDraft: Draft; art: Record<string, string> };
const preview =
  import.meta.env.MODE === "studio-preview" && typeof window !== "undefined"
    ? (window as unknown as PreviewWindow)
    : undefined;
export const draft = preview?.studioDraft;
export const asset = (path: string) => preview?.art[path] ?? path;
