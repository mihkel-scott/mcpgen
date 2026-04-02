import { Context, Next } from "hono";
export interface RequestLimitsConfig {
    maxJsonBodySize?: number;
    maxFormBodySize?: number;
    maxHeaderSize?: number;
}
export declare function createRequestLimitsMiddleware(config?: RequestLimitsConfig): (context: Context, next: Next) => Promise<void>;
//# sourceMappingURL=request-limits.d.ts.map