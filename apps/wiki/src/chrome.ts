import { COSMETICS, category, wiki } from "./data.ts";
import { html, Raw } from "./html.ts";
import { DISCORD_URL, GAME_URL, REDDIT_URL, STEAM_URL, WIKI_REPO_URL, YOUTUBE_URL } from "./links.ts";
import { groupHref } from "./ui.ts";

const MENUS: [string, [label: string, url: string][]][] = [
    ["Items", [["All Items & Traps", "/items/"], ...["Building blocks", "Traps", "Movement and pickups", "Special"].map((g): [string, string] => [g, groupHref("items", g)]), ["Trap Timings", "/timings/"], ["Party Box Odds", "/party-box/"]]],
    ["Maps", [["All Maps", "/maps/"], ["Community Maps", "/map-editor/"]]],
    ["Cosmetics", [["All Cosmetics", "/cosmetics/"], ...COSMETICS.map((c): [string, string] => [category(c).name, `/${c}/`]), ["Dressing Room", "/dressing-room/"]]],
    ["Guides", [["How to Play", "/how-to-play/"], ["Scoring", "/scoring/"], ["Movement", "/movement/"], ["Levels & Challenges", "/levels/"], ["Sounds", "/sounds/"], ["Update History", "/updates/"]]],
    ["Shop", [["Shop & Bundles", "/shop/"], ["Battle Pass", "/pass/"], ["Coins & Diamonds", "/coins/"], ["Player Market", "/market/"]]],
    ["Community", [["Play TrapRush", GAME_URL], ["Leaderboard", `${GAME_URL}/stats.html`], ["Discord", DISCORD_URL], ["Reddit", REDDIT_URL], ["YouTube", YOUTUBE_URL], ["Steam", STEAM_URL], ["Wiki Source", WIKI_REPO_URL]]],
];

const ICONS = {
    shuffle: "M3 6h4v2H3zM7 8h2v2H7zM9 10h2v4H9zM11 14h2v2h-2zM13 16h6v2h-6zM17 14h2v2h-2zM17 18h2v2h-2zM3 16h4v2H3zM7 14h2v2H7zM11 8h2v2h-2zM13 6h6v2h-6zM17 4h2v2h-2zM17 8h2v2h-2zM19 6h2v2h-2zM19 16h2v2h-2z",
    moon: "M9 3h5v2h-3v2H9v6h2v2h2v2h6v-2h2v3h-2v2h-2v2H9v-2H7v-2H5v-2H3V9h2V7h2V5h2z",
    expand: "M3 3h7v2H5v5H3zM14 3h7v7h-2V5h-5zM3 14h2v5h5v2H3zM19 14h2v7h-7v-2h5z",
    search: "M7 4h6v2H7zM5 6h2v2H5zM3 8h2v6H3zM5 14h2v2H5zM7 16h6v2H7zM13 6h2v2h-2zM15 8h2v6h-2zM13 14h2v2h-2zM15 16h2v2h-2zM17 18h2v2h-2zM19 20h2v2h-2z",
};
const icon = (name: keyof typeof ICONS) => html`<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="${ICONS[name]}" /></svg>`;

export const header = (): Raw => html`<div class="top">
        <a class="brand" href="/"><span>TrapRush</span> <small>Wiki</small></a>
        <form class="search" role="search" action="/search/">${icon("search")}<input type="search" name="q" placeholder="Search ${wiki.entries.length} pages" aria-label="Search the wiki" autocomplete="off" />
            <div class="suggestions" hidden></div></form>
        <div class="tools">
            <a href="/random/" title="Random page" aria-label="Random page">${icon("shuffle")}</a>
            <button type="button" data-night title="Night" aria-label="Night">${icon("moon")}</button>
            <button type="button" data-wide title="Full width" aria-label="Full width">${icon("expand")}</button>
            <a class="button play" href="${GAME_URL}">Play</a>
        </div>
    </div>
    <nav class="menu" aria-label="Main">${MENUS.map(([name, links]) => html`<details name="menu"><summary>${name}</summary><div>${links.map(([label, url]) => html`<a href="${url}">${label}</a>`)}</div></details>`)}</nav>`;

export const footer = (): Raw => html`<div class="turf"></div><p>The wiki of <a href="${GAME_URL}">TrapRush</a>. Pictures, sounds and numbers come straight from the game.
    <a href="/attribution.txt">Artwork credits</a> · <a href="${GAME_URL}/privacy.html">Privacy policy</a> · <a href="${WIKI_REPO_URL}">Wiki source</a></p>`;
