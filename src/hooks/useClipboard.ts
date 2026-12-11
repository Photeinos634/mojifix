"use client";

import { useEffect, useRef, useState } from "react";

export function useClipboard() {
    const [isCopied, setIsCopied] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const copiedResetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => () => {
        if (copiedResetTimer.current) {
            clearTimeout(copiedResetTimer.current);
        }
    }, []);

    const copy = async (value: string): Promise<boolean> => {
        if (copiedResetTimer.current) {
            clearTimeout(copiedResetTimer.current);
            copiedResetTimer.current = null;
        }
        setIsCopied(false);
        setError(null);

        if (!navigator.clipboard?.writeText) {
            setError("このブラウザーではクリップボードへのコピーを利用できません。");
            return false;
        }

        try {
            await navigator.clipboard.writeText(value);
            setIsCopied(true);
            copiedResetTimer.current = setTimeout(() => {
                setIsCopied(false);
                copiedResetTimer.current = null;
            }, 2000);
            return true;
        } catch (caught) {
            setError(
                caught instanceof Error
                    ? `コピーできませんでした: ${caught.message}`
                    : "コピーできませんでした。",
            );
            return false;
        }
    };

    return { copy, isCopied, error };
}
