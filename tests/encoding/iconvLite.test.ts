import { describe, expect, it } from "vitest";
import { IconvLiteEngine } from "@/lib/encoding/engines/iconvLiteEngine";

describe("IconvLiteEngine の対応文字コード", () => {
  const engine = new IconvLiteEngine();

  it.each([
    { encoding: "utf8", text: "MojiFix 日本語" },
    { encoding: "cp932", text: "こんにちは" },
    { encoding: "euc-jp", text: "こんにちは" },
    { encoding: "utf16-le", text: "MojiFix 日本語" },
  ])("$encodingを検出して往復変換できる", ({ encoding, text }) => {
    expect(engine.supports(encoding, "encode")).toBe(true);
    expect(engine.supports(encoding, "decode")).toBe(true);

    const bytes = engine.encode(text, encoding);
    expect(engine.decode(bytes, encoding)).toBe(text);
  });

  it("未対応の文字コードは変換前に拒否する", () => {
    expect(() => engine.encode("text", "UNKNOWN-ENCODING")).toThrow(
      "Unsupported encoding: UNKNOWN-ENCODING",
    );
    expect(() =>
      engine.decode(new Uint8Array([0x41]), "UNKNOWN-ENCODING"),
    ).toThrow("Unsupported encoding: UNKNOWN-ENCODING");
  });
});
