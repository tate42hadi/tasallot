import ProfileImage from './ProfileImage';

export interface ProfileCardProps {
  name: string;
  role: string;
  category: 'teacher' | 'developer';
  imageUrl?: string;
  gradientPreset?: string;
}

export interface ProfileCardExtras {
  categoryLabel?: string;
  detail?: string;
  className?: string;
}

const PRESETS: Record<string, { face: string; glow: string }> = {
  sunrise: {
    face: 'bg-gradient-to-br from-[#E64D00] via-[#FF5500] to-[#FF8A3D]',
    glow: 'before:bg-gradient-to-br before:from-[#FF5500] before:to-[#FFB36B]',
  },
  ember: {
    face: 'bg-gradient-to-br from-[#B93A00] via-[#E64D00] to-[#FF5500]',
    glow: 'before:bg-gradient-to-br before:from-[#E64D00] before:to-[#FF8A3D]',
  },
  navy: {
    face: 'bg-gradient-to-br from-[#1C2F6E] via-[#142252] to-[#0B132B]',
    glow: 'before:bg-gradient-to-br before:from-[#3A57C9] before:to-[#142252]',
  },
  circuit: {
    face: 'bg-gradient-to-br from-[#142252] via-[#0B132B] to-[#080D1F]',
    glow: 'before:bg-gradient-to-br before:from-[#3A57C9] before:to-[#FF5500]',
  },
};
export const GRADIENT_PRESET_KEYS = Object.keys(PRESETS);

const DEFAULT_PRESET = { teacher: 'sunrise', developer: 'circuit' } as const;
const DEFAULT_LABEL = { teacher: 'Teacher', developer: 'Developer' } as const;

const TILT: readonly string[] = [
  'md:peer-hover/t1:[transform:rotateX(20deg)_rotateY(-10deg)] md:peer-hover/t1:brightness-110 md:peer-hover/t1:!duration-[125ms]',
  'md:peer-hover/t2:[transform:rotateX(20deg)_rotateY(-5deg)] md:peer-hover/t2:brightness-110 md:peer-hover/t2:!duration-[125ms]',
  'md:peer-hover/t3:[transform:rotateX(20deg)_rotateY(0deg)] md:peer-hover/t3:brightness-110 md:peer-hover/t3:!duration-[125ms]',
  'md:peer-hover/t4:[transform:rotateX(20deg)_rotateY(5deg)] md:peer-hover/t4:brightness-110 md:peer-hover/t4:!duration-[125ms]',
  'md:peer-hover/t5:[transform:rotateX(20deg)_rotateY(10deg)] md:peer-hover/t5:brightness-110 md:peer-hover/t5:!duration-[125ms]',
  'md:peer-hover/t6:[transform:rotateX(10deg)_rotateY(-10deg)] md:peer-hover/t6:brightness-110 md:peer-hover/t6:!duration-[125ms]',
  'md:peer-hover/t7:[transform:rotateX(10deg)_rotateY(-5deg)] md:peer-hover/t7:brightness-110 md:peer-hover/t7:!duration-[125ms]',
  'md:peer-hover/t8:[transform:rotateX(10deg)_rotateY(0deg)] md:peer-hover/t8:brightness-110 md:peer-hover/t8:!duration-[125ms]',
  'md:peer-hover/t9:[transform:rotateX(10deg)_rotateY(5deg)] md:peer-hover/t9:brightness-110 md:peer-hover/t9:!duration-[125ms]',
  'md:peer-hover/t10:[transform:rotateX(10deg)_rotateY(10deg)] md:peer-hover/t10:brightness-110 md:peer-hover/t10:!duration-[125ms]',
  'md:peer-hover/t11:[transform:rotateX(0deg)_rotateY(-10deg)] md:peer-hover/t11:brightness-110 md:peer-hover/t11:!duration-[125ms]',
  'md:peer-hover/t12:[transform:rotateX(0deg)_rotateY(-5deg)] md:peer-hover/t12:brightness-110 md:peer-hover/t12:!duration-[125ms]',
  'md:peer-hover/t13:[transform:rotateX(0deg)_rotateY(0deg)] md:peer-hover/t13:brightness-105 md:peer-hover/t13:!duration-[125ms]',
  'md:peer-hover/t14:[transform:rotateX(0deg)_rotateY(5deg)] md:peer-hover/t14:brightness-110 md:peer-hover/t14:!duration-[125ms]',
  'md:peer-hover/t15:[transform:rotateX(0deg)_rotateY(10deg)] md:peer-hover/t15:brightness-110 md:peer-hover/t15:!duration-[125ms]',
  'md:peer-hover/t16:[transform:rotateX(-10deg)_rotateY(-10deg)] md:peer-hover/t16:brightness-110 md:peer-hover/t16:!duration-[125ms]',
  'md:peer-hover/t17:[transform:rotateX(-10deg)_rotateY(-5deg)] md:peer-hover/t17:brightness-110 md:peer-hover/t17:!duration-[125ms]',
  'md:peer-hover/t18:[transform:rotateX(-10deg)_rotateY(0deg)] md:peer-hover/t18:brightness-110 md:peer-hover/t18:!duration-[125ms]',
  'md:peer-hover/t19:[transform:rotateX(-10deg)_rotateY(5deg)] md:peer-hover/t19:brightness-110 md:peer-hover/t19:!duration-[125ms]',
  'md:peer-hover/t20:[transform:rotateX(-10deg)_rotateY(10deg)] md:peer-hover/t20:brightness-110 md:peer-hover/t20:!duration-[125ms]',
  'md:peer-hover/t21:[transform:rotateX(-20deg)_rotateY(-10deg)] md:peer-hover/t21:brightness-110 md:peer-hover/t21:!duration-[125ms]',
  'md:peer-hover/t22:[transform:rotateX(-20deg)_rotateY(-5deg)] md:peer-hover/t22:brightness-110 md:peer-hover/t22:!duration-[125ms]',
  'md:peer-hover/t23:[transform:rotateX(-20deg)_rotateY(0deg)] md:peer-hover/t23:brightness-110 md:peer-hover/t23:!duration-[125ms]',
  'md:peer-hover/t24:[transform:rotateX(-20deg)_rotateY(5deg)] md:peer-hover/t24:brightness-110 md:peer-hover/t24:!duration-[125ms]',
  'md:peer-hover/t25:[transform:rotateX(-20deg)_rotateY(10deg)] md:peer-hover/t25:brightness-110 md:peer-hover/t25:!duration-[125ms]',
];

