/**
 * Complete catalog of 20 distinct loot items across 5 rarities.
 * Every item has real, data-driven gameplay behavior.
 */

export const ITEMS = Object.freeze({
  // --- COMMON (4) ---
  golden_coin: {
    id: 'golden_coin',
    name: 'Golden Coin Pouch',
    rarity: 'common',
    type: 'instant_gold',
    icon: 'coin_pouch',
    basePrice: 18,
    goldValue: 18,
    description: 'A pouch of stamped dungeon coins. Converts immediately to run gold.',
    shortEffect: '+Gold'
  },
  antidote_vial: {
    id: 'antidote_vial',
    name: 'Antidote Vial',
    rarity: 'common',
    type: 'consumable',
    usableInCombat: true,
    usableOutOfCombat: true,
    icon: 'antidote',
    basePrice: 22,
    effect: 'cure_poison_heal',
    description: 'Purges spider venom and grants poison immunity for the current fight.',
    shortEffect: 'Cure Poison'
  },
  bread_crust: {
    id: 'bread_crust',
    name: 'Stale Hearthloaf',
    rarity: 'common',
    type: 'consumable',
    usableInCombat: true,
    usableOutOfCombat: true,
    icon: 'bread',
    basePrice: 20,
    effect: 'heal_or_gold',
    description: 'Restores 1 heart if injured, or sells for 15 run gold if at full health.',
    shortEffect: '+1 HP / 15g'
  },
  rust_dagger: {
    id: 'rust_dagger',
    name: 'Rusty Dagger',
    rarity: 'common',
    type: 'relic',
    icon: 'dagger',
    basePrice: 36,
    stats: { attack: 2 },
    description: 'Chipped but reliable. Increases attack power by +2 for this run.',
    shortEffect: '+2 ATK'
  },

  // --- UNCOMMON (5) ---
  health_potion: {
    id: 'health_potion',
    name: 'Health Potion',
    rarity: 'uncommon',
    type: 'consumable',
    usableInCombat: true,
    usableOutOfCombat: true,
    icon: 'potion',
    basePrice: 32,
    effect: 'heal_1',
    description: 'Warm crimson elixir. Restores 1 heart (up to your max health).',
    shortEffect: '+1 Heart'
  },
  shield_charm: {
    id: 'shield_charm',
    name: 'Shield Charm',
    rarity: 'uncommon',
    type: 'consumable',
    usableInCombat: true,
    usableOutOfCombat: true,
    icon: 'shield_charm',
    basePrice: 38,
    effect: 'grant_shield',
    description: 'Summons a spectral ward that blocks the next instance of damage.',
    shortEffect: 'Block 1 Hit'
  },
  iron_bomb: {
    id: 'iron_bomb',
    name: 'Iron Bomb',
    rarity: 'uncommon',
    type: 'consumable',
    usableInCombat: true,
    usableOutOfCombat: false,
    icon: 'bomb',
    basePrice: 34,
    effect: 'bomb_damage',
    description: 'Hurl during combat for 10+ scaled damage that ignores enemy defense.',
    shortEffect: '10+ DMG'
  },
  smoke_bomb: {
    id: 'smoke_bomb',
    name: 'Smoke Bomb',
    rarity: 'uncommon',
    type: 'consumable',
    usableInCombat: true,
    usableOutOfCombat: false,
    icon: 'smoke_bomb',
    basePrice: 40,
    effect: 'escape_combat',
    description: 'Vanish in ash to escape any non-boss monster encounter unharmed.',
    shortEffect: 'Escape Fight'
  },
  thief_glove: {
    id: 'thief_glove',
    name: "Thief's Glove",
    rarity: 'uncommon',
    type: 'relic',
    icon: 'glove',
    basePrice: 48,
    stats: { stealImmune: true, goldMult: 0.15 },
    description: 'Stops goblins from stealing gold and boosts gold found by +15%.',
    shortEffect: 'No Steal, +15% g'
  },

  // --- RARE (5) ---
  lucky_ring: {
    id: 'lucky_ring',
    name: 'Lucky Ring',
    rarity: 'rare',
    type: 'relic',
    icon: 'ring',
    basePrice: 64,
    stats: { luck: 0.15, treasureWeight: 8 },
    description: 'Improves rare loot odds and makes treasure doors appear more often.',
    shortEffect: '+Luck & Loot'
  },
  ancient_key: {
    id: 'ancient_key',
    name: 'Ancient Key',
    rarity: 'rare',
    type: 'key',
    icon: 'key',
    basePrice: 52,
    effect: 'unlock_bonus',
    description: 'Unlocks sealed chests, disarms traps effortlessly, and opens shrine secrets.',
    shortEffect: 'Special Option'
  },
  blood_ruby: {
    id: 'blood_ruby',
    name: 'Blood Ruby',
    rarity: 'rare',
    type: 'instant_gold',
    icon: 'ruby',
    basePrice: 70,
    goldValue: 72,
    description: 'A glowing crimson gem prized by surface collectors. Grants generous run gold.',
    shortEffect: '++Gold'
  },
  emerald_idol: {
    id: 'emerald_idol',
    name: 'Emerald Idol',
    rarity: 'rare',
    type: 'relic',
    icon: 'idol',
    basePrice: 68,
    stats: { goldMult: 0.25 },
    description: 'A carved stone figurine that boosts all run gold earned by +25%.',
    shortEffect: '+25% Gold'
  },
  warding_lantern: {
    id: 'warding_lantern',
    name: 'Warding Lantern',
    rarity: 'rare',
    type: 'relic',
    icon: 'lantern',
    basePrice: 62,
    stats: { trapResist: 1, critChance: 0.05 },
    description: 'Reduces trap failure damage and raises critical strike chance by +5%.',
    shortEffect: 'Trap Ward, +5% Crit'
  },

  // --- EPIC (3) ---
  cursed_skull: {
    id: 'cursed_skull',
    name: 'Cursed Skull',
    rarity: 'epic',
    type: 'relic',
    icon: 'skull',
    basePrice: 78,
    stats: { goldMult: 0.5, cursedExtraDamage: 1 },
    description: 'Grants +50% gold from all sources, but enemies deal +1 extra damage.',
    shortEffect: '+50% g, +1 Taken'
  },
  sunblade_shard: {
    id: 'sunblade_shard',
    name: 'Sunblade Shard',
    rarity: 'epic',
    type: 'relic',
    icon: 'sunblade',
    basePrice: 95,
    stats: { attack: 4, critChance: 0.1 },
    description: 'A radiant blade fragment. +4 attack power and +10% critical hit chance.',
    shortEffect: '+4 ATK, +10% Crit'
  },
  bone_dice: {
    id: 'bone_dice',
    name: 'Bone Dice',
    rarity: 'epic',
    type: 'consumable',
    usableInCombat: false,
    usableOutOfCombat: true,
    icon: 'dice',
    basePrice: 58,
    effect: 'double_next_treasure',
    description: 'Empower your luck so the next treasure reward pays out double gold.',
    shortEffect: '2x Next Chest'
  },

  // --- LEGENDARY (3) ---
  phoenix_feather: {
    id: 'phoenix_feather',
    name: 'Phoenix Feather',
    rarity: 'legendary',
    type: 'relic',
    icon: 'feather',
    basePrice: 120,
    stats: { phoenixSave: true },
    description: 'Burns to ash to save you from one fatal blow, reviving you with 1 heart.',
    shortEffect: 'Revive Once'
  },
  crown_of_embers: {
    id: 'crown_of_embers',
    name: 'Crown of Embers',
    rarity: 'legendary',
    type: 'relic',
    icon: 'crown',
    basePrice: 140,
    stats: { attack: 3, goldMult: 0.35, critChance: 0.1 },
    description: 'Royal fire incarnate. +3 ATK, +35% gold, and +10% critical chance.',
    shortEffect: '+3 ATK, +35% g'
  },
  abyssal_compass: {
    id: 'abyssal_compass',
    name: 'Abyssal Compass',
    rarity: 'legendary',
    type: 'relic',
    icon: 'compass',
    basePrice: 130,
    stats: { luck: 0.25, floorBonusGold: 12 },
    description: 'Points toward impossible riches. +25% luck and +12 gold every descent.',
    shortEffect: '+Luck, +12g/Floor'
  }
});

export const ITEM_LIST = Object.freeze(Object.values(ITEMS));

export const MERCHANT_STOCK_POOL = Object.freeze([
  'health_potion',
  'shield_charm',
  'iron_bomb',
  'antidote_vial',
  'bread_crust',
  'smoke_bomb',
  'rust_dagger',
  'ancient_key',
  'lucky_ring',
  'thief_glove',
  'emerald_idol',
  'warding_lantern',
  'bone_dice',
  'sunblade_shard',
  'cursed_skull',
  'phoenix_feather'
]);

export function getItemById(id) {
  return ITEMS[id] || null;
}
