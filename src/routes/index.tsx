import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/wskrs/Home";
import { Footer } from "@/components/wskrs/Nav";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WSKRS — Cairo in the Cutting Room" },
      {
        name: "description",
        content:
          "WSKRS is a Cairo post-production studio shaping films from first assembly to final frame.",
      },
      { property: "og:title", content: "WSKRS — Everything after Cut." },
      {
        property: "og:description",
        content: "Editing, color, VFX, sound, mastering and DCP from the heart of Cairo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <main id="main">
        <Home />
      </main>
      <Footer />
    </>
  );
}
