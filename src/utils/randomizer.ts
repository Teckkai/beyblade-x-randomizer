import type {
  BladePart,
  ComboResult,
  LockState,
  PartsCatalog,
  RatchetPart,
  SeriesKey,
} from '../types';

function pickRandom<T>(items: T[], excludeId?: string): T {
  if (items.length === 0) {
    throw new Error('Cannot pick from empty pool');
  }
  if (items.length === 1) return items[0];
  const filtered = excludeId ? items.filter((i: unknown) => (i as { id: string }).id !== excludeId) : items;
  const pool = filtered.length > 0 ? filtered : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getFilteredBlades(catalog: PartsCatalog, selectedSeries: SeriesKey[]): BladePart[] {
  const set = new Set(selectedSeries);
  return catalog.blades.filter((b) => set.has(b.series));
}

export function rollSingleCombo(
  catalog: PartsCatalog,
  selectedSeries: SeriesKey[],
  current: ComboResult | null,
  locks: LockState,
  usedIds?: { blades: Set<string>; ratchets: Set<string>; bits: Set<string> }
): ComboResult {
  let bladePool = getFilteredBlades(catalog, selectedSeries).filter(
    (b) => !usedIds || !usedIds.blades.has(b.id)
  );
  // If user locked a separate ratchet or a fused bit, avoid ratchet-integrated blades
  if ((locks.ratchet && current?.ratchet) || (locks.bit && current?.bit.isFused)) {
    const compat = bladePool.filter((b) => !b.ratchetIntegrated);
    if (compat.length > 0) bladePool = compat;
  }
  const effectiveBladePool = bladePool.length > 0 ? bladePool : getFilteredBlades(catalog, selectedSeries);

  const blade =
    locks.blade && current
      ? current.blade
      : pickRandom(effectiveBladePool, current?.blade.id);

  // Determine valid bits: exclude fused bits if ratchet is locked, blade is simple-ratchet-only, or blade has a built-in ratchet
  let bitPool = catalog.bits.filter((b) => !usedIds || !usedIds.bits.has(b.id));
  if ((locks.ratchet && current?.ratchet) || blade.simpleRatchetOnly || blade.ratchetIntegrated) {
    bitPool = bitPool.filter((b) => !b.isFused);
  }
  if (bitPool.length === 0) {
    bitPool = blade.ratchetIntegrated || blade.simpleRatchetOnly
      ? catalog.bits.filter((b) => !b.isFused)
      : catalog.bits;
  }

  const bit =
    locks.bit && current && !(blade.ratchetIntegrated && current.bit.isFused)
      ? current.bit
      : pickRandom(bitPool, current?.bit.id);

  // Determine valid ratchet
  let ratchet: RatchetPart | null;
  if (blade.ratchetIntegrated || bit.isFused) {
    ratchet = null;
  } else {
    let ratchetPool = catalog.ratchets.filter((r) => !usedIds || !usedIds.ratchets.has(r.id));
    if (blade.simpleRatchetOnly) {
      ratchetPool = ratchetPool.filter((r) => r.simpleType);
    }
    if (ratchetPool.length === 0) {
      ratchetPool = blade.simpleRatchetOnly
        ? catalog.ratchets.filter((r) => r.simpleType)
        : catalog.ratchets;
    }

    if (locks.ratchet && current?.ratchet && (!blade.simpleRatchetOnly || current.ratchet.simpleType)) {
      ratchet = current.ratchet;
    } else {
      ratchet = pickRandom(ratchetPool, current?.ratchet?.id);
    }
  }

  return { blade, ratchet, bit };
}

export function rollDeckCombos(
  catalog: PartsCatalog,
  selectedSeries: SeriesKey[],
  currentDeck: ComboResult[],
  deckLocks: boolean[]
): ComboResult[] {
  const used = {
    blades: new Set<string>(),
    ratchets: new Set<string>(),
    bits: new Set<string>(),
  };

  // Reserve locked Bey slots first so unlocked slots never collide with them
  for (let i = 0; i < 3; i++) {
    if (deckLocks[i] && currentDeck[i]) {
      used.blades.add(currentDeck[i].blade.id);
      if (currentDeck[i].ratchet) used.ratchets.add(currentDeck[i].ratchet!.id);
      used.bits.add(currentDeck[i].bit.id);
    }
  }

  const nextDeck: ComboResult[] = [];
  for (let i = 0; i < 3; i++) {
    if (deckLocks[i] && currentDeck[i]) {
      nextDeck.push(currentDeck[i]);
    } else {
      const rolled = rollSingleCombo(
        catalog,
        selectedSeries,
        currentDeck[i] ?? null,
        { blade: false, ratchet: false, bit: false },
        used
      );
      used.blades.add(rolled.blade.id);
      if (rolled.ratchet) used.ratchets.add(rolled.ratchet.id);
      used.bits.add(rolled.bit.id);
      nextDeck.push(rolled);
    }
  }
  return nextDeck;
}

export function formatComboName(combo: ComboResult): string {
  if (combo.bit.isFused || !combo.ratchet) {
    return `${combo.blade.name} ${combo.bit.code}`;
  }
  return `${combo.blade.name} ${combo.ratchet.name}${combo.bit.code}`;
}

export function getSeriesAccent(series: SeriesKey): {
  label: string;
  color: string;
  bg: string;
  border: string;
  glow: string;
} {
  switch (series) {
    case 'BX':
      return {
        label: 'BX',
        color: '#00e5ff',
        bg: 'rgba(0, 229, 255, 0.14)',
        border: 'rgba(0, 229, 255, 0.45)',
        glow: 'rgba(0, 229, 255, 0.28)',
      };
    case 'UX':
      return {
        label: 'UX',
        color: '#a3ff12',
        bg: 'rgba(163, 255, 18, 0.14)',
        border: 'rgba(163, 255, 18, 0.45)',
        glow: 'rgba(163, 255, 18, 0.26)',
      };
    case 'CX':
      return {
        label: 'CX',
        color: '#ffb800',
        bg: 'rgba(255, 184, 0, 0.15)',
        border: 'rgba(255, 184, 0, 0.5)',
        glow: 'rgba(255, 184, 0, 0.28)',
      };
    case 'COLLAB':
      return {
        label: 'COLLAB',
        color: '#ff3d9a',
        bg: 'rgba(255, 61, 154, 0.15)',
        border: 'rgba(255, 61, 154, 0.48)',
        glow: 'rgba(255, 61, 154, 0.28)',
      };
  }
}

export function randomPreviewItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
