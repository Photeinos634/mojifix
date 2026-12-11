"use client";

import { useState } from "react";
import {
    addBOM,
    analyzeBOM,
    removeBOM,
    type BOMAnalysis,
} from "@/lib/binary/bom";
import { bytesToHex, hexToBytes } from "@/lib/binary/hex";
import {
    getAllEncodingMetadata,
    getEncodingMetadata,
} from "@/lib/encoding/encodingMetadata";
import { detectEncoding } from "@/lib/encoding/encodingDetection";
import { initializeEncoding } from "@/lib/encoding/encodingInitializer";
import { resolveEncodingEngine } from "@/lib/encoding/encodingResolver";
import { suggestRepairCandidates } from "@/lib/encoding/repairCandidates";
import { validateHexInput } from "@/lib/utils/validation";
import { convert } from "@/services/converterService";
import type {
    AnalysisState,
    BOMAction,
    BOMActionStatus,
    EncodingDetectionResult,
    RepairResponse,
} from "@/types/advancedAnalysis";
import type { EncodingDefinition, EncodingId } from "@/types/encoding";
import type {
    ConvertResponse,
    RepairCandidate,
} from "@/types/converter";

initializeEncoding();
const availableEncodings: EncodingDefinition[] = getAllEncodingMetadata();
const bomEncodings: EncodingId[] = [
    "UTF-8",
    "UTF-16LE",
    "UTF-16BE",
    "UTF-32LE",
    "UTF-32BE",
];

function emptyAnalysisState<T>(): AnalysisState<T> {
    return { status: "idle", result: null, error: null };
}

function errorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
}

function failedHexResponse(message: string): ConvertResponse {
    return {
        success: false,
        output: null,
        sourceBytes: null,
        hex: null,
        errors: [{ code: "INVALID_HEX", message }],
        warnings: [],
    };
}

