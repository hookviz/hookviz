# Hookviz

<!-- Human-edited launch video embed will be placed here -->

**Fix the `0:00-0:03` retention cliff before your video dies.**

Hookviz aligns second-by-second retention drops against your opening frames, renders `0 ms` editable SVG thumbnails with TikTok, Instagram Reels, YouTube Shorts, and YouTube UI Safe-Zone masks, keeps multi-GB `.mp4` masters on your local disk, and links 32+ social platforms in 1 click with zero developer API keys to configure.

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-com.hookviz%2Fhookviz-0A66C2.svg)](server.json)
[![Glama Verified](https://img.shields.io/badge/Glama-glama.json-10B981.svg)](glama.json)
[![Funding Manifest](https://img.shields.io/badge/funding.json-v1.1.1-F59E0B.svg)](funding.json)

---

## 3-Line Quickstart (Local Studio)

Run the open-source Hookviz Local Studio on your machine so multi-GB `.mp4` files stay on your disk while compact keyframes sync to your Hookviz workspace:

```bash
git clone https://github.com/hookviz/hookviz.git
cd hookviz
docker compose up
```

Open **`http://localhost:3000`**, sign in or create a free Hookviz account, and connect YouTube, TikTok, Instagram, X, Facebook, LinkedIn, and 26+ additional platforms in 1 click.

### Local CLI Companion

The CLI source lives in [`apps/cli`](apps/cli). Build it from a local checkout to pre-extract keyframes and generate Launch Packs from a video folder.

```bash
cp pnpm-workspace.standalone.yaml pnpm-workspace.yaml
pnpm install
pnpm build
node apps/cli/dist/cli.js --help
```

---

## Remote Streamable HTTP MCP & Agent Setup

Hookviz ships a production **Remote Streamable HTTP MCP server** at **`https://api.hookviz.com/mcp`** with OAuth 2.1 + PKCE (`S256`) auto-discovery (`/.well-known/oauth-protected-resource/mcp`) and public `initialize` / `tools/list` inspection.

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

Using Claude Code, Antigravity, Cursor, or `awesome-llm-apps`? Install the repository's ready-to-run skill at [`skills/hookviz/SKILL.md`](skills/hookviz/SKILL.md) to give your coding or creator agent full workflows across all 7 Hookviz MCP tools:

1. `ingest_media_from_url` (SSRF-guarded remote video ingest + 4-layer provenance)
2. `create_quick_upload_session` (pre-authenticated direct PUT dropzone for large media)
3. `pitch_launch_pack` (4-angle Launch Pitch: Curiosity Gap, Contrarian Proof, Visual Stakes, Direct Blueprint)
4. `diagnose_underperforming_post` (Rescue Doctor for `0-3s` hook drop-offs, CTR bottlenecks, and pacing cliffs)
5. `render_thumbnail_blueprint` (`0 ms` deterministic editable SVG Safe-Zone thumbnail rendering)
6. `update_pack_candidate` (creator edits + approve/tweak/kill workflow)
7. `schedule_or_draft_publish` (human-confirmed 32-platform draft/schedule publishing with AIGC disclosure checks)

---

## How Hookviz Compares

| Capability | Hookviz | Social Schedulers (Buffer / Postiz) | AI Auto-Clippers (OpusClip) |
| --- | --- | --- | --- |
| `0:00-0:03` frame-aligned retention cliff diagnosis | Yes (Rescue Doctor + A/B fixes) | No | No |
| `0 ms` editable SVG thumbnails with platform Safe-Zone masks | Yes (TikTok, Reels, Shorts, YouTube) | No (static image upload only) | Basic auto-frame grabs |
| Multi-GB `.mp4` stays on local disk (local keyframe extraction) | Yes (Local Studio & `@hookviz/cli`) | No (full video upload required) | No (full cloud upload required) |
| 1-click 32+ platform OAuth publishing (human-confirmed) | Yes (zero developer app setup) | Yes (manual queue / OAuth) | Limited direct posting |
| Remote Streamable HTTP MCP + runnable Agent Skill | Yes (`https://api.hookviz.com/mcp`) | Limited / third-party wrappers | No |
| Open-source Apache-2.0 local studio & CLI | Yes (`github.com/hookviz/hookviz`) | Buffer: No / Postiz: AGPL-3.0 | No (closed source) |

---

## Architecture

Multi-GB `.mp4` masters never leave your local disk. Local Studio and `@hookviz/cli` extract compact keyframes and metadata locally, then communicate over authenticated HTTPS / Streamable HTTP MCP with the Hookviz Engine for retention diagnosis, Safe-Zone SVG packaging, and 1-click Managed OAuth publishing:

```mermaid
flowchart LR
  subgraph Local["Local Machine (localhost:3000 & @hookviz/cli)"]
    Raw["Multi-GB .mp4 Master (Stays on Local Disk)"]
    Extractor["Local Keyframe & Mono Audio Pre-Extractor"]
    Raw --> Extractor
  end

  subgraph Engine["Authenticated Hookviz Engine (api.hookviz.com /mcp)"]
    Rescue["0-3s Retention Rescue Doctor & 4-Angle Launch Pack"]
    Svg["0 ms Editable Safe-Zone SVG Renderer"]
    OAuth["1-Click Managed OAuth Broker (Human-Confirmed)"]
  end

  subgraph Destinations["32+ Connected Creator Platforms"]
    YT["YouTube & Shorts"]
    TT["TikTok"]
    IG["Instagram Reels"]
    More["X, LinkedIn, Facebook & 26+ More"]
  end

  Extractor -->|"Compact Keyframes + Metadata (HTTPS / OAuth 2.1)"| Rescue
  Rescue --> Svg
  Svg --> OAuth
  OAuth --> YT
  OAuth --> TT
  OAuth --> IG
  OAuth --> More
```

---

## Open-Source Governance, Grants & Maintainer

- **Maintainer:** Ansh Upadhyay ([@byanshupadhyay](https://github.com/byanshupadhyay))
- **License:** [Apache-2.0](LICENSE)
- **Community:** Read the [contribution guide](CONTRIBUTING.md), [start a discussion](https://github.com/hookviz/hookviz/discussions), or [report a reproducible issue](https://github.com/hookviz/hookviz/issues/new/choose).
- **Registry & Discovery Manifests:** [`server.json`](server.json) (Official MCP Registry `com.hookviz/hookviz`) and [`glama.json`](glama.json) (Glama.ai)
- **Funding & Ecosystem Grants:** Compliant with [`funding.json`](funding.json) (`fundingjson.org` v1.1.1) for Zerodha **FLOSS/fund**, **FOSS United India**, and [GitHub Sponsors](https://github.com/sponsors/byanshupadhyay).

If Hookviz helps your videos survive the `0:00-0:03` retention cliff, please **star [`github.com/hookviz/hookviz`](https://github.com/hookviz/hookviz)** to support open-source creator tooling.
