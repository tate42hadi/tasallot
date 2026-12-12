'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import StarButton from './StarButton';

interface CTAButtonProps {
  href: string;
  children: string;
  className?: string;
}

export function CTAButton({ href, children, className = '' }: CTAButtonProps) {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      whileTap={{ scale: 0.97 }}
      className={`inline-block ${className}`}
    >
      <StarButton href={href} size="lg">
        <span>{children}</span>
        <ArrowUpRight size={20} />
      </StarButton>
    </motion.span>
  );
}
