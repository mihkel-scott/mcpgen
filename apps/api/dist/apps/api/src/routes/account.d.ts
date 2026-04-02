import { Hono } from "hono";
import type { ApiAuthEnv } from "../services/supabase-auth.js";
import { type UserStore } from "../services/user-store.js";
export type AccountRouteDependencies = {
    userStore?: UserStore;
};
export declare function createAccountRoute(dependencies?: AccountRouteDependencies): Hono<ApiAuthEnv, import("hono/types").BlankSchema, "/">;
//# sourceMappingURL=account.d.ts.map