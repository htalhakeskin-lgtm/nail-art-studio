import { COLOR_FAMILIES, COLOR_FINISHES } from "@/config/colors";

import type { ColorFamily, ColorFinish, ShelfColor } from "../labels";

/** Colour library filters live in the address: `/renkler?aile=mavi&bitis=mat&renk=petrol`. */
export type ColorFilters = { family?: ColorFamily; finish?: ColorFinish; color?: string };

const known = <T extends string>(list: readonly T[], value: string | null): T | undefined =>
  list.find((item) => item === value);

export function parseColorFilters(params: { get(name: string): string | null }): ColorFilters {
  const family = known(COLOR_FAMILIES, params.get("aile"));
  const finish = known(COLOR_FINISHES, params.get("bitis"));
  const color = params.get("renk");
  return {
    ...(family ? { family } : {}),
    ...(finish ? { finish } : {}),
    ...(color ? { color } : {}),
  };
}

export function colorQuery(filters: ColorFilters): string {
  const params = new URLSearchParams();
  if (filters.family) params.set("aile", filters.family);
  if (filters.finish) params.set("bitis", filters.finish);
  if (filters.color) params.set("renk", filters.color);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function filterColors<T extends ShelfColor>(
  items: readonly T[],
  filters: ColorFilters,
): T[] {
  return items.filter(
    (item) =>
      (!filters.family || item.family === filters.family) &&
      (!filters.finish || item.finish === filters.finish),
  );
}
