import type { Category, Entry } from "@traprush-wiki/types";
import { category, COSMETICS, find, groupBy, inCategory, slug } from "../data.ts";
import { html, Raw } from "../html.ts";
import { article, crumbs, inline, percent, tiles } from "../ui.ts";

const ITEM_GROUPS: Record<string, string> = {
    "Building blocks": "Solid things to stand on, climb and hide behind.",
    Traps: "Touch the deadly part and you are out for the round. You score when your trap catches somebody else.",
    "Movement and pickups": "These don't hurt anyone by themselves, but they change where players go.",
    Special: "Always free to take from the small crate under the Party Box.",
};
const GROUP_NOTES: Record<string, string> = {
    Free: "Everyone has these from the start.",
    Rewards: "Free for doing something outside a match.",
    "Battle Pass": "Unlocked by gaining levels in the battle pass.",
    Shop: "Sold for coins or diamonds.",
    Retired: "The first five skins of the game. They can't be bought anymore.",
    Unavailable: "There is no way to get these right now.",
};

const grouped = (entries: Entry[]) => entries.length
    ? html`${[...groupBy(entries, (e) => e.group)].map(([group, list]) => html`<section id="${slug(group)}"><h2>${group} <small>${list.length}</small></h2>
        ${(ITEM_GROUPS[group] ?? GROUP_NOTES[group]) && html`<p>${ITEM_GROUPS[group] ?? GROUP_NOTES[group]}</p>`}${tiles(list)}</section>`)}`
    : html`<p>Nothing matches this name.</p>`;

function itemTable(): Raw {
    const head = ["Item", "Size", "Solid", "Turning", "Party Box chance", "Map editor"];
    return html`<section id="compare"><h2>Compare all items</h2><p>Select a column to sort by it.</p><div class="scroll"><table class="sortable">
        <thead><tr>${head.map((h) => html`<th scope="col"><button type="button">${h}</button></th>`)}</tr></thead>
        <tbody>${inCategory("items").map((e) => html`<tr><td>${inline(e)}</td><td>${e.width} × ${e.height}</td><td>${e.solid ? "Yes" : "No"}</td><td>${e.turning}</td>
            <td data-value="${e.chance}">${e.chance ? percent(e.chance) : "Small crate"}</td><td>${e.editor ? "Yes" : "No"}</td></tr>`)}</tbody>
    </table></div></section>`;
}

export function categoryPage(cat: Category): Raw {
    const { name, blurb } = category(cat);
    const entries = inCategory(cat);
    const trail: [string, string][] = COSMETICS.includes(cat) ? [["Cosmetics", "/cosmetics/"]] : [];
    return html`<main class="page">
        ${crumbs(...trail, [name, `/${cat}/`])}
        <h1>${name}</h1>
        <p class="intro">${blurb}. ${entries.length} pages.</p>
        ${entries.length > 12 && html`<label class="filter">Filter <input type="search" data-filter placeholder="Type a name" /></label>`}
        <div data-results>${grouped(entries)}</div>
        ${cat === "items" && itemTable()}
    </main>`;
}

export const cosmeticsPage = () => article("Cosmetics", [["Cosmetics", "/cosmetics/"]],
    "Everything that changes how you look. None of it changes how you play: every skin has the same size and speed.",
    html`<div class="cards">${COSMETICS.map((cat) => html`<a class="card" href="/${cat}/"><img class="pixel" src="/${find(category(cat).icon)!.img}" alt="" width="84" height="84" /><b>${category(cat).name}</b><small>${inCategory(cat).length}</small></a>`)}
        <a class="card" href="/dressing-room/"><img class="pixel" src="/img/skins/golden-king.png" alt="" width="84" height="84" /><b>Dressing Room</b><small>Try them on</small></a></div>`,
    html`<section><h2>Where to get them</h2><ul>
        <li>The <a href="/shop/">shop</a> sells skins for coins or diamonds.</li>
        <li>The <a href="/pass/">battle pass</a> gives skins, hats and glasses as you level up.</li>
        <li>The <a href="/market/">market</a> lets you buy skins from other players.</li>
        <li>The <a href="/skins/void/">Void</a> and <a href="/skins/discord/">Discord</a> skins are free rewards.</li></ul></section>`);

export function mountCategory(root: HTMLElement, cat: Category) {
    const entries = inCategory(cat) as Entry[];
    const input = root.querySelector<HTMLInputElement>("[data-filter]");
    input?.addEventListener("input", () => {
        const query = input.value.trim().toLowerCase();
        root.querySelector("[data-results]")!.innerHTML = grouped(entries.filter((e) => e.name.toLowerCase().includes(query))).value;
    });
    const table = root.querySelector<HTMLTableElement>(".sortable");
    table?.querySelectorAll("th").forEach((th, column) => th.addEventListener("click", () => {
        const up = th.ariaSort !== "ascending";
        table.querySelectorAll("th").forEach((other) => (other.ariaSort = null));
        th.ariaSort = up ? "ascending" : "descending";
        const compare = (a: HTMLTableCellElement, b: HTMLTableCellElement) => a.dataset.value
            ? Number(a.dataset.value) - Number(b.dataset.value)
            : a.textContent!.trim().localeCompare(b.textContent!.trim(), "en", { numeric: true });
        const rows = [...table.tBodies[0].rows].sort((a, b) => compare(a.cells[column], b.cells[column]));
        table.tBodies[0].append(...(up ? rows : rows.reverse()));
    }));
}
