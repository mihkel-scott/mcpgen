export function createSecurityHeadersMiddleware() {
    return async (context, next) => {
        // Content Security Policy
        context.header("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.stripe.com https://*.supabase.co; frame-ancestors 'none';");
        // HTTP Strict Transport Security
        context.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
        // Prevent clickjacking
        context.header("X-Frame-Options", "DENY");
        // Prevent MIME type sniffing
        context.header("X-Content-Type-Options", "nosniff");
        // Referrer Policy
        context.header("Referrer-Policy", "strict-origin-when-cross-origin");
        // Permissions Policy (formerly Feature Policy)
        context.header("Permissions-Policy", "geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()");
        // Remove X-Powered-By header
        context.header("X-Powered-By", "");
        await next();
    };
}
//# sourceMappingURL=security-headers.js.map