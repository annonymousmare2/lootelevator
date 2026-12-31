/**
 * Economy system: strictly separates unbanked run gold from permanent banked gold.
 * Enforces idempotent cash-out transactions and ensures death NEVER deducts banked gold.
 */

import { getTargetFloorGold } from '../data/floors.js';
import { getUpgradeBonuses } from '../data/upgrades.js';
import { generateId } from '../utils/random.js';

export class EconomySystem {
  calculateRewardGold(floor, multiplier = 1, passiveStats = {}) {
    const base = getTargetFloorGold(floor);
    const goldBonus = 1 + (passiveStats.goldMult || 0);
    return Math.max(5, Math.round(base * multiplier * goldBonus));
  }

  addRunGold(run, baseAmount, upgrades = {}, lootSystem = null, applyMultiplier = false) {
    let amount = Math.max(0, Math.round(baseAmount));
    if (applyMultiplier && lootSystem) {
      const stats = lootSystem.getPassiveStats(run, upgrades);
      amount = Math.round(amount * (1 + stats.goldMult));
    }
    run.runGold = Math.max(0, run.runGold + amount);
    run.goldEarnedTotal = Math.max(0, (run.goldEarnedTotal || 0) + amount);
    return amount;
  }

  spendRunGold(run, amount) {
    const cost = Math.max(0, Math.round(amount));
    if (run.runGold < cost) return false;
    run.runGold -= cost;
    return true;
  }

  getMerchantPrice(basePrice, floor, upgrades = {}) {
    const bonuses = getUpgradeBonuses(upgrades);
    const floorScale = 1 + Math.max(0, floor - 1) * 0.055;
    const raw = basePrice * floorScale * (1 - bonuses.merchantDiscount);
    return Math.max(8, Math.round(raw));
  }

  /**
   * Transfers runGold -> bankedGold EXACTLY ONCE using transaction ID tracking.
   */
  processCashOut(saveData, run) {
    if (!run) {
      return { ok: false, transferred: 0, alreadyProcessed: false };
    }

    if (run.cashOutProcessed || run.status !== 'active') {
      return { ok: false, transferred: 0, alreadyProcessed: true };
    }

    const txId = run.transactionId || generateId('tx_cashout');
    if (saveData.completedTransactions.includes(txId)) {
      run.cashOutProcessed = true;
      run.status = 'cashed_out';
      return { ok: false, transferred: 0, alreadyProcessed: true };
    }

    const transferAmount = Math.max(0, Math.floor(run.runGold));

    saveData.profile.bankedGold = Math.max(0, saveData.profile.bankedGold + transferAmount);
    saveData.profile.totalGoldBanked = Math.max(0, (saveData.profile.totalGoldBanked || 0) + transferAmount);
    saveData.profile.totalRuns = (saveData.profile.totalRuns || 0) + 1;
    saveData.profile.totalCashOuts = (saveData.profile.totalCashOuts || 0) + 1;
    if (run.floor > saveData.profile.bestFloor) {
      saveData.profile.bestFloor = run.floor;
    }

    saveData.completedTransactions.push(txId);
    if (saveData.completedTransactions.length > 120) {
      saveData.completedTransactions = saveData.completedTransactions.slice(-120);
    }

    run.transactionId = txId;
    run.cashOutProcessed = true;
    run.status = 'cashed_out';

    return {
      ok: true,
      transferred: transferAmount,
      transactionId: txId,
      alreadyProcessed: false
    };
  }

  /**
   * Death removes ALL unbanked run gold, NEVER touching banked gold or upgrades.
   */
  processDeath(saveData, run) {
    if (!run) {
      return { ok: false, lostGold: 0, alreadyProcessed: false };
    }

    if (run.deathProcessed || run.status !== 'active') {
      return { ok: false, lostGold: 0, alreadyProcessed: true };
    }

    const lostGold = Math.max(0, Math.floor(run.runGold));

    saveData.profile.totalRuns = (saveData.profile.totalRuns || 0) + 1;
    saveData.profile.totalDeaths = (saveData.profile.totalDeaths || 0) + 1;
    if (run.floor > saveData.profile.bestFloor) {
      saveData.profile.bestFloor = run.floor;
    }

    run.runGold = 0;
    run.deathProcessed = true;
    run.status = 'dead';

    return {
      ok: true,
      lostGold,
      alreadyProcessed: false
    };
  }
}
