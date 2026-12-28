import type { Entry } from "@traprush-wiki/types";
import { CATEGORIES, category, currentSeason, find, inCategory, seasonUrl, startedSeasons, wiki } from "./data.ts";
import { html, Raw } from "./html.ts";
import { categoryPage, cosmeticsPage, mountCategory } from "./pages/category.ts";
import { dressingRoom, mountDressingRoom } from "./pages/dressing.ts";
import { coinsPage, levelsPage, marketPage, shopPage } from "./pages/economy.ts";
import { entryPage } from "./pages/entry.ts";
import { howToPlay, mapEditor, movement, mountPartyBox, partyBox, scoring, timings, updatesPage } from "./pages/guides.ts";
import { home } from "./pages/home.ts";
import { passPage, passSources } from "./pages/pass.ts";
import { soundsPage } from "./pages/sounds.ts";
import { href, plainText, tiles } from "./ui.ts";

export interface Page {
    title: string;
    body: Raw;
    description?: string;
    image?: string;
    hidden?: boolean;
    mount?: (root: HTMLElement) => void;
}

export const SITE_NAME = "TrapRush Wiki";
export const pageTitle = (page: Page) => (page.title ? `${page.title} | ${SITE_NAME}` : SITE_NAME);

export const pathParts = (path: string) =>
    path.split("/").filter(Boolean).map((part) => {
        try {
            return decodeURIComponent(part);
        } catch {
            return part;
        }
    });

export function search(text: string): Entry[] {
    const query = text.trim().toLowerCase();
    if (!query) return [];
    const score = (name: string) => (name === query ? 0 : name.startsWith(query) ? 1 : name.includes(` ${query}`) ? 2 : 3);
    return wiki.entries
        .filter((e) => e.name.toLowerCase().includes(query))
        .sort((a, b) => score(a.name.toLowerCase()) - score(b.name.toLowerCase()) || a.name.length - b.name.length);
}
export const searchUrl = (query: string) => `/search/?q=${encodeURIComponent(query)}`;

const GUIDE_PAGES: Record<string, () => Omit<Page, "hidden">> = {
    "how-to-play": () => ({ title: "How to Play", body: howToPlay(), description: "How a round of TrapRush works: pick an item, build it into the course, then race to the flag. With all controls and room settings.", image: "img/site/how-to-play.png" }),
    scoring: () => ({ title: "Scoring", body: scoring(), description: `Every way to score points in TrapRush, and how the first player to ${wiki.rules.scoring.winScore} wins.`, image: "img/site/scoring.png" }),
    movement: () => ({ title: "Movement", body: movement(), description: "How far and how high you can jump in TrapRush, measured in the game: double jumps, wall jumps, crouching and more.", image: "img/site/movement.png" }),
    timings: () => ({ title: "Trap Timings", body: timings(), description: "When every trap in TrapRush fires, rests and resets, in seconds.", image: "img/site/timings.png" }),
    "party-box": () => ({ title: "Party Box Odds", body: partyBox(), mount: mountPartyBox, description: "The chance of every item in TrapRush's Party Box, for any number of players.", image: "img/site/party-box.png" }),
    "map-editor": () => ({ title: "Community Maps", body: mapEditor(), description: "How to build, publish and race community maps in TrapRush, with every limit of the map editor.", image: "img/site/community-maps.png" }),
    levels: () => ({ title: "Levels & Challenges", body: levelsPage(), description: "How to earn XP in TrapRush, the XP for every level, all daily challenges and achievements.", image: "img/site/first_win.png" }),
    sounds: () => ({ title: "Sounds", body: soundsPage(), description: "Listen to the sound effects of TrapRush: every trap, item, jump and countdown.", image: "img/items/spring.png" }),
    updates: () => ({ title: "Update History", body: updatesPage(), description: "Everything that was added to TrapRush, newest first.", image: "img/items/jetpack.png" }),
    shop: () => ({ title: "Shop & Bundles", body: shopPage(), description: "Every skin and bundle in the TrapRush shop, with prices in coins and diamonds.", image: "img/site/shop.png" }),
    coins: () => ({ title: "Coins & Diamonds", body: coinsPage(), description: "How to earn coins and get diamonds in TrapRush, and what to spend them on.", image: "img/items/coin.png" }),
    market: () => ({ title: "Player Market", body: marketPage(), description: "How to buy and sell skins with other players in TrapRush, and which skins can be sold.", image: "img/site/market.png" }),
    pass: () => ({ title: "Battle Pass", body: passPage(), description: `Every reward of ${currentSeason()?.name ?? "every season"}, the TrapRush battle pass, with the XP you need for each level.`, image: "img/site/battle-pass.png" }),
    "dressing-room": () => ({ title: "Dressing Room", body: dressingRoom(), mount: mountDressingRoom, description: "Try on every skin, hat and pair of glasses in TrapRush.", image: "img/hats/wizard-hat.png" }),
    cosmetics: () => ({ title: "Cosmetics", body: cosmeticsPage(), description: "Every skin, hat, pair of glasses and emoji in TrapRush.", image: "img/skins/galaxy.png" }),
};

