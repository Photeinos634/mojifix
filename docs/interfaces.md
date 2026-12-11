# MojiFix Interfaces

## 1. 目的

本書では、MojiFixの共通型・公開APIと担当間の境界を定義する。下記は現行実装を基準とする。

各担当は本書に定義された型・関数の仕様を守る。

インターフェースを変更する場合は、他の担当と合意した上で本書を更新する。

## 2. 共通ID

```ts
export type EncodingId = string;
export type PlatformId = string;

export type NormalizationForm =
  | "NFC"
  | "NFD"
  | "NFKC"
  | "NFKD";
```

文字コードIDは内部で統一した表記を使用する。

例：

```ts
"UTF-8"
"WINDOWS-31J"
"EUC-JP"
"ISO-2022-JP"
"UTF-16LE"
"UTF-16BE"
```

`Shift_JIS` は現行のWindows-31J aliasであり、独立したRegistry IDではない。UTF-32はBOM操作で扱うが、Encoding Registryには登録されていない。

## 3. Encoding Engine

### 3.1 共通インターフェース

```ts
export interface EncodingEngine {
  readonly id: string;

  encode(
    text: string,
    encoding: EncodingId
  ): Uint8Array;

  decode(
    bytes: Uint8Array,
    encoding: EncodingId
  ): string;

  supports(
    encoding: EncodingId,
    operation: "encode" | "decode"
  ): boolean;
}
```

各ライブラリのアダプターはこのインターフェースを実装する。

### 3.2 EncodingDefinition

```ts
export interface EncodingDefinition {
  id: EncodingId;
  label: string;
  description: string;

  engineId: string;

  aliases: string[];

  capabilities: {
    encode: boolean;
    decode: boolean;
  };
}
```

同一文字コードに複数のエンジンを登録する必要がある場合は、登録情報を拡張し、エンジン選択を明示的に行う。

### 3.3 Registry

```ts
registerEncoding(
  definition: EncodingDefinition
): void;

getEncoding(
  id: EncodingId
): EncodingDefinition | undefined;

getAllEncodings(): EncodingDefinition[];
```

### 3.4 Resolver

```ts
resolveEncodingEngine(
  encoding: EncodingId,
  operation: "encode" | "decode"
): EncodingEngine;
```

未対応の場合は共通エラーを返す。

## 4. Converter

### 4.1 ConvertRequest

```ts
export interface TextConvertRequest {
  inputMode?: "text";
  input: string;
  sourceEncoding: EncodingId;
  targetEncoding: EncodingId;
}

export interface HexConvertRequest {
  inputMode: "hex";
  hexInput: string;
  targetEncoding: EncodingId;
}

export type ConvertRequest = TextConvertRequest | HexConvertRequest;
```

`inputMode`を省略した要求はテキスト入力として扱う。HEX要求はバイト列を直接変換先文字コードでデコードし、テキストへ再エンコードしない。

### 4.2 ConversionError

```ts
export interface ConversionError {
  code: string;
  message: string;
  details?: unknown;
}
```

### 4.3 ConversionWarning

```ts
export interface ConversionWarning {
  code: string;
  message: string;
  details?: unknown;
}
```

### 4.4 ConvertResponse

```ts
export interface ConvertResponse {
  success: boolean;

  output: string | null;

  sourceBytes: Uint8Array | null;

  hex: string | null;

  errors: ConversionError[];

  warnings: ConversionWarning[];
}
```

### 4.5 文字コード自動判定

```ts
export interface EncodingDetectionCandidate {
  encoding: EncodingId;
  confidence: number;
  reason: string[];
}

export interface EncodingDetectionResult {
  candidates: EncodingDetectionCandidate[];
  detectedBOM: BOMInfo | null;
  isReliable: boolean;
  warnings: ConversionWarning[];
}

detectEncoding(
  bytes: Uint8Array
): EncodingDetectionResult;
```

自動判定は `src/lib/encoding/encodingDetection.ts` の `detectEncoding(bytes)` を使用する。HEXから判定する場合は、先に `hexToBytes()` で検証・変換する。自動判定は推定であり、ユーザーの選択を黙って上書きしない。

### 4.6 複数修復候補

```ts
export interface RepairCandidate {
  sourceEncoding: EncodingId;
  targetEncoding: EncodingId;
  output: string;
  hex: string;
  confidence: number;
  explanation: string[];
}

export interface RepairResponse {
  candidates: RepairCandidate[];
  detectedBOM: BOMInfo | null;
  warnings: ConversionWarning[];
  errors: ConversionError[];
}

suggestRepairCandidates(
  bytes: Uint8Array,
  targetEncodings?: EncodingId[]
): RepairResponse;
```

候補は実際のデコード結果に基づく。修復候補のスコアは候補間の相対的な推定であり、文字化け解消を保証しない。

### 4.7 BOM判定結果

既存の `detectBOM` を維持し、画面・候補提示へ渡すBOM情報は以下を使用する。

```ts
export interface BOMAnalysis {
  hasBOM: boolean;
  bom: BOMInfo | null;
  contentOffset: number;
  contentBytes: Uint8Array;
}

analyzeBOM(
  bytes: Uint8Array
): BOMAnalysis;
```

`contentBytes` と元のバイト列は別配列として扱い、元配列を破壊しない。

### 4.8 converterService

