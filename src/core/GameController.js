/**
 * Authoritative GameController — the single source of truth for state transitions,
 * action validation, persistence, and double-tap/duplicate-reward protection.
 */

import { GAME_CONFIG, GAME_STATES } from '../utils/balance.js';
import { SeededRandom } from '../utils/random.js';
import { getItemById } from '../data/items.js';
import { canTransition, createNewRun } from './GameState.js';
import { SaveManager } from './SaveManager.js';
import { ElevatorSystem } from '../systems/ElevatorSystem.js';
import { LootSystem } from '../systems/LootSystem.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { DoorSystem } from '../systems/DoorSystem.js';
import { EventSystem } from '../systems/EventSystem.js';
import { CombatSystem } from '../systems/CombatSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';

export class GameController {
  constructor(eventBus) {
    this.bus = eventBus;
    this.saveManager = new SaveManager();
    this.elevatorSystem = new ElevatorSystem();
    this.lootSystem = new LootSystem();
    this.economySystem = new EconomySystem();
    this.doorSystem = new DoorSystem(this.elevatorSystem, this.lootSystem);
    this.eventSystem = new EventSystem(this.lootSystem, this.economySystem);
    this.combatSystem = new CombatSystem(this.lootSystem, this.economySystem);
    this.progressionSystem = new ProgressionSystem();

    this.saveData = this.saveManager.load();
    this.screen = GAME_STATES.MENU;
    this.isLocked = false;
    this.isDescending = false;
    this.revealingDoorId = null;

    if (this.saveManager.lastError) {
      this._emitNotice(this.saveManager.lastError, 'warning');
    }

    // Save safely if tab is hidden or page is unloaded
    if (typeof window !== 'undefined') {
      window.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          this.persist();
        }
      });
      window.addEventListener('pagehide', () => this.persist());
    }
  }

  getRun() {
    return this.saveData.activeRun;
  }

  getStateSnapshot() {
    const run = this.getRun();
    return {
      screen: this.screen,
      saveData: this.saveData,
      run,
      stage: run ? this.elevatorSystem.getStage(Math.max(1, run.floor)) : this.elevatorSystem.getStage(1),
      isNextBoss: run ? this.elevatorSystem.isNextFloorBoss(run.floor) : false,
      isLocked: this.isLocked,
      isDescending: this.isDescending,
      revealingDoorId: this.revealingDoorId,
      passiveStats: run ? this.lootSystem.getPassiveStats(run, this.saveData.upgrades) : null,
      storageWarning: this.saveManager.lastError
    };
  }

  _getRng(run) {
    return SeededRandom.fromState(run.rngState || 1);
  }

  _saveRng(run, rng) {
    run.rngState = rng.getState();
  }

  _setScreen(nextScreen, { syncRun = true } = {}) {
    if (this.screen === nextScreen) return true;
    if (!canTransition(this.screen, nextScreen)) {
      console.warn(`[GameController] Illegal transition blocked: ${this.screen} -> ${nextScreen}`);
      return false;
    }
    this.screen = nextScreen;
    if (syncRun && this.saveData.activeRun && this.saveData.activeRun.status === 'active') {
      const runScreens = new Set([
        GAME_STATES.ELEVATOR,
        GAME_STATES.DOOR_SELECTION,
        GAME_STATES.EVENT,
        GAME_STATES.COMBAT,
        GAME_STATES.MERCHANT,
        GAME_STATES.SHRINE
      ]);
      if (runScreens.has(nextScreen)) {
        this.saveData.activeRun.screen = nextScreen;
      }
    }
    return true;
  }

  persist() {
    this.saveManager.save(this.saveData);
  }

  _notifyState() {
    this.bus.emit('state:changed', this.getStateSnapshot());
  }

  _emitNotice(message, tone = 'info') {
    this.bus.emit('ui:toast', { message, tone });
  }

  _emitAchievements(unlocked) {
    if (!unlocked || unlocked.length === 0) return;
    for (const ach of unlocked) {
      this.bus.emit('sfx', { id: 'legendary' });
      this.bus.emit('ui:toast', { message: `Achievement Unlocked: ${ach.name}!`, tone: 'gold' });
    }
  }

  _lockBriefly(ms = GAME_CONFIG.transitionLockMs) {
    this.isLocked = true;
    this._notifyState();
    setTimeout(() => {
      this.isLocked = false;
      this._notifyState();
    }, ms);
  }

  // --- NAVIGATION ---

  openShop() {
    if (this.isLocked) return;
    if (this._setScreen(GAME_STATES.SHOP, { syncRun: false })) {
      this.bus.emit('sfx', { id: 'click' });
      this._notifyState();
    }
  }

  openCollection() {
    if (this.isLocked) return;
    if (this._setScreen(GAME_STATES.COLLECTION, { syncRun: false })) {
      this.bus.emit('sfx', { id: 'click' });
      this._notifyState();
    }
  }

  returnToMenu() {
    if (this.isLocked) return;
    if (this.screen === GAME_STATES.MENU) return;
    this.isDescending = false;
    this.revealingDoorId = null;
    this.persist();
    if (this._setScreen(GAME_STATES.MENU, { syncRun: false })) {
      this.bus.emit('sfx', { id: 'click' });
      this._notifyState();
    }
  }

  // --- RUN LIFECYCLE ---

  hasActiveRun() {
    return Boolean(this.saveData.activeRun && this.saveData.activeRun.status === 'active');
  }

  resumeRun() {
    if (this.isLocked || !this.hasActiveRun()) return false;
    const run = this.saveData.activeRun;
    const target = run.screen || GAME_STATES.ELEVATOR;
    if (this._setScreen(target, { syncRun: false })) {
      this.bus.emit('sfx', { id: 'elevator' });
      this._notifyState();
      return true;
    }
    return false;
  }

  startNewRun({ forceAbandon = false } = {}) {
    if (this.isLocked) return false;
    if (this.hasActiveRun() && !forceAbandon) {
      return this.resumeRun();
    }

    const run = createNewRun(this.saveData);
    this.saveData.activeRun = run;
    this.saveData.lastSummary = null;
    this.isDescending = false;
    this.revealingDoorId = null;
    this._setScreen(GAME_STATES.ELEVATOR);
    this.persist();
    this.bus.emit('sfx', { id: 'elevator' });
    this._notifyState();
    return true;
  }

  descendFloor() {
    if (this.isLocked || this.isDescending) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.ELEVATOR) return false;

    this.isLocked = true;
    this.isDescending = true;
    this.bus.emit('sfx', { id: 'elevator' });
    this._notifyState();

    setTimeout(() => {
      try {
        const rng = this._getRng(run);
        const { floor, isBoss } = this.elevatorSystem.advanceFloor(run);

        if (floor > this.saveData.profile.bestFloor) {
          this.saveData.profile.bestFloor = floor;
        }

        // Apply Abyssal Compass floor descent bonus gold
        const stats = this.lootSystem.getPassiveStats(run, this.saveData.upgrades);
        if (stats.floorBonusGold > 0) {
          this.economySystem.addRunGold(run, stats.floorBonusGold, this.saveData.upgrades, this.lootSystem, false);
          this._emitNotice(`Abyssal Compass: +${stats.floorBonusGold}g`, 'gold');
        }

        // Generate doors ONCE for this floor and persist immediately
        run.doors = this.doorSystem.generateDoorsForFloor(run, rng, this.saveData.upgrades);
        this._saveRng(run, rng);

        this._setScreen(GAME_STATES.DOOR_SELECTION);
        const unlocked = this.progressionSystem.evaluateAchievements(this.saveData, { run });
        this._emitAchievements(unlocked);
        this.persist();

        if (isBoss) {
          this.bus.emit('sfx', { id: 'monster' });
          this._emitNotice(`Floor ${floor}: Guardian Boss Ahead!`, 'danger');
        }
      } finally {
        this.isDescending = false;
        this.isLocked = false;
        this._notifyState();
      }
    }, GAME_CONFIG.elevatorDescentMs);

    return true;
  }

  selectDoor(doorId) {
    if (this.isLocked || this.revealingDoorId) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.DOOR_SELECTION) return false;

    const door = run.doors.find((d) => d.id === doorId);
    if (!door || door.resolved) return false;

    this.isLocked = true;
    this.revealingDoorId = door.id;
    door.revealed = true;
    run.selectedDoorId = door.id;
    this.bus.emit('sfx', { id: 'door' });
    this._notifyState();

    setTimeout(() => {
      try {
        const rng = this._getRng(run);

        // Track recent event history (for dampening repeats)
        run.recentEvents.push(door.hiddenEvent);
        if (run.recentEvents.length > GAME_CONFIG.recentEventHistorySize) {
          run.recentEvents = run.recentEvents.slice(-GAME_CONFIG.recentEventHistorySize);
        }

        // Discard unselected doors so only the chosen door exists once opened
        run.doors = [door];

        if (door.hiddenEvent === 'monster' || door.hiddenEvent === 'boss') {
          const isBoss = door.hiddenEvent === 'boss';
          run.combat = this.combatSystem.createEncounter(run, rng, isBoss);
          this._saveRng(run, rng);
          this._setScreen(GAME_STATES.COMBAT);
          this.bus.emit('sfx', { id: 'monster' });
          this.bus.emit('fx:pulse', { color: '#ef4444' });
        } else if (door.hiddenEvent === 'merchant') {
          run.merchant = this.eventSystem.prepareEventForDoor(run, door, rng, this.saveData);
          this._saveRng(run, rng);
          this._setScreen(GAME_STATES.MERCHANT);
          this.bus.emit('sfx', { id: 'coin' });
        } else if (door.hiddenEvent === 'shrine') {
          run.currentEvent = this.eventSystem.prepareEventForDoor(run, door, rng, this.saveData);
          this._saveRng(run, rng);
          this._setScreen(GAME_STATES.SHRINE);
          this.bus.emit('sfx', { id: 'shrine' });
          this.bus.emit('fx:pulse', { color: '#a855f7' });
        } else {
          // treasure or trap
          run.currentEvent = this.eventSystem.prepareEventForDoor(run, door, rng, this.saveData);
          this._saveRng(run, rng);
          this._setScreen(GAME_STATES.EVENT);
          this.bus.emit('sfx', { id: door.hiddenEvent === 'trap' ? 'trap' : 'treasure' });
        }

        this.persist();
      } finally {
        this.revealingDoorId = null;
        this.isLocked = false;
        this._notifyState();
      }
    }, GAME_CONFIG.doorRevealMs);

    return true;
  }

  // --- EVENT ACTIONS ---

  resolveTreasureAction(actionId) {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.EVENT || !run.currentEvent || run.currentEvent.type !== 'treasure') {
      return false;
    }
    if (run.currentEvent.resolved) return false;

    const rng = this._getRng(run);
    const result = this.eventSystem.resolveTreasure(run, run.currentEvent, actionId, rng, this.saveData);
    if (!result.ok) {
      this._emitNotice(result.reason || 'Action unavailable.', 'warning');
      return false;
    }

    this._saveRng(run, rng);
    const { outcome } = result;
    if (outcome.goldAwarded > 0) {
      this.bus.emit('fx:burst', { color: '#f4c542', count: 22 });
      this.bus.emit('ui:floating', { text: `+${outcome.goldAwarded}g`, tone: 'gold' });
    }
    if (outcome.damageTaken > 0) {
      this.bus.emit('fx:shake');
      this.bus.emit('sfx', { id: 'trap' });
      this.bus.emit('ui:floating', { text: `-${outcome.damageTaken} HP`, tone: 'danger' });
    } else if (outcome.item?.rarity === 'legendary') {
      this.bus.emit('sfx', { id: 'legendary' });
    } else if (outcome.goldAwarded > 0) {
      this.bus.emit('sfx', { id: 'treasure' });
    }

    const unlocked = this.progressionSystem.evaluateAchievements(this.saveData, { run });
    this._emitAchievements(unlocked);

    if (outcome.died) {
      this._finalizeDeath(run);
      return true;
    }

    this._markDoorResolved(run);
    this.persist();
    this._lockBriefly(220);
    return true;
  }

  resolveTrapAction(choiceId) {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.EVENT || !run.currentEvent || run.currentEvent.type !== 'trap') {
      return false;
    }
    if (run.currentEvent.resolved) return false;

    const rng = this._getRng(run);
    const result = this.eventSystem.resolveTrap(run, run.currentEvent, choiceId, rng, this.saveData);
    if (!result.ok) {
      this._emitNotice(result.reason || 'Action unavailable.', 'warning');
      return false;
    }

    this._saveRng(run, rng);
    const { outcome } = result;
    if (outcome.damageTaken > 0) {
      this.bus.emit('fx:shake');
      this.bus.emit('sfx', { id: 'trap' });
      this.bus.emit('ui:floating', { text: `-${outcome.damageTaken} HP`, tone: 'danger' });
    } else {
      this.bus.emit('sfx', { id: outcome.goldAwarded > 0 ? 'coin' : 'click' });
      if (outcome.goldAwarded > 0) {
        this.bus.emit('fx:burst', { color: '#f4c542', count: 14 });
        this.bus.emit('ui:floating', { text: `+${outcome.goldAwarded}g`, tone: 'gold' });
      }
    }

    const unlocked = this.progressionSystem.evaluateAchievements(this.saveData, { run });
    this._emitAchievements(unlocked);

    if (outcome.died) {
      this._finalizeDeath(run);
      return true;
    }

    this._markDoorResolved(run);
    this.persist();
    this._lockBriefly(220);
    return true;
  }

  resolveShrineAction(choiceId) {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.SHRINE || !run.currentEvent || run.currentEvent.type !== 'shrine') {
      return false;
    }
    if (run.currentEvent.resolved) return false;

    const rng = this._getRng(run);
    const result = this.eventSystem.resolveShrine(run, run.currentEvent, choiceId, rng, this.saveData);
    if (!result.ok) {
      this._emitNotice(result.reason || 'Cannot perform that offering.', 'warning');
      return false;
    }

    this._saveRng(run, rng);
    const { outcome } = result;
    if (outcome.triggerAmbush) {
      this.bus.emit('sfx', { id: 'monster' });
      this.bus.emit('fx:shake');
      this._emitNotice('Shrine Ambush!', 'danger');
      run.combat = this.combatSystem.createEncounter(run, rng, false);
      this._saveRng(run, rng);
      this._setScreen(GAME_STATES.COMBAT);
      this.persist();
      this._lockBriefly(320);
      return true;
    }

    if (outcome.goldAwarded > 0) {
      this.bus.emit('fx:burst', { color: '#f4c542', count: 20 });
      this.bus.emit('ui:floating', { text: `+${outcome.goldAwarded}g`, tone: 'gold' });
    }
    if (outcome.healthDelta < 0) {
      this.bus.emit('fx:shake');
      this.bus.emit('ui:floating', { text: `${outcome.healthDelta} HP`, tone: 'danger' });
    } else if (outcome.healthDelta > 0) {
      this.bus.emit('ui:floating', { text: `+${outcome.healthDelta} HP`, tone: 'heal' });
    }
    this.bus.emit('sfx', { id: outcome.item?.rarity === 'legendary' ? 'legendary' : 'shrine' });

    const unlocked = this.progressionSystem.evaluateAchievements(this.saveData, { run });
    this._emitAchievements(unlocked);

    if (outcome.died) {
      this._finalizeDeath(run);
      return true;
    }

    this._markDoorResolved(run);
    this.persist();
    this._lockBriefly(220);
    return true;
  }

  // --- MERCHANT ---

  buyMerchantItem(offerId) {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.MERCHANT || !run.merchant) return false;

    const offer = run.merchant.offers.find((o) => o.offerId === offerId);
    if (!offer || offer.purchased) return false;

    const itemDef = getItemById(offer.itemId);
    if (!itemDef) return false;

    if (!this.economySystem.spendRunGold(run, offer.price)) {
      this._emitNotice('Not enough run gold!', 'warning');
      this.bus.emit('sfx', { id: 'error' });
      return false;
    }

    offer.purchased = true;
    this.lootSystem.grantItemToRun(run, this.saveData, itemDef, this.economySystem);
    this.bus.emit('sfx', { id: 'coin' });
    this.bus.emit('ui:floating', { text: itemDef.name, tone: 'gold' });

    const unlocked = this.progressionSystem.evaluateAchievements(this.saveData, { run });
    this._emitAchievements(unlocked);

    this.persist();
    this._lockBriefly(180);
    return true;
  }

  leaveMerchant() {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.MERCHANT) return false;
    this._markDoorResolved(run);
    run.merchant = null;
    this._setScreen(GAME_STATES.ELEVATOR);
    this.bus.emit('sfx', { id: 'click' });
    this.persist();
    this._notifyState();
    return true;
  }

  // --- COMBAT ---

  combatAttack() {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.COMBAT || !run.combat || run.combat.status !== 'active') return false;

    this.isLocked = true;
    const rng = this._getRng(run);
    const res = this.combatSystem.playerAttack(run, rng, this.saveData);
    this._saveRng(run, rng);

    if (res.ok) {
      this.bus.emit('sfx', { id: res.isCrit ? 'crit' : 'attack' });
      if (typeof res.playerDamage === 'number' && !Number.isNaN(res.playerDamage)) {
        this.bus.emit('ui:floating', {
          text: res.isCrit ? `CRIT -${res.playerDamage}!` : `-${res.playerDamage}`,
          tone: res.isCrit ? 'gold' : 'white',
          slot: 'combat'
        });
      }

      this._afterCombatStep(run, res);
    }

    this.persist();
    setTimeout(() => {
      this.isLocked = false;
      this._notifyState();
    }, GAME_CONFIG.combatTurnDelayMs);
    this._notifyState();
    return true;
  }

  combatDefend() {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.COMBAT || !run.combat || run.combat.status !== 'active') return false;

    this.isLocked = true;
    const rng = this._getRng(run);
    const res = this.combatSystem.playerDefend(run, rng, this.saveData);
    this._saveRng(run, rng);

    if (res.ok) {
      this.bus.emit('sfx', { id: 'defend' });
      this._afterCombatStep(run, res);
    }

    this.persist();
    setTimeout(() => {
      this.isLocked = false;
      this._notifyState();
    }, GAME_CONFIG.combatTurnDelayMs);
    this._notifyState();
    return true;
  }

  combatUseItem(instanceId) {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.COMBAT || !run.combat || run.combat.status !== 'active') return false;

    const rng = this._getRng(run);
    const res = this.combatSystem.playerUseItem(run, instanceId, rng, this.saveData);
    if (!res.ok) {
      this._emitNotice(res.reason || 'Cannot use that item.', 'warning');
      return false;
    }

    this.isLocked = true;
    this._saveRng(run, rng);
    this.bus.emit('sfx', { id: res.escaped ? 'door' : 'potion' });
    this._afterCombatStep(run, res);

    this.persist();
    setTimeout(() => {
      this.isLocked = false;
      this._notifyState();
    }, GAME_CONFIG.combatTurnDelayMs);
    this._notifyState();
    return true;
  }

  combatUseEscapeTicket() {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || this.screen !== GAME_STATES.COMBAT || !run.combat || run.combat.status !== 'active') return false;

    const res = this.combatSystem.playerEscapeWithTicket(run);
    if (!res.ok) {
      this._emitNotice(res.reason || 'Cannot escape.', 'warning');
      return false;
    }

    this.bus.emit('sfx', { id: 'elevator' });
    this._markDoorResolved(run);
    this.persist();
    this._lockBriefly(250);
    return true;
  }

  _afterCombatStep(run, res) {
    if (res.victory) {
      this.bus.emit('sfx', { id: res.lootItem?.rarity === 'legendary' ? 'legendary' : 'treasure' });
      this.bus.emit('fx:burst', { color: '#f4c542', count: 26 });
      this.bus.emit('ui:floating', { text: `+${res.rewardGold}g`, tone: 'gold' });
      this._markDoorResolved(run);
      const unlocked = this.progressionSystem.evaluateAchievements(this.saveData, {
        run,
        flawlessBoss: Boolean(res.flawlessBoss)
      });
      this._emitAchievements(unlocked);
      return;
    }

    if (res.escaped) {
      this._markDoorResolved(run);
      return;
    }

    if (res.enemyResult) {
      if (res.enemyResult.damageTaken > 0) {
        this.bus.emit('fx:shake');
        this.bus.emit('sfx', { id: 'hit' });
      } else if (res.enemyResult.shieldBlocked) {
        this.bus.emit('sfx', { id: 'defend' });
        this._emitNotice('Shield Ward blocked the attack!', 'purple');
      }
      if (res.enemyResult.phoenixSaved) {
        this.bus.emit('sfx', { id: 'legendary' });
        this.bus.emit('fx:burst', { color: '#f97316', count: 30 });
        this._emitNotice('Phoenix Feather saved your life!', 'gold');
      }
      if (res.enemyResult.goldStolen > 0) {
        this._emitNotice(`Goblin stole ${res.enemyResult.goldStolen} run gold!`, 'danger');
      }
      if (res.enemyResult.defeated) {
        this._finalizeDeath(run);
      }
    }
  }

  // --- OUT-OF-COMBAT INVENTORY ---

  useInventoryItem(instanceId) {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || run.status !== 'active') return false;

    if (this.screen === GAME_STATES.COMBAT) {
      return this.combatUseItem(instanceId);
    }

    const entry = run.inventory.find((it) => it.instanceId === instanceId);
    if (!entry) return false;
    const def = getItemById(entry.id);
    if (!def || !def.usableOutOfCombat) {
      this._emitNotice('This item cannot be used right now.', 'warning');
      return false;
    }

    if (def.effect === 'heal_1') {
      if (run.health >= run.maxHealth) {
        this._emitNotice('Health is already full!', 'warning');
        return false;
      }
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      run.health = Math.min(run.maxHealth, run.health + 1);
      this._emitNotice('Restored +1 Heart!', 'heal');
    } else if (def.effect === 'heal_or_gold') {
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      if (run.health < run.maxHealth) {
        run.health += 1;
        this._emitNotice('Restored +1 Heart!', 'heal');
      } else {
        const g = this.economySystem.addRunGold(run, 15, this.saveData.upgrades, this.lootSystem, false);
        this._emitNotice(`Traded Hearthloaf for +${g}g!`, 'gold');
      }
    } else if (def.effect === 'grant_shield') {
      if (run.shieldActive) {
        this._emitNotice('Shield Ward is already active!', 'warning');
        return false;
      }
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      run.shieldActive = true;
      this._emitNotice('Shield Ward activated!', 'purple');
    } else if (def.effect === 'double_next_treasure') {
      if (run.doubleNextTreasure) {
        this._emitNotice('Bone Dice blessing is already active!', 'warning');
        return false;
      }
      this.lootSystem.consumeItemByInstanceId(run, instanceId);
      run.doubleNextTreasure = true;
      this._emitNotice('Next treasure gold will be DOUBLED!', 'gold');
    } else if (def.effect === 'cure_poison_heal') {
      this._emitNotice('Save the Antidote for a Cave Spider!', 'info');
      return false;
    } else {
      return false;
    }

    this.bus.emit('sfx', { id: 'potion' });
    this.persist();
    this._notifyState();
    return true;
  }

  // --- CONTINUE / CASH OUT / DEATH ---

  _markDoorResolved(run) {
    run.floorResolved = true;
    if (Array.isArray(run.doors)) {
      for (const d of run.doors) {
        d.resolved = true;
      }
    }
  }

  continueToElevator() {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || run.status !== 'active') return false;

    this._markDoorResolved(run);
    run.currentEvent = null;
    run.combat = null;
    run.merchant = null;
    this._setScreen(GAME_STATES.ELEVATOR);
    this.bus.emit('sfx', { id: 'click' });
    this.persist();
    this._notifyState();
    return true;
  }

  cashOut() {
    if (this.isLocked) return false;
    const run = this.getRun();
    if (!run || run.status !== 'active' || this.screen !== GAME_STATES.ELEVATOR) return false;
    if (run.floor < 1) {
      this._emitNotice('Descend at least one floor before cashing out.', 'warning');
      return false;
    }

    const res = this.economySystem.processCashOut(this.saveData, run);
    if (!res.ok) {
      this._emitNotice('Cash-out already completed.', 'warning');
      return false;
    }

    const unlocked = this.progressionSystem.evaluateAchievements(this.saveData, {
      run,
      cashedOutGold: res.transferred,
      didCashOut: true
    });
    this._emitAchievements(unlocked);

    this.saveData.lastSummary = {
      type: 'cash_out',
      floorReached: run.floor,
      goldEarnedTotal: run.goldEarnedTotal,
      goldBanked: res.transferred,
      goldLost: 0,
      monstersDefeated: run.monstersDefeated,
      bossesDefeated: run.bossesDefeated,
      relicsFound: [...run.relicsFound],
      newAchievements: [...run.newAchievements],
      bankedGoldAfter: this.saveData.profile.bankedGold
    };

    this.saveData.activeRun = null;
    this._setScreen(GAME_STATES.SUMMARY, { syncRun: false });
    this.bus.emit('sfx', { id: 'cashout' });
    this.bus.emit('fx:burst', { color: '#f4c542', count: 36 });
    this.persist();
    this._lockBriefly(300);
    return true;
  }

  _finalizeDeath(run) {
    const res = this.economySystem.processDeath(this.saveData, run);
    if (!res.ok) return;

    const unlocked = this.progressionSystem.evaluateAchievements(this.saveData, { run });
    this._emitAchievements(unlocked);

    this.saveData.lastSummary = {
      type: 'death',
      floorReached: run.floor,
      goldEarnedTotal: run.goldEarnedTotal,
      goldBanked: 0,
      goldLost: res.lostGold,
      monstersDefeated: run.monstersDefeated,
      bossesDefeated: run.bossesDefeated,
      relicsFound: [...run.relicsFound],
      newAchievements: [...run.newAchievements],
      bankedGoldAfter: this.saveData.profile.bankedGold
    };

    this.saveData.activeRun = null;
    this._setScreen(GAME_STATES.SUMMARY, { syncRun: false });
    this.bus.emit('sfx', { id: 'death' });
    this.bus.emit('fx:shake');
    this.persist();
    this._notifyState();
  }

  // --- PERMANENT PROGRESSION & SETTINGS ---

  purchaseUpgrade(upgradeId) {
    if (this.isLocked) return false;
    const res = this.progressionSystem.purchaseUpgrade(this.saveData, upgradeId);
    if (!res.ok) {
      this._emitNotice(res.reason || 'Purchase failed.', 'warning');
      this.bus.emit('sfx', { id: 'error' });
      return false;
    }

    this.bus.emit('sfx', { id: 'cashout' });
    this.bus.emit('fx:burst', { color: '#f4c542', count: 16 });
    this._emitNotice(`${res.upgrade.name} upgraded to Lv.${res.newLevel}!`, 'gold');
    this.persist();
    this._notifyState();
    return true;
  }

  selectElevatorSkin(skinId) {
    const res = this.progressionSystem.selectSkin(this.saveData, skinId);
    if (!res.ok) {
      this._emitNotice(res.reason || 'Unlock via achievement.', 'warning');
      return false;
    }
    this.bus.emit('sfx', { id: 'click' });
    this.persist();
    this._notifyState();
    return true;
  }

  updateSettings(patch = {}) {
    if (typeof patch.musicVolume === 'number') {
      this.saveData.settings.musicVolume = Math.max(0, Math.min(1, patch.musicVolume));
    }
    if (typeof patch.soundVolume === 'number') {
      this.saveData.settings.soundVolume = Math.max(0, Math.min(1, patch.soundVolume));
    }
    this.persist();
    this.bus.emit('settings:changed', this.saveData.settings);
    this._notifyState();
  }

  resetAllProgress() {
    this.saveData = this.saveManager.reset();
    this.screen = GAME_STATES.MENU;
    this.isLocked = false;
    this.isDescending = false;
    this.revealingDoorId = null;
    this._emitNotice('All saved progress has been reset.', 'info');
    this._notifyState();
  }
}
