# PlotWeaver Gallery

The public gallery at [gallery.plotweaver.app](https://gallery.plotweaver.app): games, apps and agents that speak and understand Pidgin, Yorùbá, Hausa, Igbo and English, built with PlotWeaver. It also holds the page for the free PlotWeaver Voice skill. The same project answers go.plotweaver.app, where the `/l/...` short links keep working and `go.plotweaver.app/gallery` opens gallery.plotweaver.app.

The gallery keeps no database and no keys. Approved builds come from the PlotWeaver gallery service, and the submit form sends new builds straight to it. The PlotWeaver team reviews each one before it shows.

```mermaid
flowchart TD
  B["Builder"] -- "sends a build" --> S[("PlotWeaver")]
  S -- "email" --> T["PlotWeaver team"]
  T -- "approves" --> S
  S -- "approved builds" --> G["Gallery"]
  V["Visitor"] --> G
```

## What's in it

| Path | What it is |
| --- | --- |
| `/` | Every approved build: the pick of the week and the newest first, then by kind, with filters for kind and language |
| `/<name>` | One build's page, from its name, for example `/who-sabi` |
| `/submit` | The form to send a build for review |
| `/skill` | The PlotWeaver Voice skill page, with the skill's zip |
| `/l/<name>` | Short links, as redirects in `vercel.json` |

Any other address goes to [plotweaver.app](https://plotweaver.app).

## The gallery service

- `GET https://api.plotweaver.app/v1/gallery/builds` returns `{ "items": [...] }`, the approved builds. `featured` marks the pick of the week, and `picture_url` is the picture. A new approval can take about a minute to show.
- `POST https://api.plotweaver.app/v1/gallery/builds` takes form data, sent from the browser with no key and no extra headers.
  - Required: `name`, `url`, `description` (10 to 300 characters), `kind` (`game`, `app`, `agent` or `other`), `languages` (`yo`, `ha`, `ig`, `pcm`, `en` or `other`, separated by commas), `builder_name`.
  - Optional: `builder_link`, `builder_email`, `picture` (PNG, JPG, WebP or GIF, up to 5 MB).
  - `nickname` is a hidden field left empty. It catches spam bots.
  - When something is wrong, the reply's `detail` message is shown to the person.

All of this is in `src/api.ts`.

## Run it

You need Node 20 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. It reads the live gallery service, so the builds you see are the real ones.

`npm run build` checks the types and writes the site to `dist`.

## Add a short link

Add a redirect to `vercel.json`, above the `/l/:slug*` line, and open a pull request:

```json
{ "source": "/l/your-link", "destination": "https://...", "permanent": false }
```

## Changes

Open a pull request for any change. It goes live once it is approved.

## License

MIT
