import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const HERE = dirname(fileURLToPath(import.meta.url));
const OPEN_REPO_ROOT = resolve(HERE, "../../../");

interface PackageJsonShape {
  readonly name?: string;
  readonly version?: string;
  readonly license?: string;
  readonly mcpName?: string;
  readonly repository?: {
    readonly type?: string;
    readonly url?: string;
  };
}

interface McpServerManifest {
  readonly $schema?: string;
  readonly name?: string;
  readonly title?: string;
  readonly description?: string;
  readonly version?: string;
  readonly repository?: {
    readonly url?: string;
    readonly source?: string;
  };
  readonly packages?: ReadonlyArray<unknown>;
  readonly remotes?: ReadonlyArray<{
    readonly type?: string;
    readonly url?: string;
  }>;
}

interface GlamaManifest {
  readonly $schema?: string;
  readonly maintainers?: ReadonlyArray<string>;
}

interface GeminiExtensionManifest {
  readonly name?: string;
  readonly version?: string;
  readonly description?: string;
  readonly contextFileName?: string;
  readonly mcpServers?: Record<
    string,
    {
      readonly httpUrl?: string;
      readonly url?: string;
    }
  >;
}

interface ClaudePluginManifest {
  readonly name?: string;
  readonly version?: string;
  readonly description?: string;
  readonly author?: {
    readonly name?: string;
    readonly url?: string;
  };
  readonly homepage?: string;
  readonly repository?: string;
  readonly license?: string;
  readonly keywords?: ReadonlyArray<string>;
  readonly skills?: string;
  readonly mcpServers?: string;
}

interface ClaudeMcpConfig {
  readonly mcpServers?: Record<
    string,
    {
      readonly type?: string;
      readonly url?: string;
    }
  >;
}

interface AntigravityPluginManifest {
  readonly name?: string;
  readonly displayName?: string;
  readonly version?: string;
  readonly description?: string;
  readonly logo?: string;
  readonly suggestedPrompts?: ReadonlyArray<string>;
  readonly author?: {
    readonly name?: string;
    readonly url?: string;
  };
  readonly homepage?: string;
  readonly repository?: string;
  readonly disabled?: boolean;
}

interface AntigravityMcpConfig {
  readonly mcpServers?: Record<
    string,
    {
      readonly url?: string;
    }
  >;
}

interface FundingManifest {
  readonly $schema?: string;
  readonly version?: string;
  readonly entity?: {
    readonly type?: string;
    readonly role?: string;
    readonly name?: string;
    readonly email?: string;
    readonly description?: string;
    readonly webpageUrl?: {
      readonly url?: string;
      readonly wellKnown?: string;
    };
  };
  readonly projects?: ReadonlyArray<{
    readonly guid?: string;
    readonly name?: string;
    readonly description?: string;
    readonly webpageUrl?: { readonly url?: string };
    readonly repositoryUrl?: { readonly url?: string };
    readonly licenses?: ReadonlyArray<string>;
    readonly tags?: ReadonlyArray<string>;
  }>;
  readonly funding?: {
    readonly channels?: ReadonlyArray<{
      readonly guid?: string;
      readonly type?: string;
      readonly address?: string;
      readonly description?: string;
    }>;
    readonly plans?: ReadonlyArray<{
      readonly guid?: string;
      readonly status?: string;
      readonly name?: string;
      readonly description?: string;
      readonly amount?: number;
      readonly currency?: string;
      readonly frequency?: string;
      readonly channels?: ReadonlyArray<string>;
    }>;
  };
}

async function readJsonFile<T>(relativePath: string): Promise<T> {
  const raw = await readFile(join(OPEN_REPO_ROOT, relativePath), "utf8");
  return JSON.parse(raw) as T;
}

