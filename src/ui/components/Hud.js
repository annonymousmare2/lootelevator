/**
 * Persistent top HUD displayed during active runs (floor, hearts, run gold, statuses, bag).
 */

import { getCoinSvg, getHeartSvg, getItemSvg } from '../sprites.js';
import { formatGold } from '../../utils/validation.js';

export function renderHud(snapshot, { onOpenInventory, onMenu } = {}) {
  const { run, stage } = snapshot;
  if (!run) return null;

  const hud = document.createElement('header');
  hud.className = 'hud';

  const hearts = [];
  for (let i = 0; i < run.maxHealth; i += 1) {
    hearts.push(getHeartSvg(i < run.health));
  }

  const badges = [];
  if (run.shieldActive) badges.push('<span class="status-pill status-ward" title="Blocks next hit">WARD</span>');
  if (run.doubleNextTreasure) badges.push('<span class="status-pill status-gold" title="2x next chest">2x LOOT</span>');
  if (run.escapeTickets > 0) badges.push(`<span class="status-pill status-ticket" title="Escape Tickets">ESC:${run.escapeTickets}</span>`);
  if (run.combat?.playerPoisoned > 0) badges.push('<span class="status-pill status-poison">VENOM</span>');

  hud.innerHTML = `
    <div class="hud-top">
      <div class="hud-floor">
        <span class="hud-floor-num">${run.floor === 0 ? 'SURFACE' : `FL ${run.floor}`}</span>
        <span class="hud-stage">${run.floor === 0 ? 'Tower Entrance' : stage.name}</span>
      </div>
      <div class="hud-gold" aria-label="Run gold">
        ${getCoinSvg()}
        <span>${formatGold(run.runGold)}</span>
      </div>
      <div class="hud-actions">
        <button class="hud-icon-btn" type="button" data-action="bag" aria-label="Open inventory">
          ${getItemSvg('coin_pouch')}
          <span class="hud-badge">${run.inventory.length}</span>
        </button>
        <button class="hud-icon-btn hud-menu-btn" type="button" data-action="menu" aria-label="Main menu">☰</button>
      </div>
    </div>
    <div class="hud-bottom">
      <div class="hud-hearts" aria-label="Health ${run.health} of ${run.maxHealth}">
        ${hearts.join('')}
      </div>
      <div class="hud-statuses">${badges.join('')}</div>
    </div>
  `;

  hud.querySelector('[data-action="bag"]')?.addEventListener('click', () => onOpenInventory?.());
  hud.querySelector('[data-action="menu"]')?.addEventListener('click', () => onMenu?.());

  return hud;
}
