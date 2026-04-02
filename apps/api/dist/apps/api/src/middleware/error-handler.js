import { HTTPException } from "hono/http-exception";
import { logger } from "../services/logger.js";
/**
 * Custom application error with additional context
 */
export class AppError extends Error {
    statusCode;
    code;
    details;
    isOperational;
    constructor(message, statusCode = 500, code, details, isOperational = true) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.isOperational = isOperational;
        // Capture stack trace
        Error.captureStackTrace(this, this.constructor);
    }
}
/**
 * Pre-defined error types for common scenarios
 */
export class ValidationError extends AppError {
    constructor(message, details) {
        super(message, 400, "VALIDATION_ERROR", details);
    }
}
export class AuthenticationError extends AppError {
    constructor(message = "Authentication required") {
        super(message, 401, "AUTHENTICATION_ERROR");
    }
}
export class AuthorizationError extends AppError {
    constructor(message = "Insufficient permissions") {
        super(message, 403, "AUTHORIZATION_ERROR");
    }
}
export class NotFoundError extends AppError {
    constructor(resource = "Resource") {
        super(`${resource} not found`, 404, "NOT_FOUND");
    }
}
export class RateLimitError extends AppError {
    constructor(message, retryAfter) {
        super(message, 429, "RATE_LIMIT_EXCEEDED", { retryAfter });
    }
}
export class ExternalServiceError extends AppError {
    constructor(service, message, details) {
        super(`External service error: ${message}`, 502, "EXTERNAL_SERVICE_ERROR", {
            service,
            ...details
        });
    }
}
/**
 * Error monitoring and alerting
 */
class ErrorMonitor {
    errorCounts = new Map();
    lastReset = Date.now();
    /**
     * Track error occurrence
     */
    track(error, context) {
        const key = this.getErrorKey(error);
        const count = this.errorCounts.get(key) || 0;
        this.errorCounts.set(key, count + 1);
        // Log error details
        logger.error("Error tracked", {
            errorName: error.name,
            errorMessage: error.message,
            errorCount: count + 1,
            ...context
        }, error);
        // Check for error rate thresholds
        this.checkThresholds(key, count + 1, error);
        // Reset counters every hour
        if (Date.now() - this.lastReset > 3600000) {
            this.reset();
        }
    }
    /**
     * Get error statistics
     */
    getStats() {
        return Object.fromEntries(this.errorCounts);
    }
    getErrorKey(error) {
        if (error instanceof AppError) {
            return error.code || error.name;
        }
        return error.name || "UnknownError";
    }
    checkThresholds(key, count, error) {
        // Alert on high error rates (customize as needed)
        if (count === 10) {
            logger.warn("High error rate detected", {
                errorKey: key,
                count,
                threshold: 10
            });
        }
        if (count === 50) {
            logger.error("Critical error rate detected", {
                errorKey: key,
                count,
                threshold: 50
            });
            // TODO: Trigger alerts (Slack, email, PagerDuty, etc.)
        }
    }
    reset() {
        this.errorCounts.clear();
        this.lastReset = Date.now();
        logger.info("Error counter reset");
    }
}
// Global error monitor instance
const errorMonitor = new ErrorMonitor();
/**
 * Generate unique request ID
 */
function generateRequestId() {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}
/**
 * Centralized error handling middleware
 */
export function errorHandler() {
    return async (c, next) => {
        // Generate request ID for tracing
        const requestId = generateRequestId();
        c.set("requestId", requestId);
        try {
            await next();
        }
        catch (error) {
            // Track the error
            errorMonitor.track(error, {
                requestId,
                method: c.req.method,
                path: c.req.path,
                userAgent: c.req.header("user-agent"),
                ip: c.req.header("x-forwarded-for") || c.req.header("x-real-ip")
            });
            // Handle different error types
            let statusCode = 500;
            let errorMessage = "Internal server error";
            let errorCode;
            let details;
            if (error instanceof AppError) {
                statusCode = error.statusCode;
                errorMessage = error.message;
                errorCode = error.code;
                details = error.details;
            }
            else if (error instanceof HTTPException) {
                statusCode = error.status;
                errorMessage = error.message;
            }
            else if (error instanceof Error) {
                // Log unexpected errors
                logger.error("Unhandled error", {
                    requestId,
                    errorName: error.name,
                    errorMessage: error.message,
                    stack: error.stack
                });
                // Don't expose internal error details in production
                if (process.env.NODE_ENV === "production") {
                    errorMessage = "Internal server error";
                }
                else {
                    errorMessage = error.message;
                }
            }
            // Build error response
            const response = {
                error: errorMessage,
                code: errorCode,
                details,
                requestId,
                timestamp: new Date().toISOString()
            };
            // Set response status and return JSON
            c.status(statusCode); // Cast to handle Hono's StatusCode type
            return c.json(response);
        }
    };
}
/**
 * Request logging middleware
 */
export function requestLogger() {
    return async (c, next) => {
        const start = Date.now();
        const requestId = c.get("requestId") || generateRequestId();
        const method = c.req.method;
        const path = c.req.path;
        // Log request start
        logger.requestStart(method, path, requestId);
        await next();
        // Log request completion
        const duration = Date.now() - start;
        const statusCode = c.res.status;
        logger.requestEnd(method, path, statusCode, duration, requestId);
    };
}
/**
 * Get error monitoring statistics
 */
export function getErrorStats() {
    return errorMonitor.getStats();
}
/**
 * Create a standardized error response
 */
export function createErrorResponse(message, statusCode = 500, code, details, requestId) {
    return {
        error: message,
        code,
        details,
        requestId,
        timestamp: new Date().toISOString()
    };
}
//# sourceMappingURL=error-handler.js.map