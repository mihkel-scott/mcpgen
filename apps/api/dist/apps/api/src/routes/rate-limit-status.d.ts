import { Hono } from "hono";
import type { ApiAuthEnv } from "../services/supabase-auth.js";
import { type AnonymousGenerationLimiter } from "../services/anonymous-generation-limit.js";
export type RateLimitStatusRouteDependencies = {
    anonymousGenerationLimiter?: AnonymousGenerationLimiter;
};
export interface RateLimitStatus {
    limit: number;
    remaining: number;
    resetDate: string;
    isAuthenticated: boolean;
}
export declare function createRateLimitStatusRoute(dependencies?: RateLimitStatusRouteDependencies): Hono<ApiAuthEnv, import("hono/types").BlankSchema, "/">;
export declare const rateLimitStatusRoute: Hono<ApiAuthEnv, import("hono/types").BlankSchema, "/">;
//# sourceMappingURL=rate-limit-status.d.ts.map