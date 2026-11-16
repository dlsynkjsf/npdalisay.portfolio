import { type ReactNode, type Ref, useState } from 'react';
import { type MotionStyle, motion } from 'motion/react';

/**
 * Entrance vocabulary, all drawn from the field-journal world:
 * - stamp: a card pressed down onto the page
 * - rule:  section heading prints, then its rule is drawn
 * - print: a heading prints line by line
 * - ink:   paragraphs develop like ink soaking into paper, highlights get marked
 * - list:  a skill row whose icons are stamped in sequence
 * - pin:   a timeline entry whose pin is punched in
 * - rail:  a timeline whose rail is drawn downward
 *
 * Hidden "pending" states live in CSS under prefers-reduced-motion: no-preference,
 * so reduced-motion visitors always see content in place.
 */
export type RevealEffect = 'stamp' | 'rule' | 'print' | 'ink' | 'list' | 'pin' | 'rail';

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  elementRef?: Ref<HTMLDivElement>;
  effect?: RevealEffect;
};

export function Reveal({
  children,
  className,
  delay = 0,
  elementRef,
  effect,
}: RevealProps) {
  const [entered, setEntered] = useState(false);

  if (!effect)
    return (
      <div ref={elementRef} className={className}>
        {children}
      </div>
    );

  return (
    <motion.div
      ref={elementRef}
      className={[className, `reveal-${effect}`].filter(Boolean).join(' ')}
      data-reveal=""
      data-entered={entered || undefined}
      onViewportEnter={() => setEntered(true)}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      style={{ '--reveal-delay': `${Math.min(delay, 0.36)}s` } as MotionStyle}
    >
      {children}
    </motion.div>
  );
}
