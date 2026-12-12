'use client';

import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

export const STARS = [
  { dx: -86, dy: -44, size: 28, delay: 0 },
  { dx: -42, dy: -26, size: 16, delay: 0.05 },
  { dx: 86, dy: -4, size: 24, delay: 0.1 },
  { dx: 14, dy: -6, size: 8, delay: 0.03 },
  { dx: 41, dy: 2, size: 10, delay: 0.08 },
  { dx: -29, dy: 15, size: 6, delay: 0.12 },
];

interface CommonProps {
  compact?: boolean;
  size?: 'md' | 'lg';
  className?: string;
  children: ReactNode;
}

type StarButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: undefined };

type StarButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children' | 'href'> & { href: string };

export type StarButtonProps = StarButtonAsButton | StarButtonAsLink;

export default function StarButton(props: StarButtonProps) {
  const { compact = false, size = 'md', className = '', children, ...rest } = props;
  const classes = `star-btn ${compact ? 'star-btn--compact' : ''} ${size === 'lg' ? 'star-btn--lg' : ''} ${className}`;

  const content = (
    <>
      <span className="star-btn__label">{children}</span>
      {STARS.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="star-btn__star"
          style={{ '--dx': s.dx, '--dy': s.dy, '--size': s.size, '--delay': `${s.delay}s` } as CSSProperties}
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0Z" />
          </svg>
        </span>
      ))}
    </>
  );

  if ('href' in rest && rest.href !== undefined) {
    const { href, ...anchorProps } = rest as Omit<StarButtonAsLink, keyof CommonProps>;
    return (
      <Link href={href} className={classes} {...anchorProps}>
        {content}
      </Link>
    );
  }

  const { type = 'button', ...buttonProps } = rest as Omit<StarButtonAsButton, keyof CommonProps>;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
