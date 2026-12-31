import { useEffect, useState } from "react";

// The gallery keeps no data of its own. Approved builds come from PlotWeaver,
// and the submit form sends new builds straight to PlotWeaver for review.
export const BUILDS_URL = "https://api.plotweaver.app/v1/gallery/builds";

export const KINDS = [
  { code: "game", label: "Game", title: "Games" },
  { code: "app", label: "App", title: "Apps" },
  { code: "agent", label: "Agent", title: "Agents" },
  { code: "other", label: "Other", title: "Other builds" },
] as const;
export type Kind = (typeof KINDS)[number]["code"];

export const LANGUAGES = [
  { code: "pcm", label: "Pidgin" },
  { code: "yo", label: "Yorùbá" },
  { code: "ha", label: "Hausa" },
  { code: "ig", label: "Igbo" },
  { code: "en", label: "English" },
  { code: "other", label: "Another language" },
] as const;

export const LIMITS = { name: 60, descriptionMin: 10, descriptionMax: 300, builderName: 60, pictureBytes: 5 * 1024 * 1024 } as const;
export const PICTURE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export type Build = {
  id: string;
  slug: string;
  name: string;
  url: string;
  description: string;
  kind: Kind;
  languages: string[];
  builderName: string;
  builderLink: string | null;
  pictureUrl: string | null;
  featured: boolean;
  approvedAt: number;
};

export function kindLabel(code: string): string {
  return KINDS.find((k) => k.code === code)?.label ?? "Other";
}
export function kindTitle(code: string): string {
  return KINDS.find((k) => k.code === code)?.title ?? "Other builds";
}
export function languageLabel(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.label ?? code;
}

/** A build's address in the gallery, from its name: "ÀṢẸ: Rise of the Legends" becomes "ase-rise-of-the-legends". */
export function slugFor(name: string): string {
  return (
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "build"
  );
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** Turns the service's items into builds. The oldest build with a name keeps the plain address. */
export function toBuilds(items: unknown[]): Build[] {
  const builds = items
    .filter((i): i is Record<string, unknown> => typeof i === "object" && i !== null)
    .map((i) => {
      const kind = text(i.kind).toLowerCase();
      return {
        id: text(i.id),
        slug: "",
        name: text(i.name),
        url: text(i.url),
        description: text(i.description),
        kind: (KINDS.some((k) => k.code === kind) ? kind : "other") as Kind,
        languages: Array.isArray(i.languages) ? i.languages.filter((l): l is string => typeof l === "string") : [],
        builderName: text(i.builder_name),
        builderLink: text(i.builder_link) || null,
        pictureUrl: text(i.picture_url) || null,
        featured: i.featured === true,
        approvedAt: Date.parse(text(i.approved_at)) || 0,
      };
    })
    .filter((b) => b.name && b.url);
  const taken = new Set<string>();
  for (const b of [...builds].sort((x, y) => x.approvedAt - y.approvedAt)) {
    const base = slugFor(b.name);
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    taken.add(slug);
    b.slug = slug;
  }
  // Newest first.
  return builds.sort((x, y) => y.approvedAt - x.approvedAt);
}

let loading: Promise<Build[]> | null = null;

export function loadBuilds(): Promise<Build[]> {
  loading ??= fetch(BUILDS_URL, { headers: { Accept: "application/json" } })
    .then(async (res) => {
      if (!res.ok) throw new Error(`The gallery couldn't load (${res.status}).`);
      const body = (await res.json()) as { items?: unknown[] };
      return toBuilds(Array.isArray(body.items) ? body.items : []);
    })
    .catch((err: unknown) => {
      loading = null; // so the next visit tries again
      throw err;
    });
  return loading;
}

export type BuildsState = { status: "loading" } | { status: "ready"; builds: Build[] } | { status: "failed" };

export function useBuilds(): BuildsState {
  const [state, setState] = useState<BuildsState>({ status: "loading" });
  useEffect(() => {
    let live = true;
    loadBuilds().then(
      (builds) => live && setState({ status: "ready", builds }),
      () => live && setState({ status: "failed" }),
    );
    return () => {
      live = false;
    };
  }, []);
  return state;
}

/** The service's own words when it refuses a build, or a plain fallback. */
async function refusal(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { detail?: unknown };
    const d = body.detail;
    if (typeof d === "string" && d.trim()) return d;
    if (Array.isArray(d)) {
      const words = d.map((x) => (typeof x === "object" && x && "msg" in x ? String((x as { msg: unknown }).msg) : String(x))).filter(Boolean);
      if (words.length) return words.join(" ");
    }
  } catch {
    // Not JSON: use the fallback.
  }
  if (res.status === 429) return "Too many builds sent from here. Wait a few minutes and try again.";
  return "Your build couldn't be sent. Try again.";
}

/** Sends a build for review. Form data, straight from the browser, with no key and no extra headers. */
export async function sendBuild(form: FormData): Promise<void> {
  let res: Response;
  try {
    res = await fetch(BUILDS_URL, { method: "POST", body: form });
  } catch {
    throw new Error("Your build couldn't be sent. Check your connection and try again.");
  }
  if (!res.ok) throw new Error(await refusal(res));
}

/**
 * Counts a view of a build's page, or a press of "Try it live". PlotWeaver
 * counts each person once a day per build. No key, no cookies, no body.
 */
export function countBuild(id: string, what: "view" | "try"): void {
  if (!id) return;
  try {
    navigator.sendBeacon(`${BUILDS_URL}/${encodeURIComponent(id)}/${what}`);
  } catch {
    // A blocked beacon only means one count is missed.
  }
}

/** Counts a press of "Download the skill", the same way: each person once a day, no cookies, no body. */
export function countSkillDownload(skill: string): void {
  try {
    navigator.sendBeacon(`${BUILDS_URL.replace(/builds$/, "skills")}/${encodeURIComponent(skill)}/download`);
  } catch {
    // A blocked beacon only means one count is missed.
  }
}

/** A public https address, or null. */
export function cleanUrl(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || !url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}
