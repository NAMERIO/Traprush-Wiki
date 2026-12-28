import { ItemType as T } from "@game/shared/defs/itemDefs.ts";

export interface Clip {
    objects: (readonly [type: number, x: number, y: number, rot?: number, x2?: number, y2?: number])[];
    gap?: readonly [number, number];
    ground?: (readonly [number, number, number, number])[];
    keys: string;
    ticks: number;
    follow?: boolean;
    bomb?: readonly [tick: number, x: number, y: number];
    theme?: string;
}

const run = "-30 R300";

export const CLIPS: Record<number, Clip> = {
    [T.Plank]: { objects: [[T.Plank, 19, 15]], gap: [19, 21], keys: "-30 R45 RJ25 R200", ticks: 170 },
    [T.Block]: { objects: [[T.Block, 19, 14], [T.Block, 22, 13]], keys: "-30 R26 RJ25 R9 RJ25 R200", ticks: 170 },
    [T.Stairs]: { objects: [[T.Stairs, 18, 12]], ground: [[21, 12, 4, 3]], keys: run, ticks: 170 },
    [T.LPlank]: { objects: [[T.LPlank, 19, 14]], gap: [19, 21], keys: "-30 R26 RJ22 R200", ticks: 160 },
    [T.TPlank]: { objects: [[T.TPlank, 19, 15]], gap: [19, 21], keys: run, ticks: 150 },
    [T.ZPlank]: { objects: [[T.ZPlank, 19, 15]], gap: [19, 21], keys: "-30 R50 RJ20 R200", ticks: 160 },
    [T.Platform]: { objects: [[T.Platform, 16, 15]], gap: [16, 25], keys: "-6 R16 -150 R100", ticks: 250 },
    [T.Ice]: { objects: [[T.Ice, 17, 15], [T.Ice, 20, 15]], gap: [17, 22], keys: "-30 R45 -200", ticks: 210 },
    [T.Honey]: { objects: [[T.Honey, 17, 15], [T.Honey, 19, 15], [T.Honey, 21, 15]], gap: [17, 22], keys: "-30 R50 RJ22 R300", ticks: 210 },
    [T.Conveyor]: { objects: [[T.Conveyor, 17, 15], [T.Conveyor, 20, 15]], gap: [17, 22], keys: "-30 R26 -120 R100", ticks: 200 },
    [T.Glass]: { objects: [[T.Glass, 18, 15], [T.Glass, 19, 15], [T.Glass, 20, 15], [T.Glass, 21, 15]], gap: [18, 21], keys: "-30 R42 -200", ticks: 210 },
    [T.Door]: { objects: [[T.Door, 20, 13]], keys: run, ticks: 260 },
    [T.Spikes]: { objects: [[T.Spikes, 20, 14], [T.Spikes, 23, 14]], keys: "-30 R30 RJ20 R200", ticks: 160 },
    [T.Saw]: { objects: [[T.Saw, 20, 13]], keys: "-30 R300", ticks: 150 },
    [T.MovingSaw]: { objects: [[T.MovingSaw, 18, 14]], keys: "-80 R20 -200", ticks: 220 },
    [T.OrbitSaw]: { objects: [[T.OrbitSaw, 20, 12]], keys: "-105 R200", ticks: 230 },
    [T.SpikeBall]: { objects: [[T.SpikeBall, 20, 11]], keys: "-80 R200", ticks: 210 },
    [T.TriggerSpikes]: { objects: [[T.TriggerSpikes, 20, 14]], keys: "-30 R40 RJ9 J12 -200", ticks: 170 },
    [T.Crossbow]: { objects: [[T.Crossbow, 25, 14, 2]], keys: "-70 J18 -200", ticks: 260 },
    [T.Laser]: { objects: [[T.Laser, 20, 14]], keys: "-150 R200", ticks: 250 },
    [T.FireballLauncher]: { objects: [[T.FireballLauncher, 24, 14, 2]], keys: "-120 R25 -200", ticks: 260 },
    [T.Flamethrower]: { objects: [[T.Flamethrower, 20, 15]], gap: [20, 20], keys: "-150 R200", ticks: 260 },
    [T.HomingTurret]: { objects: [[T.HomingTurret, 25, 14]], keys: "-110 L20 -20 R40 RJ20 L60 -200", ticks: 330 },
    [T.BlackHole]: { objects: [[T.BlackHole, 20, 12]], keys: "-30 R20 RJ25 R200", ticks: 140 },
    [T.Spring]: { objects: [[T.Spring, 18, 14]], ground: [[21, 11, 4, 4]], keys: run, ticks: 170 },
    [T.Fan]: { objects: [[T.Fan, 18, 14]], ground: [[21, 10, 4, 5]], keys: "-30 R30 -55 R200", ticks: 200 },
    [T.Teleporter]: { objects: [[T.Teleporter, 18, 14, 0, 23, 10]], ground: [[21, 11, 5, 4]], keys: "-30 R300", ticks: 170 },
    [T.Cannon]: { objects: [[T.Cannon, 17, 13]], gap: [22, 40], keys: "-30 R20 -90 J10 R300", ticks: 260, follow: true },
    [T.Jetpack]: { objects: [[T.Jetpack, 17, 14]], gap: [20, 34], keys: "-30 R34 RJ22 R4 RJ110 R200", ticks: 250, follow: true },
    [T.Coin]: { objects: [[T.Coin, 20, 14]], keys: run, ticks: 140 },
    [T.Bomb]: { objects: [[T.Saw, 19, 13], [T.Spikes, 21, 14], [T.Block, 22, 14], [T.Bomb, 20, 12]], keys: "-90 R300", ticks: 220, bomb: [55, 20, 12] },
};