const TRACKERS: readonly string[] = [
  'tr-1 peer/t1',
  'tr-2 peer/t2',
  'tr-3 peer/t3',
  'tr-4 peer/t4',
  'tr-5 peer/t5',
  'tr-6 peer/t6',
  'tr-7 peer/t7',
  'tr-8 peer/t8',
  'tr-9 peer/t9',
  'tr-10 peer/t10',
  'tr-11 peer/t11',
  'tr-12 peer/t12',
  'tr-13 peer/t13',
  'tr-14 peer/t14',
  'tr-15 peer/t15',
  'tr-16 peer/t16',
  'tr-17 peer/t17',
  'tr-18 peer/t18',
  'tr-19 peer/t19',
  'tr-20 peer/t20',
  'tr-21 peer/t21',
  'tr-22 peer/t22',
  'tr-23 peer/t23',
  'tr-24 peer/t24',
  'tr-25 peer/t25',
];

const TRACKER_BASE =
  'tracker z-20 hidden motion-safe:md:[@media(hover:hover)]:block';

export default function ProfileCard({
  name,
  role,
  category,
  imageUrl,
  gradientPreset,
  categoryLabel,
  detail,
  className = '',
}: ProfileCardProps & ProfileCardExtras) {
  const isTeacher = category === 'teacher';
  const preset = PRESETS[gradientPreset ?? ''] ?? PRESETS[DEFAULT_PRESET[category]];
  const label = categoryLabel ?? DEFAULT_LABEL[category];

  return (
    <div
      className={`canvas group/card relative mx-auto grid aspect-[3/4] w-full max-w-[20rem] grid-cols-5 grid-rows-5 select-none [-webkit-touch-callout:none] [-webkit-user-select:none] [-moz-user-select:none] [user-select:none] md:max-w-[20rem] md:[perspective:800px] ${className}`}
    >
      {TRACKERS.map((cls, i) => (
        <div key={cls} aria-hidden="true" className={`${cls} ${TRACKER_BASE}`} data-cell={i + 1} />
      ))}

      <article
        aria-label={`${name}, ${role}`}
        className={[
          'card absolute inset-0 isolate z-10 cursor-default',
          'transition-all duration-200 md:duration-500 md:[transform-style:preserve-3d] md:will-change-transform',
          'active:scale-[0.97] active:brightness-105 active:before:scale-110 active:before:opacity-80',
          'before:absolute before:inset-3 before:-z-10 before:rounded-[2rem] before:opacity-30 before:blur-2xl',
          'before:transition-all before:duration-300 md:group-hover/card:before:opacity-80',
          preset.glow,
          ...TILT,
        ].join(' ')}
      >
        <div
          className={`relative flex h-full flex-col overflow-hidden rounded-3xl text-white shadow-xl ring-1 ring-white/10 ${preset.face}`}
        >
          {isTeacher ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(255,255,255,0.35),transparent_55%)]"
            />
          ) : (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] [background-size:22px_22px]"
              />
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-toxic-500" />
            </>
          )}

          <div className="relative p-3 sm:p-4">
            <ProfileImage
              src={imageUrl}
              name={name}
              rounded="2xl"
              sizes="(min-width: 768px) 320px, 90vw"
              className="w-full ring-1 ring-white/20"
              initialsClassName="text-5xl !text-white"
            />
            <span
              className={`absolute start-6 top-6 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:start-8 sm:top-8 sm:px-3 sm:text-xs ${
                isTeacher
                  ? 'bg-black/35 font-body'
                  : 'border border-white/15 bg-black/40 font-mono tracking-wide'
              }`}
            >
              {isTeacher ? (
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 10 12 5 2 10l10 5 10-5Z" />
                  <path d="M6 12v5c3 2 9 2 12 0v-5" />
                </svg>
              ) : (
                <span aria-hidden="true" className="text-toxic-500">{'</>'}</span>
              )}
              {label}
            </span>
          </div>

          <div className="relative mt-auto bg-black/30 px-5 pb-5 pt-4 sm:px-7 sm:pb-6 sm:pt-5">
            <h3 className="font-display text-sm font-bold leading-snug sm:text-xl [overflow-wrap:anywhere]">{name}</h3>
            <p
              className={`mt-0.5 text-xs [overflow-wrap:anywhere] sm:text-sm ${
                isTeacher ? 'font-body font-medium text-white' : 'font-mono text-[#FF8A3D]'
              }`}
            >
              {role}
            </p>
            {detail && (
              <p className="mt-1 font-mono text-[10px] text-white/75 sm:text-xs">{detail}</p>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
