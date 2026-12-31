/**
 * End-of-Run Summary screen (Cash-Out triumph or Death loss breakdown).
 */

import { getAchievementById } from '../../data/achievements.js';
import { getCoinSvg, getHeartSvg, getItemSvg } from '../sprites.js';
import { formatGold } from '../../utils/validation.js';

export function renderSummaryScreen(snapshot, handlers) {
  const { saveData } = snapshot;
  const sum = saveData.lastSummary;
  if (!sum) {
    return document.createElement('div');
  }

  const isWin = sum.type === 'cash_out';
  const el = document.createElement('section');
  el.className = `screen summary-screen ${isWin ? 'summary-win' : 'summary-loss'}`;

  const achHtml =
    sum.newAchievements && sum.newAchievements.length > 0
      ? `
        <div class="summary-ach">
          <h4>New Achievements</h4>
          <div class="ach-chips">
            ${sum.newAchievements
              .map((id) => {
                const a = getAchievementById(id);
                return a ? `<span class="reward-chip chip-gold">${getItemSvg(a.icon)} ${a.name}</span>` : '';
              })
              .join('')}
          </div>
        </div>
      `
      : '';

  el.innerHTML = `
    <div class="summary-card">
      <div class="summary-emblem">${isWin ? getCoinSvg() : getHeartSvg(false)}</div>
      <span class="event-kicker">${isWin ? 'SAFE RETURN' : 'CLAIMED BY THE TOWER'}</span>
      <h2 class="summary-title">${isWin ? 'Loot Banked!' : 'Run Ended'}</h2>
      <p class="summary-sub">${
        isWin
          ? 'The iron cage rises into daylight. Your gold is secured permanently.'
          : 'Your unbanked run gold is lost to the dark. Your permanent bank and upgrades remain untouched.'
      }</p>

      <div class="summary-grid">
        <div class="summary-stat">
          <span>Highest Floor</span>
          <strong>Floor ${sum.floorReached}</strong>
        </div>
        <div class="summary-stat">
          <span>${isWin ? 'Gold Banked' : 'Run Gold Lost'}</span>
          <strong class="${isWin ? 'text-gold' : 'text-danger'}">
            ${isWin ? `+${formatGold(sum.goldBanked)}` : `-${formatGold(sum.goldLost)}`}g
          </strong>
        </div>
        <div class="summary-stat">
          <span>Permanent Bank</span>
          <strong class="text-gold">${formatGold(saveData.profile.bankedGold)}g</strong>
        </div>
        <div class="summary-stat">
          <span>Monsters Slain</span>
          <strong>${sum.monstersDefeated}</strong>
        </div>
        <div class="summary-stat">
          <span>Bosses Defeated</span>
          <strong>${sum.bossesDefeated}</strong>
        </div>
        <div class="summary-stat">
          <span>Items Found</span>
          <strong>${sum.relicsFound.length}</strong>
        </div>
      </div>

      ${achHtml}
    </div>

    <div class="bottom-actions">
      <button type="button" class="btn btn-gold btn-lg" data-retry>Descend Again</button>
      <div class="menu-grid">
        <button type="button" class="btn btn-panel" data-shop>Spend Gold</button>
        <button type="button" class="btn btn-panel" data-menu>Main Menu</button>
      </div>
    </div>
  `;

  el.querySelector('[data-retry]')?.addEventListener('click', () => handlers.onRetry());
  el.querySelector('[data-shop]')?.addEventListener('click', () => handlers.onShop());
  el.querySelector('[data-menu]')?.addEventListener('click', () => handlers.onMenu());

  return el;
}
