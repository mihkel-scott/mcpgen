const DEFAULT_ALLOWED_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"];
export function createCorsOriginResolver(envValue = process.env.CORS_ORIGIN) {
    const allowedOrigins = new Set(DEFAULT_ALLOWED_ORIGINS);
    for (const origin of parseConfiguredOrigins(envValue)) {
        allowedOrigins.add(origin);
    }
    return (origin) => {
        if (!origin) {
            return origin;
        }
        return allowedOrigins.has(origin) ? origin : null;
    };
}
function parseConfiguredOrigins(value) {
    if (!value) {
        return [];
    }
    return value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);
}
//# sourceMappingURL=cors.js.map