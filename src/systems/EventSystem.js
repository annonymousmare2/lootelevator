/**
 * Event resolution system for Treasure, Trap, Merchant, and Mystery Shrine rooms.
 * Every reward/outcome is guarded by resolved/rewardGranted flags to prevent duplication.
 */

import { SHRINE_TEMPLATES, TRAP_TEMPLATES, TREASURE_TEMPLATES } from '../data/events.js';
import { MERCHANT_STOCK_POOL, getItemById } from '../data/items.js';
import { GAME_CONFIG } from '../utils/balance.js';
import { generateId } from '../utils/random.js';

export class EventSystem {
  constructor(lootSystem, economySystem) {
    this.lootSystem = lootSystem;
    this.economySystem = economySystem;
  }

  prepareEventForDoor(run, door, rng, saveData) {
    const floor = run.floor;
    const rewardMult = door.rewardMultiplier || 1;
    const eventType = door.hiddenEvent;

    if (eventType === 'treasure') {
      const tpl = rng.pick(TREASURE_TEMPLATES);
      return {
        id: generateId('evt'),
        type: 'treasure',
        templateId: tpl.id,
        title: tpl.title,
        description: tpl.description,
        sprite: tpl.sprite,
        doorLabel: door.label,
        rewardMultiplier: rewardMult,
        trapChance: tpl.trapChance,
        itemChance: tpl.itemChance,
        isTrapped: rng.chance(tpl.trapChance),
        hasBonusItem: rng.chance(tpl.itemChance),
        resolved: false,
        rewardGranted: false,
        outcome: null
      };
    }

    if (eventType === 'trap') {
      const tpl = rng.pick(TRAP_TEMPLATES);
      return {
        id: generateId('evt'),
        type: 'trap',
        templateId: tpl.id,
        title: tpl.title,
        description: tpl.description,
        sprite: tpl.sprite,
        doorLabel: door.label,
        rewardMultiplier: rewardMult,
        choices: tpl.choices.map((c) => ({ ...c })),
        resolved: false,
        rewardGranted: false,
        outcome: null
      };
    }

    if (eventType === 'shrine') {
      const tpl = rng.pick(SHRINE_TEMPLATES);
      return {
        id: generateId('evt'),
        type: 'shrine',
        templateId: tpl.id,
        title: tpl.title,
        description: tpl.description,
        sprite: tpl.sprite,
        doorLabel: door.label,
        rewardMultiplier: rewardMult,
        choices: tpl.choices.map((c) => ({ ...c })),
        resolved: false,
        rewardGranted: false,
        outcome: null
      };
    }

    if (eventType === 'merchant') {
      return this._createMerchantStock(run, floor, rng, saveData);
    }

    return null;
  }

  _createMerchantStock(run, floor, rng, saveData) {
    const offers = [];
    const chosenIds = new Set();

    // Always guarantee at least 1 healing or defensive supply
    const essentials = ['health_potion', 'shield_charm', 'bread_crust'];
    const firstId = rng.pick(essentials);
    chosenIds.add(firstId);
    const firstItem = getItemById(firstId);
    offers.push({
      offerId: generateId('off'),
      itemId: firstItem.id,
      price: this.economySystem.getMerchantPrice(firstItem.basePrice, floor, saveData.upgrades),
      basePrice: Math.round(firstItem.basePrice * (1 + Math.max(0, floor - 1) * 0.055)),
      purchased: false
    });

    const pool = MERCHANT_STOCK_POOL.filter((id) => !chosenIds.has(id));
    while (offers.length < 4 && pool.length > 0) {
      const pickIdx = rng.int(0, pool.length - 1);
      const itemId = pool.splice(pickIdx, 1)[0];
      const itemDef = getItemById(itemId);
      if (!itemDef) continue;
      offers.push({
        offerId: generateId('off'),
        itemId: itemDef.id,
        price: this.economySystem.getMerchantPrice(itemDef.basePrice, floor, saveData.upgrades),
        basePrice: Math.round(itemDef.basePrice * (1 + Math.max(0, floor - 1) * 0.055)),
        purchased: false
      });
    }

    const lines = [
      'A lantern-lit peddler spreads relics across a mossy crate.',
      '"Spend it down here, friend—the tower collects everything eventually."',
      '"Fresh glass, sharper steel, quieter steps. Pick your odds."'
    ];

    return {
      id: generateId('merch'),
      type: 'merchant',
      title: 'Wandering Merchant',
      greeting: rng.pick(lines),
      offers
    };
  }

