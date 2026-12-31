/**
 * Canonical game state creation and transition helpers.
 */

import { GAME_CONFIG, GAME_STATES, SAVE_VERSION, VALID_TRANSITIONS, ELEVATOR_SKINS } from '../utils/balance.js';
import { getUpgradeBonuses } from '../data/upgrades.js';
import { generateId, createSeed } from '../utils/random.js';

export function createDefaultSaveData() {
  return {
    version: SAVE_VERSION,
    profile: {
      bankedGold: 0,
      bestFloor: 0,
      totalRuns: 0,
      totalCashOuts: 0,
      totalDeaths: 0,
      totalMonstersDefeated: 0,
      totalBossesDefeated: 0,
      totalGoldBanked: 0
    },
    upgrades: {
      extraHeart: 0,
      luckyExplorer: 0,
      treasureHunter: 0,
      merchantDiscount: 0,
      escapeMaster: 0
    },
    achievements: [],
    discoveredRelics: [],
    selectedSkin: ELEVATOR_SKINS[0].id,
    completedTransactions: [],
    settings: {
      musicVolume: 0.55,
      soundVolume: 0.8
    },
    activeRun: null,
    lastSummary: null
  };
}

export function createNewRun(saveData, seedInput) {
  const bonuses = getUpgradeBonuses(saveData.upgrades);
  const maxCap = GAME_CONFIG.maximumHealth + bonuses.maxHealthCapBonus;
  const startingHp = Math.min(maxCap, GAME_CONFIG.startingHealth + bonuses.startingBonusHearts);
  const seed = createSeed(seedInput ?? `${Date.now()}-${Math.random()}`);

  return {
    id: generateId('run'),
    status: 'active',
    floor: 0, // Increments to 1 on first descent
    health: startingHp,
    maxHealth: maxCap,
    runGold: 0,
    goldEarnedTotal: 0,
    monstersDefeated: 0,
    bossesDefeated: 0,
    relicsFound: [],
    inventory: [],
    escapeTickets: bonuses.escapeTickets,
    shieldActive: false,
    doubleNextTreasure: false,
    recentEvents: [],
    doors: [],
    selectedDoorId: null,
    currentEvent: null,
    combat: null,
    merchant: null,
    shrine: null,
    floorResolved: true, // Ready to descend from surface to floor 1
    cashOutProcessed: false,
    deathProcessed: false,
    transactionId: null,
    newAchievements: [],
    screen: GAME_STATES.ELEVATOR,
    rngState: seed
  };
}

export function canTransition(fromState, toState) {
  const allowed = VALID_TRANSITIONS[fromState];
  if (!allowed) return false;
  return allowed.includes(toState);
}
