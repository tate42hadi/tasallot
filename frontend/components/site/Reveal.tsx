'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { useIsMobile } from '@/hooks/use-media';

export type RevealSide = 'left' | 'right' | 'up' | 'none';
type Tag = 'div' | 'p' | 'li' | 'article' | 'section' | 'blockquote' | 'span';

interface RevealProps
  extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate' | 'whileInView' | 'viewport' | 'transition'> {
  from?: RevealSide;
  delay?: number;
  distance?: number;
  duration?: number;
  as?: Tag;
  activate?: boolean;
}

export function edgeSide(index: number, total: number): RevealSide {
  if (total % 2 === 1 && index === (total - 1) / 2) return 'up';
  return index < total / 2 ? 'left' : 'right';
}

export function Reveal({
  from = 'up',
  delay = 0,
  duration = 0.45,
  as = 'div',
  activate = false,
  distance: _distance,
  children,
  ...rest
}: RevealProps) {
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  const [active, setActive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const Comp = motion[as] as any;
  const rise = !reduce && from === 'up' ? { y: 12 } : {};

  return (
    <Comp
      initial={{ opacity: 0, ...rise }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -40px 0px' }}
      transition={{ duration, delay, ease: 'easeOut' }}
      onViewportEnter={() => {
        if (!activate) return;
        timer.current = setTimeout(() => setActive(true), (delay + duration * 0.6) * 1000);
      }}
      data-active={activate && mobile && active ? 'true' : undefined}
      {...rest}
    >
      {children}
    </Comp>
  );
}
