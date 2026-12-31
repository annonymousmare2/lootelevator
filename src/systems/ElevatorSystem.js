/**
 * Elevator progression logic: floors, stages, and boss milestone checks.
 */

import { GAME_CONFIG } from '../utils/balance.js';
import { getStageForFloor } from '../data/floors.js';

export class ElevatorSystem {
  isBossFloor(floor) {
    const f = Math.max(1, Math.floor(floor));
    return f > 0 && f % GAME_CONFIG.bossInterval === 0;
  }

  isNextFloorBoss(currentFloor) {
    return this.isBossFloor((currentFloor || 0) + 1);
  }

  getStage(floor) {
    return getStageForFloor(Math.max(1, floor || 1));
  }

  advanceFloor(run) {
    run.floor = Math.max(0, run.floor) + 1;
    run.doors = [];
    run.selectedDoorId = null;
    run.currentEvent = null;
    run.combat = null;
    run.merchant = null;
    run.shrine = null;
    run.floorResolved = false;

    const stage = this.getStage(run.floor);
    const isBoss = this.isBossFloor(run.floor);

    return {
      floor: run.floor,
      stage,
      isBoss
    };
  }
}
