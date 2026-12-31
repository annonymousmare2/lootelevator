/**
 * Presentation orchestrator binding GameController events to DOM screens,
 * modals, toasts, floating combat numbers, audio, and Canvas particles.
 */

import { GAME_STATES } from '../utils/balance.js';
import { formatGold } from '../utils/validation.js';
import { renderHud } from './components/Hud.js';
import {
  showConfirmModal,
  showHowToPlayModal,
  showInventoryModal,
  showSettingsModal
} from './components/Modals.js';
import { renderMenuScreen } from './screens/MenuScreen.js';
import { renderElevatorScreen } from './screens/ElevatorScreen.js';
import { renderDoorSelectionScreen } from './screens/DoorSelectionScreen.js';
import { renderEventScreen } from './screens/EventScreen.js';
import { renderCombatScreen } from './screens/CombatScreen.js';
import { renderMerchantScreen } from './screens/MerchantScreen.js';
import { renderShopScreen } from './screens/ShopScreen.js';
import { renderCollectionScreen } from './screens/CollectionScreen.js';
import { renderSummaryScreen } from './screens/SummaryScreen.js';

export class Renderer {
  constructor({ controller, eventBus, audio, fx }) {
    this.controller = controller;
    this.bus = eventBus;
    this.audio = audio;
    this.fx = fx;

    this.appEl = document.getElementById('app');
    this.screenRoot = document.getElementById('screen-root');
    this.modalRoot = document.getElementById('modal-root');
    this.toastRoot = document.getElementById('toast-root');
    this.floatingRoot = document.getElementById('floating-root');

    this._bindEvents();
    this._bindUnlockGesture();
    this._bindKeyboard();
  }

  _bindEvents() {
    this.bus.on('state:changed', (snapshot) => this.render(snapshot));
    this.bus.on('sfx', ({ id }) => this.audio.play(id));
    this.bus.on('settings:changed', (settings) => this.audio.setVolumes(settings));
    this.bus.on('ui:toast', ({ message, tone }) => this.showToast(message, tone));
    this.bus.on('ui:floating', ({ text, tone, slot }) => this.showFloatingText(text, tone, slot));
    this.bus.on('fx:burst', (opts) => this.fx.burst(opts));
    this.bus.on('fx:pulse', (opts) => this.fx.pulse(opts));
    this.bus.on('fx:shake', () => this.shake());
  }

