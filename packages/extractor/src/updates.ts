import type { Entry, Update } from "@traprush-wiki/types";
import { read } from "./game.ts";
import { plain, squash } from "./text.ts";

const SITE = "https://traprush.io";

function clean(markup: string): string {
    return squash(markup.replace(/<(\/?)(\w+)([^>]*)>/g, (_, close, tag, attributes) => {
        if (tag === "strong") return `<${close}b>`;
        if (tag !== "a") return "";
        if (close) return "</a>";
        const url = new URL(/href="([^"]+)"/.exec(attributes)![1], SITE);
        if (url.protocol !== "https:") throw new Error(`The updates page has an odd link: ${url}`);
        return `<a href="${url.href.replace(/"/g, "%22")}">`;
    })).replace(/ <\/(a|b)>/g, "</$1>");
}

export function readUpdates(entries: Entry[]): Update[] {
    const items = entries.filter((e) => e.cat === "items" || e.cat === "maps");
    return [...read("client/updates.html").matchAll(/<article class="update-entry">([\s\S]*?)<\/article>/g)].map(([, body]) => {
        const lines = [...body.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, line]) => clean(line));
        const bold = [...body.matchAll(/<strong>([\s\S]*?)<\/strong>/g)].map(([, name]) => plain(name));
        return {
            title: plain(/<h2>([\s\S]*?)<\/h2>/.exec(body)![1]),
            date: /datetime="([^"]+)"/.exec(body)![1],
            lines,
            items: items.filter((e) => bold.includes(e.name)).map((e) => e.id),
        };
    });
}
