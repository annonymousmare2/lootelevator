/**
 * Turn-based combat system with Attack, Defend, Use Item, and Escape Ticket support.
 * Implements enemy behaviors (Skeleton, Goblin steal, Cave Spider poison,
 * Shadow Beast charge/pierce, Dungeon Guardian Boss patterns).
 */

import { GAME_CONFIG } from '../utils/balance.js';
import { getEnemyTemplate } from '../data/enemies.js';
import { getFloorDifficultyMultiplier, getStageForFloor } from '../data/floors.js';
import { getItemById } from '../data/items.js';
import { generateId } from '../utils/random.js';

export class CombatSystem {
  constructor(lootSystem, economySystem) {
    this.lootSystem = lootSystem;
    this.economySystem = economySystem;
  }

  createEncounter(run, rng, isBoss = false) {
    const floor = Math.max(1, run.floor);
    const stage = getStageForFloor(floor);
    const enemyId = isBoss ? 'dungeon_guardian' : rng.pick(stage.enemyPool) || 'skeleton';
    const tpl = getEnemyTemplate(enemyId);
    const diff = getFloorDifficultyMultiplier(floor);

    const maxHp = isBoss
      ? Math.round(tpl.baseHp * (0.85 + (floor / 10) * 0.25))
      : Math.max(8, Math.round(tpl.baseHp * diff));

    const combat = {
      id: generateId('cbt'),
      enemyId: tpl.id,
      enemyName: isBoss && floor > 10 ? `${tpl.name} Mk.${Math.floor(floor / 10)}` : tpl.name,
      enemySprite: tpl.sprite,
      enemyDescription: tpl.description,
      isBoss: Boolean(tpl.isBoss),
      enemyHp: maxHp,
      enemyMaxHp: maxHp,
      enemyDamage: tpl.baseDamage + (isBoss ? (floor >= 20 ? 1 : 0) : 0),
      enemyDefend: 0,
      enemyCharging: false,
      playerDefending: false,
      playerPoisoned: 0, // turns remaining
      poisonImmune: false,
      tookDamageThisFight: false,
      turnNumber: 1,
      status: 'active', // active | victory | defeat | escaped
      rewardGold: 0,
      lootItem: null,
      goldStolen: 0,
      nextIntent: null,
      log: [`${tpl.name} emerges from the shadows!`]
    };

    combat.nextIntent = this._rollNextIntent(tpl, rng, combat);
    return combat;
  }

  playerAttack(run, rng, saveData) {
    const combat = run.combat;
    if (!combat || combat.status !== 'active') return { ok: false, reason: 'Combat not active.' };

    const stats = this.lootSystem.getPassiveStats(run, saveData.upgrades);
    const baseDmg = GAME_CONFIG.combat.playerBaseDamage + stats.attack;
    const variance = rng.int(GAME_CONFIG.combat.damageVarianceMin, GAME_CONFIG.combat.damageVarianceMax);
    const isCrit = rng.chance(GAME_CONFIG.combat.criticalChance + stats.critChance);

    let dmg = baseDmg + variance;
    if (isCrit) {
      dmg = Math.round(dmg * GAME_CONFIG.combat.criticalMultiplier);
    }

    // Apply enemy defend mitigation if enemy braced behind a shield
    if (combat.enemyDefend > 0) {
      const blocked = Math.min(combat.enemyDefend, Math.floor(dmg * 0.4));
      dmg = Math.max(1, dmg - blocked);
      combat.enemyDefend = 0;
    }

    combat.enemyHp = Math.max(0, combat.enemyHp - dmg);
    combat.log.push(isCrit ? `CRITICAL! You deal ${dmg} damage!` : `You strike for ${dmg} damage.`);

    if (combat.enemyHp <= 0) {
      return this._handleVictory(run, rng, saveData, '', { playerDamage: dmg, isCrit });
    }

    const enemyResult = this._resolveEnemyTurn(run, rng, saveData, stats);
    return {
      ok: true,
      playerAction: 'attack',
      playerDamage: dmg,
      isCrit,
      enemyResult
    };
  }

