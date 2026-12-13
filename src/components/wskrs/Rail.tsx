import { useRef, type ReactNode } from "react";

/** Horizontal edge-peeking rail: scroll-snap, mouse drag, arrow controls. */
export function Rail({ children, label, className = "" }: { children: ReactNode; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; s: number } | null>(null);
  const go = (d: number) => { const el = ref.current; if (el) el.scrollBy({ left: d * el.clientWidth * 0.5, behavior: "smooth" }); };
  return (
    <div className={className}>
      <div
        ref={ref}
        role="region" aria-label={label} tabIndex={0}
        className="no-scrollbar flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 active:cursor-grabbing md:gap-6 md:scroll-px-10 md:px-10"
        onPointerDown={(e) => { if (e.pointerType !== "mouse") return; drag.current = { x: e.clientX, s: ref.current!.scrollLeft }; ref.current!.style.scrollSnapType = "none"; }}
        onPointerMove={(e) => { if (drag.current) ref.current!.scrollLeft = drag.current.s - (e.clientX - drag.current.x); }}
        onPointerUp={() => { drag.current = null; ref.current!.style.scrollSnapType = ""; }}
        onPointerLeave={() => { if (drag.current) { drag.current = null; ref.current!.style.scrollSnapType = ""; } }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      >
        {children}
      </div>
      <div className="mt-8 flex gap-3 px-5 md:px-10">
        {[["←", -1, "Previous"], ["→", 1, "Next"]].map(([t, d, l]) => (
          <button key={l as string} onClick={() => go(d as number)} aria-label={l as string}
            className="grid h-14 w-14 place-items-center rounded-full border-2 border-current text-2xl transition-transform hover:scale-110 hover:bg-amber hover:text-screen hover:border-amber">{t}</button>
        ))}
      </div>
    </div>
  );
}

