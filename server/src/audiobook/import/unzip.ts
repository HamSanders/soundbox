/**
 * Unzip a manuscript archive (EPUB, DOCX, ODT, zipped FB2) without letting it
 * inflate without limit.
 *
 * `unzipSync` inflates every entry into memory at once, sized by headers the
 * file itself declares, so a 1.4 MB archive of zeros became 1.5 GB in about
 * two seconds on the main thread. This streams each entry and counts the bytes
 * it actually produces, stopping as soon as one entry or the whole archive
 * passes its cap. Entries `keep` rejects are skipped without being inflated.
 */

import { Unzip, UnzipInflate } from "fflate";

/** One entry: a long chapter file or a large cover is a few MB, so this is
 *  far past anything a real manuscript holds. */
export const MAX_ENTRY_BYTES = 64 * 1024 * 1024;
/** Everything inflated from one archive. */
export const MAX_ARCHIVE_BYTES = 256 * 1024 * 1024;

export class ArchiveTooLarge extends Error {
  constructor() {
    super("This file unpacks to far more than any manuscript would, so it was not opened.");
    this.name = "ArchiveTooLarge";
  }
}

export function unzipCapped(
  bytes: Uint8Array,
  keep: (name: string) => boolean = () => true,
  limits: { entry: number; total: number } = { entry: MAX_ENTRY_BYTES, total: MAX_ARCHIVE_BYTES },
): Record<string, Uint8Array> {
  const out: Record<string, Uint8Array> = {};
  let total = 0;
  let failure: unknown = null;
  const unzip = new Unzip((file) => {
    if (failure !== null || file.name.endsWith("/") || !keep(file.name)) return;
    const chunks: Uint8Array[] = [];
    let size = 0;
    file.ondata = (err, chunk, final) => {
      if (failure !== null) return;
      if (err) {
        failure = err;
        return;
      }
      size += chunk.length;
      total += chunk.length;
      if (size > limits.entry || total > limits.total) {
        failure = new ArchiveTooLarge();
        file.terminate();
        return;
      }
      chunks.push(chunk);
      if (final) {
        const whole = new Uint8Array(size);
        let at = 0;
        for (const c of chunks) {
          whole.set(c, at);
          at += c.length;
        }
        out[file.name] = whole;
      }
    };
    file.start();
  });
  unzip.register(UnzipInflate);
  unzip.push(bytes, true);
  if (failure !== null) throw failure;
  return out;
}