  playerDefend(run, rng, saveData) {
    const combat = run.combat;
    if (!combat || combat.status !== 'active') return { ok: false, reason: 'Combat not active.' };

    const stats = this.lootSystem.getPassiveStats(run, saveData.upgrades);
    combat.playerDefending = true;
    combat.log.push('You raise your guard, bracing for impact.');

    const enemyResult = this._resolveEnemyTurn(run, rng, saveData, stats);
    return {
      ok: true,
      playerAction: 'defend',
      enemyResult
    };
  }

  playerUseItem(run, instanceId, rng, saveData) {
    const combat = run.combat;
    if (!combat || combat.status !== 'active') return { ok: false, reason: 'Combat not active.' };

    const entry = run.inventory.find((it) => it.instanceId === instanceId);
    if (!entry) return { ok: false, reason: 'Item not found in inventory.' };

    const def = getItemById(entry.id);
    if (!def || !def.usableInCombat) return { ok: false, reason: 'Cannot use that item in combat.' };

    const stats = this.lootSystem.getPassiveStats(run, saveData.upgrades);
    let effectMessage = '';

    if (def.effect === 'heal_1') {
      if (run.health >= run.maxHealth) {
        return { ok: false, reason: 'Health is already full!' };
      }
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      run.health = Math.min(run.maxHealth, run.health + 1);
      effectMessage = 'You drink a Health Potion (+1 Heart).';
    } else if (def.effect === 'heal_or_gold') {
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      if (run.health < run.maxHealth) {
        run.health += 1;
        effectMessage = 'You eat the Hearthloaf (+1 Heart).';
      } else {
        const bonus = this.economySystem.addRunGold(run, 15, saveData.upgrades, this.lootSystem, false);
        effectMessage = `Already healthy! You trade the loaf for ${bonus} gold.`;
      }
    } else if (def.effect === 'grant_shield') {
      if (run.shieldActive) {
        return { ok: false, reason: 'Shield Ward is already active!' };
      }
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      run.shieldActive = true;
      effectMessage = 'Shield Charm activated! Next hit will be blocked.';
    } else if (def.effect === 'cure_poison_heal') {
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      combat.playerPoisoned = 0;
      combat.poisonImmune = true;
      effectMessage = 'Antidote purges venom and wards poison for this battle!';
    } else if (def.effect === 'bomb_damage') {
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      const bombDmg = GAME_CONFIG.combat.bombDamage + Math.floor(run.floor * 0.6) + stats.attack;
      combat.enemyHp = Math.max(0, combat.enemyHp - bombDmg);
      effectMessage = `Iron Bomb explodes for ${bombDmg} damage!`;
      combat.log.push(effectMessage);
      if (combat.enemyHp <= 0) {
        return this._handleVictory(run, rng, saveData, effectMessage);
      }
    } else if (def.effect === 'escape_combat') {
      if (combat.isBoss) {
        return { ok: false, reason: 'Cannot flee from a Boss Guardian!' };
      }
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      combat.status = 'escaped';
      combat.log.push('Smoke billows across the chamber—you slip safely back to the elevator!');
      return { ok: true, playerAction: 'item', escaped: true, effectMessage: 'Escaped safely!' };
    } else {
      return { ok: false, reason: 'Item has no combat effect.' };
    }

    combat.log.push(effectMessage);
    const enemyResult = this._resolveEnemyTurn(run, rng, saveData, stats);
    return {
      ok: true,
      playerAction: 'item',
      effectMessage,
      enemyResult
    };
  }

  playerEscapeWithTicket(run) {
    const combat = run.combat;
    if (!combat || combat.status !== 'active') return { ok: false, reason: 'Combat not active.' };
    if (combat.isBoss) return { ok: false, reason: 'Cannot use Escape Ticket on a Boss!' };
    if (run.escapeTickets <= 0) return { ok: false, reason: 'No Escape Tickets left.' };

    run.escapeTickets -= 1;
    combat.status = 'escaped';
    combat.log.push('You spend an Escape Ticket and haul the elevator chain free!');
    return { ok: true, escaped: true };
  }

