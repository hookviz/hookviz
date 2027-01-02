import { type ParseArgsConfig, parseArgs } from "node:util";

const value = { type: "string" } as const;
const flag = { type: "boolean" } as const;
const commands = {
  login: {
    usage: "login --email <address> --accept-terms-and-consent",
    summary: "Sign in or create a Cloud account",
    options: {
      email: value,
      password: value,
      "password-stdin": flag,
      token: value,
      "token-stdin": flag,
      "accept-terms-and-consent": flag,
      "ai-opt-in": flag,
      "api-url": value,
    },
    details: [
      "For hosted accounts, replace the email in this example.",
      "node apps/cli/dist/cli.js login --api-url https://api.hookviz.com --email you@example.com --accept-terms-and-consent",
      "Enter the password at the hidden prompt or use --password-stdin.",
      "For an existing Hookviz session, use login --token-stdin instead.",
      "Legacy --password <value> and --token <value> expose arguments to the shell.",
      "--accept-terms-and-consent accepts the terms and required data collection.",
      "--ai-opt-in allows AI training on edits. It is optional and off by default.",
      "--api-url <origin> selects the service for this login. For hosted accounts use",
      "  --api-url https://api.hookviz.com",
      "Otherwise use the saved origin, HOOKVIZ_CLOUD_API_URL or http://localhost:4000.",
      "Session file  ~/.config/hookviz/session.json",
    ],
  },
  whoami: {
    usage: "whoami",
    summary: "Check your current Cloud account",
    options: {},
    details: ["Returns account and workspace details as JSON."],
  },
  channels: {
    usage: "channels",
    summary: "List connections and available channels",
    options: {},
    details: ["Use a platform ID from connectablePlatforms with connect."],
  },
  connect: {
    usage: "connect --platform <id>",
    summary: "Request a private sign-in link for one channel",
    options: { platform: value },
    details: [
      "Open the returned link in a browser and finish authorization.",
      "Keep the link private. Run channels again to check the connection.",
    ],
  },
  pitch: {
    usage: "pitch --title <title> [--transcript <text>] [--file <path>] [--synthetic]",
    summary: "Request four drafts from your text",
    options: { title: value, transcript: value, file: value, synthetic: flag },
    details: [
      "Run in a built public checkout after signing in.",
      '  node apps/cli/dist/cli.js pitch --title "Desk lamp" --transcript "Watch the light move."',
      "Cloud receives the title, optional transcript, AI disclosure and CLI source.",
      "--file adds the recorded duration from an MP4 or MOV up to four hours.",
      "The path, video, audio and frames stay local. No media is decoded.",
      "Use --synthetic if your video contains AI-generated media.",
      "Cloud saves the drafts. The response is JSON and may include templates.",
    ],
  },
  version: { usage: "version", summary: "Print the CLI version", options: {}, details: [] },
} as const;
type Command = keyof typeof commands;

function isCommand(name: string): name is Command {
  return Object.hasOwn(commands, name);
}

function help(cmd?: Command) {
  if (cmd) {
    const entry = commands[cmd];
    return [entry.summary, "", `node apps/cli/dist/cli.js ${entry.usage}`, "", ...entry.details]
      .join("\n")
      .trimEnd();
  }
  return [
    "Hookviz CLI   Draft titles and opening lines with Hookviz Cloud.",
    "",
    "From the public checkout, build the CLI and its dependencies first.",
    "  pnpm --filter @hookviz/cli... build",
    "  node apps/cli/dist/cli.js <command> [options]",
    "",
    ...Object.entries(commands).map(([name, info]) => `  ${name.padEnd(12)}${info.summary}`),
    "",
    "Use <command> --help for flags and examples. Sign in before using Cloud.",
    "Hosted accounts use --api-url https://api.hookviz.com during login.",
    "With --file, only the duration is added to your text pitch.",
  ].join("\n");
}

export function parseCommand(argv: readonly string[]) {
  const [first = "help", ...args] = argv;
  const showHelp = first === "help" || first === "-h" || first === "--help";
  if (showHelp && !args.length) return { help: help() } as const;
  const name = showHelp ? args[0] : first === "-v" || first === "--version" ? "version" : first;
  if (!name || !isCommand(name) || (showHelp && args.length > 1))
    throw Error("Unknown command. Run --help to list commands.");
  if (showHelp || (args.length === 1 && ["--help", "-h"].includes(args[0] ?? "")))
    return { help: help(name) } as const;
  const options: ParseArgsConfig["options"] = commands[name].options;
  try {
    const { values, tokens } = parseArgs({
      args,
      options,
      strict: true,
      allowPositionals: false,
      tokens: true,
    });
    const seen = new Set<string>();
    for (const item of tokens) {
      if (item.kind !== "option" || seen.has(item.name) || item.value === "") throw Error();
      seen.add(item.name);
    }
    return { name, values } as const;
  } catch {
    throw Error(`Check for unknown or repeated options and missing values. Run ${name} --help.`);
  }
}
