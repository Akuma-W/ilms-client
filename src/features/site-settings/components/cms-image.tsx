import Image from 'next/image';
import { resolveCmsImageUrl } from '../utils/site-settings-defaults';

interface CmsImageProps {
  src?: string | null;
  fallback?: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

// Renders CMS-configured local, MinIO proxy, or arbitrary external image URLs safely
export function CmsImage({
  src,
  fallback = '/images/logo.svg',
  alt,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  className,
}: CmsImageProps) {
  const resolvedSrc = resolveCmsImageUrl(src, fallback);
  const isLocalAsset = resolvedSrc.startsWith('/');
  const isUnoptimized = !isLocalAsset;

  if (fill) {
    return (
      <Image
        src={resolvedSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={isUnoptimized}
        className={className}
      />
    );
  }

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={width ?? 400}
      height={height ?? 300}
      sizes={sizes}
      priority={priority}
      unoptimized={isUnoptimized}
      className={className}
    />
  );
}
