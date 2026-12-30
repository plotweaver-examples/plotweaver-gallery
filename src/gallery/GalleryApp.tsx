import { type DragEvent, type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom";
import {
  type Build,
  type Kind,
  KINDS,
  LANGUAGES,
  LIMITS,
  PICTURE_TYPES,
  cleanUrl,
  countBuild,
  kindLabel,
  kindTitle,
  languageLabel,
  sendBuild,
  useBuilds,
} from "../api";
import { PlotWeaverLogo } from "../brand/plotweaver-brand";
import { SkillPage } from "./SkillPage";
import { Voiceprint } from "./Voiceprint";
import "./gallery.css";

// The public gallery at go.plotweaver.app/gallery. No sign-in, no database:
// builds come from PlotWeaver and new ones go to PlotWeaver for review.

const SITE = "https://go.plotweaver.app/gallery";

function useTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

function TopBar() {
  return (
    <header className="gx-top">
      <Link to="/gallery" className="gx-brand">
        <PlotWeaverLogo className="gx-logo" />
        <span className="gx-brand-name">Gallery</span>
      </Link>
      <nav className="gx-top-links">
        <Link to="/gallery/skill">Build your own</Link>
        <Link to="/gallery/submit" className="gx-btn gx-btn-ink">Submit your build</Link>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="gx-foot">
      <p>Built something with PlotWeaver? <Link to="/gallery/submit">Put it in the gallery.</Link></p>
      <p className="gx-muted">Listings are checked by the PlotWeaver team before they show here.</p>
    </footer>
  );
}

export function GalleryApp() {
  return (
    <div className="gx">
      <TopBar />
      <Routes>
        <Route path="/gallery" element={<Browse />} />
        <Route path="/gallery/submit" element={<Submit />} />
        <Route path="/gallery/skill" element={<SkillPage />} />
        <Route path="/gallery/:slug" element={<Detail />} />
        <Route path="*" element={<Browse />} />
      </Routes>
      <Footer />
    </div>
  );
}

// ---------- Browse ----------

function Browse() {
  useTitle("Gallery | Things built with PlotWeaver");
  const state = useBuilds();
  const [kind, setKind] = useState("");
  const [language, setLanguage] = useState("");
  const builds = state.status === "ready" ? state.builds : [];
  const filtering = Boolean(kind || language);
  const shown = builds.filter((b) => (!kind || b.kind === kind) && (!language || b.languages.includes(language)));
  // The pick of the week first, then the newest builds, three in all.
  const featured = useMemo(() => [...builds.filter((b) => b.featured), ...builds.filter((b) => !b.featured)].slice(0, 3), [builds]);
  // Everything not featured, by kind, so no build shows twice.
  const rest = builds.filter((b) => !featured.includes(b));
  const totals = useMemo(
    () => ({
      builds: builds.length,
      builders: new Set(builds.map((b) => b.builderName.trim().toLowerCase())).size,
      languages: new Set(builds.flatMap((b) => b.languages).filter((l) => l !== "other")).size,
    }),
    [builds],
  );
  const kindsInUse = KINDS.filter((k) => builds.some((b) => b.kind === k.code));
  const languagesInUse = LANGUAGES.filter((l) => builds.some((b) => b.languages.includes(l.code)));

  function showKind(k: string) {
    setKind(k);
    setLanguage("");
    document.getElementById("all")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main>
      <section className="gx-intro">
        <div>
          <h1>Made with PlotWeaver</h1>
          <p className="gx-lede">Games, apps and agents that speak and understand Pidgin, Yorùbá, Hausa, Igbo and English. Try what people built, then build your own.</p>
        </div>
        {totals.builds > 0 && (
          <dl className="gx-totals">
            <div><dt>Builds</dt><dd>{totals.builds}</dd></div>
            <div><dt>Builders</dt><dd>{totals.builders}</dd></div>
            <div><dt>Languages</dt><dd>{totals.languages}</dd></div>
          </dl>
        )}
      </section>

      {state.status === "loading" ? (
        <div className="gx-feature-row" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="gx-card gx-ghost" />)}</div>
      ) : state.status === "failed" ? (
        <div className="gx-empty">
          <h2>The gallery didn't load</h2>
          <p>Check your connection, then load the page again.</p>
          <button className="gx-btn gx-btn-lime" onClick={() => window.location.reload()}>Load it again</button>
        </div>
      ) : builds.length === 0 ? (
        <Empty />
      ) : (
        <>
          <section aria-labelledby="featured" className="gx-band">
            <h2 id="featured" className="gx-band-title">Featured</h2>
            <div className="gx-feature-row">{featured.map((b) => <BuildCard key={b.id || b.slug} build={b} large />)}</div>
          </section>

          <div className="gx-filters" id="all" role="toolbar" aria-label="Filter the gallery">
            <div className="gx-chips" role="group" aria-label="Kind">
              <Chip on={!kind} onClick={() => setKind("")}>Everything</Chip>
              {kindsInUse.map((k) => <Chip key={k.code} on={kind === k.code} onClick={() => setKind(kind === k.code ? "" : k.code)}>{k.title}</Chip>)}
            </div>
            <div className="gx-chips" role="group" aria-label="Language">
              {languagesInUse.map((l) => (
                <Chip key={l.code} on={language === l.code} onClick={() => setLanguage(language === l.code ? "" : l.code)} lang={l.code === "other" ? undefined : l.code}>{l.label}</Chip>
              ))}
            </div>
          </div>

          {filtering ? (
            <section className="gx-band">
              <h2 className="gx-band-title">
                {shown.length} {shown.length === 1 ? "build" : "builds"}
                {kind ? ` in ${kindTitle(kind).toLowerCase()}` : ""}
                {language ? (language === "other" ? " in another language" : ` that speak ${languageLabel(language)}`) : ""}
              </h2>
              {shown.length === 0 ? (
                <div className="gx-empty">
                  <h2>Nothing here yet</h2>
                  <p>Yours could be the first.</p>
                  <Link className="gx-btn gx-btn-lime" to="/gallery/submit">Submit your build</Link>
                </div>
              ) : (
                <div className="gx-grid">{shown.map((b) => <BuildCard key={b.id || b.slug} build={b} />)}</div>
              )}
            </section>
          ) : (
            KINDS.filter((k) => rest.some((b) => b.kind === k.code)).map((k) => {
              const items = rest.filter((b) => b.kind === k.code);
              return (
                <section key={k.code} className="gx-band" aria-labelledby={`kind-${k.code}`}>
                  <div className="gx-band-head">
                    <h2 id={`kind-${k.code}`} className="gx-band-title">{k.title}</h2>
                    {items.length > 4 && <button className="gx-link" onClick={() => showKind(k.code)}>View all {items.length}</button>}
                  </div>
                  <div className="gx-grid">{items.slice(0, 4).map((b) => <BuildCard key={b.id || b.slug} build={b} />)}</div>
                </section>
              );
            })
          )}
        </>
      )}

      <BuildYourOwn />
    </main>
  );
}

