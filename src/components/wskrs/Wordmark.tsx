import { asset, draft } from "./preview";
/** The lettering starts at x=136 in the 512px-wide studio lockup. */
export function Wordmark({ className = "" }: { className?: string }) {
  const logo = draft?.Appearance[0]?.image || "/assets/wskrs/logo-white.webp";
  const custom = !logo.startsWith("/assets/wskrs/logo-");
  return (
    <span className={`wordmark ${className}`}>
      <img
        src={asset(logo)}
        style={
          custom
            ? { width: "100%", height: "100%", objectFit: "contain", transform: "none" }
            : undefined
        }
        alt="WSKRS"
        width="512"
        height="155"
      />
    </span>
  );
}
