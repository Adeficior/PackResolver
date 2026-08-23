import { readFile } from "node:fs/promises";
import { join } from "node:path/posix";
import type { Acceptable } from "../acceptor/index";
import type { ContextLike } from "../context";
import { listChildren } from "../util";
import type { DataConsumerWithoutContext } from "./abstract";
import { AbstractResolver } from "./abstract";
import promiseData from "./dataPromise";

export default class FolderResolver<
  Context extends ContextLike,
> extends AbstractResolver<Acceptable, Context & { source: string }> {
  constructor(
    private readonly folder: string,
    context: Context,
  ) {
    super({ ...context, source: folder });
  }

  private async recursiveExtract(
    acceptor: DataConsumerWithoutContext<Acceptable>,
    path = ".",
  ) {
    const children = await listChildren(join(this.folder, path));

    const files = children.filter((it) => it.info.isFile());
    await Promise.all(
      files.map(async (it) => {
        const relative = join(path, it.name);
        await acceptor(
          relative,
          promiseData(() => readFile(it.path)),
        );
      }),
    );

    const folders = children.filter((it) => it.info.isDirectory());
    await Promise.all(
      folders.map(async (it) => {
        const relative = join(path, it.name);
        await this.recursiveExtract(acceptor, relative);
      }),
    );
  }

  async supply(acceptor: DataConsumerWithoutContext<Acceptable>) {
    await this.recursiveExtract(acceptor);
  }
}
