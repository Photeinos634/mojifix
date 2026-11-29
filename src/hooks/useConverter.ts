"use client";

import { useState } from "react";
import { hexToBytes } from "@/lib/binary/hex";
import { getAllEncodingMetadata } from "@/lib/encoding/encodingMetadata";
import { initializeEncoding } from "@/lib/encoding/encodingInitializer";
import { convert } from "@/services/converterService";
import type { EncodingDefinition } from "@/types/encoding";
import type {
    ConvertResponse,
    EncodingDetectionCandidate,
    EncodingDetectionResult,
    RepairCandidate,
} from "@/types/converter";
import type { BOMAnalysis } from "@/lib/binary/bom";
import { analyzeBOM } from "@/lib/binary/bom";

initializeEncoding();
const availableEncodings: EncodingDefinition[] = getAllEncodingMetadata();

export function useConverter() {
    const [input, setInputState] = useState("");
    const [inputMode, setInputModeState] = useState<"text" | "hex">("text");
    const [hexInput, setHexInputState] = useState("");
    const [sourceEncoding, setSourceEncodingState] = useState("");
    const [targetEncoding, setTargetEncodingState] = useState("");
    const [result, setResult] = useState<ConvertResponse | null>(null);
    const [isConverting, setIsConverting] = useState(false);
    const [detectionResult, setDetectionResult] = useState<EncodingDetectionResult | null>(null);
    const [repairCandidates, setRepairCandidates] = useState<RepairCandidate[]>([]);
    const [bomAnalysis, setBomAnalysis] = useState<BOMAnalysis | null>(null);

    const clearIntegrationState = (): void => {
        setResult(null);
        setDetectionResult(null);
        setRepairCandidates([]);
        setBomAnalysis(null);
    };

    const setInput = (value: string): void => {
        setInputState(value);
        clearIntegrationState();
    };

    const setHexInput = (value: string): void => {
        setHexInputState(value);
        clearIntegrationState();
    };

    const setInputMode = (mode: "text" | "hex"): void => {
        setInputModeState(mode);
        clearIntegrationState();
    };

    const setSourceEncoding = (encoding: string): void => {
        setSourceEncodingState(encoding);
        clearIntegrationState();
    };

    const setTargetEncoding = (encoding: string): void => {
        setTargetEncodingState(encoding);
        clearIntegrationState();
    };

    const selectDetectionCandidate = (candidate: EncodingDetectionCandidate): void => {
        setSourceEncodingState(candidate.encoding);
        setResult(null);
    };

    const selectRepairCandidate = (candidate: RepairCandidate): void => {
        setSourceEncodingState(candidate.sourceEncoding);
        setTargetEncodingState(candidate.targetEncoding);
        try {
            setResult({
                success: true,
                output: candidate.output,
                sourceBytes: hexToBytes(candidate.hex),
                hex: candidate.hex,
                errors: [],
                warnings: [],
            });
        } catch (error) {
            setResult({
                success: false,
                output: null,
                sourceBytes: null,
                hex: null,
                errors: [{
                    code: "INVALID_REPAIR_CANDIDATE",
                    message: error instanceof Error ? error.message : "修復候補のHEXが不正です。",
                }],
                warnings: [],
            });
        }
    };

    const runConversion = (): void => {
        setIsConverting(true);
        try {
            setDetectionResult(null);
            setRepairCandidates([]);
            setBomAnalysis(null);
            if (inputMode === "hex") {
                setBomAnalysis(analyzeBOM(hexToBytes(hexInput)));
                setResult(convert({ inputMode: "hex", hexInput, targetEncoding }));
            } else {
                setResult(convert({ inputMode: "text", input, sourceEncoding, targetEncoding }));
            }
        } catch (error) {
            setResult({
                success: false,
                output: null,
                sourceBytes: null,
                hex: null,
                errors: [{
                    code: "INVALID_HEX",
                    message: error instanceof Error ? error.message : "HEX入力が不正です。",
                }],
                warnings: [],
            });
        } finally {
            setIsConverting(false);
        }
    };

    const reset = (): void => {
        setInputState("");
        setInputModeState("text");
        setHexInputState("");
        setSourceEncodingState("");
        setTargetEncodingState("");
        setResult(null);
        setDetectionResult(null);
        setRepairCandidates([]);
        setBomAnalysis(null);
    };

    return {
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
        detectionResult,
        setDetectionResult,
        repairCandidates,
        setRepairCandidates,
        bomAnalysis,
        selectDetectionCandidate,
        selectRepairCandidate,
        encodings: availableEncodings,
        convert: runConversion,
        reset,
    };
}
