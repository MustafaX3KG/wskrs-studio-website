import { createRoot } from "react-dom/client";
import { RouterProvider, createRouter, createMemoryHistory } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { routeTree } from "../src/routeTree.gen";
import "../src/styles.css";
const draft = window.studioDraft;
const theme = draft?.Appearance[0] ?? {};
for (const [name, value] of [
  ["--amber", theme.accent],
  ["--red", theme.red],
]) {
  if (/^#[\da-f]{6}$/i.test(value)) document.documentElement.style.setProperty(name, value);
}
if (draft) document.title = draft.SEO[0].title;
if (draft) document.querySelector("meta[name=description]").content = draft.SEO[0].description;
routeTree.options.shellComponent = undefined;
const router = createRouter({
  routeTree,
  history: window.isRelease && location.protocol !== "file:" ? undefined : createMemoryHistory(),
  context: { queryClient: new QueryClient() },
});
document.addEventListener("click", (e) => {
  const href = e.target.closest("a")?.getAttribute("href");
  if (e.defaultPrevented || !href) return;
  if (href.startsWith("/")) {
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
