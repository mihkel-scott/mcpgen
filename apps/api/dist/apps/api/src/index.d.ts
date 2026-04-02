import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { createStripeCatalogProvisioner } from "./services/stripe-catalog.js";
type StartServerDependencies = {
    createAppImpl?: typeof createApp;
    createStripeCatalogProvisionerImpl?: typeof createStripeCatalogProvisioner;
    logImpl?: (message: string) => void;
    serveImpl?: typeof serve;
};
export declare function startServer(port?: number, dependencies?: StartServerDependencies): Promise<import("@hono/node-server").ServerType>;
export {};
//# sourceMappingURL=index.d.ts.map