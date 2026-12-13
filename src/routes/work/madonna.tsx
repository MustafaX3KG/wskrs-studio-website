import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav, Footer, useReveal } from "@/components/wskrs/Nav";
import { img } from "@/components/wskrs/assets";

export const Route = createFileRoute("/work/madonna")({
  head: () => ({
    meta: [
      { title: "Madonna — Case study · WSKRS" },
      { name: "description", content: "Concept case study: how WSKRS shaped Madonna in post-production in Cairo." },
      { property: "og:title", content: "Madonna — WSKRS case study" },
      { property: "og:description", content: "Edit, color and delivery by WSKRS, Cairo." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Madonna,
});

function Full({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} loading="lazy" className="reveal aspect-[4/5] w-full object-cover md:aspect-[2.39/1]" />;
}

function Madonna() {
  useReveal();
  return (
    <>
      <Nav />
      <main id="main">
        <section className="relative h-[100svh] overflow-hidden bg-screen">
          <img src={img.madonna_still} alt="Still from Madonna" className="anim-kenburns absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-screen/70 to-transparent" />
          <h1 className="absolute bottom-6 left-3 font-display text-[27vw] leading-[0.75] tracking-[-0.06em] text-paper md:left-6 md:text-[22vw]">Madonna</h1>
        </section>

        <section className="mx-auto grid max-w-[1800px] gap-10 px-5 py-24 md:grid-cols-12 md:px-10 md:py-36">
          <p className="text-[7.5vw] font-medium leading-[1.05] tracking-[-0.03em] md:col-span-8 md:text-[3.6vw]">
            [Placeholder introduction — a short, human paragraph from the production about the film and what it asked of post.]
          </p>
          <dl className="space-y-6 text-lg md:col-span-3 md:col-start-10">
            <div><dt className="text-ink-soft">WSKRS did</dt><dd className="font-display text-3xl">Edit, Color,<br />DCP & Delivery</dd></div>
            <div><dt className="text-ink-soft">Format</dt><dd>Feature · Year TBC</dd></div>
            <div><dt className="text-ink-soft">Festivals</dt><dd>Selections TBC [placeholder]</dd></div>
          </dl>
        </section>

        <div className="space-y-4 md:space-y-6">
          <Full src={img.madonna_still} alt="Madonna, wide frame" />
          <div className="grid gap-4 px-0 md:grid-cols-2 md:gap-6">
            <img src={img.madonna_poster} alt="Madonna poster" loading="lazy" className="reveal aspect-[4/5] w-full object-cover" />
            <img src={img.madonna_detail_a} alt="Madonna, detail crop" loading="lazy" className="reveal aspect-[4/5] w-full object-cover md:mt-32" />
          </div>
          <p className="mx-auto max-w-3xl px-5 py-20 text-center text-3xl md:text-5xl md:py-32">“<span className="font-soft text-amber">Placeholder pull-quote</span> from the director about working with WSKRS.”</p>
          <div className="grid gap-4 md:grid-cols-12 md:gap-6">
            <img src={img.madonna_detail_b} alt="Madonna, detail crop" loading="lazy" className="reveal aspect-[4/5] w-full object-cover md:col-span-5" />
            <div className="card-round reveal mx-5 flex aspect-[4/5] items-end bg-muted p-6 text-ink-soft md:col-span-7 md:mx-0 md:aspect-auto md:rounded-none">Frame placeholder — additional stills to be supplied</div>
          </div>
          <Full src={img.madonna_still} alt="Madonna, closing frame" />
        </div>

        <section className="mx-auto max-w-[1800px] px-5 py-20 text-sm md:px-10">
          <p className="text-ink-soft">Credits: Director [placeholder] · Producer [placeholder] · Post production WSKRS · Post producer Sara Abdallah</p>
        </section>

        <Link to="/" hash="work" className="group relative block h-[80svh] overflow-hidden bg-screen text-paper">
          <img src={img.matchmaker} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-1000 group-hover:scale-105" />
          <div className="relative flex h-full flex-col justify-end p-5 md:p-10">
            <span className="text-xl">Next project →</span>
            <span className="font-display text-[17vw] leading-[0.8] tracking-[-0.05em] group-hover:text-amber md:text-[12vw]">The Matchmaker</span>
          </div>
        </Link>
      </main>
      <Footer />
    </>
  );
}