function Chip({ on, onClick, children, lang }: { on: boolean; onClick: () => void; children: ReactNode; lang?: string }) {
  return (
    <button type="button" className={`gx-chip${on ? " on" : ""}`} aria-pressed={on} onClick={onClick} lang={lang}>
      {children}
    </button>
  );
}

function Languages({ codes }: { codes: string[] }) {
  return (
    <span className="gx-langs">
      {codes.map((c) => <span key={c} lang={c === "other" ? undefined : c}>{languageLabel(c)}</span>)}
    </span>
  );
}

function Picture({ url, name, seed }: { url: string | null; name: string; seed: string }) {
  return url ? <img src={url} alt={`${name}, a picture of it in use`} loading="lazy" /> : <span className="gx-noshot"><Voiceprint seed={seed} count={28} /></span>;
}

type CardData = Pick<Build, "slug" | "name" | "description" | "kind" | "builderName" | "pictureUrl" | "featured">;

function BuildCard({ build, still, large }: { build: CardData; still?: boolean; large?: boolean }) {
  const inner = (
    <>
      <span className="gx-card-shot">
        <Picture url={build.pictureUrl} name={build.name} seed={build.slug} />
        {build.featured && <span className="gx-badges"><span className="gx-badge pick">Pick of the week</span></span>}
      </span>
      <span className="gx-card-body">
        <h3>{build.name}</h3>
        <span className="gx-tagline gx-clamp">{build.description}</span>
        <span className="gx-card-meta">
          <span className="gx-kind">{kindLabel(build.kind)}</span>
          <span className="gx-by">by {build.builderName}</span>
        </span>
      </span>
    </>
  );
  const cls = `gx-card${large ? " gx-card-large" : ""}`;
  return still ? <div className={cls}>{inner}</div> : <Link to={`/gallery/${build.slug}`} className={cls}>{inner}</Link>;
}

