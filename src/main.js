/**
 * Loot Elevator entry point.
 * Wires EventBus, GameController, AudioEngine, ParticleFX, and Renderer.
 */

import { EventBus } from './core/EventBus.js';
import { GameController } from './core/GameController.js';
import { AudioEngine } from './utils/audio.js';
import { ParticleFX } from './ui/particles.js';
import { Renderer } from './ui/Renderer.js';

function boot() {
  const eventBus = new EventBus();
  const controller = new GameController(eventBus);
  const audio = new AudioEngine(controller.saveData.settings);
  const fx = new ParticleFX(document.getElementById('fx-canvas'));
  const renderer = new Renderer({ controller, eventBus, audio, fx });

  renderer.render(controller.getStateSnapshot());

  // Expose debug handle strictly for QA inspection without mutating gameplay
  window.__LOOT_ELEVATOR_VERSION__ = '1.0.0';
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
