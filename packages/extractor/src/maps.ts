import type { MapEntry } from "@traprush-wiki/types";
import { load, read } from "./game.ts";
import { plain } from "./text.ts";

const LAYOUTS = 4;
const TILE = 18;
const SCENERY: Record<string, string> = {
    farm: "Tall pines, birches and apple trees stand in front of green hills and snowy mountains.",
    factory: "Girders, pipes, barrels and alarm lights fill an old works yard.",
    snow: "Snow covers the ground and the pines, with snowmen along the way.",
    desert: "The only course with an underground: caves run below the sand.",
    harvest: "Autumn trees, wheat, corn and pumpkins line the course.",
    graveyard: "The darkest course, with tombstones, bones and a ghost under a big moon.",
};

export async function readMaps(): Promise<MapEntry[]> {
    const { selectableMaps } = await load("shared/defs/mapDefs.ts");
    const { generateMap, randomMapId } = await load("shared/defs/mapGen.ts");
    const page = read("client/how-to-play.html");
    const about = new Map([...page.matchAll(/<li>\s*<strong>(\w+)<\/strong>,([\s\S]*?)<\/li>/g)].map(([, name, text]) => [name, plain(text)]));
    return selectableMaps().map(({ name, theme }: any): MapEntry => {
        const text = about.get(name)?.replace(/^with /, "A course with ");
        if (!text || !SCENERY[theme]) throw new Error(`The map ${name} has no description.`);
        const { rows } = generateMap(randomMapId(theme, 1));
        const id = name.toLowerCase();
        return {
            id, cat: "maps", group: "Themes", name, img: `img/maps/${id}-1.webp`,
            text: `${text[0].toUpperCase()}${text.slice(1)} ${SCENERY[theme]}`,
            info: [{ title: "Course", rows: [
                ["Size", `${rows[0].length} × ${rows.length} tiles`],
                ["Layout", "New every game"],
                ["Underground", theme === "desert" ? "Yes" : "No"],
                ["Map editor", "Yes"],
            ] }],
            layouts: Array.from({ length: LAYOUTS }, (_, i) => ({ src: `img/maps/${id}-${i + 1}.webp`, w: rows[0].length * TILE, h: rows.length * TILE })),
        };
    });
}
