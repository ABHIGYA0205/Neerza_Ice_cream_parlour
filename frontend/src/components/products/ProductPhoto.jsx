import Image from 'next/image';

/**
 * Fills its parent. Small originals are capped near their real size, because
 * stretching them is what looks blurry. Catalog photos are already compact
 * WebP files, so they are sent as they are instead of being compressed twice.
 */
export default function ProductPhoto({ photo, alt = '', sizes, grow = 1.35, ...props }) {
  const small = photo.smallSize;
  return (
    <Image
      src={photo.src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={/^\/images\/catalog\/.+\.webp$/.test(photo.src)}
      style={small ? { maxWidth: small[0] * grow, maxHeight: small[1] * grow, margin: 'auto', padding: 0 } : undefined}
      {...props}
    />
  );
}