  _rollNextIntent(tpl, rng, combat) {
    if (combat.enemyCharging) {
      return {
        id: 'charged_blow',
        name: 'Crushing Blow',
        damageMult: 1.5,
        pierceDefend: true,
        text: 'unleashes its charged strike!'
      };
    }
    const entries = tpl.actions.map((action) => ({ value: action, weight: action.weight || 10 }));
    return rng.weightedPick(entries) || tpl.actions[0];
  }

  _resolveEnemyTurn(run, rng, saveData, passiveStats) {
    const combat = run.combat;
    const tpl = getEnemyTemplate(combat.enemyId);
    const action = combat.nextIntent || this._rollNextIntent(tpl, rng, combat);

    let damageTaken = 0;
    let shieldBlocked = false;
    let phoenixSaved = false;
    let goldStolen = 0;
    let poisoned = false;
    let poisonDamage = 0;

    if (action.chargeNext) {
      combat.enemyCharging = true;
      combat.log.push(`${combat.enemyName} ${action.text}`);
    } else {
      combat.enemyCharging = false;

      if (action.healPercent && action.healPercent > 0) {
        const healAmt = Math.max(2, Math.round(combat.enemyMaxHp * action.healPercent));
        combat.enemyHp = Math.min(combat.enemyMaxHp, combat.enemyHp + healAmt);
        combat.log.push(`${combat.enemyName} recovers ${healAmt} HP.`);
      }

      if (action.defendSelf) {
        combat.enemyDefend = action.defendSelf;
      }

      if (action.damageMult !== 0) {
        // Compute incoming damage in heart units (respecting Defend reduction, Shield Charm, Cursed Skull)
        let rawIncoming = Math.max(1, combat.enemyDamage + (passiveStats.cursedExtraDamage || 0));
        if (action.damageMult && action.damageMult > 1.2) {
          rawIncoming += 1;
        }

        // Defend reduces damage by configurable 50% (partial pierce bypasses half of defend mitigation)
        if (combat.playerDefending) {
          if (action.pierceDefend) {
            rawIncoming = Math.max(1, Math.ceil(rawIncoming * 0.75));
          } else {
            rawIncoming = Math.max(0, Math.floor(rawIncoming * (1 - GAME_CONFIG.combat.defendReduction)));
          }
        }

        if (rawIncoming === 0) {
          combat.log.push(`You fully block ${combat.enemyName}'s ${action.name}!`);
        } else if (run.shieldActive) {
          run.shieldActive = false;
          shieldBlocked = true;
          combat.log.push(`Your Shield Ward shatters, blocking ${combat.enemyName}'s ${action.name}!`);
        } else {
          run.health = Math.max(0, run.health - rawIncoming);
          damageTaken = rawIncoming;
          combat.tookDamageThisFight = true;
          combat.log.push(`${combat.enemyName} ${action.text} (-${rawIncoming} HP)`);

          if (run.health === 0 && passiveStats.phoenixSave && this.lootSystem.consumeItemById(run, 'phoenix_feather')) {
            run.health = 1;
            phoenixSaved = true;
            combat.log.push('PHOENIX FEATHER! Radiant ash revives you with 1 Heart!');
          }
        }

        // Goblin gold steal
        if (action.stealGold && run.runGold > 0 && run.health > 0) {
          if (passiveStats.stealImmune) {
            combat.log.push("Your Thief's Glove foils the goblin's grasp!");
          } else {
            const stealAmt = Math.min(run.runGold, Math.max(4, Math.round(run.runGold * 0.14)));
            run.runGold -= stealAmt;
            combat.goldStolen = (combat.goldStolen || 0) + stealAmt;
            goldStolen = stealAmt;
            combat.log.push(`The goblin pilfers ${stealAmt} run gold!`);
          }
        }

        // Cave spider venom
        if (action.applyPoison && run.health > 0 && !shieldBlocked) {
          if (combat.poisonImmune) {
            combat.log.push('Your antidote wards off the spider venom!');
          } else {
            combat.playerPoisoned = 2;
            poisoned = true;
            combat.log.push('Venom courses through you (2 turns).');
          }
        }
      } else {
        combat.log.push(`${combat.enemyName} ${action.text}`);
      }
    }

    // Apply poison tick at end of turn if poisoned
    if (combat.playerPoisoned > 0 && run.health > 0 && !poisoned) {
      combat.playerPoisoned -= 1;
      if (combat.playerPoisoned === 0 && rng.chance(0.45)) {
        if (run.shieldActive) {
          run.shieldActive = false;
          combat.log.push('Shield Ward absorbed a lethal burst of venom!');
        } else {
          run.health = Math.max(0, run.health - 1);
          poisonDamage = 1;
          combat.tookDamageThisFight = true;
          combat.log.push('Poison surges through your veins (-1 HP)!');
          if (run.health === 0 && passiveStats.phoenixSave && this.lootSystem.consumeItemById(run, 'phoenix_feather')) {
            run.health = 1;
            phoenixSaved = true;
            combat.log.push('PHOENIX FEATHER saves you from the venom!');
          }
        }
      }
    }

    // Reset player defend after one enemy attack
    combat.playerDefending = false;
    combat.turnNumber += 1;

    if (run.health <= 0) {
      combat.status = 'defeat';
      combat.log.push('You fall in the dark...');
    } else {
      combat.nextIntent = this._rollNextIntent(tpl, rng, combat);
    }

    // Keep concise log
    if (combat.log.length > 8) {
      combat.log = combat.log.slice(-8);
    }

    return {
      action,
      damageTaken: damageTaken + poisonDamage,
      shieldBlocked,
      phoenixSaved,
      goldStolen,
      poisoned,
      defeated: run.health <= 0
    };
  }

