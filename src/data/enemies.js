/**
 * Enemy roster and boss definitions.
 * Behaviors align with GDD: Skeleton, Goblin, Cave Spider, Shadow Beast, Dungeon Guardian.
 */

export const ENEMIES = Object.freeze({
  skeleton: {
    id: 'skeleton',
    name: 'Rattling Skeleton',
    sprite: 'skeleton',
    isBoss: false,
    baseHp: 14,
    baseDamage: 1,
    goldMultiplier: 1.0,
    description: 'Ancient bones animated by restless duty.',
    actions: [
      { id: 'slash', name: 'Rusty Slash', weight: 75, damageMult: 1.0, text: 'swings a chipped blade!' },
      { id: 'guard_strike', name: 'Bone Shield Bash', weight: 25, damageMult: 1.0, defendSelf: 2, text: 'strikes behind its shield!' }
    ]
  },
  goblin: {
    id: 'goblin',
    name: 'Cutpurse Goblin',
    sprite: 'goblin',
    isBoss: false,
    baseHp: 12,
    baseDamage: 1,
    goldMultiplier: 1.15,
    stealChance: 0.32,
    description: 'Quick fingers always eyeing your unbanked coins.',
    actions: [
      { id: 'stab', name: 'Dirty Stab', weight: 65, damageMult: 1.0, text: 'lunges with a jagged knife!' },
      { id: 'steal', name: 'Coin Snatch', weight: 35, stealGold: true, damageMult: 1.0, text: 'snatches at your gold pouch!' }
    ]
  },
  cave_spider: {
    id: 'cave_spider',
    name: 'Cave Spider',
    sprite: 'cave_spider',
    isBoss: false,
    baseHp: 16,
    baseDamage: 1,
    goldMultiplier: 1.1,
    poisonChance: 0.45,
    description: 'Venom drips from obsidian fangs in the dark.',
    actions: [
      { id: 'bite', name: 'Fang Bite', weight: 55, damageMult: 1.0, text: 'snaps forward with iron fangs!' },
      { id: 'venom', name: 'Venom Spit', weight: 45, applyPoison: true, damageMult: 1.0, text: 'spits burning violet venom!' }
    ]
  },
  shadow_beast: {
    id: 'shadow_beast',
    name: 'Shadow Beast',
    sprite: 'shadow_beast',
    isBoss: false,
    baseHp: 22,
    baseDamage: 2,
    goldMultiplier: 1.45,
    description: 'A hulking silhouette forged from tower dread.',
    actions: [
      { id: 'claw', name: 'Rend', weight: 60, damageMult: 1.0, text: 'tears at you with shadow claws!' },
      { id: 'charge', name: 'Gather Dread', weight: 20, chargeNext: true, damageMult: 0, text: 'coils in darkness, preparing a crushing blow!' },
      { id: 'heavy_slam', name: 'Abyssal Slam', weight: 20, damageMult: 1.0, pierceDefend: true, text: 'slams down, piercing half your guard!' }
    ]
  },
  dungeon_guardian: {
    id: 'dungeon_guardian',
    name: 'Dungeon Guardian',
    sprite: 'dungeon_guardian',
    isBoss: true,
    baseHp: 46,
    baseDamage: 2,
    goldMultiplier: 3.0,
    description: 'Colossal warden bound to the milestone shaft. Defeat it to descend deeper.',
    actions: [
      { id: 'cleave', name: 'Chain Cleave', weight: 35, damageMult: 1.0, text: 'sweeps heavy iron chains across the room!' },
      { id: 'cursed_beam', name: 'Rune Beam', weight: 25, pierceDefend: true, damageMult: 1.0, text: 'fires a violet rune beam that sears your guard!' },
      { id: 'fortify', name: 'Stone Bulwark', weight: 20, healPercent: 0.12, defendSelf: 3, damageMult: 0, text: 'draws power from the floor, mending cracks!' },
      { id: 'charge', name: 'Warden Verdict', weight: 20, chargeNext: true, damageMult: 0, text: 'raises its colossal hammer for a crushing strike!' }
    ]
  }
});

export function getEnemyTemplate(id) {
  return ENEMIES[id] || ENEMIES.skeleton;
}
