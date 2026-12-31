---
name: hookviz
description: Diagnose 0-3s video retention drop-offs, render 0 ms editable Safe-Zone SVG thumbnails, pitch 4-angle Launch Packs, and schedule human-confirmed social posts via Hookviz Remote MCP or CLI.
---

# Hookviz Post-Video Automation Agent Skill

**You shoot or generate the video. Your AI agent automates 100% of everything after, from Chat, CLI, MCP, Local Studio, or Web.**

Use this skill whenever an **Influencer, YouTuber, Content Creator, or AI Video Maker** (exporting finished cuts from Google Flow/Veo, OpenAI Sora, Higgsfield, Kling, ComfyUI, CapCut, DaVinci Resolve, Premiere, Final Cut, or Camera) wants to automate everything after the render finishes:
- Pre-extracting local `4K .mp4` keyframes on disk without uploading raw gigabytes
- Scoring the `0:00-0:03` (`0-3s`) opening hook and generating 4-angle titles, captions, chapters, tags, and AI-compliance labels
- Rendering `0 ms` editable Safe-Zone SVG thumbnails for YouTube `16:9` and TikTok, Instagram Reels, and YouTube Shorts `9:16`
- Publishing or scheduling across 32+ platforms in 1 click without developer API keys (always human-confirmed)
- Answering *"How is my latest upload doing?"* or *"Rescue my stalled video"* with live retention analytics and concrete A/B metadata rescues

## 1. Remote Streamable HTTP MCP Connection

Connect any MCP-compatible agent client (Claude Code, Claude Desktop, Antigravity, Cursor, or ChatGPT / OpenAI Connectors) to the Hookviz Remote Streamable HTTP endpoint:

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
| `ingest_media_from_url` | Write | Ingests a finished remote video URL (Google Flow/Veo, Higgsfield, OpenAI Sora, Kling, Google Drive, or S3 presigned export) with SSRF validation and creation-tool provenance tracking. Use first when the creator shares a hosted cut URL. |
| `create_quick_upload_session` | Write (UI App) | Creates a short-lived pre-authenticated direct PUT upload session with an interactive dropzone widget. Use when the creator wants browser-direct upload of a finished cut without hitting JSON payload limits. |
| `pitch_launch_pack` | Write (UI App) | Scores the `0-3s` hook and generates a 4-angle Launch Pack (`Curiosity Gap`, `Contrarian`, `Visual Stakes`, `Blueprint`) complete with titles, Safe-Zone thumbnail blueprints, captions, chapters, and channel voice match scoring. |
| `diagnose_underperforming_post` | Read-Only (UI App) | Live Retention Rescue Doctor: answers *"How is my latest upload doing?"* and *"Rescue my stalled video"* by diagnosing CTR vs `0-3s` / `0-10s` hook drop-offs, mid-video pacing cliffs (`0:14`), or payoff mismatches, then prescribing ready-to-ship A/B fixes. |
| `render_thumbnail_blueprint` | Read-Only | Deterministically renders a `0 ms` editable SVG (or PNG) thumbnail from a `ThumbnailBlueprint` with YouTube `16:9` and TikTok, Reels, and Shorts `9:16` UI Safe-Zone overlays. Use to preview widescreen and vertical framing before publishing. |
| `update_pack_candidate` | Write | Applies creator copy refinements or `approve` / `tweak` / `discard` decisions to a Launch Pack candidate before distribution. |
| `schedule_or_draft_publish` | Destructive / Guarded | Drafts or schedules automated distribution across 32+ connected platforms in 1 click without developer API keys. Strictly enforces a payload-bound `humanConfirmationToken` and explicit AI-generated media compliance labels. |

## 3. End-to-End Post-Video Agent Workflows

### Workflow A: Finished Video Cut -> 100% Automated Packaging & 32-Platform Launch

1. **Ingest Without Uploading Raw Multi-GB Masters:**
   - Local multi-GB `4K .mp4` on disk: run the local CLI pre-extractor (Section 4) so only compact keyframes and metadata leave the machine.
   - Hosted AI or cloud render link: call `ingest_media_from_url`.
   - Direct browser dropzone: call `create_quick_upload_session`.
