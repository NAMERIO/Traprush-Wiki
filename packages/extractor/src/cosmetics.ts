import type { Bundle, CosmeticEntry, PassReward, PassSeason, Rarity } from "@traprush-wiki/types";
import { load } from "./game.ts";
import { slug } from "./items.ts";

const { SkinDefs, skinTypes } = await load("shared/defs/skinDefs.ts");
const { HatDefs, hatTypes } = await load("shared/defs/hatDefs.ts");
const { GlassesDefs, glassesTypes } = await load("shared/defs/glassesDefs.ts");
const { EmojiDefs } = await load("shared/defs/emojiDefs.ts");
const shop = await load("shared/defs/bundleDefs.ts");
const pass = await load("shared/defs/passDefs.ts");
const unlock = await load("shared/defs/unlockDefs.ts");

export const skinId = (skin: string) => `skin-${slug(SkinDefs[skin].name)}`;
export const hatId = (hat: string) => `hat-${slug(HatDefs[hat].name)}`;
export const glassesId = (glasses: string) => `glasses-${slug(GlassesDefs[glasses].name)}`;

const rewardId = (reward: any): string | undefined =>
    "skin" in reward ? skinId(reward.skin) : "hat" in reward ? hatId(reward.hat) : "glasses" in reward ? glassesId(reward.glasses) : undefined;

export function readPasses(): PassSeason[] {
    return pass.passTypes.map((id: string) => {
        const def = pass.getPassDef(id);
        const maxLevel = pass.passMaxLevel(id);
        const track = (name: string): PassReward[] =>
            pass.passTiers(id, name).map(({ level, reward }: any) => ({ level, item: rewardId(reward), diamonds: reward.diamonds }));
        return {
            id, name: def.name, startsAt: def.startsAt, endsAt: def.endsAt, premiumPrice: def.premiumPrice,
            allLevelsPrice: pass.passBundlePrice(id), maxLevel, totalXp: pass.passXpToReach(id, maxLevel),
            levelXp: Array.from({ length: maxLevel - 1 }, (_, i) => pass.passXpToNext(id, i + 1)),
            normal: track("normal"), premium: track("premium"),
        };
    });
}

export function readBundles(): Bundle[] {
    return shop.bundleTypes.map((id: string) => {
        const { name, price, skins } = shop.BundleDefs[id];
        return { name, price, value: shop.bundleValue(id), discount: shop.bundleDiscount(id), items: skins.map(skinId) };
    });
}

export interface Art {
    entry: CosmeticEntry;
    frame: string;
    walk?: string;
}

export function readCosmetics(passes: PassSeason[], bundles: Bundle[]): Art[] {
    const inPass = (id: string) => passes.some((season) => [...season.normal, ...season.premium].some((r) => r.item === id));
    const where = (id: string, free: boolean) => free ? "Free" : inPass(id) ? "Battle Pass" : "Unavailable";

    const skins: Art[] = skinTypes.map((key: string, index: number) => {
        const def = SkinDefs[key];
        const id = skinId(key);
        const offer = shop.ShopSkinDefs[key];
        const free = unlock.UnlockedSkins.includes(key);
        const sources: string[] = [];
        let group = where(id, free);
        let trade = "No";
        if (free) sources.push("Free for everyone, guests included.");
        if (key === unlock.ReferralSkin) {
            group = "Rewards";
            sources.push("Log in and share your invite link. When a friend opens it, the skin is yours.");
        }
        if (key === unlock.DiscordSkin) {
            group = "Rewards";
            sources.push("Link Discord to your account, join the TrapRush Discord server and claim it.");
        }
        if (offer && !offer.retired) {
            group = "Shop";
            const diamonds = shop.toCurrency(`skin:${key}`, offer.price, "diamonds");
            sources.push(`Buy it in the [[shop]] for ${offer.price} coins or ${diamonds} diamonds.`);
            for (const bundle of bundles.filter((b) => b.items.includes(id))) {
                sources.push(`Part of the [[bundles|${bundle.name}]] for ${bundle.price} coins.`);
            }
        }
        if (offer?.retired) {
            group = "Retired";
            sources.push("No longer sold. Players who got it earlier still have it.");
        }
        if (!free && !shop.isDiamondSkin(index) && !pass.isPassSkin(index)) {
            trade = "Yes";
            sources.push("Buy it from another player on the [[market]].");
        }
        const rarity: Rarity | undefined = offer?.rarity;
        const entry: CosmeticEntry = {
            id, cat: "skins", group, name: def.name, img: `img/skins/${slug(def.name)}.png`, text: offer?.description ?? "", sources, rarity,
            info: [{ title: "Details", rows: [
                ...(rarity ? [["Rarity", rarity[0].toUpperCase() + rarity.slice(1)] as [string, string]] : []),
                ...(offer && !offer.retired ? [["Price", `${offer.price} coins`] as [string, string]] : []),
                ["Sold on market", trade],
            ] }],
            skin: {
                walk: `img/skins/${slug(def.name)}-walk.png`, color: `#${def.color.toString(16).padStart(6, "0")}`,
                head: def.head[0], eyes: def.eyes[0], eyesX: def.eyesX ?? 0,
            },
        };
        return { entry, frame: def.skinImg.idle, walk: def.skinImg.walk };
    });

    const gear = (cat: "hats" | "glasses", types: string[], defs: any, unlocked: string[], toId: (key: string) => string): Art[] =>
        types.filter((key) => defs[key].frame >= 0).map((key) => {
            const id = toId(key);
            const sources: string[] = [];
            const free = unlocked.includes(key);
            const group = where(id, free);
            if (free) sources.push("Free for everyone, guests included.");
            const entry: CosmeticEntry = {
                id, cat, group, name: defs[key].name, img: `img/${cat}/${slug(defs[key].name)}.png`, text: "", sources,
                info: [{ title: "Details", rows: [["Worn with", "Any skin"], ["Sold on market", "No"]] }],
            };
            return { entry, frame: `${cat}-${defs[key].frame}.img` };
        });

    const emojis: Art[] = EmojiDefs.map((def: any) => ({
        frame: def.sprite,
        entry: {
            id: `emoji-${slug(def.name)}`, cat: "emojis", group: "Chat Emojis", name: def.name, img: `img/emojis/${slug(def.name)}.png`, text: "",
            sources: ["Free for everyone. Pick it from the emoji button in the room chat."],
            info: [{ title: "Details", rows: [["Emoji", def.emoji]] }],
        },
    }));

    const order = ["Free", "Rewards", "Shop", "Battle Pass", "Retired", "Unavailable"];
    return [
        ...skins.sort((a, b) => order.indexOf(a.entry.group) - order.indexOf(b.entry.group)),
        ...gear("hats", hatTypes, HatDefs, unlock.UnlockedHats, hatId),
        ...gear("glasses", glassesTypes, GlassesDefs, unlock.UnlockedGlasses, glassesId),
        ...emojis,
    ];
}
