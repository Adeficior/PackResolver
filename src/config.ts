import { exists, readFile } from "node:fs/promises";
import { join } from "node:path";

export type PacksConfig = {
  packs: Record<string, PackConfig | undefined>;
};

export type PackConfig = {
  paths?: string[];
  priority?: number;
  disabled?: boolean;
};

export async function getConfig(dir: string): Promise<PacksConfig> {
  const path = join(dir, "config.json");
  if (!(await exists(path))) return { packs: {} };
  const raw = await readFile(path);
  return JSON.parse(raw.toString());
}
