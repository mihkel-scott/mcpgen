import { createMiddleware } from "hono/factory";
export function createSupabaseAccessTokenVerifier(dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const supabaseUrl = dependencies.supabaseUrl ?? process.env.SUPABASE_URL?.trim() ?? process.env.VITE_SUPABASE_URL?.trim() ?? "";
    const supabaseAnonKey = dependencies.supabaseAnonKey ?? process.env.SUPABASE_ANON_KEY?.trim() ?? process.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";
    return {
        async verify(accessToken) {
            if (!accessToken || !supabaseUrl || !supabaseAnonKey) {
                return false;
            }
            const response = await fetchImpl(`${supabaseUrl}/auth/v1/user`, {
                method: "GET",
                headers: {
                    apikey: supabaseAnonKey,
                    Authorization: `Bearer ${accessToken}`
                }
            });
            if (!response.ok) {
                return null;
            }
            const payload = await response.json().catch(() => null);
            const id = typeof payload?.id === "string" ? payload.id : null;
            if (!id) {
                return null;
            }
            return {
                id,
                email: typeof payload?.email === "string" ? payload.email : null
            };
        }
    };
}
export function createSupabaseAuthMiddleware(dependencies = {}) {
    const accessTokenVerifier = dependencies.accessTokenVerifier ?? createSupabaseAccessTokenVerifier(dependencies);
    return createMiddleware(async (context, next) => {
        const accessToken = getBearerToken(context.req.raw.headers);
        context.set("accessToken", accessToken);
        context.set("authenticatedUser", null);
        context.set("hasAccessToken", Boolean(accessToken));
        if (!accessToken) {
            context.set("authError", null);
            context.set("isAuthenticated", false);
            await next();
            return;
        }
        try {
            const verificationResult = await accessTokenVerifier.verify(accessToken);
            context.set("authError", null);
            context.set("authenticatedUser", toAuthenticatedUser(verificationResult));
            context.set("isAuthenticated", Boolean(verificationResult));
        }
        catch (error) {
            context.set("authError", error instanceof Error ? error : new Error("Failed to verify access token."));
            context.set("authenticatedUser", null);
            context.set("isAuthenticated", false);
        }
        await next();
    });
}
function toAuthenticatedUser(result) {
    if (!result || typeof result === "boolean") {
        return null;
    }
    return result;
}
export function getBearerToken(headers) {
    const authorization = headers.get("authorization");
    if (!authorization) {
        return null;
    }
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    return match?.[1]?.trim() || null;
}
//# sourceMappingURL=supabase-auth.js.map