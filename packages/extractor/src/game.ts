import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const root = path.join(here, "../../..");
export const outDir = path.join(root, "apps/wiki/public");
export const gameDir = path.resolve(root, process.env.TRAPRUSH_DIR ?? "../traprush");
if (!fs.existsSync(path.join(gameDir, "shared/defs/itemDefs.ts"))) {
    throw new Error(`The game was not found in ${gameDir}. Set TRAPRUSH_DIR to its folder.`);
}

export const load = (file: string): Promise<any> => import(pathToFileURL(path.join(gameDir, file)).href);
export const read = (file: string) => fs.readFileSync(path.join(gameDir, file), "utf8");

export async function write(file: string, content: string | Buffer) {
    const target = path.join(outDir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
}

export function copy(from: string, to: string) {
    const target = path.join(outDir, to);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(gameDir, "client/public", from), target);
}
