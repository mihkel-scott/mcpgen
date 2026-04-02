import { Hono } from "hono";
import { getCookie } from "hono/cookie";
import { createAnonymousGenerationLimiter } from "../services/anonymous-generation-limit.js";
export function createRateLimitStatusRoute(dependencies = {}) {
    const anonymousGenerationLimiter = dependencies.anonymousGenerationLimiter ?? createAnonymousGenerationLimiter();
    const route = new Hono();
    route.get("/", (context) => {
        try {
            const isAuthenticated = context.get("isAuthenticated") ?? false;
            if (isAuthenticated) {
                // Authenticated users have unlimited generations
                const now = new Date();
                const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
                return context.json({
                    limit: Infinity,
                    remaining: Infinity,
                    resetDate: nextMonth.toISOString(),
                    isAuthenticated: true
                });
            }
            // Anonymous users: check current limit status
            const sessionCookieName = anonymousGenerationLimiter.sessionCookieName;
            const sessionId = getCookie(context, sessionCookieName);
            const clientIp = getClientIp(context.req.raw.headers);
            // Get current month for reset date
            const now = new Date();
            const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
            // Check rate limit status without consuming
            const identifier = buildAnonymousIdentifier(sessionId, clientIp);
            const limitResult = anonymousGenerationLimiter.check(identifier);
            return context.json({
                limit: limitResult.limit,
                remaining: limitResult.remaining,
                resetDate: nextMonth.toISOString(),
                isAuthenticated: false
            });
        }
        catch (error) {
            return context.json({
                error: "Failed to check rate limit status"
            }, 500);
        }
    });
    return route;
}
export const rateLimitStatusRoute = createRateLimitStatusRoute();
function buildAnonymousIdentifier(sessionId, clientIp) {
    if (sessionId) {
        return `session:${sessionId}`;
    }
    if (clientIp) {
        return `ip:${clientIp}`;
    }
    return "anonymous:unknown";
}
function getClientIp(headers) {
    const forwardedFor = headers.get("x-forwarded-for");
    if (forwardedFor) {
        const [firstIp] = forwardedFor.split(",");
        return firstIp?.trim() || null;
    }
    return headers.get("x-real-ip");
}
//# sourceMappingURL=rate-limit-status.js.map