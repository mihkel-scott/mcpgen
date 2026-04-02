import { Hono } from "hono";
import { type HostedServerDeployer } from "../services/hosted-server-deployer.js";
import { type HostedServerStore } from "../services/hosted-server-store.js";
import type { ApiAuthEnv } from "../services/supabase-auth.js";
import { type UserStore } from "../services/user-store.js";
export type DeployRouteDependencies = {
    hostedServerDeployer?: HostedServerDeployer;
    hostedServerStore?: HostedServerStore;
    userStore?: UserStore;
};
export declare function createDeployRoute(dependencies?: DeployRouteDependencies): Hono<ApiAuthEnv, import("hono/types").BlankSchema, "/">;
//# sourceMappingURL=deploy.d.ts.map