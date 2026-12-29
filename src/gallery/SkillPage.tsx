import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

// The page for the PlotWeaver Voice skill: what it is, why it helps, how it
// works, how to add it to Claude, Claude Code or Codex, and prompts to start with.

const ZIP = "/gallery/plotweaver-voice-apps.zip";
const REPO = "https://github.com/plotweaver-examples/plotweaver-voice";
const SKILLS_PAGE = "https://claude.ai/customize/skills";
const KEY_URL = "https://app.plotweaver.app";

const FILES = [
  { path: "SKILL.md", what: "The steps the agent follows, from your idea to a live link" },
  { path: "references/api.md", what: "Every PlotWeaver call an app needs, with limits and errors" },
  { path: "references/voice-craft.md", what: "Making it sound right: translation, voices, numbers, listening back" },
  { path: "references/app-patterns.md", what: "App shapes that work, and what to avoid" },
  { path: "references/ship.md", what: "Putting it online and sharing it" },
  { path: "assets/nextjs/", what: "The server files from the PlotWeaver Next.js starter" },
];

const WHY = [
  {
    title: "Voices that sound Nigerian",
    text: "Out of the box, coding agents reach for voices that sound foreign in Yorùbá, Hausa, Igbo and Pidgin. The skill uses PlotWeaver voices, picks native speakers for Yorùbá, Hausa and Igbo, and lets you hear two before you choose.",
  },
  {
    title: "Speech that mixes languages",
    text: "People say \u201cẸ kú àárọ̀, I want to check my balance\u201d in one breath. PlotWeaver hears the whole sentence, so the app understands it the way it was said.",
  },
  {
    title: "The traps, already handled",
    text: "One-word translations that go wrong, prices that change when translated, a Pidgin \u201cI\u201d read out as \u201ce\u201d. The skill knows each one and works around it in the first version.",
  },
];

const FLOW = [
  { title: "You describe it", text: "Say what you want in your own words. No code, no setup first." },
  { title: "The skill loads", text: "When your request is about a voice app or agent in an African language, the agent loads the skill and follows its steps." },
  { title: "It builds from a working start", text: "The app starts from the PlotWeaver starter, so the speaking, listening and translating parts already work." },
  { title: "You add your key to one file", text: "The agent opens the file and tells you where to paste it. It never asks for the key in the chat, and your app's browser code never sees it." },
  { title: "It listens back and fixes", text: "It turns each recording back into text and compares it with the line it sent, then fixes or re-records what came back wrong and tells you which lines to listen to yourself." },
  { title: "It goes online", text: "The agent opens the app for you, puts it online, and gives you a link to share." },
];

type Surface = "claude" | "code" | "codex";
const SURFACES: { key: Surface; label: string }[] = [
  { key: "claude", label: "Claude" },
  { key: "code", label: "Claude Code" },
  { key: "codex", label: "Codex" },
];

const PROMPTS = [
  { title: "A quiz you answer out loud", text: "Make me a quiz game that asks questions out loud in Pidgin and I answer by voice." },
  { title: "Prices for people who can't read", text: "I sell foodstuff in a market. Make me an app where I type my prices and it reads them out loud in Yoruba for customers who can't read, then put it online for me." },
  { title: "A voice agent for your shop", text: "Make me a voice agent that customers can talk to in Pidgin or English to ask about my shop's opening hours, prices and delivery." },
  { title: "A podcast about your year", text: "Make me an app that turns my notes about my year into a short podcast with two hosts talking in Pidgin." },
];

