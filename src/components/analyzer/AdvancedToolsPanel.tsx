"use client";

import type { ReactNode } from "react";
import type {
    AnalysisStatus,
    BOMAction,
    BOMActionStatus,
    BOMAnalysis,
    EncodingDetectionResult,
    HexValidationResult,
    RepairCandidate,
    RepairResponse,
} from "@/types/advancedAnalysis";
import type { EncodingId } from "@/types/encoding";

export type InputMode = "text" | "hex";

export interface AnalysisState<T> {
    status: AnalysisStatus;
    result: T | null;
    error: string | null;
}

export interface AdvancedToolsPanelProps {
    inputMode: InputMode;
    onInputModeChange: (mode: InputMode) => void;
    hexInput: string;
    onHexInputChange: (value: string) => void;
    hexValidation: HexValidationResult;
    onConvertHex: (hex: string) => void;
    isConvertingHex: boolean;
    detection: AnalysisState<EncodingDetectionResult>;
    onRunDetection: () => void;
    onSelectDetectionCandidate: (encoding: EncodingId) => void;
    repair: AnalysisState<RepairResponse>;
    onRunRepair: () => void;
    onSelectRepairCandidate: (candidate: RepairCandidate) => void;
    selectedRepairCandidate: RepairCandidate | null;
    bomAnalysis: BOMAnalysis | null;
    bomEncoding: EncodingId;
    bomEncodings: EncodingId[];
    onBOMEncodingChange: (encoding: EncodingId) => void;
    bomByteDisplay: { fullHex: string; contentHex: string } | null;
    onBOMAction: (action: BOMAction, encoding?: EncodingId) => void;
    bomActionStatus: BOMActionStatus;
    bomActionMessage: string | null;
    warnings: string[];
}

function confidenceLabel(confidence: number): string {
    return `${Math.round(confidence * 100)}%`;
}

function AnalysisMessage({
    status,
    error,
    children,
}: {
    status: AnalysisStatus;
    error: string | null;
    children: ReactNode;
}) {
    if (status === "loading") {
        return <p className="advanced-status" role="status">処理中…</p>;
    }

    if (status === "error") {
        return (
            <p className="advanced-status advanced-status--error" role="alert">
                {error ?? "処理に失敗しました。"}
            </p>
        );
    }

    return <>{children}</>;
}