export function useConverter() {
    const [input, setInputState] = useState("");
    const [inputMode, setInputModeState] = useState<"text" | "hex">("text");
    const [hexInput, setHexInputState] = useState("");
    const [sourceEncoding, setSourceEncodingState] = useState("");
    const [targetEncoding, setTargetEncodingState] = useState("");
    const [result, setResult] = useState<ConvertResponse | null>(null);
    const [isConverting, setIsConverting] = useState(false);
    const [detection, setDetection] = useState<AnalysisState<EncodingDetectionResult>>(
        emptyAnalysisState,
    );
    const [repair, setRepair] = useState<AnalysisState<RepairResponse>>(
        emptyAnalysisState,
    );
    const [selectedRepairCandidate, setSelectedRepairCandidate] =
        useState<RepairCandidate | null>(null);
    const [bomAnalysis, setBomAnalysis] = useState<BOMAnalysis | null>(null);
    const [bomBytes, setBomBytes] = useState<Uint8Array | null>(null);
    const [bomEncoding, setBomEncoding] = useState<EncodingId>("UTF-8");
    const [bomActionStatus, setBomActionStatus] =
        useState<BOMActionStatus>("idle");
    const [bomActionMessage, setBomActionMessage] = useState<string | null>(null);

    const clearIntegrationState = (): void => {
        setResult(null);
        setDetection(emptyAnalysisState());
        setRepair(emptyAnalysisState());
        setSelectedRepairCandidate(null);
        setBomAnalysis(null);
        setBomBytes(null);
        setBomActionStatus("idle");
        setBomActionMessage(null);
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
        if (mode === inputMode) {
            return;
        }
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

    const getInputBytes = (): Uint8Array => {
        if (inputMode === "hex") {
            const validation = validateHexInput(hexInput);
            if (!validation.isValid || !validation.hasBytes) {
                throw new Error(
                    validation.error === "odd-length"
                        ? "HEXの桁数が奇数です。2桁単位で入力してください。"
                        : validation.error === "invalid-character"
                          ? "16進数以外の文字が含まれています。"
                          : "HEXバイト列を入力してください。",
                );
            }
            return hexToBytes(hexInput);
        }

        if (input.length === 0) {
            throw new Error("解析するテキストを入力してください。");
        }
        if (!sourceEncoding) {
            throw new Error("変換元の文字コードを選択してください。");
        }

        const engine = resolveEncodingEngine(sourceEncoding, "encode");
        return engine.encode(input, sourceEncoding);
    };

    const runDetection = (): void => {
        setDetection({ status: "loading", result: null, error: null });
        try {
            const response = detectEncoding(getInputBytes());
            setDetection({ status: "success", result: response, error: null });
        } catch (error) {
            setDetection({
                status: "error",
                result: null,
                error: errorMessage(error, "文字コードの判定に失敗しました。"),
            });
        }
    };

    const runRepair = (): void => {
        setRepair({ status: "loading", result: null, error: null });
        setSelectedRepairCandidate(null);
        try {
            const response = suggestRepairCandidates(getInputBytes());
            const candidates = inputMode === "text"
                ? response.candidates.map((candidate) =>
                      candidate.sourceEncoding === "unknown"
                          ? { ...candidate, sourceEncoding }
                          : candidate,
                  )
                : response.candidates;
            const result = { ...response, candidates };
            const hasOnlyErrors =
                candidates.length === 0 && response.errors.length > 0;
            setRepair({
                status: hasOnlyErrors ? "error" : "success",
                result,
                error: hasOnlyErrors
                    ? "修復候補を生成できませんでした。"
                    : null,
            });
        } catch (error) {
            setRepair({
                status: "error",
                result: null,
                error: errorMessage(error, "修復候補の生成に失敗しました。"),
            });
        }
    };

    const runBOMDetection = (): void => {
        try {
            const bytes = getInputBytes();
            setBomBytes(bytes);
            setBomAnalysis(analyzeBOM(bytes));
            setBomActionStatus("idle");
            setBomActionMessage(null);
        } catch (error) {
            setBomAnalysis(null);
            setBomBytes(null);
            setBomActionStatus("error");
            setBomActionMessage(
                errorMessage(error, "BOMの判定に失敗しました。"),
            );
        }
    };

    const runBOMAction = (action: BOMAction, encoding?: EncodingId): void => {
        setBomActionStatus("loading");
        setBomActionMessage(null);
        try {
            const bytes = bomBytes ?? getInputBytes();
            let updatedBytes = bytes;
            let message = "BOMを保持しました。バイト列は変更していません。";

            if (action === "remove") {
                const hadBOM = analyzeBOM(bytes).hasBOM;
                updatedBytes = removeBOM(bytes);
                message = hadBOM
                    ? "BOMを除去し、HEX入力を更新しました。"
                    : "BOMはありません。バイト列は変更していません。";
            } else if (action === "add") {
                if (!encoding) {
                    throw new Error("追加するBOMの文字コードを選択してください。");
                }
                updatedBytes = addBOM(bytes, encoding);
                message = `${encoding}のBOMを追加し、HEX入力を更新しました。`;
            }

            if (action !== "preserve") {
                setInputModeState("hex");
                setHexInputState(bytesToHex(updatedBytes));
                setResult(null);
                setDetection(emptyAnalysisState());
                setRepair(emptyAnalysisState());
                setSelectedRepairCandidate(null);
            }

            setBomBytes(updatedBytes);
            setBomAnalysis(analyzeBOM(updatedBytes));
            setBomActionStatus("success");
            setBomActionMessage(message);
        } catch (error) {
            setBomActionStatus("error");
            setBomActionMessage(
                errorMessage(error, "BOMを処理できませんでした。"),
            );
        }
    };

    const selectDetectionCandidate = (encoding: EncodingId): void => {
        setSourceEncodingState(encoding);
        setResult(null);
        setRepair(emptyAnalysisState());
        setSelectedRepairCandidate(null);
        setBomAnalysis(null);
        setBomBytes(null);
    };

    const selectRepairCandidate = (candidate: RepairCandidate): void => {
        const registeredSource = getEncodingMetadata(candidate.sourceEncoding);
        if (registeredSource?.capabilities.encode) {
            setSourceEncodingState(registeredSource.id);
        }
        setTargetEncodingState(candidate.targetEncoding);
        setSelectedRepairCandidate(candidate);
        try {
            const sourceBytes = hexToBytes(candidate.hex);
            setResult({
                success: true,
                output: candidate.output,
                sourceBytes,
                hex: candidate.hex,
                errors: [],
                warnings: [],
            });
            setBomBytes(sourceBytes);
            setBomAnalysis(analyzeBOM(sourceBytes));
        } catch (error) {
            setSelectedRepairCandidate(null);
            setResult({
                success: false,
                output: null,
                sourceBytes: null,
                hex: null,
                errors: [{
                    code: "INVALID_REPAIR_CANDIDATE",
                    message: errorMessage(error, "修復候補のHEXが不正です。"),
                }],
                warnings: [],
            });
        }
    };

    const runConversion = (): void => {
        setIsConverting(true);
        try {
            if (inputMode === "hex") {
                const validation = validateHexInput(hexInput);
                if (!validation.isValid) {
                    setResult(failedHexResponse(
                        validation.error === "odd-length"
                            ? "HEXの桁数が奇数です。2桁単位で入力してください。"
                            : "16進数以外の文字が含まれています。",
                    ));
                    return;
                }
                if (!validation.hasBytes) {
                    setResult(null);
                    return;
                }
            }

            const response = inputMode === "hex"
                ? convert({ inputMode: "hex", hexInput, targetEncoding })
                : convert({ inputMode: "text", input, sourceEncoding, targetEncoding });
            setResult(response);
            if (response.success && response.sourceBytes) {
                setBomBytes(response.sourceBytes);
                setBomAnalysis(analyzeBOM(response.sourceBytes));
            }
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
        clearIntegrationState();
    };

    const hexValidation = validateHexInput(hexInput);
    const canAnalyze = inputMode === "hex"
        ? hexValidation.isValid && hexValidation.hasBytes
        : input.length > 0 && Boolean(sourceEncoding);

    return {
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
        detectionResult: detection.result,
        detection,
        runDetection,
        repairCandidates: repair.result?.candidates ?? [],
        repair,
        selectedRepairCandidate,
        runRepair,
        bomAnalysis,
        bomByteDisplay: bomBytes && bomAnalysis
            ? {
                  fullHex: bytesToHex(bomBytes),
                  contentHex: bytesToHex(bomAnalysis.contentBytes),
              }
            : null,
        bomEncoding,
        bomEncodings,
        setBomEncoding,
        bomActionStatus,
        bomActionMessage,
        runBOMDetection,
        runBOMAction,
        selectDetectionCandidate,
        selectRepairCandidate,
        canAnalyze,
        encodings: availableEncodings,
        convert: runConversion,
        reset,
    };
}
