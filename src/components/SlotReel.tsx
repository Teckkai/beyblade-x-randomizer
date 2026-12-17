import { AnimatePresence, motion } from 'motion/react';
import { Lock, Unlock, Link2 } from 'lucide-react';
import type { BitPart, BladePart, RatchetPart } from '../types';
import { getSeriesAccent } from '../utils/randomizer';

interface SlotReelProps {
  slotType: 'blade' | 'ratchet' | 'bit';
  label: string;
  item: BladePart | RatchetPart | BitPart | null;
  isSpinning: boolean;
  justLocked: boolean;
  isLocked: boolean;
  onToggleLock: () => void;
  integratedLabel?: string;
  integratedSubtext?: string;
}

export function SlotReel({
  slotType,
  label,
  item,
  isSpinning,
  justLocked,
  isLocked,
  onToggleLock,
  integratedLabel,
  integratedSubtext,
}: SlotReelProps) {
  const isBlade = slotType === 'blade';
  const bladeItem = isBlade && item ? (item as BladePart) : null;
  const bitItem = slotType === 'bit' && item ? (item as BitPart) : null;
  const accent = bladeItem
    ? getSeriesAccent(bladeItem.series)
    : slotType === 'ratchet'
    ? {
        color: '#7dd3fc',
        bg: 'rgba(125, 211, 252, 0.12)',
        border: 'rgba(125, 211, 252, 0.35)',
        glow: 'rgba(56, 189, 248, 0.22)',
      }
    : {
        color: '#c084fc',
        bg: 'rgba(192, 132, 252, 0.12)',
        border: 'rgba(192, 132, 252, 0.35)',
        glow: 'rgba(192, 132, 252, 0.24)',
      };

  const displayName = item
    ? slotType === 'bit'
      ? (item as BitPart).name
      : item.name
    : integratedLabel ?? '—';

  return (
    <motion.button
      type="button"
      onClick={onToggleLock}
      whileTap={{ scale: 0.985 }}
      animate={
        justLocked
          ? {
              scale: [1, 1.035, 1],
              borderColor: [accent.border, accent.color, isLocked ? '#ffb800' : 'rgba(255,255,255,0.12)'],
            }
          : { scale: 1 }
      }
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={`slot-card ${isBlade ? 'slot-card--blade' : 'slot-card--sub'} ${
        isLocked ? 'slot-card--locked' : ''
      } ${isSpinning ? 'slot-card--spinning' : ''}`}
      style={
        {
          '--slot-accent': accent.color,
          '--slot-glow': accent.glow,
        } as React.CSSProperties
      }
      aria-label={`${label}: ${displayName}. Tap to ${isLocked ? 'unlock' : 'lock'}`}
    >
      {/* Top Row: Label + Series Badge + Lock Indicator */}
      <div className="slot-header">
        <div className="slot-label-group">
          <span className="slot-label">{label}</span>
          {bladeItem && (
            <span
              className="series-pill"
              style={{
                color: accent.color,
                backgroundColor: accent.bg,
                borderColor: accent.border,
              }}
            >
              {bladeItem.series}
              {bladeItem.subSeries ? ` • ${bladeItem.subSeries}` : ''}
            </span>
          )}
          {bitItem?.isFused && (
            <span className="series-pill series-pill--fused">FUSED</span>
          )}
        </div>

        <span className={`lock-badge ${isLocked ? 'lock-badge--active' : ''}`}>
          {isLocked ? <Lock size={13} strokeWidth={2.5} /> : <Unlock size={13} strokeWidth={2} />}
          <span>{isLocked ? 'LOCKED' : 'TAP LOCK'}</span>
        </span>
      </div>

      {/* Main Visual Stage */}
      <div className={`slot-stage ${isBlade ? 'slot-stage--blade' : 'slot-stage--sub'}`}>
        <div className="slot-ring" />
        <AnimatePresence mode="popLayout" initial={false}>
          {item ? (
            <motion.div
              key={`${item.id}-${isSpinning ? 'spin' : 'land'}`}
              initial={
                isSpinning
                  ? { y: -38, opacity: 0.45, scale: 0.9, filter: 'blur(3px)' }
                  : { y: -20, opacity: 0, scale: 0.86, filter: 'blur(5px)' }
              }
              animate={{
                y: 0,
                opacity: 1,
                scale: 1,
                filter: isSpinning ? 'blur(1.5px)' : 'blur(0px)',
              }}
              exit={
                isSpinning
                  ? { y: 38, opacity: 0.25, scale: 0.9, filter: 'blur(3px)' }
                  : { opacity: 0, scale: 0.92 }
              }
              transition={
                isSpinning
                  ? { duration: 0.08, ease: 'linear' }
                  : { type: 'spring', stiffness: 420, damping: 24 }
              }
              className="slot-img-wrap"
            >
              <img
                src={item.image}
                alt={displayName}
                className={`slot-img ${isBlade ? 'slot-img--blade' : 'slot-img--sub'}`}
                draggable={false}
              />
            </motion.div>
          ) : (
            <motion.div
              key="integrated"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="slot-integrated"
            >
              <Link2 size={26} />
              <span>{integratedSubtext ?? 'Integrated Ratchet'}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Part Name & Sub-info */}
      <div className="slot-footer">
        <motion.div
          key={displayName}
          initial={isSpinning ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className={`slot-name ${isBlade ? 'slot-name--blade' : ''}`}
        >
          {displayName}
        </motion.div>
        {bladeItem?.cxParts && (
          <div className="slot-subtext">{bladeItem.cxParts}</div>
        )}
        {bladeItem?.simpleRatchetOnly && (
          <div className="slot-subtext slot-subtext--warn">Simple-Type Ratchet Only</div>
        )}
        {bladeItem?.ratchetIntegrated && (
          <div className="slot-subtext slot-subtext--warn">Ratchet-Integrated Blade (No Separate Ratchet)</div>
        )}
      </div>
    </motion.button>
  );
}
