import { exists, readFile } from "fs/promises";
import { join } from "path";

export type PacksConfig = {
  packs: Record<string, PackConfig | undefined>;
};

export interface PackConfig {
  paths?: string[];
  priority?: number;
  disabled?: boolean;
}

export async function getConfig(dir: string): Promise<PacksConfig> {
  const path = join(dir, "config.json");
  if (!(await exists(path))) return { packs: {} };
  const raw = await readFile(path);
  return JSON.parse(raw.toString());
}
