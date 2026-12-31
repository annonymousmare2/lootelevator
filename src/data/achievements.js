/**
 * Permanent achievements persisted across runs, deaths, and refreshes.
 */

export const ACHIEVEMENTS = Object.freeze([
  {
    id: 'first_cashout',
    name: 'Safe Return',
    description: 'Cash out safely for the first time.',
    icon: 'coin_pouch'
  },
  {
    id: 'floor_5',
    name: 'Cellar Cleared',
    description: 'Reach Floor 5 in any run.',
    icon: 'key'
  },
  {
    id: 'floor_10',
    name: 'Crypt Delver',
    description: 'Reach Floor 10 and unlock the Runed Descent elevator.',
    icon: 'crown',
    unlocksSkin: 'amethyst_crypt'
  },
  {
    id: 'floor_20',
    name: 'Abyss Walker',
    description: 'Reach Floor 20 deep inside the tower.',
    icon: 'compass'
  },
  {
    id: 'monsters_10',
    name: 'Monster Slayer',
    description: 'Defeat 10 monsters total and unlock Blood Forged iron.',
    icon: 'sunblade',
    unlocksSkin: 'crimson_forge'
  },
  {
    id: 'rare_relic',
    name: 'Relic Seeker',
    description: 'Discover a Rare, Epic, or Legendary item.',
    icon: 'ruby'
  },
  {
    id: 'legendary_find',
    name: 'Mythic Fortune',
    description: 'Discover a Legendary item.',
    icon: 'feather'
  },
  {
    id: 'gold_200',
    name: 'Golden Haul',
    description: 'Cash out 200+ run gold at once. Unlocks Gilded Vault.',
    icon: 'idol',
    unlocksSkin: 'gilded_vault'
  },
  {
    id: 'flawless_boss',
    name: 'Untouched Warden',
    description: 'Defeat a Boss without taking damage during the fight.',
    icon: 'shield_charm'
  },
  {
    id: 'one_heart_cashout',
    name: 'On the Brink',
    description: 'Cash out with exactly 1 heart remaining.',
    icon: 'potion'
  }
]);

export function getAchievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id) || null;
}
