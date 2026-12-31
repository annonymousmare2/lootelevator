# Loot Elevator — Project Status, Structure & File Reference

**Last Updated:** 2026-12-31  
**Version:** 1.0.0 (Complete v1.0 implementation built in one go per user instruction)  
**Source of Truth:** `LOOT_ELEVATOR_GDD.md` & `LOOT_ELEVATOR_AI_AGENT_PROMPT.txt`

---

## Current Project Status

| Area | Status | Notes |
| --- | --- | --- |
| Project setup & Vite config | ✅ Done | Pure vanilla ES6+ modules, zero runtime dependencies, works via Vite or any static HTTP server |
| Core architecture & state machine | ✅ Done | `GameController`, `EventBus`, `GameState`, legal transition enforcement, action locking |
| Versioned persistence & recovery | ✅ Done | `SaveManager` (`v1`), schema validation, migrations, safe fallback, active-run door/event recovery |
| Seeded RNG (no reroll on refresh) | ✅ Done | Mulberry32 PRNG persisted in `activeRun.rngState` |
| Elevator & 3-door system | ✅ Done | Normalized weighted selection, imperfect clues, recent-event dampener, boss milestone override every 10 floors |
| All 6 event categories | ✅ Done | Treasure, Monster, Merchant, Trap, Mystery Shrine, Boss (Guardian) |
| Turn-based combat | ✅ Done | Attack, Defend, Use Item, Escape Ticket, enemy intent telegraphs, crits, poison, gold steal, charge/pierce, boss patterns |
| 20 distinct loot items (5 rarities) | ✅ Done | Every item has active/passive/key/gold gameplay effects + Codex discovery tracking |
| 5 enemy types + 6 dungeon stages | ✅ Done | Skeleton, Goblin, Cave Spider, Shadow Beast, Dungeon Guardian; Forgotten Cellar → Shadow Crypt → Haunted Depths → Abyssal Prison → Ancient Ruins → The Void |
| Economy & permanent progression | ✅ Done | Separate Run Gold vs Banked Gold, idempotent Cash-Out transactions, death never touches Banked Gold, 5 upgrades × 3 levels, 10 achievements, 4 elevator skins |
| Pixel-art visuals & FX | ✅ Done | Cohesive crisp SVG pixel-art sprites + Canvas2D ambient dust/burst particles + stage lighting themes |
| Audio | ✅ Done | Procedural Web Audio API SFX + ambient loop, gesture unlock, independent Music/SFX sliders |
| Mobile-first responsive UI | ✅ Done | Portrait-first `100dvh`, safe-area insets, >=48px touch targets, no hover dependencies, graceful desktop/landscape framing |
| End-to-end verification | ✅ Done | Verified live at `http://localhost:8080/` (390×844 portrait): 0 console errors, 0 404s, door refresh persistence, combat, treasure, cash-out, summary, permanent bank persistence |

---

## Environment Note

- **Node.js / npm** and **Python** were not installed in this environment during initial inspection, so `vite build` / `npm run dev` could not be executed locally here.
- To guarantee the game runs smoothly both **with Vite** (`npm install && npm run dev` / `npm run build`) and **without a bundler**, all code uses clean native ES6+ modules (`<script type="module">`) with zero bare npm imports.
- Verification is performed by serving the folder via a lightweight local HTTP server and inspecting/playing in a real browser.

---

## Directory Structure