  _handleVictory(run, rng, saveData, extraMessage = '', meta = {}) {
    const combat = run.combat;
    const tpl = getEnemyTemplate(combat.enemyId);
    const stats = this.lootSystem.getPassiveStats(run, saveData.upgrades);

    combat.status = 'victory';
    combat.log.push(`${combat.enemyName} is defeated!`);

    const mult = combat.isBoss
      ? GAME_CONFIG.rewards.bossGoldMult
      : GAME_CONFIG.rewards.monsterGoldMult * (tpl.goldMultiplier || 1);

    const goldEarned = this.economySystem.calculateRewardGold(run.floor, mult, stats);
    this.economySystem.addRunGold(run, goldEarned, saveData.upgrades, this.lootSystem, false);
    combat.rewardGold = goldEarned;

    // Chance to drop item (guaranteed Rare+ on Boss!)
    let lootGrant = null;
    if (combat.isBoss || rng.chance(0.4 + stats.luck * 0.35)) {
      const itemDef = this.lootSystem.rollItem(rng, {
        floor: run.floor,
        luck: stats.luck + (combat.isBoss ? 0.35 : 0),
        minRarity: combat.isBoss ? 'rare' : 'common',
        allowInstantGold: false
      });
      lootGrant = this.lootSystem.grantItemToRun(run, saveData, itemDef, this.economySystem);
      combat.lootItem = lootGrant ? lootGrant.item : null;
    }

    run.monstersDefeated += 1;
    saveData.profile.totalMonstersDefeated = (saveData.profile.totalMonstersDefeated || 0) + 1;
    if (combat.isBoss) {
      run.bossesDefeated += 1;
      saveData.profile.totalBossesDefeated = (saveData.profile.totalBossesDefeated || 0) + 1;
      combat.flawlessVictory = !combat.tookDamageThisFight;
    }

    return {
      ok: true,
      victory: true,
      playerDamage: meta.playerDamage,
      isCrit: Boolean(meta.isCrit),
      rewardGold: goldEarned,
      lootItem: lootGrant ? lootGrant.item : null,
      effectMessage: extraMessage,
      flawlessBoss: Boolean(combat.flawlessVictory)
    };
  }
}
