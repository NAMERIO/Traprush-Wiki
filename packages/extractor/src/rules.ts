import type { Rules } from "@traprush-wiki/types";
import { load } from "./game.ts";
import { measureMovement } from "./movement.ts";

export async function readRules(): Promise<Rules> {
    const { GameConfig } = await load("shared/gameConfig.ts");
    const room = await load("shared/roomSettings.ts");
    const { CoinDefs } = await load("shared/defs/coinDefs.ts");
    const { LevelDefs, xpToNextLevel } = await load("shared/defs/levelDefs.ts");
    const { ChallengeDefs, DAILY_CHALLENGE_COUNT } = await load("shared/defs/challengeDefs.ts");
    const { AchievementDefs } = await load("shared/defs/achievementDefs.ts");
    const { DiamondPacks } = await load("shared/defs/diamondDefs.ts");
    const { EXCHANGE_COINS, EXCHANGE_DIAMONDS } = await load("shared/defs/bundleDefs.ts");
    const { MAX_MARKET_PRICE, MARKET_LISTING_LIFETIME_MS } = await load("shared/types/market.ts");
    const { CustomMapLimits, MAP_PLACE_POINTS, CUSTOM_MAP_SIZES } = await load("shared/customMaps.ts");
    const { GIFT_DIAMONDS, GIFT_ENDS_AT } = await load("shared/defs/giftDefs.ts");
    const { phases, scoring, partyBox, player, maxPlayersPerRoom, roomCodeLength } = GameConfig;
    return {
        scoring,
        phases: { pick: phases.pickTime, build: phases.buildTime, countdown: phases.countdownTime, race: phases.raceTime },
        room: {
            min: room.MIN_ROOM_PLAYERS, max: maxPlayersPerRoom, build: [...room.BUILD_TIME_CHOICES], race: [...room.RACE_TIME_CHOICES],
            codeLength: roomCodeLength, nameMax: player.nameMaxLen,
        },
        box: { extra: partyBox.extraItems, max: partyBox.maxItems },
        movement: measureMovement(),
        coins: { played: CoinDefs.played, placement: [...CoinDefs.placementBonus], finish: CoinDefs.finish, trapKill: CoinDefs.trapKill, pointsPerCoin: CoinDefs.pointsPerCoin },
        levels: {
            played: LevelDefs.xp.played, scoreCap: LevelDefs.xp.scoreCap, placement: [...LevelDefs.xp.placementBonus], max: LevelDefs.maxLevel,
            xp: Array.from({ length: LevelDefs.maxLevel - 1 }, (_, i) => xpToNextLevel(i + 1)),
        },
        challenges: ChallengeDefs.map(({ label, xp }: any) => ({ label, xp })),
        challengesPerDay: DAILY_CHALLENGE_COUNT,
        achievements: AchievementDefs.map(({ id, name, description }: any) => ({ name, description, img: `img/site/${id}.png` })),
        exchange: { coins: EXCHANGE_COINS, diamonds: EXCHANGE_DIAMONDS },
        diamondPacks: Object.values<any>(DiamondPacks).map((pack, i) => ({ ...pack, img: `img/site/diamonds-${i + 1}.svg` })),
        market: { maxPrice: MAX_MARKET_PRICE, hours: MARKET_LISTING_LIFETIME_MS / 3_600_000 },
        editor: {
            minWidth: CustomMapLimits.minWidth, maxWidth: CustomMapLimits.maxWidth, minHeight: CustomMapLimits.minHeight, maxHeight: CustomMapLimits.maxHeight,
            maxObjects: CustomMapLimits.maxObjects, publishCost: CustomMapLimits.publishCost, maxMinutes: CustomMapLimits.maxRunTicks / GameConfig.tickRate / 60,
            maxMaps: 50, placePoints: [...MAP_PLACE_POINTS],
            sizes: Object.entries<any>(CUSTOM_MAP_SIZES).map(([name, size]) => ({ name: name[0].toUpperCase() + name.slice(1), ...size })),
        },
        gift: { diamonds: GIFT_DIAMONDS, endsAt: new Date(GIFT_ENDS_AT).toISOString() },
    };
}
