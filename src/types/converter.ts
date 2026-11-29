import type { EncodingId } from "@/types/encoding";
import type { BOMInfo } from "@/lib/binary/bom";

export interface TextConvertRequest {
    inputMode?: "text";
    input: string;
    sourceEncoding: EncodingId;
    targetEncoding: EncodingId;
}

export interface HexConvertRequest {
    inputMode: "hex";
    hexInput: string;
    targetEncoding: EncodingId;
}

export type ConvertRequest = TextConvertRequest | HexConvertRequest;

export interface ConversionError {
    code: string;
    message: string;
    details?: unknown;
}

export interface ConversionWarning {
    code: string;
    message: string;
    details?: unknown;
}

export interface ConvertResponse {
    success: boolean;
    output: string | null;
    sourceBytes: Uint8Array | null;
    hex: string | null;
    errors: ConversionError[];
    warnings: ConversionWarning[];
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
