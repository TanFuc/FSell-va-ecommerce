'use client';

import { useState } from 'react';
import Image, { ImageProps } from 'next/image';
import { cn } from '@/lib/utils/cn';

interface ImageWithFallbackProps extends Omit<ImageProps, 'onError'> {
  fallbackSrc?: string;
}

export function ImageWithFallback({
  src,
  alt,
  fallbackSrc = '/images/placeholder.png',
  className,
  ...props
}: ImageWithFallbackProps): React.JSX.Element {
  const [error, setError] = useState(false);

  return (
    <Image
      src={error ? fallbackSrc : src}
      alt={alt}
      className={cn('object-cover', className)}
      onError={() => setError(true)}
      {...props}
    />
  );
}
