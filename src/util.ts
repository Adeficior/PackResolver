import crypto from "node:crypto";
import type { Stats } from "node:fs";
import { exists, mkdir, readdir, stat } from "node:fs/promises";
import { dirname } from "node:path";
import { join } from "node:path/posix";

export function notNull<T>(value?: T | null): value is T {
  return (value ?? null) !== null;
}

export function uniq<T>(values: T[]) {
  return values.filter((a, ia) => !values.some((b, ib) => ib < ia && a === b));
}

export interface PathInfo {
  path: string;
  name: string;
  info: Stats;
}

export async function listChildren(dir: string): Promise<PathInfo[]> {
  const children = await readdir(dir);
  const unsorted = await Promise.all(
    children.map(async (name) => {
      const path = join(dir, name);
      const info = await stat(path);
      return { name, path, info };
    }),
  );
  return orderBy(unsorted, (it) => it.name);
}

export function fileHash(content: Buffer, type = "sha256") {
  return crypto.createHash(type).update(content).digest("hex");
}

export function arrayOrSelf<T>(value?: T | T[]) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

type Comparable = string | number;

export function orderBy<T, C extends Comparable>(
  array: T[],
  selector: (value: T) => C,
) {
  return array.toSorted((a, b) => {
    const [va, vb] = [a, b].map(selector) as [C, C];
    return va > vb ? 1 : -1;
  });
}

export function ensureParentDir(path: string) {
  return ensureDir(dirname(path));
}

export async function ensureDir(path: string) {
  if (!(await exists(path))) {
    await mkdir(path, { recursive: true });
  }
}
