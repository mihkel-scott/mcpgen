class ConsoleSecurityLogger {
    logEvent(event) {
        const fullEvent = {
            ...event,
            timestamp: new Date().toISOString()
        };
        // Log to console - in production, this should integrate with a logging service
        console.warn("[SECURITY]", JSON.stringify(fullEvent));
    }
    logAuthFailure(userId, reason, context) {
        this.logEvent({
            type: "auth_failed",
            ip: context.req.header("x-forwarded-for") || "unknown",
            userAgent: context.req.header("user-agent"),
            path: context.req.path,
            method: context.req.method,
            userId,
            details: { reason }
        });
    }
    logRateLimitViolation(ip, context) {
        this.logEvent({
            type: "rate_limit",
            ip,
            userAgent: context.req.header("user-agent"),
            path: context.req.path,
            method: context.req.method,
            details: { violation: "rate_limit_exceeded" }
        });
    }
    logSuspiciousRequest(reason, context) {
        this.logEvent({
            type: "suspicious_request",
            ip: context.req.header("x-forwarded-for") || "unknown",
            userAgent: context.req.header("user-agent"),
            path: context.req.path,
            method: context.req.method,
            details: { reason }
        });
    }
}
let globalSecurityLogger = new ConsoleSecurityLogger();
export function setSecurityLogger(logger) {
    globalSecurityLogger = logger;
}
export function getSecurityLogger() {
    return globalSecurityLogger;
}
export function createSecurityLoggingMiddleware() {
    return async (context, next) => {
        const startTime = Date.now();
        try {
            await next();
            // Log slow requests
            const duration = Date.now() - startTime;
            if (duration > 5000) {
                getSecurityLogger().logSuspiciousRequest(`Slow request (${duration}ms)`, context);
            }
        }
        catch (error) {
            // Log errors
            const errorMessage = error instanceof Error ? error.message : String(error);
            if (context.get("statusCode") === 401 || context.get("statusCode") === 403) {
                const userId = context.get("authenticatedUser")?.id || "unknown";
                getSecurityLogger().logAuthFailure(userId, errorMessage, context);
            }
            throw error;
        }
    };
}
//# sourceMappingURL=security-logging.js.map