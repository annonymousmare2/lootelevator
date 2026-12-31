/**
 * Cohesive dark-fantasy pixel-art SVG sprite library.
 * Crisp grid-snapped rendering with warm gold, violet rune, and crimson danger palette.
 */

const BASE = 'xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"';

export function getDoorSvg(type = 'wooden', isOpen = false) {
  if (type === 'boss_gate') {
    return `<svg ${BASE} viewBox="0 0 40 56" class="sprite sprite-door">
      <rect x="2" y="2" width="36" height="54" fill="#2a131a"/>
      <rect x="4" y="4" width="32" height="50" fill="#170b10"/>
      <rect x="6" y="6" width="28" height="48" fill="${isOpen ? '#080408' : '#3a1a22'}"/>
      ${isOpen ? `<rect x="8" y="8" width="24" height="44" fill="#ef4444" opacity="0.2"/>` : `
        <rect x="18" y="6" width="4" height="48" fill="#1b0b10"/>
        <rect x="6" y="20" width="28" height="4" fill="#52525b"/>
        <rect x="6" y="36" width="28" height="4" fill="#52525b"/>
        <rect x="14" y="12" width="12" height="12" fill="#ef4444"/>
        <rect x="16" y="14" width="8" height="8" fill="#7f1d1d"/>
        <rect x="18" y="16" width="4" height="4" fill="#fca5a5"/>
        <rect x="10" y="10" width="2" height="2" fill="#f4c542"/>
        <rect x="28" y="10" width="2" height="2" fill="#f4c542"/>
        <rect x="10" y="42" width="2" height="4" fill="#f4c542"/>
        <rect x="28" y="42" width="2" height="4" fill="#f4c542"/>
        <rect x="16" y="28" width="8" height="6" fill="#f4c542"/>
        <rect x="19" y="30" width="2" height="3" fill="#170b10"/>
      `}
      <rect x="2" y="2" width="36" height="3" fill="#52525b"/>
      <rect x="2" y="53" width="36" height="3" fill="#3f3f46"/>
    </svg>`;
  }

  if (type === 'cursed') {
    return `<svg ${BASE} viewBox="0 0 32 48" class="sprite sprite-door">
      <rect x="2" y="2" width="28" height="46" fill="#2d1b42"/>
      <rect x="4" y="4" width="24" height="42" fill="#190e26"/>
      <rect x="6" y="6" width="20" height="40" fill="${isOpen ? '#0c0514' : '#241436'}"/>
      ${isOpen ? `<rect x="8" y="8" width="16" height="36" fill="#a855f7" opacity="0.28"/>` : `
        <rect x="10" y="10" width="2" height="32" fill="#1a0d29"/>
        <rect x="20" y="10" width="2" height="32" fill="#1a0d29"/>
        <rect x="14" y="11" width="4" height="2" fill="#c084fc"/>
        <rect x="15" y="13" width="2" height="6" fill="#a855f7"/>
        <rect x="13" y="15" width="6" height="2" fill="#c084fc"/>
        <rect x="14" y="25" width="4" height="4" fill="#7e22ce"/>
        <rect x="15" y="26" width="2" height="2" fill="#e9d5ff"/>
        <rect x="21" y="26" width="3" height="3" fill="#c084fc"/>
        <rect x="8" y="37" width="3" height="2" fill="#9333ea" opacity="0.8"/>
        <rect x="20" y="38" width="4" height="2" fill="#a855f7" opacity="0.7"/>
      `}
      <rect x="2" y="2" width="28" height="2" fill="#7e22ce"/>
      <rect x="4" y="4" width="2" height="2" fill="#c084fc"/>
      <rect x="26" y="4" width="2" height="2" fill="#c084fc"/>
      <rect x="2" y="46" width="28" height="2" fill="#4c1d95"/>
    </svg>`;
  }

  if (type === 'iron') {
    return `<svg ${BASE} viewBox="0 0 32 48" class="sprite sprite-door">
      <rect x="2" y="2" width="28" height="46" fill="#334155"/>
      <rect x="4" y="4" width="24" height="42" fill="#1e293b"/>
      <rect x="6" y="6" width="20" height="40" fill="${isOpen ? '#080a0f' : '#475569'}"/>
      ${isOpen ? `<rect x="8" y="8" width="16" height="36" fill="#94a3b8" opacity="0.18"/>` : `
        <rect x="6" y="14" width="20" height="3" fill="#64748b"/>
        <rect x="6" y="28" width="20" height="3" fill="#64748b"/>
        <rect x="8" y="8" width="2" height="2" fill="#cbd5e1"/>
        <rect x="22" y="8" width="2" height="2" fill="#cbd5e1"/>
        <rect x="8" y="38" width="2" height="2" fill="#cbd5e1"/>
        <rect x="22" y="38" width="2" height="2" fill="#cbd5e1"/>
        <rect x="13" y="19" width="6" height="6" fill="#1e293b"/>
        <rect x="14" y="20" width="4" height="4" fill="#94a3b8"/>
        <rect x="15" y="21" width="2" height="2" fill="#0f172a"/>
        <rect x="21" y="23" width="3" height="5" fill="#e2e8f0"/>
      `}
      <rect x="2" y="2" width="28" height="2" fill="#64748b"/>
      <rect x="2" y="46" width="28" height="2" fill="#1e293b"/>
    </svg>`;
  }

  // wooden
  return `<svg ${BASE} viewBox="0 0 32 48" class="sprite sprite-door">
    <rect x="2" y="2" width="28" height="46" fill="#4b3421"/>
    <rect x="4" y="4" width="24" height="42" fill="#2c1d11"/>
    <rect x="6" y="6" width="20" height="40" fill="${isOpen ? '#120a04' : '#7c4e2a'}"/>
    ${isOpen ? `<rect x="8" y="8" width="16" height="36" fill="#f4c542" opacity="0.22"/>` : `
      <rect x="11" y="6" width="1" height="40" fill="#523017"/>
      <rect x="16" y="6" width="1" height="40" fill="#523017"/>
      <rect x="21" y="6" width="1" height="40" fill="#523017"/>
      <rect x="6" y="15" width="20" height="2" fill="#3a2c20"/>
      <rect x="6" y="33" width="20" height="2" fill="#3a2c20"/>
      <rect x="21" y="24" width="3" height="3" fill="#f4c542"/>
      <rect x="22" y="25" width="1" height="1" fill="#78350f"/>
      <rect x="8" y="44" width="16" height="2" fill="#f4c542" opacity="0.55"/>
    `}
    <rect x="2" y="2" width="28" height="2" fill="#8b5e34"/>
    <rect x="2" y="46" width="28" height="2" fill="#2c1d11"/>
  </svg>`;
}

