/**
 * Door presentation types and atmospheric clues.
 * Clues suggest possible risk/reward but are intentionally NOT guarantees.
 */

export const DOOR_TYPES = Object.freeze({
  wooden: {
    id: 'wooden',
    label: 'Wooden Door',
    riskLabel: 'Low Feel',
    riskLevel: 1,
    rewardMultiplier: 1.0,
    accent: '#c08446',
    clues: [
      'Warm candlelight leaks beneath the frame.',
      'Faint scratching echoes from inside.',
      'Soft wood dust drifts across the sill.',
      'The latch hangs loosely, half-unbolted.',
      'A gentle chime trembles behind the planks.',
      'Old boot prints lead right up to the door.'
    ],
    // Probabilities of door appearance given the hidden event (imperfect clues!)
    appearanceForEvent: {
      treasure: 0.45,
      monster: 0.22,
      merchant: 0.48,
      trap: 0.24,
      shrine: 0.16
    }
  },
  iron: {
    id: 'iron',
    label: 'Iron Door',
    riskLabel: 'Medium Feel',
    riskLevel: 2,
    rewardMultiplier: 1.15,
    accent: '#94a3b8',
    clues: [
      'Heavy bolts vibrate with a dull metallic hum.',
      'Worn shield markings guard the keyhole.',
      'Cold air seeps from between riveted plates.',
      'Distant clinking sounds behind thick steel.',
      'Rust trails stain the stone threshold.',
      'A lantern flickers nervously beside the hinge.'
    ],
    appearanceForEvent: {
      treasure: 0.35,
      monster: 0.48,
      merchant: 0.36,
      trap: 0.44,
      shrine: 0.28
    }
  },
  cursed: {
    id: 'cursed',
    label: 'Cursed Door',
    riskLabel: 'High Feel',
    riskLevel: 3,
    rewardMultiplier: 1.35,
    accent: '#a855f7',
    clues: [
      'Violet runes pulse softly along the arch.',
      'Dark smoke curls upward from the threshold.',
      'Whispers promise fortune—or a swift end.',
      'Frost blooms outward around the blackened handle.',
      'A strange amethyst glow flickers in the cracks.',
      'The elevator chains shudder when you glance here.'
    ],
    appearanceForEvent: {
      treasure: 0.2,
      monster: 0.3,
      merchant: 0.16,
      trap: 0.32,
      shrine: 0.56
    }
  }
});

export const DOOR_MODIFIERS = Object.freeze([
  { id: 'none', label: null, rewardMult: 1.0, hint: null },
  { id: 'gilded', label: 'Gilded Seam', rewardMult: 1.25, hint: 'Gold flecks glitter near the frame.' },
  { id: 'ominous', label: 'Ominous Draft', rewardMult: 1.2, hint: 'A heavy chill rises from the gap.' },
  { id: 'quiet', label: 'Eerily Silent', rewardMult: 1.1, hint: 'Not a single sound escapes within.' }
]);

export const BOSS_DOOR = Object.freeze({
  id: 'boss_gate',
  label: 'Guardian Gate',
  riskLabel: 'BOSS FLOOR',
  riskLevel: 4,
  rewardMultiplier: 3.0,
  accent: '#ef4444',
  clues: [
    'Massive chains bind the towering seal. The floor Guardian awaits.'
  ]
});
