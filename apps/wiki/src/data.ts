import type { Category, CosmeticEntry, Entry, ItemEntry, MapEntry, PassSeason, Update, WikiData } from "@traprush-wiki/types";

export const CATEGORIES: { id: Category; name: string; one: string; blurb: string; icon: string }[] = [
    { id: "items", name: "Items & Traps", one: "item", blurb: "Everything you can place on the course", icon: "saw" },
    { id: "maps", name: "Maps", one: "map", blurb: "The six themes, with a new layout every game", icon: "forest" },
    { id: "skins", name: "Skins", one: "skin", blurb: "Every character and how to get it", icon: "skin-sprig" },
    { id: "hats", name: "Hats", one: "hat", blurb: "Wear one with any skin", icon: "hat-top-hat" },
    { id: "glasses", name: "Glasses", one: "pair of glasses", blurb: "Wear a pair with any skin", icon: "glasses-pixel-shades" },
    { id: "emojis", name: "Emojis", one: "chat emoji", blurb: "The pixel emojis of the room chat", icon: "emoji-tears-of-joy" },
];

export const COSMETICS: Category[] = ["skins", "hats", "glasses", "emojis"];

type EntryOf<C extends Category> = C extends "items" ? ItemEntry : C extends "maps" ? MapEntry : CosmeticEntry;

export let wiki: WikiData;
export let updates: Update[];
const byId = new Map<string, Entry>();

let readJson = async (file: string) => {
    const res = await fetch(`/data/${file}`);
    if (!res.ok) throw new Error(`${file}: ${res.status}`);
    return res.json();
};
export const setJsonReader = (reader: typeof readJson) => (readJson = reader);

export async function loadWiki() {
    [wiki, updates] = await Promise.all([readJson("wiki.json"), readJson("updates.json")]);
    for (const entry of wiki.entries) byId.set(entry.id, entry);
}

export const find = (id: string) => byId.get(id);
export const category = (cat: Category) => CATEGORIES.find((c) => c.id === cat)!;
export const inCategory = <C extends Category>(cat: C) => wiki.entries.filter((e) => e.cat === cat) as EntryOf<C>[];

export function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
    const groups = new Map<string, T[]>();
    for (const item of items) groups.set(key(item), [...(groups.get(key(item)) ?? []), item]);
    return groups;
}

export const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const startedSeasons = () => wiki.passes
    .filter((season) => Date.parse(season.startsAt) <= Date.now())
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
export const currentSeason = (): PassSeason | undefined => startedSeasons()[0];
export const isOver = (season: PassSeason) => season !== currentSeason() || Date.parse(season.endsAt) <= Date.now();
export const seasonUrl = (season: PassSeason) => `/pass/${slug(season.name)}/`;
export const seasonStamp = () => startedSeasons().map((season) => `${season.id}${isOver(season) ? "-over" : ""}`).join(" ");
