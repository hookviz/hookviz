# Hookviz

<!-- Human-edited launch video embed will be placed here -->

**You shoot or generate the video. Your AI agent automates 100% of everything after, from Chat, CLI, MCP, Local Studio, or Web.**

Built for **Influencers, YouTubers, Content Creators, and AI Video Makers** exporting finished cuts from Google Flow/Veo, OpenAI Sora, Higgsfield, Kling, ComfyUI, CapCut, DaVinci Resolve, or Camera. Hookviz ingests your finished video locally without uploading multi-GB `4K .mp4` masters, scores the `0:00-0:03` (`0-3s`) retention hook, automates 4-angle titles, `0 ms` editable Safe-Zone SVG thumbnails, captions, chapters, and AI-compliance labels, publishes across 32+ platforms in 1 click without developer API keys, and answers *"How is my latest upload doing?"* or *"Rescue my stalled video"* with live retention analytics.

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-com.hookviz%2Fhookviz-0A66C2.svg)](server.json)
[![Glama manifest](https://img.shields.io/badge/Glama-glama.json-10B981.svg)](glama.json)
[![Funding Manifest](https://img.shields.io/badge/funding.json-v1.1.1-F59E0B.svg)](funding.json)

---

## Why Creators & AI Filmmakers Use Hookviz

- **Keep Multi-GB `4K .mp4` Masters on Local Disk:** Pre-extract compact keyframes and container metadata on your machine via Local Studio or `@hookviz/cli` instead of waiting on multi-gigabyte cloud uploads.
- **Automated Post-Video Packaging (`0:00-0:03` Hook + Safe-Zone Art):** Score your opening `0-3s` frames and generate 4 tested title angles (`Curiosity Gap`, `Contrarian`, `Visual Stakes`, `Blueprint`), `0 ms` editable SVG thumbnails with YouTube `16:9` and TikTok/Reels/Shorts `9:16` UI Safe-Zone masks, chapters, tags, and synthetic-media compliance labels.
- **1-Click Automated Publishing Across 32+ Platforms:** Connect YouTube, TikTok, Instagram, X, LinkedIn, Facebook, Threads, Bluesky, and 24+ additional destinations in 1 click with zero developer app keys, gated by human-confirmed publishing tokens.
- **Live Post-Upload Retention Analytics & Rescues:** Ask *"How is my latest upload doing?"* or *"Rescue my stalled video"* directly from ChatGPT, Claude, Gemini, Cursor, CLI, or Web to pinpoint exact `0:00-0:03` and `0:14` drop-offs and ship A/B metadata rescues without opening 10 analytics tabs.

---

## Quickstart (Local Studio)

Run the open-source Hookviz Local Studio (featuring **Director**, your interactive 3D AI producer companion) on your machine so multi-GB `4K .mp4` files stay on local disk while compact keyframes sync to your Hookviz agent workspace.

### Option A: Docker Compose (`http://localhost:3000`)

```bash
git clone https://github.com/hookviz/hookviz.git
cd hookviz
docker compose up
```

Open **`http://localhost:3000`**, continue with Google or sign in with your free Hookviz account, and connect YouTube, TikTok, Instagram, X, Facebook, LinkedIn, and 26+ additional platforms in 1 click.

### Option B: Monorepo Source Development (`http://localhost:3100`)

```bash
git clone https://github.com/hookviz/hookviz.git
cd hookviz
cp pnpm-workspace.standalone.yaml pnpm-workspace.yaml
pnpm install
pnpm dev
```

When running from source via `pnpm dev`, Local Studio listens on **`http://localhost:3100`**.

### Local CLI Companion (`@hookviz/cli`)

Prefer automating post-video launches from the terminal or shell scripts? Build the repository packages once and run the compiled `@hookviz/cli` binary (`node apps/cli/dist/cli.js`), or run directly from TypeScript source during development:

```bash
# Build workspace packages once, then execute the compiled CLI binary:
pnpm build
node apps/cli/dist/cli.js login --email you@example.com --password "<password>" --accept-terms-and-consent
node apps/cli/dist/cli.js connect --platform youtube
node apps/cli/dist/cli.js pitch --title "Why 91% of Sora and Veo Cuts Lose Viewers at Second 3" --file ./raw-4k-master.mp4

# Or run directly via pnpm during local development:
pnpm --filter @hookviz/cli exec tsx src/cli.ts whoami
```

---

## Remote Streamable HTTP MCP & Agent Setup

Automate your entire post-video pipeline directly from chat. Hookviz ships a production **Remote Streamable HTTP MCP server** at **`https://api.hookviz.com/mcp`** with OAuth 2.1 + PKCE (`S256`) auto-discovery (`/.well-known/oauth-protected-resource/mcp`) and public `initialize` / `tools/list` inspection.

Once connected, prompt your agent naturally:
- *"Package `./final-cut-4k.mp4` for YouTube 16:9 and TikTok 9:16 with safe-zone thumbnails and AI-media disclosure."*
- *"How is my latest upload doing? Diagnose any 0:00-0:03 retention drop-off and rescue my stalled video."*

### Claude Code / Claude Desktop

Add Hookviz in Claude Code with one command:

```bash
claude mcp add --transport http hookviz https://api.hookviz.com/mcp
```

Or drop into `.mcp.json` / `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "hookviz": {
      "type": "http",
      "url": "https://api.hookviz.com/mcp"
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "hookviz": {
      "type": "http",
      "url": "https://api.hookviz.com/mcp"
    }
  }
}
```

### ChatGPT / OpenAI Connectors

Register a Remote MCP Connector with:

- **MCP Server URL:** `https://api.hookviz.com/mcp`
- **Transport:** Streamable HTTP
- **Auth:** OAuth 2.1 (`PKCE S256` with Dynamic Client Registration via `/.well-known/oauth-authorization-server`)

### Runnable Agent Skill (`skills/hookviz/SKILL.md`)

Using Claude Code, Antigravity, Cursor, or `awesome-llm-apps`? Install the repository's ready-to-run skill at [`skills/hookviz/SKILL.md`](skills/hookviz/SKILL.md) to give your creator or coding agent end-to-end post-video automation workflows across all 7 Hookviz MCP tools:

1. `ingest_media_from_url` (SSRF-guarded remote video ingest + provenance metadata for Flow/Veo, Sora, Higgsfield, Kling, or S3/Drive exports)
2. `create_quick_upload_session` (pre-authenticated direct PUT dropzone for finished cuts)
3. `pitch_launch_pack` (4-angle Launch Pack: Curiosity Gap, Contrarian, Visual Stakes, Blueprint + captions, chapters, and hook scores)
4. `diagnose_underperforming_post` (Live Retention Rescue Doctor answering *"How is my latest upload doing?"* across `0-3s` hook cliffs, CTR bottlenecks, and mid-video pacing drops)
5. `render_thumbnail_blueprint` (`0 ms` deterministic editable SVG Safe-Zone thumbnail rendering for `16:9` and `9:16`)
6. `update_pack_candidate` (creator copy edits + approve/tweak/discard workflow)
7. `schedule_or_draft_publish` (human-confirmed 32-platform draft/schedule publishing with AI-generated video compliance checks)

---

## How Hookviz Compares

| Capability | Hookviz | Social Schedulers (Buffer / Postiz) | AI Auto-Clippers (OpusClip) |
| --- | --- | --- | --- |
| 100% end-to-end post-video agent automation (Chat, CLI, MCP, Web) | Yes (`https://api.hookviz.com/mcp` + `@hookviz/cli`) | Limited / manual queue setup | No |
| Live *"How is my latest upload doing?"* `0:00-0:03` retention rescue | Yes (Rescue Doctor + 1-click A/B fixes) | No | No |
| `0 ms` editable Safe-Zone thumbnails (`16:9` & `9:16` masks) | Yes (TikTok, Reels, Shorts, YouTube) | No (static image upload only) | Basic auto-frame grabs |
| Multi-GB `4K .mp4` stays on local disk (local keyframe extraction) | Yes (Local Studio & `@hookviz/cli`) | No (full video upload required) | No (full cloud upload required) |
| 1-click 32+ platform social publishing (human-confirmed, zero API keys) | Yes (with AI-compliance label checks) | Yes (manual queue / OAuth) | Limited direct posting |
| Open-source Apache-2.0 local studio & CLI | Yes (`github.com/hookviz/hookviz`) | Buffer: No / Postiz: AGPL-3.0 | No (closed source) |

---

## Architecture

Multi-GB `4K .mp4` masters never leave your local disk. Local Studio (`localhost:3000` via Docker or `localhost:3100` via `pnpm dev`) and `@hookviz/cli` pre-extract compact keyframes and container metadata locally, then coordinate over authenticated HTTPS and Streamable HTTP MCP with your Hookviz agent workspace for packaging, Safe-Zone thumbnail rendering, 32-platform publishing, and live post-upload retention rescues:

```mermaid
flowchart LR
  subgraph Creators["Finished Cut (Camera, DaVinci, CapCut, Veo, Sora, Kling)"]
    Raw["Multi-GB 4K .mp4 Master (Stays on Local Disk)"]
    Extractor["Local Studio (:3000 / :3100) & @hookviz/cli Pre-Extractor"]
    Raw --> Extractor
  end

  subgraph Agent["Hookviz Post-Video Agent Engine (api.hookviz.com/mcp)"]
    Pack["0-3s Hook Score & 4-Angle Titles / Chapters / AI Labels"]
    Svg["0 ms Safe-Zone Thumbnail Renderer (16:9 & 9:16)"]
    Publish["1-Click 32-Platform Broker (Human-Confirmed)"]
    Rescue["Live Retention Analytics & Rescue Doctor"]
  end

  subgraph Destinations["32+ Connected Creator Platforms"]
    YT["YouTube & Shorts"]
    TT["TikTok"]
    IG["Instagram Reels"]
    More["X, LinkedIn, Facebook & 26+ More"]
  end

  Extractor -->|"Compact Keyframes + Metadata (HTTPS / OAuth 2.1)"| Pack
  Pack --> Svg
  Svg --> Publish
  Publish --> YT
  Publish --> TT
  Publish --> IG
  Publish --> More
  YT -.->|"How is my latest upload doing?"| Rescue
  Rescue -.->|"1-Click Title & Thumbnail Rescue"| Svg
```

---

## Open-Source Governance, Grants & Maintainer

- **Maintainer:** Ansh Upadhyay ([@byanshupadhyay](https://github.com/byanshupadhyay))
- **License:** [Apache-2.0](LICENSE)
- **Community & Contributions:** See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)
- **Registry & Discovery Manifests:** [`server.json`](server.json) (Official MCP Registry `com.hookviz/hookviz`) and [`glama.json`](glama.json) (Glama.ai)
- **Funding & Ecosystem Grants:** Compliant with [`funding.json`](funding.json) (`fundingjson.org` v1.1.1) and [`.github/FUNDING.yml`](.github/FUNDING.yml) for Zerodha **FLOSS/fund**, **FOSS United India**, and [GitHub Sponsors](https://github.com/sponsors/byanshupadhyay).

If Hookviz saves you hours after every render and helps your videos clear the `0:00-0:03` retention cliff, please **star [`github.com/hookviz/hookviz`](https://github.com/hookviz/hookviz)** to support open-source creator automation.
