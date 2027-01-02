# Hookviz

<!-- Human-edited launch video embed will be placed here -->

**Preview a finished cut on your device. Draft titles, opening lines and thumbnail text with Hookviz Cloud.**

Local Studio is the browser companion for your Hookviz workspace. Use a camera export, an edited cut or an AI-generated video. Playback is local and optional. Drafts are based on the details you type.

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-com.hookviz%2Fhookviz-0A66C2.svg)](server.json)
[![Glama MCP Server](https://img.shields.io/badge/Glama-MCP_Server-10B981.svg)](https://glama.ai/mcp/servers/hookviz/hookviz)
[![Glama Remote Connector](https://img.shields.io/badge/Glama-Remote_Connector-059669.svg)](https://glama.ai/mcp/connectors/com.hookviz/hookviz)
[![Funding Manifest](https://img.shields.io/badge/funding.json-v1.1.1-F59E0B.svg)](funding.json)

---

## Why Creators & AI Filmmakers Use Hookviz

- **Local playback:** Preview a browser-supported video and scrub through the opening without uploading the file.
- **Automated Post-Video Packaging (`0:00-0:03` Hook + Safe-Zone Art):** Score your opening `0-3s` frames and generate 4 tested title angles (`Curiosity Gap`, `Contrarian`, `Visual Stakes`, `Blueprint`), `0 ms` editable SVG thumbnails with YouTube `16:9` and TikTok/Reels/Shorts `9:16` UI Safe-Zone masks, chapters, tags, and synthetic-media compliance labels.
- **1-Click Automated Publishing Across 32+ Platforms:** Connect YouTube, TikTok, Instagram, X, LinkedIn, Facebook, Threads, Bluesky, and 24+ additional destinations in 1 click with zero developer app keys, gated by human-confirmed publishing tokens.
- **Live Post-Upload Retention Analytics & Rescues:** Ask *"How is my latest upload doing?"* or *"Rescue my stalled video"* directly from ChatGPT, Claude, Gemini, Cursor, or Web to pinpoint exact `0:00-0:03` and `0:14` drop-offs and ship A/B metadata rescues without opening 10 analytics tabs.

---

## Quickstart (Local Studio)

Sign in to Hookviz Cloud with Google or email. Both methods require agreement to the terms, privacy policy and necessary data collection. AI training is optional. The email form starts unchecked. Google uses the workspace setting. Review the current setting and turn it off in Studio.

### Option A: Docker Compose (`http://localhost:3000`)

```bash
git clone https://github.com/hookviz/hookviz.git
cd hookviz
docker compose up
```

Open **`http://localhost:3000`**. Docker uses the hosted services by default. After sign-in, choose a video if you want to preview it, then enter a working title. Connecting a channel is optional. Availability depends on the configured providers and your plan.

### Option B: Monorepo Source Development (`http://localhost:3100`)

```bash
git clone https://github.com/hookviz/hookviz.git
cd hookviz
cp pnpm-workspace.standalone.yaml pnpm-workspace.yaml
pnpm install
pnpm dev
```

Open **`http://localhost:3100`**. Source development expects an API on port 4000 and a web app on port 3000. To use hosted services instead, replace the last command with `HOOKVIZ_CLOUD_API_URL=https://api.hookviz.com HOOKVIZ_CLOUD_WEB_URL=https://hookviz.com pnpm dev`.

### Local CLI Companion (`@hookviz/cli`)

Use Git, Node.js 22.12+ and pnpm. From a fresh public checkout, complete the workspace setup in Option B through `pnpm install`. Run these commands from the checkout root.

```bash
pnpm --filter @hookviz/cli... build
node apps/cli/dist/cli.js --help
node apps/cli/dist/cli.js login --help
```

Replace the email below. The hosted service creates an account for a new email. Use the last flag only if you accept the terms and necessary data collection. Type your password at the hidden prompt. AI training is optional and off by default. Add `--ai-opt-in` only if you want to allow it.

```bash
node apps/cli/dist/cli.js login --api-url https://api.hookviz.com --email you@example.com --accept-terms-and-consent
node apps/cli/dist/cli.js whoami
```

The CLI saves a session in `~/.config/hookviz/session.json`. Without `--api-url`, login uses the saved service, then `HOOKVIZ_CLOUD_API_URL`, then `http://localhost:4000`. Sign in again to change services. For automation, pipe one line from a secret manager to `login --password-stdin` with email and consent, or use `login --token-stdin` with an existing Hookviz session. Keep passwords, tokens and private connection links out of logs and chat.

#### Request four drafts

```bash
node apps/cli/dist/cli.js pitch --title "Desk lamp" --transcript "Watch the light move."
```

Cloud saves the drafts and returns JSON. Each successful request uses your plan allowance. Cloud receives the title, optional transcript, a synthetic media disclosure (false by default) and the CLI as the source. Add `--synthetic` for AI-generated media. The CLI does not infer this from names or headers.

Optionally add `--file ./cut.mp4` to include the declared duration from a supported MP4 or MOV up to four hours. The CLI reads container metadata with bounded reads. It sends no path, media bytes, frames or audio. It cannot evaluate the actual footage. If the duration is missing, omit the file to request drafts with text alone.

#### Link a channel

```bash
node apps/cli/dist/cli.js channels
node apps/cli/dist/cli.js connect --platform youtube
```

Choose an ID from `connectablePlatforms` within your plan limit. Open the private link, finish authorization and run `channels` again to check the account. Linking does not publish a post.

---

## Remote Streamable HTTP MCP & Agent Setup

Automate your entire post-video pipeline directly from chat. Hookviz ships a production **Remote Streamable HTTP MCP server** at **`https://api.hookviz.com/mcp`** with OAuth 2.1 + PKCE (`S256`) auto-discovery (`/.well-known/oauth-protected-resource/mcp`) and public `initialize` / `tools/list` inspection.

Once connected, prompt your agent naturally:
- *"Package `./final-cut-4k.mp4` for YouTube 16:9 and TikTok 9:16 with safe-zone thumbnails and AI-media disclosure."*
- *"How is my latest upload doing? Diagnose any 0:00-0:03 retention drop-off and rescue my stalled video."*

### One-Command Plugin & MCP Install

Install Hookviz directly in your agent client using the repository's native plugin manifests (`gemini-extension.json`, `.claude-plugin/plugin.json`, `plugin.json`, `mcp_config.json`, and `.mcp.json`):

- **Claude Code:**
  ```bash
  claude mcp add --transport http hookviz https://api.hookviz.com/mcp
  ```
  Or load the full plugin bundle (skill + remote MCP) from a checkout:
  ```bash
  claude --plugin-dir /path/to/hookviz
  ```
- **Gemini CLI:**
  ```bash
  gemini extensions install https://github.com/hookviz/hookviz
  ```
- **Antigravity:**
  Install this repository directly as a native plugin bundle (`plugin.json`, `mcp_config.json`, `skills/hookviz/SKILL.md`, and `assets/logo.svg`):
  ```bash
  agy plugin install https://github.com/hookviz/hookviz
  ```
- **Cursor:**
  Add `https://api.hookviz.com/mcp` to `.cursor/mcp.json` (see snippet below).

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
| Request text drafts from the terminal | Yes (authenticated CLI) | Varies by product | Varies by product |
| Live *"How is my latest upload doing?"* `0:00-0:03` retention rescue | Yes (Rescue Doctor + 1-click A/B fixes) | No | No |
| `0 ms` editable Safe-Zone thumbnails (`16:9` & `9:16` masks) | Yes (TikTok, Reels, Shorts, YouTube) | No (static image upload only) | Basic auto-frame grabs |
| Preview a finished cut on your device | Yes (Local Studio) | Varies by product | Varies by product |
| 1-click 32+ platform social publishing (human-confirmed, zero API keys) | Yes (with AI-compliance label checks) | Yes (manual queue / OAuth) | Limited direct posting |
| Open-source Apache-2.0 local studio & CLI | Yes (`github.com/hookviz/hookviz`) | Buffer: No / Postiz: AGPL-3.0 | No (closed source) |

---

## Local Studio architecture

Local Studio serves the interface on your machine. The browser reads a selected video for playback. The file, filename, duration and frames stay on your device. Removing the preview or signing out releases the local file reference.

Sign-in, consent and channel connections use Hookviz Cloud. Creating drafts sends the working title, optional opening line and AI disclosure with your workspace and request identifiers. Cloud saves the results. Template drafts may use a different topic. Connecting a channel does not publish anything.

```mermaid
flowchart LR
  subgraph Local["Your device"]
    Raw["Video file"] --> Preview["Browser playback"]
    Form["Title, opening line and AI disclosure"]
  end
  Form -->|Create four drafts| Cloud["Hookviz Cloud"]
  Cloud --> Cards["Titles, opening lines and thumbnail text"]
```

---

## Open-Source Governance, Grants & Maintainer

- **Maintainer:** Ansh Upadhyay ([@byanshupadhyay](https://github.com/byanshupadhyay))
- **License:** [Apache-2.0](LICENSE)
- **Community & Contributions:** See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)
- **Registry & Discovery Manifests:** [`server.json`](server.json) (Official MCP Registry `com.hookviz/hookviz`), [`gemini-extension.json`](gemini-extension.json) (Gemini CLI), [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json) (Claude Code), [`plugin.json`](plugin.json) (Antigravity), and [`glama.json`](glama.json) ([Glama MCP Server](https://glama.ai/mcp/servers/hookviz/hookviz) and [Glama Remote Connector](https://glama.ai/mcp/connectors/com.hookviz/hookviz))
- **Funding & Ecosystem Grants:** Compliant with [`funding.json`](funding.json) (`fundingjson.org` v1.1.1) and [`.github/FUNDING.yml`](.github/FUNDING.yml) for Zerodha **FLOSS/fund**, **FOSS United India**, and [GitHub Sponsors](https://github.com/sponsors/byanshupadhyay).

If Hookviz saves you hours after every render and helps your videos clear the `0:00-0:03` retention cliff, please **star [`github.com/hookviz/hookviz`](https://github.com/hookviz/hookviz)** to support open-source creator automation.
