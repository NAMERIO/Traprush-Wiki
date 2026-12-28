import path from "node:path";
import sharp from "sharp";
import { gameDir, load, write } from "./game.ts";

const PIXELS = 8;
const TILE = 18;
const SYMBOL = 24;

export const enlarge = async (picture: Buffer) => {
    const { width, height } = await sharp(picture).metadata();
    return sharp(picture).resize(width * PIXELS, height * PIXELS, { kernel: "nearest" }).png({ palette: true }).toBuffer();
};
const save = async (name: string, picture: Buffer) =>
    write(`img/site/${name}.png`, await enlarge(await sharp(picture).trim({ background: "#0000", threshold: 0 }).png().toBuffer()));

type Palette = Record<string, string>;

const GOLD: Palette = { o: "#1c1f2e", Y: "#f4c542", L: "#fff3b0", D: "#c9862a", I: "#ffe07a" };
const CLOCK: Palette = { ...GOLD, I: "#fff1da", H: "#1c1f2e" };

const BOOT = [
    "............ooooooo.",
    ".oooo.......oRRRRro.",
    "oWWWWooo....oLLLLlo.",
    ".oWWWWWWoo..oRRRRro.",
    "..oooWWWWWooRRRRRro.",
    ".oWWWWWWWWWoRRRRRro.",
    "..oooWWwWWwoRRRRRroo",
    "...oWWWWWwooRRRRRRRo",
    "....ooooooo.oRRRRRRRoo..",
    "............oRRRRRRRRRoo",
    "............orRRRRRRRRRo",
    "............orrrrrrrrrro",
    "............oSSSSSSSSSSo",
    "............oooooooooooo",
];
const BOOT_COLORS: Palette = { o: "#1c1f2e", R: "#e2563f", r: "#a8392c", L: "#ffda7b", l: "#c9862a", W: "#ffffff", w: "#bcd3e0", S: "#fff1da" };

const BOX = [
    "..........oooo..........",
    ".........oQQQQo.........",
    ".........oQooQo.........",
    "..........ooQQo.........",
    "..ooooo....oQo....ooooo.",
    ".oFFFFFoo..ooo..ooFFFFFo",
    "oFFFFFFFFo.oQo.oFFFFFFFo",
    ".oofFFFFFFooooooFFFFFfoo",
    "...oofffoBBBBBBBBofffoo.",
    "....oooooooooooooooooo..",
    "....oNNNNNNNPPNNNNNNNo..",
    "....oNNNNNNNPPNNNNNNRo..",
    "....oNNNNNNNPPNNNNNNRo..",
    "....oNNNNNNNNNNNNNNNRo..",
    "....oNNNNNNNNNNNNNNNRo..",
    "....oNNNNNNNNNNNNNNNRo..",
    "....oRRRRRRRRRRRRRRRRo..",
    "....oooooooooooooooooo..",
];
const BOX_COLORS: Palette = { o: "#1c1f2e", F: "#e2b07a", f: "#c48d55", B: "#a8723f", N: "#d9a86c", R: "#bb8550", P: "#8f5f33", Q: "#ffda7b" };

const drawn = (rows: string[], palette: Palette) => {
    const width = Math.max(...rows.map((row) => row.length));
    const data = Buffer.from(rows.flatMap((row) => [...row.padEnd(width, ".")].flatMap((key) =>
        palette[key] ? [1, 3, 5].map((at) => Number.parseInt(palette[key].slice(at, at + 2), 16)).concat(255) : [0, 0, 0, 0])));
    return sharp(data, { raw: { width, height: rows.length, channels: 4 } }).png().toBuffer();
};

async function symbol(file: string, palette: Palette, inside?: [x: number, y: number], hands = false) {
    const alpha = await sharp(path.join(gameDir, `client/public/sprites/ui/pixelarticons/${file}.svg`))
        .resize(SYMBOL, SYMBOL, { kernel: "nearest" }).ensureAlpha().extractChannel(3).raw().toBuffer();
    const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < SYMBOL && y < SYMBOL && alpha[y * SYMBOL + x] > 127;
    const filled = new Set<string>();
    const queue = inside ? [inside] : [];
    for (let at = queue.pop(); at; at = queue.pop()) {
        const [x, y] = at;
        if (x < 0 || y < 0 || x >= SYMBOL || y >= SYMBOL) throw new Error(`${file} is open, so it can't be filled.`);
        if (solid(x, y) || filled.has(`${x},${y}`)) continue;
        filled.add(`${x},${y}`);
        queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    const color = (x: number, y: number) => {
        if (filled.has(`${x},${y}`)) return "I";
        if (hands && solid(x, y) && x > 4 && x < 19 && y > 4 && y < 19) return "H";
        if (solid(x, y)) return !solid(x, y - 1) ? "L" : solid(x, y + 1) ? "Y" : "D";
        return solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1) ? "o" : ".";
    };
    return drawn(Array.from({ length: SYMBOL + 2 }, (_, y) => Array.from({ length: SYMBOL + 2 }, (_, x) => color(x - 1, y - 1)).join("")), palette);
}

export async function drawIcons() {
    const art = await load("client/src/ui/pixelArt.ts");
    const { DIAMOND_TILE } = await load("shared/defs/diamondDefs.ts");
    const sheet = sharp(path.join(gameDir, "client/public/sprites/kenney/tiles.png"));
    const across = (await sheet.metadata()).width / TILE;
    const tile = (index: number) => sheet.clone()
        .extract({ left: (index % across) * TILE, top: Math.floor(index / across) * TILE, width: TILE, height: TILE }).png().toBuffer();
    await Promise.all(Object.entries({
        "battle-pass": drawn(art.PREMIUM_CROWN_ART, art.PREMIUM_CROWN_PALETTE),
        bundle: drawn(art.PRESENT_ART, art.PRESENT_PALETTE),
        market: symbol("label-solid", GOLD),
        scoring: symbol("trophy", GOLD, [12, 8]),
        timings: symbol("clock", CLOCK, [8, 8], true),
        movement: drawn(BOOT, BOOT_COLORS),
        "party-box": drawn(BOX, BOX_COLORS),
        shop: tile(28),
        "how-to-play": tile(10),
        "community-maps": tile(88),
        diamond: tile(DIAMOND_TILE),
    }).map(async ([name, picture]) => save(name, await picture)));
}
