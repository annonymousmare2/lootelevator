/**
 * Elevator screen: displays current depth, descent animation, next boss alert,
 * and Descend / Cash Out choices.
 */

import { ELEVATOR_SKINS } from '../../utils/balance.js';
import { getCoinSvg, getElevatorSvg } from '../sprites.js';
import { formatGold } from '../../utils/validation.js';

export function renderElevatorScreen(snapshot, handlers) {
  const { run, stage, saveData, isDescending, isNextBoss, isLocked } = snapshot;
  const skin = ELEVATOR_SKINS.find((s) => s.id === saveData.selectedSkin) || ELEVATOR_SKINS[0];
  const nextFloor = (run.floor || 0) + 1;
  const canCashOut = run.floor >= 1;

  const el = document.createElement('section');
  el.className = 'screen elevator-screen';

  el.innerHTML = `
    <div class="elevator-card ${isDescending ? 'is-descending' : ''}">
      <div class="stage-banner">
        <span class="stage-pill">${run.floor === 0 ? 'SURFACE' : `FLOOR ${run.floor}`}</span>
        <h2 class="stage-name">${run.floor === 0 ? 'Ready to Descend' : stage.name}</h2>
        <p class="stage-desc">${
          isDescending
            ? `Descending chains groan toward Floor ${nextFloor}...`
            : run.floor === 0
              ? 'Enter the iron cage. Unbanked gold is yours only if you return alive.'
              : stage.description
        }</p>
      </div>

      ${isNextBoss && !isDescending ? `<div class="boss-warning">⚠ FLOOR ${nextFloor} — GUARDIAN BOSS AHEAD</div>` : ''}

      <div class="shaft-stage">
        <div class="shaft-chains ${isDescending ? 'chains-moving' : ''}"></div>
        <div class="elevator-cab ${isDescending ? 'cab-drop' : 'float-slow'}">
          ${getElevatorSvg(skin)}
        </div>
      </div>

      <div class="elevator-stats">
        <div class="mini-stat">
          <span class="mini-label">Banked</span>
          <span class="mini-val">${getCoinSvg()} ${formatGold(saveData.profile.bankedGold)}</span>
        </div>
        <div class="mini-stat highlight-gold">
          <span class="mini-label">At Risk</span>
          <span class="mini-val">${getCoinSvg()} ${formatGold(run.runGold)}</span>
        </div>
        <div class="mini-stat">
          <span class="mini-label">Slain</span>
          <span class="mini-val">${run.monstersDefeated}</span>
        </div>
      </div>
    </div>

    <div class="bottom-actions">
      <button type="button" class="btn btn-gold btn-lg" data-action="descend" ${isLocked ? 'disabled' : ''}>
        ${isDescending ? 'Descending...' : `Descend to Floor ${nextFloor}${isNextBoss ? ' (BOSS)' : ''}`}
      </button>
      ${
        canCashOut
          ? `<button type="button" class="btn btn-cashout" data-action="cashout" ${isLocked ? 'disabled' : ''}>
              Cash Out & Bank ${formatGold(run.runGold)} Gold
            </button>`
          : `<button type="button" class="btn btn-secondary" data-action="menu" ${isLocked ? 'disabled' : ''}>Back to Menu</button>`
      }
    </div>
  `;

  el.querySelector('[data-action="descend"]')?.addEventListener('click', () => handlers.onDescend());
  el.querySelector('[data-action="cashout"]')?.addEventListener('click', () => handlers.onCashOut());
  el.querySelector('[data-action="menu"]')?.addEventListener('click', () => handlers.onMenu());

  return el;
}
