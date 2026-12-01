import { describe, expect, it } from "bun:test";
import { createTestAcceptor } from "../src/testing";
import createResourcesResolver from "./resources";

describe("archives", () => {
  it("is able to extract files from archives", async () => {
    const resolver = await createResourcesResolver("archive.jar");
    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(acceptor.paths()).toHaveLength(8254);
  });

  it("is able to extract files from archives with nested JarJar entries", async () => {
    const resolver = await createResourcesResolver("nested-archive.jar");
    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(
      acceptor.at("data/example/tags/blocks/amber_ores.json"),
    ).not.toBeNull();

    expect(
      acceptor.at("data/example/tags/blocks/something.json"),
    ).not.toBeNull();

    expect(acceptor.paths()).toHaveLength(8256);
  });
});
