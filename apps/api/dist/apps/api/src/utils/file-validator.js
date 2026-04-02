import { HTTPException } from "hono/http-exception";
const DEFAULT_OPTIONS = {
    maxSize: 5 * 1024 * 1024, // 5 MB
    allowedMimeTypes: [
        "application/json",
        "application/yaml",
        "text/yaml",
        "text/plain",
        "application/openapi+json",
        "application/openapi+yaml"
    ],
    allowedExtensions: ["json", "yaml", "yml", "txt"]
};
export function validateFile(file, options = {}) {
    const finalOptions = { ...DEFAULT_OPTIONS, ...options };
    // Check file size
    if (finalOptions.maxSize && file.size > finalOptions.maxSize) {
        throw new HTTPException(400, {
            message: `File size exceeds maximum allowed size of ${finalOptions.maxSize} bytes`
        });
    }
    // Check MIME type
    if (finalOptions.allowedMimeTypes && finalOptions.allowedMimeTypes.length > 0) {
        if (!finalOptions.allowedMimeTypes.includes(file.type)) {
            throw new HTTPException(400, {
                message: `File type "${file.type}" is not allowed. Allowed types: ${finalOptions.allowedMimeTypes.join(", ")}`
            });
        }
    }
    // Check file extension
    if (finalOptions.allowedExtensions && finalOptions.allowedExtensions.length > 0) {
        const extension = file.name.split(".").pop()?.toLowerCase();
        if (!extension || !finalOptions.allowedExtensions.includes(extension)) {
            throw new HTTPException(400, {
                message: `File extension "${extension}" is not allowed. Allowed extensions: ${finalOptions.allowedExtensions.join(", ")}`
            });
        }
    }
}
export async function readFileAsText(file, encoding = "utf-8") {
    try {
        return await file.text();
    }
    catch (error) {
        throw new HTTPException(400, {
            message: "Failed to read file content"
        });
    }
}
//# sourceMappingURL=file-validator.js.map