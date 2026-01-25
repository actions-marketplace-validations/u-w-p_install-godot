import * as core from "@actions/core";
import * as tc from "@actions/tool-cache";
import * as io from "@actions/io";

export async function getGodot(version: string, mono: boolean): Promise<string> {
  const godotLabel = "Godot " + version + (mono ? " Mono" : "");
  const godotCacheVersion = version + (mono ? "-mono" : "");

  let godotPath = tc.find("godot", godotCacheVersion, "linux");

  if (godotPath) {
    core.info(`${godotLabel} found in cache! Path: ${godotPath}`);
    return godotPath;
  }
  const godotFileName = `Godot_v${version}-stable_${mono ? "mono_" : ""}linux_headless${mono ? "_" : "."}64`;
  const url = `https://github.com/godotengine/godot-builds/releases/download/${version}-stable/${godotFileName}.zip`;
  core.info(`Attempting to download ${godotLabel} headless for linux...`);
  core.info(`Download URL: ${url}`);
  const godotDownloadPath = await tc.downloadTool(url);
  core.info(`${godotLabel} donwload sucessfull!`);

  core.info(`Attempting to extract ${godotLabel}`);
  const godotExtractPath = await tc.extractZip(godotDownloadPath, undefined);
  core.info(`${godotLabel} extracted to ${godotExtractPath}`);

  core.info("Adding to cache...");
  if (mono) {
    await io.mv(`${godotExtractPath}/${godotFileName}/Godot_v${version}-stable_mono_linux_headless.64`, `${godotExtractPath}/${godotFileName}/godot`);
    godotPath = await tc.cacheDir(`${godotExtractPath}/${godotFileName}`, "godot", godotCacheVersion, "linux");
  } else {
    godotPath = await tc.cacheFile(`${godotExtractPath}/${godotFileName}`, "godot", "godot", godotCacheVersion, "linux");
  }

  core.info(`${godotLabel} cached!`);

  return godotPath;
}

export async function getTemplates(version: string, mono: boolean): Promise<void> {
  const templatesLabel = "Export Templates for " + version + (mono ? " Mono" : "");
  const tenplatesCacheVersion = version + (mono ? "-mono" : "");

  let templatesCachePath = tc.find("godot-export-templates", tenplatesCacheVersion, "linux");

  if (templatesCachePath) {
    core.info(`${templatesLabel} found in cache! Path: ${templatesCachePath}`);
  } else {
    const templatesFileName = `Godot_v${version}-stable_export_templates`;
    const url = `https://github.com/godotengine/godot-builds/releases/download/${version}-stable/${templatesFileName}.tpz`;
    core.info(`Attempting to download ${templatesLabel} export templates...`);
    core.info(`Download URL: ${url}`);

    const templatesDownloadPath = await tc.downloadTool(url);
    core.info(`${templatesLabel} donwload sucessfull!`);

    core.info(`Attempting to extract ${templatesLabel}`);
    const templatesExtractPath = await tc.extractZip(templatesDownloadPath, undefined);
    core.info(`${templatesLabel} extracted to ${templatesExtractPath}`);

    core.info("Adding to cache...");
    templatesCachePath = await tc.cacheDir(`${templatesExtractPath}/templates`, "godot-export-templates", tenplatesCacheVersion, "linux");
    core.info(`${templatesLabel} cached!`);
  }

  const templatesPath = `/home/runner/.local/share/godot/templates/${version}.stable${mono ? ".mono" : ""}`;

  await io.rmRF(templatesPath);
  await io.cp(templatesCachePath, templatesPath, { recursive: true });

  core.info(`${templatesLabel} copied to folder ${templatesPath}!`);
}