```text
Loot Elevator/
├── index.html                        # App shell, viewport/safe-area config, canvas & screen mounts
├── package.json                      # Vite project manifest (v1.0.0)
├── vite.config.js                    # Relative-base Vite config for static HTML5 hosting
├── PROJECT_STATUS.md                 # This status, architecture, and file reference document
└── src/
    ├── main.js                       # Entry point wiring EventBus, Controller, Audio, FX, Renderer
    ├── game.css                      # Dark-fantasy pixel-art mobile-first stylesheet
    ├── core/
    │   ├── EventBus.js               # Lightweight pub/sub bus decoupling logic from UI/audio/FX
    │   ├── GameState.js              # Default save schema, new-run factory, transition guard
    │   ├── SaveManager.js            # Versioned localStorage manager, validation, migrations, fallback
    │   └── GameController.js         # Single authoritative controller for all actions & transitions
    ├── systems/
    │   ├── ElevatorSystem.js         # Floor advancement, stage lookup, boss milestone checks
    │   ├── DoorSystem.js             # Seeded weighted 3-door generation, clue pairing, boss override
    │   ├── EventSystem.js            # Treasure, Trap, Shrine, and Merchant resolution (idempotent)
    │   ├── CombatSystem.js           # Turn-based combat, AI intents, poison/steal/charge/boss logic
    │   ├── LootSystem.js             # Weighted rarity rolling, item grants, passive stat aggregation
    │   ├── EconomySystem.js          # Run vs banked gold, pricing, idempotent cash-out & death penalty
    │   └── ProgressionSystem.js      # Upgrades, achievements, unlockable elevator skins
    ├── data/
    │   ├── floors.js                 # 6 dungeon stages (1-5, 6-10, 11-15, 16-20, 21-25, 26+) & scaling
    │   ├── doors.js                  # Wooden/Iron/Cursed/Boss doors, imperfect clues, modifiers
    │   ├── items.js                  # Complete catalog of 20 loot items across 5 rarities
    │   ├── enemies.js                # 4 regular monsters + Dungeon Guardian boss definitions
    │   ├── events.js                 # Treasure, Trap, and Mystery Shrine event templates
    │   ├── upgrades.js               # 5 permanent upgrades × 3 levels & bonus calculators
    │   └── achievements.js           # 10 permanent achievements & skin unlocks
    ├── ui/
    │   ├── Renderer.js               # Screen orchestrator, keyboard shortcuts, modals, toasts, FX
    │   ├── sprites.js                # Cohesive dark-fantasy pixel-art SVG sprite library
    │   ├── particles.js              # Canvas2D ambient dust/embers & reactive burst effects
    │   ├── components/
    │   │   ├── Hud.js                # Persistent top HUD (floor, stage, hearts, gold, statuses, bag)
    │   │   └── Modals.js             # Inventory, Settings, How To Play, and Confirm dialogs
    │   └── screens/
    │       ├── MenuScreen.js         # Title, Play/Continue Run, Banked Gold, Best Floor, nav buttons
    │       ├── ElevatorScreen.js     # Elevator cab animation, descent & cash-out controls
    │       ├── DoorSelectionScreen.js# 3 door cards (or Boss Gate), reveal & fade-out transition
    │       ├── EventScreen.js        # Treasure, Trap, and Mystery Shrine presentation & outcomes
    │       ├── CombatScreen.js       # Player vs enemy arena, HP bar, intents, Attack/Defend/Item
    │       ├── MerchantScreen.js     # Wandering merchant shop with rarity borders & discounts
    │       ├── ShopScreen.js         # Surface permanent upgrade shop & elevator skins selector
    │       ├── CollectionScreen.js   # Item Codex (20), Achievements (10), and lifetime stats
    │       └── SummaryScreen.js      # Cash-Out or Death run summary & retry options
    └── utils/
        ├── balance.js                # Centralized GAME_CONFIG, GAME_STATES, VALID_TRANSITIONS, skins
        ├── random.js                 # Deterministic Mulberry32 SeededRandom & ID generator
        ├── validation.js             # Defensive type/bounds sanitization & formatting helpers
        └── audio.js                  # Web Audio procedural SFX & dark-fantasy ambient music loop
```

---

## Detailed File Reference

