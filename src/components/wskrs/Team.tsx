import { useState, useRef, useEffect } from "react";
import { Chapter } from "./Chapter";
import { img } from "./assets";
import "./team.css";

const team = [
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

export function Team() {
  const [preview, setPreview] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [start, setStart] = useState(0);
  const [size, setSize] = useState(4);
  const touch = useRef<number | null>(null);
  const active = pinned ?? preview;
  const first = Math.min(start, Math.max(0, team.length - size));
  const last = Math.min(first + size, team.length);
  function close() {
    setPinned(null);
    setPreview(null);
  }
  useEffect(() => {
    const tablet = matchMedia("(max-width:950px)");
    const mobile = matchMedia("(max-width:680px)");
    function resize() {
      close();
      setSize(mobile.matches ? 2 : tablet.matches ? 3 : 4);
    }
    resize();
    tablet.addEventListener("change", resize);
    mobile.addEventListener("change", resize);
    return () => {
      tablet.removeEventListener("change", resize);
      mobile.removeEventListener("change", resize);
    };
  }, []);
  function move(dir: number) {
    close();
    setStart(Math.max(0, Math.min(team.length - size, first + size * dir)));
  }
  return (
    <section
      className="sheet people"
      id="studio"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <Chapter label="People" number={5} />
      <div className="sheet-title">
        <h2>
          In the <em>cutting room</em>
        </h2>
        <div className="paging">
          <small aria-live="polite">
            {first + 1} – {last} / {team.length}
          </small>
          <button disabled={first === 0} onClick={() => move(-1)} aria-label="Previous people">
            ←
          </button>
          <button disabled={last === team.length} onClick={() => move(1)} aria-label="Next people">
            →
          </button>
        </div>
      </div>
      <div
        className="team-rail"
        role="region"
        aria-label="Studio team"
        onPointerDown={(e) => {
          touch.current = e.pointerType === "touch" ? e.clientX : null;
        }}
        onPointerCancel={() => {
          touch.current = null;
        }}
        onPointerUp={(e) => {
          if (touch.current !== null) {
            const dx = e.clientX - touch.current;
            if (Math.abs(dx) > 55) move(dx < 0 ? 1 : -1);
            touch.current = null;
          }
        }}
      >
        {team.slice(first, last).map(({ name, role, photo, bio, founder }, offset) => {
          const i = first + offset;
          const open = active === i;
          return (
            <div
              key={name}
              className={open ? "member expanded" : "member"}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && pinned === null) setPreview(i);
              }}
              onPointerLeave={() => setPreview(null)}
              onClick={(e) => {
                if (open && pinned === null && !(e.target as HTMLElement).closest("button")) {
                  setPinned(i);
                  setPreview(null);
                }
              }}
            >
              <button
                type="button"
                className="member-toggle"
                aria-expanded={open}
                aria-controls={`bio-${i}`}
                aria-label={`${name}, ${role}`}
                onClick={() => {
                  setPreview(null);
                  setPinned(pinned === i ? null : i);
                }}
              >
                <span className="portrait">
                  {photo ? <img src={photo} alt="" loading="lazy" /> : "MA"}
                </span>
                <span className="member-name">{name}</span>
                <small>{role}</small>
              </button>
              <div hidden={!open} id={`bio-${i}`} className="member-bio">
                <button
                  className="bio-close"
                  aria-label={`Close ${name} biography`}
                  onClick={(e) => {
                    e.currentTarget
                      .closest(".member")
                      ?.querySelector<HTMLButtonElement>(".member-toggle")
                      ?.focus();
                    close();
                  }}
                >
                  ×
                </button>
                <small>{founder ? "Co-founder" : role}</small>
                <h3>{name}</h3>
                <p>{bio}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
