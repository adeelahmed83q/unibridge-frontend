'use client';

import React, { useEffect, useState } from 'react';
import { cn, getInitials } from '@/lib/utils';

export function StudentAvatar({
  src,
  firstName,
  lastName,
  size = 'md',
  className,
}: {
  src?: string | null;
  firstName: string;
  lastName?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
  }, [src]);

  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'md'
        ? 'h-10 w-10 text-xs'
        : size === 'lg'
          ? 'h-14 w-14 text-base'
          : 'h-24 w-24 text-2xl';

  if (!src || errored) {
    return (
      <div
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 ring-1 ring-indigo-200',
          sizeClass,
          className
        )}
      >
        {getInitials(firstName, lastName)}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${firstName} ${lastName ?? ''}`.trim()}
      onError={() => setErrored(true)}
      className={cn(
        'shrink-0 rounded-full object-cover ring-1 ring-slate-200 bg-slate-100',
        sizeClass,
        className
      )}
    />
  );
}
