import type { CompatibilityReport as CompatibilityReportData } from "@/services/compatibilityService";
import { getPlatformPreset } from "@/lib/platform/presets";

interface CompatibilityReportProps {
    report: CompatibilityReportData;
}

export function CompatibilityReport({ report }: CompatibilityReportProps) {
    return (
        <section className="advanced-section" aria-labelledby="compatibility-report-title">
            <div className="advanced-heading">
                <div>
                    <span className="step-label">ENVIRONMENT EXAMPLES</span>
                    <h2 id="compatibility-report-title">環境設定例での互換性</h2>
                </div>
            </div>
            <p className="advanced-help">
                以下は代表的な設定例との比較です。各OSの標準動作を示すものではありません。
            </p>
            <div className="compatibility-results">
                {report.results.map((result) => {
                    const mappings = report.characterMappings[result.platform] ?? [];
                    const changed = mappings.filter((mapping) => mapping.changed);
                    const preset = getPlatformPreset(result.platform);
                    return (
                        <article className="compatibility-card" key={result.platform}>
                            <h3>{preset?.label ?? result.platform}</h3>
                            {preset && <p className="advanced-help">{preset.description}</p>}
                            <p className="advanced-status">
                                {result.supported
                                    ? result.unchanged
                                        ? "往復後も入力と一致"
                                        : "往復後に入力から変化"
                                    : "この設定では処理できません"}
                            </p>
                            {result.decoded !== undefined && (
                                <pre className="analysis-output">
                                    {result.decoded || "（空文字列）"}
                                </pre>
                            )}
                            {changed.length > 0 && (
                                <ul className="analysis-list">
                                    {changed.map((mapping) => (
                                        <li key={mapping.index}>
                                            位置 {mapping.index}: {mapping.original ?? "∅"} → {mapping.result ?? "∅"}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {result.warnings.map((warning, index) => (
                                <p className="advanced-status advanced-status--warning" key={`${warning.code}-${index}`}>
                                    {warning.message}
                                </p>
                            ))}
                            {result.errors.map((error, index) => (
                                <div key={`${error.code}-${index}`}>
                                    <p className="advanced-status advanced-status--error" role="alert">
                                        {error.message}
                                    </p>
                                    {typeof error.details === "string" && (
                                        <details className="advanced-help">
                                            <summary>技術的な詳細</summary>
                                            <pre className="analysis-output">{error.details}</pre>
                                        </details>
                                    )}
                                </div>
                            ))}
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
