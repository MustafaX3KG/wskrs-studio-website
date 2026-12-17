import { profileSlug } from "../src/components/wskrs/catalog";
import { createRoot } from "react-dom/client";
import { RouterProvider, createRouter, createMemoryHistory } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { routeTree } from "../src/routeTree.gen";
import "../src/styles.css";
const draft = window.studioDraft;
const theme = draft?.Appearance[0] ?? {};
for (const [name, value] of [
  ["--amber", theme.accent],
  ["--background", theme.background],
  ["--ink", theme.text],
  ["--paper", theme.paper],
  ["--screen", theme.screen],
  ["--red", theme.red],
]) {
  if (/^#[\da-f]{6}$/i.test(value)) document.documentElement.style.setProperty(name, value);
}
const fonts = {
  Teko: '"Teko", sans-serif',
  Arial: "Arial, sans-serif",
  Georgia: "Georgia, serif",
  Impact: "Impact, sans-serif",
  System: "system-ui, sans-serif",
};
if (Object.hasOwn(fonts, theme.displayFont))
  document.documentElement.style.setProperty("--font-display", fonts[theme.displayFont]);
if (Object.hasOwn(fonts, theme.bodyFont))
  document.documentElement.style.setProperty("--font-sans", fonts[theme.bodyFont]);
if (theme.motion === "Reduced") document.documentElement.dataset.motion = "reduced";
if (draft?.SEO[0].image) {
  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.href = window.art?.[draft.SEO[0].image] ?? draft.SEO[0].image;
  document.head.append(icon);
}
if (draft) document.title = draft.SEO[0].title;
if (draft) document.querySelector("meta[name=description]").content = draft.SEO[0].description;
routeTree.options.shellComponent = undefined;
const basepath = window.siteBase || "";
const router = createRouter({
  basepath: basepath || "/",
  routeTree,
  history: window.isRelease && location.protocol !== "file:" ? undefined : createMemoryHistory(),
  context: { queryClient: new QueryClient() },
});
if (draft)
  router.subscribe("onResolved", ({ toLocation }) => {
    const path = toLocation.pathname.slice(basepath.length).replace(/\/$/, "");
    const seo = draft.SEO[0];
    const entry = path.startsWith("/work/")
      ? draft.Projects.find((p) => p.slug === path.slice(6))
      : null;
    const member = path.startsWith("/team/")
      ? draft.Team.find((p) => profileSlug(p.title) === decodeURIComponent(path.slice(6)))
      : null;
    const key = path === "/work" ? "work" : path === "/contact" ? "contact" : "";
    document.title = (entry || member)?.title || seo[key + "Title"] || seo.title;
    document.querySelector("meta[name=description]").content =
      entry?.intro || member?.summary || seo[key + "Description"] || seo.description;
  });
document.addEventListener("click", (e) => {
  const href = e.target.closest("a")?.getAttribute("href");
  if (e.defaultPrevented || !href) return;
  if (href.startsWith("/") && !(basepath && href.startsWith(basepath + "/"))) {
    e.preventDefault();
    const [to, hash] = href.split("#");
    router.navigate({ to, hash }).then(() =>
      requestAnimationFrame(() => {
        if (hash) document.getElementById(hash)?.scrollIntoView();
        else window.scrollTo(0, 0);
      }),
    );
    return;
  }
  if (href.startsWith("#")) {
    e.preventDefault();
    document.getElementById(href.slice(1))?.scrollIntoView();
  }
  if (window.isRelease) return;
  if (href?.startsWith("mailto:") || href?.startsWith("tel:")) e.preventDefault();
});
if (!window.isRelease)
  document.addEventListener(
    "submit",
    (e) => {
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
createRoot(document.getElementById("site")).render(<RouterProvider router={router} />);
