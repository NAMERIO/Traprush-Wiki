import type { CosmeticEntry, Entry, ItemEntry, MapEntry, NamedSound } from "@traprush-wiki/types";
import { category, COSMETICS, find, updates } from "../data.ts";
import { html, Raw } from "../html.ts";
import { sounds } from "../sound.ts";
import { crumbs, cycleBar, day, image, infobox, navbox, section, wikiText } from "../ui.ts";
import { model } from "./dressing.ts";
import { passSources } from "./pass.ts";

const portrait = (entry: Entry) => html`<div class="stage ${entry.cat}">${image(entry, 192)}</div>`;

const cell = (label: string, body: Raw) => html`<figure>${body}<figcaption>${label}</figcaption></figure>`;
const picture = (entry: Entry, src: string, alt: string) => html`<div class="stage ${entry.cat}"><img class="pixel" src="/${src}" width="72" height="72" loading="lazy" alt="${alt}" /></div>`;

const mediaBox = (images: Raw, list: NamedSound[] = [], owner = "") =>
    html`<section id="media"><h3>${list.length ? "Images and sounds" : "Images"}</h3><div class="gallery">${images}</div>${list.length > 0 && sounds(list, owner)}</section>`;

function cosmeticImages(entry: CosmeticEntry): Raw {
    const { name, img, skin } = entry;
    if (skin) {
        return html`${cell("Standing", picture(entry, img, `${name}, standing`))}${cell("Walking", picture(entry, skin.walk, `${name}, walking`))}
            ${cell(`Color ${skin.color}`, html`<div class="stage" style="background:${skin.color}"></div>`)}`;
    }
    const wearers = entry.cat === "emojis" ? [] : ["skin-sprig", "skin-ninja"].map((id) => find(id) as CosmeticEntry);
    return html`${cell("Picture", picture(entry, img, name))}${wearers.map((w) =>
        cell(`On ${w.name}`, model({ skin: w, [entry.cat === "hats" ? "hat" : "glasses"]: entry })))}`;
}

export const clip = (entry: ItemEntry) => html`<picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="/${entry.clip.replace(".webp", "-still.webp")}" />
    <img class="pixel" src="/${entry.clip}" width="504" height="288" alt="${entry.name} in a race" />
</picture>`;

function itemBody(entry: ItemEntry): Raw {
    const touched = entry.id === "trigger-spikes";
    return html`${infobox(entry, portrait(entry), entry.info, false, mediaBox(cell("Picture", picture(entry, entry.img, entry.name)), entry.sounds, entry.name))}
        <p class="intro">${entry.text}</p>
        <figure>${clip(entry)}<figcaption>${entry.name} in action, recorded in the game.</figcaption></figure>
        ${entry.cycle && section("Timing", html`<p>${touched ? "What happens each time somebody sets it off:" : html`This repeats for the whole race. Every ${entry.name} on the course is in step, because they all start with the race. See <a href="/timings/">all trap timings</a>.`}</p>${cycleBar(entry.cycle, entry.name)}`)}
        ${section("Tips", html`<ul>${entry.tips.map((tip) => html`<li>${wikiText(tip)}</li>`)}</ul>`)}`;
}

const mapBody = (entry: MapEntry) => html`${infobox(entry, html`<a class="stage maps" href="/${entry.img}">${image(entry, 300)}</a>`, entry.info)}
    <p class="intro">${entry.text}</p>
    <p>The host picks the map for the room. Its layout is made fresh for every game, so these are only examples. Select a picture to see it in full size.</p>
    ${section("Example layouts", html`<div class="layouts">${entry.layouts.map((l, i) => html`<figure><a href="/${l.src}"><img class="pixel" src="/${l.src}" width="${l.w}" height="${l.h}" loading="lazy" alt="${entry.name}, example layout ${i + 1}" /></a></figure>`)}</div>`)}`;

function cosmeticBody(entry: CosmeticEntry): Raw {
    const { one } = category(entry.cat);
    const sources = [...passSources(entry), ...entry.sources.map((s) => html`${wikiText(s)}`)];
    const media = entry.skin
        ? html`<div class="stage skins walker">${image(entry, 192)}<img class="pixel" src="/${entry.skin.walk}" alt="" width="192" height="192" /></div>`
        : portrait(entry);
    const room = entry.cat !== "emojis" && `/dressing-room/?${entry.cat === "hats" ? "hat" : entry.cat === "skins" ? "skin" : "glasses"}=${entry.id}`;
    return html`${infobox(entry, media, entry.info, entry.rarity && html`<p class="rarity ${entry.rarity}">${entry.rarity}</p>`, mediaBox(cosmeticImages(entry)))}
        <p class="intro"><b>${entry.name}</b> is a ${one} in TrapRush.${entry.text && html` “${entry.text}”`}</p>
        ${section("How to get it", sources.length ? html`<ul>${sources.map((s) => html`<li>${s}</li>`)}</ul>` : html`<p>There is no way to get it right now.</p>`)}
        ${room && html`<p><a class="button" href="${room}">Try it on</a></p>`}`;
}

export function entryPage(entry: Entry): Raw {
    const { name } = category(entry.cat);
    const trail: [string, string][] = [...(COSMETICS.includes(entry.cat) ? [["Cosmetics", "/cosmetics/"] as [string, string]] : []), [name, `/${entry.cat}/`]];
    const history = updates.filter((u) => u.items.includes(entry.id));
    return html`<main class="page">${crumbs(...trail)}<h1>${entry.name}</h1>
        ${entry.cat === "items" ? itemBody(entry) : entry.cat === "maps" ? mapBody(entry) : cosmeticBody(entry)}
        ${history.length > 0 && section("History", html`<ul>${history.map((u) => html`<li>${day(u.date)}: <a href="/updates/#${u.date}">${u.title}</a></li>`)}</ul>`)}
        ${navbox(entry)}</main>`;
}