  _bindUnlockGesture() {
    const unlockOnce = () => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (this.modalRoot.childElementCount > 0) {
        if (e.key === 'Escape') {
          this.modalRoot.innerHTML = '';
        }
        return;
      }
      const snap = this.controller.getStateSnapshot();
      if (snap.isLocked) return;

      if (snap.screen === GAME_STATES.DOOR_SELECTION && snap.run?.doors) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < snap.run.doors.length) {
          this.controller.selectDoor(snap.run.doors[idx].id);
        }
      } else if (snap.screen === GAME_STATES.COMBAT && snap.run?.combat?.status === 'active') {
        if (e.key === '1' || e.key.toLowerCase() === 'a') this.controller.combatAttack();
        if (e.key === '2' || e.key.toLowerCase() === 'd') this.controller.combatDefend();
      } else if (snap.screen === GAME_STATES.ELEVATOR && e.key === 'Enter') {
        this.controller.descendFloor();
      }
    });
  }

  render(snapshot) {
    if (!this.screenRoot) return;

    // Update ambient stage theme variables
    if (snapshot.stage) {
      this.appEl.style.setProperty('--stage-top', snapshot.stage.bgTop);
      this.appEl.style.setProperty('--stage-bottom', snapshot.stage.bgBottom);
      this.appEl.style.setProperty('--stage-accent', snapshot.stage.accent);
      this.fx.setAmbientColor(snapshot.stage.ambientColor);
    }

    const showHud = [
      GAME_STATES.ELEVATOR,
      GAME_STATES.DOOR_SELECTION,
      GAME_STATES.EVENT,
      GAME_STATES.COMBAT,
      GAME_STATES.MERCHANT,
      GAME_STATES.SHRINE
    ].includes(snapshot.screen);

    const frag = document.createDocumentFragment();

    if (showHud && snapshot.run) {
      const hud = renderHud(snapshot, {
        onOpenInventory: () => {
          this.audio.play('click');
          showInventoryModal(this.modalRoot, this.controller.getStateSnapshot(), {
            combatMode: snapshot.screen === GAME_STATES.COMBAT,
            onUseItem: (instanceId) => this.controller.useInventoryItem(instanceId)
          });
        },
        onMenu: () => {
          this.audio.play('click');
          this.controller.returnToMenu();
        }
      });
      if (hud) frag.appendChild(hud);
    }

    let screenEl;
    switch (snapshot.screen) {
      case GAME_STATES.MENU:
        screenEl = renderMenuScreen(snapshot, {
          onStartRun: () => this.controller.startNewRun({ forceAbandon: true }),
          onResumeRun: () => this.controller.resumeRun(),
          onAbandonAndStart: () => {
            showConfirmModal(this.modalRoot, {
              title: 'Start New Run?',
              message: `Starting over abandons your current run on Floor ${snapshot.run?.floor || 0} (${formatGold(snapshot.run?.runGold || 0)} unbanked gold lost). Banked gold stays safe.`,
              confirmLabel: 'Abandon & Start',
              danger: true,
              onConfirm: () => this.controller.startNewRun({ forceAbandon: true })
            });
          },
          onOpenShop: () => this.controller.openShop(),
          onOpenCollection: () => this.controller.openCollection(),
          onOpenGuide: () => {
            this.audio.play('click');
            showHowToPlayModal(this.modalRoot);
          },
          onOpenSettings: () => {
            this.audio.play('click');
            showSettingsModal(this.modalRoot, snapshot.saveData.settings, {
              onUpdate: (patch) => this.controller.updateSettings(patch),
              onTestSfx: () => {
                this.audio.unlock();
                this.audio.play('treasure');
              },
              onReset: () => this.controller.resetAllProgress()
            });
          }
        });
        break;

      case GAME_STATES.ELEVATOR:
        screenEl = renderElevatorScreen(snapshot, {
          onDescend: () => this.controller.descendFloor(),
          onCashOut: () => {
            const gold = snapshot.run?.runGold || 0;
            showConfirmModal(this.modalRoot, {
              title: 'Cash Out Now?',
              message: `Bank <strong>${formatGold(gold)} gold</strong> permanently and end this run? You will return to the surface with your loot.`,
              confirmLabel: `Bank ${formatGold(gold)}g`,
              onConfirm: () => this.controller.cashOut()
            });
          },
          onMenu: () => this.controller.returnToMenu()
        });
        break;

      case GAME_STATES.DOOR_SELECTION:
        screenEl = renderDoorSelectionScreen(snapshot, {
          onSelectDoor: (doorId) => this.controller.selectDoor(doorId)
        });
        break;

      case GAME_STATES.EVENT:
      case GAME_STATES.SHRINE:
        screenEl = renderEventScreen(snapshot, {
          onTreasureAction: (actionId) => this.controller.resolveTreasureAction(actionId),
          onTrapAction: (choiceId) => this.controller.resolveTrapAction(choiceId),
          onShrineAction: (choiceId, confirmText) => {
            if (confirmText) {
              showConfirmModal(this.modalRoot, {
                title: 'Shrine Offering',
                message: confirmText,
                confirmLabel: 'Proceed',
                onConfirm: () => this.controller.resolveShrineAction(choiceId)
              });
            } else {
              this.controller.resolveShrineAction(choiceId);
            }
          },
          onContinue: () => this.controller.continueToElevator()
        });
        break;

      case GAME_STATES.COMBAT:
        screenEl = renderCombatScreen(snapshot, {
          onAttack: () => this.controller.combatAttack(),
          onDefend: () => this.controller.combatDefend(),
          onOpenCombatItems: () => {
            this.audio.play('click');
            showInventoryModal(this.modalRoot, this.controller.getStateSnapshot(), {
              combatMode: true,
              onUseItem: (instanceId) => this.controller.combatUseItem(instanceId)
            });
          },
          onEscapeTicket: () => this.controller.combatUseEscapeTicket(),
          onContinue: () => this.controller.continueToElevator()
        });
        break;

      case GAME_STATES.MERCHANT:
        screenEl = renderMerchantScreen(snapshot, {
          onBuy: (offerId) => this.controller.buyMerchantItem(offerId),
          onLeave: () => this.controller.leaveMerchant()
        });
        break;

      case GAME_STATES.SHOP:
        screenEl = renderShopScreen(snapshot, {
          onBack: () => this.controller.returnToMenu(),
          onBuyUpgrade: (id) => this.controller.purchaseUpgrade(id),
          onSelectSkin: (id) => this.controller.selectElevatorSkin(id)
        });
        break;

      case GAME_STATES.COLLECTION:
        screenEl = renderCollectionScreen(snapshot, {
          onBack: () => this.controller.returnToMenu()
        });
        break;

      case GAME_STATES.SUMMARY:
        screenEl = renderSummaryScreen(snapshot, {
          onRetry: () => this.controller.startNewRun({ forceAbandon: true }),
          onShop: () => this.controller.openShop(),
          onMenu: () => this.controller.returnToMenu()
        });
        break;

      default:
        screenEl = renderMenuScreen(snapshot, {
          onStartRun: () => this.controller.startNewRun({ forceAbandon: true })
        });
        break;
    }

    frag.appendChild(screenEl);
    this.screenRoot.innerHTML = '';
    this.screenRoot.appendChild(frag);
  }

  showToast(message, tone = 'info') {
    if (!this.toastRoot || !message) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${tone}`;
    toast.textContent = message;
    this.toastRoot.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }

  showFloatingText(text, tone = 'gold', slot = 'default') {
    if (!this.floatingRoot || !text) return;
    const activeCount = this.floatingRoot.childElementCount;
    const el = document.createElement('div');
    el.className = `floating-num float-${tone}`;
    const baseTop = tone === 'gold' && slot !== 'combat' ? 24 : 36;
    const offset = Math.min(activeCount, 3) * 34;
    el.style.top = `calc(${baseTop}% - ${offset}px)`;
    el.textContent = text;
    this.floatingRoot.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  shake() {
    this.appEl.classList.remove('screen-shake');
    // Trigger reflow
    void this.appEl.offsetWidth;
    this.appEl.classList.add('screen-shake');
    setTimeout(() => this.appEl.classList.remove('screen-shake'), 320);
  }
}
