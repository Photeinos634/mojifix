import type { NewlineCounts, NewlineType } from "@/lib/binary/newline";
import type { CodePointInfo } from "@/lib/unicode/codePoint";
import type { NormalizationForm } from "@/types/encoding";

function isNormalizationForm(value: string): value is NormalizationForm {
    return value === "NFC" || value === "NFD" || value === "NFKC" || value === "NFKD";
}

function isNewlineTarget(
    value: string,
): value is Exclude<NewlineType, "NONE"> {
    return value === "CRLF" || value === "LF" || value === "CR";
}

interface UnicodeInspectorProps {
    codePoints: CodePointInfo[];
    newline: NewlineType;
    newlineCounts: NewlineCounts;
    normalizationForm: NormalizationForm;
    onNormalizationFormChange: (form: NormalizationForm) => void;
    onNormalize: () => void;
    normalizedText: string | null;
    newlineTarget: Exclude<NewlineType, "NONE">;
    onNewlineTargetChange: (target: Exclude<NewlineType, "NONE">) => void;
    onConvertNewlines: () => void;
    convertedNewlines: string | null;
}

export function UnicodeInspector({
    codePoints,
    newline,
    newlineCounts,
    normalizationForm,
    onNormalizationFormChange,
    onNormalize,
    normalizedText,
    newlineTarget,
    onNewlineTargetChange,
    onConvertNewlines,
    convertedNewlines,
}: UnicodeInspectorProps) {
    return (
        <section className="advanced-section" aria-labelledby="unicode-inspector-title">
            <div className="advanced-heading">
                <div>
                    <span className="step-label">UNICODE</span>
                    <h2 id="unicode-inspector-title">Unicode・改行コード</h2>
                </div>
            </div>
            <p className="advanced-status">
                コードポイント数: {codePoints.length} · 最初に現れる改行: {newline}
            </p>
            <div className="analysis-summary" aria-label="改行コードの出現数">
                <span>CRLF: {newlineCounts.CRLF}</span>
                <span>LF: {newlineCounts.LF}</span>
                <span>CR: {newlineCounts.CR}</span>
            </div>

            <h3 className="analysis-subheading">コードポイント</h3>
            {codePoints.length === 0 ? (
                <p className="advanced-status">解析する文字がありません。</p>
            ) : (
                <div className="analysis-table-wrap">
                    <table className="analysis-table">
                        <thead>
                            <tr>
                                <th scope="col">位置</th>
                                <th scope="col">文字</th>
                                <th scope="col">コードポイント</th>
                            </tr>
                        </thead>
                        <tbody>
                            {codePoints.map((item, index) => (
                                <tr key={`${item.index}-${item.hex}-${index}`}>
                                    <td>{item.index}</td>
                                    <td>{item.character}</td>
                                    <td>{item.hex}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <h3 className="analysis-subheading">Unicode正規化</h3>
            <div className="analysis-controls">
                <label>
                    <span>正規化形式</span>
                    <select
                        value={normalizationForm}
                        onChange={(event) => {
                            const value = event.currentTarget.value;
                            if (isNormalizationForm(value)) {
                                onNormalizationFormChange(value);
                            }
                        }}
                    >
                        <option value="NFC">NFC</option>
                        <option value="NFD">NFD</option>
                        <option value="NFKC">NFKC</option>
                        <option value="NFKD">NFKD</option>
                    </select>
                </label>
                <button
                    type="button"
                    className="advanced-secondary-button"
                    onClick={onNormalize}
                >
                    正規化結果を表示
                </button>
            </div>
            {normalizedText !== null && (
                <pre className="analysis-output" aria-label="正規化後のテキスト">
                    {normalizedText || "（空文字列）"}
                </pre>
            )}

            <h3 className="analysis-subheading">改行コード変換</h3>
            <div className="analysis-controls">
                <label>
                    <span>変換先</span>
                    <select
                        value={newlineTarget}
                        onChange={(event) => {
                            const value = event.currentTarget.value;
                            if (isNewlineTarget(value)) {
                                onNewlineTargetChange(value);
                            }
                        }}
                    >
                        <option value="CRLF">CRLF</option>
                        <option value="LF">LF</option>
                        <option value="CR">CR</option>
                    </select>
                </label>
                <button
                    type="button"
                    className="advanced-secondary-button"
                    onClick={onConvertNewlines}
                >
                    改行を変換
                </button>
            </div>
            {convertedNewlines !== null && (
                <pre className="analysis-output" aria-label="改行変換後のテキスト">
                    {convertedNewlines || "（空文字列）"}
                </pre>
            )}
        </section>
    );
}
