import { asset, draft } from "./preview";
/** The lettering starts at x=136 in the 512px-wide studio lockup. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`}>
      <img
        src={asset(draft?.Appearance[0]?.image || "/assets/wskrs/logo-white.webp")}
        alt="WSKRS"
        width="512"
        height="155"
      />
    </span>
  );
}
