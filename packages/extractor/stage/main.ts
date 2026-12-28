import { Container, Rectangle } from "pixi.js";
import { atlasFrame } from "@game/client/src/atlasFrames.ts";
import { MapView, renderMapPreview } from "@game/client/src/map.ts";
import { ArrowsView } from "@game/client/src/objects/arrows.ts";
import { Effects } from "@game/client/src/objects/effects.ts";
import { FireballsView } from "@game/client/src/objects/fireballs.ts";
import { ItemArt } from "@game/client/src/objects/itemArt.ts";
import { MissilesView } from "@game/client/src/objects/missiles.ts";
import { PlacedObjectsView } from "@game/client/src/objects/placedObjects.ts";
import { PlayerView } from "@game/client/src/objects/player.ts";
import { FAR_PARALLAX, NEAR_PARALLAX, Renderer } from "@game/client/src/renderer.ts";
import { Resources } from "@game/client/src/resources.ts";
import { TimeTrial } from "@game/shared/customMaps.ts";
import { ItemType } from "@game/shared/defs/itemDefs.ts";
import { getMapDef, parseMap } from "@game/shared/defs/mapDefs.ts";
import { randomMapId } from "@game/shared/defs/mapGen.ts";
import { getSkinDef, skinTypes } from "@game/shared/defs/skinDefs.ts";
import { Button, GameConfig } from "@game/shared/gameConfig.ts";
import { PlayerStatus, StepEvent } from "@game/shared/physics/playerPhysics.ts";
import { CollisionWorld } from "@game/shared/physics/world.ts";
import { CLIPS } from "./clips.ts";
import { sound } from "./sounds.ts";

const VIEW = { w: 504, h: 288, zoom: 36 };
const GROUND = 15;
const SKY: Record<string, number> = {
    farm: 0xe5f9f9, factory: 0x6f6591, snow: 0xeef6f9, desert: 0x3a62b6, harvest: 0xfaf2e6, graveyard: 0x347a8e,
};

let seed = 1;
const reseed = (value: number) => (seed = value);
Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
};

const res = await Resources.load();
const renderer = await Renderer.create(document.body);
renderer.app.ticker.stop();

const encode = (canvas: HTMLCanvasElement) => canvas.toDataURL("image/png");

function draw(target: Container, frame: Rectangle, clearColor?: number, resolution = 1): string {
    const options = { target, frame, resolution, antialias: false, ...(clearColor === undefined ? {} : { clearColor }) };
    return encode(renderer.app.renderer.extract.canvas(options) as HTMLCanvasElement);
}

function frame(name: string): string {
    const found = atlasFrame(name);
    if (!found) throw new Error(`No picture called ${name}`);
    const canvas = document.createElement("canvas");
    canvas.width = found.w;
    canvas.height = found.h;
    canvas.getContext("2d")!.drawImage(sheets.get(found.sheet.url)!, found.x, found.y, found.w, found.h, 0, 0, found.w, found.h);
    return encode(canvas);
}
const sheets = new Map<string, HTMLImageElement>();
async function loadSheet(name: string) {
    const { url } = atlasFrame(name)!.sheet;
    if (sheets.has(url)) return;
    const image = new Image();
    image.src = url;
    await image.decode();
    sheets.set(url, image);
}
await loadSheet("saw.img");

function icon(type: number): string {
    reseed(type + 1);
    const art = new ItemArt(type, res);
    art.setDirection(0);
    art.update(0.01);
    const root = new Container();
    root.addChild(art);
    art.scale.set(72);
    const out = draw(root, new Rectangle(-180, -180, 360, 360));
    root.destroy({ children: true });
    return out;
}

async function map(theme: string, number: number) {
    reseed(number + 1);
    const def = getMapDef(randomMapId(theme, 7001 + number * 7919));
    const parsed = parseMap(def);
    const zoom = 9;
    const url = await renderMapPreview(parsed, res, renderer, { width: parsed.width * zoom, height: parsed.height * zoom });
    return url;
}

function parseKeys(keys: string): number[] {
    const buttons: Record<string, number> = { R: Button.Right, L: Button.Left, J: Button.Jump, C: Button.Crouch | Button.Down, "-": 0 };
    return keys.split(" ").flatMap((part) => {
        const [, held, ticks] = /^([RLJC-]+?)(\d+)$/.exec(part)!;
        return Array<number>(Number(ticks)).fill([...held].reduce((sum, key) => sum | buttons[key], 0));
    });
}

