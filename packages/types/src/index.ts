export type Category = "items" | "maps" | "skins" | "hats" | "glasses" | "emojis";

export type InfoRow = [label: string, value: string];

export interface InfoGroup {
    title: string;
    rows: InfoRow[];
}

export interface EntryBase {
    id: string;
    cat: Category;
    group: string;
    name: string;
    img: string;
    text: string;
    info: InfoGroup[];
}

export interface CycleStep {
    label: string;
    seconds: number;
    kind: "safe" | "warn" | "danger";
}

export interface NamedSound {
    label: string;
    src: string;
    seconds: number;
}

export interface SoundGroup {
    title: string;
    sounds: NamedSound[];
}

export interface ItemEntry extends EntryBase {
    cat: "items";
    clip: string;
    chance: number;
    width: number;
    height: number;
    solid: boolean;
    turning: string;
    editor: boolean;
    cycle?: CycleStep[];
    tips: string[];
    sounds: NamedSound[];
}

export interface MapEntry extends EntryBase {
    cat: "maps";
    layouts: { src: string; w: number; h: number }[];
}

export type Rarity = "common" | "rare" | "epic" | "legendary";

export interface CosmeticEntry extends EntryBase {
    cat: "skins" | "hats" | "glasses" | "emojis";
    sources: string[];
    rarity?: Rarity;
    skin?: { walk: string; color: string; head: number; eyes: number; eyesX: number };
}

export type Entry = ItemEntry | MapEntry | CosmeticEntry;

export interface PassReward {
    level: number;
    item?: string;
    diamonds?: number;
}

export interface PassSeason {
    id: string;
    name: string;
    startsAt: string;
    endsAt: string;
    premiumPrice: number;
    allLevelsPrice: number;
    maxLevel: number;
    totalXp: number;
    levelXp: number[];
    normal: PassReward[];
    premium: PassReward[];
}

export interface Bundle {
    name: string;
    price: number;
    value: number;
    discount: number;
    items: string[];
}

export interface Rules {
    scoring: {
        finish: number;
        firstBonus: number;
        soloBonus: number;
        comebackBonus: number;
        comebackGap: number;
        trapKill: number;
        coin: number;
        winScore: number;
    };
    phases: { pick: number; build: number; countdown: number; race: number };
    room: { min: number; max: number; build: number[]; race: number[]; codeLength: number; nameMax: number };
    box: { extra: number; max: number };
    movement: {
        runSpeed: number;
        crouchSpeed: number;
        jumpHeight: number;
        doubleJumpHeight: number;
        jumpGap: number;
        doubleJumpGap: number;
        coyoteSeconds: number;
        playerWidth: number;
        playerHeight: number;
        crouchHeight: number;
    };
    coins: { played: number; placement: number[]; finish: number; trapKill: number; pointsPerCoin: number };
    levels: { played: number; scoreCap: number; placement: number[]; max: number; xp: number[] };
    challenges: { label: string; xp: number }[];
    challengesPerDay: number;
    achievements: { name: string; description: string; img: string }[];
    exchange: { coins: number; diamonds: number };
    diamondPacks: { diamonds: number; price: string; bonus: number; img: string }[];
    market: { maxPrice: number; hours: number };
    editor: {
        minWidth: number;
        maxWidth: number;
        minHeight: number;
        maxHeight: number;
        maxObjects: number;
        publishCost: number;
        maxMinutes: number;
        maxMaps: number;
        placePoints: number[];
        sizes: { name: string; width: number; height: number }[];
    };
    gift?: { diamonds: number; endsAt: string };
}

export interface WikiData {
    entries: Entry[];
    passes: PassSeason[];
    bundles: Bundle[];
    rules: Rules;
    sounds: SoundGroup[];
}

export interface Update {
    title: string;
    date: string;
    lines: string[];
    items: string[];
}
