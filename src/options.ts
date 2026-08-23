import type { Logger } from "./logger";

export type FilterOptions = {
  exclude?: string | string[];
  include?: string | string[];
};

export type ResolverOptions = {
  from: string;
  logger?: Logger | false;
} & FilterOptions;

export type CombinedResolverOptions = {
  from: string[] | string;
  logger?: Logger | false;
} & FilterOptions;
