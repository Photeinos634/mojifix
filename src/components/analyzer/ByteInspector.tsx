interface ByteInspectorProps {
    bytes: Uint8Array | null;
    hex: string | null;
}

export function ByteInspector({ bytes, hex }: ByteInspectorProps) {
    return (
        <section className="advanced-section" aria-labelledby="byte-inspector-title">
            <div className="advanced-heading">
                <div>
                    <span className="step-label">SOURCE BYTES</span>
                    <h2 id="byte-inspector-title">変換に使ったバイト列</h2>
                </div>
            </div>
            {bytes === null || hex === null ? (
                <p className="advanced-status">変換すると元バイト列を表示します。</p>
            ) : (
                <>
                    <p className="advanced-status">{bytes.length} バイト</p>
                    <pre className="analysis-output" aria-label="変換に使ったバイト列のHEX">
                        {hex || "（空）"}
                    </pre>
                </>
            )}
        </section>
    );
}
