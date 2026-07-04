import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export type TempDir = {
  path: string;
  removeCallback?: () => Promise<void> | void;
};

export default async function createTempDir() {
  const path = await mkdtemp(join(tmpdir(), "merger-"));
  const removeCallback = () => rm(path, { recursive: true, force: true });
  return { path, removeCallback };
}
