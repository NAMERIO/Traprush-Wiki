import type { NamedSound, SoundGroup } from "@traprush-wiki/types";
import fs from "node:fs";
import path from "node:path";
import { outDir } from "./game.ts";

type Row = [label: string, sound: string];

const STEPS: Row = ["Walking on it", "stepWood"];
const SAW: Row = ["Running", "saw"];

const ITEMS: Record<string, Row[]> = {
    plank: [STEPS], "l-plank": [STEPS], "t-plank": [STEPS], "z-plank": [STEPS],
    block: [STEPS], platform: [STEPS], stairs: [STEPS],
    saw: [SAW], "moving-saw": [SAW], "orbit-saw": [SAW],
    spring: [["Bouncing", "bounce"]],
    bomb: [["Explosion", "explode"]],
    crossbow: [["Shot", "whoosh"], ["Arrow hits", "thunk"]],
    coin: [["Picked up", "coin"]],
    ice: [["Walking on it", "stepIce"]],
    honey: [["Walking on it", "stepGrass"]],
    conveyor: [["Running", "conveyor"], STEPS],
    "black-hole": [["Running", "hole"], ["Player pulled in", "suck"]],
    fan: [["Running", "fan"]],
    "glass-block": [["Cracking", "crack"], ["Breaking", "shatter"], STEPS],
    "spike-ball": [["Swinging", "swing"]],
    jetpack: [["Picked up", "pick"], ["Flying", "jet"]],
    teleporter: [["Teleporting", "teleport"]],
    "trigger-spikes": [["Spikes spring out", "thunk"]],
    laser: [["Warning", "laserCharge"], ["Firing", "laser"]],
    "fireball-launcher": [["Shot", "cannon"], ["Fireball explodes", "explode"]],
    cannon: [["Player climbs in", "thunk"], ["Launch", "cannon"]],
    flamethrower: [["Warning", "flameCharge"], ["Flame starts", "whoosh"], ["Burning", "jet"]],
    door: [["Opening", "doorOpen"], ["Slamming shut", "thunk"]],
    "homing-turret": [["Missile launch", "cannon"], ["Missile flying", "jet"], ["Beep", "missileBeep"], ["Locked on", "missileLock"], ["Missile explodes", "explode"]],
    spikes: [],
};

const DEADLY = ["spikes", "saw", "moving-saw", "orbit-saw", "spike-ball", "trigger-spikes", "crossbow", "laser", "flamethrower", "fireball-launcher", "homing-turret", "door"];
const KNOCKOUT: Row = ["Player knocked out", "death"];

const GENERAL: { title: string; rows: Row[] }[] = [
    { title: "Players", rows: [
        ["Jump", "jump"], ["Double jump", "doubleJump"], ["Landing", "land"], ["Steps on the ground", "stepGrass"],
        ["Steps on items", "stepWood"], ["Steps on ice", "stepIce"], ["Knocked out", "death"], ["Reaching the flag", "finish"],
    ] },
    { title: "Rounds", rows: [
        ["Pick or build phase starts", "turn"], ["Picking an item", "pick"], ["Placing an item", "place"],
        ["Not allowed", "error"], ["Countdown", "tick"], ["Go!", "go"],
    ] },
];

const file = (sound: string) => `audio/${sound.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}.wav`;

export const soundFiles = [...new Set([...Object.values(ITEMS).flat(), ...GENERAL.flatMap((g) => g.rows)].map(([, sound]) => sound))]
    .map((sound) => ({ sound, src: file(sound) }));

function named([label, sound]: Row): NamedSound {
    const wav = fs.readFileSync(path.join(outDir, file(sound)));
    return { label, src: file(sound), seconds: Number(((wav.length - 44) / wav.readUInt32LE(28)).toFixed(1)) || 0.1 };
}

export function itemSounds(id: string): NamedSound[] {
    if (!ITEMS[id]) throw new Error(`${id} has no list of sounds. Add one to sounds.ts.`);
    return [...ITEMS[id], ...(DEADLY.includes(id) ? [KNOCKOUT] : [])].map(named);
}

export const generalSounds = (): SoundGroup[] => GENERAL.map(({ title, rows }) => ({ title, sounds: rows.map(named) }));
