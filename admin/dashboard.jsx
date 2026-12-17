import archive from "../src/components/wskrs/archive.json";
import {
  groups as websiteGroups,
  examples,
  labels,
  safeLink,
} from "../src/components/wskrs/settings";
import { History } from "lucide-react";
import { Releases } from "./Releases.jsx";
import { checkpoint } from "./releases.mjs";
import { Workspace, Picture } from "./Workspace";
import { writeDraft, upload } from "./cloud.mjs";
import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Clapperboard,
  Film,
  Layers,
  Users,
  Handshake,
  Trophy,
  Info,
  Images,
  Mail,
  Palette,
  Search,
  Settings,
  PanelLeft,
  Plus,
  ArrowUpRight,
  ArrowRight,
  PenLine,
  X,
  GripVertical,
  ChevronRight,
  Eye,
  ArrowUp,
  ArrowDown,
  Monitor,
  Smartphone,
  Menu,
  FilePenLine,
  Globe,
  Undo2,
  Upload,
} from "lucide-react";
import { projects, films, PHONE, EMAIL } from "../src/components/wskrs/data";
import { Website } from "./Website";
import {
  team,
  services,
  collaborators,
  portfolioFor,
  profileSlug,
} from "../src/components/wskrs/catalog";

const work = "Projects",
  featured = "Featured films",
  home = "Overview";