function layersFor() {
    const root = new Container();
    const far = new Container();
    const near = new Container();
    const world = new Container();
    root.addChild(far, near, world);
    const make = () => world.addChild(new Container());
    const layers = { mapLayer: make(), objectLayer: make(), dustLayer: make(), playerLayer: make(), fxLayer: make(), overlayLayer: make() };
    const place = (x: number, y: number, w: number, h: number, zoom: number) => {
        for (const [layer, parallax] of [[far, FAR_PARALLAX], [near, NEAR_PARALLAX], [world, 1]] as const) {
            layer.scale.set(zoom);
            layer.position.set(Math.round(w / 2 - x * zoom * parallax), Math.round(h / 2 - y * zoom * parallax));
        }
    };
    return { root, place, ...layers, backdropFar: far, backdropNear: near };
}

function scenery(theme: string, w: number, h: number): string {
    reseed(1);
    const rows = Array.from({ length: 30 }, (_, y) => (y === 29 ? `S${"#".repeat(38)}F` : ".".repeat(40)));
    const parsed = parseMap({ id: "scenery", name: "", theme, rows });
    const layers = layersFor();
    const view = new MapView(parsed, res, layers);
    layers.mapLayer.visible = layers.overlayLayer.visible = false;
    layers.place(20, 15, w, h, 18);
    const out = draw(layers.root, new Rectangle(0, 0, w, h), SKY[theme]);
    view.destroy();
    layers.root.destroy({ children: true });
    return out;
}

function groundStrip(theme: string): string {
    reseed(1);
    const rows = Array.from({ length: 14 }, (_, y) => (y === 9 ? `.S${".".repeat(35)}F..` : y > 9 ? "#".repeat(40) : ".".repeat(40)));
    const parsed = parseMap({ id: "strip", name: "", theme, rows });
    const layers = layersFor();
    const view = new MapView(parsed, res, layers);
    layers.backdropFar.visible = layers.backdropNear.visible = layers.overlayLayer.visible = false;
    layers.place(20, 11, 12 * 32, 5 * 32, 32);
    const out = draw(layers.root, new Rectangle(0, 0, 12 * 32, 5 * 32));
    view.destroy();
    layers.root.destroy({ children: true });
    return out;
}

