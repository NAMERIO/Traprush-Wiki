import { load } from "./game.ts";

const { TimeTrial } = await load("shared/customMaps.ts");
const { parseMap } = await load("shared/defs/mapDefs.ts");
const { CollisionWorld } = await load("shared/physics/world.ts");
const { Button, GameConfig } = await load("shared/gameConfig.ts");

const GROUND = 25;
const START = 14;

export interface Moment {
    x: number;
    y: number;
    grounded: boolean;
    alive: boolean;
}

export function simulate(keys: (tick: number, now: Moment) => number, ticks: number, objects: object[] = [], gap?: [number, number]): Moment[] {
    const rows = Array.from({ length: 30 }, (_, y) =>
        Array.from({ length: 160 }, (_, x) => {
            if (y === GROUND - 1 && x === START) return "S";
            if (y === GROUND - 1 && x === 158) return "F";
            return y >= GROUND && !(gap && x >= gap[0] && x <= gap[1]) ? "#" : ".";
        }).join(""));
    const world = new CollisionWorld(parseMap({ id: "test", name: "", theme: "farm", rows }));
    world.setObjects(objects.map((o, i) => ({ id: i + 1, rot: 0, ownerId: 2, ...o })));
    const trial = new TimeTrial(world);
    const path: Moment[] = [];
    let now: Moment = { x: trial.state.x, y: trial.state.y, grounded: true, alive: true };
    for (let tick = 0; tick < ticks; tick++) {
        trial.step(keys(tick, now));
        now = { x: trial.state.x, y: trial.state.y, grounded: trial.state.grounded, alive: trial.alive };
        path.push(now);
    }
    return path;
}

export const JUMP = 90;
export const landing = (path: Moment[]) => path.slice(JUMP + 2).find((m) => m.grounded) ?? path.at(-1)!;

export function measureMovement() {
    const { Right, Jump } = Button;
    const rise = (path: Moment[]) => path[JUMP - 1].y - Math.min(...path.map((m) => m.y));
    const jump = (second: number, run: number) => simulate((t) => {
        const jumping = t >= JUMP && (second ? t < JUMP + second - 1 || t >= JUMP + second : true);
        return run | (jumping ? Jump : 0);
    }, JUMP + 150);
    const seconds = Array.from({ length: 50 }, (_, i) => i + 4);
    const length = (path: Moment[]) => landing(path).x - path[JUMP - 1].x;
    const round = (value: number) => Math.round(value * 10) / 10;
    const { physics, player } = GameConfig;
    return {
        runSpeed: physics.runSpeed,
        crouchSpeed: round(physics.runSpeed * physics.crouchSpeedFactor),
        jumpHeight: round(rise(jump(0, 0))),
        doubleJumpHeight: round(Math.max(...seconds.map((s) => rise(jump(s, 0))))),
        jumpGap: round(length(jump(0, Right))),
        doubleJumpGap: round(Math.max(...seconds.map((s) => length(jump(s, Right))))),
        coyoteSeconds: physics.coyoteTicks / GameConfig.tickRate,
        playerWidth: player.width,
        playerHeight: player.height,
        crouchHeight: player.crouchHeight,
    };
}