```ts
convert(
  request: ConvertRequest
): ConvertResponse;

convertFromHex(
  hex: string,
  targetEncoding: EncodingId
): ConvertResponse;
```

処理順序：

テキスト要求は変換元でエンコードした同じバイト列をHEX化し、変換先でデコードする。HEX要求と `convertFromHex()` はHEXから作ったバイト列を直接デコードする。失敗時は部分結果を成功として返さない。

同期処理として実装できないライブラリを採用する場合は、Promiseを返す非同期APIへ変更し、A・B・Cで合意する。

## 5. Binary

### 5.1 HEX

```ts
bytesToHex(
  bytes: Uint8Array
): string;

hexToBytes(
  hex: string
): Uint8Array;
```

`hexToBytes` は不正な入力を受け取った場合にエラーを返す。
現在は大文字・小文字と空白・タブ・改行を許容し、表示は大文字・スペース区切りとする。

### 5.2 BOM

```ts
detectBOM(
  bytes: Uint8Array
): BOMInfo | null;
```

```ts
export interface BOMInfo {
  encoding: EncodingId;
  bytes: Uint8Array;
}
```

BOMの付与・除去関数も必要に応じて実装する。

```ts
addBOM(bytes: Uint8Array, encoding: EncodingId): Uint8Array;
removeBOM(bytes: Uint8Array): Uint8Array;
analyzeBOM(bytes: Uint8Array): BOMAnalysis;
```

`BOMInfo` と `BOMAnalysis` は `src/lib/binary/bom.ts` で定義する。入力配列を破壊せず、UTF-32はBOM操作だけをサポートする。

### 5.3 改行コード

```ts
export type NewlineType =
  | "CRLF"
  | "LF"
  | "CR"
  | "NONE";

detectNewline(
  text: string
): NewlineType;
```

現行実装では `countNewlines(text)` がCRLF/LF/CRの件数を返し、`convertNewlines(text, target)` が改行を変換する。`detectNewline()` は最初に出現した改行種別を返す。

## 6. Unicode

### 6.1 正規化

```ts
normalizeText(
  text: string,
  form: NormalizationForm
): string;
```

### 6.2 コードポイント

```ts
export interface CodePointInfo {
  character: string;
  codePoint: number;
  hex: string;
  index: number;
}

analyzeCodePoints(
  text: string
): CodePointInfo[];
```

### 6.3 解析結果

```ts
export interface UnicodeAnalysis {
  original: string;
  normalized?: string;
  codePoints: CodePointInfo[];
}
```

異体字セレクタ・互換文字・サロゲート解析の詳細型は、各モジュールの実装時に追加する。

## 7. Platform

### 7.1 PlatformPreset

```ts
export interface PlatformPreset {
  id: PlatformId;
  label: string;
  description: string;

  encoding: EncodingId;

  newline: NewlineType;

  normalization?: NormalizationForm;
}
```

各値は代表的な設定例であり、OSの標準動作を保証するものではない。

### 7.2 CompatibilityResult

```ts
export interface CompatibilityResult {
  platform: PlatformId;

  supported: boolean;

  original: string;

  encodedBytes?: Uint8Array;

  decoded?: string;

  unchanged?: boolean;

  warnings: ConversionWarning[];
  errors: ConversionError[];
}
```

## 8. Hooks

### 8.1 useConverter

```ts
const {
  input,
  setInput,
  inputMode,
  setInputMode,
  hexInput,
  setHexInput,
  hexValidation,

  sourceEncoding,
  setSourceEncoding,

  targetEncoding,
  setTargetEncoding,

  result,
  isConverting,
  detection,
  repair,
  bomAnalysis,

  encodings,

  convert,
  reset,
} = useConverter();
```

役割：
- 入力状態の管理
- 文字コード選択状態の管理
- 変換処理の呼び出し
- 変換結果の保持
- リセット

`useConverter()` はさらに判定・修復候補の実行と選択、BOM検出・操作用の状態と関数を返す。詳細は `src/hooks/useConverter.ts` を参照する。

### 8.2 useAnalyzer

Unicode解析・互換性解析、正規化、改行変換の結果と状態を管理する。画面からは `analyze`、`normalize`、`convertNewline` を利用する。

### 8.3 useClipboard

コピー処理を提供する。

## 9. UI Components

A担当は以下のコンポーネントを実装する。

| Component | 主な役割 |
|---|---|
| TextInput | 入力 |
| TextOutput | 出力 |
| EncodingSelector | 文字コード選択 |
| ConvertButton | 変換実行 |
| HexViewer | HEX表示 |
| ConversionResult | 結果表示 |
| CharacterInspector | 文字解析 |
| UnicodeInspector | Unicode情報 |
| CompatibilityReport | 互換性レポート |
| ByteInspector | バイト列解析 |

これらのコンポーネントは現行画面に接続されている。UIは文字コードライブラリを直接importせず、HookとServiceを利用する。

## 10. インターフェース変更ルール

- 共通型を変更する場合は全担当に共有する。
- 引数や戻り値を変更する場合は関連テストも更新する。
- 文字コードIDは統一する。
- ライブラリ固有の型を他モジュールへ漏らさない。
- バイト列は `Uint8Array` を使用する。
- エラーは共通形式に変換する。

本書にないAPIを追加する場合は、関連する担当と合意する。
