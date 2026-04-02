/**
 * Log levels in order of severity
 */
export var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["DEBUG"] = 0] = "DEBUG";
    LogLevel[LogLevel["INFO"] = 1] = "INFO";
    LogLevel[LogLevel["WARN"] = 2] = "WARN";
    LogLevel[LogLevel["ERROR"] = 3] = "ERROR";
})(LogLevel || (LogLevel = {}));
/**
 * Structured logger with different levels and context support
 */
export class Logger {
    config;
    constructor(config) {
        this.config = config;
    }
    /**
     * Creates a child logger with additional context
     */
    child(context) {
        const childLogger = new Logger(this.config);
        childLogger.defaultContext = { ...this.defaultContext, ...context };
        return childLogger;
    }
    defaultContext = {};
    /**
     * Log debug message (lowest priority)
     */
    debug(message, context, error) {
        this.log(LogLevel.DEBUG, message, context, error);
    }
    /**
     * Log info message
     */
    info(message, context) {
        this.log(LogLevel.INFO, message, context);
    }
    /**
     * Log warning message
     */
    warn(message, context, error) {
        this.log(LogLevel.WARN, message, context, error);
    }
    /**
     * Log error message (highest priority)
     */
    error(message, context, error) {
        this.log(LogLevel.ERROR, message, context, error);
    }
    /**
     * Log request start
     */
    requestStart(method, path, requestId, userId) {
        this.info("Request started", {
            method,
            path,
            requestId,
            userId
        });
    }
    /**
     * Log request completion
     */
    requestEnd(method, path, statusCode, duration, requestId) {
        const level = statusCode >= 500 ? LogLevel.ERROR : statusCode >= 400 ? LogLevel.WARN : LogLevel.INFO;
        this.log(level, "Request completed", {
            method,
            path,
            statusCode,
            duration,
            requestId
        });
    }
    /**
     * Core logging method
     */
    log(level, message, context, error) {
        // Skip if log level is below configured threshold
        if (level < this.config.level) {
            return;
        }
        const entry = {
            timestamp: new Date().toISOString(),
            level,
            message,
            context: { ...this.defaultContext, ...context },
            error: error ? {
                name: error.name,
                message: error.message,
                stack: error.stack
            } : undefined
        };
        // Add service metadata
        if (this.config.service) {
            entry.context = entry.context || {};
            entry.context.service = this.config.service;
        }
        if (this.config.version) {
            entry.context = entry.context || {};
            entry.context.version = this.config.version;
        }
        if (this.config.environment) {
            entry.context = entry.context || {};
            entry.context.environment = this.config.environment;
        }
        this.output(entry);
    }
    /**
     * Output log entry (can be overridden for custom output)
     */
    output(entry) {
        const levelName = LogLevel[entry.level];
        if (entry.level >= LogLevel.ERROR) {
            console.error(JSON.stringify(entry));
        }
        else if (entry.level >= LogLevel.WARN) {
            console.warn(JSON.stringify(entry));
        }
        else {
            console.log(JSON.stringify(entry));
        }
    }
}
/**
 * Create a logger instance with environment-based configuration
 */
export function createLogger(service) {
    const level = getLogLevelFromEnv();
    const environment = process.env.NODE_ENV || 'development';
    const version = process.env.npm_package_version;
    return new Logger({
        level,
        service,
        environment,
        version
    });
}
/**
 * Get log level from environment variable
 */
function getLogLevelFromEnv() {
    const envLevel = process.env.LOG_LEVEL?.toUpperCase();
    switch (envLevel) {
        case 'DEBUG':
            return LogLevel.DEBUG;
        case 'INFO':
            return LogLevel.INFO;
        case 'WARN':
            return LogLevel.WARN;
        case 'ERROR':
            return LogLevel.ERROR;
        default:
            // Default to INFO in production, DEBUG in development
            return process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG;
    }
}
/**
 * Default logger instance
 */
export const logger = createLogger('mcpgen-api');
//# sourceMappingURL=logger.js.map