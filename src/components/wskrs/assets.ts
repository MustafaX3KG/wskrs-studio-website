import { asset } from "./preview";
const stills = "/assets/wskrs/stills";

const originals = {
  "19b": `${stills}/19b-poster.jpg`,
  adham: `${stills}/reel_3.webp`,
  ayman: `${stills}/reel_4.webp`,
  alaa: `${stills}/alaa.webp`,
  stage: `${stills}/noon-stage.jpg`,
  cast: `${stills}/noon-cast.jpg`,
  east_of_noon: `${stills}/noon-film.jpg`,
  jai_le_cafard: `${stills}/jai-le-cafard-bint-werdan-poster.jpg`,
  // Documentary still from DOC NYC.
  lift_like_a_girl: `${stills}/lift-film.jpg`,
  // FALLBACK: reuse poster and still crops for the detail shots
  madonna_detail_a: `${stills}/madonna_poster.webp`,
  madonna_detail_b: `${stills}/madonna_still.webp`,
  madonna_poster: `${stills}/madonna_poster.webp`,
  madonna_still: `${stills}/madonna_still.webp`,
  matchmaker: `${stills}/the-matchmaker-poster.webp`,
  reel_1: `${stills}/reel_1.webp`,
  reel_2: `${stills}/reel_2.webp`,
  reel_3: `${stills}/reel_3.webp`,
  reel_4: `${stills}/reel_4.webp`,
  reel_5: `${stills}/reel_2.webp`,
  reel_6: `${stills}/reel_1.webp`,
  sara: `${stills}/sara.jpg`,
  zeina: `${stills}/zeina.png`,
} as const;

export const img = Object.fromEntries(
  Object.entries(originals).map(([k, v]) => [k, asset(v)]),
) as Record<keyof typeof originals, string>;
