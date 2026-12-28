import type { Update } from "@traprush-wiki/types";
import { find, inCategory, updates, wiki } from "../data.ts";
import { html, Raw } from "../html.ts";
import { GAME_URL } from "../links.ts";
import { article, coins, cycleBar, cycleLength, day, inline, percent, section, table } from "../ui.ts";

const trail = (label: string, url: string): [string, string][] => [[label, url]];
const shot = (name: string, alt: string) => html`<figure><img src="/img/howto/${name}.webp" width="1280" height="720" loading="lazy" alt="${alt}" /></figure>`;
const list = (values: (string | number)[]) => values.slice(0, -1).join(", ") + " or " + values.at(-1);
const key = (...keys: string[]) => html`${keys.map((k) => html`<kbd>${k}</kbd> `)}`;

export function howToPlay(): Raw {
    const { phases, room, box, scoring } = wiki.rules;
    return article("How to Play", trail("How to Play", "/how-to-play/"),
        `TrapRush is played in rounds of pick, build and race. Rounds repeat until somebody has ${scoring.winScore} points.`,
        section("Starting a game", html`<p>Play in your browser at <a href="${GAME_URL}">traprush.io</a>. You can play as a guest, or log in with Google or Discord to keep your level, coins and skins.</p>
            <ul><li><b>Create room</b> makes you the host. You choose the map and the settings.</li>
            <li><b>Join</b> a friend with their ${room.codeLength}-letter room code or invite link.</li>
            <li><b>Open rooms</b> shows public games, also ones that have already started.</li></ul>
            <p>The game starts once everyone in the lobby is ready. The host can start it sooner.</p>${shot("lobby", "The lobby with the room code and the Ready button")}`),
        section("1. Pick", html`<p>The Party Box opens with ${box.extra} more item than there are players. Take one before somebody else does. You have ${phases.pick} seconds. The small crate under it always holds a <a href="/items/bomb/">Bomb</a>, and everyone can take one from there instead. See the <a href="/party-box/">odds of every item</a>.</p>${shot("pick", "Items in the Party Box")}`),
        section("2. Build", html`<p>Everyone places their item at the same time, and you can see where the others are aiming. Nothing can cover the start or the flag. Items stay for the rest of the game, so the course gets harder every round.</p>${shot("build", "Placing an item on the course")}`),
        section("3. Race", html`<p>After a ${phases.countdown}-second countdown everyone runs for the flag. Touch something deadly or fall off the map and you are out until the next round. The race ends when everyone is finished or out, or when time runs out.</p>${shot("race", "Players racing to the flag")}`),
        section("Controls", html`${table(["Action", "Keyboard and mouse", "Controller"], [
            ["Run", key("A", "D", "←", "→"), "Left stick or D-pad"],
            ["Jump, double jump, wall jump", key("Space"), "A"],
            ["Crouch", key("S", "↓"), "Pull down"],
            ["Pick an item", html`Click it or press ${key("1")}to ${key("9")}`, "Select it, then A"],
            ["Place an item", "Left-click", "A or right trigger"],
            ["Turn an item", "Right-click", "X"],
            ["Zoom", "Mouse wheel", "LB and RB"],
            ["Follow everyone or just you", key("C"), "–"],
            ["Ready up in the lobby", key("Enter"), "Y"],
            ["Chat", key("T"), "–"],
            ["Mute sound", key("M"), "–"],
            ["Menu", key("Esc"), "Start"],
        ])}<p>You can change the keys in the settings. On a phone or tablet, hold it sideways and use the on-screen joystick and buttons.</p>`),
        section("Room settings", table(["Setting", "Choices"], [
            ["Visibility", "Public or private"],
            ["Map", html`<a href="/maps/">Any of the ${inCategory("maps").length} maps</a>`],
            ["Players", `${room.min} to ${room.max}`],
            ["Build time", `${list(room.build)} seconds (normally ${phases.build})`],
            ["Race time", `${list(room.race)} seconds (normally ${phases.race})`],
            ["Camera", "Free, or locked on the whole group"],
        ])));
}

