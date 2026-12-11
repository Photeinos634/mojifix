import { describe, expect, it } from "vitest";
import { EncodingJapaneseEngine } from "@/lib/encoding/engines/encodingJapaneseEngine";

describe("EncodingJapaneseEngine の対応文字コード", () => {
  const engine = new EncodingJapaneseEngine();

  it.each(["UTF-8", "utf8", "UTF_8"])(
    "%sをUTF-8として認識する",
    (encoding) => {
      expect(engine.supports(encoding, "encode")).toBe(true);
      expect(engine.supports(encoding, "decode")).toBe(true);
    },
  );

  it.each(["Windows-31J", "windows31j", "CP932"])(
    "%sをWindows-31Jとして認識する",
    (encoding) => {
      expect(engine.supports(encoding, "encode")).toBe(true);
      expect(engine.supports(encoding, "decode")).toBe(true);
    },
  );

  it("未対応のIDや厳密なShift_JISを対応扱いしない", () => {
    expect(engine.supports("UNKNOWN-ENCODING", "encode")).toBe(false);
    expect(engine.supports("UNKNOWN-ENCODING", "decode")).toBe(false);
    expect(engine.supports("Shift_JIS", "encode")).toBe(false);
    expect(engine.supports("Shift_JIS", "decode")).toBe(false);
  });
});
