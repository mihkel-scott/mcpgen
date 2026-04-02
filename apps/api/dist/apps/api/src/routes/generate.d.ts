import { Hono } from "hono";
import { type AnonymousGenerationLimiter } from "../services/anonymous-generation-limit.js";
import { generateZipFromParsedSpec } from "../services/codegen.js";
import { type ApiAuthEnv } from "../services/supabase-auth.js";
import { type UserGenerationTracker } from "../services/user-generation-tracker.js";
export type GenerateRouteDependencies = {
    anonymousGenerationLimiter?: AnonymousGenerationLimiter;
    generateZipFromParsedSpecImpl?: typeof generateZipFromParsedSpec;
    sessionIdFactory?: () => string;
    userGenerationTracker?: UserGenerationTracker;
};
export declare function createGenerateRoute(dependencies?: GenerateRouteDependencies): Hono<ApiAuthEnv, import("hono/types").BlankSchema, "/">;
export declare const generateRoute: Hono<ApiAuthEnv, import("hono/types").BlankSchema, "/">;
//# sourceMappingURL=generate.d.ts.map