const groups = [
  [
    "Workspace",
    [
      [home, LayoutDashboard],
      ["Media library", Images],
      ["Versions", History],
    ],
  ],
  [
    "Website",
    [
      ["Homepage", LayoutDashboard],
      ["Navigation", Menu],
      ["Website text", PenLine],
      [featured, Clapperboard],
      [work, Film],
      ["Film gallery", Images],
      ["Services", Layers],
      ["Team", Users],
      ["Collaborations", Handshake],
      ["Partner gallery", Images],
      ["Sound credits", Film],
      ["Awards", Trophy],
      ["Festival logos", Trophy],
      ["Studio news", Globe],
      ["About studio", Info],
      ["Contact", Mail],
    ],
  ],
  [
    "Configuration",
    [
      ["Appearance", Palette],
      ["SEO", Globe],
      ["Settings", Settings],
    ],
  ],
];
const initial = {
  ...websiteGroups,
  "Website text": labels.map((title) => ({ title, value: title.trim() })),
  "Film gallery": projects.flatMap((p) =>
    (p.stills ?? []).map((image, i) => ({
      usage: "Gallery",
      slug: p.slug,
      title: p.title + " · " + (i + 1),
      image,
    })),
  ),
  "Festival logos": archive.festivals.map((f) => ({ title: f.name, image: f.image })),
  "Studio news": archive.posts.map(({ caption, image, url }) => ({
    title: caption.slice(0, 45),
    caption,
    image,
    url,
  })),
  [work]: projects.map(
    ({
      slug,
      title,
      image,
      format,
      year,
      intro,
      credits,
      contribution,
      imdb,
      trailer,
      poster,
    }) => ({
      imdb: imdb || "",
      trailer: trailer || "",
      framing: poster ? "Contain" : "Cover",
      title,
      slug,
      image,
      format,
      year,
      intro,
      credits,
      contribution,
      selected: { "east-of-noon": "1", "lift-like-a-girl": "2", madonna: "3" }[slug] || "",
    }),
  ),
  [featured]: films.map(({ slug, director }) => ({ slug, director })),
  Services: services.map(([title, file, description]) => ({
    title,
    description,
    snippet: examples.get(title) || "",
    image: "/assets/wskrs/services/" + file + ".png",
  })),
  Team: team.map(({ name, role, bio, photo, founder, summary }) => ({
    title: name,
    role,
    bio,
    image: photo || "",
    founder: founder ? "Yes" : "No",
    summary,
    portfolio: "",
  })),
  Collaborations: collaborators.map(({ name, role, bio, credit }, i) => ({
    gallery: ["Color", "Editing", "Sound"][i],
    title: name,
    role,
    bio,
    credit,
  })),
  Awards: films.map(({ slug, distinction, festival, status }) => ({
    title: distinction,
    slug,
    festival,
    status,
  })),
  "About studio": [
    {
      title: "Everything after “Cut.”",
      image: "/assets/wskrs/stills/noon-stage.jpg",
      description: archive.about,
    },
  ],
  Contact: [
    {
      location: "Cairo, Egypt",
      email: EMAIL,
      phone: PHONE,
      careers: "",
      instagram: "https://www.instagram.com/wskrsstudio/",
      agency: "https://threekg.com",
    },
  ],
  Appearance: [
    {
      accent: "#fbb03c",
      red: "#c1282e",
      background: "#070707",
      screen: "#090909",
      paper: "#fafafa",
      text: "#f5f5f5",
      scrollDistance: "95",
      hero: "Yes",
      footer: "Yes",
      upcoming: "Yes",
      motion: "Full",
      displayFont: "Teko",
      bodyFont: "Arial",
      image: "/assets/wskrs/logo-white.webp",
    },
  ],
  SEO: [
    {
      title: "WSKRS — Cairo in the Cutting Room",
      workTitle: "Work — WSKRS",
      workDescription: "Films finished by WSKRS in Cairo.",
      contactTitle: "Contact — WSKRS",
      contactDescription: "Start a project with WSKRS in Cairo.",
      image: "",
      description:
        "WSKRS is a Cairo post-production studio shaping films from first assembly to final frame.",
    },
  ],
};
const repeatable = [
  "Homepage",
  work,
  featured,
  "Services",
  "Awards",
  "Team",
  "Collaborations",
  "Navigation",
  "Film gallery",
  "Festival logos",
  "Studio news",
  "Sound credits",
  "Partner gallery",
];
const optional = [
  "Film gallery",
  "Festival logos",
  "Studio news",
  "Partner gallery",
  "Sound credits",
  "Navigation",
];
const linkFields = ["url", "instagram", "agency", "imdb", "trailer"];
const colors = ["red", "accent", "background", "paper", "screen", "text"];
const guidance = {
  Homepage:
    "Drag sections to reorder them. Edit a section to rename or hide it. Add an entry for a new section with text, an image and a link.",
  Appearance:
    "Change the logo, colors, fonts, motion and visibility of the header, coming soon and footer. Preview both screen sizes before publishing.",
  Navigation:
    "Primary links appear in the header. Menu links appear in the chapter menus. Use a path like /work or an HTTPS address.",
  "Website text":
    "Find a phrase by its original wording. Changing its value updates every place that uses that phrase.",
  "Film gallery":
    "Choose the film and image placement. Drag gallery frames into order. Work card, Featured film and Next film override the film’s main image.",
  "Studio news":
    "Add an image, caption and link for each story. The title identifies it here. Stories are curated manually.",
  "Partner gallery":
    "Group images by collaboration type. Rearrange the rows to change the order of the samples.",
  Services:
    "Edit each card’s name, description, snippet and image. Upload a GIF to replace its animation.",
  Team: "The summary appears on the card. The biography and selected projects appear on the portfolio page.",
  Contact:
    "Set the enquiry address, optional careers address, phone number, location and social links.",
  SEO: "Edit the homepage, work and contact page metadata and browser icon. Film and team pages use their own titles and descriptions.",
};
const key = "wskrs-admin-phase1";
const art = (src) => window.art[src] || src;
function changed(row, original) {
  return !original || Object.keys(row).some((k) => row[k] !== original[k]);
}
// Fill missing controls in legacy drafts and history without changing saved values.
function upgrade(content) {
  return Object.fromEntries(
    Object.entries(initial).map(([section, defaults]) => {
      const rows =
        section === "Website text"
          ? defaults.map(
              (item) => content?.[section]?.find((saved) => saved.title === item.title) ?? item,
            )
          : (content?.[section] ?? defaults);
      return [
        section,
        rows.map((row) => {
          const seed = ["About studio", "Contact", "SEO", "Appearance"].includes(section)
            ? defaults[0]
            : defaults.find((item) =>
                item.slug ? item.slug === row.slug : item.title === row.title,
              );
          return Object.fromEntries(
            Object.keys(defaults[0]).map((k) => [k, row[k] ?? seed?.[k] ?? ""]),
          );
        }),
      ];
    }),
  );
}
function read() {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function App({ session }) {
  const [history, record] = useState(() => {
    if (session) return session.history ?? [];
    try {
      return JSON.parse(localStorage.getItem(key))?._versions ?? [];
    } catch {
      return [];
    }
  });
  const [snapshot, inspect] = useState(null);
  const revision = useRef(session?.revision ?? (history[0]?.revision ?? 0) + 1),
    lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState(null);
  const uploaded = useRef(null);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setThumbnail(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const [thumbnail, setThumbnail] = useState("");

  const [data, setData] = useState(() => upgrade(session?.content ?? read())),
    [page, setPage] = useState(home),
    [collapsed, collapse] = useState(false),
    [mobile, open] = useState(false),
    [query, search] = useState(""),
    [edit, setEdit] = useState(null),
    [preview, show] = useState(false),
    [phone, resize] = useState(false),
    [message, tell] = useState("");
  const drag = useRef(),
    dialog = useRef(),
    input = useRef();
  useEffect(() => {
    if (edit || preview) dialog.current.showModal();
    else dialog.current.close();
  }, [!!edit, preview]);
  useEffect(() => {
    function shortcut(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        input.current.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  async function save(next, target, label) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    tell("");
    try {
      const versions = checkpoint(
        history,
        data,
        revision.current,
        label || target?.section || page,
      );
      if (session) {
        if (target && file) {
          if (uploaded.current?.file !== file)
            uploaded.current = { file, image: await upload(session.client, file, session.user.id) };
          const image = uploaded.current.image;
          next[target.section][target.i] = { ...target.row, image };
        }
        revision.current = await writeDraft(
          session.client,
          { ...next, _versions: versions },
          revision.current,
        );
      } else {
        if (
          (JSON.parse(localStorage.getItem(key))?._versions?.[0]?.revision ?? 0) + 1 !==
          revision.current
        )
          throw Error("Reload to see edits made in another tab.");
        localStorage.setItem(key, JSON.stringify({ ...next, _versions: versions }));
        revision.current++;
      }
      record(versions);
      setData(next);
      setEdit(null);
      uploaded.current = null;
      setFile(null);
    } catch (error) {
      tell(
        session || error.message.startsWith("Reload")
          ? error.message
          : "Browser storage is full or unavailable. Try a smaller image.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function go(p) {
    search("");
    setPage(p);
    open(false);
    window.scrollTo(0, 0);
  }
  function project(row) {
    return data.Projects.find((p) => p.slug === row.slug);
  }
  function resolve(section, r) {
    return section === featured ? { ...project(r), ...r } : { ...r, title: r.title || section };
  }
  function start(section, i) {
    const template = initial[section][0];
    const row = Object.fromEntries(
      Object.keys(template).map((k) => [k, data[section][i]?.[k] ?? ""]),
    );
    tell("");
    uploaded.current = null;
    setFile(null);
    if (section === "Team" && !row.summary)
      row.summary = team.find((m) => m.name === row.title)?.summary || "";
    if (section === "Film gallery" && !row.usage) row.usage = "Gallery";
    if (section === "Homepage" && !row.id) {
      row.id = "custom-" + crypto.randomUUID();
      row.visible = "Yes";
    }
    setEdit({ section, i, row: { ...row } });
  }
  function update(k, v) {
    setEdit((prev) => prev && { ...prev, row: { ...prev.row, [k]: v } });
  }
  function submit(e) {
    e.preventDefault();
    const { section, i, row } = edit;
    for (const k of linkFields)
      if (row[k] && safeLink(row[k]) === "#")
        return tell("Use an HTTPS address or a site path starting with /.");
    if (
      [
        "Projects",
        "Film gallery",
        "Partner gallery",
        "Studio news",
        "Festival logos",
        "Services",
        "Appearance",
      ].includes(section) &&
      !row.image &&
      !file
    )
      return tell("Choose an image before saving.");
    const list = [...data[section]];
    if (
      section === "Film gallery" &&
      row.usage !== "Gallery" &&
      list.some((item, j) => i !== j && item.slug === row.slug && item.usage === row.usage)
    )
      return tell("That film already has this artwork. Edit the existing entry first.");
    if (
      section === work &&
      row.selected &&
      list.some((p, j) => j !== i && p.selected === row.selected)
    )
      return tell("Clear the other film’s position first.");
    if (section === work) {
      if (!row.title.trim()) return tell("Enter a project title.");
      if (!row.slug) row.slug = crypto.randomUUID();
    }
    if (section === featured && list.some((f, j) => j !== i && f.slug === row.slug))
      return tell("That film is already featured.");
    if (
      section === "Team" &&
      (!profileSlug(row.title) ||
        list.some((p, j) => j !== i && profileSlug(p.title) === profileSlug(row.title)))
    )
      return tell("Choose a unique team member name.");
    list[i] = row;
    save({ ...data, [section]: list }, edit);
  }
  function removeRow(section, i) {
    const item = data[section][i];
    if (
      section === work &&
      [...data[featured], ...data.Awards, ...data["Film gallery"]].some((r) => r.slug === item.slug)
    )
      return tell("Remove the film from featured films, awards and galleries first.");
    if (!confirm("Remove this entry from the draft? You can restore it in Versions.")) return;
    const next = { ...data, [section]: data[section].filter((_, index) => index !== i) };
    if (section === work)
      next.Team = data.Team.map((m) => ({
        ...m,
        portfolio: m.portfolio
          ? m.portfolio
              .split(",")
              .filter((slug) => slug !== item.slug)
              .join(",") || "-"
          : "",
      }));
    save(next, null, "Removed " + section + " entry");
  }
  function move(s, i, j) {
    const list = [...data[s]];
    if (j < 0 || j >= list.length || i === j) return;
    list.splice(j, 0, list.splice(i, 1)[0]);
    save({ ...data, [s]: list });
  }
  const all = Object.entries(data).flatMap(([s, list]) =>
    list.map((r, i) => ({ s, i, r: resolve(s, r) })),
  );
  const media = all.filter(({ r, s }) => r.image && s !== featured);
  const matches = all.filter(({ r }) =>
    Object.values(r).some(
      (v) =>
        typeof v === "string" &&
        !v.startsWith("data:") &&
        v.toLowerCase().includes(query.toLowerCase()),
    ),
  );
  const overview = page === home && !query;
  const current = overview ? work : page;
  const list = query ? matches : all.filter((x) => x.s === current);
  const canAdd = repeatable.includes(current);
  const close = () => {
    show(false);
    inspect(null);
    setEdit(null);
    tell("");
  };
  const cards = data[featured].map((f, i) => {
    const r = project(f);
    return (
      <article key={f.slug}>
        <Picture src={r.image} />
        <small>0{i + 1}</small>
        {!preview && (
          <button aria-label={"Edit " + r.title + " feature"} onClick={() => start(featured, i)}>
            <PenLine />
          </button>
        )}
        <div>
          <h3>{r.title}</h3>
          {r.format} <span>·</span> {r.year} <span>·</span> {f.director}
        </div>
      </article>
    );
  });
  return (
    <div className={"app " + (collapsed ? "compact " : "") + (mobile ? "open" : "")}>
      {mobile && (
        <button aria-label="Close navigation" className="scrim" onClick={() => open(false)} />
      )}
      <aside>
        <div className="logo">
          <img alt="WSKRS" src={art("/assets/wskrs/logo-colored.webp")} />
          <button aria-label="Collapse navigation" onClick={() => collapse(!collapsed)}>
            <PanelLeft />
          </button>
        </div>
        {groups.map(([label, items]) => (
          <section key={label}>
            <small>{label}</small>
            {items.map(([p, Icon]) => (
              <button
                key={p}
                title={p}
                className={p === page && !query ? "active" : ""}
                onClick={() => go(p)}
              >
                <Icon />
                <span>{p}</span>
              </button>
            ))}
          </section>
        ))}
        <footer>
          <b>W</b>
          <div>
            WSKRS Studio<em>{session ? "Private workspace" : "Local workspace"}</em>
          </div>
        </footer>
      </aside>
      <main inert={busy}>
        <header>
          <button className="hamb" aria-label="Open navigation" onClick={() => open(true)}>
            <Menu />
          </button>
          <div className="crumb">
            Studio <ChevronRight /> <strong>{page}</strong>
          </div>
          <label className="search">
            <Search />
            <input
              ref={input}
              type="search"
              aria-label="Search content"
              placeholder="Search content"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <kbd>Ctrl K</kbd>
          </label>
          <button className="outline" onClick={() => show(true)}>
            <Eye />
            Preview
          </button>
          {session && (
            <button className="gold" onClick={() => go("Versions")}>
              <Upload />
              Publish
            </button>
          )}
        </header>
        <div className="content">
          {message && !edit && <p role="alert">{message}</p>}
          {busy && !edit && <p role="status">Saving…</p>}
          <div className="line">
            <h1>{query ? "Search results" : page}</h1>
            {!query && canAdd && (
              <button className="gold" onClick={() => start(current, data[current].length)}>
                <Plus />
                {current === work ? "Add project" : "Add entry"}
              </button>
            )}
          </div>
          {!query && guidance[page] && <p className="section-help">{guidance[page]}</p>}
          {overview && (
            <>
              <div className="counts">
                {[
                  [work, Film, "Projects"],
                  [featured, Clapperboard, "Featured films"],
                  ["Team", Users, "Team members"],
                  ["Awards", Trophy, "Awards & selections"],
                ].map(([s, Icon, label]) => (
                  <button key={s} onClick={() => go(s)}>
                    <Icon />
                    <span>
                      {label}
                      <b>{String(data[s].length).padStart(2, "0")}</b>
                    </span>
                    <ArrowUpRight />
                  </button>
                ))}
              </div>
              <div className="line">
                <h2>Featured films</h2>
                <button className="link" onClick={() => go(featured)}>
                  Manage <ArrowRight />
                </button>
              </div>
              <div className="cards">{cards}</div>
              <div className="line">
                <h2>Projects</h2>
                <button className="link" onClick={() => go(work)}>
                  View all <ArrowRight />
                </button>
              </div>
            </>
          )}
          {!query && page === "Versions" ? (
            <Releases
              data={data}
              session={session}
              revision={revision.current}
              history={history}
              onPreview={(version) => {
                inspect(version);
                show(true);
              }}
              onRestore={(v) => save(upgrade(v.content), null, "Restored revision " + v.revision)}
            />
          ) : !query && page === "Settings" ? (
            <section className="box">
              {session ? (
                <>
                  <h2>Shared studio draft</h2>
                  <p>{session.user.email}</p>
                  <p>
                    Revision {revision.current} · Edits are private to the studio. Reload to see
                    other editors’ changes.
                  </p>
                  <button className="outline" onClick={session.logout}>
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <h2>Local drafts</h2>
                  <p>
                    Edits stay in this browser. This prototype has no publishing or account access.
                  </p>
                  <button
                    className="outline"
                    onClick={() => {
                      if (confirm("Restore the original content as a new draft revision?"))
                        save(initial);
                    }}
                  >
                    <Undo2 />
                    Reset drafts
                  </button>
                </>
              )}
            </section>
          ) : !query && page === "Media library" ? (
            <div className="media">
              {media.map(({ s, r, i }) => (
                <button key={s + i} onClick={() => start(s, i)}>
                  <Picture src={r.image} />
                  {r.title}
                </button>
              ))}
            </div>
          ) : (
            <div className="table">
              <div className="row labels">
                <span>{query ? "Title" : current === work ? "Project" : "Name"}</span>
                <span>{query ? "Section" : current === work ? "Format" : "Details"}</span>
                <span>{current === work ? "Year" : ""}</span>
                <span>Draft</span>
                <span />
              </div>
              {list.slice(0, overview ? 4 : undefined).map(({ s, r, i }) => {
                const order = !query && !overview && current !== "Website text" && list.length > 1;
                return (
                  <div
                    className="row"
                    key={s + i}
                    draggable={order}
                    onDragStart={() => (drag.current = i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (order && drag.current != null) move(s, drag.current, i);
                    }}
                    onDragEnd={() => (drag.current = null)}
                  >
                    <button className="name" onClick={() => start(s, i)}>
                      {order && <GripVertical />}
                      {r.image && <Picture src={r.image} />}
                      {r.title}
                    </button>
                    <span>
                      {query
                        ? s
                        : r.usage ||
                          r.format ||
                          r.role ||
                          r.festival ||
                          r.email ||
                          r.description ||
                          r.value ||
                          r.visible ||
                          r.url ||
                          r.gallery ||
                          r.placement}
                    </span>
                    <span>{r.year}</span>
                    <span>
                      {changed(data[s][i], initial[s][i]) ? (
                        <em className="changed">Edited</em>
                      ) : (
                        "—"
                      )}
                    </span>
                    <div>
                      {order && (
                        <>
                          <button
                            aria-label="Move up"
                            disabled={!i}
                            onClick={() => move(s, i, i - 1)}
                          >
                            <ArrowUp />
                          </button>
                          <button
                            aria-label="Move down"
                            disabled={i === list.length - 1}
                            onClick={() => move(s, i, i + 1)}
                          >
                            <ArrowDown />
                          </button>
                        </>
                      )}
                      <button aria-label={"Edit " + r.title} onClick={() => start(s, i)}>
                        <PenLine />
                      </button>
                    </div>
                  </div>
                );
              })}
              {!list.length && <p>No matching content.</p>}
            </div>
          )}
        </div>
      </main>
      <dialog
        ref={dialog}
        className={preview ? "wide" : ""}
        onCancel={(e) => (busy ? e.preventDefault() : close)}
      >
        <div className="line">
          <h2>
            {preview
              ? snapshot
                ? "Revision " + snapshot.revision
                : "Website preview"
              : edit?.section}
          </h2>
          {preview && (
            <button onClick={() => resize(!phone)}>
              {phone ? <Monitor /> : <Smartphone />}
              {phone ? "Desktop" : "Mobile"}
            </button>
          )}
          <button aria-label="Close" disabled={busy} onClick={close}>
            <X />
          </button>
        </div>
        {preview && (
          <Website
            data={snapshot ? upgrade(snapshot.content) : data}
            session={session}
            phone={phone}
          />
        )}
        {edit && (
          <form onSubmit={submit}>
            <fieldset disabled={busy} style={{ border: 0, padding: 0, minWidth: 0 }}>
              {Object.entries(edit.row).map(([k, v]) =>
                k === "portfolio" ? (
                  <details key={k} className="portfolio-picker">
                    <summary>
                      Portfolio projects ({portfolioFor(edit.row.title, v, data.Projects).length})
                    </summary>
                    <button type="button" onClick={() => update(k, "")}>
                      Use film credits automatically
                    </button>
                    {data.Projects.map((project) => {
                      const selected = portfolioFor(edit.row.title, v, data.Projects).map(
                        (f) => f.slug,
                      );
                      return (
                        <label key={project.slug}>
                          <input
                            type="checkbox"
                            checked={selected.includes(project.slug)}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...selected, project.slug]
                                : selected.filter((slug) => slug !== project.slug);
                              update(k, next.join(",") || "-");
                            }}
                          />
                          {project.title}
                        </label>
                      );
                    })}
                  </details>
                ) : (edit.section === "Homepage" &&
                    !edit.row.id.startsWith("custom-") &&
                    !["title", "visible"].includes(k)) ||
                  k === "id" ||
                  (k === "slug" && edit.section === work) ? null : (
                  <label key={k}>
                    {k === "selected"
                      ? "Selected work position (blank to hide)"
                      : k === "slug"
                        ? "Film"
                        : k === "title" && ["Team", "Collaborations"].includes(edit.section)
                          ? "Name"
                          : {
                              scrollDistance: "Scroll distance per card (45–180%)",
                              hero: "Show featured films",
                              upcoming: "Show coming soon",
                              footer: "Show footer",
                              careers: "Careers email (optional)",
                              displayFont: "Heading font",
                              bodyFont: "Body font",
                              framing: "Film cover fit",
                              agency: "Footer credit link",
                              instagram: "Instagram link",
                              imdb: "IMDb URL",
                              trailer: "Trailer URL",
                              snippet: "Card snippet",
                            }[k] || (k === "image" && edit.section === "SEO" ? "Browser icon" : k)}
                    {k === "image" ? (
                      <>
                        <select
                          aria-label="Reuse media"
                          value=""
                          onChange={(e) => {
                            setFile(null);
                            update(k, e.target.value);
                          }}
                        >
                          <option value="" disabled>
                            Reuse an existing image
                          </option>
                          {media.map(({ s, r, i }) => (
                            <option key={s + i} value={r.image}>
                              {s} · {r.title}
                            </option>
                          ))}
                        </select>
                        {(v || file) && (
                          <button
                            type="button"
                            onClick={() => {
                              setFile(null);
                              update(k, "");
                            }}
                          >
                            Clear image
                          </button>
                        )}
                        {file ? (
                          <img src={thumbnail} alt="Upload preview" />
                        ) : (
                          v && <Picture src={v} />
                        )}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (!file) return;
                            if (session) {
                              setFile(file);
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = () => update(k, reader.result);
                            reader.readAsDataURL(file);
                          }}
                        />
                      </>
                    ) : [
                        "usage",
                        "hero",
                        "footer",
                        "upcoming",
                        "motion",
                        "displayFont",
                        "bodyFont",
                        "gallery",
                        "founder",
                        "visible",
                        "placement",
                        "framing",
                      ].includes(k) ? (
                      <select required value={v} onChange={(e) => update(k, e.target.value)}>
                        <option value="">Choose</option>
                        {(k === "usage"
                          ? ["Gallery", "Work card", "Featured film", "Next film"]
                          : k === "motion"
                            ? ["Full", "Reduced"]
                            : ["displayFont", "bodyFont"].includes(k)
                              ? ["Teko", "Arial", "Georgia", "Impact", "System"]
                              : k === "placement"
                                ? ["Primary", "Menu"]
                                : k === "framing"
                                  ? ["Cover", "Contain"]
                                  : k === "gallery"
                                    ? edit.section === "Partner gallery"
                                      ? ["Color", "Editing", "Sound"]
                                      : ["Color", "Editing", "Sound", "None"]
                                    : ["Yes", "No"]
                        ).map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    ) : k === "slug" ? (
                      <select required value={v} onChange={(e) => update(k, e.target.value)}>
                        <option value="">Choose film</option>
                        {data.Projects.map((p) => (
                          <option key={p.slug} value={p.slug}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    ) : ["intro", "description", "bio", "credits", "caption", "value"].includes(
                        k,
                      ) ? (
                      <textarea value={v} onChange={(e) => update(k, e.target.value)} />
                    ) : (
                      <input
                        readOnly={edit.section === "Website text" && k === "title"}
                        required={
                          ["title", "value"].includes(k) ||
                          (k === "url" && edit.section !== "Homepage")
                        }
                        maxLength={k === "summary" ? 95 : undefined}
                        min={k === "scrollDistance" ? 45 : k === "selected" ? 1 : undefined}
                        max={k === "scrollDistance" ? 180 : undefined}
                        type={
                          ["selected", "scrollDistance"].includes(k)
                            ? "number"
                            : ["careers", "email"].includes(k)
                              ? "email"
                              : colors.includes(k)
                                ? "color"
                                : "text"
                        }
                        value={v}
                        onChange={(e) => update(k, e.target.value)}
                      />
                    )}
                  </label>
                ),
              )}
              <p>
                {message ||
                  (session
                    ? "Save to the private draft. The live site stays unchanged."
                    : "Drafts are saved only in this browser.")}
              </p>
              <div className="line">
                <button type="button" disabled={busy} onClick={close}>
                  Cancel
                </button>
                {(edit.section !== "Homepage" || edit.row.id.startsWith("custom-")) &&
                  repeatable.includes(edit.section) &&
                  edit.i < data[edit.section].length &&
                  (data[edit.section].length > 1 || optional.includes(edit.section)) && (
                    <button
                      type="button"
                      className="outline"
                      onClick={() => removeRow(edit.section, edit.i)}
                    >
                      Remove entry
                    </button>
                  )}
                <button className="gold">
                  <FilePenLine />
                  {busy ? "Saving…" : "Save draft"}
                </button>
              </div>
            </fieldset>
          </form>
        )}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  window.studioConfig.demo ? (
    <App />
  ) : (
    <Workspace initial={initial}>{(session) => <App session={session} />}</Workspace>
  ),
);
