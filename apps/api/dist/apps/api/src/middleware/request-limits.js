import { HTTPException } from "hono/http-exception";
const DEFAULT_CONFIG = {
    maxJsonBodySize: 10 * 1024 * 1024, // 10 MB
    maxFormBodySize: 50 * 1024 * 1024, // 50 MB for file uploads
    maxHeaderSize: 8192 // 8 KB
};
export function createRequestLimitsMiddleware(config = {}) {
    const finalConfig = { ...DEFAULT_CONFIG, ...config };
    return async (context, next) => {
        const contentLength = context.req.header("content-length");
        if (contentLength) {
            const size = parseInt(contentLength, 10);
            const contentType = context.req.header("content-type") || "";
            if (contentType.includes("application/json")) {
                if (size > finalConfig.maxJsonBodySize) {
                    throw new HTTPException(413, {
                        message: `Request body too large. Maximum JSON size: ${finalConfig.maxJsonBodySize} bytes`
                    });
                }
            }
            else if (contentType.includes("multipart/form-data") || contentType.includes("application/x-www-form-urlencoded")) {
                if (size > finalConfig.maxFormBodySize) {
                    throw new HTTPException(413, {
                        message: `Request body too large. Maximum form size: ${finalConfig.maxFormBodySize} bytes`
                    });
                }
            }
        }
        await next();
    };
}
//# sourceMappingURL=request-limits.js.map