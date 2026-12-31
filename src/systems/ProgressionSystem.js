/**
 * Permanent progression system: upgrades, achievements, and unlockable elevator skins.
 */

import { ACHIEVEMENTS } from '../data/achievements.js';
import { getUpgradeById, getUpgradeCost } from '../data/upgrades.js';
import { getItemById } from '../data/items.js';
import { ELEVATOR_SKINS } from '../utils/balance.js';

export class ProgressionSystem {
  purchaseUpgrade(saveData, upgradeId) {
    const def = getUpgradeById(upgradeId);
    if (!def) return { ok: false, reason: 'Unknown upgrade.' };

    const currentLevel = saveData.upgrades[upgradeId] || 0;
    if (currentLevel >= def.maxLevel) {
      return { ok: false, reason: 'Already at max level.' };
    }

    const cost = getUpgradeCost(upgradeId, currentLevel);
    if (cost === null || saveData.profile.bankedGold < cost) {
      return { ok: false, reason: 'Not enough banked gold.' };
    }

    saveData.profile.bankedGold -= cost;
    saveData.upgrades[upgradeId] = currentLevel + 1;

    return { ok: true, upgrade: def, newLevel: currentLevel + 1, cost };
  }

  isSkinUnlocked(saveData, skinId) {
    const skin = ELEVATOR_SKINS.find((s) => s.id === skinId);
    if (!skin) return false;
    if (skin.unlockedBy === 'default') return true;
    if (skin.unlockedBy === 'achievement') {
      return saveData.achievements.includes(skin.achievementId);
    }
    return false;
  }

  selectSkin(saveData, skinId) {
    if (!this.isSkinUnlocked(saveData, skinId)) {
      return { ok: false, reason: 'Skin is locked.' };
    }
    saveData.selectedSkin = skinId;
    return { ok: true, skinId };
  }

  evaluateAchievements(saveData, context = {}) {
    const unlockedNow = [];
    const { run = null, cashedOutGold = 0, didCashOut = false, flawlessBoss = false } = context;

    const grant = (id) => {
      if (!saveData.achievements.includes(id)) {
        saveData.achievements.push(id);
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) unlockedNow.push(def);
        if (run && !run.newAchievements.includes(id)) {
          run.newAchievements.push(id);
        }
      }
    };

    const bestFloor = Math.max(saveData.profile.bestFloor || 0, run ? run.floor : 0);
    if (bestFloor >= 5) grant('floor_5');
    if (bestFloor >= 10) grant('floor_10');
    if (bestFloor >= 20) grant('floor_20');

    if ((saveData.profile.totalMonstersDefeated || 0) >= 10) grant('monsters_10');
    if (flawlessBoss) grant('flawless_boss');

    if (didCashOut) {
      grant('first_cashout');
      if (cashedOutGold >= 200) grant('gold_200');
      if (run && run.health === 1) grant('one_heart_cashout');
    }

    for (const itemId of saveData.discoveredRelics || []) {
      const def = getItemById(itemId);
      if (!def) continue;
      if (def.rarity === 'rare' || def.rarity === 'epic' || def.rarity === 'legendary') {
        grant('rare_relic');
      }
      if (def.rarity === 'legendary') {
        grant('legendary_find');
      }
    }

    return unlockedNow;
  }
}
