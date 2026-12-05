/**
 * Hostile manuscripts: an archive that inflates without limit, and a cover
 * that claims to be an image it isn't.
 */

import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { sniffCoverMime } from "../src/audiobook/import/cover.js";
import { ArchiveTooLarge, unzipCapped } from "../src/audiobook/import/unzip.js";

const zeros = (n: number) => new Uint8Array(n);

describe("unzipCapped", () => {
  it("unpacks an ordinary archive, keeping only what was asked for", () => {
    const zip = zipSync({ "word/document.xml": strToU8("<w:document/>"), "other/big.bin": zeros(1000) });
    const files = unzipCapped(zip, (name) => name.startsWith("word/"));
    expect(Object.keys(files)).toEqual(["word/document.xml"]);
    expect(new TextDecoder().decode(files["word/document.xml"])).toBe("<w:document/>");
  });

  it("stops an entry that inflates past its cap, whatever its header says", () => {
    // 4 MB of zeros compresses to a few KB.
    const zip = zipSync({ "bomb.xml": zeros(4 * 1024 * 1024) }, { level: 9 });
    expect(zip.length).toBeLessThan(64 * 1024);
    expect(() => unzipCapped(zip, () => true, { entry: 1024 * 1024, total: 64 * 1024 * 1024 })).toThrow(ArchiveTooLarge);
  });

  it("stops an archive whose entries together pass the total cap", () => {
    const zip = zipSync({ "a.xml": zeros(600_000), "b.xml": zeros(600_000) }, { level: 9 });
    expect(() => unzipCapped(zip, () => true, { entry: 1024 * 1024, total: 1024 * 1024 })).toThrow(ArchiveTooLarge);
  });
});

describe("sniffCoverMime", () => {
  it("names the four stored types by their bytes", () => {
    expect(sniffCoverMime(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe("image/png");
    expect(sniffCoverMime(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffCoverMime(strToU8("GIF89a"))).toBe("image/gif");
    expect(sniffCoverMime(strToU8("RIFF\0\0\0\0WEBPVP8 "))).toBe("image/webp");
  });

  it("refuses SVG and anything else, whatever the manifest called it", () => {
    expect(sniffCoverMime(strToU8('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))).toBeNull();
    expect(sniffCoverMime(strToU8("<html>"))).toBeNull();
    expect(sniffCoverMime(new Uint8Array(0))).toBeNull();
  });
});
