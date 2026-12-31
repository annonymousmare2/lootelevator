/**
 * Versioned persistence manager with schema validation, migration pipeline,
 * and safe fallback when localStorage is unavailable or corrupted.
 */

import { SAVE_STORAGE_KEY, SAVE_VERSION, GAME_STATES, ELEVATOR_SKINS } from '../utils/balance.js';
import { isPlainObject, toFiniteInt, toFiniteNumber, uniqueStrings } from '../utils/validation.js';
import { createDefaultSaveData } from './GameState.js';

export class SaveManager {
  constructor(storageKey = SAVE_STORAGE_KEY) {
    this.storageKey = storageKey;
    this.storageAvailable = this._probeStorage();
    this.memoryFallback = null;
    this.lastError = null;
  }

  _probeStorage() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      const testKey = `${this.storageKey}__probe`;
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  load() {
    this.lastError = null;
    let raw = null;

    if (this.storageAvailable) {
      try {
        raw = window.localStorage.getItem(this.storageKey);
      } catch (err) {
        this.storageAvailable = false;
        this.lastError = 'Storage read failed. Using session memory.';
        console.warn('[SaveManager] localStorage read failed:', err);
      }
    } else {
      raw = this.memoryFallback;
    }

    if (!raw) {
      return createDefaultSaveData();
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      this.lastError = 'Saved data was corrupted and has been reset safely.';
      console.warn('[SaveManager] corrupted save JSON:', err);
      return createDefaultSaveData();
    }

    const migrated = this.migrate(parsed);
    return this.validateAndSanitize(migrated);
  }

  save(data) {
    const clean = this.validateAndSanitize(data);
    clean.version = SAVE_VERSION;
    let serialized;
    try {
      serialized = JSON.stringify(clean);
    } catch (err) {
      this.lastError = 'Failed to serialize save data.';
      console.error('[SaveManager] stringify failed:', err);
      return false;
    }

    if (this.storageAvailable) {
      try {
        window.localStorage.setItem(this.storageKey, serialized);
        this.lastError = null;
        return true;
      } catch (err) {
        this.storageAvailable = false;
        this.memoryFallback = serialized;
        this.lastError = 'Browser storage is full or blocked. Progress saved for this session.';
        console.warn('[SaveManager] localStorage write failed:', err);
        return false;
      }
    }

    this.memoryFallback = serialized;
    return false;
  }

  reset() {
    const fresh = createDefaultSaveData();
    this.save(fresh);
    return fresh;
  }

  migrate(data) {
    if (!isPlainObject(data)) {
      return createDefaultSaveData();
    }

    const working = { ...data };
    let version = toFiniteInt(working.version, 0, 0, SAVE_VERSION + 10);

    // Migration v0 -> v1 (legacy/unversioned shape)
    if (version < 1) {
      const defaults = createDefaultSaveData();
      working.profile = { ...defaults.profile, ...(isPlainObject(working.profile) ? working.profile : {}) };
      working.upgrades = { ...defaults.upgrades, ...(isPlainObject(working.upgrades) ? working.upgrades : {}) };
      working.settings = { ...defaults.settings, ...(isPlainObject(working.settings) ? working.settings : {}) };
      working.achievements = Array.isArray(working.achievements) ? working.achievements : [];
      working.discoveredRelics = Array.isArray(working.discoveredRelics) ? working.discoveredRelics : [];
      working.completedTransactions = Array.isArray(working.completedTransactions)
        ? working.completedTransactions
        : [];
      working.activeRun = isPlainObject(working.activeRun) ? working.activeRun : null;
      version = 1;
      working.version = 1;
    }

    return working;
  }

