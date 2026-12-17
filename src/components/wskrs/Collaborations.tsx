import { copy } from "@/components/wskrs/settings";
import { draft, asset } from "./preview";
import { collaborators } from "./catalog";
import { useState } from "react";
import { Chapter } from "./Chapter";
import "./collaborations.css";

import { groups } from "./settings";
const galleryItems = draft?.["Partner gallery"] ?? groups["Partner gallery"];
const credits = draft?.["Sound credits"] ?? groups["Sound credits"];
function Gallery({ editing }: { editing: boolean }) {
  const [index, setIndex] = useState(0);
  const items = galleryItems.filter((item) => item.gallery === (editing ? "Editing" : "Color"));
  const total = items.length;
  const item = items[index];
  const motion = item?.image.match(/grade-[234]\.webp$/);
  const [playing, setPlaying] = useState(false);
  if (!item) return null;
  function step(dir: number) {
    setPlaying(false);
    setIndex((i) => (i + total + dir) % total);
  }
  return (
    <figure className="partner-gallery">
      <div className={editing ? "poster-strip" : "grade-frame"}>
        {editing ? (
          [-1, 0, 1].map((offset) => {
            const i = (index + offset + total) % total;
            return (
              <img
                key={i + "-" + offset}
                src={asset(items[i]!.image)}
                loading="lazy"
                alt={offset === 0 ? items[i]!.title : ""}
              />
            );
          })
        ) : (
          <img
            src={asset(
              motion && !playing ? item.image.replace(".webp", "-still.webp") : item.image,
            )}
            alt={item.title}
            loading="lazy"
          />
        )}
        {motion && (
          <button className="clip-toggle" onClick={() => setPlaying((v) => !v)}>
            {playing ? copy("Stop") : copy("Play")} {copy("clip")}
          </button>
        )}
      </div>
      <figcaption>
        <small aria-live="polite">
          {editing ? copy("Film posters") : copy("Color studies")}&emsp;/&emsp;0{index + 1} — 0
          {total}
        </small>
        <div className="paging">
          <button aria-label="Previous sample" onClick={() => step(-1)}>
            ←
          </button>
          <button aria-label="Next sample" onClick={() => step(1)}>
            →
          </button>
        </div>
      </figcaption>
    </figure>
  );
}

export function Collaborations() {
  const [active, setActive] = useState(0);
  const person = collaborators[active]!;
  const gallery = draft?.Collaborations[active]?.gallery ?? ["Color", "Editing", "Sound"][active];
  return (
    <section className="sheet partners" id="collaborations" aria-label="Collaborations">
      <Chapter label="Collaborations" number={6} />
      <div className="partner-picker" role="group" aria-label="Choose a collaboration">
        {collaborators.map((c, i) => (
          <button key={c.name} aria-pressed={active === i} onClick={() => setActive(i)}>
            <small>0{i + 1}</small>
            {c.role}
          </button>
        ))}
      </div>
      <div className="partner-layout">
        <div className="partner-copy" aria-live="polite">
          <h2>
            WSKRS <span>×</span>
            <br />
            <em>{person.name}</em>
          </h2>
          <small>{person.credit}</small>
          <p>{person.bio}</p>
        </div>
        {gallery === "Sound" ? (
          <div className="sound-credits">
            {galleryItems
              .filter((it) => it.gallery === "Sound")
              .map((it, i) => (
                <img key={i} src={asset(it.image)} loading="lazy" alt={it.title} />
              ))}
            <small>{copy("Selected sound credits")}</small>
            {credits.map(({ title, year }) => (
              <div key={title}>
                {title}
                <small>{year}</small>
              </div>
            ))}
          </div>
        ) : gallery === "None" ? null : (
          <Gallery key={active} editing={gallery === "Editing"} />
        )}
      </div>
    </section>
  );
}
