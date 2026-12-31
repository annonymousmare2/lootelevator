/**
 * Turn-based Combat screen for normal monsters and milestone Guardian Bosses.
 * Supports Attack, Defend, Use Item, and Escape Ticket.
 */

import { getEnemySvg, getItemSvg, getPlayerSvg } from '../sprites.js';
import { RARITY_META } from '../../utils/balance.js';
import { getItemById } from '../../data/items.js';
import { formatGold } from '../../utils/validation.js';

export function renderCombatScreen(snapshot, handlers) {
  const { run, isLocked, passiveStats } = snapshot;
  const combat = run.combat;
  if (!combat) return document.createElement('div');

  const hpPct = Math.max(0, Math.min(100, Math.round((combat.enemyHp / Math.max(1, combat.enemyMaxHp)) * 100)));
  const combatItemsCount = run.inventory.filter((it) => {
    const def = getItemById(it.id);
    return def && def.usableInCombat;
  }).length;

  const el = document.createElement('section');
  el.className = `screen combat-screen ${combat.isBoss ? 'combat-boss' : ''}`;

  const logHtml = (combat.log || [])
    .slice(-4)
    .map((line, i, arr) => `<p class="log-line ${i === arr.length - 1 ? 'log-latest' : ''}">${line}</p>`)
    .join('');

  if (combat.status === 'victory') {
    const itemMeta = combat.lootItem ? RARITY_META[combat.lootItem.rarity] || RARITY_META.common : null;
    el.innerHTML = `
      <div class="outcome-card tone-gold victory-panel">
        <span class="event-kicker">${combat.isBoss ? 'BOSS VANQUISHED' : 'VICTORY'}</span>
        <h2>${combat.enemyName} Defeated!</h2>
        <div class="combat-victory-art">${getPlayerSvg()}</div>
        <div class="outcome-rewards">
          <span class="reward-chip chip-gold">+${formatGold(combat.rewardGold)} Run Gold</span>
          ${combat.flawlessVictory ? '<span class="reward-chip chip-purple">Flawless!</span>' : ''}
        </div>
        ${
          combat.lootItem
            ? `
              <div class="loot-banner" style="border-color:${itemMeta.color}; background:${itemMeta.bg}">
                <div class="loot-banner-icon">${getItemSvg(combat.lootItem.icon)}</div>
                <div>
                  <div class="loot-banner-rarity" style="color:${itemMeta.color}">${itemMeta.label} Drop</div>
                  <div class="loot-banner-name">${combat.lootItem.name}</div>
                  <div class="loot-banner-desc">${combat.lootItem.shortEffect}</div>
                </div>
              </div>
            `
            : ''
        }
        <div class="combat-log">${logHtml}</div>
      </div>
      <div class="bottom-actions">
        <button type="button" class="btn btn-gold btn-lg" data-continue>Return to Elevator</button>
      </div>
    `;
    el.querySelector('[data-continue]')?.addEventListener('click', () => handlers.onContinue());
    return el;
  }

  if (combat.status === 'escaped') {
    el.innerHTML = `
      <div class="outcome-card tone-purple victory-panel">
        <span class="event-kicker">ESCAPED</span>
        <h2>Slipped Away Unharmed</h2>
        <p>You vanished before ${combat.enemyName} could land another blow.</p>
        <div class="combat-log">${logHtml}</div>
      </div>
      <div class="bottom-actions">
        <button type="button" class="btn btn-gold btn-lg" data-continue>Return to Elevator</button>
      </div>
    `;
    el.querySelector('[data-continue]')?.addEventListener('click', () => handlers.onContinue());
    return el;
  }

  const intentLabel = combat.nextIntent
    ? combat.nextIntent.chargeNext
      ? `Charging (${combat.nextIntent.name})`
      : combat.nextIntent.healPercent
        ? `Fortify & Mend`
        : combat.nextIntent.stealGold
          ? `Steal Gold + Strike`
          : combat.nextIntent.applyPoison
            ? `Venom Strike`
            : combat.nextIntent.pierceDefend
              ? `Piercing Strike (${combat.enemyDamage + (passiveStats?.cursedExtraDamage || 0)} dmg)`
              : `Attack (${combat.enemyDamage + (passiveStats?.cursedExtraDamage || 0)} dmg)`
    : 'Ready';

  el.innerHTML = `
    <div class="combat-enemy-card">
      <div class="enemy-header">
        <div>
          <span class="event-kicker">${combat.isBoss ? 'GUARDIAN BOSS' : `TURN ${combat.turnNumber}`}</span>
          <h2 class="enemy-name">${combat.enemyName}</h2>
        </div>
        <span class="intent-pill ${combat.enemyCharging || combat.nextIntent?.pierceDefend ? 'intent-danger' : ''}">
          Next: ${intentLabel}
        </span>
      </div>
      <div class="hp-bar-wrap">
        <div class="hp-bar-fill ${combat.isBoss ? 'hp-boss' : ''}" style="width:${hpPct}%"></div>
        <span class="hp-bar-text">${combat.enemyHp} / ${combat.enemyMaxHp} HP</span>
      </div>
      <div class="combat-arena">
        <div class="arena-actor arena-player float-slow">
          ${getPlayerSvg()}
          <span class="actor-label">You • ${5 + (passiveStats?.attack || 0)}+ ATK</span>
        </div>
        <div class="arena-vs">VS</div>
        <div class="arena-actor arena-enemy ${combat.enemyCharging ? 'enemy-charging' : 'float-alt'}">
          ${getEnemySvg(combat.enemySprite)}
          <span class="actor-label">${combat.enemyDefend > 0 ? 'Braced' : combat.enemyCharging ? 'Charging!' : 'Hostile'}</span>
        </div>
      </div>
    </div>

    <div class="combat-log">${logHtml}</div>

    <div class="combat-controls">
      <button type="button" class="btn btn-danger btn-combat" data-action="attack" ${isLocked ? 'disabled' : ''}>
        <span class="combat-btn-title">Attack</span>
        <span class="combat-btn-sub">${5 + (passiveStats?.attack || 0) + 1}–${5 + (passiveStats?.attack || 0) + 4} DMG</span>
      </button>
      <button type="button" class="btn btn-defend btn-combat" data-action="defend" ${isLocked ? 'disabled' : ''}>
        <span class="combat-btn-title">Defend</span>
        <span class="combat-btn-sub">Halve next hit</span>
      </button>
      <button type="button" class="btn btn-purple btn-combat" data-action="item" ${isLocked ? 'disabled' : ''}>
        <span class="combat-btn-title">Use Item</span>
        <span class="combat-btn-sub">${combatItemsCount} usable</span>
      </button>
      ${
        !combat.isBoss && run.escapeTickets > 0
          ? `<button type="button" class="btn btn-secondary btn-escape" data-action="escape" ${isLocked ? 'disabled' : ''}>
              Use Escape Ticket (${run.escapeTickets} left)
            </button>`
          : ''
      }
    </div>
  `;

  el.querySelector('[data-action="attack"]')?.addEventListener('click', () => handlers.onAttack());
  el.querySelector('[data-action="defend"]')?.addEventListener('click', () => handlers.onDefend());
  el.querySelector('[data-action="item"]')?.addEventListener('click', () => handlers.onOpenCombatItems());
  el.querySelector('[data-action="escape"]')?.addEventListener('click', () => handlers.onEscapeTicket());

  return el;
}
