import path from "node:path";
import { pathToFileURL } from "node:url";
import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { createStripeCatalogProvisioner } from "./services/stripe-catalog.js";
export async function startServer(port = Number(process.env.PORT ?? 3001), dependencies = {}) {
    const app = (dependencies.createAppImpl ?? createApp)();
    const stripeCatalogProvisioner = (dependencies.createStripeCatalogProvisionerImpl ?? createStripeCatalogProvisioner)();
    await stripeCatalogProvisioner.ensureCatalog();
    return (dependencies.serveImpl ?? serve)({
        fetch: app.fetch,
        port
    }, () => {
        (dependencies.logImpl ?? console.log)(`MCPGen API listening on http://localhost:${port}`);
    });
}
const entryFile = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : null;
if (entryFile && import.meta.url === entryFile) {
    void startServer();
}
//# sourceMappingURL=index.js.map