  resolveTreasure(run, evt, actionId, rng, saveData) {
    if (!evt || evt.type !== 'treasure' || evt.resolved) {
      return { ok: false, reason: 'Already resolved.' };
    }

    const stats = this.lootSystem.getPassiveStats(run, saveData.upgrades);
    let doubled = false;
    let damageTaken = 0;
    let shieldBlocked = false;
    let phoenixSaved = false;
    let usedKey = false;
    let goldAwarded = 0;
    let grantedItem = null;
    let tone = 'gold';
    let summary = '';

    if (actionId === 'leave') {
      evt.resolved = true;
      evt.outcome = {
        title: 'Left Unopened',
        summary: 'You leave the chest untouched and return cautiously to the elevator.',
        tone: 'neutral',
        goldAwarded: 0,
        damageTaken: 0,
        item: null
      };
      return { ok: true, outcome: evt.outcome };
    }

    if (actionId === 'open_key') {
      if (!this.lootSystem.consumeItemById(run, 'ancient_key')) {
        return { ok: false, reason: 'No Ancient Key available.' };
      }
      usedKey = true;
    }

    if (actionId === 'open_careful') {
      // Lower trap trigger chance, slightly smaller base gold roll
    }

    const trapTriggered =
      !usedKey &&
      evt.isTrapped &&
      (actionId === 'open_careful' ? rng.chance(0.4) : true);

    const baseMult =
      rng.float(GAME_CONFIG.rewards.treasureMinMult, GAME_CONFIG.rewards.treasureMaxMult) *
      (evt.rewardMultiplier || 1) *
      (usedKey ? 1.45 : actionId === 'open_careful' ? 0.88 : 1.0);

    goldAwarded = this.economySystem.calculateRewardGold(run.floor, baseMult, stats);

    if (run.doubleNextTreasure) {
      goldAwarded *= 2;
      run.doubleNextTreasure = false;
      doubled = true;
    }

    this.economySystem.addRunGold(run, goldAwarded, saveData.upgrades, this.lootSystem, false);

    if (evt.hasBonusItem || usedKey || rng.chance(0.28 + stats.luck * 0.4)) {
      const minRarity = usedKey ? 'rare' : 'common';
      const itemDef = this.lootSystem.rollItem(rng, {
        floor: run.floor,
        luck: stats.luck,
        minRarity,
        allowInstantGold: false
      });
      grantedItem = this.lootSystem.grantItemToRun(run, saveData, itemDef, this.economySystem);
    }

    if (trapTriggered) {
      const dmgResult = this._applyNonCombatDamage(run, 1, stats);
      damageTaken = dmgResult.damageTaken;
      shieldBlocked = dmgResult.shieldBlocked;
      phoenixSaved = dmgResult.phoenixSaved;
      tone = damageTaken > 0 ? 'danger' : 'purple';
      summary = shieldBlocked
        ? `A hidden needle snapped out, but your Shield Charm absorbed the hit! You claimed ${goldAwarded} gold.`
        : phoenixSaved
          ? `A cursed trap struck fatally—your Phoenix Feather blazed to life and saved you! You still claimed ${goldAwarded} gold.`
          : `A hidden needle sprang from the clasp (-${damageTaken} HP), though you still hauled away ${goldAwarded} gold!`;
    } else if (usedKey) {
      tone = 'gold';
      summary = `Your Ancient Key bypassed every ward cleanly, unlocking ${goldAwarded} gold${grantedItem ? ` and ${grantedItem.item.name}` : ''}!`;
    } else {
      tone = grantedItem?.item.rarity === 'legendary' ? 'legendary' : 'gold';
      summary = `You pry open the lid and uncover ${goldAwarded} gold${doubled ? ' (DOUBLED by Bone Dice!)' : ''}${grantedItem ? ` plus ${grantedItem.item.name}` : ''}!`;
    }

    evt.resolved = true;
    evt.rewardGranted = true;
    evt.outcome = {
      title: trapTriggered ? 'Trapped Treasure!' : grantedItem?.item.rarity === 'legendary' ? 'Legendary Discovery!' : 'Treasure Claimed!',
      summary,
      tone,
      goldAwarded,
      damageTaken,
      shieldBlocked,
      phoenixSaved,
      item: grantedItem ? grantedItem.item : null,
      died: run.health <= 0
    };

    return { ok: true, outcome: evt.outcome };
  }

