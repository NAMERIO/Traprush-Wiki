import type { CycleStep, InfoGroup, InfoRow, ItemEntry } from "@traprush-wiki/types";
import { load } from "./game.ts";
import { itemGuide, num, seconds, speed, tiles } from "./text.ts";
import { TIPS } from "./tips.ts";

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function readItems(): Promise<{ type: number; entry: ItemEntry }[]> {
    const { ItemDefs, ItemType, itemTypes } = await load("shared/defs/itemDefs.ts");
    const { EDITOR_ITEMS } = await load("shared/customMaps.ts");
    const { GameConfig } = await load("shared/gameConfig.ts");
    const { arrows, physics } = GameConfig;
    const guide = itemGuide();
    const total = itemTypes.reduce((sum: number, type: number) => sum + ItemDefs[type].boxWeight, 0);

    function behaviour(def: any): { rows: InfoRow[]; cycle?: CycleStep[] } {
        const rows: InfoRow[] = [];
        let cycle: CycleStep[] | undefined;
        const add = (label: string, value: string) => rows.push([label, value]);
        if (def.hazard?.shape === "box") {
            const [x1, y1, x2, y2] = def.hazard.rect;
            add("Deadly area", `${num(x2 - x1)} × ${num(y2 - y1)} tiles`);
        }
        if (def.hazard?.shape === "circle") add("Deadly radius", tiles(def.hazard.radius).replace(/^[\d.]+/, num(def.hazard.radius)));
        if (def.spring) {
            add("Launch speed", speed(def.spring.speed));
            add("Launch height", `About ${tiles(def.spring.speed ** 2 / (2 * physics.gravity))} straight up`);
        }
        if (def.bomb) {
            const size = def.bomb.radius * 2 + 1;
            add("Blast area", `${size} × ${size} tiles`);
        }
        if (def.shooter) {
            add("Fires every", seconds(arrows.periodSeconds));
            add("First arrow", `${seconds(arrows.firstShotSeconds)} into the race`);
            add("Arrow speed", speed(arrows.speed));
            add("Range", tiles(arrows.maxRange));
        }
        if (def.coin) add("Worth", `${GameConfig.scoring.coin} points at the flag`);
        if (def.surface === "ice") {
            add("Speeding up", `${num((physics.iceAccel / physics.groundAccel) * 100, 0)}% of normal grip`);
            add("Slowing down", `${num((physics.iceDecel / physics.groundDecel) * 100, 0)}% of normal grip`);
        }
        if (def.surface === "honey") {
            add("Running speed", `${num(physics.honeySpeedFactor * 100, 0)}% of normal`);
            add("Jump power", `${num(physics.honeyJumpFactor * 100, 0)}% of normal`);
            add("Wall slide", `${speed(physics.honeyWallSlide)}, down from ${num(physics.wallSlideMaxSpeed)}`);
        }
        if (def.conveyor) add("Belt speed", speed(def.conveyor.speed));
        if (def.mover) {
            add("Travels", tiles(def.mover.range));
            add("Round trip", seconds(def.mover.periodSeconds));
        }
        if (def.blackHole) add("Pull radius", tiles(def.blackHole.radius));
        if (def.stairs) add("Steps", `${def.stairs.steps}, each half a tile high`);
        if (def.fan) {
            add("Reach", tiles(def.fan.range));
            add("Lift", `Up to ${speed(def.fan.maxRise)}`);
            add("Sideways push", speed(def.fan.push));
        }
        if (def.glass) {
            add("Breaks after", seconds(def.glass.crackSeconds));
            add("Comes back", "At the start of the next race");
        }
        if (def.door) {
            const { closedSeconds, openSeconds, warnSeconds } = def.door;
            add("Stays shut", seconds(closedSeconds));
            add("Stays open", seconds(openSeconds));
            add("Warning light", `Last ${seconds(warnSeconds)}`);
            cycle = [
                { label: "Shut", seconds: closedSeconds, kind: "danger" },
                { label: "Open", seconds: openSeconds - warnSeconds, kind: "safe" },
                { label: "Closing", seconds: warnSeconds, kind: "warn" },
            ];
        }
        if (def.swing) {
            add(def.swing.spin ? "Arm length" : "Chain length", `${num(def.swing.length)} tiles`);
            add("Deadly radius", `${num(def.swing.radius)} tiles`);
            add(def.swing.spin ? "Full circle" : "Full swing", seconds(def.swing.periodSeconds));
        }
        if (def.jetpack) add("Fuel", seconds(def.jetpack.fuelSeconds));
        if (def.trigger) {
            const { delaySeconds, activeSeconds, rearmSeconds } = def.trigger;
            add("Set off by", "Its sides and bottom");
            add("Springs after", seconds(delaySeconds));
            add("Spikes stay up", seconds(activeSeconds));
            add("Ready again", `${seconds(rearmSeconds)} later`);
            cycle = [
                { label: "Touched", seconds: delaySeconds, kind: "warn" },
                { label: "Spikes up", seconds: activeSeconds, kind: "danger" },
                { label: "Resetting", seconds: rearmSeconds, kind: "safe" },
            ];
        }
        if (def.laser) {
            const { offSeconds, chargeSeconds, fireSeconds, range } = def.laser;
            add("Rests", seconds(offSeconds));
            add("Warning", seconds(chargeSeconds));
            add("Fires", seconds(fireSeconds));
            add("Range", range ? tiles(range) : "Until it hits something solid");
            cycle = [
                { label: "Off", seconds: offSeconds, kind: "safe" },
                { label: "Warning", seconds: chargeSeconds, kind: "warn" },
                { label: "Firing", seconds: fireSeconds, kind: "danger" },
            ];
        }
        if (def.cannon) {
            add("Fires every", seconds(def.cannon.periodSeconds));
            add("First shot", `${seconds(def.cannon.firstShotSeconds)} into the race`);
            add("Blast radius", `${num(def.cannon.blastRadius)} tiles`);
            add("Burns out after", seconds(def.cannon.lifeSeconds));
        }
        if (def.launcher) {
            add("Aim", `Level to straight up and back every ${seconds(def.launcher.periodSeconds)}`);
            add("Launch speed", speed(def.launcher.speed));
            add("Fires by itself", `After ${seconds(def.launcher.autoFireSeconds)}`);
        }
        if (def.homing) {
            add("First missile", `${seconds(def.homing.firstShotSeconds)} into the race`);
            add("Reload", seconds(def.homing.reloadSeconds));
            add("Range", tiles(def.homing.range));
            add("Missile life", seconds(def.homing.fuseSeconds));
            add("Missile speed", `${num(def.homing.minSpeed)} to ${speed(def.homing.maxSpeed)}`);
            add("Blast radius", `${num(def.homing.blastRadius)} tiles`);
        }
        return { rows, cycle };
    }

    return itemTypes.filter((type: number) => type !== ItemType.TeleporterExit).map((type: number) => {
        const def = ItemDefs[type];
        const about = guide.get(def.name);
        const tips = TIPS[def.name];
        if (!about) throw new Error(`The how-to-play page says nothing about ${def.name}.`);
        if (!tips) throw new Error(`${def.name} has no tips. Add some to tips.ts.`);
        const id = slug(def.name);
        const turning = def.noRotation ? "Can't be turned" : def.flipOnly ? "Flips left or right" : "Turns four ways";
        const editor = EDITOR_ITEMS.includes(type);
        const chance = def.boxWeight / total;
        const { rows, cycle } = behaviour(def);
        const info: InfoGroup[] = [
            { title: "Placing it", rows: [
                ["Size", `${def.width} × ${def.height} ${def.width * def.height === 1 ? "tile" : "tiles"}`],
                ["Turning", turning],
                ["Solid", def.solid ? "Yes" : "No"],
                ["Party Box", chance ? `${num(chance * 100, 1)}% per slot` : "Always in the small crate"],
                ["Map editor", editor ? "Yes" : "No"],
            ] },
            { title: "How it works", rows },
        ];
        const entry: ItemEntry = {
            id, cat: "items", group: about.group, name: def.name, img: `img/items/${id}.png`, text: about.text, info,
            clip: `img/clips/${id}.webp`, chance, width: def.width, height: def.height, solid: def.solid, turning, editor, cycle, tips, sounds: [],
        };
        return { type, entry };
    });
}
