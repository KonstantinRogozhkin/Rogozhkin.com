import { FC, useEffect, useMemo, useState } from 'react';

interface AsciiScrambleTextProps {
  text: string;
  className?: string;
}

const SCRAMBLE_GLYPHS = '!@#$%^&*()_+-=[]{}|;:,.<>?/~0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

type CharState = 'off' | 'glitch' | 'on';

interface CharSlot {
  char: string;
  state: CharState;
  glyph: string;
}

const randomGlyph = (): string =>
  SCRAMBLE_GLYPHS[(Math.random() * SCRAMBLE_GLYPHS.length) | 0];

/**
 * ASCII headline reveal: cycles each non-space character through monospace ASCII glyphs before settling.
 */
export const AsciiScrambleText: FC<AsciiScrambleTextProps> = ({ text, className }) => {
  const chars = useMemo(() => Array.from(text), [text]);
  const [slots, setSlots] = useState<CharSlot[]>(() =>
    chars.map((char) => ({ char, state: 'on', glyph: char })),
  );

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setSlots(chars.map((char) => ({ char, state: 'on', glyph: char })));
      return;
    }

    const total = chars.length;
    const durationMs = 1350;
    const delayMs = 140;
    const glyphStepMs = 60;

    const startOffsets = chars.map((_, idx) => {
      const progress = idx / Math.max(1, total - 1);
      return delayMs + progress * (durationMs * 0.55) + Math.random() * 140;
    });
    const endOffsets = startOffsets.map((start) => start + 260 + Math.random() * 240);

    let rafId = 0;
    const origin = performance.now();
    let lastGlyphTick = 0;

    const currentGlyphs = chars.map((c) => (c === ' ' ? ' ' : randomGlyph()));

    setSlots(
      chars.map((char, idx) => ({
        char,
        state: char === ' ' ? 'on' : 'off',
        glyph: currentGlyphs[idx],
      })),
    );

    const frame = (now: number) => {
      const elapsed = now - origin;
      const shouldMutateGlyphs = now - lastGlyphTick >= glyphStepMs;
      if (shouldMutateGlyphs) {
        lastGlyphTick = now;
      }

      let allDone = true;
      const next: CharSlot[] = new Array(total);

      for (let i = 0; i < total; i++) {
        const ch = chars[i];
        if (ch === ' ') {
          next[i] = { char: ch, state: 'on', glyph: ch };
          continue;
        }

        if (elapsed < startOffsets[i]) {
          allDone = false;
          next[i] = { char: ch, state: 'off', glyph: currentGlyphs[i] };
        } else if (elapsed < endOffsets[i]) {
          allDone = false;
          if (shouldMutateGlyphs) {
            currentGlyphs[i] = randomGlyph();
          }
          next[i] = { char: ch, state: 'glitch', glyph: currentGlyphs[i] };
        } else {
          next[i] = { char: ch, state: 'on', glyph: ch };
        }
      }

      setSlots(next);

      if (!allDone) {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [chars]);

  const tokens: Array<{
    key: number;
    isSpace: boolean;
    items: Array<{ idx: number; slot: CharSlot }>;
  }> = [];
  let cursor = 0;
  while (cursor < slots.length) {
    if (slots[cursor].char === ' ') {
      tokens.push({ key: cursor, isSpace: true, items: [{ idx: cursor, slot: slots[cursor] }] });
      cursor++;
    } else {
      const start = cursor;
      const items: Array<{ idx: number; slot: CharSlot }> = [];
      while (cursor < slots.length && slots[cursor].char !== ' ') {
        items.push({ idx: cursor, slot: slots[cursor] });
        cursor++;
      }
      tokens.push({ key: start, isSpace: false, items });
    }
  }

  return (
    <span className={className} aria-label={text}>
      {tokens.map((token) =>
        token.isSpace ? (
          <span key={token.key}> </span>
        ) : (
          <span key={token.key} className="inline-block whitespace-nowrap">
            {token.items.map(({ idx, slot }) => (
              <span
                key={idx}
                aria-hidden="true"
                data-state={slot.state}
                data-glyph={slot.glyph}
                className="ascii-scramble-char"
              >
                {slot.char}
              </span>
            ))}
          </span>
        ),
      )}
    </span>
  );
};
