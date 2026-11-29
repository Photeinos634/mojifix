import { bytesToHex, hexToBytes } from "@/lib/binary/hex";
import { initializeEncoding } from "@/lib/encoding/encodingInitializer";
import { resolveEncodingEngine } from "@/lib/encoding/encodingResolver";
import { createConversionError } from "@/lib/utils/errorHandler";
import { validateConvertRequest } from "@/lib/utils/validation";
import type { EncodingId } from "@/types/encoding";
import type {
    ConvertRequest,
    ConvertResponse,
    ConversionError,
} from "@/types/converter";

function failedResponse(errors: ConversionError[]): ConvertResponse {
    return {
        success: false,
        output: null,
        sourceBytes: null,
        hex: null,
        errors,
        warnings: [],
    };
}

export function convert(request: ConvertRequest): ConvertResponse {
    initializeEncoding();

    const validationErrors = validateConvertRequest(request);
    if (validationErrors.length > 0) {
        return failedResponse(validationErrors);
    }

    let sourceBytes: Uint8Array;
    if (request.inputMode === "hex") {
        try {
            sourceBytes = hexToBytes(request.hexInput);
        } catch (error) {
            return failedResponse([
                createConversionError(
                    "INVALID_HEX",
                    error,
                    "HEX入力が不正です。",
                ),
            ]);
        }
    } else {
        let sourceEngine;
        try {
            sourceEngine = resolveEncodingEngine(request.sourceEncoding, "encode");
        } catch (error) {
            return failedResponse([
                createConversionError(
                    "SOURCE_ENGINE_UNAVAILABLE",
                    error,
                    "変換元の文字コードエンジンを利用できません。",
                ),
            ]);
        }

        try {
            sourceBytes = sourceEngine.encode(request.input, request.sourceEncoding);
        } catch (error) {
            return failedResponse([
                createConversionError(
                    "ENCODE_FAILED",
                    error,
                    "入力を変換元の文字コードでエンコードできませんでした。",
                ),
            ]);
        }
    }

    let targetEngine;
    try {
        targetEngine = resolveEncodingEngine(request.targetEncoding, "decode");
    } catch (error) {
        return failedResponse([
            createConversionError(
                "TARGET_ENGINE_UNAVAILABLE",
                error,
                "変換先の文字コードエンジンを利用できません。",
            ),
        ]);
    }

    try {
        const output = targetEngine.decode(sourceBytes, request.targetEncoding);
        return {
            success: true,
            output,
            sourceBytes,
            hex: bytesToHex(sourceBytes),
            errors: [],
            warnings: [],
        };
    } catch (error) {
        return failedResponse([
            createConversionError(
                "DECODE_FAILED",
                error,
                "生成したバイト列を変換先の文字コードでデコードできませんでした。",
            ),
        ]);
    }
}

/**
 * HEX入力を直接バイト列に変換してデコードする。
 * テキストへの再エンコードは行わない。
 */
export function convertFromHex(
    hex: string,
    targetEncoding: EncodingId,
): ConvertResponse {
    initializeEncoding();

    let sourceBytes: Uint8Array;

    // HEXの検証・変換に失敗した場合、エンジンには渡さない。
    try {
        sourceBytes = hexToBytes(hex);
    } catch (error) {
        return failedResponse([
            createConversionError(
                "INVALID_HEX_INPUT",
                error,
                "HEX入力が正しくありません。",
            ),
        ]);
    }

    let targetEngine;
    try {
        targetEngine = resolveEncodingEngine(targetEncoding, "decode");
    } catch (error) {
        return failedResponse([
            createConversionError(
                "TARGET_ENGINE_UNAVAILABLE",
                error,
                "変換先の文字コードエンジンを利用できません。",
            ),
        ]);
    }

    try {
        const output = targetEngine.decode(sourceBytes, targetEncoding);

        return {
            success: true,
            output,
            sourceBytes,
            hex: bytesToHex(sourceBytes),
            errors: [],
            warnings: [],
        };
    } catch (error) {
        return failedResponse([
            createConversionError(
                "DECODE_FAILED",
                error,
                "HEXのバイト列をデコードできませんでした。",
            ),
        ]);
    }
}
