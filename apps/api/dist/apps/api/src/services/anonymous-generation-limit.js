const DEFAULT_LIMIT = 3;
const DEFAULT_SESSION_COOKIE_NAME = "mcpgen_anonymous_session";
export function createAnonymousGenerationLimiter(dependencies = {}) {
    const limit = dependencies.limit ?? DEFAULT_LIMIT;
    const now = dependencies.now ?? (() => new Date());
    const sessionCookieName = dependencies.sessionCookieName ?? DEFAULT_SESSION_COOKIE_NAME;
    const store = dependencies.store ?? new Map();
    return {
        consume(identifier) {
            const month = getMonthKey(now());
            const current = store.get(identifier);
            if (!current || current.month !== month) {
                store.set(identifier, {
                    count: 1,
                    month
                });
                return {
                    allowed: true,
                    limit,
                    remaining: Math.max(limit - 1, 0)
                };
            }
            if (current.count >= limit) {
                return {
                    allowed: false,
                    limit,
                    remaining: 0
                };
            }
            current.count += 1;
            return {
                allowed: true,
                limit,
                remaining: Math.max(limit - current.count, 0)
            };
        },
        check(identifier) {
            const month = getMonthKey(now());
            const current = store.get(identifier);
            if (!current || current.month !== month) {
                return {
                    allowed: true,
                    limit,
                    remaining: limit
                };
            }
            if (current.count >= limit) {
                return {
                    allowed: false,
                    limit,
                    remaining: 0
                };
            }
            return {
                allowed: true,
                limit,
                remaining: Math.max(limit - current.count, 0)
            };
        },
        sessionCookieName
    };
}
function getMonthKey(date) {
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}
//# sourceMappingURL=anonymous-generation-limit.js.map