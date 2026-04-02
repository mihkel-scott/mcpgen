import { Context, Next } from "hono";
/**
 * Standard error response interface
 */
export interface ErrorResponse {
    error: string;
    code?: string;
    details?: Record<string, any>;
    requestId?: string;
    timestamp: string;
}
/**
 * Custom application error with additional context
 */
export declare class AppError extends Error {
    readonly statusCode: number;
    readonly code?: string;
    readonly details?: Record<string, any>;
    readonly isOperational: boolean;
    constructor(message: string, statusCode?: number, code?: string, details?: Record<string, any>, isOperational?: boolean);
}
/**
 * Pre-defined error types for common scenarios
 */
export declare class ValidationError extends AppError {
    constructor(message: string, details?: Record<string, any>);
}
export declare class AuthenticationError extends AppError {
    constructor(message?: string);
}
export declare class AuthorizationError extends AppError {
    constructor(message?: string);
}
export declare class NotFoundError extends AppError {
    constructor(resource?: string);
}
export declare class RateLimitError extends AppError {
    constructor(message: string, retryAfter?: number);
}
export declare class ExternalServiceError extends AppError {
    constructor(service: string, message: string, details?: Record<string, any>);
}
/**
 * Centralized error handling middleware
 */
export declare function errorHandler(): (c: Context, next: Next) => Promise<(Response & import("hono").TypedResponse<{
    error: string;
    code?: string | undefined;
    details?: {
        [x: string]: any;
    } | undefined;
    requestId?: string | undefined;
    timestamp: string;
}, import("hono/utils/http-status").ContentfulStatusCode, "json">) | undefined>;
/**
 * Request logging middleware
 */
export declare function requestLogger(): (c: Context, next: Next) => Promise<void>;
/**
 * Get error monitoring statistics
 */
export declare function getErrorStats(): Record<string, number>;
/**
 * Create a standardized error response
 */
export declare function createErrorResponse(message: string, statusCode?: number, code?: string, details?: Record<string, any>, requestId?: string): ErrorResponse;
//# sourceMappingURL=error-handler.d.ts.map