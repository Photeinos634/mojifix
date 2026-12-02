"use client";

import { useCallback, useState } from "react";
import {
    convertNewlines,
    type NewlineType,
} from "@/lib/binary/newline";
import { analyzeText } from "@/services/analyzerService";
import {
    analyzeCompatibility,
    type CompatibilityReport,
} from "@/services/compatibilityService";
import { normalizeText } from "@/lib/unicode/normalization";
import type { AnalyzerResult } from "@/types/analyzer";
import type { NormalizationForm } from "@/types/encoding";

export function useAnalyzer() {
    const [input, setInputState] = useState("");
    const [result, setResult] = useState<AnalyzerResult | null>(null);
    const [compatibility, setCompatibility] =
        useState<CompatibilityReport | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [normalizationForm, setNormalizationForm] =
        useState<NormalizationForm>("NFC");
    const [normalizedText, setNormalizedText] = useState<string | null>(null);
    const [newlineTarget, setNewlineTarget] =
        useState<Exclude<NewlineType, "NONE">>("LF");
    const [convertedNewlines, setConvertedNewlines] = useState<string | null>(null);

    const setInput = useCallback((value: string): void => {
        setInputState(value);
        setResult(null);
        setCompatibility(null);
        setError(null);
        setNormalizedText(null);
        setConvertedNewlines(null);
    }, []);

    const analyze = (value = input): void => {
        setInputState(value);
        try {
            setResult(analyzeText(value));
            setCompatibility(analyzeCompatibility(value));
            setError(null);
        } catch (caught) {
            setResult(null);
            setCompatibility(null);
            setError(
                caught instanceof Error
                    ? caught.message
                    : "テキストの解析に失敗しました。",
            );
        }
    };

    const normalize = (form: NormalizationForm, value = input): void => {
        setNormalizationForm(form);
        setNormalizedText(normalizeText(value, form));
    };

    const convertNewline = (
        target: Exclude<NewlineType, "NONE">,
        value = input,
    ): void => {
        setNewlineTarget(target);
        setConvertedNewlines(convertNewlines(value, target));
    };

    const reset = (): void => {
        setInputState("");
        setResult(null);
        setCompatibility(null);
        setError(null);
        setNormalizedText(null);
        setConvertedNewlines(null);
    };

    return {
        input,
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
        reset,
    };
}