export function getElevatorSvg(skin = { accent: '#9ca3af', trim: '#6b7280', glow: '#f4c542' }) {
  return `<svg ${BASE} viewBox="0 0 64 72" class="sprite sprite-elevator">
    <!-- Chains -->
    <rect x="14" y="0" width="3" height="14" fill="${skin.trim}"/>
    <rect x="15" y="2" width="1" height="2" fill="#18121f"/>
    <rect x="15" y="7" width="1" height="2" fill="#18121f"/>
    <rect x="47" y="0" width="3" height="14" fill="${skin.trim}"/>
    <rect x="48" y="2" width="1" height="2" fill="#18121f"/>
    <rect x="48" y="7" width="1" height="2" fill="#18121f"/>
    <!-- Roof -->
    <rect x="8" y="12" width="48" height="5" fill="${skin.accent}"/>
    <rect x="12" y="9" width="40" height="3" fill="${skin.trim}"/>
    <!-- Lantern glow -->
    <rect x="29" y="17" width="6" height="6" fill="${skin.glow}" opacity="0.28"/>
    <rect x="30" y="17" width="4" height="4" fill="${skin.glow}"/>
    <!-- Back wall -->
    <rect x="12" y="17" width="40" height="44" fill="#181322"/>
    <rect x="16" y="21" width="32" height="36" fill="#221b2e"/>
    <!-- Player silhouette inside -->
    <rect x="28" y="34" width="8" height="7" fill="#cbd5e1"/>
    <rect x="29" y="36" width="6" height="3" fill="#0f172a"/>
    <rect x="30" y="37" width="2" height="1" fill="${skin.glow}"/>
    <rect x="33" y="37" width="1" height="1" fill="${skin.glow}"/>
    <rect x="26" y="41" width="12" height="11" fill="#475569"/>
    <rect x="28" y="42" width="8" height="8" fill="#64748b"/>
    <rect x="28" y="52" width="3" height="5" fill="#1e293b"/>
    <rect x="33" y="52" width="3" height="5" fill="#1e293b"/>
    <!-- Iron cage bars -->
    <rect x="10" y="17" width="4" height="44" fill="${skin.accent}"/>
    <rect x="50" y="17" width="4" height="44" fill="${skin.accent}"/>
    <rect x="20" y="17" width="2" height="44" fill="${skin.trim}"/>
    <rect x="42" y="17" width="2" height="44" fill="${skin.trim}"/>
    <!-- Floor -->
    <rect x="6" y="61" width="52" height="6" fill="${skin.accent}"/>
    <rect x="8" y="67" width="48" height="3" fill="${skin.trim}"/>
    <!-- Rivets -->
    <rect x="12" y="63" width="2" height="2" fill="#18121f"/>
    <rect x="31" y="63" width="2" height="2" fill="#18121f"/>
    <rect x="50" y="63" width="2" height="2" fill="#18121f"/>
  </svg>`;
}

