export function createSupabaseUserStore(dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const configuration = getSupabaseConfiguration(dependencies);
    return {
        async getPlanById(userId) {
            const query = new URLSearchParams({
                select: "plan",
                id: `eq.${userId}`,
                limit: "1"
            });
            const rows = await executeSupabaseRequest(fetchImpl, configuration, `/rest/v1/users?${query.toString()}`);
            return toUserPlan(rows?.[0]?.plan);
        },
        async getStripeCustomerIdById(userId) {
            const query = new URLSearchParams({
                select: "stripe_customer_id",
                id: `eq.${userId}`,
                limit: "1"
            });
            const rows = await executeSupabaseRequest(fetchImpl, configuration, `/rest/v1/users?${query.toString()}`);
            return typeof rows?.[0]?.stripe_customer_id === "string"
                ? rows[0].stripe_customer_id
                : null;
        },
        async updateSubscription(input) {
            await executeSupabaseRequest(fetchImpl, configuration, `/rest/v1/users?id=eq.${encodeURIComponent(input.userId)}`, {
                method: "PATCH",
                body: JSON.stringify({
                    plan: input.plan,
                    ...(input.stripeCustomerId !== undefined ? { stripe_customer_id: input.stripeCustomerId } : {})
                })
            });
        }
    };
}
function getSupabaseConfiguration(dependencies) {
    const supabaseUrl = dependencies.supabaseUrl ?? process.env.SUPABASE_URL?.trim() ?? process.env.VITE_SUPABASE_URL?.trim() ?? "";
    const supabaseServiceRoleKey = dependencies.supabaseServiceRoleKey ?? process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
    if (!supabaseUrl || !supabaseServiceRoleKey) {
        throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to manage users.");
    }
    return {
        supabaseUrl: supabaseUrl.replace(/\/+$/g, ""),
        supabaseServiceRoleKey
    };
}
async function executeSupabaseRequest(fetchImpl, configuration, path, options = {}) {
    const response = await fetchImpl(`${configuration.supabaseUrl}${path}`, {
        method: options.method ?? "GET",
        headers: {
            Authorization: `Bearer ${configuration.supabaseServiceRoleKey}`,
            apikey: configuration.supabaseServiceRoleKey,
            "Content-Type": "application/json",
            Prefer: "return=minimal"
        },
        body: options.body
    });
    if (!response.ok) {
        const message = await response.text().catch(() => "");
        throw new Error(message || `Supabase request failed with status ${response.status}.`);
    }
    const text = await response.text();
    return text ? JSON.parse(text) : undefined;
}
function toUserPlan(value) {
    return value === "pro" || value === "team" ? value : "free";
}
//# sourceMappingURL=user-store.js.map