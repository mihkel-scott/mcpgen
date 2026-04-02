import type { ParsedApiSpec } from "../parser/types.js";
export interface GenerateProjectInput {
    parsed: ParsedApiSpec;
    selectedToolIds?: string[];
    serverName?: string;
}
export interface GeneratedProject {
    projectName: string;
    files: Record<string, string>;
    toolCount: number;
}
//# sourceMappingURL=types.d.ts.map