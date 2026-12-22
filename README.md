# GRANDMA SARI'S PANTRY — 1 room, 3 locks, 4 courses, 6 grandchildren, 13 jars

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/breinzzy/grandma-sari-pantry-entry/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/breinzzy/grandma-sari-pantry-entry/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete escape room game in a single sunlit frame. You are locked in
Grandma Sari's pantry before breakfast; her rules are written on every jar,
and thirteen jars sit on twelve shelves.

- **Lock 1, jam cupboard padlock (314):** her recipe card — 3 eggs,
  1 lemon, 4 spoons of sugar — a clue hidden in plain sight.
- **Lock 2, recipe tin dial (620):** flour dust in the recipe book reads
  "the year, then the empty shelf." The painted sign says EST. 1962.
- **Lock 3, back-door keypad (3140):** feed the fuse box, then enter the
  house she cooks for, then the empty shelf, and turn the brass key.

Decision economy: the kitchen drawer holds six tools, your apron holds
three. Hints unlock only after the pantry stalls for 40 seconds and cost
five supper minutes. Breakfast brings a recipe-book debrief, three endings.

Play: serve `game/` statically (`node serve.ts`, then
http://localhost:8080) — keyboard and mouse, offline, no network.
Three.js is vendored under `game/vendor/`; the room, puzzles, recipe book,
HUD and kitchen audio are original source under `game/src/`.

Screenshots are real renders of the game's own staged states
(`?shot=cover|dial|drawer|debrief`): the pantry late in course 4, the
recipe tin dial, the drawer decision, and the breakfast debrief.