export function scoring(): Raw {
    const { scoring: s } = wiki.rules;
    return article("Scoring", trail("Scoring", "/scoring/"), `Points are added up after every race. The first player to ${s.winScore} points wins the game.`,
        section("Points", table(["How", "Points"], [
            ["Reach the flag", s.finish],
            ["Get there first", `+${s.firstBonus}`],
            ["Be the only one to get there", `+${s.soloBonus}`],
            [`Get there while ${s.comebackGap} or more points behind the leader`, `+${s.comebackBonus}`],
            ["Each player knocked out by an item you placed", s.trapKill],
            [html`Each ${inline(find("coin")!)} you carry to the flag`, s.coin],
        ])),
        section("When nobody scores", html`<ul>
            <li><b>Too easy:</b> if every player reaches the flag, nobody gets points for finishing or for traps. Only coins count.</li>
            <li><b>Too hard:</b> if nobody reaches the flag, traps score nothing either.</li>
            <li>Your own trap never gives you points for catching yourself.</li></ul>`),
        section("What a round can be worth", html`<p>Being the only one to finish gives ${s.finish} + ${s.firstBonus} + ${s.soloBonus} = <b>${s.finish + s.firstBonus + s.soloBonus} points</b>. With a comeback bonus it is <b>${s.finish + s.firstBonus + s.soloBonus + s.comebackBonus}</b>. In a full room of ${wiki.rules.room.max}, one trap that catches the other ${wiki.rules.room.max - 2} racers adds up to ${(wiki.rules.room.max - 2) * s.trapKill} more, as long as you finish or somebody else does.</p>`),
        section("How to use this", html`<ul>
            <li>The best course lets you through and stops everyone else. Build a way past your own trap.</li>
            <li>When you are far behind, just reaching the flag is worth ${s.finish + s.comebackBonus}.</li>
            <li>Two coins are worth as much as reaching the flag, but you still have to get there with them.</li></ul>`));
}

export function movement(): Raw {
    const m = wiki.rules.movement;
    return article("Movement", trail("Movement", "/movement/"), "One tile is the size of a [[block]]. These numbers were measured by playing the moves in the game's own physics.",
        section("Jumps", table(["Move", "Height", "Distance while running"], [
            ["Jump", `${m.jumpHeight} tiles`, `${m.jumpGap} tiles`],
            ["Double jump", `${m.doubleJumpHeight} tiles`, `${m.doubleJumpGap} tiles`],
        ])),
        html`<p>Distances are for flat ground, holding jump, with the second jump at the best moment. A course that needs more than that can't be crossed without help.</p>`,
        section("Speed and size", table(["", "Standing", "Crouching"], [
            ["Speed", `${m.runSpeed} tiles per second`, `${m.crouchSpeed} tiles per second`],
            ["Height", `${m.playerHeight} tiles`, `${m.crouchHeight} tiles`],
            ["Width", `${m.playerWidth} tiles`, `${m.playerWidth} tiles`],
        ])),
        section("Good to know", html`<ul>
            <li>You get one extra jump in the air and one jump off a wall before you have to land again.</li>
            <li>Let go of jump early for a short hop. It helps under saws and lasers.</li>
            <li>You can still jump for ${m.coyoteSeconds} seconds after running off a ledge.</li>
            <li>Crouch to crawl through gaps of half a tile. You stay down until there is room to stand.</li>
            <li>A <a href="/items/spring/">Spring</a> or a <a href="/items/cannon/">Cannon</a> gives you your extra jumps back.</li></ul>`));
}

const RHYTHMS = ["Fires every", "Reload", "Round trip", "Full swing", "Full circle", "Aim", "Breaks after"];

export function timings(): Raw {
    const items = inCategory("items");
    const loops = items.filter((e) => e.cycle && e.id !== "trigger-spikes");
    const rows = items.flatMap((e) => e.info.flatMap((g) => g.rows).filter(([label]) => RHYTHMS.includes(label)).map(([label, value]) => [inline(e), label, value]));
    return article("Trap Timings", trail("Trap Timings", "/timings/"), "Traps that run by themselves start their clock with the race. Two of the same kind always move together, so you can learn one and know them all.",
        section("On and off", html`<p>The white line moves in real time.</p>${loops.map((e) => html`<div class="timing"><h3>${inline(e)} <small>every ${Number(cycleLength(e.cycle!).toFixed(2))} seconds</small></h3>${cycleBar(e.cycle!, e.name)}</div>`)}`),
        section("Set off by players", html`<div class="timing"><h3>${inline(find("trigger-spikes")!)} <small>each time someone touches its sides or bottom</small></h3>${cycleBar(items.find((e) => e.id === "trigger-spikes")!.cycle!, "Trigger Spikes")}</div>`),
        section("Everything else with a rhythm", table(["Item", "What", "Time"], rows)));
}

