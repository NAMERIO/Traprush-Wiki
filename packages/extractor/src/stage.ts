import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createServer } from "vite";
import { gameDir, load } from "./game.ts";

const stageDir = fileURLToPath(new URL("../stage", import.meta.url));

export interface Stage {
    call<T>(name: string, ...args: unknown[]): Promise<T>;
}

export async function withStages(count: number, work: (stage: Stage) => Promise<void>) {
    const { atlasPlugin } = await load("client/atlas/vitePlugin.ts");
    const server = await createServer({
        root: stageDir,
        configFile: false,
        logLevel: "warn",
        cacheDir: path.join(stageDir, "../node_modules/.stage"),
        plugins: [atlasPlugin(path.join(gameDir, "client/public/sprites")), {
            name: "share-sound-tables",
            enforce: "pre",
            transform: (code, id) => (id.endsWith("client/src/audioManager.ts") ? `${code}\nexport { SAMPLES, SOUNDS };` : undefined),
        }],
        define: { IS_DEV: "false", GAME_VERSION: '"wiki"' },
        resolve: { alias: { "@game": gameDir, "pixi.js": path.join(gameDir, "client/node_modules/pixi.js") } },
        server: { port: 0, hmr: false, watch: null, fs: { strict: false } },
    });
    await server.listen();
    const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "chrome" });
    const open = async (): Promise<Stage> => {
        const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
        page.on("console", (message) => ["warning", "error"].includes(message.type()) && console.warn("stage:", message.text()));
        page.on("pageerror", (error) => console.error("stage:", error));
        await page.goto(server.resolvedUrls!.local[0]);
        await page.waitForFunction("window.stage", undefined, { timeout: 120_000 });
        return {
            call: (name, ...args) => page.evaluate(([fn, list]) => (window as any).stage[fn as string](...(list as unknown[])), [name, args] as const),
        };
    };
    try {
        const first = await open();
        const stages = [first, ...(await Promise.all(Array.from({ length: count - 1 }, open)))];
        await Promise.all(stages.map(work));
    } finally {
        await browser.close();
        await server.close();
    }
}

export const bytes = (url: string) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
