import { draft } from "./preview";
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function useMotion() {
  useEffect(() => {
    if (draft?.Appearance[0]?.motion === "Reduced") return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const scroll = new Lenis({
        lerp: 0.13,
        anchors: true,
        prevent: (node) =>
          node.classList.contains("film-track") || node.classList.contains("team-rail"),
      });
      const tick = (seconds: number) => scroll.raf(seconds * 1000);
      gsap.ticker.add(tick);
      scroll.on("scroll", ScrollTrigger.update);
      document.querySelectorAll(".sheet").forEach((section) => {
        const titles = section.querySelectorAll("h2");
        if (!titles.length) return;
        gsap.from(titles, {
          y: 32,
          opacity: 0.15,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 87%", once: true },
        });
      });
      const track = document.querySelector(".film-track");
      if (track)
        track.querySelectorAll(".film-frame").forEach((frame) => {
          gsap.fromTo(
            frame.querySelector(".film-photo"),
            { scale: 1.06 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                scroller: track,
                trigger: frame,
                start: "top bottom",
                end: "top top",
                scrub: true,
              },
            },
          );
        });
      return () => {
        gsap.ticker.remove(tick);
        scroll.destroy();
      };
    });
    return () => media.revert();
  }, []);
}