export function getPlayerSvg() {
  return `<svg ${BASE} viewBox="0 0 32 32" class="sprite sprite-actor">
    <!-- Cape -->
    <rect x="8" y="14" width="16" height="14" fill="#7f1d1d"/>
    <rect x="6" y="18" width="4" height="10" fill="#991b1b"/>
    <!-- Helm -->
    <rect x="10" y="4" width="12" height="10" fill="#cbd5e1"/>
    <rect x="11" y="3" width="10" height="2" fill="#e2e8f0"/>
    <rect x="14" y="1" width="4" height="2" fill="#f4c542"/>
    <rect x="12" y="8" width="8" height="3" fill="#0f172a"/>
    <rect x="13" y="9" width="2" height="1" fill="#f4c542"/>
    <rect x="17" y="9" width="2" height="1" fill="#f4c542"/>
    <!-- Armor -->
    <rect x="9" y="14" width="14" height="10" fill="#64748b"/>
    <rect x="11" y="15" width="10" height="6" fill="#94a3b8"/>
    <rect x="15" y="16" width="2" height="5" fill="#f4c542"/>
    <!-- Sword -->
    <rect x="24" y="7" width="3" height="12" fill="#e2e8f0"/>
    <rect x="22" y="17" width="7" height="2" fill="#f4c542"/>
    <rect x="24" y="19" width="3" height="4" fill="#7c4e2a"/>
    <!-- Shield -->
    <rect x="4" y="15" width="6" height="8" fill="#475569"/>
    <rect x="5" y="16" width="4" height="6" fill="#94a3b8"/>
    <rect x="6" y="18" width="2" height="2" fill="#f4c542"/>
    <!-- Boots -->
    <rect x="10" y="24" width="5" height="6" fill="#334155"/>
    <rect x="17" y="24" width="5" height="6" fill="#334155"/>
  </svg>`;
}

