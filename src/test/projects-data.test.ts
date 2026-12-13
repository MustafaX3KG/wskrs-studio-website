import { describe, expect, it } from "vitest";

import { projects, projectsBySlug } from "@/components/wskrs/data";

describe("Projects data", () => {
  it("has unique slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("indexes every project by slug", () => {
    expect(projectsBySlug.size).toBe(projects.length);
    for (const p of projects) {
      expect(projectsBySlug.get(p.slug)).toBe(p);
    }
  });

  it("gives every project the fields the pages render", () => {
    for (const p of projects) {
      expect(p.title).toBeTruthy();
      expect(p.contribution).toBeTruthy();
      expect(p.format).toBeTruthy();
      expect(p.year).toMatch(/^(\d{4}|TBC)$/);
      expect(p.image).toMatch(/^\//);
      expect(p.credits).toBeTruthy();
    }
  });

  it("covers the formats the /work filter offers", () => {
    const formats = new Set(projects.map((p) => p.format));
    for (const f of ["Feature", "Documentary", "Short"]) {
      expect(formats.has(f)).toBe(true);
    }
  });
});
