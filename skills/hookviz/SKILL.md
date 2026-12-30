---
name: hookviz
description: Diagnose 0-3s video retention drop-offs, render 0 ms editable Safe-Zone SVG thumbnails, pitch 4-angle Launch Packs, and schedule human-confirmed social posts via Hookviz Remote MCP or CLI.
---

# Hookviz Agent Skill

Use this skill whenever a creator or developer wants to diagnose `0:00-0:03` video retention cliffs, generate multi-angle Launch Packs, render editable Safe-Zone SVG thumbnails for TikTok/Reels/Shorts/YouTube, pre-extract local video keyframes without uploading multi-GB `.mp4` files, or draft/schedule human-confirmed social posts across 32+ platforms.

## 1. Remote Streamable HTTP MCP Connection

Connect any MCP-compatible client (Claude Code, Claude Desktop, Antigravity, Cursor, or ChatGPT / OpenAI Connectors) to the Hookviz Remote Streamable HTTP endpoint:

- **Endpoint URL:** `https://api.hookviz.com/mcp`
- **Transport:** `streamable-http`
- **Authentication:** OAuth 2.1 + PKCE (`S256`) auto-discovered via `https://api.hookviz.com/.well-known/oauth-protected-resource/mcp`. Discovery calls (`initialize`, `tools/list`, `resources/list`) succeed publicly; `tools/call` requires a verified OAuth Bearer token.

### Copy-Paste Client Config (`.mcp.json` / `.cursor/mcp.json`)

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

### Claude Code CLI Registration

```bash
claude mcp add --transport http hookviz https://api.hookviz.com/mcp
```

## 2. Available MCP Tools (7 Tools)

| Tool Name | Mode | Purpose & When to Use |
| --- | --- | --- |
| `ingest_media_from_url` | Write | Ingests a remote video URL (Google Flow, Higgsfield, Sora, Google Drive, or S3 presigned link) with SSRF validation and provenance tracking. Use first when the user provides a hosted video URL. |
| `create_quick_upload_session` | Write (UI App) | Creates a short-lived pre-authenticated direct PUT upload session with an interactive drag-and-drop widget. Use when the user has a local video file and wants browser-direct upload without hitting JSON payload limits. |
| `pitch_launch_pack` | Write (UI App) | Generates a 4-angle Launch Pack (`Curiosity Gap`, `Contrarian`, `Visual Stakes`, `Blueprint`) with 16:9 Safe-Zone thumbnail blueprints and channel voice match scoring. Use after media ingestion or with a transcript. |
| `diagnose_underperforming_post` | Read-Only (UI App) | Rescue Doctor: diagnoses CTR and retention bottlenecks (packaging CTR, `0-3s` / `0-10s` hook drop-off, mid-video pacing cliff, or payoff mismatch) and prescribes concrete A/B fixes. Use when auditing a published or underperforming video. |
| `render_thumbnail_blueprint` | Read-Only | Deterministically renders a `0 ms` editable SVG (or PNG) thumbnail from a `ThumbnailBlueprint` with TikTok, Reels, Shorts, and YouTube UI Safe-Zone overlays. Use to preview or iterate on thumbnail framing before publishing. |
| `update_pack_candidate` | Write | Applies creator copy edits or `approve` / `tweak` / `discard` decisions to a Launch Pack candidate. Use when the user refines titles, hooks, or thumbnail text before scheduling. |
| `schedule_or_draft_publish` | Destructive / Guarded | Creates a draft or schedules a social post across 32+ connected platforms. Strictly enforces a payload-bound `humanConfirmationToken` and explicit AI-generated media disclosure. |

## 3. Recommended Agent Workflows

### Workflow A: Rescue an Underperforming Video (`0:00-0:03` Retention Cliff)

1. Call `diagnose_underperforming_post` with the workspace ID, post metrics (CTR, retention curve, drop-off timestamps), and video metadata.
2. Inspect the returned bottleneck diagnosis (e.g., `0-3s` hook drop-off vs packaging CTR).
3. Call `render_thumbnail_blueprint` to generate updated Safe-Zone SVG thumbnail variants that keep faces, focal subjects, and text strictly inside TikTok/Reels/Shorts/YouTube safe margins.
4. Present the side-by-side diagnosis and A/B thumbnail recommendations to the user before making any edits.

### Workflow B: New Video to Human-Confirmed Launch Pack

1. If the user has a remote URL, call `ingest_media_from_url`. If the user wants browser upload, call `create_quick_upload_session`. If the user is working on a local multi-GB `.mp4` on disk, use the local CLI pre-extractor (Section 4) so the raw video never leaves disk.
2. Call `pitch_launch_pack` to generate 4 distinct packaging angles with Safe-Zone thumbnail blueprints.
3. Call `render_thumbnail_blueprint` on the winning angle(s) to preview exact framing.
4. Call `update_pack_candidate` when the user asks for copy tweaks or approves a candidate.
5. Before calling `schedule_or_draft_publish`, always show the exact target platform, caption, publish mode (`draft` vs `schedule`), scheduled UTC timestamp, and synthetic-media disclosure state, and obtain an explicit payload-bound `humanConfirmationToken` from the user. Never fabricate confirmation tokens or auto-schedule without explicit confirmation.

## 4. Local Pre-Extraction via Repository CLI (`@hookviz/cli`)

When working from a local checkout of `https://github.com/hookviz/hookviz` with large `.mp4` masters on disk, build `@hookviz/cli` and execute `node apps/cli/dist/cli.js` (or run via `pnpm --filter @hookviz/cli exec tsx src/cli.ts`) so multi-GB video files remain on local disk while only compact keyframes and metadata are sent to Hookviz:

```bash
# Build workspace CLI once from the repository root
pnpm --filter @hookviz/cli build

# 1. Authenticate with your Hookviz account (mandatory; no anonymous offline mode)
node apps/cli/dist/cli.js login --email you@example.com --password "<password>" --accept-terms-and-consent

# 2. Check active session & linked social channels
node apps/cli/dist/cli.js whoami
node apps/cli/dist/cli.js channels

# 3. Link any of 32+ platforms in 1 click (zero developer API keys needed)
node apps/cli/dist/cli.js connect --platform youtube

# 4. Pre-extract local keyframes on disk and generate a 4-angle Launch Pack
node apps/cli/dist/cli.js pitch --title "How We Fixed Our 0-3s Retention Cliff" --file ./raw-4k-master.mp4
```

## 5. Safety & Disclosure Rules

- **Human-in-the-loop publishing:** `schedule_or_draft_publish` is gated by a cryptographic payload-bound `humanConfirmationToken`. Default to `draft` mode when the user does not specify a schedule time.
- **AI-generated video transparency:** Always ask or verify whether the asset contains AI-generated media and ensure disclosure is explicitly confirmed when required.
- **Local media privacy:** Never upload raw multi-GB `.mp4` masters through JSON tool arguments; use `node apps/cli/dist/cli.js pitch --file ...` or `create_quick_upload_session`.