export function AdvancedToolsPanel({
    inputMode,
    onInputModeChange,
    hexInput,
    onHexInputChange,
    hexValidation,
    onConvertHex,
    isConvertingHex,
    detection,
    onRunDetection,
    onSelectDetectionCandidate,
    repair,
    onRunRepair,
    onSelectRepairCandidate,
    selectedRepairCandidate,
    bomAnalysis,
    bomEncoding,
    bomEncodings,
    onBOMEncodingChange,
    bomByteDisplay,
    onBOMAction,
    bomActionStatus,
    bomActionMessage,
    warnings,
}: AdvancedToolsPanelProps) {
    const handleHexConvert = (): void => {
        if (hexValidation.isValid && hexValidation.hasBytes && !isConvertingHex) {
            onConvertHex(hexInput);
        }
    };

    return (
        <section className="advanced-tools" aria-label="文字コード解析・修復ツール">
            <div className="advanced-section">
                <div className="advanced-heading">
                    <div>
                        <span className="step-label">INPUT MODE</span>
                        <h2>入力モード</h2>
                    </div>
                    <div className="mode-switch" role="group" aria-label="入力モード">
                        <button
                            type="button"
                            aria-pressed={inputMode === "text"}
                            onClick={() => onInputModeChange("text")}
                        >
                            テキスト
                        </button>
                        <button
                            type="button"
                            aria-pressed={inputMode === "hex"}
                            onClick={() => onInputModeChange("hex")}
                        >
                            HEX編集
                        </button>
                    </div>
                </div>

                {inputMode === "hex" && (
                    <div className="hex-editor">
                        <label htmlFor="advanced-hex-input">HEXバイト列</label>
                        <p className="advanced-help">
                            HEX編集モードのバイト列を変換対象として扱います。空白・改行は区切りとして入力できます。
                        </p>
                        <textarea
                            id="advanced-hex-input"
                            className="advanced-hex-input"
                            value={hexInput}
                            onChange={(event) => onHexInputChange(event.currentTarget.value)}
                            spellCheck={false}
                            autoCapitalize="off"
                            autoCorrect="off"
                            aria-invalid={!hexValidation.isValid}
                            aria-describedby="hex-validation"
                            placeholder="例: E3 81 93"
                        />
                        <div
                            id="hex-validation"
                            className={`advanced-validation${hexValidation.isValid ? "" : " advanced-validation--error"}`}
                            role={hexValidation.isValid ? "status" : "alert"}
                        >
                            {!hexValidation.isValid && hexValidation.error === "invalid-character"
                                ? "16進数以外の文字が含まれています。"
                                : !hexValidation.isValid && hexValidation.error === "odd-length"
                                  ? "HEXの桁数が奇数です。2桁単位で入力してください。"
                                  : `${hexValidation.byteCount} バイト`}
                        </div>
                        <button
                            type="button"
                            className="advanced-primary-button"
                            onClick={handleHexConvert}
                            disabled={
                                !hexValidation.isValid ||
                                !hexValidation.hasBytes ||
                                isConvertingHex
                            }
                        >
                            {isConvertingHex ? "変換中…" : "このHEXで変換"}
                        </button>
                    </div>
                )}
            </div>

            {inputMode === "hex" && (
                <>
                    <section className="advanced-section" aria-labelledby="detection-title">
                        <div className="advanced-heading">
                            <div>
                                <span className="step-label">DETECTION</span>
                                <h2 id="detection-title">文字コード自動判定</h2>
                            </div>
                            <button
                                type="button"
                                className="advanced-secondary-button"
                                onClick={onRunDetection}
                                disabled={detection.status === "loading" || !hexValidation.isValid || !hexValidation.hasBytes}
                            >
                                {detection.status === "loading" ? "判定中…" : "候補を判定"}
                            </button>
                        </div>
                        <p className="advanced-help">
                            判定結果は推定候補です。選択するまで変換元文字コードは変更されません。
                        </p>
                        <AnalysisMessage status={detection.status} error={detection.error}>
                            {detection.status === "idle" && (
                                <p className="advanced-status">判定はまだ実行されていません。</p>
                            )}
                            {detection.status === "success" && detection.result?.candidates.length === 0 && (
                                <p className="advanced-status">文字コード候補を検出できませんでした。</p>
                            )}
                            {detection.status === "success" && detection.result && detection.result.candidates.length > 0 && (
                                <>
                                    {!detection.result.isReliable && (
                                        <p className="advanced-status advanced-status--warning">
                                            信頼度が低い推定です。候補を確認してください。
                                        </p>
                                    )}
                                    <ol className="candidate-list">
                                        {[...detection.result.candidates]
                                            .sort((left, right) => right.confidence - left.confidence)
                                            .map((candidate, index) => (
                                            <li className="candidate-card" key={`${candidate.encoding}-${index}`}>
                                                <div className="candidate-card__heading">
                                                    <strong>{candidate.encoding}</strong>
                                                    <span className="confidence-badge">
                                                        推定 {confidenceLabel(candidate.confidence)}
                                                    </span>
                                                </div>
                                                <ul className="reason-list">
                                                    {candidate.reason.map((reason, reasonIndex) => (
                                                        <li key={`${reason}-${reasonIndex}`}>{reason}</li>
                                                    ))}
                                                </ul>
                                                <button
                                                    type="button"
                                                    className="advanced-secondary-button"
                                                    onClick={() => onSelectDetectionCandidate(candidate.encoding)}
                                                >
                                                    この候補を変換元に選択
                                                </button>
                                            </li>
                                        ))}
                                    </ol>
                                </>
                            )}
                        </AnalysisMessage>
                        {detection.result?.warnings.map((warning, index) => (
                            <p className="advanced-status advanced-status--warning" key={`${warning.code}-${index}`}>
                                {warning.message}
                            </p>
                        ))}
                    </section>

                    <section className="advanced-section" aria-labelledby="repair-title">
                        <div className="advanced-heading">
                            <div>
                                <span className="step-label">REPAIR SUGGESTIONS</span>
                                <h2 id="repair-title">修復候補</h2>
                            </div>
                            <button
                                type="button"
                                className="advanced-secondary-button"
                                onClick={onRunRepair}
                                disabled={repair.status === "loading" || !hexValidation.isValid || !hexValidation.hasBytes}
                            >
                                {repair.status === "loading" ? "候補を作成中…" : "修復候補を作成"}
                            </button>
                        </div>
                        <p className="advanced-help">
                            候補はデコード結果の推定であり、正しい文章であることを保証しません。
                        </p>
                        <AnalysisMessage status={repair.status} error={repair.error}>
                            {repair.status === "idle" && (
                                <p className="advanced-status">修復候補はまだ作成されていません。</p>
                            )}
                            {repair.status === "success" && repair.result?.candidates.length === 0 && (
                                <p className="advanced-status">修復候補を作成できませんでした。</p>
                            )}
                            {repair.status === "success" && repair.result && repair.result.candidates.length > 0 && (
                                <ol className="candidate-list">
                                    {repair.result.candidates.map((candidate, index) => {
                                        const isSelected =
                                            selectedRepairCandidate === candidate;
                                        return (
                                            <li className="candidate-card" key={`${candidate.sourceEncoding}-${candidate.targetEncoding}-${index}`}>
                                                <div className="candidate-card__heading">
                                                    <strong>{candidate.sourceEncoding} → {candidate.targetEncoding}</strong>
                                                    <span className="confidence-badge">
                                                        推定 {confidenceLabel(candidate.confidence)}
                                                    </span>
                                                </div>
                                                <pre className="repair-output">{candidate.output || "（空の結果）"}</pre>
                                                <ul className="reason-list">
                                                    {candidate.explanation.map((explanation, explanationIndex) => (
                                                        <li key={`${explanation}-${explanationIndex}`}>{explanation}</li>
                                                    ))}
                                                </ul>
                                                <button
                                                    type="button"
                                                    className="advanced-secondary-button"
                                                    aria-pressed={isSelected}
                                                    onClick={() => onSelectRepairCandidate(candidate)}
                                                >
                                                    {isSelected ? "選択中の候補" : "この候補を結果に反映"}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ol>
                            )}
                        </AnalysisMessage>
                        {repair.result?.errors.map((error, index) => (
                            <p className="advanced-status advanced-status--error" role="alert" key={`${error.code}-${index}`}>
                                {error.message}
                            </p>
                        ))}
                        {repair.result?.warnings.map((warning, index) => (
                            <p className="advanced-status advanced-status--warning" key={`${warning.code}-${index}`}>
                                {warning.message}
                            </p>
                        ))}
                    </section>
                </>
            )}

            <section className="advanced-section" aria-labelledby="bom-title">
                <div className="advanced-heading">
                    <div>
                        <span className="step-label">BYTE ORDER MARK</span>
                        <h2 id="bom-title">BOM</h2>
                    </div>
                    <span className="bom-state">
                        {bomAnalysis === null
                            ? "未判定"
                            : bomAnalysis.hasBOM
                              ? "BOMあり"
                              : "BOMなし"}
                    </span>
                </div>
                {bomAnalysis && (
                    <>
                        <p className="advanced-status">
                            {bomAnalysis.hasBOM && bomAnalysis.bom
                                ? `${bomAnalysis.bom.encoding} · 先頭 ${bomAnalysis.bom.bytes.length} バイト`
                                : "先頭バイトに対応するBOMはありません。"}
                            {" "}本文開始位置: {bomAnalysis.contentOffset} バイト
                        </p>
                        {bomByteDisplay && (
                            <dl className="bom-byte-display">
                                <div>
                                    <dt>全バイト列 HEX</dt>
                                    <dd>{bomByteDisplay.fullHex || "（空）"}</dd>
                                </div>
                                <div>
                                    <dt>本文 HEX</dt>
                                    <dd>{bomByteDisplay.contentHex || "（空）"}</dd>
                                </div>
                            </dl>
                        )}
                    </>
                )}
                <label className="bom-encoding-field">
                    <span>追加するBOMの文字コード</span>
                    <select
                        value={bomEncoding}
                        onChange={(event) => onBOMEncodingChange(event.currentTarget.value)}
                        disabled={bomActionStatus === "loading" || bomEncodings.length === 0}
                    >
                        {bomEncodings.length === 0 ? (
                            <option value="">利用可能なBOMがありません</option>
                        ) : (
                            bomEncodings.map((encoding) => (
                                <option key={encoding} value={encoding}>{encoding}</option>
                            ))
                        )}
                    </select>
                </label>
                <div className="bom-actions" role="group" aria-label="BOM操作">
                    <button
                        type="button"
                        className="advanced-secondary-button"
                        onClick={() => onBOMAction("preserve")}
                        disabled={bomActionStatus === "loading"}
                    >
                        保持
                    </button>
                    <button
                        type="button"
                        className="advanced-secondary-button"
                        onClick={() => onBOMAction("remove")}
                        disabled={bomActionStatus === "loading"}
                    >
                        除去
                    </button>
                    <button
                        type="button"
                        className="advanced-secondary-button"
                        onClick={() => onBOMAction("add", bomEncoding)}
                        disabled={bomActionStatus === "loading" || !bomEncoding}
                    >
                        追加
                    </button>
                </div>
                {bomActionStatus === "loading" && (
                    <p className="advanced-status" role="status">BOMを処理中…</p>
                )}
                {bomActionMessage && (
                    <p
                        className={`advanced-status${bomActionStatus === "error" ? " advanced-status--error" : ""}`}
                        role={bomActionStatus === "error" ? "alert" : "status"}
                    >
                        {bomActionMessage}
                    </p>
                )}
            </section>

            {warnings.map((warning, index) => (
                <p className="advanced-status advanced-status--warning" key={`${warning}-${index}`}>
                    {warning}
                </p>
            ))}
        </section>
    );
}
