/**
 * Centralized game configuration, state enums, and legal transitions.
 * Source of truth: LOOT_ELEVATOR_GDD.md
 */

export const SAVE_VERSION = 1;
export const SAVE_STORAGE_KEY = 'loot_elevator_save_v1';

export const GAME_STATES = Object.freeze({
  MENU: 'menu',
  ELEVATOR: 'elevator',
  DOOR_SELECTION: 'door_selection',
  EVENT: 'event',
  COMBAT: 'combat',
  MERCHANT: 'merchant',
  SHRINE: 'shrine',
  CASH_OUT: 'cash_out',
  GAME_OVER: 'game_over',
  SUMMARY: 'summary',
  SHOP: 'shop',
  COLLECTION: 'collection'
});

export const VALID_TRANSITIONS = Object.freeze({
  [GAME_STATES.MENU]: [
    GAME_STATES.ELEVATOR,
    GAME_STATES.DOOR_SELECTION,
    GAME_STATES.EVENT,
    GAME_STATES.COMBAT,
    GAME_STATES.MERCHANT,
    GAME_STATES.SHRINE,
    GAME_STATES.SHOP,
    GAME_STATES.COLLECTION
  ],
  [GAME_STATES.SHOP]: [GAME_STATES.MENU],
  [GAME_STATES.COLLECTION]: [GAME_STATES.MENU],
  [GAME_STATES.ELEVATOR]: [
    GAME_STATES.DOOR_SELECTION,
    GAME_STATES.CASH_OUT,
    GAME_STATES.SUMMARY,
    GAME_STATES.MENU
  ],
  [GAME_STATES.DOOR_SELECTION]: [
    GAME_STATES.EVENT,
    GAME_STATES.COMBAT,
    GAME_STATES.MERCHANT,
    GAME_STATES.SHRINE,
    GAME_STATES.MENU
  ],
  [GAME_STATES.EVENT]: [
    GAME_STATES.ELEVATOR,
    GAME_STATES.COMBAT,
    GAME_STATES.GAME_OVER,
    GAME_STATES.SUMMARY,
    GAME_STATES.MENU
  ],
  [GAME_STATES.COMBAT]: [
    GAME_STATES.ELEVATOR,
    GAME_STATES.EVENT,
    GAME_STATES.GAME_OVER,
    GAME_STATES.SUMMARY,
    GAME_STATES.MENU
  ],
  [GAME_STATES.MERCHANT]: [
    GAME_STATES.ELEVATOR,
    GAME_STATES.MENU
  ],
  [GAME_STATES.SHRINE]: [
    GAME_STATES.ELEVATOR,
    GAME_STATES.COMBAT,
    GAME_STATES.GAME_OVER,
    GAME_STATES.SUMMARY,
    GAME_STATES.MENU
  ],
  [GAME_STATES.CASH_OUT]: [
    GAME_STATES.SUMMARY,
    GAME_STATES.MENU
  ],
  [GAME_STATES.GAME_OVER]: [
    GAME_STATES.SUMMARY,
    GAME_STATES.MENU
  ],
  [GAME_STATES.SUMMARY]: [
    GAME_STATES.ELEVATOR,
    GAME_STATES.MENU,
    GAME_STATES.SHOP,
    GAME_STATES.COLLECTION
  ]
});

export const GAME_CONFIG = Object.freeze({
  startingHealth: 3,
  maximumHealth: 5,
  absoluteMaxHealth: 6,
  doorsPerFloor: 3,
  bossInterval: 10,

  events: {
    treasure: 30,
    monster: 25,
    merchant: 10,
    trap: 15,
    shrine: 12
  },

  combat: {
    playerBaseDamage: 5,
    enemyBaseDamage: 3,
    criticalChance: 0.05,
    criticalMultiplier: 1.75,
    defendReduction: 0.5,
    damageVarianceMin: 1,
    damageVarianceMax: 4,
    enemyVarianceMin: 0,
    enemyVarianceMax: 1,
    bombDamage: 10
  },

  rewards: {
    baseGold: 20,
    floorMultiplier: 1.12,
    treasureMinMult: 0.9,
    treasureMaxMult: 1.55,
    monsterGoldMult: 0.75,
    bossGoldMult: 3.0
  },

  progression: {
    maximumUpgradeLevel: 3
  },

  recentEventHistorySize: 3,
  transitionLockMs: 280,
  elevatorDescentMs: 750,
  doorRevealMs: 650,
  combatTurnDelayMs: 420
});

export const RARITY_ORDER = Object.freeze(['common', 'uncommon', 'rare', 'epic', 'legendary']);

export const RARITY_META = Object.freeze({
  common: { label: 'Common', color: '#c8c4b8', bg: 'rgba(200, 196, 184, 0.14)', weight: 50 },
  uncommon: { label: 'Uncommon', color: '#5eead4', bg: 'rgba(94, 234, 212, 0.14)', weight: 28 },
  rare: { label: 'Rare', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.16)', weight: 14 },
  epic: { label: 'Epic', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.18)', weight: 6 },
  legendary: { label: 'Legendary', color: '#f4c542', bg: 'rgba(244, 197, 66, 0.2)', weight: 2 }
});

export const ELEVATOR_SKINS = Object.freeze([
  {
    id: 'iron_classic',
    name: 'Iron Cage',
    description: 'Weathered forged iron held by groaning chains.',
    unlockedBy: 'default',
    cost: 0,
    accent: '#9ca3af',
    trim: '#6b7280',
    glow: '#f4c542'
  },
  {
    id: 'gilded_vault',
    name: 'Gilded Vault',
    description: 'Burnished brass elevator fit for a daring delver.',
    unlockedBy: 'achievement',
    achievementId: 'gold_200',
    cost: 0,
    accent: '#f4c542',
    trim: '#b45309',
    glow: '#fde68a'
  },
  {
    id: 'amethyst_crypt',
    name: 'Runed Descent',
    description: 'Warded with whispering amethyst sigils.',
    unlockedBy: 'achievement',
    achievementId: 'floor_10',
    cost: 0,
    accent: '#c084fc',
    trim: '#7e22ce',
    glow: '#e9d5ff'
  },
  {
    id: 'crimson_forge',
    name: 'Blood Forged',
    description: 'Tempered in the fires of slain guardians.',
    unlockedBy: 'achievement',
    achievementId: 'monsters_10',
    cost: 0,
    accent: '#f87171',
    trim: '#991b1b',
    glow: '#fca5a5'
  }
]);