  resolveTrap(run, evt, choiceId, rng, saveData) {
    if (!evt || evt.type !== 'trap' || evt.resolved) {
      return { ok: false, reason: 'Already resolved.' };
    }

    const choice = evt.choices.find((c) => c.id === choiceId);
    if (!choice) return { ok: false, reason: 'Invalid choice.' };

    if (choice.requiresItem && !this.lootSystem.hasItem(run, choice.requiresItem)) {
      return { ok: false, reason: 'Required item missing.' };
    }

    if (choice.consumesItem && choice.requiresItem) {
      this.lootSystem.consumeItemById(run, choice.requiresItem);
    }

    const stats = this.lootSystem.getPassiveStats(run, saveData.upgrades);
    const effectiveChance = Math.min(0.98, choice.successChance + stats.luck * 0.2);
    const succeeded = rng.chance(effectiveChance);

    let goldAwarded = 0;
    let damageTaken = 0;
    let shieldBlocked = false;
    let phoenixSaved = false;
    let grantedItem = null;
    let tone = 'neutral';
    let summary = '';

    if (succeeded) {
      if (choice.successGoldMult > 0) {
        goldAwarded = this.economySystem.calculateRewardGold(
          run.floor,
          choice.successGoldMult * (evt.rewardMultiplier || 1),
          stats
        );
        this.economySystem.addRunGold(run, goldAwarded, saveData.upgrades, this.lootSystem, false);
      }
      if (choice.grantItem) {
        const itemDef = this.lootSystem.rollItem(rng, {
          floor: run.floor,
          luck: stats.luck,
          minRarity: 'uncommon',
          allowInstantGold: false
        });
        grantedItem = this.lootSystem.grantItemToRun(run, saveData, itemDef, this.economySystem);
      }
      tone = 'gold';
      summary = `${choice.successText}${goldAwarded > 0 ? ` (+${goldAwarded} gold)` : ''}${grantedItem ? ` Found ${grantedItem.item.name}!` : ''}`;
    } else {
      const reducedFail = Math.max(1, choice.failDamage - (stats.trapResist > 0 ? 1 : 0));
      const resistSaved = stats.trapResist > 0 && rng.chance(0.5);
      if (resistSaved) {
        tone = 'purple';
        summary = `${choice.failText} Your Warding Lantern deflected the worst of the blow (0 damage)!`;
      } else {
        const dmgResult = this._applyNonCombatDamage(run, reducedFail, stats);
        damageTaken = dmgResult.damageTaken;
        shieldBlocked = dmgResult.shieldBlocked;
        phoenixSaved = dmgResult.phoenixSaved;
        tone = damageTaken > 0 ? 'danger' : 'purple';
        summary = shieldBlocked
          ? `${choice.failText} Your Shield Charm shattered to absorb the blow!`
          : phoenixSaved
            ? `${choice.failText} Your Phoenix Feather revived you from fatal danger!`
            : `${choice.failText} (-${damageTaken} HP)`;
      }
    }

    evt.resolved = true;
    evt.rewardGranted = true;
    evt.outcome = {
      title: succeeded ? 'Trap Beaten!' : damageTaken > 0 ? 'Trap Sprung!' : 'Narrow Escape!',
      summary,
      tone,
      goldAwarded,
      damageTaken,
      shieldBlocked,
      phoenixSaved,
      item: grantedItem ? grantedItem.item : null,
      died: run.health <= 0
    };

    return { ok: true, outcome: evt.outcome };
  }

