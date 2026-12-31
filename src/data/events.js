/**
 * Event templates for Treasure, Trap, and Mystery Shrine rooms.
 * Choices have clear risk/reward labels so player decisions feel fair and meaningful.
 */

export const TREASURE_TEMPLATES = Object.freeze([
  {
    id: 'gilded_chest',
    title: 'Gilded Chest',
    description: 'A warm brass chest rests on a stone pedestal, humming softly.',
    sprite: 'chest',
    trapChance: 0.22,
    itemChance: 0.45
  },
  {
    id: 'forgotten_stash',
    title: 'Adventurer Stash',
    description: 'A leather pack lies beneath a fallen banner, glinting with coins.',
    sprite: 'chest',
    trapChance: 0.1,
    itemChance: 0.55
  },
  {
    id: 'runed_coffer',
    title: 'Runed Coffer',
    description: 'Amethyst bands seal a heavy vault box overflowing with wealth.',
    sprite: 'chest_cursed',
    trapChance: 0.35,
    itemChance: 0.65
  }
]);

export const TRAP_TEMPLATES = Object.freeze([
  {
    id: 'dart_corridor',
    title: 'Dart Corridor',
    description: 'Tiny brass holes line the stone walls. A pressure plate clicks beneath your heel.',
    sprite: 'trap',
    choices: [
      {
        id: 'disarm',
        label: 'Disarm Mechanism',
        hint: '60% safe (+bonus gold) • Fail: -1 HP',
        successChance: 0.6,
        successGoldMult: 0.65,
        failDamage: 1,
        successText: 'You jam the spring with a loose coin and pocket the trigger gold!',
        failText: 'A needle dart shoots out before the spring releases!'
      },
      {
        id: 'dodge',
        label: 'Roll Past',
        hint: '75% safe • Fail: -1 HP',
        successChance: 0.75,
        successGoldMult: 0.25,
        failDamage: 1,
        successText: 'You dive cleanly beneath the volley and emerge unscathed.',
        failText: 'A dart grazes your shoulder as you tumble across the stones!'
      },
      {
        id: 'ancient_key',
        requiresItem: 'ancient_key',
        consumesItem: true,
        label: 'Use Ancient Key (Guaranteed)',
        hint: 'Consumes Key • No damage + Big gold',
        successChance: 1.0,
        successGoldMult: 1.15,
        failDamage: 0,
        successText: 'The Ancient Key twists a hidden bypass panel, revealing a secret coin chute!'
      }
    ]
  },
  {
    id: 'spike_pit',
    title: 'Iron Spike Pit',
    description: 'Cracked flagstones sag above a row of rusted spikes. A small pouch glints on the far ledge.',
    sprite: 'trap',
    choices: [
      {
        id: 'leap',
        label: 'Leap for the Pouch',
        hint: '55% safe (+big gold) • Fail: -1 HP',
        successChance: 0.55,
        successGoldMult: 0.9,
        failDamage: 1,
        successText: 'Your boots catch the ledge and you snatch the fallen pouch!',
        failText: 'The stone crumbles and a spike clips your side!'
      },
      {
        id: 'edge',
        label: 'Creep Along the Edge',
        hint: '82% safe • Small or no gold',
        successChance: 0.82,
        successGoldMult: 0.2,
        failDamage: 1,
        successText: 'Careful footing carries you safely back to the elevator path.',
        failText: 'Loose gravel slips away and you scrape against the iron rim!'
      },
      {
        id: 'ancient_key',
        requiresItem: 'ancient_key',
        consumesItem: true,
        label: 'Unlock Side Grate (Key)',
        hint: 'Consumes Key • Safe + Loot chance',
        successChance: 1.0,
        successGoldMult: 1.1,
        grantItem: true,
        failDamage: 0,
        successText: 'You unlock a maintenance grate and claim a forgotten treasure cache!'
      }
    ]
  },
  {
    id: 'poison_grate',
    title: 'Venom Mist Grate',
    description: 'Greenish haze hisses through floor grates while ancient dials spin rapidly.',
    sprite: 'trap',
    choices: [
      {
        id: 'seal',
        label: 'Turn the Valve',
        hint: '65% safe (+gold) • Fail: -1 HP',
        successChance: 0.65,
        successGoldMult: 0.7,
        failDamage: 1,
        successText: 'With a groan the valve shuts off, revealing tarnished coins in the basin.',
        failText: 'The valve snaps hot vapor into your face!'
      },
      {
        id: 'sprint',
        label: 'Hold Breath & Run',
        hint: '78% safe • Modest reward',
        successChance: 0.78,
        successGoldMult: 0.25,
        failDamage: 1,
        successText: 'You sprint through the haze and catch fresh draft from the shaft.',
        failText: 'Your lungs burn as venom stings your throat!'
      },
      {
        id: 'ancient_key',
        requiresItem: 'ancient_key',
        consumesItem: true,
        label: 'Lock Vent Shut (Key)',
        hint: 'Consumes Key • Safe + Big gold',
        successChance: 1.0,
        successGoldMult: 1.2,
        failDamage: 0,
        successText: 'The vent slams shut, ejecting a sealed brass lockbox!'
      }
    ]
  }
]);

