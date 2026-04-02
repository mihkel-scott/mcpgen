import type { ParsedSecurityScheme, ParsedTool } from "../parser/types.js";
import type { GeneratedProject } from "./types.js";
export interface GenerateCloudflareWorkerTemplateInput {
    serverName?: string;
    compatibilityDate?: string;
    tools?: ParsedTool[];
    securitySchemes?: ParsedSecurityScheme[];
    apiBaseUrl?: string;
}
export declare function generateCloudflareWorkerTemplate(input?: GenerateCloudflareWorkerTemplateInput): GeneratedProject;
//# sourceMappingURL=cloudflare-worker.d.ts.map