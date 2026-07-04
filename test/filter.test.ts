import { describe, expect, it } from "bun:test";
import { createTestAcceptor } from "../src/testing";
import createResourcesResolver from "./resources";

describe("filters using include option", () => {
  it("filters using single include", async () => {
    const resolver = await createResourcesResolver("folder", {
      include: "data/*/tags/**/*.json",
    });
    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(acceptor.paths()).toMatchObject([
      "data/example/tags/blocks/amber_ores.json",
      "data/minecraft/tags/blocks/mineable/pickaxe.json",
      "data/minecraft/tags/items/stone_tools.json",
    ]);
  });

  it("filters using single include in array", async () => {
    const resolver = await createResourcesResolver("folder", {
      include: ["data/*/recipe/**/*.json"],
    });
    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(acceptor.paths()).toMatchObject([
      "data/minecraft/recipe/bread.json",
      "data/minecraft/recipe/cooked_beef.json",
    ]);
  });

  it("filters using multiple includes", async () => {
    const resolver = await createResourcesResolver("folder", {
      include: ["data/minecraft/recipe/**/*.json", "data/example/**/*.json"],
    });
    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(acceptor.paths()).toMatchObject([
      "data/example/tags/blocks/amber_ores.json",
      "data/minecraft/recipe/bread.json",
      "data/minecraft/recipe/cooked_beef.json",
    ]);
  });

  it("filters using empty include array", async () => {
    const resolver = await createResourcesResolver("folder", {
      include: [],
    });

    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(acceptor.paths()).toHaveLength(5);
  });
});

describe("filters using exclude option", () => {
  it("filters using single exclude", async () => {
    const resolver = await createResourcesResolver("folder", {
      exclude: "data/*/tags/**",
    });
    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(acceptor.paths()).toMatchObject([
      "data/minecraft/recipe/bread.json",
      "data/minecraft/recipe/cooked_beef.json",
    ]);
  });

  it("filters using single exclude in array", async () => {
    const resolver = await createResourcesResolver("folder", {
      exclude: ["data/*/recipe/**"],
    });
    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(acceptor.paths()).toMatchObject([
      "data/example/tags/blocks/amber_ores.json",
      "data/minecraft/tags/blocks/mineable/pickaxe.json",
      "data/minecraft/tags/items/stone_tools.json",
    ]);
  });

  it("filters using multiple exclude", async () => {
    const resolver = await createResourcesResolver("folder", {
      exclude: ["data/minecraft/recipe/**/*.json", "data/example/**"],
    });
    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(acceptor.paths()).toMatchObject([
      "data/minecraft/tags/blocks/mineable/pickaxe.json",
      "data/minecraft/tags/items/stone_tools.json",
    ]);
  });

  it("filters using empty exclude array", async () => {
    const resolver = await createResourcesResolver("folder", { exclude: [] });
    const acceptor = createTestAcceptor();

    await resolver.extract(acceptor);

    expect(acceptor.paths()).toHaveLength(5);
  });
});

it("ignores exclude if include is set", async () => {
  const resolver = await createResourcesResolver("folder", {
    exclude: "data/*/tags/**",
    include: "data/minecraft/**/*.json",
  });
  const acceptor = createTestAcceptor();

  await resolver.extract(acceptor);

  expect(acceptor.paths()).toMatchObject([
    "data/minecraft/recipe/bread.json",
    "data/minecraft/recipe/cooked_beef.json",
    "data/minecraft/tags/blocks/mineable/pickaxe.json",
    "data/minecraft/tags/items/stone_tools.json",
  ]);
});
