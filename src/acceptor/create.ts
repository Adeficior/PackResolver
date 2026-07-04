import { extname } from "node:path";
import type { Acceptor } from ".";
import { writeToArchive } from "./archive";
import { writeToFolder } from "./folder";

export async function createAcceptor(path: string): Promise<Acceptor> {
  if ([".zip", ".jar"].includes(extname(path))) return writeToArchive(path);
  return writeToFolder(path);
}
