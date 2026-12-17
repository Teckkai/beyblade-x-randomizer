import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Copy,
  Dices,
  Layers,
  RotateCcw,
  Sparkles,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import rawCatalog from './data/parts.json';
import type { AppMode, ComboResult, LockState, PartsCatalog, SeriesKey } from './types';
import {
  formatComboName,
  getFilteredBlades,
  getSeriesAccent,
  randomPreviewItem,
  rollDeckCombos,
  rollSingleCombo,
} from './utils/randomizer';
import { playSlotLock, playTick, vibrate } from './utils/sound';
import { SlotReel } from './components/SlotReel';
import { DeckCard } from './components/DeckCard';

const catalog = rawCatalog as PartsCatalog;

const SERIES_OPTIONS: { key: SeriesKey; label: string; hint: string }[] = [
  { key: 'BX', label: 'BX', hint: 'Basic + X-Over' },
  { key: 'UX', label: 'UX', hint: 'Unique Line' },
  { key: 'CX', label: 'CX', hint: 'Stock Blades' },
  { key: 'COLLAB', label: 'Collab', hint: 'Special' },
];

// Exact 2.0-second staggered lock-in timeline
const BLADE_LOCK_MS = 1050;
const RATCHET_LOCK_MS = 1520;
const BIT_LOCK_MS = 2000;
const TICK_MS = 72;

