import { getEncodingMetadata } from "@/lib/encoding/encodingMetadata";
import { hexToBytes } from "@/lib/binary/hex";
import type { HexValidationResult } from "@/types/advancedAnalysis";
import type { ConvertRequest, ConversionError } from "@/types/converter";

export function validateHexInput(hex: string): HexValidationResult {
    const normalized = hex.replace(/\s+/g, "");

    if (!/^[0-9a-fA-F]*$/.test(normalized)) {
        return {
            isValid: false,
            hasBytes: false,
            error: "invalid-character",
            byteCount: 0,
        };
    }

    if (normalized.length % 2 !== 0) {
        return {
            isValid: false,
            hasBytes: false,
            error: "odd-length",
            byteCount: Math.floor(normalized.length / 2),
        };
    }

    return {
        isValid: true,
        hasBytes: normalized.length > 0,
        error: null,
        byteCount: normalized.length / 2,
    };
}

export function validateConvertRequest(request: ConvertRequest): ConversionError[] {
    const errors: ConversionError[] = [];

    if (request.inputMode === "hex") {
        if (typeof request.hexInput !== "string") {
            errors.push({ code: "INVALID_HEX_INPUT", message: "HEX入力は文字列である必要があります。" });
        } else {
            try {
                hexToBytes(request.hexInput);
            } catch (error) {
                errors.push({
                    code: "INVALID_HEX",
                    message: error instanceof Error ? error.message : "HEX入力が不正です。",
                });
            }
        }
    } else {
        if (typeof request.input !== "string") {
            errors.push({ code: "INVALID_INPUT", message: "入力は文字列である必要があります。" });
        }

        if (!request.sourceEncoding) {
            errors.push({ code: "SOURCE_ENCODING_REQUIRED", message: "変換元の文字コードを選択してください。" });
        } else {
            const source = getEncodingMetadata(request.sourceEncoding);
            if (!source) {
                errors.push({
                    code: "UNSUPPORTED_SOURCE_ENCODING",
                    message: `未対応の変換元文字コードです: ${request.sourceEncoding}`,
                });
            } else if (!source.capabilities.encode) {
                errors.push({
                    code: "SOURCE_ENCODING_NOT_ENCODABLE",
                    message: `変換元文字コードはエンコードに対応していません: ${source.label}`,
                });
            }
        }
    }

    if (!request.targetEncoding) {
        errors.push({ code: "TARGET_ENCODING_REQUIRED", message: "変換先の文字コードを選択してください。" });
    } else {
        const target = getEncodingMetadata(request.targetEncoding);
        if (!target) {
            errors.push({
                code: "UNSUPPORTED_TARGET_ENCODING",
                message: `未対応の変換先文字コードです: ${request.targetEncoding}`,
            });
        } else if (!target.capabilities.decode) {
            errors.push({
                code: "TARGET_ENCODING_NOT_DECODABLE",
                message: `変換先文字コードはデコードに対応していません: ${target.label}`,
            });
        }
    }

    return errors;
}
