"use client";

import { useEffect } from "react";
import { ByteInspector } from "@/components/analyzer/ByteInspector";
import { CharacterInspector } from "@/components/analyzer/CharacterInspector";
import { CompatibilityReport } from "@/components/analyzer/CompatibilityReport";
import { UnicodeInspector } from "@/components/analyzer/UnicodeInspector";
import { useAnalyzer } from "@/hooks/useAnalyzer";

interface AnalysisPanelProps {
    input: string;
    sourceBytes: Uint8Array | null;
    sourceHex: string | null;
}

export function AnalysisPanel({
    input,
    sourceBytes,
    sourceHex,
}: AnalysisPanelProps) {
    const {
        setInput,
        result,
        compatibility,
        error,
        normalizationForm,
        setNormalizationForm,
        normalizedText,
        normalize,
        newlineTarget,
        setNewlineTarget,
        convertedNewlines,
        convertNewline,
        analyze,
    } = useAnalyzer();

    useEffect(() => {
        setInput(input);
    }, [input, setInput]);

    return (
        <section className="advanced-tools" aria-label="Unicode・互換性解析">
            <section className="advanced-section analysis-intro">
                <div className="advanced-heading">
                    <div>
                        <span className="step-label">TEXT ANALYSIS</span>
                        <h2>Unicode・互換性解析</h2>
                    </div>
                    <button
                        type="button"
                        className="advanced-primary-button"
                        onClick={() => analyze(input)}
                        disabled={input.length === 0}
                    >
                        入力テキストを解析
                    </button>
                </div>
                <p className="advanced-help">
                    コードポイント、互換文字、異体字セレクタ、サロゲート、改行コードと設定例での差異を表示します。
                </p>
                {error && (
                    <p className="advanced-status advanced-status--error" role="alert">
                        {error}
                    </p>
                )}
                {result && (
                    <details className="analysis-results">
                        <summary>結果</summary>
                        <div className="analysis-results__content">
                            <CharacterInspector
                                compatibility={result.compatibility}
                                variationSelectors={result.variationSelectors}
                                surrogates={result.surrogates}
                            />
                            <UnicodeInspector
                                codePoints={result.codePoints}
                                newline={result.newline}
                                newlineCounts={result.newlineCounts}
                                normalizationForm={normalizationForm}
                                onNormalizationFormChange={setNormalizationForm}
                                onNormalize={() => normalize(normalizationForm, input)}
                                normalizedText={normalizedText}
                                newlineTarget={newlineTarget}
                                onNewlineTargetChange={setNewlineTarget}
                                onConvertNewlines={() => convertNewline(newlineTarget, input)}
                                convertedNewlines={convertedNewlines}
                            />
                            {compatibility && <CompatibilityReport report={compatibility} />}
                        </div>
                    </details>
                )}
            </section>

            <ByteInspector bytes={sourceBytes} hex={sourceHex} />
        </section>
    );
}
