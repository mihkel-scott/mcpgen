import { Hono } from "hono";
import { logger } from "../services/logger.js";
/**
 * Health check registry
 */
class HealthRegistry {
    checks = new Map();
    /**
     * Register a health check
     */
    register(name, check) {
        this.checks.set(name, check);
    }
    /**
     * Run all registered health checks
     */
    async runAll() {
        const results = {};
        await Promise.allSettled(Array.from(this.checks.entries()).map(async ([name, check]) => {
            const start = Date.now();
            try {
                const result = await Promise.race([
                    check(),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Health check timeout')), 5000))
                ]);
                results[name] = {
                    ...result,
                    duration: Date.now() - start
                };
            }
            catch (error) {
                results[name] = {
                    status: "unhealthy",
                    message: error instanceof Error ? error.message : "Health check failed",
                    duration: Date.now() - start
                };
            }
        }));
        return results;
    }
}
// Global health registry
const healthRegistry = new HealthRegistry();
/**
 * Register default health checks
 */
function registerDefaultChecks() {
    // Memory usage check
    healthRegistry.register("memory", async () => {
        const usage = process.memoryUsage();
        const usedMB = Math.round(usage.heapUsed / 1024 / 1024);
        const totalMB = Math.round(usage.heapTotal / 1024 / 1024);
        // Consider unhealthy if using more than 500MB
        const status = usedMB > 500 ? "degraded" : "healthy";
        return {
            status,
            message: `Memory usage: ${usedMB}MB / ${totalMB}MB`,
            details: {
                heapUsed: usedMB,
                heapTotal: totalMB,
                rss: Math.round(usage.rss / 1024 / 1024),
                external: Math.round(usage.external / 1024 / 1024)
            }
        };
    });
    // CPU usage check (simplified)
    healthRegistry.register("cpu", async () => {
        const usage = process.cpuUsage();
        const totalUsage = (usage.user + usage.system) / 1000000; // Convert to seconds
        return {
            status: "healthy", // Simplified - could implement actual CPU monitoring
            message: `CPU time: ${totalUsage.toFixed(2)}s`,
            details: {
                user: usage.user,
                system: usage.system
            }
        };
    });
    // Dependencies check (can be extended)
    healthRegistry.register("dependencies", async () => {
        // TODO: Add actual dependency checks (database, external APIs, etc.)
        return {
            status: "healthy",
            message: "All dependencies available"
        };
    });
}
/**
 * Calculate overall system status
 */
function calculateOverallStatus(checks) {
    const statuses = Object.values(checks).map(check => check.status);
    if (statuses.some(status => status === "unhealthy")) {
        return "unhealthy";
    }
    if (statuses.some(status => status === "degraded")) {
        return "degraded";
    }
    return "healthy";
}
/**
 * Create health check routes
 */
export function createHealthRoutes() {
    const app = new Hono();
    // Register default health checks
    registerDefaultChecks();
    /**
     * Liveness probe - basic application health
     */
    app.get("/live", (c) => {
        const response = {
            status: "healthy",
            timestamp: new Date().toISOString(),
            message: "Application is running"
        };
        logger.debug("Liveness check", response);
        return c.json(response);
    });
    /**
     * Readiness probe - full health check with dependencies
     */
    app.get("/ready", async (c) => {
        const start = Date.now();
        try {
            const checks = await healthRegistry.runAll();
            const status = calculateOverallStatus(checks);
            const duration = Date.now() - start;
            const response = {
                status,
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                version: process.env.npm_package_version,
                environment: process.env.NODE_ENV,
                checks
            };
            // Log the health check
            const level = status === "healthy" ? "debug" : status === "degraded" ? "warn" : "error";
            logger[level]("Readiness check completed", {
                status,
                duration,
                checksCount: Object.keys(checks).length
            });
            // Return appropriate HTTP status
            const statusCode = status === "healthy" ? 200 : status === "degraded" ? 200 : 503;
            return c.json(response, statusCode);
        }
        catch (error) {
            logger.error("Health check failed", {}, error);
            return c.json({
                status: "unhealthy",
                timestamp: new Date().toISOString(),
                message: "Health check failed",
                error: error instanceof Error ? error.message : "Unknown error"
            }, 503);
        }
    });
    /**
     * Detailed health metrics
     */
    app.get("/metrics", async (c) => {
        const checks = await healthRegistry.runAll();
        const status = calculateOverallStatus(checks);
        const metrics = {
            status,
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            cpu: process.cpuUsage(),
            version: process.env.npm_package_version,
            environment: process.env.NODE_ENV,
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            checks
        };
        return c.json(metrics);
    });
    return app;
}
/**
 * Register a custom health check
 */
export function registerHealthCheck(name, check) {
    healthRegistry.register(name, check);
}
//# sourceMappingURL=health.js.map