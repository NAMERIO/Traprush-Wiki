import type { CosmeticEntry } from "@traprush-wiki/types";
import { currentSeason, find, inCategory, wiki } from "../data.ts";
import { html, Raw } from "../html.ts";
import { article, coins, count, diamonds, inline, section, table, tile, tiles } from "../ui.ts";

const price = (skin: CosmeticEntry) => Number.parseInt(skin.info[0].rows.find(([label]) => label === "Price")![1], 10);
const inDiamonds = (n: number) => Math.ceil((n * wiki.rules.exchange.diamonds) / wiki.rules.exchange.coins);
const shopSkins = () => inCategory("skins").filter((e) => e.group === "Shop");

// const gift = () => {
//     const { gift } = wiki.rules;
//     return gift && html`<p class="notice" data-until="${gift.endsAt}">Holiday gift: log in before ${day(gift.endsAt)} to get ${diamonds(gift.diamonds)} for free.</p>`;
// };

export const shopPage = (): Raw => article("Shop & Bundles", [["Shop", "/shop/"]], "The shop sells skins for the coins you earn by playing. You can also pay with diamonds.",
    // gift() ?? false,
    section("Skins", html`<div class="tiles">${shopSkins().map((e) => html`<div class="offer">${tile(e, e.rarity)}<p>${coins(price(e))} or ${diamonds(inDiamonds(price(e)))}</p></div>`)}</div>`),
    section("Bundles", html`<p>If you already own part of a bundle, you only pay for the rest.</p>${wiki.bundles.map((b) => html`<div class="bundle"><h3 class="titled"><img class="pixel" src="/img/site/bundle.png" alt="" width="32" height="32" />${b.name} <small>${b.discount}% off</small></h3>
        ${tiles(b.items.map((id) => find(id)!))}<p>${coins(b.price)} instead of ${coins(b.value)}, or ${diamonds(inDiamonds(b.price))}</p></div>`)}`),
    section("More ways to get skins", html`<p>Level up the <a href="/pass/">battle pass</a>, buy from other players on the <a href="/market/">market</a>, or claim the free <a href="/skins/void/">Void</a> and <a href="/skins/discord/">Discord</a> skins.</p>`));

export function coinsPage(): Raw {
    const { coins: c, diamondPacks, exchange } = wiki.rules;
    const season = currentSeason();
    const total = (track: "normal" | "premium") => (season?.[track] ?? []).reduce((sum, r) => sum + (r.diamonds ?? 0), 0);
    return article("Coins & Diamonds", [["Coins & Diamonds", "/coins/"]], "Coins come from playing. Diamonds come from the battle pass or are bought with money.",
        // gift() ?? false,
        section("Earning coins", html`<p>You need to be logged in, and the match needs at least two players.</p>${table(["What", "Coins"], [
            ["Play a match to the end", coins(c.played)],
            ...c.placement.map((n, i) => [`Finish in ${["1st", "2nd", "3rd"][i]} place`, coins(n)]),
            ["Each time you reach the flag", coins(c.finish)], ["Each player your traps knock out", coins(c.trapKill)],
            [`Every ${c.pointsPerCoin} points you score`, coins(1)],
        ])}<p>Last place never gets a placement bonus, even in a small room.</p>`),
        section("Spending coins", html`<ul><li>Skins and bundles in the <a href="/shop/">shop</a></li><li>Skins from other players on the <a href="/market/">market</a></li><li>Publishing a <a href="/map-editor/">community map</a>, for ${coins(wiki.rules.editor.publishCost)}</li></ul>`),
        section("Getting diamonds", html`<p>${season && html`In ${season.name}, the free track of the <a href="/pass/">battle pass</a> gives ${diamonds(total("normal"))} and the premium track another ${diamonds(total("premium"))}. `}You can buy diamonds on the website:</p>
            <div class="cards small">${diamondPacks.map((p) => html`<div class="card"><img src="/${p.img}" alt="" width="84" height="84" /><b>${diamonds(p.diamonds)}</b><small>${p.price}${p.bonus > 0 && html`, ${p.bonus}% bonus`}</small></div>`)}</div>`),
        section("Spending diamonds", html`<p>Diamonds unlock the premium battle pass. In the shop, ${coins(exchange.coins)} are worth ${diamonds(exchange.diamonds)}. Diamonds can't be traded on the market.</p>`));
}

export function levelsPage(): Raw {
    const { levels: l, challenges, challengesPerDay, achievements } = wiki.rules;
    let sum = 0;
    const steps = l.xp.map((xp, i) => ({ level: i + 2, xp, total: (sum += xp) }));
    return article("Levels & Challenges", [["Levels & Challenges", "/levels/"]], "XP raises both your player level and your [[pass|battle pass]] level at the same time. You need to be logged in.",
        section("XP from a match", html`${table(["What", "XP"], [
            ["Play a match to the end", l.played], ["Each point you score", `1, up to ${l.scoreCap}`],
            ...l.placement.map((n, i) => [`Finish in ${["1st", "2nd", "3rd"][i]} place`, n]),
        ])}<p>The match needs at least two players, and last place gets no placement bonus. A win with ${wiki.rules.scoring.winScore} points gives ${l.played + Math.min(wiki.rules.scoring.winScore, l.scoreCap) + l.placement[0]} XP.</p>`),
        section("Daily challenges", html`<p>You get ${challengesPerDay} of these every day. They change at midnight UTC. Claim the XP on the home screen before then.</p>${table(["Challenge", "XP"], challenges.map((c) => [c.label, c.xp]))}`),
        section("Achievements", html`${achievements.map((a) => html`<p class="achievement"><img class="pixel" src="/${a.img}" alt="" width="48" height="48" /><span><b>${a.name}</b><br />${a.description}</span></p>`)}`),
        section("XP for each level", html`<p>The highest level is ${l.max}. Getting there takes ${count(sum)} XP.</p>${table(["Level", "XP from the level before", "XP in total"],
            steps.filter((s) => s.level <= 10 || s.level % 10 === 0 || s.level === l.max).map((s) => [s.level, count(s.xp), count(s.total)]))}`));
}

export function marketPage(): Raw {
    const { market } = wiki.rules;
    const sellable = inCategory("skins").filter((e) => e.info[0].rows.some(([label, value]) => label === "Sold on market" && value === "Yes"));
    return article("Player Market", [["Market", "/market/"]], "Players sell skins to each other for coins in the Market tab of the shop. You need to be logged in.",
        section("Selling", html`<ul><li>Choose any price from ${coins(1)} to ${coins(market.maxPrice)}.</li><li>If nobody buys the skin within ${market.hours} hours, the listing is cancelled and you keep the skin.</li><li>You can cancel a listing yourself at any time.</li></ul>`),
        section("Buying", html`<p>The seller gets your coins and you get the skin right away. Compare with the price in the <a href="/shop/">shop</a> first, because a player can ask for more.</p>`),
        section("Skins you can sell", tiles(sellable)),
        section("What can't be sold", html`<p>Free skins, battle pass skins, the five retired skins such as ${inline(find("skin-green")!)}, and all hats and glasses.</p>`));
}
