/**
 * Dungeon stages, floor progression scaling, and stage visual themes.
 */

export const DUNGEON_STAGES = Object.freeze([
  {
    id: 'forgotten_cellar',
    name: 'Forgotten Cellar',
    minFloor: 1,
    maxFloor: 5,
    description: 'Damp stone corridors lit by flickering iron sconces.',
    accent: '#d4941a',
    bgTop: '#16111e',
    bgBottom: '#0b0811',
    ambientColor: 'rgba(244, 197, 66, 0.25)',
    enemyPool: ['skeleton', 'goblin'],
    weightAdjust: { treasure: 4, monster: -2, trap: -2, merchant: 0, shrine: 0 }
  },
  {
    id: 'shadow_crypt',
    name: 'Shadow Crypt',
    minFloor: 6,
    maxFloor: 10,
    description: 'Shattered sarcophagi hide sharper blades and venomous webs.',
    accent: '#a855f7',
    bgTop: '#151024',
    bgBottom: '#090710',
    ambientColor: 'rgba(168, 85, 247, 0.24)',
    enemyPool: ['skeleton', 'goblin', 'cave_spider'],
    weightAdjust: { treasure: 0, monster: 3, trap: 3, merchant: 1, shrine: 0 }
  },
  {
    id: 'haunted_depths',
    name: 'Haunted Depths',
    minFloor: 11,
    maxFloor: 15,
    description: 'Cold violet mist carries echoes of doomed expeditions.',
    accent: '#8b5cf6',
    bgTop: '#120f24',
    bgBottom: '#07060f',
    ambientColor: 'rgba(139, 92, 246, 0.28)',
    enemyPool: ['goblin', 'cave_spider', 'shadow_beast'],
    weightAdjust: { treasure: 0, monster: 4, trap: 2, merchant: 2, shrine: 3 }
  },
  {
    id: 'abyssal_prison',
    name: 'Abyssal Prison',
    minFloor: 16,
    maxFloor: 20,
    description: 'Rusted chains groan behind doors bound with dark runes.',
    accent: '#ef4444',
    bgTop: '#1c0f18',
    bgBottom: '#090509',
    ambientColor: 'rgba(239, 68, 68, 0.24)',
    enemyPool: ['cave_spider', 'shadow_beast', 'skeleton'],
    weightAdjust: { treasure: 2, monster: 5, trap: 4, merchant: 1, shrine: 2 }
  },
  {
    id: 'ancient_ruins',
    name: 'Ancient Ruins',
    minFloor: 21,
    maxFloor: 25,
    description: 'Sunken sanctuaries overflowing with cursed gold and relics.',
    accent: '#f4c542',
    bgTop: '#1f1612',
    bgBottom: '#0a0706',
    ambientColor: 'rgba(244, 197, 66, 0.30)',
    enemyPool: ['shadow_beast', 'cave_spider', 'goblin'],
    weightAdjust: { treasure: 5, monster: 5, trap: 3, merchant: 2, shrine: 4 }
  },
  {
    id: 'the_void',
    name: 'The Void',
    minFloor: 26,
    maxFloor: Infinity,
    description: 'Beyond the mapped tower. Endless peril, boundless wealth.',
    accent: '#c084fc',
    bgTop: '#0d0618',
    bgBottom: '#040208',
    ambientColor: 'rgba(192, 132, 252, 0.34)',
    enemyPool: ['shadow_beast', 'cave_spider', 'goblin', 'skeleton'],
    weightAdjust: { treasure: 6, monster: 7, trap: 5, merchant: 2, shrine: 5 }
  }
]);

export function getStageForFloor(floor) {
  const f = Math.max(1, Math.floor(floor));
  return (
    DUNGEON_STAGES.find((stage) => f >= stage.minFloor && f <= stage.maxFloor) ||
    DUNGEON_STAGES[DUNGEON_STAGES.length - 1]
  );
}

/**
 * Smooth floor gold curve aligned with GDD balancing targets:
 * F1 ~20, F5 ~50, F10 ~100, F15 ~180, F20 ~300, F25 ~500
 */
export function getTargetFloorGold(floor) {
  const f = Math.max(1, Math.floor(floor));
  const scaled = 18 * Math.pow(1.148, f - 1) + f * 2;
  return Math.round(scaled);
}

export function getFloorDifficultyMultiplier(floor) {
  const f = Math.max(1, Math.floor(floor));
  return 1 + (f - 1) * 0.095 + Math.floor((f - 1) / 10) * 0.25;
}
