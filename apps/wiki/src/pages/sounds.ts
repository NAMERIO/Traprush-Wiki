import { inCategory, wiki } from "../data.ts";
import { html, Raw } from "../html.ts";
import { sounds } from "../sound.ts";
import { article, inline, section } from "../ui.ts";

export function soundsPage(): Raw {
    const general = new Set(wiki.sounds.flatMap((g) => g.sounds.map((s) => s.src)));
    const heard = inCategory("items").map((entry) => ({ entry, own: entry.sounds.filter((s) => !general.has(s.src)) })).filter(({ own }) => own.length);
    return article("Sounds", [["Sounds", "/sounds/"]], "Listen to the sound effects of TrapRush. Learn the warnings and you can dodge a trap before you see it.",
    ...wiki.sounds.map((group) => section(group.title, sounds(group.sounds)) as Raw),
    section("Items & Traps", html`${heard.map(({ entry, own }) => html`<div class="heard"><h3>${inline(entry)}</h3>${sounds(own, entry.name)}</div>`)}`));
}
