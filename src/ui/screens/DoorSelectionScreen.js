/**
 * Door Selection screen: shows 3 mysterious doors (or 1 Guardian Gate on boss floors).
 * Reveals ONLY the selected door; unselected doors fade out.
 */

import { getDoorSvg } from '../sprites.js';

export function renderDoorSelectionScreen(snapshot, handlers) {
  const { run, stage, revealingDoorId, isLocked } = snapshot;
  const doors = run.doors || [];
  const isBossFloor = doors.length === 1 && doors[0].isBoss;

  const el = document.createElement('section');
  el.className = 'screen doors-screen';

  const doorCards = doors
    .map((door) => {
      const isRevealing = revealingDoorId === door.id;
      const isFaded = Boolean(revealingDoorId && revealingDoorId !== door.id);
      const riskClass = `risk-${door.riskLevel}`;
      return `
        <button
          type="button"
          class="door-card door-${door.visualType} ${isRevealing ? 'door-selected' : ''} ${isFaded ? 'door-faded' : ''}"
          data-door="${door.id}"
          ${isLocked || revealingDoorId ? 'disabled' : ''}
        >
          <div class="door-frame">
            ${getDoorSvg(door.visualType, isRevealing)}
          </div>
          <div class="door-meta">
            <span class="door-title">${door.label}</span>
            <span class="door-risk ${riskClass}">${door.riskLabel}</span>
          </div>
          <p class="door-clue">${door.clue}</p>
          ${
            door.modifier?.label
              ? `<span class="door-mod">${door.modifier.label}</span>`
              : ''
          }
          <span class="door-cta">${isRevealing ? 'Opening...' : isBossFloor ? 'Face Guardian' : 'Open Door'}</span>
        </button>
      `;
    })
    .join('');

  el.innerHTML = `
    <div class="screen-heading">
      <span class="stage-pill">FLOOR ${run.floor} • ${stage.name.toUpperCase()}</span>
      <h2>${isBossFloor ? 'Milestone Boss Chamber' : 'Choose One Door'}</h2>
      <p>${
        isBossFloor
          ? 'The elevator locks into place. Only the Guardian Gate stands before you.'
          : 'Clues hint at risk—never certainty. Unchosen doors vanish forever.'
      }</p>
    </div>

    <div class="doors-grid ${isBossFloor ? 'doors-single' : ''}">
      ${doorCards}
    </div>
  `;

  el.querySelectorAll('[data-door]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-door');
      handlers.onSelectDoor(id);
    });
  });

  return el;
}
