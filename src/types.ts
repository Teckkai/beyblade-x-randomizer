export type SeriesKey = 'BX' | 'UX' | 'CX' | 'COLLAB';

export interface BladePart {
  id: string;
  name: string;
  series: SeriesKey;
  subSeries?: string;
  cxParts?: string;
  simpleRatchetOnly?: boolean;
  ratchetIntegrated?: boolean;
  image: string;
}

export interface RatchetPart {
  id: string;
  name: string;
  simpleType: boolean;
  image: string;
}

export interface BitPart {
  id: string;
  name: string;
  shortName: string;
  code: string;
  isFused: boolean;
  image: string;
}

export interface PartsCatalog {
  blades: BladePart[];
  ratchets: RatchetPart[];
  bits: BitPart[];
}

export interface ComboResult {
  blade: BladePart;
  ratchet: RatchetPart | null; // null when bit.isFused === true
  bit: BitPart;
}

export interface LockState {
  blade: boolean;
  ratchet: boolean;
  bit: boolean;
}

export type AppMode = 'single' | 'deck';
