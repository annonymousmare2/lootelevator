/**
 * Reusable modal dialogs: Inventory, Settings, How To Play, and Confirmations.
 */

import { getItemById } from '../../data/items.js';
import { RARITY_META } from '../../utils/balance.js';
import { getItemSvg } from '../sprites.js';

export function showInventoryModal(root, snapshot, { onUseItem, onClose, combatMode = false }) {
  const { run } = snapshot;
  if (!run) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const itemsHtml =
    run.inventory.length === 0
      ? '<p class="empty-msg">Your pack is empty. Open doors to gather potions, keys, and relics.</p>'
      : run.inventory
          .map((entry) => {
            const def = getItemById(entry.id);
            if (!def) return '';
            const meta = RARITY_META[def.rarity] || RARITY_META.common;
            const canUse = combatMode ? Boolean(def.usableInCombat) : Boolean(def.usableOutOfCombat);
            return `
              <div class="inv-card" style="border-color:${meta.color}">
                <div class="inv-icon" style="background:${meta.bg}">${getItemSvg(def.icon)}</div>
                <div class="inv-info">
                  <div class="inv-name" style="color:${meta.color}">${def.name}</div>
                  <div class="inv-desc">${def.description}</div>
                  <span class="inv-tag">${meta.label} • ${def.type === 'relic' ? 'Passive Relic' : def.shortEffect}</span>
                </div>
                ${
                  canUse
                    ? `<button type="button" class="btn btn-sm btn-gold" data-use="${entry.instanceId}">Use</button>`
                    : `<span class="inv-passive">${def.type === 'relic' ? 'Active' : def.type === 'key' ? 'Key' : 'In Fight'}</span>`
                }
              </div>
            `;
          })
          .join('');

  backdrop.innerHTML = `
    <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Inventory">
      <div class="modal-header">
        <h2>${combatMode ? 'Use Battle Item' : 'Inventory & Relics'}</h2>
        <button type="button" class="btn-close" data-close aria-label="Close">✕</button>
      </div>
      <div class="modal-body inv-list">${itemsHtml}</div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-close>Close</button>
      </div>
    </div>
  `;

  const close = () => {
    backdrop.remove();
    onClose?.();
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', close));
  backdrop.querySelectorAll('[data-use]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-use');
      close();
      onUseItem?.(id);
    });
  });

  root.innerHTML = '';
  root.appendChild(backdrop);
}

export function showSettingsModal(root, settings, { onUpdate, onTestSfx, onReset, onClose }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const musicPct = Math.round((settings.musicVolume ?? 0.55) * 100);
  const sfxPct = Math.round((settings.soundVolume ?? 0.8) * 100);

  backdrop.innerHTML = `
    <div class="modal-panel" role="dialog" aria-modal="true" aria-label="Settings">
      <div class="modal-header">
        <h2>Settings</h2>
        <button type="button" class="btn-close" data-close aria-label="Close">✕</button>
      </div>
      <div class="modal-body settings-body">
        <label class="slider-row">
          <div class="slider-label"><span>Music Volume</span><strong data-music-val>${musicPct}%</strong></div>
          <input type="range" min="0" max="100" value="${musicPct}" data-music />
        </label>
        <label class="slider-row">
          <div class="slider-label"><span>SFX Volume</span><strong data-sfx-val>${sfxPct}%</strong></div>
          <input type="range" min="0" max="100" value="${sfxPct}" data-sfx />
        </label>
        <button type="button" class="btn btn-secondary" data-test>Test Sound Effect</button>
        <hr class="divider" />
        <div class="danger-zone">
          <p class="muted-text">Progress auto-saves locally on this device. Reset clears all banked gold, upgrades, and achievements.</p>
          <button type="button" class="btn btn-danger-outline" data-reset>Reset All Progress</button>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" data-close>Done</button>
      </div>
    </div>
  `;

  const close = () => {
    backdrop.remove();
    onClose?.();
  };

  const musicInput = backdrop.querySelector('[data-music]');
  const sfxInput = backdrop.querySelector('[data-sfx]');
  const musicVal = backdrop.querySelector('[data-music-val]');
  const sfxVal = backdrop.querySelector('[data-sfx-val]');

  musicInput?.addEventListener('input', () => {
    const v = Number(musicInput.value);
    musicVal.textContent = `${v}%`;
    onUpdate?.({ musicVolume: v / 100 });
  });
  sfxInput?.addEventListener('input', () => {
    const v = Number(sfxInput.value);
    sfxVal.textContent = `${v}%`;
    onUpdate?.({ soundVolume: v / 100 });
  });

  backdrop.querySelector('[data-test]')?.addEventListener('click', () => onTestSfx?.());
  backdrop.querySelector('[data-reset]')?.addEventListener('click', () => {
    showConfirmModal(root, {
      title: 'Reset All Progress?',
      message: 'This permanently erases banked gold, upgrades, relics, achievements, and any active run.',
      confirmLabel: 'Erase Everything',
      danger: true,
      onConfirm: () => {
        onReset?.();
      }
    });
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', close));

  root.innerHTML = '';
  root.appendChild(backdrop);
}

export function showConfirmModal(
  root,
  { title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false, onConfirm, onCancel }
) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  backdrop.innerHTML = `
    <div class="modal-panel modal-compact" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="modal-header">
        <h2>${title}</h2>
      </div>
      <div class="modal-body">
        <p class="modal-text">${message}</p>
      </div>
      <div class="modal-footer modal-footer-row">
        <button type="button" class="btn btn-secondary" data-cancel>${cancelLabel}</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-gold'}" data-confirm>${confirmLabel}</button>
      </div>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.querySelector('[data-cancel]')?.addEventListener('click', () => {
    close();
    onCancel?.();
  });
  backdrop.querySelector('[data-confirm]')?.addEventListener('click', () => {
    close();
    onConfirm?.();
  });
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      close();
      onCancel?.();
    }
  });

  root.innerHTML = '';
  root.appendChild(backdrop);
}

export function showHowToPlayModal(root) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  backdrop.innerHTML = `
    <div class="modal-panel" role="dialog" aria-modal="true" aria-label="How to Play">
      <div class="modal-header">
        <h2>How to Play</h2>
        <button type="button" class="btn-close" data-close aria-label="Close">✕</button>
      </div>
      <div class="modal-body guide-body">
        <p><strong>1. Descend & Choose:</strong> Each normal floor reveals <strong>three mysterious doors</strong>. Clues hint at risk, but never guarantee what hides inside.</p>
        <p><strong>2. Six Room Types:</strong> Treasure, Monsters, Merchants, Traps, Mystery Shrines, and <strong>Guardian Bosses</strong> every 10th floor.</p>
        <p><strong>3. Turn-Based Combat:</strong> Choose <strong>Attack</strong>, <strong>Defend</strong> (cuts incoming damage), or <strong>Use Item</strong>. Watch enemy intent telegraphs!</p>
        <p><strong>4. Risk vs Reward:</strong> <strong>Run Gold</strong> is lost if you die. <strong>Cash Out</strong> in the elevator to transfer it into permanent <strong>Banked Gold</strong>.</p>
        <p><strong>5. Grow Stronger:</strong> Spend Banked Gold on permanent upgrades, unlock elevator skins via achievements, and discover all 20 items.</p>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-gold" data-close>Got It</button>
      </div>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', close));
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  root.innerHTML = '';
  root.appendChild(backdrop);
}
