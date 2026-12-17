import { motion } from 'motion/react';
import { Lock, Unlock, Link2 } from 'lucide-react';
import type { ComboResult } from '../types';
import { formatComboName, getSeriesAccent } from '../utils/randomizer';

interface DeckCardProps {
  index: number;
  combo: ComboResult;
  isSpinning: boolean;
  justLocked: boolean;
  isLocked: boolean;
  onToggleLock: () => void;
}

export function DeckCard({
  index,
  combo,
  isSpinning,
  justLocked,
  isLocked,
  onToggleLock,
}: DeckCardProps) {
  const accent = getSeriesAccent(combo.blade.series);

  return (
    <motion.button
      type="button"
      onClick={onToggleLock}
      whileTap={{ scale: 0.985 }}
      animate={justLocked ? { scale: [1, 1.025, 1] } : { scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      className={`deck-card ${isLocked ? 'deck-card--locked' : ''} ${
        isSpinning ? 'deck-card--spinning' : ''
      }`}
      style={
        {
          '--slot-accent': accent.color,
          '--slot-glow': accent.glow,
        } as React.CSSProperties
      }
    >
      <div className="deck-card-top">
        <div className="deck-title-group">
          <span className="deck-num">BEY 0{index + 1}</span>
          <span
            className="series-pill"
            style={{
              color: accent.color,
              backgroundColor: accent.bg,
              borderColor: accent.border,
            }}
          >
            {combo.blade.series}
          </span>
          <span className="deck-combo-name">{formatComboName(combo)}</span>
        </div>

        <span className={`lock-badge ${isLocked ? 'lock-badge--active' : ''}`}>
          {isLocked ? <Lock size={12} strokeWidth={2.5} /> : <Unlock size={12} strokeWidth={2} />}
        </span>
      </div>

      <div className="deck-parts-row">
        <div className="deck-part">
          <div className="deck-thumb-wrap">
            <img
              src={combo.blade.image}
              alt={combo.blade.name}
              className={`deck-thumb ${isSpinning ? 'deck-thumb--blur' : ''}`}
              draggable={false}
            />
          </div>
          <span className="deck-part-label">BLADE</span>
          <span className="deck-part-name">{combo.blade.name}</span>
        </div>

        <div className="deck-part">
          <div className="deck-thumb-wrap">
            {combo.ratchet ? (
              <img
                src={combo.ratchet.image}
                alt={combo.ratchet.name}
                className={`deck-thumb ${isSpinning ? 'deck-thumb--blur' : ''}`}
                draggable={false}
              />
            ) : (
              <div className="deck-integrated">
                <Link2 size={18} />
              </div>
            )}
          </div>
          <span className="deck-part-label">RATCHET</span>
          <span className="deck-part-name">
            {combo.ratchet
              ? combo.ratchet.name
              : combo.blade.ratchetIntegrated
              ? 'Built-in'
              : 'Fused'}
          </span>
        </div>

        <div className="deck-part">
          <div className="deck-thumb-wrap">
            <img
              src={combo.bit.image}
              alt={combo.bit.name}
              className={`deck-thumb ${isSpinning ? 'deck-thumb--blur' : ''}`}
              draggable={false}
            />
          </div>
          <span className="deck-part-label">BIT</span>
          <span className="deck-part-name">{combo.bit.shortName} ({combo.bit.code})</span>
        </div>
      </div>
    </motion.button>
  );
}
