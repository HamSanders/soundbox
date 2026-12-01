/**
 * What a manuscript's cover really is, from its first bytes.
 *
 * An EPUB manifest or an FB2 `<binary content-type>` says what the cover is,
 * and the file can say anything: `image/svg+xml` (which a browser would run
 * script from), `image/jpg`, or a type that doesn't match the bytes. Only the
 * four types a book cover is stored as are kept, named by their signature.
 */

export type CoverMime = "image/png" | "image/jpeg" | "image/webp" | "image/gif";

export function sniffCoverMime(bytes: Uint8Array): CoverMime | null {
  const at = (i: number, ...sig: number[]) => sig.every((b, k) => bytes[i + k] === b);
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (at(0, 0x47, 0x49, 0x46, 0x38)) return "image/gif";
  // RIFF....WEBP
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "image/webp";
  return null;
}
