export function createSupabaseHostedServerStore(dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const configuration = getSupabaseConfiguration(dependencies);
    return {
        async create(input) {
            await executeSupabaseRequest(fetchImpl, configuration, "POST", "/rest/v1/hosted_servers", [
                {
                    id: input.deployment.id,
                    user_id: input.userId,
                    name: input.name,
                    spec_hash: input.deployment.specHash,
                    worker_url: input.deployment.workerUrl,
                    status: input.deployment.status
                }
            ]);
        },
        async listByUser(userId) {
            const query = new URLSearchParams({
                select: "id,user_id,name,spec_hash,worker_url,status,created_at",
                user_id: `eq.${userId}`,
                order: "created_at.desc"
            });
            const rows = await executeSupabaseRequest(fetchImpl, configuration, "GET", `/rest/v1/hosted_servers?${query.toString()}`);
            return (rows ?? []).map((item) => ({
                id: item.id,
                userId: item.user_id,
                name: item.name,
                projectName: item.name,
                specHash: item.spec_hash,
                status: item.status,
                workerUrl: item.worker_url,
                createdAt: item.created_at
            }));
        },
        async deleteById(input) {
            const query = new URLSearchParams({
                id: `eq.${input.id}`,
                user_id: `eq.${input.userId}`,
                select: "id"
            });
            const rows = await executeSupabaseRequest(fetchImpl, configuration, "DELETE", `/rest/v1/hosted_servers?${query.toString()}`);
            return Boolean(rows?.[0]?.id);
        }
    };
}
function getSupabaseConfiguration(dependencies) {
    const supabaseUrl = dependencies.supabaseUrl ?? process.env.SUPABASE_URL?.trim() ?? process.env.VITE_SUPABASE_URL?.trim() ?? "";
    const supabaseServiceRoleKey = dependencies.supabaseServiceRoleKey ?? process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
    if (!supabaseUrl || !supabaseServiceRoleKey) {
        throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to manage hosted servers.");
    }
    return {
        supabaseUrl: supabaseUrl.replace(/\/+$/g, ""),
        supabaseServiceRoleKey
    };
}
async function executeSupabaseRequest(fetchImpl, configuration, method, path, body) {
    const response = await fetchImpl(`${configuration.supabaseUrl}${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${configuration.supabaseServiceRoleKey}`,
            apikey: configuration.supabaseServiceRoleKey,
            "Content-Type": "application/json",
            Prefer: method === "DELETE" ? "return=representation" : "return=minimal"
        },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    if (!response.ok) {
        const message = await response.text().catch(() => "");
        throw new Error(message || `Supabase request failed with status ${response.status}.`);
    }
    if (response.status === 204) {
        return undefined;
    }
    const text = await response.text();
    return text ? JSON.parse(text) : undefined;
}
//# sourceMappingURL=hosted-server-store.js.map