  resolveShrine(run, evt, choiceId, rng, saveData) {
    if (!evt || evt.type !== 'shrine' || evt.resolved) {
      return { ok: false, reason: 'Already resolved.' };
    }

    const choice = evt.choices.find((c) => c.id === choiceId);
    if (!choice) return { ok: false, reason: 'Invalid choice.' };

    const stats = this.lootSystem.getPassiveStats(run, saveData.upgrades);
    let goldAwarded = 0;
    let goldSpent = 0;
    let healthDelta = 0;
    let shieldGranted = false;
    let phoenixSaved = false;
    let grantedItem = null;
    let triggerAmbush = false;
    let tone = 'purple';
    let title = 'Shrine Answered';
    let summary = '';

    if (choice.id === 'walk_away') {
      evt.resolved = true;
      evt.outcome = {
        title: 'Left in Silence',
        summary: 'You bow slightly and step back into the waiting elevator.',
        tone: 'neutral',
        goldAwarded: 0,
        damageTaken: 0,
        item: null
      };
      return { ok: true, outcome: evt.outcome };
    }

    if (choice.requiresMinHealth && run.health < choice.requiresMinHealth) {
      return { ok: false, reason: 'Not enough hearts to safely make that offering.' };
    }

    if (choice.requiresItem && !this.lootSystem.hasItem(run, choice.requiresItem)) {
      return { ok: false, reason: 'You do not carry the required item.' };
    }

    if (choice.costType === 'gold_flat' && run.runGold < choice.costAmount) {
      return { ok: false, reason: `Requires ${choice.costAmount} run gold.` };
    }

    if (choice.costType === 'gold_percent') {
      goldSpent = Math.floor(run.runGold * choice.costAmount);
      if (goldSpent < 5 && run.runGold >= 5) goldSpent = 5;
      if (run.runGold < goldSpent) {
        return { ok: false, reason: 'Not enough run gold to tithe.' };
      }
      this.economySystem.spendRunGold(run, goldSpent);
    } else if (choice.costType === 'gold_flat') {
      goldSpent = choice.costAmount;
      this.economySystem.spendRunGold(run, goldSpent);
    } else if (choice.consumesItem && choice.requiresItem) {
      this.lootSystem.consumeItemById(run, choice.requiresItem);
    }

    if (choice.id === 'offer_blood') {
      run.health = Math.max(1, run.health - 1);
      healthDelta = -1;
      goldAwarded = this.economySystem.calculateRewardGold(run.floor, 1.85 * (evt.rewardMultiplier || 1), stats);
      this.economySystem.addRunGold(run, goldAwarded, saveData.upgrades, this.lootSystem, false);
      const itemDef = this.lootSystem.rollItem(rng, {
        floor: run.floor,
        luck: stats.luck + 0.15,
        minRarity: 'rare',
        allowInstantGold: false
      });
      grantedItem = this.lootSystem.grantItemToRun(run, saveData, itemDef, this.economySystem);
      title = 'Blood Accepted';
      tone = 'gold';
      summary = `The altar blazes crimson! You gained ${goldAwarded} gold and ${grantedItem.item.name}.`;
    } else if (choice.id === 'offer_gold') {
      if (rng.chance(0.75)) {
        if (run.health < run.maxHealth) {
          run.health += 1;
          healthDelta = 1;
          summary = `Warm light envelops you after titheing ${goldSpent}g. +1 Heart restored!`;
        } else {
          run.shieldActive = true;
          shieldGranted = true;
          summary = `Already at full health! The altar weaves a Shield Ward around you (-${goldSpent}g).`;
        }
        title = 'Merciful Blessing';
        tone = 'gold';
      } else {
        goldAwarded = Math.round(goldSpent * 1.6);
        this.economySystem.addRunGold(run, goldAwarded, saveData.upgrades, this.lootSystem, false);
        title = 'Returned Twofold';
        tone = 'purple';
        summary = `The altar rejects your coin and showers back ${goldAwarded} gold!`;
      }
    } else if (choice.id === 'drink_font') {
      if (rng.chance(0.6)) {
        if (run.health < run.maxHealth) {
          run.health += 1;
          healthDelta = 1;
        }
        run.shieldActive = true;
        shieldGranted = true;
        title = 'Waters of Clarity';
        tone = 'gold';
        summary = 'Cool silver fire mends your wounds and wraps you in a Shield Ward!';
      } else {
        const dmgResult = this._applyNonCombatDamage(run, 1, stats);
        healthDelta = -dmgResult.damageTaken;
        phoenixSaved = dmgResult.phoenixSaved;
        const itemDef = this.lootSystem.rollItem(rng, {
          floor: run.floor,
          luck: stats.luck,
          minRarity: 'uncommon',
          allowInstantGold: false
        });
        grantedItem = this.lootSystem.grantItemToRun(run, saveData, itemDef, this.economySystem);
        title = 'Bitter Gift';
        tone = 'purple';
        summary = dmgResult.shieldBlocked
          ? `Your Shield Ward blocked the venom and left ${grantedItem.item.name} in the basin!`
          : `The water burns (${dmgResult.damageTaken > 0 ? '-1 HP' : 'saved by Phoenix!'}), leaving behind ${grantedItem.item.name}!`;
      }
    } else if (choice.id === 'coin_wish') {
      if (rng.chance(0.5)) {
        goldAwarded = goldSpent * 2 + 10;
        this.economySystem.addRunGold(run, goldAwarded, saveData.upgrades, this.lootSystem, false);
        title = 'Wish Granted';
        tone = 'gold';
        summary = `The font shimmers bright gold and returns ${goldAwarded} run gold!`;
      } else {
        const itemDef = this.lootSystem.rollItem(rng, {
          floor: run.floor,
          luck: stats.luck + 0.1,
          minRarity: 'rare',
          allowInstantGold: false
        });
        grantedItem = this.lootSystem.grantItemToRun(run, saveData, itemDef, this.economySystem);
        title = 'Submerged Relic';
        tone = 'purple';
        summary = `Bubbles rise from the deep, offering ${grantedItem.item.name}!`;
      }
    } else if (choice.id === 'gamble_fate') {
      const roll = rng.next();
      if (roll < 0.5) {
        goldAwarded = this.economySystem.calculateRewardGold(run.floor, 2.0, stats);
        this.economySystem.addRunGold(run, goldAwarded, saveData.upgrades, this.lootSystem, false);
        title = 'Golden Smile';
        tone = 'gold';
        summary = `The smiling mask weeps pure gold! You receive ${goldAwarded} run gold.`;
      } else if (roll < 0.75) {
        const skull = getItemById('cursed_skull');
        grantedItem = this.lootSystem.grantItemToRun(run, saveData, skull, this.economySystem);
        title = 'Cursed Bargain';
        tone = 'purple';
        summary = 'The weeping mask drops a Cursed Skull into your pack (+50% gold, +1 dmg taken).';
      } else {
        triggerAmbush = true;
        title = 'Fanged Awakening!';
        tone = 'danger';
        summary = 'The iron mask roars to life—a guardian ambushes you from the shadows!';
      }
    } else if (choice.id === 'ancient_key') {
      if (run.health < run.maxHealth) {
        run.health += 1;
        healthDelta = 1;
      }
      const itemDef = this.lootSystem.rollItem(rng, {
        floor: run.floor,
        luck: stats.luck + 0.25,
        minRarity: 'rare',
        allowInstantGold: false
      });
      grantedItem = this.lootSystem.grantItemToRun(run, saveData, itemDef, this.economySystem);
      title = 'Secret Vault Opened';
      tone = 'gold';
      summary = `The Idol unlocks a hidden sanctum! Restored health and claimed ${grantedItem.item.name}.`;
    }

    evt.resolved = true;
    evt.rewardGranted = true;
    evt.outcome = {
      title,
      summary,
      tone,
      goldAwarded,
      goldSpent,
      healthDelta,
      shieldGranted,
      phoenixSaved,
      item: grantedItem ? grantedItem.item : null,
      triggerAmbush,
      died: run.health <= 0
    };

    return { ok: true, outcome: evt.outcome };
  }

  _applyNonCombatDamage(run, amount, passiveStats) {
    let damage = Math.max(0, amount);
    if (damage <= 0) {
      return { damageTaken: 0, shieldBlocked: false, phoenixSaved: false };
    }

    if (run.shieldActive) {
      run.shieldActive = false;
      return { damageTaken: 0, shieldBlocked: true, phoenixSaved: false };
    }

    run.health = Math.max(0, run.health - damage);
    if (run.health === 0 && passiveStats.phoenixSave && this.lootSystem.consumeItemById(run, 'phoenix_feather')) {
      run.health = 1;
      return { damageTaken: damage, shieldBlocked: false, phoenixSaved: true };
    }

    return { damageTaken: damage, shieldBlocked: false, phoenixSaved: false };
  }
}
