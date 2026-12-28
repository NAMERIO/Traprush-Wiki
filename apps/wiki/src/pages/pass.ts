import type { CosmeticEntry, PassReward, PassSeason } from "@traprush-wiki/types";
import { currentSeason, find, isOver, seasonUrl, startedSeasons } from "../data.ts";
import { html, Raw } from "../html.ts";
import { article, count, day, diamonds, section, table, tile } from "../ui.ts";

const reward = (r?: PassReward) => !r ? html`<span class="none">–</span>`
    : r.item ? tile(find(r.item)!)
    : html`<div class="tile"><span class="stage"><img class="pixel" src="/img/site/diamond.png" alt="" width="64" height="64" /></span><b>${r.diamonds} diamonds</b></div>`;

const TRACKS = [["normal", "free"], ["premium", "premium"]] as const;

export const passSources = (entry: CosmeticEntry): Raw[] => startedSeasons().flatMap((season) => TRACKS.flatMap(([track, name]) =>
    season[track].filter((r) => r.item === entry.id).map(({ level }) => isOver(season)
        ? html`It was the level ${level} reward on the ${name} track of <a href="${seasonUrl(season)}">${season.name}</a>. That season is over.`
        : html`Reach level ${level} on the ${name} track of the <a href="${seasonUrl(season)}">${season.name}</a> battle pass.`)));

const seasonList = (shown: PassSeason) => section("All seasons", table(["Season", "Dates", "Levels", "Status"], startedSeasons().map((season) => [
    season === shown ? html`<b>${season.name}</b>` : html`<a href="${seasonUrl(season)}">${season.name}</a>`,
    `${day(season.startsAt)} to ${day(season.endsAt)}`, season.maxLevel, isOver(season) ? "Over" : "Running now",
])));

export function passPage(season = currentSeason(), title = "Battle Pass"): Raw {
    const trail: [string, string][] = [["Battle Pass", "/pass/"]];
    if (!season) return article(title, trail, "The first season has not started yet.");
    if (title !== "Battle Pass") trail.push([title, seasonUrl(season)]);
    const over = isOver(season);
    const total = (track: "normal" | "premium") => season[track].reduce((sum, r) => sum + (r.diamonds ?? 0), 0);
    let sum = 0;
    const totals = [0, ...season.levelXp.map((xp) => (sum += xp))];
    const levels = Array.from({ length: season.maxLevel }, (_, i) => i + 1);
    const at = (track: "normal" | "premium", level: number) => season[track].find((r) => r.level === level);
    return article(title, trail, `${season.name} ${over ? "ran" : "runs"} from ${day(season.startsAt)} until ${day(season.endsAt)}. It ${over ? "had" : "has"} ${season.maxLevel} levels on two tracks.`,
        over && html`<p class="notice">This season is over. Its rewards can no longer be earned or claimed.</p>`,
        section("Tracks", table(["", "Free", "Premium"], [
            ["Price", "Nothing", diamonds(season.premiumPrice)],
            ["Diamonds you get back", diamonds(total("normal")), diamonds(total("premium"))],
            ["Skins, hats and glasses", season.normal.filter((r) => r.item).length, season.premium.filter((r) => r.item).length],
        ])),
        html`<p>${total("normal") > season.premiumPrice && "The free track alone gives more diamonds than the premium track costs. "}Premium together with every level costs ${diamonds(season.allLevelsPrice)}. Rewards of levels you already reached can still be claimed after you unlock premium.</p>`,
        section("Rewards", html`<div class="track" tabindex="0" role="region" aria-label="Rewards by level"><table>
            <thead><tr><th scope="row">Level</th>${levels.map((l) => html`<th scope="col">${l}<small>${count(totals[l - 1])} XP</small></th>`)}</tr></thead>
            <tbody><tr><th scope="row">Free</th>${levels.map((l) => html`<td>${reward(at("normal", l))}</td>`)}</tr>
            <tr class="premium"><th scope="row"><img class="pixel" src="/img/site/battle-pass.png" alt="" width="30" height="26" /><br />Premium</th>${levels.map((l) => html`<td>${reward(at("premium", l))}</td>`)}</tr></tbody></table></div>`),
        section("How to level up", html`<p>All XP you earn during the season counts, from matches and from daily challenges. See <a href="/levels/">how to earn XP</a>. The first level takes ${season.levelXp[0]} XP and the last one ${count(season.levelXp.at(-1)!)}. The whole pass takes ${count(season.totalXp)} XP.</p>`),
        seasonList(season));
}