### Root Files
- `index.html` — Mobile-first HTML shell with `viewport-fit=cover`, SVG favicon, `<canvas id="fx-canvas">`, and mounts for screens, modals, toasts, and floating combat numbers.
- `package.json` — Defines Vite dev/build/preview scripts and ES module mode.
- `vite.config.js` — Uses `base: './'` for clean static hosting across itch.io, Poki, CrazyGames, or GitHub Pages.

### `src/utils/`
- `balance.js` — Authoritative config matching GDD (`startingHealth: 3`, `maximumHealth: 5`, `doorsPerFloor: 3`, `bossInterval: 10`, event weights `30/25/10/15/12`, combat stats, reward curve, `RARITY_META`, `ELEVATOR_SKINS`, `GAME_STATES`, and `VALID_TRANSITIONS`).
- `random.js` — `SeededRandom` (Mulberry32) with `int`, `float`, `chance`, `pick`, auto-normalizing `weightedPick`, and `getState()`/`fromState()` serialization so browser refreshes never reroll doors or loot.
- `validation.js` — Safe numeric clamping, object guards, deduplication, deep clone, and gold formatting.
- `audio.js` — Procedural Web Audio synthesizer unlocked on first user gesture, providing independent `musicVolume` and `soundVolume` controls plus 16 distinct SFX cues (elevator chains, door creak, treasure, legendary, monster growl, attack, crit, defend, hit, trap, potion, shrine, cash-out, death, click, error).

### `src/data/`
- `floors.js` — 6 stages with distinct color palettes, enemy pools, event weight adjustments, smooth floor gold curve (`F1 ~20`, `F5 ~50`, `F10 ~100`, `F15 ~180`, `F20 ~300`, `F25 ~500`), and difficulty scaling.
- `doors.js` — `wooden`, `iron`, `cursed`, and `boss_gate` definitions with imperfect clue probability matrices (`appearanceForEvent`) so visual cues hint without guaranteeing outcomes, plus optional door modifiers (`Gilded Seam`, `Ominous Draft`, `Eerily Silent`).
- `items.js` — All 20 loot items across Common (4), Uncommon (5), Rare (5), Epic (3), and Legendary (3).
- `enemies.js` — Skeleton, Goblin (steal gold), Cave Spider (venom), Shadow Beast (charge + pierce), and Dungeon Guardian (boss with Chain Cleave, Rune Beam, Stone Bulwark heal/brace, Warden Verdict charge).
- `events.js` — 3 Treasure chests, 3 Trap encounters (with Disarm/Dodge/Ancient Key options), and 3 Mystery Shrines (with clear risk/reward costs and confirmation prompts).
- `upgrades.js` — 5 permanent upgrades × 3 levels (`extraHeart`, `luckyExplorer`, `treasureHunter`, `merchantDiscount`, `escapeMaster`) with `getUpgradeBonuses()`.
- `achievements.js` — 10 permanent achievements unlocking 3 bonus elevator skins (`gilded_vault`, `amethyst_crypt`, `crimson_forge`).

### `src/core/`
- `EventBus.js` — Decoupled pub/sub event emitter.
- `GameState.js` — Creates default save data, creates new runs from permanent upgrades, and checks legal state transitions.
- `SaveManager.js` — Handles `localStorage` probe, read/write error safety with in-memory fallback, JSON corruption recovery, `v0 → v1` migration, and strict schema sanitization of both profile and `activeRun`.
- `GameController.js` — Central authority handling all player actions, transition locking (`isLocked`), `visibilitychange`/`pagehide` autosave, immediate persistence of doors/events, and idempotent reward/cash-out/death resolution.