export function App() {
  const [mode, setMode] = useState<AppMode>('single');
  const [selectedSeries, setSelectedSeries] = useState<SeriesKey[]>(['BX', 'UX', 'CX']);
  const [soundOn, setSoundOn] = useState(false);

  // Single Bey state
  const [singleCombo, setSingleCombo] = useState<ComboResult>(() =>
    rollSingleCombo(catalog, ['BX', 'UX', 'CX'], null, { blade: false, ratchet: false, bit: false })
  );
  const [displaySingle, setDisplaySingle] = useState<ComboResult>(singleCombo);
  const [locks, setLocks] = useState<LockState>({ blade: false, ratchet: false, bit: false });
  const [slotSpinning, setSlotSpinning] = useState({ blade: false, ratchet: false, bit: false });
  const [slotJustLocked, setSlotJustLocked] = useState({ blade: false, ratchet: false, bit: false });

  // 3v3 Deck state
  const [deckCombos, setDeckCombos] = useState<ComboResult[]>(() =>
    rollDeckCombos(catalog, ['BX', 'UX', 'CX'], [], [false, false, false])
  );
  const [displayDeck, setDisplayDeck] = useState<ComboResult[]>(deckCombos);
  const [deckLocks, setDeckLocks] = useState<boolean[]>([false, false, false]);
  const [deckSpinning, setDeckSpinning] = useState<boolean[]>([false, false, false]);
  const [deckJustLocked, setDeckJustLocked] = useState<boolean[]>([false, false, false]);

  const [isRolling, setIsRolling] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rollCount, setRollCount] = useState(0);

  const timersRef = useRef<number[]>([]);

  const seriesCounts = useMemo(() => {
    const counts: Record<SeriesKey, number> = { BX: 0, UX: 0, CX: 0, COLLAB: 0 };
    for (const b of catalog.blades) {
      counts[b.series] += 1;
    }
    return counts;
  }, []);

  const activeBladePool = useMemo(
    () => getFilteredBlades(catalog, selectedSeries),
    [selectedSeries]
  );

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
      window.clearInterval(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const toggleSeries = (key: SeriesKey) => {
    if (isRolling) return;
    setSelectedSeries((prev) => {
      if (prev.includes(key)) {
        // Keep at least one series selected
        if (prev.length === 1) return prev;
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const handleModeSwitch = (nextMode: AppMode) => {
    if (isRolling || nextMode === mode) return;
    setMode(nextMode);
    setCopied(false);
  };

  const triggerSingleRoll = () => {
    if (isRolling) return;
    if (locks.blade && locks.ratchet && locks.bit) {
      // All locked — gentle feedback, nothing to roll
      vibrate([30, 30, 30], soundOn);
      return;
    }

    clearTimers();
    setIsRolling(true);
    setCopied(false);
    vibrate(15, soundOn);

    const target = rollSingleCombo(catalog, selectedSeries, singleCombo, locks);
    setSingleCombo(target);

    const spinBlade = !locks.blade;
    const spinRatchet = !locks.ratchet;
    const spinBit = !locks.bit;

    setSlotSpinning({ blade: spinBlade, ratchet: spinRatchet, bit: spinBit });
    setSlotJustLocked({ blade: false, ratchet: false, bit: false });

    const bladePool = activeBladePool.length > 0 ? activeBladePool : catalog.blades;
    let bladeDone = !spinBlade;
    let ratchetDone = !spinRatchet;
    let bitDone = !spinBit;

    const intervalId = window.setInterval(() => {
      playTick(soundOn);
      setDisplaySingle(() => ({
        blade: bladeDone ? target.blade : randomPreviewItem(bladePool),
        ratchet: ratchetDone ? target.ratchet : randomPreviewItem(catalog.ratchets),
        bit: bitDone ? target.bit : randomPreviewItem(catalog.bits),
      }));
    }, TICK_MS);
    timersRef.current.push(intervalId);

    // Stage 1: Blade locks in
    const t1 = window.setTimeout(() => {
      if (spinBlade) {
        bladeDone = true;
        setSlotSpinning((s) => ({ ...s, blade: false }));
        setDisplaySingle((prev) => ({ ...prev, blade: target.blade }));
        setSlotJustLocked((s) => ({ ...s, blade: true }));
        playSlotLock(0, soundOn);
      }
    }, BLADE_LOCK_MS);
    timersRef.current.push(t1);

    // Stage 2: Ratchet locks in
    const t2 = window.setTimeout(() => {
      if (spinRatchet) {
        ratchetDone = true;
        setSlotSpinning((s) => ({ ...s, ratchet: false }));
        setDisplaySingle((prev) => ({ ...prev, ratchet: target.ratchet }));
        setSlotJustLocked((s) => ({ ...s, ratchet: true }));
        playSlotLock(1, soundOn);
      }
    }, RATCHET_LOCK_MS);
    timersRef.current.push(t2);

    // Stage 3: Bit locks in at 2.0s
    const t3 = window.setTimeout(() => {
      window.clearInterval(intervalId);
      bitDone = true;
      setSlotSpinning({ blade: false, ratchet: false, bit: false });
      setDisplaySingle(target);
      if (spinBit) {
        setSlotJustLocked((s) => ({ ...s, bit: true }));
      }
      playSlotLock(2, soundOn);
      setIsRolling(false);
      setRollCount((c) => c + 1);

      const tClear = window.setTimeout(() => {
        setSlotJustLocked({ blade: false, ratchet: false, bit: false });
      }, 450);
      timersRef.current.push(tClear);
    }, BIT_LOCK_MS);
    timersRef.current.push(t3);
  };

  const triggerDeckRoll = () => {
    if (isRolling) return;
    if (deckLocks.every(Boolean)) {
      vibrate([30, 30, 30], soundOn);
      return;
    }

    clearTimers();
    setIsRolling(true);
    setCopied(false);
    vibrate(15, soundOn);

    const targetDeck = rollDeckCombos(catalog, selectedSeries, deckCombos, deckLocks);
    setDeckCombos(targetDeck);

    const spinning = deckLocks.map((locked) => !locked);
    setDeckSpinning(spinning);
    setDeckJustLocked([false, false, false]);

    const bladePool = activeBladePool.length > 0 ? activeBladePool : catalog.blades;
    const done = [...deckLocks];

    const intervalId = window.setInterval(() => {
      playTick(soundOn);
      setDisplayDeck((prev) =>
        prev.map((_item, idx) =>
          done[idx]
            ? targetDeck[idx]
            : {
                blade: randomPreviewItem(bladePool),
                ratchet: randomPreviewItem(catalog.ratchets),
                bit: randomPreviewItem(catalog.bits),
              }
        )
      );
    }, TICK_MS);
    timersRef.current.push(intervalId);

    const lockTimes = [BLADE_LOCK_MS, RATCHET_LOCK_MS, BIT_LOCK_MS];
    lockTimes.forEach((ms, idx) => {
      const t = window.setTimeout(() => {
        done[idx] = true;
        setDeckSpinning((s) => s.map((v, i) => (i === idx ? false : v)));
        setDisplayDeck((prev) => prev.map((v, i) => (i === idx ? targetDeck[idx] : v)));
        if (!deckLocks[idx]) {
          setDeckJustLocked((s) => s.map((v, i) => (i === idx ? true : v)));
          playSlotLock(idx as 0 | 1 | 2, soundOn);
        }
        if (idx === 2) {
          window.clearInterval(intervalId);
          setIsRolling(false);
          setRollCount((c) => c + 1);
          const tClear = window.setTimeout(() => {
            setDeckJustLocked([false, false, false]);
          }, 450);
          timersRef.current.push(tClear);
        }
      }, ms);
      timersRef.current.push(t);
    });
  };

  const handleRandomize = () => {
    if (mode === 'single') {
      triggerSingleRoll();
    } else {
      triggerDeckRoll();
    }
  };

  const hasAnyLock =
    mode === 'single'
      ? locks.blade || locks.ratchet || locks.bit
      : deckLocks.some(Boolean);

  const unlockAll = () => {
    if (isRolling) return;
    if (mode === 'single') {
      setLocks({ blade: false, ratchet: false, bit: false });
    } else {
      setDeckLocks([false, false, false]);
    }
  };

  const handleCopy = async () => {
    const text =
      mode === 'single'
        ? formatComboName(singleCombo)
        : deckCombos.map((c, i) => `Bey ${i + 1}: ${formatComboName(c)}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      vibrate(15, soundOn);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for non-HTTPS mobile contexts
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const singleComboText = formatComboName(displaySingle);

  return (
    <div className="app-shell">
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-glow bg-glow--top" aria-hidden="true" />
      <div className="bg-glow bg-glow--bottom" aria-hidden="true" />

      <div className="app-container">
        {/* Top Brand & Mode Header */}
        <header className="top-header">
          <div className="brand-block">
            <div className="brand-badge">
              <Sparkles size={14} />
              <span>BEY X ZON</span>
            </div>
            <h1 className="brand-title">COMBO RANDOMIZER</h1>
          </div>

          <div className="header-controls">
            <div className="mode-switch" role="tablist" aria-label="Randomizer mode">
              {(['single', 'deck'] as AppMode[]).map((m) => {
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleModeSwitch(m)}
                    className={`mode-btn ${active ? 'mode-btn--active' : ''}`}
                    disabled={isRolling}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-mode-pill"
                        className="mode-pill-bg"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      />
                    )}
                    <span className="mode-btn-text">
                      {m === 'single' ? '1 BEY' : '3v3 DECK'}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className={`icon-btn ${soundOn ? 'icon-btn--on' : ''}`}
              onClick={() => setSoundOn((v) => !v)}
              aria-label={soundOn ? 'Mute sound & vibration' : 'Enable sound & vibration'}
              title={soundOn ? 'Sound & Haptics ON' : 'Sound & Haptics OFF'}
            >
              {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
          </div>
        </header>

        {/* Series Multi-Select Filter Bar */}
        <section className="filter-section" aria-label="Series filter">
          <div className="filter-header">
            <span className="filter-title">
              <Layers size={13} />
              SERIES FILTER
            </span>
            <span className="pool-counter">
              {activeBladePool.length} Blades • {catalog.ratchets.length} Ratchets • {catalog.bits.length} Bits
            </span>
          </div>

          <div className="series-grid">
            {SERIES_OPTIONS.map((opt) => {
              const checked = selectedSeries.includes(opt.key);
              const accent = getSeriesAccent(opt.key);
              return (
                <motion.button
                  key={opt.key}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => toggleSeries(opt.key)}
                  disabled={isRolling}
                  className={`series-toggle ${checked ? 'series-toggle--checked' : ''}`}
                  style={
                    {
                      '--series-color': accent.color,
                      '--series-bg': accent.bg,
                      '--series-border': accent.border,
                    } as React.CSSProperties
                  }
                  aria-pressed={checked}
                >
                  <span className="series-check">
                    {checked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className="series-meta">
                    <span className="series-name">{opt.label}</span>
                    <span className="series-count">{seriesCounts[opt.key]}</span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Main Randomizer Stage */}
        <main className="main-stage">
          <AnimatePresence mode="wait">
            {mode === 'single' ? (
              <motion.div
                key="single-mode"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="single-stage"
              >
                {/* Official Combo Result Banner */}
                <div className={`combo-banner ${isRolling ? 'combo-banner--rolling' : ''}`}>
                  <div className="combo-banner-left">
                    <span className="combo-banner-kicker">
                      {isRolling ? 'SHUFFLING PARTS...' : 'SELECTED COMBO'}
                    </span>
                    <motion.div
                      key={isRolling ? 'rolling' : `${singleComboText}-${rollCount}`}
                      initial={isRolling ? false : { opacity: 0, y: 6, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="combo-banner-name"
                    >
                      {isRolling ? '⚡ • • • ⚡' : singleComboText}
                    </motion.div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={handleCopy}
                    disabled={isRolling}
                    className={`copy-btn ${copied ? 'copy-btn--copied' : ''}`}
                    aria-label="Copy combo name"
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    <span>{copied ? 'COPIED' : 'COPY'}</span>
                  </motion.button>
                </div>

                {/* Blade Hero Slot */}
                <SlotReel
                  slotType="blade"
                  label="BLADE"
                  item={displaySingle.blade}
                  isSpinning={slotSpinning.blade}
                  justLocked={slotJustLocked.blade}
                  isLocked={locks.blade}
                  onToggleLock={() =>
                    !isRolling && setLocks((l) => ({ ...l, blade: !l.blade }))
                  }
                />

                {/* Ratchet + Bit Side-by-Side Slots */}
                <div className="sub-slots-grid">
                  <SlotReel
                    slotType="ratchet"
                    label="RATCHET"
                    item={displaySingle.ratchet}
                    integratedLabel={
                      displaySingle.blade.ratchetIntegrated
                        ? 'Built-in'
                        : displaySingle.bit.isFused
                        ? 'Integrated'
                        : undefined
                    }
                    integratedSubtext={
                      displaySingle.blade.ratchetIntegrated
                        ? `Built into ${displaySingle.blade.name}`
                        : displaySingle.bit.isFused
                        ? `Fused with ${displaySingle.bit.name}`
                        : undefined
                    }
                    isSpinning={slotSpinning.ratchet}
                    justLocked={slotJustLocked.ratchet}
                    isLocked={locks.ratchet}
                    onToggleLock={() =>
                      !isRolling &&
                      displaySingle.ratchet &&
                      setLocks((l) => ({ ...l, ratchet: !l.ratchet }))
                    }
                  />

                  <SlotReel
                    slotType="bit"
                    label="BIT"
                    item={displaySingle.bit}
                    isSpinning={slotSpinning.bit}
                    justLocked={slotJustLocked.bit}
                    isLocked={locks.bit}
                    onToggleLock={() =>
                      !isRolling && setLocks((l) => ({ ...l, bit: !l.bit }))
                    }
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="deck-mode"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="deck-stage"
              >
                <div className="deck-banner">
                  <div>
                    <span className="combo-banner-kicker">3-ON-3 TOURNAMENT DECK</span>
                    <div className="deck-banner-sub">No duplicate Blade, Ratchet, or Bit</div>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={handleCopy}
                    disabled={isRolling}
                    className={`copy-btn ${copied ? 'copy-btn--copied' : ''}`}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    <span>{copied ? 'COPIED' : 'COPY 3v3'}</span>
                  </motion.button>
                </div>

                <div className="deck-list">
                  {displayDeck.map((combo, idx) => (
                    <DeckCard
                      key={idx}
                      index={idx}
                      combo={combo}
                      isSpinning={deckSpinning[idx]}
                      justLocked={deckJustLocked[idx]}
                      isLocked={deckLocks[idx]}
                      onToggleLock={() =>
                        !isRolling &&
                        setDeckLocks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                      }
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Sticky Thumb-Friendly Bottom Action Bar */}
      <div className="bottom-dock">
        <div className="bottom-dock-inner">
          {hasAnyLock && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              whileTap={{ scale: 0.94 }}
              onClick={unlockAll}
              disabled={isRolling}
              className="unlock-btn"
              title="Unlock all parts"
            >
              <Unlock size={18} />
            </motion.button>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: isRolling ? 1 : 1.015 }}
            whileTap={{ scale: isRolling ? 1 : 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 24 }}
            onClick={handleRandomize}
            disabled={isRolling}
            className={`roll-btn ${isRolling ? 'roll-btn--rolling' : ''}`}
          >
            <span className="roll-btn-shine" aria-hidden="true" />
            {isRolling ? (
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.55, ease: 'linear' }}
                className="roll-icon"
              >
                <RotateCcw size={21} strokeWidth={2.5} />
              </motion.span>
            ) : (
              <Dices size={22} strokeWidth={2.4} />
            )}
            <span className="roll-btn-text">
              {isRolling
                ? 'SHUFFLING...'
                : mode === 'single'
                ? 'RANDOMIZE COMBO'
                : 'RANDOMIZE 3v3 DECK'}
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export default App;
