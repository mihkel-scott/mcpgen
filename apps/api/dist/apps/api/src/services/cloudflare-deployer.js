export function createCloudflareDeployer(dependencies = {}) {
    const accountId = dependencies.accountId ?? process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ?? "";
    const apiToken = dependencies.apiToken ?? process.env.CLOUDFLARE_API_TOKEN?.trim() ?? "";
    const workersSubdomain = dependencies.workersSubdomain ??
        process.env.CLOUDFLARE_WORKERS_SUBDOMAIN?.trim() ??
        "";
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    return {
        async deploy(input) {
            if (!accountId || !apiToken) {
                throw new Error("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN to deploy workers.");
            }
            if (!workersSubdomain) {
                throw new Error("Set CLOUDFLARE_WORKERS_SUBDOMAIN to deploy workers.");
            }
            const subdomain = input.subdomain || generateWorkerSubdomain();
            const scriptName = sanitizeScriptName(input.scriptName || subdomain);
            // Prepare multipart form data for Cloudflare API
            // The API expects a multipart/form-data with 'metadata' and optional 'script' parts
            const formData = new FormData();
            const metadata = {
                main_module: "index.ts",
                bindings: [],
                compatibility_date: "2024-12-03",
                compatibility_flags: [],
            };
            formData.append("metadata", JSON.stringify(metadata));
            formData.append("index.ts", new Blob([input.workerCode], { type: "text/typescript" }));
            // Deploy worker to Cloudflare
            const deployResponse = await fetchImpl(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${apiToken}`,
                },
                body: formData,
            });
            if (!deployResponse.ok) {
                const errorText = await deployResponse.text();
                throw new Error(`Failed to deploy worker to Cloudflare: ${deployResponse.status} - ${errorText}`);
            }
            const responseData = (await deployResponse.json());
            if (!responseData.success) {
                const errors = responseData.errors ?? [];
                throw new Error(`Cloudflare deployment failed: ${errors.map((e) => e.message).join(", ")}`);
            }
            const workerUrl = `https://${subdomain}.${workersSubdomain}`;
            return {
                workerId: scriptName,
                workerUrl,
                scriptName,
                subdomain,
            };
        },
        async delete(input) {
            if (!accountId || !apiToken) {
                throw new Error("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN to delete workers.");
            }
            const scriptName = sanitizeScriptName(input.scriptName);
            const deleteResponse = await fetchImpl(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${apiToken}`,
                },
            });
            if (!deleteResponse.ok && deleteResponse.status !== 404) {
                const errorText = await deleteResponse.text();
                throw new Error(`Failed to delete worker from Cloudflare: ${deleteResponse.status} - ${errorText}`);
            }
            return true;
        },
    };
}
function generateWorkerSubdomain() {
    // Generate a unique, pronounceable subdomain
    const adjectives = ["swift", "bright", "clever", "keen", "sharp"];
    const nouns = ["fox", "hawk", "eagle", "raven", "crow"];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(Math.random() * 1000);
    return `${adj}-${noun}-${num}`;
}
function sanitizeScriptName(name) {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .replace(/-{2,}/g, "-")
        .slice(0, 63);
}
//# sourceMappingURL=cloudflare-deployer.js.map