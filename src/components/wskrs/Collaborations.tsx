import { draft, asset } from "./preview";
import { collaborators } from "./catalog";
import { useState } from "react";
import { Chapter } from "./Chapter";
import "./collaborations.css";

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

function Gallery({ editing }: { editing: boolean }) {
  const [index, setIndex] = useState(0);
  const total = editing ? posters.length : frames.length;
  const id = frames[index]!;
  const motion = !editing && id >= 2 && id <= 4;
  const [playing, setPlaying] = useState(false);
  function step(dir: number) {
    setPlaying(false);
    setIndex((i) => (i + total + dir) % total);
  }
  return (
    <figure className="partner-gallery">
      <div className={editing ? "poster-strip" : "grade-frame"}>
        {editing ? (
          [total - 1, 0, 1].map((offset) => {
            const i = (index + offset) % total;
            return (
              <img
                key={i}
                src={asset(media + "poster-" + i + ".webp")}
                loading="lazy"
                alt={offset === 0 ? posters[i] : ""}
              />
            );
          })
        ) : (
          <img
            src={asset(media + "grade-" + id + (motion && !playing ? "-still.webp" : ".webp"))}
            alt={"Color grading sample " + (index + 1) + " by Magic"}
            loading="lazy"
          />
        )}
        {motion && (
          <button className="clip-toggle" onClick={() => setPlaying((v) => !v)}>
            {playing ? "Stop" : "Play"} clip
          </button>
        )}
      </div>
      <figcaption>
        <small aria-live="polite">
          {editing ? "Film posters" : "Color studies"}&emsp;/&emsp;0{index + 1} — 0{total}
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
            <img src={asset("/assets/wskrs/services/sound.png")} loading="lazy" alt="" />
            <small>Selected sound credits</small>
            {credits.map(([title, year]) => (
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
