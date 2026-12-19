import type { Person } from '@/core/db';

interface PersonAvatarProps {
  person: Pick<Person, 'name' | 'color'>;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-11 w-11 text-base',
};

export function PersonAvatar({ person, size = 'md' }: PersonAvatarProps) {
  const initial = person.name.trim().charAt(0).toUpperCase() || '?';
  const bgColor = person.color ?? '#0F766E';

  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: bgColor }}
      className={[
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white',
        SIZE_CLASSES[size],
      ].join(' ')}
    >
      {initial}
    </span>
  );
}
