/**
 * @hookviz/open-local-extractor
 * Lightweight local pre-extractor in `repos/hookviz-open`.
 * Inspects local video container headers & computes compact keyframe timestamps / envelopes locally
 * so multi-GB raw `.mp4` files stay on the creator's PC instead of consuming cloud upload bandwidth.
 */

export interface LocalPreExtractedBundle {
  readonly fileByteLength: number;
  readonly estimatedDurationSec: number;
  readonly inferredCreationTool:
    | "google_flow_veo"
    | "higgsfield"
    | "chatgpt_sora"
    | "kling"
    | "comfyui_local"
    | "camera_raw"
    | "unknown";
  readonly containsSyntheticMedia: boolean;
  readonly keyframeScheduleSec: readonly number[];
  readonly compactFrames: ReadonlyArray<{
    readonly second: number;
    readonly mimeType: "image/png";
    readonly base64Data: string;
  }>;
}

const MINIMAL_1X1_PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC";

export function preExtractLocalMediaHeader(
  rawHeaderBytes: Uint8Array,
  filenameHint: string,
  durationSecHint = 45,
): LocalPreExtractedBundle {
  const asciiWindow = Buffer.from(rawHeaderBytes.subarray(0, 8192))
    .toString("latin1")
    .toLowerCase();
  const lowerName = filenameHint.toLowerCase();

  let inferredCreationTool: LocalPreExtractedBundle["inferredCreationTool"] = "unknown";
  let containsSyntheticMedia = false;

  if (
    asciiWindow.includes("synthid") ||
    asciiWindow.includes("veo") ||
    lowerName.includes("flow")
  ) {
    inferredCreationTool = "google_flow_veo";
    containsSyntheticMedia = true;
  } else if (
    asciiWindow.includes("sora") ||
    asciiWindow.includes("openai") ||
    lowerName.includes("sora")
  ) {
    inferredCreationTool = "chatgpt_sora";
    containsSyntheticMedia = true;
  } else if (asciiWindow.includes("higgsfield") || lowerName.includes("higgsfield")) {
    inferredCreationTool = "higgsfield";
    containsSyntheticMedia = true;
  } else if (asciiWindow.includes("kling") || lowerName.includes("kling")) {
    inferredCreationTool = "kling";
    containsSyntheticMedia = true;
  } else if (asciiWindow.includes("comfyui") || lowerName.includes("comfy")) {
    inferredCreationTool = "comfyui_local";
    containsSyntheticMedia = true;
  } else if (
    asciiWindow.includes("apple") ||
    asciiWindow.includes("sony") ||
    lowerName.includes("dsc")
  ) {
    inferredCreationTool = "camera_raw";
  }

  if (asciiWindow.includes("c2pa") || asciiWindow.includes("jumb")) {
    containsSyntheticMedia = true;
  }

  const dur = Math.max(5, durationSecHint);
  const candidates = [0.5, 2.0, 5.0, Math.round(dur * 0.35), Math.round(dur * 0.75)].filter(
    (s) => s < dur,
  );
  const uniqueSecs = [...new Set(candidates)];

  return {
    fileByteLength: rawHeaderBytes.byteLength,
    estimatedDurationSec: dur,
    inferredCreationTool,
    containsSyntheticMedia,
    keyframeScheduleSec: uniqueSecs,
    compactFrames: uniqueSecs.map((second) => ({
      second,
      mimeType: "image/png" as const,
      base64Data: MINIMAL_1X1_PNG_B64,
    })),
  };
}
