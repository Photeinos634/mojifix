import { describe, expect, it } from "vitest";
import { EncodingJapaneseEngine } from "@/lib/encoding/engines/encodingJapaneseEngine";
import { IconvLiteEngine } from "@/lib/encoding/engines/iconvLiteEngine";

describe("文字コードエンジンの互換性", () => {
  const encodingJapanese = new EncodingJapaneseEngine();
  const iconvLite = new IconvLiteEngine();
  const text = "MojiFix 日本語";
  const sharedEncodings = ["UTF-8", "Windows-31J", "EUC-JP"];

  it.each(sharedEncodings)(
    "%sで両エンジンのバイト列と相互デコード結果が一致する",
    (encoding) => {
      const japaneseBytes = encodingJapanese.encode(text, encoding);
      const iconvBytes = iconvLite.encode(text, encoding);

      expect(Array.from(japaneseBytes)).toEqual(Array.from(iconvBytes));
      expect(encodingJapanese.decode(iconvBytes, encoding)).toBe(text);
      expect(iconvLite.decode(japaneseBytes, encoding)).toBe(text);
    },
  );

  it("ISO-2022-JPはencoding-japaneseのみが対応する", () => {
    expect(encodingJapanese.supports("ISO-2022-JP", "encode")).toBe(true);
    expect(iconvLite.supports("ISO-2022-JP", "encode")).toBe(false);
  });
});
