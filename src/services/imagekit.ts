// ImageKit Media CDN helper (client-safe: URL endpoint + public key only)

export const IMAGEKIT_URL_ENDPOINT =
  (import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT as string | undefined)?.replace(/\/+$/, '') ||
  'https://ik.imagekit.io/gnl3sp2hb';

export const IMAGEKIT_PUBLIC_KEY =
  (import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY as string | undefined) ||
  'public_Z4rDjQxJ4Vb7VZDgIvI0scL0CTQ=';

export const isImageKitConfigured = Boolean(IMAGEKIT_URL_ENDPOINT && IMAGEKIT_PUBLIC_KEY);

/**
 * Returns an optimized ImageKit URL for remote/uploaded assets,
 * while leaving local `/images/...` paths untouched so zero links ever break.
 */
export function resolveImageUrl(
  pathOrUrl: string,
  opts?: { width?: number; quality?: number }
): string {
  if (!pathOrUrl) return '/images/products/abayas/elite-black-abaya.jpg';
  if (pathOrUrl.startsWith('/images/') || pathOrUrl.startsWith('data:')) {
    return pathOrUrl;
  }
  const transforms: string[] = ['f-auto'];
  if (opts?.width) transforms.push(`w-${opts.width}`);
  if (opts?.quality) transforms.push(`q-${opts.quality}`);
  const tr = transforms.length ? `?tr=${transforms.join(',')}` : '';

  if (pathOrUrl.startsWith(IMAGEKIT_URL_ENDPOINT)) {
    return pathOrUrl.includes('?') ? pathOrUrl : `${pathOrUrl}${tr}`;
  }
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.replace(/^\/+/, '');
  return `${IMAGEKIT_URL_ENDPOINT}/${cleanPath}${tr}`;
}
