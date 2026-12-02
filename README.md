# sprout-hollow

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/miuoas47-gif/sprout-hollow/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/miuoas47-gif/sprout-hollow/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sprout Hollow — a complete, original gardening game that plays offline in a desktop browser: till 18 plots across three beds, plant six seasonal crops, water, fight weeds and aphids, harvest, and sell at the market to earn 200 coins by day 28 and win the Harvest Festival. All art is drawn in code and all sounds are synthesized with WebAudio — no network, no build step, no libraries.

## Run it

```sh
python3 -m http.server --directory game 8123
```

Then open http://localhost:8123 — or just open `game/index.html` in a desktop browser.

Build the entry output with Node 22:

```sh
MAKEFUN_OUTPUT_DIR=/tmp/sprout-out node main.ts
```

## How to play

- **Tools (keys 1–5):** Hoe (till, pull weeds), Watering Can (8 waters, refill free at the well), Harvest Basket (pick ripe crops), Shovel (clear a plot), Fertilizer (+1 growth, 6c).
- **Seeds (keys 6, 7, 8, 9, 0, -):** Carrot, Lettuce, Strawberry, Sunflower, Tomato, Pumpkin — each with its own season, grow time, seed price and sell price. Click a seed in the shop to buy more.
- **Days & seasons:** 28 days, 7 per season. Crops grow only on days their soil is watered; in-season crops grow 1.5×, winter 0.5×. Rain sometimes waters everything overnight. Weeds creep in and aphids nibble.
- **Market:** the basket holds your harvest — click it to sell one crop, or press **S** to sell all. Three market orders each day pay bonus coins when your basket holds enough.
- **Goal:** earn 200 coins by day 28. **Space** ends the day.

---

<sub>Entered on [make.fun](https://make.fun/?ref=6gvkzysc&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
