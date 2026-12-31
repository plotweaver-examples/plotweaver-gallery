import type { Build } from "./api";

// What "Post on X" writes for a build. X counts every link as 23 characters,
// and letters like ẹ and ọ as two.

export const X_LIMIT = 280;
const LINK = 24; // the link, and the space X puts before it
const CREDIT = "Built with @plotweaverapp";

// PlotWeaver's own builds have posts of their own. Anything else gets one made from its description.
const POSTS: Record<string, string> = {
  "who-sabi":
    "Who knows the most in your family? Who Sabi reads every question out loud in Pidgin, Yorùbá, Hausa, Igbo or English, so even grandma can play. Get everybody together and settle it once and for all.",
  "smartest-african":
    "Which country really knows Africa best? Smartest African matches you with a stranger for five questions, read out in your language, and every right answer counts for your country. Come and defend yours.",
  "year-in-pidgin":
    "Imagine two podcast hosts gisting about your year in Pidgin. Tell Year in Pidgin what happened to you, and it writes the script and records the whole episode for you to share.",
  verbatim:
    "What happens in court when the interpreter gets it wrong? Verbatim keeps every word in the language it was said and shows you what the interpreter left out, added or changed.",
  "drug-check":
    "Are you sure that drug is original? Take a photo of the pack, and Drug Check tells you out loud if the NAFDAC number really belongs to it, in English, Pidgin, Yorùbá, Hausa or Igbo.",
  "talk-am":
    "I'm done typing. With Talk Am, you hold a key and talk in English, Pidgin, Yorùbá, Hausa or Igbo, and your words appear in whatever app you're using on your computer.",
  "owa-classic":
    "Do you think you can drive a danfo in Lagos? In Owa! Classic, passengers tell you where they're going in Yorùbá, Igbo, Hausa, Pidgin or English, and you have to catch it by ear and pick the right lane.",
  "ase-rise-of-the-legends":
    "This game listens to you. In ÀṢẸ: Rise of the Legends, you travel across nine towns of ancient Yorùbáland as a Yorùbá legend, and when you shout Iná!, you breathe fire.",
};

/** A post's length the way X counts it. */
export function xLength(text: string): number {
  let n = 0;
  for (const ch of text.normalize("NFC")) {
    const c = ch.codePointAt(0)!;
    n += c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247) ? 1 : 2;
  }
  return n;
}

/** As many whole sentences of the description as fit. */
function opening(description: string, room: number): string {
  const sentences = description.replace(/\s+/g, " ").trim().match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?]+|$)/g) ?? [];
  let text = "";
  for (const s of sentences) {
    if (xLength(text + s) > room) break;
    text += s;
  }
  return text.trim();
}

export function shareText(build: Pick<Build, "slug" | "name" | "description" | "kind">): string {
  const own = POSTS[build.slug];
  if (own) return `${own}\n\n${CREDIT}`;
  const verb = build.kind === "game" ? "play" : build.kind === "agent" ? "talk to" : "try";
  const first = `You need to ${verb} ${build.name}${/[.!?]$/.test(build.name) ? "" : "."}`;
  const room = X_LIMIT - LINK - xLength(`${first} \n\n${CREDIT}`);
  const about = opening(build.description, room);
  return `${first}${about ? ` ${about}` : ""}\n\n${CREDIT}`;
}
