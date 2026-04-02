import type { ParsedApiSpec, ParsedTool } from "@mcpgen/codegen";
export interface WorkerCodeGeneratorInput {
    parsedSpec: ParsedApiSpec;
    selectedTools?: ParsedTool[];
    serverName?: string;
}
/**
 * Generates a minimal Cloudflare Worker script that proxies to an API
 * and exposes MCP-style endpoints.
 * This generates JavaScript that can be deployed directly without compilation.
 */
export declare function generateWorkerCode(input: WorkerCodeGeneratorInput): string;
//# sourceMappingURL=worker-code-generator.d.ts.map