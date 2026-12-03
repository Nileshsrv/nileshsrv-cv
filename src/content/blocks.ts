export type BlockId = 'sense' | 'think' | 'act' | 'craft' | 'frontier' | 'unlocks' | 'uart';

export interface Block {
  id: BlockId;
  index: number;
  title: string;
  /** Silkscreen reference designator on the board. */
  ref: string;
  /** What the block is, in two or three words (shown under the title on the chip). */
  role: string;
  /** One punchy line, ≤ 20 words. */
  hook: string;
}

export const blocks: Block[] = [
  { id: 'sense', index: 1, title: 'SENSE', ref: 'U2', role: 'inputs', hook: 'Sensors that stay quiet until the world asks.' },
  { id: 'think', index: 2, title: 'THINK', ref: 'U3', role: 'compute', hook: 'Decisions under noise, rules, and a battery budget.' },
  { id: 'act', index: 3, title: 'ACT', ref: 'U4', role: 'motion', hook: 'Hands, servos, and a scored ring.' },
  { id: 'craft', index: 4, title: 'CRAFT', ref: 'U5', role: 'tools he ships', hook: 'Software with a click, a key, and a lyric.' },
  { id: 'frontier', index: 5, title: 'FRONTIER', ref: 'U6', role: "what's next", hook: 'Wound care, indoor maps, and a navigation paper.' },
  { id: 'unlocks', index: 6, title: 'UNLOCKS', ref: 'U7', role: 'achievements', hook: 'Finals, a grant, and a presentation before the Prime Minister.' },
  { id: 'uart', index: 7, title: 'UART', ref: 'J2', role: 'contact + about', hook: 'Open a serial line. Type help.' },
];

export const blockById = (id: BlockId): Block => blocks.find((b) => b.id === id)!;
export const isBlockId = (v: string): v is BlockId => blocks.some((b) => b.id === v);