function Empty() {
  return (
    <div className="gx-empty">
      <h2>The first builds go here</h2>
      <p>Build a game, an app or a voice agent that talks with PlotWeaver, and it can be one of the first in the gallery.</p>
      <div className="gx-row">
        <Link className="gx-btn gx-btn-lime" to="/gallery/submit">Submit your build</Link>
        <Link className="gx-btn" to="/gallery/skill">Build one with Claude or Codex</Link>
      </div>
    </div>
  );
}

function BuildYourOwn() {
  return (
    <section className="gx-cta">
      <div>
        <h2>Want your build here?</h2>
        <p>If it uses PlotWeaver to speak or listen, submit it. Haven't built one yet? Add the free PlotWeaver skill to Claude or Codex, describe what you want, and the agent builds it with you.</p>
      </div>
      <div className="gx-row">
        <Link className="gx-btn gx-btn-lime" to="/gallery/submit">Submit your build</Link>
        <Link className="gx-btn gx-btn-ghost" to="/gallery/skill">Get the skill</Link>
      </div>
    </section>
  );
}

// ---------- Detail ----------

function Detail() {
  const { slug = "" } = useParams();
  const state = useBuilds();
  const build = state.status === "ready" ? state.builds.find((b) => b.slug === slug || b.id === slug) ?? null : undefined;
  useTitle(build ? `${build.name} | PlotWeaver Gallery` : "PlotWeaver Gallery");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // One view per build page that opens, counted by PlotWeaver.
  const buildId = build?.id ?? "";
  useEffect(() => {
    if (buildId) countBuild(buildId, "view");
  }, [buildId]);

  if (state.status === "loading") return <main className="gx-detail" aria-busy="true"><div className="gx-detail-shot gx-ghost" /></main>;
  if (!build)
    return (
      <main>
        <div className="gx-empty">
          <h2>That build isn't here</h2>
          <p>{state.status === "failed" ? "The gallery didn't load. Check your connection, then load the page again." : "It may still be waiting for review, or the link has a typo."}</p>
          <Link className="gx-btn gx-btn-lime" to="/gallery">See the gallery</Link>
        </div>
      </main>
    );

  const builds = state.status === "ready" ? state.builds : [];
  const related = [...builds.filter((b) => b !== build && b.kind === build.kind), ...builds.filter((b) => b !== build && b.kind !== build.kind)].slice(0, 3);
  const shareUrl = `https://x.com/intent/post?text=${encodeURIComponent(`${build.name}\n\nBuilt with @plotweaver`)}&url=${encodeURIComponent(`${SITE}/${build.slug}`)}`;
  const builder = build.builderLink
    ? <a href={build.builderLink} target="_blank" rel="noreferrer">{build.builderName}</a>
    : build.builderName;

  return (
    <main className="gx-detail">
      <Link to="/gallery" className="gx-back">All builds</Link>
      <header className="gx-detail-head">
        <div className="gx-detail-title">
          <span className="gx-detail-tags"><span className="gx-kind">{kindLabel(build.kind)}</span>{build.featured && <span className="gx-badge pick">Pick of the week</span>}</span>
          <h1>{build.name}</h1>
          <p className="gx-detail-by">By {builder}</p>
        </div>
        <div className="gx-row gx-detail-actions">
          <a className="gx-btn gx-btn-lime gx-btn-big" href={build.url} target="_blank" rel="noopener" onClick={() => countBuild(build.id, "try")}>Try it live</a>
        </div>
      </header>

      <div className="gx-detail-shot">
        <Picture url={build.pictureUrl} name={build.name} seed={build.slug} />
      </div>

      <div className="gx-detail-body">
        <div className="gx-desc">
          <h2>About this build</h2>
          {build.description.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
        </div>
        <dl className="gx-facts gx-detail-facts">
          <div><dt>Speaks</dt><dd><Languages codes={build.languages} /></dd></div>
          <div><dt>Built by</dt><dd>{builder}</dd></div>
          <div><dt>Share</dt><dd><a href={shareUrl} target="_blank" rel="noreferrer">Post on X</a></dd></div>
        </dl>
      </div>

      {related.length > 0 && (
        <section className="gx-more">
          <h2>Related builds</h2>
          <div className="gx-grid">{related.map((b) => <BuildCard key={b.id || b.slug} build={b} />)}</div>
        </section>
      )}
      <BuildYourOwn />
    </main>
  );
}

// ---------- Submit ----------

const EMPTY = {
  name: "",
  url: "",
  description: "",
  kind: "game" as Kind,
  languages: [] as string[],
  builderName: "",
  builderLink: "",
  builderEmail: "",
};
type Draft = typeof EMPTY;

/** The first problem with the form, in words the form can show, or null. PlotWeaver checks it again when it arrives. */
function problemWith(f: Draft): string | null {
  if (!f.name.trim()) return "Give your build a name.";
  if (!cleanUrl(f.url)) return "Add a public https link where people can try it.";
  const d = f.description.trim().length;
  if (d < LIMITS.descriptionMin) return `Say what it does in at least ${LIMITS.descriptionMin} characters.`;
  if (d > LIMITS.descriptionMax) return `Keep what it does to ${LIMITS.descriptionMax} characters.`;
  if (f.languages.length === 0) return "Pick at least one language it speaks.";
  if (!f.builderName.trim()) return "Add your name, or your team's.";
  if (f.builderLink.trim() && !cleanUrl(f.builderLink)) return "Your link must be a public https address.";
  if (f.builderEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.builderEmail.trim())) return "That email address doesn't look right.";
  return null;
}