export function getEnemySvg(enemySprite) {
  switch (enemySprite) {
    case 'goblin':
      return `<svg ${BASE} viewBox="0 0 32 32" class="sprite sprite-actor">
        <rect x="6" y="8" width="5" height="3" fill="#4d7c0f"/>
        <rect x="21" y="8" width="5" height="3" fill="#4d7c0f"/>
        <rect x="10" y="6" width="12" height="10" fill="#65a30d"/>
        <rect x="12" y="9" width="3" height="3" fill="#facc15"/>
        <rect x="17" y="9" width="3" height="3" fill="#facc15"/>
        <rect x="13" y="10" width="1" height="1" fill="#1a2e05"/>
        <rect x="18" y="10" width="1" height="1" fill="#1a2e05"/>
        <rect x="13" y="13" width="6" height="2" fill="#365314"/>
        <rect x="9" y="16" width="14" height="9" fill="#713f12"/>
        <rect x="11" y="17" width="10" height="6" fill="#854d0e"/>
        <rect x="23" y="16" width="5" height="2" fill="#e2e8f0"/>
        <rect x="20" y="18" width="4" height="3" fill="#4d7c0f"/>
        <rect x="5" y="19" width="5" height="6" fill="#f4c542"/>
        <rect x="10" y="25" width="4" height="5" fill="#4d7c0f"/>
        <rect x="18" y="25" width="4" height="5" fill="#4d7c0f"/>
      </svg>`;
    case 'cave_spider':
      return `<svg ${BASE} viewBox="0 0 32 32" class="sprite sprite-actor">
        <!-- Legs -->
        <rect x="3" y="10" width="6" height="2" fill="#312e81"/>
        <rect x="2" y="12" width="2" height="6" fill="#312e81"/>
        <rect x="23" y="10" width="6" height="2" fill="#312e81"/>
        <rect x="28" y="12" width="2" height="6" fill="#312e81"/>
        <rect x="4" y="19" width="6" height="2" fill="#312e81"/>
        <rect x="2" y="21" width="2" height="6" fill="#312e81"/>
        <rect x="22" y="19" width="6" height="2" fill="#312e81"/>
        <rect x="28" y="21" width="2" height="6" fill="#312e81"/>
        <!-- Body -->
        <rect x="8" y="10" width="16" height="14" fill="#1e1b4b"/>
        <rect x="10" y="12" width="12" height="10" fill="#3b0764"/>
        <rect x="14" y="13" width="4" height="4" fill="#a855f7"/>
        <!-- Eyes -->
        <rect x="11" y="19" width="2" height="2" fill="#ef4444"/>
        <rect x="19" y="19" width="2" height="2" fill="#ef4444"/>
        <rect x="14" y="20" width="1" height="1" fill="#f87171"/>
        <rect x="17" y="20" width="1" height="1" fill="#f87171"/>
        <!-- Fangs -->
        <rect x="12" y="24" width="2" height="4" fill="#c084fc"/>
        <rect x="18" y="24" width="2" height="4" fill="#c084fc"/>
      </svg>`;
    case 'shadow_beast':
      return `<svg ${BASE} viewBox="0 0 32 32" class="sprite sprite-actor">
        <!-- Horns -->
        <rect x="5" y="2" width="4" height="6" fill="#4c1d95"/>
        <rect x="23" y="2" width="4" height="6" fill="#4c1d95"/>
        <!-- Bulk -->
        <rect x="6" y="6" width="20" height="20" fill="#0f0a1a"/>
        <rect x="4" y="10" width="24" height="12" fill="#1e1033"/>
        <rect x="8" y="8" width="16" height="16" fill="#2e1065"/>
        <!-- Glowing Eyes -->
        <rect x="9" y="11" width="5" height="3" fill="#ef4444"/>
        <rect x="18" y="11" width="5" height="3" fill="#ef4444"/>
        <rect x="11" y="12" width="2" height="1" fill="#fecaca"/>
        <rect x="19" y="12" width="2" height="1" fill="#fecaca"/>
        <!-- Maw -->
        <rect x="10" y="18" width="12" height="4" fill="#09030f"/>
        <rect x="11" y="18" width="2" height="2" fill="#e2e8f0"/>
        <rect x="15" y="18" width="2" height="2" fill="#e2e8f0"/>
        <rect x="19" y="18" width="2" height="2" fill="#e2e8f0"/>
        <!-- Claws -->
        <rect x="3" y="22" width="5" height="5" fill="#7e22ce"/>
        <rect x="24" y="22" width="5" height="5" fill="#7e22ce"/>
      </svg>`;
    case 'dungeon_guardian':
      return `<svg ${BASE} viewBox="0 0 40 40" class="sprite sprite-boss">
        <!-- Crown / Pauldrons -->
        <rect x="10" y="2" width="20" height="4" fill="#f4c542"/>
        <rect x="12" y="0" width="3" height="3" fill="#f4c542"/>
        <rect x="18" y="0" width="4" height="3" fill="#ef4444"/>
        <rect x="25" y="0" width="3" height="3" fill="#f4c542"/>
        <!-- Armor Body -->
        <rect x="6" y="8" width="28" height="24" fill="#27272a"/>
        <rect x="2" y="10" width="8" height="10" fill="#52525b"/>
        <rect x="30" y="10" width="8" height="10" fill="#52525b"/>
        <!-- Helm -->
        <rect x="12" y="6" width="16" height="11" fill="#3f3f46"/>
        <rect x="14" y="10" width="12" height="4" fill="#09090b"/>
        <rect x="15" y="11" width="4" height="2" fill="#ef4444"/>
        <rect x="21" y="11" width="4" height="2" fill="#ef4444"/>
        <!-- Core Rune -->
        <rect x="15" y="19" width="10" height="10" fill="#18181b"/>
        <rect x="17" y="21" width="6" height="6" fill="#a855f7"/>
        <rect x="19" y="23" width="2" height="2" fill="#f3e8ff"/>
        <!-- Chains & Hammer -->
        <rect x="32" y="18" width="6" height="14" fill="#71717a"/>
        <rect x="30" y="14" width="10" height="6" fill="#991b1b"/>
        <rect x="10" y="32" width="7" height="7" fill="#3f3f46"/>
        <rect x="23" y="32" width="7" height="7" fill="#3f3f46"/>
      </svg>`;
    case 'skeleton':
    default:
      return `<svg ${BASE} viewBox="0 0 32 32" class="sprite sprite-actor">
        <rect x="10" y="4" width="12" height="10" fill="#e5e7eb"/>
        <rect x="12" y="8" width="3" height="3" fill="#111827"/>
        <rect x="17" y="8" width="3" height="3" fill="#111827"/>
        <rect x="15" y="11" width="2" height="1" fill="#111827"/>
        <rect x="12" y="14" width="8" height="2" fill="#d1d5db"/>
        <rect x="10" y="17" width="12" height="2" fill="#f3f4f6"/>
        <rect x="11" y="20" width="10" height="2" fill="#e5e7eb"/>
        <rect x="14" y="16" width="4" height="9" fill="#d1d5db"/>
        <rect x="23" y="8" width="2" height="12" fill="#9ca3af"/>
        <rect x="21" y="18" width="6" height="2" fill="#78350f"/>
        <rect x="6" y="16" width="4" height="7" fill="#4b5563"/>
        <rect x="11" y="25" width="3" height="6" fill="#e5e7eb"/>
        <rect x="18" y="25" width="3" height="6" fill="#e5e7eb"/>
      </svg>`;
  }
}

