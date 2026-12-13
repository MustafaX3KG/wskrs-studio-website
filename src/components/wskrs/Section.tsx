/** Tiny mono timecode label, like a slate in the corner of a take. */
export function Timecode({ t, className = "" }: { t: string; className?: string }) {
  return (
    <span className={`tc ${className}`} aria-hidden>
      {t}
    </span>
  );
}