function Submit() {
  useTitle("Submit your build | PlotWeaver Gallery");
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const trap = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = (key: "name" | "url" | "description" | "builderName" | "builderLink" | "builderEmail") => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
  const toggleLanguage = (code: string) =>
    setForm({ ...form, languages: form.languages.includes(code) ? form.languages.filter((c) => c !== code) : [...form.languages, code] });

  function pick(f: File | undefined) {
    if (!f) return;
    if (!PICTURE_TYPES.includes(f.type)) return setError("The picture must be a PNG, JPG, WebP or GIF.");
    if (f.size > LIMITS.pictureBytes) return setError("Keep the picture under 5 MB.");
    setError("");
    setFile(f);
  }
  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files[0]);
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    const problem = problemWith(form);
    if (problem) return setError(problem);
    if (!agreed) return setError("Tick the box to confirm you can share this build.");
    const data = new FormData();
    data.append("name", form.name.trim());
    data.append("url", form.url.trim());
    data.append("description", form.description.trim());
    data.append("kind", form.kind);
    data.append("languages", form.languages.join(","));
    data.append("builder_name", form.builderName.trim());
    if (form.builderLink.trim()) data.append("builder_link", form.builderLink.trim());
    if (form.builderEmail.trim()) data.append("builder_email", form.builderEmail.trim());
    if (file) data.append("picture", file, file.name);
    data.append("nickname", trap.current?.value ?? "");
    setBusy(true);
    setError("");
    try {
      await sendBuild(data);
      setDone(true);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your build couldn't be sent. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const draft: CardData = {
    slug: form.name || "your-build",
    name: form.name || "Your build's name",
    description: form.description || "What it does and who it's for.",
    kind: form.kind,
    builderName: form.builderName || "You",
    pictureUrl: preview,
    featured: false,
  };

  if (done)
    return (
      <main>
        <div className="gx-empty gx-sent">
          <Voiceprint seed={form.name} count={40} />
          <h2>Your build is in</h2>
          <p>The PlotWeaver team checks every build before it shows in the gallery. Once it's approved, it appears here with its own page you can share.</p>
          <div className="gx-row">
            <button className="gx-btn gx-btn-lime" onClick={() => navigate("/gallery")}>See the gallery</button>
            <button className="gx-btn" onClick={() => { setForm(EMPTY); setFile(null); setAgreed(false); setDone(false); }}>Submit another</button>
          </div>
        </div>
      </main>
    );

  const descLength = form.description.trim().length;

  return (
    <main className="gx-submit">
      <Link to="/gallery" className="gx-back">All builds</Link>
      <header className="gx-submit-head">
        <h1>Submit your build</h1>
        <p className="gx-lede">Built something that speaks or listens with PlotWeaver? A polished app, a weekend game or an open-source demo all count. The PlotWeaver team checks every build before it shows in the gallery.</p>
        <ul className="gx-checklist" aria-label="Before you submit">
          <li>The link opens the build itself, with no sign-in needed to try it.</li>
          <li>It uses PlotWeaver to speak, listen or translate.</li>
          <li>The picture shows it in use, not a logo or a blank screen.</li>
        </ul>
      </header>
      <div className="gx-submit-grid">
        <form onSubmit={send} className="gx-form" noValidate>
          <fieldset>
            <legend>About the build</legend>
            <Field label="Name" hint={`${form.name.length}/${LIMITS.name}`}>
              <input value={form.name} onChange={set("name")} maxLength={LIMITS.name} required placeholder="Who Sabi" />
              <small className="gx-help">Short, and about what it does. Leave out the tools it was built with.</small>
            </Field>
            <Field label="Link to try it">
              <input type="url" value={form.url} onChange={set("url")} required placeholder="https://" inputMode="url" />
            </Field>
            <Field label="What it does" hint={`${descLength}/${LIMITS.descriptionMax}`}>
              <textarea value={form.description} onChange={set("description")} maxLength={LIMITS.descriptionMax} rows={4} required placeholder="Who it's for and what PlotWeaver's voice does in it." />
            </Field>
            <div className="gx-field">
              <span>Kind</span>
              <div className="gx-chips">{KINDS.map((k) => <Chip key={k.code} on={form.kind === k.code} onClick={() => setForm({ ...form, kind: k.code })}>{k.label}</Chip>)}</div>
            </div>
            <div className="gx-field">
              <span>Languages it speaks</span>
              <div className="gx-chips">{LANGUAGES.map((l) => <Chip key={l.code} lang={l.code === "other" ? undefined : l.code} on={form.languages.includes(l.code)} onClick={() => toggleLanguage(l.code)}>{l.label}</Chip>)}</div>
            </div>
          </fieldset>
          <fieldset>
            <legend>Picture <small className="gx-muted">Optional</small></legend>
            <div className="gx-field">
              <button
                type="button"
                className={`gx-drop${dragging ? " over" : ""}${preview ? " has" : ""}`}
                onClick={() => input.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                aria-label={preview ? "Change the picture" : "Choose a picture"}
              >
                {preview ? <img src={preview} alt="Your picture" /> : <span>Drop an image here, or choose one<small>PNG, JPG, WebP or GIF, up to 5 MB. 1200 by 630 fits best, like a link preview image.</small></span>}
              </button>
              <input ref={input} type="file" accept={PICTURE_TYPES.join(",")} hidden onChange={(e) => pick(e.target.files?.[0])} />
            </div>
          </fieldset>
          <fieldset>
            <legend>About you</legend>
            <div className="gx-two">
              <Field label="Your name, or your team's"><input value={form.builderName} onChange={set("builderName")} maxLength={LIMITS.builderName} required autoComplete="name" /></Field>
              <Field label="Your link" hint="Optional"><input type="url" value={form.builderLink} onChange={set("builderLink")} placeholder="https://x.com/you" inputMode="url" /></Field>
            </div>
            <Field label="Email" hint="Optional, never shown">
              <input type="email" value={form.builderEmail} onChange={set("builderEmail")} autoComplete="email" />
              <small className="gx-help">Only to reach you about your listing.</small>
            </Field>
          </fieldset>
          {/* Left empty by people. Spam bots fill it, and PlotWeaver drops what they send. */}
          <div className="gx-trap" aria-hidden="true">
            <label>Nickname <input ref={trap} name="nickname" type="text" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
          </div>
          <label className="gx-agree">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>This is my build, or I have permission to share it, and PlotWeaver can show it in the gallery.</span>
          </label>
          {error && <p className="gx-error" role="alert">{error}</p>}
          <button className="gx-btn gx-btn-lime gx-btn-big" disabled={busy}>{busy ? "Sending…" : "Submit for review"}</button>
        </form>
        <aside className="gx-preview" aria-label="How your listing will look">
          <span className="gx-preview-label">How it will look in the gallery</span>
          <BuildCard build={draft} still />
        </aside>
      </div>
    </main>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="gx-field">
      <span>{label}{hint && <small>{hint}</small>}</span>
      {children}
    </label>
  );
}