export function getEventSvg(type) {
  switch (type) {
    case 'chest_cursed':
      return `<svg ${BASE} viewBox="0 0 40 32" class="sprite sprite-event">
        <rect x="4" y="8" width="32" height="20" fill="#3b0764"/>
        <rect x="6" y="6" width="28" height="6" fill="#6b21a8"/>
        <rect x="4" y="16" width="32" height="3" fill="#f4c542"/>
        <rect x="17" y="14" width="6" height="7" fill="#c084fc"/>
        <rect x="19" y="16" width="2" height="3" fill="#0d0b14"/>
        <rect x="8" y="10" width="3" height="3" fill="#e9d5ff"/>
        <rect x="29" y="10" width="3" height="3" fill="#e9d5ff"/>
        <rect x="6" y="28" width="28" height="2" fill="#1f102f"/>
      </svg>`;
    case 'chest':
      return `<svg ${BASE} viewBox="0 0 40 32" class="sprite sprite-event">
        <rect x="4" y="8" width="32" height="20" fill="#78350f"/>
        <rect x="6" y="6" width="28" height="6" fill="#b45309"/>
        <rect x="4" y="15" width="32" height="3" fill="#f4c542"/>
        <rect x="8" y="8" width="3" height="20" fill="#f4c542"/>
        <rect x="29" y="8" width="3" height="20" fill="#f4c542"/>
        <rect x="17" y="14" width="6" height="7" fill="#fde68a"/>
        <rect x="19" y="16" width="2" height="3" fill="#451a03"/>
        <rect x="6" y="28" width="28" height="2" fill="#451a03"/>
      </svg>`;
    case 'trap':
      return `<svg ${BASE} viewBox="0 0 40 32" class="sprite sprite-event">
        <rect x="2" y="24" width="36" height="6" fill="#334155"/>
        <rect x="6" y="14" width="4" height="10" fill="#94a3b8"/>
        <rect x="7" y="10" width="2" height="4" fill="#ef4444"/>
        <rect x="14" y="12" width="4" height="12" fill="#cbd5e1"/>
        <rect x="15" y="8" width="2" height="4" fill="#ef4444"/>
        <rect x="22" y="14" width="4" height="10" fill="#94a3b8"/>
        <rect x="23" y="10" width="2" height="4" fill="#ef4444"/>
        <rect x="30" y="13" width="4" height="11" fill="#cbd5e1"/>
        <rect x="31" y="9" width="2" height="4" fill="#ef4444"/>
      </svg>`;
    case 'shrine':
      return `<svg ${BASE} viewBox="0 0 40 36" class="sprite sprite-event">
        <rect x="12" y="4" width="16" height="18" fill="#4c1d95"/>
        <rect x="14" y="6" width="12" height="14" fill="#6d28d9"/>
        <rect x="18" y="9" width="4" height="8" fill="#e9d5ff"/>
        <rect x="16" y="11" width="8" height="4" fill="#c084fc"/>
        <rect x="8" y="22" width="24" height="6" fill="#334155"/>
        <rect x="4" y="28" width="32" height="6" fill="#1e293b"/>
        <rect x="6" y="24" width="2" height="4" fill="#f4c542"/>
        <rect x="32" y="24" width="2" height="4" fill="#f4c542"/>
      </svg>`;
    case 'merchant':
      return `<svg ${BASE} viewBox="0 0 40 36" class="sprite sprite-event">
        <rect x="12" y="4" width="16" height="12" fill="#312e81"/>
        <rect x="14" y="8" width="12" height="6" fill="#09090b"/>
        <rect x="16" y="10" width="2" height="2" fill="#f4c542"/>
        <rect x="22" y="10" width="2" height="2" fill="#f4c542"/>
        <rect x="10" y="16" width="20" height="12" fill="#4c1d95"/>
        <rect x="4" y="26" width="32" height="8" fill="#78350f"/>
        <rect x="8" y="22" width="5" height="4" fill="#f4c542"/>
        <rect x="17" y="21" width="4" height="5" fill="#ef4444"/>
        <rect x="26" y="22" width="5" height="4" fill="#5eead4"/>
      </svg>`;
    default:
      return getEventSvg('chest');
  }
}

