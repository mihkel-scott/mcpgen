import { Context, Next } from "hono";
export interface SecurityEvent {
    timestamp: string;
    type: "auth_failed" | "rate_limit" | "suspicious_request" | "security_error";
    ip: string;
    userAgent?: string;
    path?: string;
    method?: string;
    userId?: string;
    details?: Record<string, any>;
}
export interface SecurityLogger {
    logEvent(event: Omit<SecurityEvent, "timestamp">): void;
    logAuthFailure(userId: string, reason: string, context: Context): void;
    logRateLimitViolation(ip: string, context: Context): void;
    logSuspiciousRequest(reason: string, context: Context): void;
}
export declare function setSecurityLogger(logger: SecurityLogger): void;
export declare function getSecurityLogger(): SecurityLogger;
export declare function createSecurityLoggingMiddleware(): (context: Context, next: Next) => Promise<void>;
//# sourceMappingURL=security-logging.d.ts.map