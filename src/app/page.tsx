"use client";

import { useEffect } from "react";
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
        sourceEncoding,
        setSourceEncoding,
        targetEncoding,
        setTargetEncoding,
        result,
        isConverting,
        encodings,
        convert,
        reset,
    } = useConverter();
    const { copy, error: copyError } = useClipboard();
    const output = result?.output;
    const hex = result?.hex;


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
    }, [encodings, setSourceEncoding, setTargetEncoding, sourceEncoding, targetEncoding]);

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

                <div className="mode-switch" role="group" aria-label="入力モード">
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
                            <span>変換元の文字コードでバイト列を作成します</span>
                            <span>{input.length} 文字</span>
                        </div>
                    </>
                ) : (
                    <div className="hex-editor">
                        <label htmlFor="hex-input">HEXバイト列</label>
                        <p className="advanced-help">
                            空白や改行で区切れます。入力内容は変換時に検証されます。
                        </p>
                        <textarea
                            id="hex-input"
                            className="advanced-hex-input"
                            value={hexInput}
                            onChange={(event) => setHexInput(event.currentTarget.value)}
                            spellCheck={false}
                            autoCapitalize="off"
                            autoCorrect="off"
                            placeholder="例: E3 81 93"
                        />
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
                    {copyError && (
                        <p className="message message--error" role="alert">
                            {copyError}
                        </p>
                    )}
                    <button
                        className="reset-button"
                        type="button"
                        onClick={reset}
                    >
                        入力をリセット
                    </button>
                </section>
            </section>
            <p className="page-footnote">
                入力データはブラウザー内で処理され、サーバーには送信されません。
            </p>
        </div>
    );
}
