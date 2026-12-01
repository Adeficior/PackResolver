import ZIP from "node-stream-zip";
import { randomBytes } from "node:crypto";
import { basename, extname, join } from "node:path";
import type { Acceptable } from "../acceptor/index";
import type { ContextLike } from "../context";
import createTempDir from "../temp";
import type { DataConsumerWithoutContext } from "./abstract";
import { AbstractResolver } from "./abstract";
import promiseData from "./dataPromise";

export function isArchive(path: string) {
  return [".zip", ".jar"].includes(extname(path));
}

function isNested(path: string) {
  return isArchive(path) && path.startsWith("META-INF/jarjar/");
}

export default class ArchiveResolver<
  Context extends ContextLike,
> extends AbstractResolver<Acceptable, Context & { source: string }> {
  constructor(
    private readonly archive: string,
    context: Context,
  ) {
    super({ ...context, source: archive });
  }

  async supply(acceptor: DataConsumerWithoutContext<Acceptable>) {
    const temp = await createTempDir();
    await this.supplyRecursive(acceptor, this.archive, temp.path);
    await temp.removeCallback();
  }

  private async supplyRecursive(
    acceptor: DataConsumerWithoutContext<Acceptable>,
    file: string,
    tempDir: string,
  ) {
    const zip = new ZIP.async({ file });

    const nested: string[] = [];

    try {
      const entries = await zip.entries();
      await Promise.all(
        Object.values(entries).map(async (entry) => {
          if (entry.isFile) {
            if (isNested(entry.name)) {
              const id = randomBytes(8).toString("hex");
              const path = join(tempDir, `${id}-${basename(entry.name)}`);
              await zip.extract(entry, path);
              nested.push(path);
              return;
            }

            await acceptor(
              entry.name,
              promiseData(() => zip.entryData(entry)),
            );
          }
        }),
      );
    } catch (cause) {
      throw new Error(`unable to load ${this.archive}`, { cause });
    } finally {
      zip.close();
    }

    for (const nestedFile of nested) {
      await this.supplyRecursive(acceptor, nestedFile, tempDir);
    }
  }
}
