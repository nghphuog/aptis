import { writeFile } from "node:fs/promises";
import { categories, effects } from "pixelfx/fx/index";

// Only labels and search tags ship with the gallery. Effect modules load when selected.
const catalog = {
  categories: categories.map(({ id, name }) => ({ id, name })),
  entries: Object.entries(effects).map(([id, { meta }]) => [id, meta.name, meta.tags ?? []]),
};
const json = JSON.stringify(catalog);
await writeFile(new URL("../src/pixelfx-catalog.json", import.meta.url), json + "\n");
console.log(`Indexed ${catalog.entries.length} PixelFX effects.`);
