export interface FileValidationOptions {
    maxSize?: number;
    allowedMimeTypes?: string[];
    allowedExtensions?: string[];
}
export declare function validateFile(file: File, options?: FileValidationOptions): void;
export declare function readFileAsText(file: File, encoding?: BufferEncoding): Promise<string>;
//# sourceMappingURL=file-validator.d.ts.map