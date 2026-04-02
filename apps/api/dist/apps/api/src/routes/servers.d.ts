import { Hono } from "hono";
import type { ApiAuthEnv } from "../services/supabase-auth.js";
import { type HostedServerStore } from "../services/hosted-server-store.js";
export type ServersRouteDependencies = {
    hostedServerStore?: HostedServerStore;
};
export declare function createServersRoute(dependencies?: ServersRouteDependencies): Hono<ApiAuthEnv, import("hono/types").BlankSchema, "/">;
//# sourceMappingURL=servers.d.ts.map