"use client";

import { useEffect } from "react";
import { AdvancedToolsPanel } from "@/components/analyzer/AdvancedToolsPanel";
import { AnalysisPanel } from "@/components/analyzer/AnalysisPanel";
import { ConversionResult } from "@/components/converter/ConversionResult";
import { ConvertButton } from "@/components/converter/ConvertButton";
import { EncodingSelector } from "@/components/converter/EncodingSelector";
import { TextInput } from "@/components/editor/TextInput";
import { useClipboard } from "@/hooks/useClipboard";
import { useConverter } from "@/hooks/useConverter";

export default function Home() {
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
        runDetection,
        repair,
        selectedRepairCandidate,
        runRepair,
        selectDetectionCandidate,
        selectRepairCandidate,
        bomAnalysis,
        bomByteDisplay,
        bomEncoding,
        bomEncodings,
        setBomEncoding,
        bomActionStatus,
        bomActionMessage,
        runBOMDetection,
        runBOMAction,
        canAnalyze,
        encodings,
        convert,
        reset,
    } = useConverter();
    const { copy, isCopied, error: copyError } = useClipboard();
    const output = result?.output;
    const hex = result?.hex;
    const analysisText = inputMode === "text" ? input : (output ?? "");

    useEffect(() => {
        if (encodings.length === 0) {
            return;
        }

        if (!sourceEncoding) {
            const defaultSource = encodings.find(
                (encoding) => encoding.id.toUpperCase() === "WINDOWS-31J",
            );
            setSourceEncoding(defaultSource?.id ?? encodings[0].id);
        }
        if (!targetEncoding) {
            const defaultTarget = encodings.find(
                (encoding) => encoding.id.toUpperCase() === "UTF-8",
            );
            setTargetEncoding(defaultTarget?.id ?? encodings[0].id);
        }
    }, [
        encodings,
        setSourceEncoding,
        setTargetEncoding,
        sourceEncoding,
        targetEncoding,
    ]);

    const swapEncodings = (): void => {
        setSourceEncoding(targetEncoding);
        setTargetEncoding(sourceEncoding);
    };

    return (
        <div className="page-main">
            <section className="intro" aria-labelledby="page-title">
                <p className="eyebrow">MOJIFIX　文字コード修正室</p>
                <h1 id="page-title">文字化けを、読みやすい文字に。</h1>
                <p className="intro-copy">
                    文字コードの違いで読めなくなった文章を、ここでチェック。
                </p>
            </section>

            <section className="converter-card" aria-label="文字化け修正">
                <div className="section-heading" id="input">
                    <div>
                        <span className="step-label">01 / INPUT</span>
                        <h2>変換するデータを入力</h2>
                    </div>
                    <button
                        className="text-button"
                        type="button"
                        onClick={() => {
                            setInput("縺薙ｓ縺ｫ縺｡縺ｯ");
                            setInputMode("text");
                        }}
                    >
                        サンプルを試す <span aria-hidden="true">★</span>
                    </button>
                </div>

                <div
                    className="mode-switch"
                    role="group"
                    aria-label="入力モード"
                >
                    <button
                        type="button"
                        aria-pressed={inputMode === "text"}
                        onClick={() => setInputMode("text")}
                    >
                        テキスト
                    </button>
                    <button
                        type="button"
                        aria-pressed={inputMode === "hex"}
                        onClick={() => setInputMode("hex")}
                    >
                        HEX入力
                    </button>
                </div>

                {inputMode === "text" ? (
                    <>
                        <TextInput value={input} onChange={setInput} />
                        <div className="input-meta">
                            <span>
                                変換元の文字コードでバイト列を作成します
                            </span>
                            <span>{Array.from(input).length} 文字</span>
                        </div>
                    </>
                ) : (
                    <div className="hex-editor">
                        <label htmlFor="hex-input">HEXバイト列</label>
                        <p className="advanced-help">
                            空白や改行で区切れます。不正なHEX入力では変換を実行できません。
                        </p>
                        <textarea
                            id="hex-input"
                            className="advanced-hex-input"
                            value={hexInput}
                            onChange={(event) =>
                                setHexInput(event.currentTarget.value)
                            }
                            aria-invalid={!hexValidation.isValid}
                            aria-describedby="hex-validation"
                            spellCheck={false}
                            autoCapitalize="off"
                            autoCorrect="off"
                            placeholder="例: E3 81 93"
                        />
                        <div
                            id="hex-validation"
                            className={`advanced-validation${hexValidation.isValid ? "" : " advanced-validation--error"}`}
                            role={hexValidation.isValid ? "status" : "alert"}
                        >
                            {!hexValidation.isValid &&
                            hexValidation.error === "invalid-character"
                                ? "16進数以外の文字が含まれています。"
                                : !hexValidation.isValid &&
                                    hexValidation.error === "odd-length"
                                  ? "HEXの桁数が奇数です。2桁単位で入力してください。"
                                  : `${hexValidation.byteCount} バイト`}
                        </div>
                    </div>
                )}

                <div className="encoding-section" id="encoding">
                    <div className="section-heading encoding-heading">
                        <div>
                            <span className="step-label">02 / ENCODING</span>
                            <h2>文字コードを選択</h2>
                        </div>
                    </div>

                    <div
                        className={`encoding-controls${inputMode === "hex" ? " encoding-controls--hex" : ""}`}
                    >
                        {inputMode === "text" && (
                            <>
                                <EncodingSelector
                                    label="変換元"
                                    value={sourceEncoding}
                                    encodings={encodings}
                                    operation="encode"
                                    onChange={setSourceEncoding}
                                />
                                <button
                                    className="swap-button"
                                    type="button"
                                    aria-label="変換元と変換先を入れ替える"
                                    title="変換元と変換先を入れ替え"
                                    onClick={swapEncodings}
                                >
                                    ⇄
                                </button>
                            </>
                        )}
                        <EncodingSelector
                            label="変換先"
                            value={targetEncoding}
                            encodings={encodings}
                            operation="decode"
                            onChange={setTargetEncoding}
                        />
                    </div>

                    <ConvertButton
                        onClick={convert}
                        loading={isConverting}
                        disabled={
                            !targetEncoding ||
                            (inputMode === "text" && !sourceEncoding) ||
                            (inputMode === "hex" &&
                                (!hexValidation.isValid ||
                                    !hexValidation.hasBytes))
                        }
                    >
                        文字化けを修正する
                    </ConvertButton>
                </div>

                <section
                    className="result-section"
                    id="result"
                    aria-label="変換結果"
                >
                    <ConversionResult
                        output={output ?? null}
                        hex={hex ?? null}
                        errors={result?.errors ?? []}
                        warnings={result?.warnings ?? []}
                        onCopyOutput={
                            output === null || output === undefined
                                ? undefined
                                : () => void copy(output)
                        }
                        onCopyHex={
                            hex === null || hex === undefined
                                ? undefined
                                : () => void copy(hex)
                        }
                    />
                    <AnalysisPanel
                        input={analysisText}
                        sourceBytes={result?.sourceBytes ?? null}
                        sourceHex={result?.hex ?? null}
                    />
                    {copyError && (
                        <p className="message message--error" role="alert">
                            {copyError}
                        </p>
                    )}
                    {isCopied && (
                        <p className="message" role="status">
                            クリップボードにコピーしました。
                        </p>
                    )}
                    <button
                        className="reset-button"
                        type="button"
                        onClick={reset}
                    >
                        入力をリセット
                    </button>
                    <details className="placeholder-details">
                        <summary>文字化けはなぜ起こるのか</summary>
                        <p>
                            {" "}
                            コンピューターは文字をそのまま理解できないため、文字の一つひとつにバイト列を割り当てて認識する必要があります。{" "}
                            <br />
                            そのバイト列の割り当て方を「文字コード」と呼びます。
                            <br />
                            文字コードが異なる環境で文章をやり取りすると、バイト列の解釈が変わるため、文字化けが発生します。{" "}
                            <br />
                            Mojifix
                            は、文字コードの食い違いによって読めなくなったテキストやデータを解析し、元の正しい文章へ復元・変換するツールです。
                        </p>
                    </details>
                    <details className="placeholder-details">
                        <summary>HEXとは何か</summary>
                        <p>
                            HEXとは、コンピューター内部で扱われる「0と1の羅列(2進数)」を、人間が見やすいように｢0〜9の数字とA〜Fのアルファベット(16進数)｣で表したデータ表記です。
                            <br />
                            HEXを直接編集することで、破損した文字データを修復できる場合もあります。
                        </p>
                    </details>
                </section>
            </section>
            <section className="secondary-tools" aria-label="その他の機能">
                <div className="secondary-tools-heading">
                    <span className="step-label">MORE TOOLS</span>
                    <h2>その他の機能</h2>
                    <p>
                        文字コードの自動判定・修復候補や、Unicodeと互換性の詳細を確認できます。
                    </p>
                </div>
                <AdvancedToolsPanel
                    canAnalyze={canAnalyze}
                    sourceEncoding={sourceEncoding}
                    detection={detection}
                    onRunDetection={runDetection}
                    onSelectDetectionCandidate={selectDetectionCandidate}
                    repair={repair}
                    onRunRepair={runRepair}
                    onSelectRepairCandidate={selectRepairCandidate}
                    selectedRepairCandidate={selectedRepairCandidate}
                    bomAnalysis={bomAnalysis}
                    onRunBOMDetection={runBOMDetection}
                    bomEncoding={bomEncoding}
                    bomEncodings={bomEncodings}
                    onBOMEncodingChange={setBomEncoding}
                    bomByteDisplay={bomByteDisplay}
                    onBOMAction={runBOMAction}
                    bomActionStatus={bomActionStatus}
                    bomActionMessage={bomActionMessage}
                />
            </section>
            <p className="page-footnote">
                入力データはブラウザー内で処理され、サーバーには送信されません。
            </p>
        </div>
    );
}
