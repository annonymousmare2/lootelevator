/**
 * Loot rolling, inventory helpers, and passive relic aggregation.
 */

import { ITEM_LIST, getItemById } from '../data/items.js';
import { RARITY_META, RARITY_ORDER } from '../utils/balance.js';
import { getUpgradeBonuses } from '../data/upgrades.js';
import { generateId } from '../utils/random.js';

export class LootSystem {
  getPassiveStats(run, upgrades = {}) {
    const upBonus = getUpgradeBonuses(upgrades);
    const stats = {
      attack: 0,
      goldMult: upBonus.goldMultiplierBonus,
      luck: upBonus.luckBonus,
      treasureWeight: upBonus.treasureWeightBonus,
      critChance: 0,
      trapResist: 0,
      cursedExtraDamage: 0,
      stealImmune: false,
      phoenixSave: false,
      floorBonusGold: 0
    };

    if (!run || !Array.isArray(run.inventory)) return stats;

    for (const entry of run.inventory) {
      const def = getItemById(entry.id);
      if (!def || !def.stats) continue;
      if (def.stats.attack) stats.attack += def.stats.attack;
      if (def.stats.goldMult) stats.goldMult += def.stats.goldMult;
      if (def.stats.luck) stats.luck += def.stats.luck;
      if (def.stats.treasureWeight) stats.treasureWeight += def.stats.treasureWeight;
      if (def.stats.critChance) stats.critChance += def.stats.critChance;
      if (def.stats.trapResist) stats.trapResist += def.stats.trapResist;
      if (def.stats.cursedExtraDamage) stats.cursedExtraDamage += def.stats.cursedExtraDamage;
      if (def.stats.stealImmune) stats.stealImmune = true;
      if (def.stats.phoenixSave) stats.phoenixSave = true;
      if (def.stats.floorBonusGold) stats.floorBonusGold += def.stats.floorBonusGold;
    }

    return stats;
  }

  hasItem(run, itemId) {
    return Boolean(run && Array.isArray(run.inventory) && run.inventory.some((it) => it.id === itemId));
  }

  consumeItemById(run, itemId) {
    if (!run || !Array.isArray(run.inventory)) return false;
    const idx = run.inventory.findIndex((it) => it.id === itemId);
    if (idx === -1) return false;
    run.inventory.splice(idx, 1);
    return true;
  }

  consumeItemByInstanceId(run, instanceId) {
    if (!run || !Array.isArray(run.inventory)) return null;
    const idx = run.inventory.findIndex((it) => it.instanceId === instanceId);
    if (idx === -1) return null;
    const [removed] = run.inventory.splice(idx, 1);
    return removed;
  }

  rollRarity(rng, floor, luck = 0, minRarity = 'common') {
    const minIdx = Math.max(0, RARITY_ORDER.indexOf(minRarity));
    const floorBoost = Math.min(0.6, Math.max(0, floor - 1) * 0.025);
    const totalLuck = Math.max(0, luck + floorBoost);

    const weights = RARITY_ORDER.map((rarity, idx) => {
      if (idx < minIdx) return { value: rarity, weight: 0 };
      const base = RARITY_META[rarity].weight;
      // Higher rarities scale upward more strongly with luck and depth
      const scaled = idx >= 2 ? base * (1 + totalLuck * (idx * 1.15)) : base * Math.max(0.45, 1 - totalLuck * 0.2);
      return { value: rarity, weight: scaled };
    });

    return rng.weightedPick(weights) || 'common';
  }

  rollItem(rng, { floor = 1, luck = 0, minRarity = 'common', allowInstantGold = true, excludeIds = [] } = {}) {
    const rarity = this.rollRarity(rng, floor, luck, minRarity);
    const excluded = new Set(excludeIds);

    let pool = ITEM_LIST.filter(
      (item) =>
        item.rarity === rarity &&
        !excluded.has(item.id) &&
        (allowInstantGold || item.type !== 'instant_gold')
    );

    if (pool.length === 0) {
      pool = ITEM_LIST.filter(
        (item) => !excluded.has(item.id) && (allowInstantGold || item.type !== 'instant_gold')
      );
    }

    return rng.pick(pool) || ITEM_LIST[0];
  }

  grantItemToRun(run, saveData, itemDef, economySystem) {
    if (!itemDef) return null;

    // Record discovery permanently in codex
    if (!saveData.discoveredRelics.includes(itemDef.id)) {
      saveData.discoveredRelics.push(itemDef.id);
    }
    if (!run.relicsFound.includes(itemDef.id)) {
      run.relicsFound.push(itemDef.id);
    }

    // Instant gold items pay out right away scaled gently with floor
    if (itemDef.type === 'instant_gold') {
      const scaledGold = Math.round(itemDef.goldValue * (1 + Math.max(0, run.floor - 1) * 0.08));
      const added = economySystem
        ? economySystem.addRunGold(run, scaledGold, saveData.upgrades, this)
        : scaledGold;
      if (!economySystem) {
        run.runGold += scaledGold;
        run.goldEarnedTotal += scaledGold;
      }
      return {
        item: itemDef,
        instantGold: added,
        instanceId: null
      };
    }

    const entry = {
      id: itemDef.id,
      instanceId: generateId('it')
    };
    run.inventory.push(entry);

    return {
      item: itemDef,
      instantGold: 0,
      instanceId: entry.instanceId
    };
  }
}