function clip(type: number): string[] {
    const { objects, gap, ground = [], keys, ticks, follow, bomb, theme = "farm" } = CLIPS[type];
    reseed(type * 31 + 7);
    const width = 64;
    const grid = Array.from({ length: 20 }, (_, y) => Array.from({ length: width }, (_, x) =>
        y >= GROUND && !(gap && x >= gap[0] && x <= gap[1]) ? "#" : "."));
    for (const [x, y, w, h] of ground) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j][i] = "#";
    grid[GROUND - 1][14] = "S";
    grid[GROUND - 1][62] = "F";
    const parsed = parseMap({ id: "clip", name: "", theme, rows: grid.map((row) => row.join("")) });

    const world = new CollisionWorld(parsed);
    let id = 0;
    world.setObjects(objects.flatMap(([kind, x, y, rot = 0, x2, y2]) => {
        const first = { id: ++id, type: kind, x, y, rot, ownerId: 2 };
        if (x2 === undefined || y2 === undefined) return [first];
        const second = { id: ++id, type: ItemType.TeleporterExit, x: x2, y: y2, rot: 0, ownerId: 2, link: first.id };
        return [{ ...first, link: second.id }, second];
    }));
    const trial = new TimeTrial(world);
    const layers = layersFor();
    const mapView = new MapView(parsed, res, layers);
    const things = new PlacedObjectsView(layers.objectLayer, res);
    things.sync(world.objects);
    things.update(1, 0, world);
    const arrows = new ArrowsView(layers.objectLayer, res);
    const fireballs = new FireballsView(layers.objectLayer, res);
    const missiles = new MissilesView(layers.objectLayer, layers.fxLayer);
    const effects = new Effects(layers.fxLayer, layers.dustLayer, res);
    const skin = skinTypes.indexOf("sprig");
    const names = new Container();
    const player = new PlayerView(1, {
        frames: res.characterFrames(skin), moves: res.skinMoves(skin), jetpackTexture: res.img("jetpack.img"),
        hatTexture: null, glassesTexture: null, head: getSkinDef(skin).head, eyes: getSkinDef(skin).eyes,
        world, worldLayer: layers.playerLayer, screenLayer: names, isLocal: false, arrowTexture: res.sprites.arrow,
        onMove: (move, x, y, vx) => {
            if (move === "step") effects.scuff(x, y, vx);
            else if (move === "jet") effects.jetExhaust(x, y);
        },
    });

    const input = parseKeys(keys);
    const dt = 1 / 60;
    const frames: string[] = [];
    let coinHeld = false;
    let cameraX = 20;
    for (let tick = 0; tick < ticks; tick++) {
        const events = trial.step(input[tick] ?? 0);
        const time = tick + 1;
        if (trial.state.status !== PlayerStatus.Alive) {
            world.setTime(time);
            trial.missiles.step(world, time, []);
        }
        const { state } = trial;
        const feet = state.y + GameConfig.player.height / 2;
        if (events & (StepEvent.Jumped | StepEvent.WallJumped)) effects.jump(state.x, feet, state.vx);
        if (events & StepEvent.DoubleJumped) effects.airJump(state.x, state.y + 0.2);
        if (events & StepEvent.Landed) effects.land(state.x, feet);
        if (events & StepEvent.Bounced) things.bounceSpringAt(state.x, state.y);
        if (events & StepEvent.Teleported) effects.portal(state.x, state.y, "red");
        if (events & StepEvent.Launched) effects.cannonBlast(state.x, state.y, state.vx, state.vy);
        if (events & StepEvent.Died && world.shooters.some((s) => s.object.id === state.killedBy)) {
            arrows.consume(state.killedBy, state.x, state.y);
        }
        if (bomb && tick === bomb[0]) {
            world.explode(bomb[1], bomb[2], 2);
            things.sync(world.objects);
            effects.explosion(bomb[1] + 0.5, bomb[2] + 0.5, 2);
        }
        const coin = world.coins[0];
        if (coin) {
            if (!coinHeld && Math.abs(state.x - coin.x - 0.5) < 0.7 && Math.abs(state.y - coin.y - 0.5) < 0.9) {
                coinHeld = true;
                effects.coin(coin.x + 0.5, coin.y + 0.5);
            }
            things.setCoins(new Map([[coin.id, { id: coin.id, x: coin.x + 0.5, y: coin.y + 0.5, holderId: coinHeld ? 1 : 0 }]]));
        }
        things.setJetpacks(new Map(trial.jetpacks.map((j) => [j.id, { id: j.id, x: j.x, y: j.y, holderId: j.held ? 1 : 0, fuel: j.fuel }])));
        player.update(dt, state, state.x, state.y, true, time);
        mapView.update(dt);
        things.update(dt, time, world);
        arrows.update(world, time, (x, y, dx, dy) => effects.arrowImpact(x, y, dx, dy, res.sprites.arrow));
        fireballs.update(dt, world, time, {
            onLaunch: (x, y) => effects.puff(x, y),
            onExplode: (x, y, radius) => effects.fireballBlast(x, y, radius),
            onBurnOut: (x, y) => effects.puff(x, y),
        });
        const flying = trial.missiles.missiles;
        missiles.update(dt, world, flying, 0, () => (state.status === PlayerStatus.Alive ? state : null), {
            onLaunch: (x, y) => effects.puff(x, y), onBeep() {}, onLock() {},
            onExplode: (x, y, radius) => effects.missileBlast(x, y, radius),
            onTrail: (x, y) => effects.missileTrail(x, y),
        });
        things.setBusyTurrets(new Set(flying.map((m) => m.turretId)));
        effects.update(dt);
        if (follow) cameraX = Math.max(cameraX, state.x);
        layers.place(cameraX, 12.2, VIEW.w, VIEW.h, VIEW.zoom);
        if (tick % 3 === 0) frames.push(draw(layers.root, new Rectangle(0, 0, VIEW.w, VIEW.h), SKY[theme]));
    }
    mapView.destroy();
    layers.root.destroy({ children: true });
    return frames;
}

Object.assign(window, { stage: { icon, frame, map, clip, scenery, groundStrip, sound } });
