import type { ParsedApiSpec, ParseSpecInput } from "@mcpgen/codegen";
export declare class RouteError extends Error {
    readonly status: number;
    constructor(status: number, message: string);
}
type ParseOpenApiSpec = (input: ParseSpecInput) => Promise<ParsedApiSpec>;
export declare function parseSpecSource(input: {
    url?: string;
    rawSpec?: string;
}, dependencies?: {
    fetchImpl?: typeof fetch;
    parseOpenApiSpecImpl?: ParseOpenApiSpec;
}): Promise<ParsedApiSpec>;
export {};
//# sourceMappingURL=parser.d.ts.map