const boxChance = (chance: number, slots: number) => 1 - (1 - chance) ** slots;

function boxTable(players: number): Raw {
    const slots = Math.min(wiki.rules.box.max, players + wiki.rules.box.extra);
    const items = inCategory("items").filter((e) => e.chance).sort((a, b) => b.chance - a.chance || a.name.localeCompare(b.name));
    const top = boxChance(items[0].chance, slots);
    return html`<p>With <b>${players} players</b> the Party Box holds <b>${slots} items</b>.</p>
        ${table(["Item", "Each slot", "At least one in the box"], items.map((e) => {
            const chance = boxChance(e.chance, slots);
            return [inline(e), percent(e.chance), html`<span class="meter"><i style="width:${(chance / top) * 100}%"></i></span>${percent(chance)}`];
        }), "odds")}`;
}

export function partyBox(): Raw {
    const { min, max } = wiki.rules.room;
    return article("Party Box Odds", trail("Party Box Odds", "/party-box/"), "Every slot of the Party Box is drawn on its own, so the same item can show up more than once.",
        html`<label class="filter">Players <input type="range" data-players min="${min}" max="${max}" value="4" /></label><div data-odds aria-live="polite">${boxTable(4)}</div>`,
        section("The small crate", html`<p>The ${inline(find("bomb")!)} is never in the Party Box itself. It waits in the small crate below, and any number of players can take one.</p>`));
}

export function mountPartyBox(root: HTMLElement) {
    const input = root.querySelector<HTMLInputElement>("[data-players]")!;
    const update = () => (root.querySelector("[data-odds]")!.innerHTML = boxTable(Number(input.value)).value);
    input.addEventListener("input", update);
    if (input.value !== "4") update();
}

export function mapEditor(): Raw {
    const e = wiki.rules.editor;
    const left = inCategory("items").filter((i) => !i.editor);
    return article("Community Maps", trail("Community Maps", "/map-editor/"), "Community maps are courses built by players. You race them alone against the clock, as often as you like.",
        section("Racing", html`<ul><li>Browse maps by popular or new, or search for a map or its creator.</li>
            <li>Log in to save your best time to the map's leaderboard.</li>
            <li>Stuck? Watch the replay of the fastest run.</li>
            <li>First, second and third place on a map are worth ${e.placePoints.slice(0, -1).join(", ")} and ${e.placePoints.at(-1)} points on the community map leaderboard. You lose them when somebody takes your place.</li></ul>`),
        section("Building your own", html`<ol><li>Open Community maps and choose <b>Create map</b>. You need to be logged in.</li>
            <li>Pick a theme and a size, draw the ground and place items.</li>
            <li>Press <b>Test</b> and reach the flag yourself. Only maps you have beaten can be published.</li>
            <li>Press <b>Publish</b>. It costs ${coins(e.publishCost)}, which you get back if you delete the map.</li></ol>`),
        section("Sizes", table(["Size", "Width", "Height"], e.sizes.map((s) => [s.name, `${s.width} tiles`, `${s.height} tiles`]))),
        section("Limits", table(["What", "Limit"], [
            ["Width", `${e.minWidth} to ${e.maxWidth} tiles`], ["Height", `${e.minHeight} to ${e.maxHeight} tiles`],
            ["Items on one map", e.maxObjects], ["Length of a run", `${e.maxMinutes} minutes`], ["Published maps per player", e.maxMaps],
        ])),
        section("Not in the editor", html`<p>You can use every item except ${left.map((i, n) => html`${n > 0 && " and "}${inline(i)}`)}.</p>`));
}

export const updateEntry = (u: Update, max = Infinity) => html`<article class="update" id="${u.date}"><h3>${u.title}</h3><time datetime="${u.date}">${day(u.date)}</time>
    <ul>${u.lines.slice(0, max).map((line) => html`<li>${new Raw(line)}</li>`)}</ul></article>`;

export const updatesPage = () => article("Update History", trail("Update History", "/updates/"), "Everything added to TrapRush, newest first.", html`${updates.map((u) => updateEntry(u))}`);
