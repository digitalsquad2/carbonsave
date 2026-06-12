// Plain (non-client) module so both server and client components can import it.
import type { Mode } from '@/lib/carbon'
import type { GlyphMode } from './gm-icons'

// Map the app's transport modes to the design's glyphs + colours.
export const MODE_META: Record<Mode, { glyph: GlyphMode; color: string; label: string; verb: string }> = {
  walk: { glyph: 'walk', color: 'var(--gm-walk)', label: 'Walk', verb: 'walked' },
  bicycle: { glyph: 'bike', color: 'var(--gm-bike)', label: 'Bike', verb: 'biked' },
  bus: { glyph: 'bus', color: 'var(--gm-bus)', label: 'Bus', verb: 'took the bus' },
  train: { glyph: 'train', color: 'var(--gm-train)', label: 'Train', verb: 'took the train' },
  car: { glyph: 'car', color: 'var(--gm-car)', label: 'Car', verb: 'drove' },
  motorcycle: { glyph: 'moto', color: 'var(--gm-moto)', label: 'Moto', verb: 'rode' },
}
