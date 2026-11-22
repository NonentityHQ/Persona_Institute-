import type { ImageRule } from 'sanity';

/**
 * Image guard-rails for the Studio.
 *
 * Why this exists: Sanity stores the ORIGINAL file exactly as it was uploaded (it does not
 * shrink it). The image CDN can serve small WebP/AVIF versions on the fly, but the original
 * still counts toward storage. A phone photo is often 4-8 MB, so these rules stop huge files
 * from being published and tell the editor exactly how to fix them.
 *
 * Studio limitation (honest): validation runs AFTER the upload, so a rejected file may still
 * sit in the Media library as an unused asset. Delete it from Media to free the space.
 */

const API_VERSION = '2025-01-01';

/** File picker only offers modern web formats (no HEIC / BMP / TIFF / huge GIFs). */
export const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/avif';

type Options = {
  /** Make the field mandatory. */
  required?: boolean;
  /** Hard limit in KB. Above this the document cannot be published. */
  maxKB: number;
  /** Soft limit in KB. Above this the editor sees a yellow warning. */
  warnKB?: number;
  /** Smallest width in px that still looks sharp where the image is shown. */
  minWidth?: number;
  /** Warn when wider than this (extra pixels are never used by the website). */
  maxWidth?: number;
};

type AssetInfo = { size?: number; mimeType?: string; width?: number; name?: string } | null;

const fmt = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`);
const HOW = 'Compress it free at squoosh.app (format WebP, quality 80) and upload again.';

export function imageValidation({ required = false, maxKB, warnKB, minWidth, maxWidth = 2600 }: Options) {
  return (Rule: ImageRule) => {
    const check = Rule.custom(async (value, context) => {
      const ref = (value as { asset?: { _ref?: string } } | undefined)?.asset?._ref;
      if (!ref) return true; // nothing uploaded yet (the `required` rule handles that)

      const asset = await context
        .getClient({ apiVersion: API_VERSION })
        .fetch<AssetInfo>(`*[_id == $id][0]{ size, mimeType, "width": metadata.dimensions.width, "name": originalFilename }`, { id: ref });
      if (!asset) return true; // asset document not readable yet

      const kb = (asset.size ?? 0) / 1024;
      if (kb > maxKB) {
        return `This image is ${fmt(kb)}; the limit here is ${fmt(maxKB)}. ${HOW}`;
      }
      if (minWidth && asset.width && asset.width < minWidth) {
        return `This image is only ${asset.width}px wide; use at least ${minWidth}px so it stays sharp.`;
      }
      if (warnKB && kb > warnKB) {
        return { message: `${fmt(kb)} is on the heavy side (aim for under ${fmt(warnKB)}). ${HOW}`, level: 'warning' as const };
      }
      if (asset.width && asset.width > maxWidth) {
        return { message: `${asset.width}px wide is more than the website ever shows. Resize to about ${maxWidth}px wide to save storage.`, level: 'warning' as const };
      }
      return true;
    });

    return required ? [Rule.required(), check] : check;
  };
}