2. **Generate 4-Angle Post-Video Packaging:** Call `pitch_launch_pack` to score the `0:00-0:03` opening hook and generate 4 distinct title angles, thumbnail blueprints, chapters, tags, and platform captions.
3. **Render Safe-Zone Thumbnails (`16:9` & `9:16`):** Call `render_thumbnail_blueprint` on the top candidate(s) to verify faces, focal subjects, and bold headline overlays sit cleanly inside YouTube `16:9` and TikTok/Reels/Shorts `9:16` UI safe margins.
4. **Refine & Approve:** Call `update_pack_candidate` whenever the creator tweaks a headline, caption, or angle selection.
5. **Human-Confirmed 32-Platform Publish:** Before calling `schedule_or_draft_publish`, present the exact target platforms, final title/caption, publish mode (`draft` vs `schedule`), scheduled UTC slot, and AI-generated media compliance label state, and obtain an explicit payload-bound `humanConfirmationToken` from the user. Never fabricate confirmation tokens or auto-publish without confirmation.

### Workflow B: "How Is My Latest Upload Doing?" & Live Retention Rescue Flow

Use this workflow whenever a creator asks *"How is my latest upload doing?"*, *"Why did my new video stall?"*, or *"Rescue my latest YouTube / TikTok / Reels upload"*:

1. **Run Live Retention Diagnosis:** Call `diagnose_underperforming_post` with the workspace ID, live post metrics (CTR, retention curve, steepest drop-off timestamp such as `0:03` or `0:14`), and current packaging metadata.
2. **Pinpoint Packaging vs Hook Friction:** Summarize clearly in plain creator language whether the bottleneck is impression CTR (title/thumbnail mismatch), `0:00-0:03` opening hook bleed, or a `0:14` pacing cliff, alongside projected CTR lift (for example, `3.1% -> 6.8% CTR`).
3. **Stage Rescued Safe-Zone Art & Titles:** Call `render_thumbnail_blueprint` to produce the prescribed A/B rescue thumbnail variant(s) and, if linked to an existing Launch Pack candidate, call `update_pack_candidate` with the rescued title and overlay copy.
4. **Confirm Before Updating Live Posts:** Show the side-by-side current vs rescued title, Safe-Zone thumbnail preview, and retention diagnosis, then request an explicit `humanConfirmationToken` before calling `schedule_or_draft_publish` to push any rescue draft or scheduled update.

## 4. Local Pre-Extraction via Repository CLI (`@hookviz/cli`)

When automating post-video launches from a local checkout of `https://github.com/hookviz/hookviz` with multi-GB `4K .mp4` masters on disk, build `@hookviz/cli` and execute `node apps/cli/dist/cli.js` (or run via `pnpm --filter @hookviz/cli exec tsx src/cli.ts`) so raw video masters stay on local disk while compact keyframes sync to Hookviz:

```bash
# Build workspace CLI once from the repository root
pnpm --filter @hookviz/cli build

# 1. Authenticate with your Hookviz account (mandatory; no anonymous offline mode)
node apps/cli/dist/cli.js login --email you@example.com --password "<password>" --accept-terms-and-consent

# 2. Check active session & linked social destinations
node apps/cli/dist/cli.js whoami
node apps/cli/dist/cli.js channels

# 3. Link any of 32+ platforms in 1 click (zero developer API keys needed)
node apps/cli/dist/cli.js connect --platform youtube

# 4. Pre-extract local 4K keyframes on disk and automate a 4-angle Launch Pack
node apps/cli/dist/cli.js pitch --title "Why 91% of Sora and Veo Cuts Lose Viewers at Second 3" --file ./raw-4k-master.mp4
```

## 5. Safety, Privacy & AI Compliance Rules

- **Human-in-the-loop publishing:** `schedule_or_draft_publish` requires a cryptographic payload-bound `humanConfirmationToken`. Default to `draft` mode whenever the creator does not specify a schedule timestamp.
- **AI-generated video compliance:** For renders created or enhanced with Flow/Veo, Sora, Higgsfield, Kling, ComfyUI, or synthetic voice/likeness tools, always verify and confirm platform AI-disclosure flags before publishing.
- **Local master privacy:** Never pass raw multi-GB `.mp4` bytes through JSON tool arguments; use `node apps/cli/dist/cli.js pitch --file ...` or `create_quick_upload_session`.
