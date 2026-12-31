/**
 * Unified Event Screen for Treasure, Trap, and Mystery Shrine rooms.
 */

import { getEventSvg, getItemSvg } from '../sprites.js';
import { RARITY_META } from '../../utils/balance.js';
import { formatGold } from '../../utils/validation.js';

export function renderEventScreen(snapshot, handlers) {
  const { run, isLocked } = snapshot;
  const evt = run.currentEvent;
  if (!evt) return document.createElement('div');

  const hasKey = run.inventory.some((it) => it.id === 'ancient_key');
  const el = document.createElement('section');
  el.className = `screen event-screen event-${evt.type}`;

  let actionsHtml = '';

  if (evt.resolved && evt.outcome) {
    const out = evt.outcome;
    const itemMeta = out.item ? RARITY_META[out.item.rarity] || RARITY_META.common : null;
    actionsHtml = `
      <div class="outcome-card tone-${out.tone || 'neutral'}">
        <h3>${out.title}</h3>
        <p>${out.summary}</p>
        <div class="outcome-rewards">
          ${out.goldAwarded > 0 ? `<span class="reward-chip chip-gold">+${formatGold(out.goldAwarded)} Gold</span>` : ''}
          ${out.goldSpent > 0 ? `<span class="reward-chip chip-muted">-${formatGold(out.goldSpent)} Gold</span>` : ''}
          ${out.damageTaken > 0 ? `<span class="reward-chip chip-danger">-${out.damageTaken} HP</span>` : ''}
          ${out.healthDelta > 0 ? `<span class="reward-chip chip-heal">+${out.healthDelta} HP</span>` : ''}
          ${out.shieldGranted ? `<span class="reward-chip chip-purple">Shield Ward</span>` : ''}
        </div>
        ${
          out.item
            ? `
              <div class="loot-banner" style="border-color:${itemMeta.color}; background:${itemMeta.bg}">
                <div class="loot-banner-icon">${getItemSvg(out.item.icon)}</div>
                <div>
                  <div class="loot-banner-rarity" style="color:${itemMeta.color}">${itemMeta.label} Found</div>
                  <div class="loot-banner-name">${out.item.name}</div>
                  <div class="loot-banner-desc">${out.item.shortEffect}</div>
                </div>
              </div>
            `
            : ''
        }
      </div>
      <div class="bottom-actions">
        <button type="button" class="btn btn-gold btn-lg" data-continue ${isLocked ? 'disabled' : ''}>Return to Elevator</button>
      </div>
    `;
  } else if (evt.type === 'treasure') {
    actionsHtml = `
      <div class="event-choices">
        <button type="button" class="btn choice-btn choice-gold" data-treasure="open" ${isLocked ? 'disabled' : ''}>
          <span class="choice-title">Open Chest</span>
          <span class="choice-hint">Full gold & loot odds • Slight trap risk</span>
        </button>
        <button type="button" class="btn choice-btn" data-treasure="open_careful" ${isLocked ? 'disabled' : ''}>
          <span class="choice-title">Open Carefully</span>
          <span class="choice-hint">Lower trap chance • Slightly less gold</span>
        </button>
        ${
          hasKey
            ? `<button type="button" class="btn choice-btn choice-purple" data-treasure="open_key" ${isLocked ? 'disabled' : ''}>
                <span class="choice-title">Use Ancient Key</span>
                <span class="choice-hint">Consumes Key • No trap • Bonus Rare+ loot</span>
              </button>`
            : ''
        }
        <button type="button" class="btn choice-btn choice-subtle" data-treasure="leave" ${isLocked ? 'disabled' : ''}>
          <span class="choice-title">Leave It</span>
          <span class="choice-hint">No risk, no reward</span>
        </button>
      </div>
    `;
  } else if (evt.type === 'trap' || evt.type === 'shrine') {
    actionsHtml = `
      <div class="event-choices">
        ${evt.choices
          .map((c) => {
            let disabledReason = null;
            if (c.requiresItem && !run.inventory.some((it) => it.id === c.requiresItem)) {
              return '';
            }
            if (c.requiresMinHealth && run.health < c.requiresMinHealth) {
              disabledReason = `Need ${c.requiresMinHealth}+ HP`;
            } else if (c.costType === 'gold_flat' && run.runGold < c.costAmount) {
              disabledReason = `Need ${c.costAmount}g`;
            } else if (c.costType === 'gold_percent' && run.runGold < 5) {
              disabledReason = 'Need 5g+';
            }
            const toneClass = c.id === 'walk_away' ? 'choice-subtle' : c.requiresItem ? 'choice-purple' : evt.type === 'shrine' ? 'choice-purple' : 'choice-danger';
            return `
              <button
                type="button"
                class="btn choice-btn ${toneClass}"
                data-choice="${c.id}"
                data-confirm="${c.confirmText || ''}"
                ${isLocked || disabledReason ? 'disabled' : ''}
              >
                <span class="choice-title">${c.label}</span>
                <span class="choice-hint">${disabledReason || c.hint}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  }

  el.innerHTML = `
    <div class="event-card">
      <div class="event-art ${evt.resolved ? 'art-settled' : 'float-slow'}">
        ${getEventSvg(evt.sprite || evt.type)}
      </div>
      <span class="event-kicker">${evt.type.toUpperCase()} • ${evt.doorLabel || 'CHAMBER'}</span>
      <h2 class="event-title">${evt.title}</h2>
      <p class="event-desc">${evt.description}</p>
    </div>
    ${actionsHtml}
  `;

  el.querySelector('[data-continue]')?.addEventListener('click', () => handlers.onContinue());
  el.querySelectorAll('[data-treasure]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onTreasureAction(btn.getAttribute('data-treasure')));
  });
  el.querySelectorAll('[data-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choiceId = btn.getAttribute('data-choice');
      const confirmText = btn.getAttribute('data-confirm');
      if (evt.type === 'shrine') {
        handlers.onShrineAction(choiceId, confirmText);
      } else {
        handlers.onTrapAction(choiceId);
      }
    });
  });

  return el;
}