const notFound = (what: string): Page => ({
    title: "Page not found", hidden: true,
    body: html`<main class="page"><h1>Page not found</h1><p>There is no page for “${what}”. Search for it above or go back to the <a href="/">main page</a>.</p></main>`,
});

function describe(entry: Entry): string {
    const { one } = category(entry.cat);
    const text = `${entry.name}, a ${one} in TrapRush. ${entry.text}`.trim();
    if ("sources" in entry) return `${text} ${passSources(entry)[0]?.value.replace(/<[^>]+>/g, "") ?? plainText(entry.sources[0] ?? "")}`.trim();
    return text;
}

export function resolvePage(path: string, query = new URLSearchParams()): Page {
    const parts = pathParts(path);
    const [first, second] = parts;
    if (!first) return { title: "", body: home() };
    const missing = notFound(parts.at(-1)!);
    if (parts.length > 2) return missing;
    if (first === "pass" && second) {
        const season = startedSeasons().find((s) => seasonUrl(s) === `/pass/${second}/`);
        return season ? {
            title: season.name, body: passPage(season, season.name), image: "img/site/battle-pass.png",
            description: `Every reward of ${season.name}, a TrapRush battle pass, with the XP for each level.`,
        } : missing;
    }
    if (Object.hasOwn(GUIDE_PAGES, first)) return second ? missing : GUIDE_PAGES[first]();
    if (first === "random" && !second) return { title: "Random page", hidden: true, body: html`<p class="loading">Picking a page…</p>` };
    if (first === "search" && !second) {
        const text = query.get("q") ?? "";
        const found = search(text);
        return {
            title: text ? `Search: ${text}` : "Search", hidden: true,
            body: html`<main class="page"><h1>Search results</h1><p>${text ? html`${found.length} ${found.length === 1 ? "page matches" : "pages match"} “${text}”.` : "Type a name in the search box above."}</p>${tiles(found)}</main>`,
        };
    }
    const cat = CATEGORIES.find((c) => c.id === first);
    if (!cat) return missing;
    if (!second) {
        return {
            title: cat.name, body: categoryPage(cat.id), image: find(cat.icon)!.img,
            description: `${cat.name} in TrapRush. ${cat.blurb}.`, mount: (root) => mountCategory(root, cat.id),
        };
    }
    const entry = (inCategory(cat.id) as Entry[]).find((e) => href(e) === `/${cat.id}/${second}/`);
    return entry ? { title: entry.name, body: entryPage(entry), description: describe(entry), image: entry.img } : missing;
}

export const allPaths = () => [
    "/", "/search/", "/random/",
    ...Object.keys(GUIDE_PAGES).map((id) => `/${id}/`),
    ...startedSeasons().map(seasonUrl),
    ...CATEGORIES.map(({ id }) => `/${id}/`),
    ...wiki.entries.map(href),
];
