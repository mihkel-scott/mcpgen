/**
 * Log levels in order of severity
 */
export declare enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3
}
/**
 * Structured log entry interface
 */
export interface LogEntry {
    timestamp: string;
    level: LogLevel;
    message: string;
    context?: Record<string, any>;
    error?: Error;
    requestId?: string;
    userId?: string;
}
/**
 * Logger configuration options
 */
export interface LoggerConfig {
    level: LogLevel;
    service: string;
    version?: string;
    environment?: string;
}
/**
 * Structured logger with different levels and context support
 */
export declare class Logger {
    private config;
    constructor(config: LoggerConfig);
    /**
     * Creates a child logger with additional context
     */
    child(context: Record<string, any>): Logger;
    private defaultContext;
    /**
     * Log debug message (lowest priority)
     */
    debug(message: string, context?: Record<string, any>, error?: Error): void;
    /**
     * Log info message
     */
    info(message: string, context?: Record<string, any>): void;
    /**
     * Log warning message
     */
    warn(message: string, context?: Record<string, any>, error?: Error): void;
    /**
     * Log error message (highest priority)
     */
    error(message: string, context?: Record<string, any>, error?: Error): void;
    /**
     * Log request start
     */
    requestStart(method: string, path: string, requestId: string, userId?: string): void;
    /**
     * Log request completion
     */
    requestEnd(method: string, path: string, statusCode: number, duration: number, requestId: string): void;
    /**
     * Core logging method
     */
    private log;
    /**
     * Output log entry (can be overridden for custom output)
     */
    protected output(entry: LogEntry): void;
}
/**
 * Create a logger instance with environment-based configuration
 */
export declare function createLogger(service: string): Logger;
/**
 * Default logger instance
 */
export declare const logger: Logger;
//# sourceMappingURL=logger.d.ts.map