/**
 * Surface Upgrade Shop & Unlockable Elevator Skins screen.
 */

import { UPGRADES, getUpgradeCost } from '../../data/upgrades.js';
import { ELEVATOR_SKINS } from '../../utils/balance.js';
import { getCoinSvg, getElevatorSvg, getItemSvg } from '../sprites.js';
import { formatGold } from '../../utils/validation.js';

export function renderShopScreen(snapshot, handlers) {
  const { saveData } = snapshot;
  const { profile, upgrades, achievements, selectedSkin } = saveData;

  const el = document.createElement('section');
  el.className = 'screen shop-screen';

  const upgradesHtml = UPGRADES.map((up) => {
    const level = upgrades[up.id] || 0;
    const isMax = level >= up.maxLevel;
    const cost = getUpgradeCost(up.id, level);
    const canAfford = cost !== null && profile.bankedGold >= cost;
    const pips = Array.from({ length: up.maxLevel }, (_, idx) => `<span class="lvl-pip ${idx < level ? 'pip-on' : ''}"></span>`).join('');
    const nextLabel = isMax ? 'MAX LEVEL' : up.levelLabels[level];

    return `
      <div class="upgrade-card ${isMax ? 'upgrade-max' : ''}">
        <div class="upgrade-icon">${getItemSvg(up.icon)}</div>
        <div class="upgrade-body">
          <div class="upgrade-top">
            <h3>${up.name}</h3>
            <div class="lvl-pips" aria-label="Level ${level} of ${up.maxLevel}">${pips}</div>
          </div>
          <p class="upgrade-desc">${up.description}</p>
          <span class="upgrade-next">${isMax ? up.levelLabels[up.maxLevel - 1] : `Next: ${nextLabel}`}</span>
        </div>
        <button
          type="button"
          class="btn btn-sm ${isMax ? 'btn-secondary' : canAfford ? 'btn-gold' : 'btn-secondary'}"
          data-upgrade="${up.id}"
          ${isMax || !canAfford ? 'disabled' : ''}
        >
          ${isMax ? 'MAX' : `${getCoinSvg()} ${formatGold(cost)}`}
        </button>
      </div>
    `;
  }).join('');

  const skinsHtml = ELEVATOR_SKINS.map((skin) => {
    const unlocked = skin.unlockedBy === 'default' || achievements.includes(skin.achievementId);
    const active = selectedSkin === skin.id;
    return `
      <button
        type="button"
        class="skin-card ${active ? 'skin-active' : ''} ${!unlocked ? 'skin-locked' : ''}"
        data-skin="${skin.id}"
        ${!unlocked ? 'disabled' : ''}
      >
        <div class="skin-preview">${getElevatorSvg(skin)}</div>
        <div class="skin-name">${skin.name}</div>
        <div class="skin-status">${active ? 'Equipped' : unlocked ? 'Equip' : 'Locked'}</div>
      </button>
    `;
  }).join('');

  el.innerHTML = `
    <div class="sub-header">
      <button type="button" class="btn btn-sm btn-secondary" data-back>← Back</button>
      <h2>Surface Shop</h2>
      <div class="pill-stat">${getCoinSvg()} <span>${formatGold(profile.bankedGold)}</span></div>
    </div>

    <div class="scroll-section">
      <h3 class="section-label">Permanent Upgrades</h3>
      <div class="upgrades-list">${upgradesHtml}</div>

      <h3 class="section-label">Elevator Skins (Unlock via Achievements)</h3>
      <div class="skins-grid">${skinsHtml}</div>
    </div>
  `;

  el.querySelector('[data-back]')?.addEventListener('click', () => handlers.onBack());
  el.querySelectorAll('[data-upgrade]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onBuyUpgrade(btn.getAttribute('data-upgrade')));
  });
  el.querySelectorAll('[data-skin]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onSelectSkin(btn.getAttribute('data-skin')));
  });

  return el;
}
