import { exists } from "node:fs/promises";
import { zip } from "zip-a-folder";
import type { Acceptor } from ".";
import { afterFinalize } from "../middleware";
import type { TempDir } from "../temp";
import createTempDir from "../temp";
import { ensureParentDir } from "../util";
import { writeToFolder } from "./folder";

// see https://github.com/maugenst/zip-a-folder/issues/73
onmessage = null as never;

export type ArchiveAcceptorOptions = {
  tempDir?: string;
};

export async function writeToArchive(
  path: string,
  options: ArchiveAcceptorOptions = {},
): Promise<Acceptor> {
  const tempDir: TempDir = options.tempDir
    ? { path: options.tempDir }
    : await createTempDir();

  const folder = writeToFolder(tempDir.path);

  return afterFinalize(folder, async () => {
    if (folder.finalize) await folder.finalize();
    if (await exists(tempDir.path)) {
      await ensureParentDir(path);
      await zip(tempDir.path, path);
    }

    if (tempDir.removeCallback) await tempDir.removeCallback();
  });
}
