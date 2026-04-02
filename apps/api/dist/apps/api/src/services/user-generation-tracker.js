export function createSupabaseUserGenerationTracker(dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const supabaseUrl = dependencies.supabaseUrl ?? process.env.SUPABASE_URL?.trim() ?? process.env.VITE_SUPABASE_URL?.trim() ?? "";
    const supabaseAnonKey = dependencies.supabaseAnonKey ?? process.env.SUPABASE_ANON_KEY?.trim() ?? process.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";
    return {
        async trackGeneration(input) {
            if (!input.accessToken || !supabaseUrl || !supabaseAnonKey) {
                throw new Error("Set SUPABASE_URL and SUPABASE_ANON_KEY or VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to track user generations.");
            }
            const headers = {
                apikey: supabaseAnonKey,
                Authorization: `Bearer ${input.accessToken}`
            };
            const existingCount = await getExistingGenerationCount(fetchImpl, supabaseUrl, headers, input.user.id);
            const response = await fetchImpl(`${supabaseUrl}/rest/v1/users`, {
                method: "POST",
                headers: {
                    ...headers,
                    "Content-Type": "application/json",
                    Prefer: "resolution=merge-duplicates,return=minimal"
                },
                body: JSON.stringify({
                    id: input.user.id,
                    email: input.user.email ?? null,
                    generation_count: existingCount + 1
                })
            });
            if (!response.ok) {
                throw new Error("Failed to update user generation count.");
            }
        }
    };
}
async function getExistingGenerationCount(fetchImpl, supabaseUrl, headers, userId) {
    const query = new URLSearchParams({
        select: "generation_count",
        id: `eq.${userId}`
    });
    const response = await fetchImpl(`${supabaseUrl}/rest/v1/users?${query.toString()}`, {
        method: "GET",
        headers
    });
    if (!response.ok) {
        throw new Error("Failed to load user generation count.");
    }
    const payload = await response.json().catch(() => []);
    return payload[0]?.generation_count ?? 0;
}
//# sourceMappingURL=user-generation-tracker.js.map