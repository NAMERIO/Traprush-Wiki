import type { Category, CycleStep, Entry, InfoGroup } from "@traprush-wiki/types";
import { category, find, groupBy, inCategory, slug } from "./data.ts";
import { html, Raw } from "./html.ts";
import { GUIDES } from "./links.ts";

export const href = (entry: Entry) => `/${entry.cat}/${entry.id.replace(/^(skin|hat|glasses|emoji)-/, "")}/`;
export const groupHref = (cat: Category, group: string) => `/${cat}/#${slug(group)}`;
export const percent = (p: number) => `${Number((p * 100).toFixed(1))}%`;
export const count = (n: number) => n.toLocaleString("en-US");
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });

export function wikiText(text: string): Raw[] {
    return text.split(/(\[\[.+?\]\])/).map((part) => {
        const match = /^\[\[(.+?)(?:\|(.+))?\]\]$/.exec(part);
        if (!match) return html`${part}`;
        const entry = find(match[1]);
        const guide = GUIDES[match[1]];
        if (!entry && !guide) throw new Error(`Nothing is called ${match[1]}`);
        return html`<a href="${entry ? href(entry) : guide.url}">${match[2] ?? entry?.name ?? guide.label.toLowerCase()}</a>`;
    });
}
export const plainText = (text: string) =>
    text.replace(/\[\[(.+?)(?:\|(.+?))?\]\]/g, (_, id, label) => label ?? find(id)?.name ?? GUIDES[id].label.toLowerCase());

export const image = (entry: Entry, size: number) =>
    html`<img class="pixel" src="/${entry.img}" alt="" width="${size}" height="${size}" loading="lazy" decoding="async" />`;

export const tile = (entry: Entry, note = "") =>
    html`<a class="tile ${entry.cat}" href="${href(entry)}">
        <span class="stage">${image(entry, 96)}</span>
        <b>${entry.name}</b>${note && html`<small>${note}</small>`}
    </a>`;

export const tiles = (entries: Entry[]) => html`<div class="tiles ${entries[0]?.cat === "maps" && "wide-tiles"}">${entries.map((e) => tile(e))}</div>`;

export const inline = (entry: Entry) => html`<a class="inline" href="${href(entry)}">${image(entry, 28)}<span>${entry.name}</span></a>`;

export const coins = (n: number) => html`<span class="money"><img class="pixel" src="/img/items/coin.png" alt="" width="18" height="18" />${count(n)}<span class="hidden"> coins</span></span>`;
export const diamonds = (n: number) => html`<span class="money"><img class="pixel" src="/img/site/diamond.png" alt="" width="18" height="18" />${count(n)}<span class="hidden"> diamonds</span></span>`;

export const section = (title: string, body: Raw | Raw[] | false, id = slug(title)) =>
    body && html`<section id="${id}"><h2>${title}</h2>${body}</section>`;

export const panel = (title: string, body: Raw) => html`<section class="panel"><h2>${title}</h2>${body}</section>`;

export const infobox = (entry: Entry, media: Raw, groups: InfoGroup[], badge: Raw | false = false, extra: Raw | false = false) => html`<aside class="infobox">
    <h2>${entry.name}</h2>${media}${badge}
    ${groups.filter((g) => g.rows.length).map((g) => html`<h3>${g.title}</h3><dl>${g.rows.map(
        ([label, value]) => html`<div><dt>${label}</dt><dd>${wikiText(value)}</dd></div>`)}</dl>`)}${extra}
</aside>`;

export const crumbs = (...parts: [label: string, url: string][]) =>
    html`<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Wiki</a>${parts.map(([label, url]) => html` / <a href="${url}">${label}</a>`)}</nav>`;

export function navbox(entry: Entry): Raw {
    const { name } = category(entry.cat);
    return html`<nav class="navbox" aria-label="${name}"><h2><a href="/${entry.cat}/">${name}</a></h2>
        ${[...groupBy<Entry>(inCategory(entry.cat), (e) => e.group)].map(([group, list]) => html`<div><b>${group}</b><p>${list.map((e) =>
            html`<a href="${href(e)}" ${e === entry && html`aria-current="page"`}>${e.name}</a> `)}</p></div>`)}
    </nav>`;
}

export const table = (head: string[], rows: (Raw | string | number)[][], className = "") => html`<div class="scroll"><table class="${className}">
    <thead><tr>${head.map((h) => html`<th scope="col">${h}</th>`)}</tr></thead>
    <tbody>${rows.map((row) => html`<tr>${row.map((cell) => html`<td>${cell}</td>`)}</tr>`)}</tbody></table></div>`;

export const cycleLength = (cycle: CycleStep[]) => cycle.reduce((sum, step) => sum + step.seconds, 0);

export function cycleBar(cycle: CycleStep[], label: string): Raw {
    const total = cycleLength(cycle);
    const text = cycle.map((s) => `${s.label} ${Number(s.seconds.toFixed(2))} s`).join(", ");
    return html`<div class="cycle" role="img" aria-label="${label}: ${text}">
        <div>${cycle.map((s) => html`<span class="${s.kind}" style="flex:${s.seconds}" title="${s.label}: ${Number(s.seconds.toFixed(2))} s">${s.seconds / total > 0.14 && s.label}</span>`)}</div>
        <i style="animation-duration:${total}s"></i>
    </div>
    <ul class="key">${cycle.map((s) => html`<li><i class="${s.kind}"></i>${s.label} <b>${Number(s.seconds.toFixed(2))} s</b></li>`)}</ul>`;
}

export const article = (title: string, trail: [string, string][], intro: string, ...body: (Raw | false)[]) =>
    html`<main class="page">${crumbs(...trail)}<h1>${title}</h1><p class="intro">${wikiText(intro)}</p>${body}</main>`;
