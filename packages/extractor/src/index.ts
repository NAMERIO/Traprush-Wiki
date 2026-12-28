import type { WikiData } from "@traprush-wiki/types";
import sharp from "sharp";
import { readBundles, readCosmetics, readPasses } from "./cosmetics.ts";
import { copy, load, write } from "./game.ts";
import { drawIcons, enlarge } from "./icons.ts";
import { readItems } from "./items.ts";
import { readMaps } from "./maps.ts";
import { readRules } from "./rules.ts";
import { generalSounds, itemSounds, soundFiles } from "./sounds.ts";
import { bytes, type Stage, withStages } from "./stage.ts";
import { readUpdates } from "./updates.ts";

const FRAME_MS = 50;
const PAGES = 4;

const items = await readItems();
const maps = await readMaps();
const passes = readPasses();
const bundles = readBundles();
const cosmetics = readCosmetics(passes, bundles);
const rules = await readRules();
const { selectableMaps } = await load("shared/defs/mapDefs.ts");
const themes: string[] = selectableMaps().map((def: any) => def.theme);

const jobs: Promise<unknown>[] = [];
const save = (file: string, work: Promise<Buffer>) => jobs.push(work.then((data) => write(file, data)));

const tasks: ((stage: Stage) => Promise<void>)[] = [
    ...soundFiles.map(({ sound, src }) => async (stage: Stage) => {
        await write(src, bytes(await stage.call<string>("sound", sound)));
    }),
    ...items.map(({ type, entry }) => async (stage: Stage) => {
        const icon = bytes(await stage.call<string>("icon", type));
        save(entry.img, sharp(icon).trim({ background: "#0000", threshold: 0 }).png().toBuffer());
        const frames = (await stage.call<string[]>("clip", type)).map(bytes);
        const delay = frames.map(() => FRAME_MS);
        save(entry.clip, sharp(frames, { join: { animated: true } }).webp({ quality: 72, effort: 3, delay, loop: 0 }).toBuffer());
        save(entry.clip.replace(".webp", "-still.webp"), sharp(frames[Math.floor(frames.length * 0.45)]).webp({ quality: 85 }).toBuffer());
    }),
    ...cosmetics.map(({ entry, frame, walk }) => async (stage: Stage) => {
        save(entry.img, enlarge(bytes(await stage.call<string>("frame", frame))));
        if (walk) save(entry.skin!.walk, enlarge(bytes(await stage.call<string>("frame", walk))));
    }),
    ...maps.flatMap((map, i) => map.layouts.map((layout, n) => async (stage: Stage) => {
        save(layout.src, sharp(bytes(await stage.call<string>("map", themes[i], n))).webp({ quality: 84 }).toBuffer());
    })),
    ...[["day", "farm"], ["night", "graveyard"]].map(([name, theme]) => async (stage: Stage) => {
        save(`img/site/${name}.webp`, sharp(bytes(await stage.call<string>("scenery", theme, 1280, 720))).webp({ quality: 82 }).toBuffer());
        save(`img/site/ground-${name}.png`, sharp(bytes(await stage.call<string>("groundStrip", theme))).png({ palette: true }).toBuffer());
    }),
];
if (process.argv[2] !== "data") {
    await withStages(PAGES, async (stage) => {
        for (let task = tasks.shift(); task; task = tasks.shift()) await task(stage);
    });
    await Promise.all(jobs);
}

for (const { entry } of items) entry.sounds = itemSounds(entry.id);
const data: WikiData = { entries: [...items.map((i) => i.entry), ...maps, ...cosmetics.map((c) => c.entry)], passes, bundles, rules, sounds: generalSounds() };
const ids = data.entries.map((e) => e.id);
const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
if (twice.length) throw new Error(`Two entries share an id: ${twice.join(", ")}`);
await write("data/wiki.json", JSON.stringify(data));
await write("data/updates.json", JSON.stringify(readUpdates(data.entries)));

await drawIcons();

copy("ui/fantasy/wood-panel.png", "ui/wood-panel.png");
copy("ui/fantasy/wood-button.png", "ui/wood-button.png");
copy("ui/fantasy/wood-button-pressed.png", "ui/wood-button-pressed.png");
copy("fonts/Jersey15.woff2", "fonts/Jersey15.woff2");
copy("fonts/Jersey15-OFL.txt", "fonts/Jersey15-OFL.txt");
copy("logo.png", "favicon.png");
copy("social/traprush-og.png", "img/site/game-banner.png");
copy("sprites/ui/reffpixels/discord.png", "img/site/discord.png");
copy("sprites/ui/reffpixels/reddit.png", "img/site/reddit.png");
copy("sprites/ui/reffpixels/steam.png", "img/site/steam.png");
copy("sprites/ui/brand/github.png", "img/site/github.png");
copy("sprites/ui/brand/youtube.png", "img/site/youtube.png");
for (let i = 1; i <= rules.diamondPacks.length; i++) copy(`sprites/shop/diamond-pack-${i}.svg`, `img/site/diamonds-${i}.svg`);
copy("sprites/achievements/first_win.png", "img/site/first_win.png");
for (const shot of ["controls", "menu", "lobby", "pick", "build", "race", "knockout", "finish", "score"]) copy(`howto/${shot}.webp`, `img/howto/${shot}.webp`);

console.log(`Wrote ${data.entries.length} entries, ${jobs.length} pictures and ${process.argv[2] === "data" ? 0 : soundFiles.length} sounds.`);
