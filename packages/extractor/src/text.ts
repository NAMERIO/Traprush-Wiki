import { read } from "./game.ts";

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
export const squash = (text: string) => text.replace(/\s+/g, " ").trim();
export const plain = (markup: string) => squash(markup.replace(/<[^>]+>/g, " ")).replace(/ ([.,])/g, "$1").replace(/&#?\w+;/g, (e) => ENTITIES[e] ?? e);

export const num = (value: number, digits = 2) => String(Number(value.toFixed(digits)));
export const seconds = (value: number) => `${num(value)} ${value === 1 ? "second" : "seconds"}`;
export const tiles = (value: number) => `${num(value, 1)} ${value === 1 ? "tile" : "tiles"}`;
export const speed = (value: number) => `${num(value, 1)} tiles per second`;

export interface Guide {
    group: string;
    text: string;
}

export function itemGuide(): Map<string, Guide> {
    const page = read("client/how-to-play.html");
    const guide = new Map<string, Guide>();
    const body = page.slice(page.indexOf("<h3>Building blocks</h3>"));
    for (const [, group, list] of body.matchAll(/<h3>([^<]+)<\/h3>\s*<dl class="guide-terms">([\s\S]*?)<\/dl>/g)) {
        for (const [, name, text] of list.matchAll(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)) {
            guide.set(plain(name), { group: plain(group), text: plain(text) });
        }
    }
    const { group } = guide.get("Trigger Spikes")!;
    guide.set("Trigger Spikes", { group, text: "A block with a safe top. Touch the plates on its sides or bottom and spikes shoot out of the top for a second." });
    return guide;
}
