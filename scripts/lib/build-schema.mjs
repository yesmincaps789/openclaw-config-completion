import path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

function buildSyntheticConfig(params) {
  const { channelIds, loadPluginManifestRegistry, projectRoot } = params;

  const manifestRegistry = loadPluginManifestRegistry({
    config: {},
    workspaceDir: projectRoot,
    cache: false,
  });

  const pluginEntries = {};
  const allChannelIds = new Set(channelIds);

  for (const plugin of manifestRegistry.plugins) {
    pluginEntries[plugin.id] = { enabled: true };
    for (const channelId of plugin.channels ?? []) {
      const normalized = String(channelId ?? "").trim();
      if (normalized) {
        allChannelIds.add(normalized);
      }
    }
  }

  const channelConfig = {};
  for (const channelId of allChannelIds) {
    channelConfig[channelId] = { enabled: true };
  }

  return {
    config: {
      channels: channelConfig,
      plugins: {
        enabled: true,
        entries: pluginEntries,
      },
    },
    channelIdsSeeded: [...allChannelIds].sort((a, b) => a.localeCompare(b)),
    manifestPluginCount: manifestRegistry.plugins.length,
  };
}

export function buildOpenClawSchema() {
  const scriptFile = fileURLToPath(import.meta.url);
  const scriptDir = path.dirname(scriptFile);
  const toolRoot = path.resolve(scriptDir, "..", "..");
  const projectRoot = path.resolve(toolRoot, "..", "..");

  const jiti = createJiti(scriptFile, { interopDefault: true });

  const { CHANNEL_IDS } = jiti(path.join(projectRoot, "src/channels/registry.ts"));
  const { listChannelPlugins } = jiti(path.join(projectRoot, "src/channels/plugins/index.ts"));
  const { buildConfigSchema } = jiti(path.join(projectRoot, "src/config/schema.ts"));
  const { loadOpenClawPlugins } = jiti(path.join(projectRoot, "src/plugins/loader.ts"));
  const { loadPluginManifestRegistry } = jiti(
    path.join(projectRoot, "src/plugins/manifest-registry.ts"),
  );

  const synthetic = buildSyntheticConfig({
    channelIds: CHANNEL_IDS,
    loadPluginManifestRegistry,
    projectRoot,
  });

  const pluginRegistry = loadOpenClawPlugins({
    config: synthetic.config,
    workspaceDir: projectRoot,
    cache: false,
    logger: {
      info: () => {},
      warn: () => {},
      error: () => {},
      debug: () => {},
    },
  });

  const channels = listChannelPlugins();

  const schemaResponse = buildConfigSchema({
    plugins: pluginRegistry.plugins.map((plugin) => ({
      id: plugin.id,
      name: plugin.name,
      description: plugin.description,
      configUiHints: plugin.configUiHints,
      configSchema: plugin.configJsonSchema,
    })),
    channels: channels.map((entry) => ({
      id: entry.id,
      label: entry.meta.label,
      description: entry.meta.blurb,
      configSchema: entry.configSchema?.schema,
      configUiHints: entry.configSchema?.uiHints,
    })),
  });

  // buildConfigSchema() removes "$schema" from root properties for the Control UI.
  // Keep it here so editor-attached schema URIs remain valid in openclaw.json files.
  const rootProperties = schemaResponse.schema?.properties;
  if (rootProperties && typeof rootProperties === "object" && !("$schema" in rootProperties)) {
    rootProperties.$schema = { type: "string" };
  }

  return {
    toolRoot,
    projectRoot,
    schema: schemaResponse.schema,
    metadata: {
      schemaVersion: schemaResponse.version,
      schemaGeneratedAt: schemaResponse.generatedAt,
      manifestPluginCount: synthetic.manifestPluginCount,
      loadedPluginCount: pluginRegistry.plugins.length,
      loadedChannelCount: channels.length,
      seededChannelCount: synthetic.channelIdsSeeded.length,
    },
  };
}
