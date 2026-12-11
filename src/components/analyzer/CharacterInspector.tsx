import type { CompatibilityInfo } from "@/lib/unicode/compatibility";
import type { SurrogateInfo } from "@/lib/unicode/surrogate";
import type { VariationSelectorInfo } from "@/lib/unicode/variationSelector";

interface CharacterInspectorProps {
    compatibility: CompatibilityInfo[];
    variationSelectors: VariationSelectorInfo[];
    surrogates: SurrogateInfo[];
}

export function CharacterInspector({
    compatibility,
    variationSelectors,
    surrogates,
}: CharacterInspectorProps) {
    const compatibleCharacters = compatibility.filter((item) => item.isCompatible);

    return (
        <section className="advanced-section" aria-labelledby="character-inspector-title">
            <div className="advanced-heading">
                <div>
                    <span className="step-label">CHARACTER DETAILS</span>
                    <h2 id="character-inspector-title">文字の特徴</h2>
                </div>
            </div>
            <div className="analysis-summary">
                <span>互換文字: {compatibleCharacters.length}</span>
                <span>異体字セレクタ: {variationSelectors.length}</span>
                <span>サロゲート: {surrogates.length}</span>
            </div>

            <h3 className="analysis-subheading">NFKCで変化する互換文字</h3>
            {compatibleCharacters.length === 0 ? (
                <p className="advanced-status">該当する文字はありません。</p>
            ) : (
                <div className="analysis-table-wrap">
                    <table className="analysis-table">
                        <thead>
                            <tr>
                                <th scope="col">文字</th>
                                <th scope="col">コードポイント</th>
                                <th scope="col">NFKC後</th>
                                <th scope="col">NFKC後コード</th>
                            </tr>
                        </thead>
                        <tbody>
                            {compatibleCharacters.map((item, index) => (
                                <tr key={`${item.codePoint}-${index}`}>
                                    <td>{item.character}</td>
                                    <td>{item.codePoint}</td>
                                    <td>{item.normalized}</td>
                                    <td>{item.normalizedCodePoint}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <h3 className="analysis-subheading">異体字セレクタ</h3>
            {variationSelectors.length === 0 ? (
                <p className="advanced-status">該当する文字はありません。</p>
            ) : (
                <ul className="analysis-list">
                    {variationSelectors.map((item, index) => (
                        <li key={`${item.index}-${index}`}>
                            {item.character}{item.selector} — {item.characterCodePoint} + {item.selectorCodePoint}
                        </li>
                    ))}
                </ul>
            )}

            <h3 className="analysis-subheading">UTF-16サロゲート</h3>
            {surrogates.length === 0 ? (
                <p className="advanced-status">サロゲートペアや不整合なサロゲートはありません。</p>
            ) : (
                <ul className="analysis-list">
                    {surrogates.map((item, index) => (
                        <li key={`${item.index}-${index}`}>
                            {item.codePoint} — {item.type === "pair"
                                ? "サロゲートペア"
                                : item.type === "unpaired-high"
                                  ? "孤立した上位サロゲート"
                                  : "孤立した下位サロゲート"}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
