/**
 * Collection / Codex screen showing all 20 loot items, achievements, and lifetime stats.
 */

import { ITEM_LIST } from '../../data/items.js';
import { ACHIEVEMENTS } from '../../data/achievements.js';
import { RARITY_META } from '../../utils/balance.js';
import { getItemSvg } from '../sprites.js';
import { formatGold } from '../../utils/validation.js';

export function renderCollectionScreen(snapshot, handlers) {
  const { saveData } = snapshot;
  const { profile, discoveredRelics, achievements } = saveData;

  const el = document.createElement('section');
  el.className = 'screen collection-screen';

  const itemsHtml = ITEM_LIST.map((item) => {
    const found = discoveredRelics.includes(item.id);
    const meta = RARITY_META[item.rarity] || RARITY_META.common;
    return `
      <div class="codex-item ${found ? '' : 'codex-locked'}" style="border-color:${found ? meta.color : '#2f2740'}">
        <div class="codex-icon" style="background:${found ? meta.bg : 'rgba(255,255,255,0.03)'}">${getItemSvg(item.icon)}</div>
        <div class="codex-info">
          <div class="codex-name" style="color:${found ? meta.color : '#6b7280'}">${found ? item.name : 'Undiscovered'}</div>
          <div class="codex-desc">${found ? item.description : `${meta.label} item hidden in the tower.`}</div>
        </div>
      </div>
    `;
  }).join('');

  const achHtml = ACHIEVEMENTS.map((ach) => {
    const unlocked = achievements.includes(ach.id);
    return `
      <div class="ach-card ${unlocked ? 'ach-unlocked' : 'ach-locked'}">
        <div class="ach-icon">${getItemSvg(ach.icon)}</div>
        <div class="ach-body">
          <div class="ach-name">${ach.name}</div>
          <div class="ach-desc">${ach.description}</div>
        </div>
        <span class="ach-badge">${unlocked ? 'DONE' : 'LOCK'}</span>
      </div>
    `;
  }).join('');

  el.innerHTML = `
    <div class="sub-header">
      <button type="button" class="btn btn-sm btn-secondary" data-back>← Back</button>
      <h2>Codex & Feats</h2>
      <span class="pill-count">${discoveredRelics.length}/${ITEM_LIST.length}</span>
    </div>

    <div class="scroll-section">
      <div class="stats-grid">
        <div class="stat-box"><small>Best Floor</small><strong>FL ${profile.bestFloor}</strong></div>
        <div class="stat-box"><small>Total Runs</small><strong>${profile.totalRuns}</strong></div>
        <div class="stat-box"><small>Monsters</small><strong>${profile.totalMonstersDefeated}</strong></div>
        <div class="stat-box"><small>Gold Banked</small><strong>${formatGold(profile.totalGoldBanked)}</strong></div>
      </div>

      <h3 class="section-label">Achievements (${achievements.length}/${ACHIEVEMENTS.length})</h3>
      <div class="ach-list">${achHtml}</div>

      <h3 class="section-label">Relics & Loot (${discoveredRelics.length}/${ITEM_LIST.length})</h3>
      <div class="codex-list">${itemsHtml}</div>
    </div>
  `;

  el.querySelector('[data-back]')?.addEventListener('click', () => handlers.onBack());

  return el;
}
