import { describe, expect, it } from "vitest";
import { EncodingJapaneseEngine } from "@/lib/encoding/engines/encodingJapaneseEngine";
import { IconvLiteEngine } from "@/lib/encoding/engines/iconvLiteEngine";

describe("不正なバイト列のデコード", () => {
  const encodingJapanese = new EncodingJapaneseEngine();
  const iconvLite = new IconvLiteEngine();

  it.each([
    { bytes: [0xe2, 0x28, 0xa1], expected: "�(�" },
    { bytes: [0xf0, 0x9f, 0x98], expected: "�" },
    { bytes: [0xc0, 0xaf], expected: "��" },
  ])("不正なUTF-8バイト列 $bytes を置換文字で処理する", ({ bytes, expected }) => {
    const input = new Uint8Array(bytes);

    expect(encodingJapanese.decode(input, "UTF-8")).toBe(expected);
    expect(iconvLite.decode(input, "utf8")).toBe(expected);
  });

  it("不正なWindows-31Jバイトを各エンジンの置換動作で処理する", () => {
    const invalidLeadByte = new Uint8Array([0x82]);

    expect(encodingJapanese.decode(invalidLeadByte, "Windows-31J")).toBe("?");
    expect(iconvLite.decode(invalidLeadByte, "cp932")).toBe("�");
  });
});
