/**
 * Five permanent upgrades (3 levels each) purchased with banked gold at the surface.
 */

export const UPGRADES = Object.freeze([
  {
    id: 'extraHeart',
    name: 'Stronger Heart',
    icon: 'heart_upgrade',
    description: 'Start runs with extra hearts. Level 3 also raises your max heart cap to 6.',
    maxLevel: 3,
    costs: [80, 220, 480],
    levelLabels: [
      '+1 starting heart (4 HP)',
      '+2 starting hearts (5 HP)',
      '+2 starting hearts & Max Cap 6'
    ]
  },
  {
    id: 'luckyExplorer',
    name: 'Lucky Explorer',
    icon: 'lucky_upgrade',
    description: 'Shift the odds toward rarer loot and treasure rooms on every floor.',
    maxLevel: 3,
    costs: [60, 175, 390],
    levelLabels: [
      '+10% loot luck, +3 treasure weight',
      '+20% loot luck, +6 treasure weight',
      '+32% loot luck, +10 treasure weight'
    ]
  },
  {
    id: 'treasureHunter',
    name: 'Treasure Hunter',
    icon: 'gold_upgrade',
    description: 'Recover more gold from chests, combat rewards, and floor bonuses.',
    maxLevel: 3,
    costs: [70, 190, 420],
    levelLabels: [
      '+20% gold earned',
      '+40% gold earned',
      '+65% gold earned'
    ]
  },
  {
    id: 'merchantDiscount',
    name: "Merchant's Friend",
    icon: 'merchant_upgrade',
    description: 'Earn permanent discounts with underground merchants.',
    maxLevel: 3,
    costs: [55, 160, 340],
    levelLabels: [
      '-12% merchant prices',
      '-22% merchant prices',
      '-32% merchant prices'
    ]
  },
  {
    id: 'escapeMaster',
    name: 'Escape Master',
    icon: 'escape_upgrade',
    description: 'Begin every run with Escape Tickets to slip out of non-boss fights unharmed.',
    maxLevel: 3,
    costs: [65, 180, 380],
    levelLabels: [
      '1 Escape Ticket per run',
      '2 Escape Tickets per run',
      '3 Escape Tickets per run'
    ]
  }
]);

export function getUpgradeById(id) {
  return UPGRADES.find((u) => u.id === id) || null;
}

export function getUpgradeCost(upgradeId, currentLevel) {
  const up = getUpgradeById(upgradeId);
  if (!up || currentLevel >= up.maxLevel) return null;
  return up.costs[currentLevel] ?? null;
}

export function getUpgradeBonuses(upgrades = {}) {
  const extraHeart = Math.max(0, Math.min(3, Number(upgrades.extraHeart) || 0));
  const luckyExplorer = Math.max(0, Math.min(3, Number(upgrades.luckyExplorer) || 0));
  const treasureHunter = Math.max(0, Math.min(3, Number(upgrades.treasureHunter) || 0));
  const merchantDiscount = Math.max(0, Math.min(3, Number(upgrades.merchantDiscount) || 0));
  const escapeMaster = Math.max(0, Math.min(3, Number(upgrades.escapeMaster) || 0));

  const goldMultMap = [0, 0.2, 0.4, 0.65];
  const luckMap = [0, 0.1, 0.2, 0.32];
  const treasureWeightMap = [0, 3, 6, 10];
  const discountMap = [0, 0.12, 0.22, 0.32];

  return {
    startingBonusHearts: Math.min(2, extraHeart),
    maxHealthCapBonus: extraHeart >= 3 ? 1 : 0,
    luckBonus: luckMap[luckyExplorer],
    treasureWeightBonus: treasureWeightMap[luckyExplorer],
    goldMultiplierBonus: goldMultMap[treasureHunter],
    merchantDiscount: discountMap[merchantDiscount],
    escapeTickets: escapeMaster
  };
}
