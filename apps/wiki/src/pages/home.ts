import type { Entry } from "@traprush-wiki/types";
import { currentSeason, find, groupBy, inCategory, isOver, updates, wiki } from "../data.ts";
import { html, Raw } from "../html.ts";
import { DISCORD_URL, GAME_URL, REDDIT_URL, STEAM_URL, WIKI_REPO_URL, YOUTUBE_URL } from "../links.ts";
import { day, groupHref, href, inline, panel, tiles } from "../ui.ts";
import { updateEntry } from "./guides.ts";

const CARDS: [label: string, url: string, picture: string][] = [
    ["Items & Traps", "/items/", "img/items/saw.png"],
    ["Maps", "/maps/", "img/maps/forest-1.webp"],
    ["Skins", "/skins/", "img/skins/sprig.png"],
    ["Hats", "/hats/", "img/hats/top-hat.png"],
    ["Glasses", "/glasses/", "img/glasses/pixel-shades.png"],
    ["Dressing Room", "/dressing-room/", "img/skins/golden-king.png"],
    ["How to Play", "/how-to-play/", "img/site/how-to-play.png"],
    ["Scoring", "/scoring/", "img/site/scoring.png"],
    ["Movement", "/movement/", "img/site/movement.png"],
    ["Trap Timings", "/timings/", "img/site/timings.png"],
    ["Party Box Odds", "/party-box/", "img/site/party-box.png"],
    ["Community Maps", "/map-editor/", "img/site/community-maps.png"],
    ["Battle Pass", "/pass/", "img/site/battle-pass.png"],
    ["Shop", "/shop/", "img/site/shop.png"],
    ["Bundles", "/shop/#bundles", "img/site/bundle.png"],
    ["Market", "/market/", "img/site/market.png"],
];

const card = ([label, url, picture]: [string, string, string]) =>
    html`<a class="card" href="${url}"><img class="pixel" src="/${picture}" alt="" width="84" height="84" /><b>${label}</b></a>`;

const FEATURED = ["homing-turret", "cannon", "black-hole", "orbit-saw", "flamethrower", "teleporter"];

export function home(): Raw {
    const latest = updates.flatMap((u) => u.items).map(find).filter((e): e is Entry => e?.cat === "items").slice(0, 7);
    const season = currentSeason();
    return html`<main class="home">
        <section class="hero">
            <h1><span>TrapRush</span> <small>Wiki</small></h1>
            <p>Every trap, every number, every hat.</p>
        </section>
        <div class="columns">
            <div>
                ${panel("Welcome!", html`<p><a href="${GAME_URL}">TrapRush</a> is a free multiplayer party platformer for ${wiki.rules.room.min} to ${wiki.rules.room.max} players. Each round, everyone adds one item to the same course. Then you all race to the flag at once. Make it there while your friends don't, and you score.</p>
                    <p>New here? Read <a href="/how-to-play/">how to play</a>. Want to win? Learn the <a href="/scoring/">scoring</a> and the <a href="/timings/">trap timings</a>.</p>`)}
                ${panel("Explore", html`<div class="cards">${CARDS.map(card)}</div>`)}
                ${panel("Featured Traps", tiles(FEATURED.map((id) => find(id)!)))}
                ${panel("All Items", html`<dl class="index">${[...groupBy(inCategory("items"), (e) => e.group)].map(([group, list]) =>
                    html`<dt><a href="${groupHref("items", group)}">${group}</a></dt><dd>${list.map(inline)}</dd>`)}</dl>`)}
                ${panel("Community", html`<div class="cards small">
                    ${card(["Play TrapRush", GAME_URL, "favicon.png"])}
                    ${card(["Discord", DISCORD_URL, "img/site/discord.png"])}
                    ${card(["Reddit", REDDIT_URL, "img/site/reddit.png"])}
                    ${card(["YouTube", YOUTUBE_URL, "img/site/youtube.png"])}
                    ${card(["Steam", STEAM_URL, "img/site/steam.png"])}
                    ${card(["Wiki Source", WIKI_REPO_URL, "img/site/github.png"])}
                </div>`)}
            </div>
            <div>
                ${season && panel("Battle Pass", html`<a class="season" href="/pass/"><img class="pixel" src="/img/site/battle-pass.png" alt="" width="72" height="72" /><span><b>${season.name}</b><small>${isOver(season) ? "Ended" : "Ends"} ${day(season.endsAt)}</small></span></a>`)}
                ${panel("Newest Items", html`<div class="newest">${latest.map((e) => html`<a class="inline" href="${href(e)}"><img class="pixel" src="/${e.img}" alt="" width="28" height="28" />${e.name}</a>`)}</div>`)}
                ${panel("What's New", html`${updates.slice(0, 4).map((u) => updateEntry(u, 3))}<p><a href="/updates/">Full update history</a></p>`)}
            </div>
        </div>
    </main>`;
}