export function getItemSvg(icon = 'coin_pouch') {
  const map = {
    coin_pouch: `<rect x="4" y="5" width="8" height="8" fill="#d4941a"/><rect x="5" y="6" width="6" height="6" fill="#f4c542"/><rect x="6" y="3" width="4" height="2" fill="#92400e"/>`,
    potion: `<rect x="6" y="2" width="4" height="3" fill="#cbd5e1"/><rect x="4" y="6" width="8" height="8" fill="#b91c1c"/><rect x="5" y="7" width="6" height="6" fill="#ef4444"/><rect x="5" y="7" width="2" height="2" fill="#fca5a5"/>`,
    antidote: `<rect x="6" y="2" width="4" height="3" fill="#cbd5e1"/><rect x="4" y="6" width="8" height="8" fill="#0f766e"/><rect x="5" y="7" width="6" height="6" fill="#2dd4bf"/><rect x="5" y="7" width="2" height="2" fill="#ccfbf1"/>`,
    bread: `<rect x="2" y="6" width="12" height="7" fill="#92400e"/><rect x="3" y="5" width="10" height="6" fill="#d97706"/><rect x="5" y="7" width="2" height="2" fill="#fde68a"/><rect x="9" y="7" width="2" height="2" fill="#fde68a"/>`,
    dagger: `<rect x="10" y="2" width="3" height="8" fill="#e2e8f0"/><rect x="8" y="9" width="7" height="2" fill="#f4c542"/><rect x="10" y="11" width="2" height="3" fill="#78350f"/>`,
    shield_charm: `<rect x="3" y="2" width="10" height="9" fill="#0284c7"/><rect x="5" y="4" width="6" height="6" fill="#38bdf8"/><rect x="5" y="11" width="6" height="3" fill="#0369a1"/>`,
    bomb: `<rect x="3" y="5" width="10" height="9" fill="#1e293b"/><rect x="5" y="7" width="4" height="4" fill="#475569"/><rect x="7" y="3" width="3" height="2" fill="#9ca3af"/><rect x="10" y="2" width="2" height="2" fill="#f97316"/>`,
    smoke_bomb: `<rect x="3" y="5" width="10" height="9" fill="#475569"/><rect x="5" y="7" width="6" height="5" fill="#94a3b8"/><rect x="7" y="2" width="4" height="3" fill="#e2e8f0"/>`,
    glove: `<rect x="4" y="4" width="8" height="9" fill="#78350f"/><rect x="5" y="3" width="2" height="3" fill="#b45309"/><rect x="8" y="3" width="2" height="3" fill="#b45309"/><rect x="4" y="11" width="8" height="2" fill="#f4c542"/>`,
    ring: `<rect x="4" y="4" width="8" height="9" fill="#f4c542"/><rect x="6" y="6" width="4" height="5" fill="#120d1b"/><rect x="6" y="2" width="4" height="3" fill="#60a5fa"/>`,
    key: `<rect x="3" y="3" width="5" height="5" fill="#f4c542"/><rect x="5" y="5" width="2" height="2" fill="#120d1b"/><rect x="8" y="5" width="6" height="2" fill="#f4c542"/><rect x="11" y="7" width="2" height="3" fill="#f4c542"/>`,
    ruby: `<rect x="5" y="2" width="6" height="3" fill="#f87171"/><rect x="3" y="5" width="10" height="6" fill="#dc2626"/><rect x="5" y="11" width="6" height="3" fill="#991b1b"/><rect x="5" y="5" width="3" height="2" fill="#fecaca"/>`,
    idol: `<rect x="5" y="2" width="6" height="12" fill="#059669"/><rect x="4" y="5" width="8" height="6" fill="#10b981"/><rect x="6" y="4" width="1" height="2" fill="#d1fae5"/><rect x="9" y="4" width="1" height="2" fill="#d1fae5"/>`,
    lantern: `<rect x="5" y="2" width="6" height="2" fill="#64748b"/><rect x="4" y="4" width="8" height="9" fill="#475569"/><rect x="6" y="6" width="4" height="5" fill="#f4c542"/><rect x="4" y="13" width="8" height="2" fill="#334155"/>`,
    skull: `<rect x="3" y="3" width="10" height="8" fill="#e9d5ff"/><rect x="5" y="6" width="2" height="2" fill="#4c1d95"/><rect x="9" y="6" width="2" height="2" fill="#4c1d95"/><rect x="5" y="11" width="6" height="3" fill="#c084fc"/>`,
    sunblade: `<rect x="7" y="1" width="3" height="10" fill="#fde68a"/><rect x="4" y="10" width="9" height="2" fill="#f4c542"/><rect x="7" y="12" width="3" height="3" fill="#b45309"/>`,
    dice: `<rect x="3" y="3" width="10" height="10" fill="#e2e8f0"/><rect x="5" y="5" width="2" height="2" fill="#1e293b"/><rect x="9" y="5" width="2" height="2" fill="#1e293b"/><rect x="7" y="7" width="2" height="2" fill="#7e22ce"/><rect x="5" y="9" width="2" height="2" fill="#1e293b"/><rect x="9" y="9" width="2" height="2" fill="#1e293b"/>`,
    feather: `<rect x="8" y="2" width="5" height="5" fill="#f97316"/><rect x="5" y="5" width="6" height="6" fill="#f4c542"/><rect x="3" y="10" width="4" height="4" fill="#ef4444"/><rect x="2" y="13" width="2" height="2" fill="#fef3c7"/>`,
    crown: `<rect x="2" y="6" width="12" height="7" fill="#d4941a"/><rect x="2" y="4" width="3" height="3" fill="#f4c542"/><rect x="6" y="2" width="4" height="5" fill="#f4c542"/><rect x="11" y="4" width="3" height="3" fill="#f4c542"/><rect x="7" y="7" width="2" height="3" fill="#ef4444"/>`,
    compass: `<rect x="3" y="3" width="10" height="10" fill="#b45309"/><rect x="4" y="4" width="8" height="8" fill="#1e1b4b"/><rect x="7" y="5" width="2" height="6" fill="#f4c542"/><rect x="7" y="5" width="2" height="3" fill="#ef4444"/>`,
    heart_upgrade: `<rect x="3" y="4" width="4" height="4" fill="#ef4444"/><rect x="9" y="4" width="4" height="4" fill="#ef4444"/><rect x="3" y="6" width="10" height="4" fill="#ef4444"/><rect x="5" y="10" width="6" height="2" fill="#dc2626"/><rect x="7" y="12" width="2" height="2" fill="#991b1b"/>`,
    lucky_upgrade: `<rect x="6" y="2" width="4" height="4" fill="#22c55e"/><rect x="2" y="6" width="4" height="4" fill="#4ade80"/><rect x="10" y="6" width="4" height="4" fill="#4ade80"/><rect x="6" y="6" width="4" height="4" fill="#16a34a"/><rect x="7" y="10" width="2" height="4" fill="#15803d"/>`,
    gold_upgrade: `<rect x="3" y="4" width="10" height="9" fill="#f4c542"/><rect x="5" y="6" width="6" height="5" fill="#fde68a"/><rect x="7" y="2" width="2" height="2" fill="#f4c542"/>`,
    merchant_upgrade: `<rect x="3" y="5" width="10" height="8" fill="#a855f7"/><rect x="5" y="3" width="6" height="3" fill="#c084fc"/><rect x="6" y="7" width="4" height="4" fill="#f4c542"/>`,
    escape_upgrade: `<rect x="2" y="5" width="12" height="7" fill="#38bdf8"/><rect x="4" y="7" width="8" height="3" fill="#e0f2fe"/><rect x="2" y="8" width="2" height="1" fill="#0f172a"/><rect x="12" y="8" width="2" height="1" fill="#0f172a"/>`
  };
  return `<svg ${BASE} viewBox="0 0 16 16" class="sprite sprite-item">${map[icon] || map.coin_pouch}</svg>`;
}

export function getHeartSvg(filled = true) {
  return `<svg ${BASE} viewBox="0 0 12 11" class="sprite sprite-heart ${filled ? 'heart-full' : 'heart-empty'}">
    <path d="M2 1h3v1h2V1h3v1h1v4h-1v1H9v1H8v1H7v1H5V9H4V8H3V7H2V6H1V2h1V1z" fill="${filled ? '#ef4444' : '#31253a'}"/>
    ${filled ? '<rect x="3" y="3" width="2" height="2" fill="#fca5a5"/>' : ''}
  </svg>`;
}

export function getCoinSvg() {
  return `<svg ${BASE} viewBox="0 0 12 12" class="sprite sprite-coin">
    <rect x="3" y="1" width="6" height="10" fill="#d4941a"/>
    <rect x="1" y="3" width="10" height="6" fill="#d4941a"/>
    <rect x="3" y="2" width="6" height="8" fill="#f4c542"/>
    <rect x="2" y="3" width="8" height="6" fill="#f4c542"/>
    <rect x="5" y="4" width="2" height="4" fill="#fef08a"/>
  </svg>`;
}
