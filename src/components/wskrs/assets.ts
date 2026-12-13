/**
 * Local image URLs, all under public/assets/wskrs/stills.
 *
 * The previous URLs came from Lovable's asset proxy (/__l5e/...), which does not
 * resolve on a local dev server; those 404s crashed three.js texture loading.
 * These copies were fetched from the live wskrs.studio WordPress media library.
 *
 * Files that exist locally today: 19b, east_of_noon, jai_le_cafard, madonna_poster,
 * madonna_still, matchmaker, reel_1..reel_4, sara, zeina (+ logos at /assets/wskrs/).
 * Entries marked FALLBACK reuse a real local file until the studio supplies the
 * exact still (originals live in src/assets/wskrs/*.asset.json as Lovable records).
 */
const stills = "/assets/wskrs/stills";

export const img = {
  "19b": `${stills}/19b.webp`,
  // FALLBACK: founder portraits not yet downloaded locally
  adham: `${stills}/sara.jpg`,
  alaa: `${stills}/sara.jpg`,
  attar: `${stills}/sara.jpg`,
  ayman: `${stills}/sara.jpg`,
  east_of_noon: `${stills}/east_of_noon.webp`,
  jai_le_cafard: `${stills}/jai_le_cafard.png`,
  // FALLBACK: documentary still not yet downloaded locally
  lift_like_a_girl: `${stills}/reel_3.webp`,
  // FALLBACK: reuse poster and still crops for the detail shots
  madonna_detail_a: `${stills}/madonna_poster.webp`,
  madonna_detail_b: `${stills}/madonna_still.webp`,
  madonna_poster: `${stills}/madonna_poster.webp`,
  madonna_still: `${stills}/madonna_still.webp`,
  matchmaker: `${stills}/matchmaker.jpg`,
  reel_1: `${stills}/reel_1.webp`,
  reel_2: `${stills}/reel_2.webp`,
  reel_3: `${stills}/reel_3.webp`,
  reel_4: `${stills}/reel_4.webp`,
  reel_5: `${stills}/reel_2.webp`,
  reel_6: `${stills}/reel_1.webp`,
  sara: `${stills}/sara.jpg`,
  zeina: `${stills}/zeina.png`,
} as const;
