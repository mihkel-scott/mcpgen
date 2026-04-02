import { type ParsedApiSpec } from "@mcpgen/codegen";
export declare function generateZipFromParsedSpec(input: {
    parsedSpec: ParsedApiSpec;
    selectedToolIds?: string[];
    serverName?: string;
}): Promise<{
    parsed: ParsedApiSpec;
    project: import("@mcpgen/codegen").GeneratedProject;
    zip: Buffer<ArrayBufferLike>;
}>;
export declare function getLibraryTemplateById(id: string): Promise<{
    template: import("@mcpgen/codegen").LibraryTemplate;
    parsed: ParsedApiSpec;
} | null>;
export declare function generateLibraryZip(id: string): Promise<{
    template: import("@mcpgen/codegen").LibraryTemplate;
    project: import("@mcpgen/codegen").GeneratedProject;
    zip: Buffer<ArrayBufferLike>;
} | null>;
//# sourceMappingURL=codegen.d.ts.map