describe("repos/hookviz Wave 7 Registry, Grant, Skill & README Manifests", () => {
  it("configures mcpName and git repository metadata in root and CLI package.json", async () => {
    const rootPkg = await readJsonFile<PackageJsonShape>("package.json");
    const cliPkg = await readJsonFile<PackageJsonShape>("apps/cli/package.json");

    expect(rootPkg.version).toBe("0.1.1");
    expect(rootPkg.mcpName).toBe("com.hookviz/hookviz");
    expect(rootPkg.repository).toEqual({
      type: "git",
      url: "https://github.com/hookviz/hookviz.git",
    });

    expect(cliPkg.name).toBe("@hookviz/cli");
    expect(cliPkg.mcpName).toBe("com.hookviz/hookviz");
    expect(cliPkg.repository).toEqual({
      type: "git",
      url: "https://github.com/hookviz/hookviz.git",
    });
  });

  it("provides a remote-only MCP Registry manifest with a description of at most 100 characters", async () => {
    const manifest = await readJsonFile<McpServerManifest>("server.json");

    expect(manifest.$schema).toBe(
      "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
    );
    expect(manifest.name).toBe("com.hookviz/hookviz");
    expect(manifest.title).toBe("Hookviz");
    expect(typeof manifest.description).toBe("string");
    const descriptionLength = manifest.description?.length ?? 0;
    expect(descriptionLength).toBeGreaterThan(20);
    expect(descriptionLength).toBeLessThanOrEqual(100);
    expect(manifest.version).toBe("0.1.1");
    expect(manifest.repository).toEqual({
      url: "https://github.com/hookviz/hookviz",
      source: "github",
    });

    expect(manifest.packages).toBeUndefined();

    const remote = manifest.remotes?.find((entry) => entry.type === "streamable-http");
    expect(remote?.url).toBe("https://api.hookviz.com/mcp");
  });

  it("provides a valid glama.json listing maintainer byanshupadhyay", async () => {
    const glama = await readJsonFile<GlamaManifest>("glama.json");

    expect(glama.$schema).toBe("https://glama.ai/mcp/schemas/server.json");
    expect(glama.maintainers).toContain("byanshupadhyay");
  });

  it("provides a valid Gemini CLI extension manifest (gemini-extension.json)", async () => {
    const ext = await readJsonFile<GeminiExtensionManifest>("gemini-extension.json");

    expect(ext.name).toBe("hookviz");
    expect(ext.version).toBe("0.1.1");
    expect(typeof ext.description).toBe("string");
    expect((ext.description ?? "").length).toBeGreaterThan(20);
    expect(ext.contextFileName).toBe("skills/hookviz/SKILL.md");
    expect(ext.mcpServers?.hookviz?.httpUrl).toBe("https://api.hookviz.com/mcp");
  });

  it("provides a valid Claude Code plugin manifest (.claude-plugin/plugin.json) and .mcp.json", async () => {
    const claudePlugin = await readJsonFile<ClaudePluginManifest>(".claude-plugin/plugin.json");
    const mcpJson = await readJsonFile<ClaudeMcpConfig>(".mcp.json");

    expect(claudePlugin.name).toBe("hookviz");
    expect(claudePlugin.version).toBe("0.1.1");
    expect(typeof claudePlugin.description).toBe("string");
    expect((claudePlugin.description ?? "").length).toBeGreaterThan(20);
    expect(claudePlugin.author).toEqual({
      name: "Hookviz",
      url: "https://hookviz.com",
    });
    expect(claudePlugin.homepage).toBe("https://hookviz.com");
    expect(claudePlugin.repository).toBe("https://github.com/hookviz/hookviz");
    expect(claudePlugin.license).toBe("Apache-2.0");
    expect(claudePlugin.skills).toBe("./skills/");
    expect(claudePlugin.mcpServers).toBe("./.mcp.json");

    expect(mcpJson.mcpServers?.hookviz).toEqual({
      type: "http",
      url: "https://api.hookviz.com/mcp",
    });
  });

  it("provides a strict Antigravity native plugin bundle (plugin.json, mcp_config.json, assets/logo.svg)", async () => {
    const plugin = await readJsonFile<AntigravityPluginManifest>("plugin.json");
    const mcpConfig = await readJsonFile<AntigravityMcpConfig>("mcp_config.json");
    const logoSvg = await readFile(join(OPEN_REPO_ROOT, "assets/logo.svg"), "utf8");

    const allowedTopLevelKeys = new Set([
      "name",
      "displayName",
      "version",
      "description",
      "logo",
      "suggestedPrompts",
      "author",
      "homepage",
      "repository",
      "disabled",
    ]);
    for (const key of Object.keys(plugin)) {
      expect(allowedTopLevelKeys.has(key), `Unexpected top-level key in plugin.json: ${key}`).toBe(
        true,
      );
    }

    expect(plugin.name).toBe("hookviz");
    expect(plugin.displayName).toBe("Hookviz");
    expect(plugin.version).toBe("0.1.1");
    expect(typeof plugin.description).toBe("string");
    expect((plugin.description ?? "").length).toBeGreaterThan(20);
    expect(plugin.logo).toBe("assets/logo.svg");
    expect(plugin.suggestedPrompts).toHaveLength(3);
    for (const prompt of plugin.suggestedPrompts ?? []) {
      expect(prompt.trim().length).toBeGreaterThan(15);
    }
    expect(plugin.author).toEqual({
      name: "Hookviz",
      url: "https://hookviz.com",
    });
    expect(plugin.homepage).toBe("https://hookviz.com");
    expect(plugin.repository).toBe("https://github.com/hookviz/hookviz");

    expect(mcpConfig.mcpServers?.["hookviz-mcp"]).toEqual({
      url: "https://api.hookviz.com/mcp",
    });

    expect(logoSvg).toContain('width="128"');
    expect(logoSvg).toContain('height="128"');
    expect(logoSvg).toContain('viewBox="0 0 64 64"');
    expect(logoSvg).toContain("M 58.0 8.0");
  });

  it("provides a valid fundingjson.org v1.1.1 manifest for FLOSS/fund and FOSS United", async () => {
    const funding = await readJsonFile<FundingManifest>("funding.json");

    expect(funding.$schema).toBe("https://fundingjson.org/schema/v1.1.1.json");
    expect(funding.version).toBe("v1.1.1");

    const validEntityTypes = new Set(["individual", "group", "organisation", "other"]);
    const validEntityRoles = new Set(["owner", "steward", "maintainer", "contributor", "other"]);
    const validChannelTypes = new Set(["bank", "payment-provider", "cheque", "cash", "other"]);
    const validPlanStatuses = new Set(["active", "inactive"]);
    const validPlanFrequencies = new Set([
      "one-time",
      "weekly",
      "fortnightly",
      "monthly",
      "yearly",
      "other",
    ]);

    expect(validEntityTypes.has(funding.entity?.type ?? "")).toBe(true);
    expect(validEntityRoles.has(funding.entity?.role ?? "")).toBe(true);
    expect(funding.entity?.name).toBe("Ansh Upadhyay");
    expect(funding.entity?.email).toBe("opensource@hookviz.com");
    expect(funding.entity?.webpageUrl).toEqual({
      url: "https://hookviz.com",
      wellKnown: "https://hookviz.com/.well-known/funding-manifest-urls",
    });

    const project = funding.projects?.find((item) => item.guid === "hookviz");
    expect(project?.licenses).toContain("spdx:Apache-2.0");
    expect(project?.repositoryUrl?.url).toBe("https://github.com/hookviz/hookviz");
    expect(project?.tags).toEqual(["mcp", "video", "creator-tools", "svg", "open-source"]);

    const channels = funding.funding?.channels ?? [];
    expect(channels.length).toBeGreaterThanOrEqual(1);
    const channelGuids = new Set<string>();
    for (const channel of channels) {
      expect(validChannelTypes.has(channel.type ?? "")).toBe(true);
      expect(channel.address?.startsWith("https://")).toBe(true);
      if (channel.guid !== undefined) {
        channelGuids.add(channel.guid);
      }
    }

    const sponsorsChannel = channels.find((ch) => ch.guid === "github-sponsors");
    expect(sponsorsChannel?.address).toBe("https://github.com/sponsors/byanshupadhyay");

    const plans = funding.funding?.plans ?? [];
    const planGuids = new Set<string>();
    for (const plan of plans) {
      expect(validPlanStatuses.has(plan.status ?? "")).toBe(true);
      expect(validPlanFrequencies.has(plan.frequency ?? "")).toBe(true);
      expect(typeof plan.amount).toBe("number");
      for (const referencedChannel of plan.channels ?? []) {
        expect(channelGuids.has(referencedChannel)).toBe(true);
      }
      if (plan.guid !== undefined) {
        planGuids.add(plan.guid);
      }
    }
    expect(planGuids.has("floss-fund-grant")).toBe(true);
    expect(planGuids.has("foss-united-grant")).toBe(true);
    expect(planGuids.has("github-sponsors")).toBe(true);
  });

  it("provides a runnable skills/hookviz/SKILL.md with clean YAML frontmatter and all 7 MCP tools", async () => {
    const skillMd = await readFile(join(OPEN_REPO_ROOT, "skills/hookviz/SKILL.md"), "utf8");

    expect(skillMd.startsWith("---\n")).toBe(true);
    expect(skillMd).toContain("name: hookviz\n");
    expect(skillMd).toContain(
      "description: Request text drafts with the Hookviz CLI or use Hookviz Remote MCP for packaging, retention review and human-confirmed scheduling.",
    );
    expect(skillMd).toContain("https://api.hookviz.com/mcp");
    expect(skillMd).toContain("node apps/cli/dist/cli.js");
    expect(skillMd.includes("npx @hookviz/cli")).toBe(false);

    const requiredTools = [
      "ingest_media_from_url",
      "create_quick_upload_session",
      "pitch_launch_pack",
      "diagnose_underperforming_post",
      "render_thumbnail_blueprint",
      "update_pack_candidate",
      "schedule_or_draft_publish",
    ];
    for (const toolName of requiredTools) {
      expect(skillMd).toContain(toolName);
    }
  });

  it("provides a developer-grade README.md with MCP setup, Mermaid diagram, comparison table, and zero broken demo embeds, placeholders, or em-dashes", async () => {
    const readme = await readFile(join(OPEN_REPO_ROOT, "README.md"), "utf8");

    expect(readme.includes("docs/demo.gif")).toBe(false);
    expect(readme).toContain("0:00-0:03");
    expect(readme).toContain("docker compose up");
    expect(readme).toContain("http://localhost:3000");
    expect(readme).toContain("http://localhost:3100");
    expect(readme).toContain("pnpm dev");
    expect(readme).toContain("node apps/cli/dist/cli.js");
    expect(readme.includes("npx @hookviz/cli")).toBe(false);
    expect(readme).toContain("https://api.hookviz.com/mcp");
    expect(readme).toContain("Claude Code");
    expect(readme).toContain("Gemini CLI");
    expect(readme).toContain("gemini extensions install https://github.com/hookviz/hookviz");
    expect(readme).toContain("Antigravity");
    expect(readme).toContain("Cursor");
    expect(readme).toContain("ChatGPT");
    expect(readme).toContain("skills/hookviz/SKILL.md");
    expect(readme).toContain("Buffer");
    expect(readme).toContain("Postiz");
    expect(readme).toContain("OpusClip");
    expect(readme).toContain("```mermaid");
    expect(readme).toContain("@byanshupadhyay");
    expect(readme).toContain("Apache-2.0");
    expect(readme).toContain("funding.json");
    expect(readme).toContain("FLOSS/fund");
    expect(readme).toContain("FOSS United");
    expect(readme).toContain("github.com/hookviz/hookviz");

    const allOwnedTextFiles = [
      "package.json",
      "apps/cli/package.json",
      "server.json",
      "glama.json",
      "gemini-extension.json",
      ".claude-plugin/plugin.json",
      ".mcp.json",
      "plugin.json",
      "mcp_config.json",
      "assets/logo.svg",
      "funding.json",
      "skills/hookviz/SKILL.md",
      "README.md",
      "CONTRIBUTING.md",
      "CODE_OF_CONDUCT.md",
      ".github/FUNDING.yml",
      ".github/ISSUE_TEMPLATE/bug_report.yml",
      ".github/ISSUE_TEMPLATE/feature_request.yml",
    ];
    for (const relPath of allOwnedTextFiles) {
      const content = await readFile(join(OPEN_REPO_ROOT, relPath), "utf8");
      expect(content.includes("<MY_HANDLE>"), `Placeholder found in ${relPath}`).toBe(false);
      expect(content.includes("\u2014"), `Em-dash found in ${relPath}`).toBe(false);
    }
  });
});
