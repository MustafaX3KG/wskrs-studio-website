import { draft } from "./preview";
import { copy, menu, visible, safeLink } from "./settings";
import { Wordmark } from "./Wordmark";
import { useRef } from "react";

export function Chapter({ label, number }: { label: string; number: number }) {
  const popup = useRef<HTMLDetailsElement>(null);
  const id = ["", "", "welcome", "work", "services", "studio", "collaborations", "festivals"][
    number
  ];
  const chapters = visible.filter((row) =>
    ["welcome", "work", "services", "studio", "collaborations", "festivals"].includes(row.id),
  );
  const index = chapters.findIndex((row) => row.id === id);
  const intro = draft?.Appearance[0]?.hero === "No" ? 0 : 1;
  const total = chapters.length + intro + (draft?.Appearance[0]?.footer === "No" ? 0 : 1);
  return (
    <header className="chapter">
      <a href="#main" aria-label="Back to top">
        <Wordmark />
      </a>
      <span>
        {copy("Cairo, EG")}&emsp;/&emsp;{copy("Post-production")}
      </span>
      <span className="chapter-id">
        {chapters[index]?.title ?? copy(label)}&emsp;(0{index < 0 ? total : index + 1 + intro} / 0
        {total})
      </span>
      <details
        ref={popup}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            popup.current?.querySelector("summary")?.focus();
            e.currentTarget.open = false;
          }
        }}
      >
        <summary>{copy("Menu")}&emsp;☰</summary>
        <nav
          aria-label={label + " navigation"}
          onClick={() => {
            if (popup.current) popup.current.open = false;
          }}
        >
          {menu("Menu").map(({ title, url }, i) => (
            <a key={i} href={safeLink(url)}>
              {title}
            </a>
          ))}
        </nav>
      </details>
    </header>
  );
}
