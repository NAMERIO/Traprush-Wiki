import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";
import { build } from "vite";

const SITE = "https://wiki.traprush.io";
const BANNER = { url: "/img/site/game-banner.png", width: 1200, height: 630, card: "summary_large_image" };
const SHARE_SIZE = 512;
const SHARE_BACKGROUND = "#7ec4b4";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = path.join(root, "dist");
const temp = path.join(root, "node_modules/.prerender");

async function write(file, content) {
    const target = path.join(dist, file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, content);
}

async function each(items, limit, work) {
    const queue = [...items];
    await Promise.all(Array.from({ length: limit }, async () => {
        while (queue.length) await work(queue.pop());
    }));
}

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function replace(text, pattern, value) {
    if (!pattern.test(text)) throw new Error(`index.html has nothing that matches ${pattern}`);
    return text.replace(pattern, () => value);
}
const meta = (text, name, value) =>
    replace(text, new RegExp(`<meta (name|property)="${name}" content="[^"]*" />`), `<meta ${/^(description|twitter)/.test(name) ? "name" : "property"}="${name}" content="${escape(value)}" />`);

const shareUrl = (image) => `/share/${image.replace(/^img\//, "").replace(/\.\w+$/, "")}.png`;
async function sharePicture(image) {
    const file = path.join(dist, image);
    const inner = SHARE_SIZE - 64;
    const picture = await sharp(file).resize(inner, inner, { fit: "contain", background: "#0000", kernel: "nearest" }).png().toBuffer();
    await write(shareUrl(image), await sharp(picture)
        .extend({ top: 32, bottom: 32, left: 32, right: 32, background: SHARE_BACKGROUND })
        .flatten({ background: SHARE_BACKGROUND })
        .png({ palette: true })
        .toBuffer());
}

await build({
    root,
    logLevel: "warn",
    build: { ssr: "src/prerender.ts", outDir: temp, emptyOutDir: true, copyPublicDir: false, rollupOptions: { output: { entryFileNames: "prerender.js" } } },
});
const wiki = await import(pathToFileURL(path.join(temp, "prerender.js")).href);
await rm(temp, { recursive: true });
wiki.setJsonReader(async (file) => JSON.parse(await readFile(path.join(dist, "data", file), "utf8")));
await wiki.loadWiki();

const shell = await readFile(path.join(dist, "index.html"), "utf8");
const noindex = (text) => replace(text, /<meta name="theme-color"/, `<meta name="robots" content="noindex" />\n    <meta name="theme-color"`);
await write("404.html", noindex(shell));

const chromed = replace(
    replace(shell, /<header id="header"><\/header>/, `<header id="header">${wiki.header().value}</header>`),
    /<footer id="footer"><\/footer>/, `<footer id="footer">${wiki.footer().value}</footer>`,
);

const images = new Set();
const sitemap = [];
const paths = wiki.allPaths();
await each(paths, 32, async (url) => {
    const page = wiki.resolvePage(url);
    if (page.title === "Page not found") throw new Error(`${url} has no page`);
    let text = replace(chromed, /<div id="main" tabindex="-1">.*?<\/div>/s, `<div id="main" tabindex="-1" data-built="${escape(url)}" data-seasons="${wiki.seasonStamp()}">${page.body.value}</div>`);
    text = meta(text, "og:url", SITE + url);
    if (page.title) {
        text = replace(text, /<title>.*?<\/title>/, `<title>${escape(wiki.pageTitle(page))}</title>`);
        text = meta(text, "og:title", page.title);
        text = meta(text, "og:image:alt", page.title);
    }
    if (page.description) {
        text = meta(text, "description", page.description);
        text = meta(text, "og:description", page.description);
    }
    const picture = page.image ? { url: shareUrl(page.image), width: SHARE_SIZE, height: SHARE_SIZE, card: "summary" } : BANNER;
    if (page.image) images.add(page.image);
    text = meta(text, "og:image", SITE + picture.url);
    text = meta(text, "og:image:width", String(picture.width));
    text = meta(text, "og:image:height", String(picture.height));
    text = meta(text, "twitter:card", picture.card);
    text = page.hidden ? noindex(text) : replace(text, /<\/title>/, `</title>\n    <link rel="canonical" href="${SITE}${url}" />`);
    await write(`${decodeURIComponent(url)}index.html`, text);
    if (!page.hidden) sitemap.push(url);
});

const names = new Map();
for (const image of images) {
    const other = names.get(shareUrl(image));
    if (other) throw new Error(`${image} and ${other} would share one preview picture`);
    names.set(shareUrl(image), image);
}
await each(images, 8, sharePicture);

await write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.sort().map((url) => `<url><loc>${SITE}${url}</loc></url>`).join("\n")}
</urlset>
`);
await write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Wrote ${paths.length} pages, ${images.size} preview pictures and a sitemap of ${sitemap.length}.`);
