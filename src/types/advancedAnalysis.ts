import type {
    ConversionError,
    ConversionWarning,
} from "@/types/converter";
import type { EncodingId } from "@/types/encoding";

export interface BOMInfo {
    encoding: EncodingId;
    bytes: Uint8Array;
}

export interface BOMAnalysis {
    hasBOM: boolean;
    bom: BOMInfo | null;
    contentOffset: number;
    contentBytes: Uint8Array;
}

export interface EncodingDetectionCandidate {
    encoding: EncodingId;
    confidence: number;
    reason: string[];
}

export interface EncodingDetectionResult {
    candidates: EncodingDetectionCandidate[];
    detectedBOM: BOMInfo | null;
    isReliable: boolean;
    warnings: ConversionWarning[];
}

export interface RepairCandidate {
    sourceEncoding: EncodingId;
    targetEncoding: EncodingId;
    output: string;
    hex: string;
    confidence: number;
    explanation: string[];
}

export interface RepairResponse {
    candidates: RepairCandidate[];
    detectedBOM: BOMInfo | null;
    warnings: ConversionWarning[];
    errors: ConversionError[];
}

export type AnalysisStatus = "idle" | "loading" | "success" | "error";
export type BOMAction = "preserve" | "remove" | "add";
export type BOMActionStatus = "idle" | "loading" | "success" | "error";

export interface AnalysisState<T> {
    status: AnalysisStatus;
    result: T | null;
    error: string | null;
}

export interface HexValidationResult {
    isValid: boolean;
    hasBytes: boolean;
    error: "invalid-character" | "odd-length" | null;
    byteCount: number;
}
