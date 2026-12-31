/**
 * Underground Merchant screen where players spend run gold on supplies and relics.
 */

import { getItemById } from '../../data/items.js';
import { RARITY_META } from '../../utils/balance.js';
import { getCoinSvg, getEventSvg, getItemSvg } from '../sprites.js';
import { formatGold } from '../../utils/validation.js';

export function renderMerchantScreen(snapshot, handlers) {
  const { run, isLocked } = snapshot;
  const merchant = run.merchant;
  if (!merchant) return document.createElement('div');

  const el = document.createElement('section');
  el.className = 'screen merchant-screen';

  const offersHtml = merchant.offers
    .map((offer) => {
      const def = getItemById(offer.itemId);
      if (!def) return '';
      const meta = RARITY_META[def.rarity] || RARITY_META.common;
      const canAfford = run.runGold >= offer.price;
      const discounted = offer.price < offer.basePrice;

      return `
        <div class="offer-card ${offer.purchased ? 'offer-sold' : ''}" style="border-color:${meta.color}">
          <div class="offer-icon" style="background:${meta.bg}">${getItemSvg(def.icon)}</div>
          <div class="offer-info">
            <div class="offer-title-row">
              <span class="offer-name" style="color:${meta.color}">${def.name}</span>
              <span class="offer-rarity">${meta.label}</span>
            </div>
            <p class="offer-desc">${def.description}</p>
          </div>
          <div class="offer-buy">
            ${
              offer.purchased
                ? '<span class="sold-badge">SOLD</span>'
                : `<button type="button" class="btn btn-sm ${canAfford ? 'btn-gold' : 'btn-secondary'}" data-buy="${offer.offerId}" ${isLocked || !canAfford ? 'disabled' : ''}>
                    ${getCoinSvg()} ${formatGold(offer.price)}
                  </button>
                  ${discounted ? `<span class="discount-note">was ${offer.basePrice}</span>` : ''}`
            }
          </div>
        </div>
      `;
    })
    .join('');

  el.innerHTML = `
    <div class="merchant-header">
      <div class="merchant-art float-slow">${getEventSvg('merchant')}</div>
      <span class="event-kicker">MERCHANT</span>
      <h2>${merchant.title}</h2>
      <p class="merchant-quote">${merchant.greeting}</p>
    </div>

    <div class="offers-list">${offersHtml}</div>

    <div class="bottom-actions">
      <button type="button" class="btn btn-secondary btn-lg" data-leave ${isLocked ? 'disabled' : ''}>
        Return to Elevator
      </button>
    </div>
  `;

  el.querySelectorAll('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onBuy(btn.getAttribute('data-buy')));
  });
  el.querySelector('[data-leave]')?.addEventListener('click', () => handlers.onLeave());

  return el;
}
