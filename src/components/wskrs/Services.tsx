import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Chapter } from "./Chapter";
import { services, serviceImage } from "./catalog";

import { examples, copy } from "./settings";
import { draft } from "./preview";
const count = services.length;
const number = (n: number) => String(n).padStart(2, "0");
const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

export function Services() {
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const root = stage.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".service-card"));
    let frame = 0;
    function draw() {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const range = rect.height - root.firstElementChild!.clientHeight;
      if (media.matches || draft?.Appearance[0]?.motion === "Reduced") {
        root.style.removeProperty("--deal");
        cards.forEach((card) => card.removeAttribute("style"));
        return;
      }
      if (range <= 0) return;
      const progress = Math.min(count, Math.max(0, (-rect.top / range) * count));
      const deal = smooth(progress / 0.72);
      const index = Math.floor(progress);
      // Each interval has a reading pause on either side of the card change.
      const cursor = Math.max(0, index - 1 + smooth((progress - index - 0.24) / 0.52));
      setActive(Math.min(count - 1, Math.round(cursor)));
      const mobile = window.innerWidth < 700;
      root.style.setProperty("--deal", String(deal));
      cards.forEach((card, i) => {
        const delta = i - cursor;
        const side = Math.max(-1, Math.min(1, delta));
        const depth = Math.min(5, Math.abs(delta));
        const offset = side * ((mobile ? 88 : 101) + Math.max(0, depth - 1) * 9);
        const x = (mobile ? 0 : 75) * (1 - deal) + offset * deal;
        const y = (mobile ? 9 : 0) * (1 - deal) + i * 2.6 * (1 - deal) + Math.abs(side) * 3 * deal;
        const angle = (-18 + i * 1.5) * (1 - deal) - side * 27 * deal;
        const twist = (i - 2) * 4 * (1 - deal) + side * (4 + depth * 1.5) * deal;
        const scale =
          (0.89 - i * 0.012) * (1 - deal) + (1 - Math.abs(side) * 0.22 - depth * 0.02) * deal;
        card.style.transform =
          "translate(-50%,-50%) translate(" +
          x +
          "%," +
          y +
          "%) perspective(1200px) rotateX(" +
          52 * (1 - deal) +
          "deg) rotateY(" +
          angle +
          "deg) rotate(" +
          twist +
          "deg) scale(" +
          scale +
          ")";
        card.style.zIndex = String(100 - Math.round(depth * 10));
        card.style.filter = "brightness(" + (1 - Math.abs(side) * 0.53) + ")";
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function update() {
      setReduced(media.matches || draft?.Appearance[0]?.motion === "Reduced");
      schedule();
    }
    update();
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    media.addEventListener("change", update);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      media.removeEventListener("change", update);
      window.removeEventListener("scroll", schedule);
    };
  }, []);
  function select(i: number) {
    if (i < 0 || i >= count) return;
    const root = stage.current!;
    if (reduced) {
      setActive(i);
      return;
    }
    const distance = root.offsetHeight - root.firstElementChild!.clientHeight;
    window.scrollTo({
      top: window.scrollY + root.getBoundingClientRect().top + (distance * (i + 0.99)) / count,
      behavior: "smooth",
    });
  }
  return (
    <section className="sheet" id="services">
      <Chapter label="Services" number={4} />
      <div
        ref={stage}
        className={reduced ? "service-stage is-reduced" : "service-stage"}
        style={{
          height:
            100 +
            count *
              Math.max(45, Math.min(180, Number(draft?.Appearance[0]?.scrollDistance) || 95)) +
            "svh",
        }}
      >
        <div className="service-scene">
          <div className="service-intro">
            <h2>
              {copy("What we ")}
              <em>{copy("do")}</em>
            </h2>
          </div>
          <div className="service-deck">
            {services.map(([name, file, note], i) => (
              <button
                type="button"
                key={i}
                className="service-card"
                onClick={() => select(i)}
                aria-pressed={i === active}
                tabIndex={i === active ? 0 : -1}
              >
                <small>
                  <span>
                    {number(i + 1)} / {number(count)}
                  </span>
                  <span>WSKRS</span>
                </small>
                {file && (
                  <img
                    width="640"
                    height="440"
                    alt=""
                    src={serviceImage(file, reduced || paused || i !== active)}
                  />
                )}
                <strong>{name}</strong>
                <span>{note}</span>
                {(draft?.Services[i]?.snippet ?? examples.get(name)) && (
                  <span className="service-examples">
                    {draft?.Services[i]?.snippet ?? examples.get(name)}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="deck-controls">
            <button
              aria-label="Previous service"
              disabled={!active}
              onClick={() => select(active - 1)}
            >
              <ArrowLeft />
            </button>
            <small aria-live="polite">
              {number(active + 1)} / {number(count)}
            </small>
            <button
              aria-label="Next service"
              disabled={active === count - 1}
              onClick={() => select(active + 1)}
            >
              <ArrowRight />
            </button>
            {!reduced && (
              <button
                aria-label={paused ? "Play loop" : "Pause loop"}
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