### `src/systems/`
- `ElevatorSystem.js` — Floor increment, stage lookup, boss milestone check.
- `DoorSystem.js` — Weighted normal door generation with automatic weight normalization and recent-event dampener; milestone boss gate override.
- `EventSystem.js` — Treasure, Trap, Shrine, and Merchant creation/resolution guarded by `resolved` and `rewardGranted` flags.
- `CombatSystem.js` — Full turn sequence (validate → player action → victory check → enemy turn → poison tick → death check → reset defend), supporting Phoenix Feather revive, Shield Ward block, Thief's Glove anti-steal, and Antidote immunity.
- `LootSystem.js` — Depth/luck-weighted rarity rolling, instant gold conversion, Relic codex tracking, and passive stat aggregation.
- `EconomySystem.js` — Strict Run Gold vs Banked Gold separation, merchant price scaling + discount, `completedTransactions` idempotency guard on Cash-Out, and non-destructive death handling.
- `ProgressionSystem.js` — Upgrade purchasing, skin equip gating, and achievement evaluation.

### `src/ui/`
- `sprites.js` — Hand-crafted crisp pixel-art SVG sprites (`shape-rendering="crispEdges"`) for all doors, elevator cab, player knight, 4 enemies, Dungeon Guardian boss, chest/trap/shrine/merchant scenes, hearts, coins, and all 20 items + 5 upgrades.
- `particles.js` — Canvas2D ambient pixel motes adapting to dungeon stage color plus reactive gold/magic/phoenix bursts.
- `Renderer.js` — Connects `EventBus` and `GameController` to all screens, modals, keyboard shortcuts (`1-3` doors, `A`/`D` combat, `Enter` descend, `Esc` close modal), toasts, floating numbers, and screen shake.
- `components/Hud.js` & `components/Modals.js` — Persistent run HUD and reusable accessible dialogs.
- `screens/*.js` — 9 dedicated screens covering the entire gameplay loop.

---

## Testing Checklist (From GDD §17)

- [x] A complete run can start and finish (verified start → Floor 1 → Floor 2 → Cash Out → Summary → Menu).
- [x] Three-door selection works on normal floors.
- [x] Only the selected door reveals its event.
- [~] All six event categories implemented; Monster Combat and Treasure live-verified in browser (Trap, Merchant, Shrine, Boss logic implemented & ready for full deep-run playtest).
- [x] Combat supports attack, defend, and item usage (Attack & Defend live-verified against Cutpurse Goblin; item usage wired).
- [~] Boss floors implemented at configured milestones (every 10 floors, override logic verified in code).
- [x] Death loses unbanked gold only (implemented & enforced in `EconomySystem.processDeath`).
- [x] Cash-out transfers gold exactly once (idempotent transaction guard; live-verified 44g transferred once).
- [x] Permanent upgrades and achievements persist (`Safe Return`, `44 BANK`, `FL 2 BEST` persisted across reload).
- [x] Refresh does not reroll an active floor (exact 3 Floor 1 doors preserved after reload + Continue Run).
- [x] Refresh does not duplicate a reward (guarded by `resolved`, `rewardGranted`, and `completedTransactions`).
- [x] Mobile touch controls work reliably (390×844 portrait verified).
- [x] Music and sound settings work (sliders + Test Sound Effect verified).
- [x] The game handles storage errors safely (probe + `try/catch` + in-memory fallback in `SaveManager`).
- [x] No console errors during gameplay (0 console errors, 0 404s across 50 requests).

## QA Fixes Applied After Browser Test

1. **Combat Victory `-undefined` Floating Text:** Included `playerDamage` and `isCrit` in `CombatSystem._handleVictory()` return payload and added a numeric guard in `GameController.combatAttack()`.
2. **Floating Text & Toast Spacing:** Added vertical staggering and dark pill backdrop to `.floating-num`, positioned gold reward floats higher than damage floats, compacted `.toast`, and added top padding to `.summary-screen` so achievement toasts do not overlap the summary emblem.
3. **Dark-Fantasy Scrollbars:** Styled thin translucent dark scrollbars (`scrollbar-width: thin` and `::-webkit-scrollbar`) for `.screen`, `.scroll-section`, and `.modal-body` to replace the wide default white Windows scrollbar.
