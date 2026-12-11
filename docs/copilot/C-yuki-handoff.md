# C担当 引継ぎ（Yuki実装分）

> Issue #10に対する当時の実装記録です。文書作成時点の「未完了」項目はその後実装されています。現状のAPIと統合状態は [README](../../README.md)、[設計書](../design.md)、ソースコードを参照してください。

## 1. 概要

Issue #10 に対して、C担当（Application Logic / Integration）の統合基盤を実装した。

A担当の画面表示とB担当の文字コード判定・修復アルゴリズムには変更を加えていない。C担当として、テキスト／HEXモード、Converter Service、共通型、BOM本文分離、候補選択状態を統合した。

## 2. 編集ファイルツリー

```text
docs/
└── copilot/
    └── C-yuki-handoff.md

src/
├── hooks/
│   └── useConverter.ts
├── lib/
│   ├── binary/
│   │   └── bom.ts
│   └── utils/
│       └── validation.ts
├── services/
│   └── converterService.ts
└── types/
    └── converter.ts

tests/
├── binary/
│   └── binaryUtils.test.ts
└── converter/
    └── converterService.test.ts
```

## 3. 編集内容

### 3.1 共通型

`src/types/converter.ts`

- 判別可能なテキスト／HEX変換要求を追加した。
- `EncodingDetectionCandidate`
- `EncodingDetectionResult`
- `RepairCandidate`
- `RepairResponse`

を追加し、判定候補、修復候補、共通エラーを型定義へ統合した。

既存のテキスト要求は互換性を維持するため `inputMode` を省略可能にしている。

### 3.2 Converter Hook

`src/hooks/useConverter.ts`

- `inputMode` と `hexInput` を状態として追加した。
- 判定候補、修復候補、BOM解析結果を状態として追加した。
- 入力、HEX、文字コード変更時に古い結果・候補・BOM情報をクリアする。
- 判定候補選択時に変換元文字コードを更新する。
- 修復候補選択時に文字コード、出力、HEXを保持する。
- 修復候補のHEXは `hexToBytes()` でバイト列へ復元するが再エンコードしない。
- 不正な候補HEXは `INVALID_REPAIR_CANDIDATE` として共通エラーへ変換する。
- モード切替時に誤った入力ソースへフォールバックしない。

### 3.3 Converter Service

`src/services/converterService.ts`

- テキストモードでは変換元文字コードでエンコードする既存処理を維持した。
- HEXモードでは `hexToBytes()` によりバイト列を生成し、変換先Engineへ直接デコードした。
- 変換元文字コードで中間デコードを行わない。
- 不正HEXは部分的な成功として扱わず、共通エラーを返す。
- 成功時は元バイト列と同じバイト列からHEXとデコード結果を生成する。

### 3.4 HEX検証

`src/lib/utils/validation.ts`

- テキスト要求とHEX要求を分離して検証する。
- HEXモードでは `hexToBytes()` を検証に利用する。
- 不正文字または奇数桁は共通エラーへ変換する。
- テキストモードでは変換元・変換先文字コードを従来通り検証する。

### 3.5 BOM解析

`src/lib/binary/bom.ts`

- `BOMAnalysis` 型と `analyzeBOM()` を追加した。
- 元バイト列を変更しない。
- BOM情報、本文開始オフセット、本文バイト列を別に保持する。
- BOMがない場合は本文バイト列へ元配列のコピーを設定する。

## 4. テスト内容

### 4.1 Converter Serviceテスト

`tests/converter/converterService.test.ts`

- テキストから通常の再解釈変換を行えること
- 空文字列を空バイト列として処理できること
- 未対応文字コードで失敗すること
- エンコード不能文字を失敗として返すこと
- 文字コード未選択を共通エラーで返すこと
- 編集済みHEXバイト列を変換先で直接デコードできること
- 不正HEXで部分的な成功を返さないこと
- 不正HEXで `INVALID_HEX` を返すこと

### 4.2 Binaryテスト

`tests/binary/binaryUtils.test.ts`

- バイト列とHEXの相互変換
- 不正HEXと奇数桁HEXの拒否
- BOMの検出、付与、除去
- BOM解析時に元配列を変更しないこと
- 元バイト列と本文バイト列を別配列として保持すること
- 内容オフセットと本文開始位置の一致
- バイト配列操作、改行コード検出

## 5. テスト結果

- `npm run typecheck`: 成功
- `npx vitest run`: 14テストファイル、87テスト成功
- `npm run lint`: エラーなし。既存Encoding Engineの未使用引数warning 2件
- `npm run build`: Next.js static exportビルド成功

Vitest実行時の設定ローダー警告はあるが、テスト失敗はない。

## 6. C担当タスクの完了状況

### 完了

- テキスト／HEXモードの判別可能な要求定義
- HEXモードで変換先エンジンへ直接デコード
- テキストモードの既存再解釈処理維持
- 不正HEXを共通エラーへ変換
- HEX表示と変換バイト列の一致
- 元バイト列と本文バイト列の分離
- 候補選択時に元バイト列を再エンコードしない
- 判定候補・修復候補・BOM状態の無効化
- 候補選択時の文字コードと出力保持

### 作成時点の未完了項目（現在は実装済み）

次の処理はB担当の公開APIに依存する。

- 判定候補の実際の生成
- 修復候補の実際の生成
- 修復候補へ本文オフセットを反映
- 判定失敗・修復候補失敗の実処理

想定APIは次の通り。

```ts
detectEncoding(bytes);
detectEncodingFromHex(hex);
suggestRepairCandidates(bytes, targetEncodings);
```

これらのAPIは現在 `src/lib/encoding/encodingDetection.ts` と `src/lib/encoding/repairCandidates.ts` に実装され、Hookおよび画面に接続されている。HEX判定は `detectEncodingFromHex()` ではなく、`hexToBytes()` で変換したバイト列を `detectEncoding()` に渡す。

C担当側で独自の判定アルゴリズムを実装すると、B担当のEncoding Engine・Registry・Resolverと責務が重複するため実施していない。

## 7. 後続統合で完了した項目

- `detectEncoding()` と `suggestRepairCandidates()` をHookから呼び出す。
- テキスト／HEX入力モードそれぞれから対象バイト列を生成する。
- 候補選択は明示操作に限定し、元バイト列を再エンコードしない。
- BOM操作と判定・修復結果を画面へ表示する。
- HEX検証と失敗状態をUIへ表示する。

共通インターフェースを変更する場合は、`docs/interfaces.md` の更新とA・B担当との合意が必要。