export function SkillPage() {
  const [surface, setSurface] = useState<Surface>("claude");

  useEffect(() => {
    document.title = "PlotWeaver Voice: build voice apps in Nigerian languages with Claude or Codex | PlotWeaver";
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="gx-skill">
      <section className="gx-hero gx-skill-hero">
        <div className="gx-hero-text">
          <h1>Build voice apps in Nigerian languages by describing them</h1>
          <p className="gx-lede">
            PlotWeaver Voice is a free skill for Claude and Codex. Describe a game, an app or a voice agent, and the agent builds it to speak and understand Yorùbá, Hausa, Igbo, Pidgin and Nigerian English, tests how it sounds, and puts it online.
          </p>
          <div className="gx-row" style={{ marginTop: 24 }}>
            <a className="gx-btn gx-btn-lime gx-btn-big" href={ZIP} download>Download the skill</a>
            <a className="gx-btn gx-btn-big" href={REPO} target="_blank" rel="noreferrer">See it on GitHub</a>
          </div>
          <ul className="gx-skill-facts">
            <li>Free and open source</li>
            <li>Works in Claude, Claude Code and Codex</li>
            <li>No coding needed</li>
          </ul>
        </div>

        <aside className="gx-skillcard" aria-label="What the skill contains">
          <div className="gx-skillcard-head">
            <p className="gx-skillcard-name">plotweaver-voice-apps</p>
            <p className="gx-skillcard-desc">
              Build games, apps and agents that speak and understand Yorùbá, Hausa, Igbo, Nigerian Pidgin and Nigerian English. Used when someone wants a voice game, talking app, quiz, podcast, tutor or voice agent in an African language.
            </p>
          </div>
          <ul className="gx-files">
            {FILES.map((f) => (
              <li key={f.path}>
                <code>{f.path}</code>
                <span>{f.what}</span>
              </li>
            ))}
          </ul>
          <p className="gx-skillcard-foot">
            Read every file before you add it. <a href={REPO} target="_blank" rel="noreferrer">Open the code</a>
          </p>
        </aside>
      </section>

      <section className="gx-why" aria-labelledby="why">
        <h2 id="why">Why use it</h2>
        <p className="gx-lede gx-section-lede">Coding agents can build a voice app in an afternoon. Without help, the first version doesn't sound right in Nigerian languages.</p>
        <div className="gx-why-grid">
          {WHY.map((w) => (
            <article key={w.title}>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="gx-steps" aria-labelledby="how">
        <h2 id="how">How it works</h2>
        <ol className="gx-flow">
          {FLOW.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="gx-install" aria-labelledby="install">
        <h2 id="install">Add it to your agent</h2>
        <div className="gx-tabs" role="tablist" aria-label="Where you use it">
          {SURFACES.map((s) => (
            <button key={s.key} role="tab" aria-selected={surface === s.key} onClick={() => setSurface(s.key)}>{s.label}</button>
          ))}
        </div>

        {surface === "claude" && (
          <div className="gx-install-panel" role="tabpanel">
            <p>On the web or in the desktop app. Skills you add here also work in Claude Code when you sign in with the same account.</p>
            <ol>
              <li>Press <b>Download the skill</b>. Keep the file as it is; there's no need to unzip it.</li>
              <li>Open <a href={SKILLS_PAGE} target="_blank" rel="noreferrer">claude.ai/customize/skills</a>, press <b>+</b>, and choose the file.</li>
              <li>Check it's switched on, then describe what you want.</li>
            </ol>
            <p className="gx-muted">A chat on the web can write the app's files. To run it, test the voice and put it online, use Claude Code.</p>
          </div>
        )}

        {surface === "code" && (
          <div className="gx-install-panel" role="tabpanel">
            <p>Add it as a plugin. Run these in Claude Code, one after the other:</p>
            <Code text="/plugin marketplace add plotweaver-examples/plotweaver-voice" />
            <Code text="/plugin install plotweaver-voice@plotweaver" />
            <p className="gx-muted">Then describe what you want. Claude Code runs every command, opens the app in your browser and puts it online.</p>
          </div>
        )}

        {surface === "codex" && (
          <div className="gx-install-panel" role="tabpanel">
            <p>Copy the skill folder into your project, where Codex looks for skills:</p>
            <Code text="git clone https://github.com/plotweaver-examples/plotweaver-voice" />
            <Code text="mkdir -p .agents/skills" />
            <Code text="cp -r plotweaver-voice/skills/plotweaver-voice-apps .agents/skills/" />
            <p className="gx-muted">Start Codex in that project and describe what you want. You can also call it by name with <code>$plotweaver-voice-apps</code>.</p>
          </div>
        )}
      </section>

      <section className="gx-prompts" aria-labelledby="try">
        <h2 id="try">Start with one of these</h2>
        <div className="gx-prompt-grid">
          {PROMPTS.map((p) => <Prompt key={p.title} {...p} />)}
        </div>
      </section>

      <section className="gx-need" aria-labelledby="need">
        <h2 id="need">What you'll need</h2>
        <dl className="gx-facts">
          <div><dt>Claude or Codex</dt><dd>Claude Code or Codex is where your app gets built, run and put online.</dd></div>
          <div><dt>A PlotWeaver key</dt><dd>The agent tells you when. You make it at <a href={KEY_URL} target="_blank" rel="noreferrer">app.plotweaver.app</a> and paste it into one file, never into the chat.</dd></div>
          <div><dt>A Vercel account</dt><dd>Only to put what you build online. The agent opens the sign-in for you.</dd></div>
          <div><dt>No coding</dt><dd>The agent runs every command. You sign up, paste your key and press the buttons it shows you.</dd></div>
        </dl>
      </section>

      <section className="gx-cta">
        <div>
          <h2>Built something?</h2>
          <p>Put it in the gallery so other people can try it, and see what everyone else has made with PlotWeaver.</p>
        </div>
        <div className="gx-row">
          <Link className="gx-btn gx-btn-lime" to="/gallery/submit">Submit your build</Link>
          <Link className="gx-btn gx-btn-ghost" to="/gallery">See the gallery</Link>
        </div>
      </section>
    </main>
  );
}

function useCopy() {
  const [copied, setCopied] = useState(false);
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked: the text stays selectable.
    }
  }
  return { copied, copy };
}

function Code({ text }: { text: string }) {
  const { copied, copy } = useCopy();
  return (
    <div className="gx-code">
      <code>{text}</code>
      <button className="gx-btn" onClick={() => void copy(text)}>{copied ? "Copied" : "Copy"}</button>
    </div>
  );
}

function Prompt({ title, text }: { title: string; text: string }) {
  const { copied, copy } = useCopy();
  return (
    <article className="gx-prompt">
      <h3>{title}</h3>
      <p>"{text}"</p>
      <button className="gx-btn" onClick={() => void copy(text)}>{copied ? "Copied" : "Copy prompt"}</button>
    </article>
  );
}
