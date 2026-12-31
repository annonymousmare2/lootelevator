/**
 * Door generation system using auto-normalized weighted event selection,
 * recent-event dampening, imperfect visual clues, and milestone boss overrides.
 */

import { GAME_CONFIG } from '../utils/balance.js';
import { getStageForFloor } from '../data/floors.js';
import { BOSS_DOOR, DOOR_MODIFIERS, DOOR_TYPES } from '../data/doors.js';
import { generateId } from '../utils/random.js';

export class DoorSystem {
  constructor(elevatorSystem, lootSystem) {
    this.elevatorSystem = elevatorSystem;
    this.lootSystem = lootSystem;
  }

  generateDoorsForFloor(run, rng, upgrades = {}) {
    const floor = Math.max(1, run.floor);

    // Boss milestone overrides normal door generation completely
    if (this.elevatorSystem.isBossFloor(floor)) {
      return [
        {
          id: generateId('door'),
          index: 0,
          visualType: BOSS_DOOR.id,
          label: BOSS_DOOR.label,
          riskLabel: BOSS_DOOR.riskLabel,
          riskLevel: BOSS_DOOR.riskLevel,
          clue: BOSS_DOOR.clues[0],
          modifier: { id: 'boss', label: 'Milestone Floor', rewardMult: 3.0, hint: 'Defeat the Guardian to claim a massive hoard.' },
          hiddenEvent: 'boss',
          rewardMultiplier: 3.0,
          revealed: false,
          resolved: false,
          isBoss: true
        }
      ];
    }

    const stage = getStageForFloor(floor);
    const passiveStats = this.lootSystem.getPassiveStats(run, upgrades);
    const recent = Array.isArray(run.recentEvents) ? run.recentEvents : [];

    const doors = [];
    for (let i = 0; i < GAME_CONFIG.doorsPerFloor; i += 1) {
      const hiddenEvent = this._pickNormalEvent(rng, stage, passiveStats, recent, floor);
      const visualType = this._pickDoorAppearance(rng, hiddenEvent);
      const visualDef = DOOR_TYPES[visualType];
      const modifier = rng.chance(0.32) ? rng.pick(DOOR_MODIFIERS.slice(1)) : DOOR_MODIFIERS[0];
      const clue = rng.pick(visualDef.clues);

      doors.push({
        id: generateId('door'),
        index: i,
        visualType,
        label: visualDef.label,
        riskLabel: visualDef.riskLabel,
        riskLevel: visualDef.riskLevel,
        clue,
        modifier,
        hiddenEvent,
        rewardMultiplier: Number((visualDef.rewardMultiplier * modifier.rewardMult).toFixed(2)),
        revealed: false,
        resolved: false,
        isBoss: false
      });
    }

    return doors;
  }

  _pickNormalEvent(rng, stage, passiveStats, recentEvents, floor) {
    const base = GAME_CONFIG.events;
    const adj = stage.weightAdjust || {};

    // First floor is welcoming: keep merchant/shrine slightly lower, treasure slightly higher
    const f1Bonus = floor === 1 ? { treasure: 6, monster: -4, trap: -4, merchant: -2, shrine: 0 } : {};

    const weights = Object.keys(base).map((eventKey) => {
      let w = base[eventKey] + (adj[eventKey] || 0) + (f1Bonus[eventKey] || 0);
      if (eventKey === 'treasure') {
        w += passiveStats.treasureWeight || 0;
      }

      // Lightweight dampener to reduce excessive repetition across recent floors
      const recentCount = recentEvents.filter((e) => e === eventKey).length;
      if (recentCount >= 2) {
        w *= 0.6;
      } else if (recentCount === 1) {
        w *= 0.85;
      }

      return { value: eventKey, weight: Math.max(2, w) };
    });

    // Normalized automatically by rng.weightedPick (weights do NOT need to sum to 100)
    return rng.weightedPick(weights) || 'treasure';
  }

  _pickDoorAppearance(rng, hiddenEvent) {
    const doorKeys = Object.keys(DOOR_TYPES);
    const entries = doorKeys.map((key) => ({
      value: key,
      weight: DOOR_TYPES[key].appearanceForEvent[hiddenEvent] ?? 0.33
    }));
    return rng.weightedPick(entries) || 'wooden';
  }
}