  validateAndSanitize(raw) {
    const defaults = createDefaultSaveData();
    if (!isPlainObject(raw)) return defaults;

    const p = isPlainObject(raw.profile) ? raw.profile : {};
    const u = isPlainObject(raw.upgrades) ? raw.upgrades : {};
    const s = isPlainObject(raw.settings) ? raw.settings : {};

    const validSkinIds = new Set(ELEVATOR_SKINS.map((sk) => sk.id));
    const selectedSkin = validSkinIds.has(raw.selectedSkin) ? raw.selectedSkin : ELEVATOR_SKINS[0].id;

    const sanitized = {
      version: SAVE_VERSION,
      profile: {
        bankedGold: toFiniteInt(p.bankedGold, 0, 0, 1000000000),
        bestFloor: toFiniteInt(p.bestFloor, 0, 0, 100000),
        totalRuns: toFiniteInt(p.totalRuns, 0, 0, 10000000),
        totalCashOuts: toFiniteInt(p.totalCashOuts, 0, 0, 10000000),
        totalDeaths: toFiniteInt(p.totalDeaths, 0, 0, 10000000),
        totalMonstersDefeated: toFiniteInt(p.totalMonstersDefeated, 0, 0, 10000000),
        totalBossesDefeated: toFiniteInt(p.totalBossesDefeated, 0, 0, 10000000),
        totalGoldBanked: toFiniteInt(p.totalGoldBanked, 0, 0, 1000000000)
      },
      upgrades: {
        extraHeart: toFiniteInt(u.extraHeart, 0, 0, 3),
        luckyExplorer: toFiniteInt(u.luckyExplorer, 0, 0, 3),
        treasureHunter: toFiniteInt(u.treasureHunter, 0, 0, 3),
        merchantDiscount: toFiniteInt(u.merchantDiscount, 0, 0, 3),
        escapeMaster: toFiniteInt(u.escapeMaster, 0, 0, 3)
      },
      achievements: uniqueStrings(raw.achievements),
      discoveredRelics: uniqueStrings(raw.discoveredRelics),
      selectedSkin,
      completedTransactions: uniqueStrings(raw.completedTransactions).slice(-120),
      settings: {
        musicVolume: toFiniteNumber(s.musicVolume, 0.55, 0, 1),
        soundVolume: toFiniteNumber(s.soundVolume, 0.8, 0, 1)
      },
      activeRun: this._sanitizeRun(raw.activeRun),
      lastSummary: isPlainObject(raw.lastSummary) ? raw.lastSummary : null
    };

    return sanitized;
  }

  _sanitizeRun(run) {
    if (!isPlainObject(run)) return null;
    if (run.status !== 'active') return null;

    const validRunScreens = new Set([
      GAME_STATES.ELEVATOR,
      GAME_STATES.DOOR_SELECTION,
      GAME_STATES.EVENT,
      GAME_STATES.COMBAT,
      GAME_STATES.MERCHANT,
      GAME_STATES.SHRINE
    ]);

    const maxHealth = toFiniteInt(run.maxHealth, 3, 1, 6);
    const health = toFiniteInt(run.health, maxHealth, 0, maxHealth);
    if (health <= 0 && !run.deathProcessed) {
      return null;
    }

    const screen = validRunScreens.has(run.screen) ? run.screen : GAME_STATES.ELEVATOR;

    return {
      id: typeof run.id === 'string' && run.id ? run.id : `run_recovered_${Date.now()}`,
      status: 'active',
      floor: toFiniteInt(run.floor, 0, 0, 100000),
      health,
      maxHealth,
      runGold: toFiniteInt(run.runGold, 0, 0, 1000000000),
      goldEarnedTotal: toFiniteInt(run.goldEarnedTotal, 0, 0, 1000000000),
      monstersDefeated: toFiniteInt(run.monstersDefeated, 0, 0, 1000000),
      bossesDefeated: toFiniteInt(run.bossesDefeated, 0, 0, 100000),
      relicsFound: uniqueStrings(run.relicsFound),
      inventory: Array.isArray(run.inventory)
        ? run.inventory.filter((it) => isPlainObject(it) && typeof it.id === 'string' && typeof it.instanceId === 'string')
        : [],
      escapeTickets: toFiniteInt(run.escapeTickets, 0, 0, 20),
      shieldActive: Boolean(run.shieldActive),
      doubleNextTreasure: Boolean(run.doubleNextTreasure),
      recentEvents: Array.isArray(run.recentEvents) ? run.recentEvents.slice(-5) : [],
      doors: Array.isArray(run.doors) ? run.doors.filter(isPlainObject) : [],
      selectedDoorId: typeof run.selectedDoorId === 'string' ? run.selectedDoorId : null,
      currentEvent: isPlainObject(run.currentEvent) ? run.currentEvent : null,
      combat: isPlainObject(run.combat) ? run.combat : null,
      merchant: isPlainObject(run.merchant) ? run.merchant : null,
      shrine: isPlainObject(run.shrine) ? run.shrine : null,
      floorResolved: Boolean(run.floorResolved),
      cashOutProcessed: Boolean(run.cashOutProcessed),
      deathProcessed: Boolean(run.deathProcessed),
      transactionId: typeof run.transactionId === 'string' ? run.transactionId : null,
      newAchievements: uniqueStrings(run.newAchievements),
      screen,
      rngState: (Number(run.rngState) >>> 0) || 1
    };
  }
}
