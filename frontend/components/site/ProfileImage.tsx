import Image from 'next/image';

type Rounded = 'full' | 'xl' | '2xl';
const RADIUS: Record<Rounded, string> = { full: 'rounded-full', xl: 'rounded-xl', '2xl': 'rounded-2xl' };

interface ProfileImageProps {
  src?: string;
  name: string;
  sizes: string;
  rounded?: Rounded;
  className?: string;
  imageClassName?: string;
  initialsClassName?: string;
  priority?: boolean;
}

const initialsOf = (name: string) =>
  name
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0))
    .join('')
    .toUpperCase();

export default function ProfileImage({
  src,
  name,
  sizes,
  rounded = 'full',
  className = '',
  imageClassName = '',
  initialsClassName = 'text-3xl',
  priority = false,
}: ProfileImageProps) {
  return (
    <div className={`relative aspect-square shrink-0 overflow-hidden bg-tint-100 ${RADIUS[rounded]} ${className}`}>
      {src ? (
        <Image
          src={src}
          alt={name}
          fill
          sizes={sizes}
          priority={priority}
          draggable={false}
          className={`object-cover object-top ${imageClassName}`}
        />
      ) : (
        <span
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center font-display font-bold text-azure-deep ${initialsClassName}`}
        >
          {initialsOf(name)}
        </span>
      )}
    </div>
  );
}
