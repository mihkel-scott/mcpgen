import { Hono } from "hono";
/**
 * Health check status levels
 */
export type HealthStatus = "healthy" | "degraded" | "unhealthy";
/**
 * Health check response interface
 */
export interface HealthCheckResponse {
    status: HealthStatus;
    timestamp: string;
    uptime: number;
    version?: string;
    environment?: string;
    checks: Record<string, HealthCheck>;
}
/**
 * Individual health check result
 */
export interface HealthCheck {
    status: HealthStatus;
    message?: string;
    duration?: number;
    details?: Record<string, any>;
}
/**
 * Health check function type
 */
export type HealthCheckFunction = () => Promise<HealthCheck>;
/**
 * Create health check routes
 */
export declare function createHealthRoutes(): Hono;
/**
 * Register a custom health check
 */
export declare function registerHealthCheck(name: string, check: HealthCheckFunction): void;
//# sourceMappingURL=health.d.ts.map