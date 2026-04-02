import type { OpenAPI } from "openapi-types";
export type HttpMethod = "get" | "post" | "put" | "patch" | "delete" | "head" | "options";
export interface ParseSpecInput {
    source: {
        kind: "url";
        url: string;
    } | {
        kind: "raw";
        raw: string;
        filename?: string;
    };
}
export interface ParsedParameter {
    name: string;
    in: "path" | "query" | "header" | "cookie" | "body";
    required: boolean;
    description?: string;
    schema: unknown;
}
export interface ParsedSecurityScheme {
    id: string;
    type: "apiKey" | "http" | "oauth2" | "openIdConnect" | "none";
    name?: string;
    in?: "query" | "header" | "cookie";
    scheme?: string;
    description?: string;
}
export interface ParsedTool {
    id: string;
    name: string;
    description: string;
    method: HttpMethod;
    path: string;
    group: string;
    operationId: string;
    parameters: ParsedParameter[];
    requestBodyRequired: boolean;
    responseSchema?: unknown;
    successStatus: string;
    security: ParsedSecurityScheme[];
}
export interface ParsedApiSpec {
    title: string;
    version: string;
    description?: string;
    baseUrl?: string;
    tools: ParsedTool[];
    securitySchemes: ParsedSecurityScheme[];
    rawDocument: OpenAPI.Document;
}
//# sourceMappingURL=types.d.ts.map