export const SHRINE_TEMPLATES = Object.freeze([
  {
    id: 'blood_altar',
    title: 'Crimson Altar',
    description: 'A bowl of dark stone drinks warmth from the lantern light. It demands a sacrifice.',
    sprite: 'shrine',
    choices: [
      {
        id: 'offer_blood',
        label: 'Offer 1 Heart',
        costType: 'health',
        costAmount: 1,
        hint: 'Pay 1 HP • Gain big gold + Rare/Epic item',
        requiresMinHealth: 2,
        confirmText: 'Sacrifice 1 Heart for high gold and a relic?'
      },
      {
        id: 'offer_gold',
        label: 'Tithe Gold',
        costType: 'gold_percent',
        costAmount: 0.25,
        hint: 'Pay 25% run gold • 75% Restore 1 HP or Shield Charm',
        confirmText: 'Donate 25% of your run gold to the altar?'
      },
      {
        id: 'walk_away',
        label: 'Leave Unscathed',
        costType: 'none',
        costAmount: 0,
        hint: 'Safe • Return to the elevator'
      }
    ]
  },
  {
    id: 'violet_font',
    title: 'Violet Font',
    description: 'Whispering water ripples in an obsidian basin. Faces shimmer just below the surface.',
    sprite: 'shrine',
    choices: [
      {
        id: 'drink_font',
        label: 'Drink the Waters',
        costType: 'none',
        costAmount: 0,
        hint: '60% Restore 1 HP + Shield • 40% Lose 1 HP + Relic',
        confirmText: 'Drink the mysterious waters?'
      },
      {
        id: 'coin_wish',
        label: 'Toss Gold In',
        costType: 'gold_flat',
        costAmount: 25,
        hint: 'Pay 25g • Chance to double back or gain a rare item',
        confirmText: 'Toss 25 run gold into the font?'
      },
      {
        id: 'walk_away',
        label: 'Step Back',
        costType: 'none',
        costAmount: 0,
        hint: 'Safe • Return to the elevator'
      }
    ]
  },
  {
    id: 'fate_idol',
    title: 'Idol of Fate',
    description: 'Three carved masks stare back—one smiles in gold, one weeps purple mist, one bares iron fangs.',
    sprite: 'shrine',
    choices: [
      {
        id: 'gamble_fate',
        label: 'Touch the Smiling Mask',
        costType: 'none',
        costAmount: 0,
        hint: '50% Big Treasure • 25% Cursed Skull • 25% Ambush!',
        confirmText: 'Invoke the Idol of Fate?'
      },
      {
        id: 'ancient_key',
        requiresItem: 'ancient_key',
        consumesItem: true,
        label: 'Insert Ancient Key',
        costType: 'item',
        costAmount: 1,
        hint: 'Consumes Key • Guaranteed Rare+ Item + Heal'
      },
      {
        id: 'walk_away',
        label: 'Decline the Idol',
        costType: 'none',
        costAmount: 0,
        hint: 'Safe • Return to the elevator'
      }
    ]
  }
]);
