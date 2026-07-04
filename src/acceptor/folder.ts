import { readdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Acceptor } from ".";
import { ensureParentDir } from "../util";

export type FolderAcceptorOptions = {
  clean?: boolean;
};

async function emptyDirSync(path: string) {
  for (const file of await readdir(path)) {
    await unlink(join(path, file));
  }
}

export function writeToFolder(
  path: string,
  { clean = false }: FolderAcceptorOptions = {},
): Acceptor {
  let cleaned = !clean;
  return {
    accept: async (subPath, data) => {
      if (!cleaned) {
        cleaned = true;
        await emptyDirSync(path);
      }

      const out = join(path, subPath);

      await ensureParentDir(out);
      await writeFile(out, await data);
    },
  };
}
