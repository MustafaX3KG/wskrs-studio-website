import type { Project } from "./data";

/** Canonical origin, e.g. https://wskrs.studio */
export const SITE_URL = "https://wskrs.studio";

/** JSON-LD for the whole site (Organization + WebSite). Put in root head. */
export function orgJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "WSKRS Studio",
    url: SITE_URL,
    logo: `${SITE_URL}/assets/wskrs/logo-main.webp`,
    email: "whiskit@wskrs.studio",
    telephone: "+20 112 553 7701",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cairo",
      addressCountry: "EG",
    },
    sameAs: ["https://www.instagram.com/wskrs.studio/"],
  };
}

/** JSON-LD for a case-study page (CreativeWork / Movie). */
export function projectJsonLd(p: Project) {
  const base: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: p.title,
    url: `${SITE_URL}/work/${p.slug}`,
    image: `${SITE_URL}${p.image}`,
    description: p.intro ?? `${p.contribution} — post-production by WSKRS, Cairo.`,
    productionCompany: {
      "@type": "Organization",
      name: "WSKRS Studio",
      url: SITE_URL,
    },
  };
  if (p.year !== "TBC") base["datePublished"] = p.year;
  return base;
}
