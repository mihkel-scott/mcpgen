import { createHash } from "node:crypto";
import { generateWorkerCode } from "./worker-code-generator.js";
import { createCloudflareDeployer } from "./cloudflare-deployer.js";
export function createCloudflareHostedServerDeployer(dependencies = {}) {
    const deploymentDomain = normalizeDeploymentDomain(dependencies.deploymentDomain ??
        process.env.MCPGEN_DEPLOYMENT_DOMAIN?.trim() ??
        process.env.CLOUDFLARE_WORKERS_SUBDOMAIN?.trim());
    const idFactory = dependencies.idFactory ?? (() => crypto.randomUUID());
    const cloudflareDeployer = dependencies.cloudflareDeployer ?? createCloudflareDeployer();
    return {
        async deploy(input) {
            if (!deploymentDomain) {
                throw new Error("Set MCPGEN_DEPLOYMENT_DOMAIN or CLOUDFLARE_WORKERS_SUBDOMAIN to deploy hosted MCP servers.");
            }
            const selectedTools = selectTools(input.parsedSpec.tools, input.selectedToolIds);
            const deploymentId = buildDeploymentId(idFactory());
            const projectName = input.serverName?.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") || deploymentId;
            // Generate worker code
            const workerCode = generateWorkerCode({
                parsedSpec: input.parsedSpec,
                selectedTools,
                serverName: input.serverName
            });
            // Deploy to Cloudflare
            const deployment = await cloudflareDeployer.deploy({
                workerCode,
                scriptName: projectName,
                subdomain: deploymentId,
                user: input.user
            });
            const specHash = buildSpecHash(input.parsedSpec, selectedTools);
            return {
                id: deploymentId,
                projectName,
                specHash,
                status: "live",
                workerUrl: deployment.workerUrl
            };
        }
    };
}
function normalizeDeploymentDomain(deploymentDomain) {
    const trimmed = deploymentDomain?.trim().replace(/^https?:\/\//i, "").replace(/^\/+|\/+$/g, "");
    return trimmed || "";
}
function selectTools(tools, selectedToolIds) {
    if (!selectedToolIds || selectedToolIds.length === 0) {
        return tools;
    }
    const selectedToolIdSet = new Set(selectedToolIds);
    return tools.filter((tool) => selectedToolIdSet.has(tool.id));
}
function buildSpecHash(parsedSpec, selectedTools) {
    return createHash("sha256")
        .update(JSON.stringify({
        baseUrl: parsedSpec.baseUrl ?? null,
        rawDocument: parsedSpec.rawDocument,
        securitySchemes: parsedSpec.securitySchemes,
        toolIds: selectedTools.map((tool) => tool.id)
    }))
        .digest("hex");
}
function buildDeploymentId(value) {
    const deploymentId = value
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .replace(/-{2,}/g, "-");
    if (!deploymentId) {
        throw new Error("Hosted server deployment id must contain at least one alphanumeric character.");
    }
    return deploymentId.slice(0, 63);
}
//# sourceMappingURL=hosted-server-deployer.js.map