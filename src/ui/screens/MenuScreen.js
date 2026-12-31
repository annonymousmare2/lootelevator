/**
 * Main Menu screen with animated elevator shaft, stats, and Continue Run support.
 */

import { ELEVATOR_SKINS } from '../../utils/balance.js';
import { getCoinSvg, getElevatorSvg } from '../sprites.js';
import { formatGold } from '../../utils/validation.js';

export function renderMenuScreen(snapshot, handlers) {
  const { saveData } = snapshot;
  const { profile, activeRun } = saveData;
  const skin = ELEVATOR_SKINS.find((s) => s.id === saveData.selectedSkin) || ELEVATOR_SKINS[0];
  const hasRun = Boolean(activeRun && activeRun.status === 'active');

  const el = document.createElement('section');
  el.className = 'screen menu-screen';

  el.innerHTML = `
    <div class="menu-top-bar">
      <div class="pill-stat" aria-label="Banked gold">
        ${getCoinSvg()}
        <span>${formatGold(profile.bankedGold)}</span>
        <small>BANK</small>
      </div>
      <div class="pill-stat" aria-label="Best floor">
        <span>FL ${profile.bestFloor}</span>
        <small>BEST</small>
      </div>
    </div>

    <div class="menu-hero">
      <div class="shaft-glow"></div>
      <div class="menu-elevator-wrap float-slow">
        ${getElevatorSvg(skin)}
      </div>
      <h1 class="game-title">
        <span class="title-loot">LOOT</span>
        <span class="title-elevator">ELEVATOR</span>
      </h1>
      <p class="game-tagline">Three doors. One gamble. How deep dare you go?</p>
    </div>

    <div class="menu-actions">
      ${
        hasRun
          ? `
            <button type="button" class="btn btn-gold btn-lg" data-action="resume">
              Continue Run (FL ${activeRun.floor || 0} • ${formatGold(activeRun.runGold)}g)
            </button>
            <button type="button" class="btn btn-secondary" data-action="new-run">Start New Run</button>
          `
          : `<button type="button" class="btn btn-gold btn-lg" data-action="play">Descend Into the Tower</button>`
      }
      <div class="menu-grid">
        <button type="button" class="btn btn-panel" data-action="shop">Upgrades</button>
        <button type="button" class="btn btn-panel" data-action="collection">Codex</button>
        <button type="button" class="btn btn-panel" data-action="guide">Guide</button>
        <button type="button" class="btn btn-panel" data-action="settings">Settings</button>
      </div>
    </div>

    <footer class="menu-footer">
      <span>v1.0 • Offline Ready • ${saveData.achievements.length}/10 Achievements • ${saveData.discoveredRelics.length}/20 Relics</span>
    </footer>
  `;

  el.querySelector('[data-action="play"]')?.addEventListener('click', () => handlers.onStartRun());
  el.querySelector('[data-action="resume"]')?.addEventListener('click', () => handlers.onResumeRun());
  el.querySelector('[data-action="new-run"]')?.addEventListener('click', () => handlers.onAbandonAndStart());
  el.querySelector('[data-action="shop"]')?.addEventListener('click', () => handlers.onOpenShop());
  el.querySelector('[data-action="collection"]')?.addEventListener('click', () => handlers.onOpenCollection());
  el.querySelector('[data-action="guide"]')?.addEventListener('click', () => handlers.onOpenGuide());
  el.querySelector('[data-action="settings"]')?.addEventListener('click', () => handlers.onOpenSettings());

  return el;
}
