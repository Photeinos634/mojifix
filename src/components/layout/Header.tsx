import Link from "next/link";

export function Header() {
    return (
        <header className="site-header">
            <Link className="brand" href="/" aria-label="MojiFix ホーム">
                <span className="brand-mark" aria-hidden="true">
                    M&gt;
                </span>
                <span className="brand-name">MojiFix</span>
            </Link>
            <span className="header-note">
                DIRECT WEB TOOL　/　文字コード変換・文字化け確認
            </span>
            <span className="privacy-badge">
                <span className="privacy-dot" aria-hidden="true" />
                ブラウザー内で処理
            </span>
        </header>
    );
}