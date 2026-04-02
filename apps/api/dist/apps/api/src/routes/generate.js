import { Hono } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { createAnonymousGenerationLimiter } from "../services/anonymous-generation-limit.js";
import { generateZipFromParsedSpec } from "../services/codegen.js";
import { createSupabaseUserGenerationTracker } from "../services/user-generation-tracker.js";
import { formatZodError, validateJsonBody } from "./validation.js";
const parsedParameterSchema = z.object({
    name: z.string(),
    in: z.enum(["path", "query", "header", "cookie", "body"]),
    required: z.boolean(),
    description: z.string().optional(),
    schema: z.record(z.unknown())
});
const parsedSecuritySchemeSchema = z.object({
    id: z.string(),
    type: z.enum(["apiKey", "http", "oauth2", "openIdConnect", "none"]),
    name: z.string().optional(),
    in: z.enum(["query", "header", "cookie"]).optional(),
    scheme: z.string().optional(),
    description: z.string().optional()
});
const parsedToolSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    method: z.enum(["get", "post", "put", "patch", "delete", "head", "options"]),
    path: z.string(),
    group: z.string(),
    operationId: z.string(),
    parameters: z.array(parsedParameterSchema),
    requestBodyRequired: z.boolean(),
    responseSchema: z.record(z.unknown()).optional(),
    successStatus: z.string(),
    security: z.array(parsedSecuritySchemeSchema)
});
const parsedSpecSchema = z.object({
    title: z.string(),
    version: z.string(),
    description: z.string().optional(),
    baseUrl: z.string().optional(),
    tools: z.array(parsedToolSchema),
    securitySchemes: z.array(parsedSecuritySchemeSchema),
    rawDocument: z.custom((value) => typeof value === "object" && value !== null)
});
const generatePayloadSchema = z.object({
    parsedSpec: parsedSpecSchema,
    selectedToolIds: z.array(z.string()).optional(),
    serverName: z.string().min(1).optional()
});
export function createGenerateRoute(dependencies = {}) {
    const anonymousGenerationLimiter = dependencies.anonymousGenerationLimiter ?? createAnonymousGenerationLimiter();
    const generateZipFromParsedSpecImpl = dependencies.generateZipFromParsedSpecImpl ?? generateZipFromParsedSpec;
    const sessionIdFactory = dependencies.sessionIdFactory ?? (() => crypto.randomUUID());
    const userGenerationTracker = dependencies.userGenerationTracker ?? createSupabaseUserGenerationTracker();
    const route = new Hono();
    // Helper functions for better separation of concerns
    const validateAuthentication = (context) => {
        const authError = context.get("authError");
        if (authError) {
            throw authError;
        }
        const hasAccessToken = context.get("hasAccessToken");
        const isAuthenticated = context.get("isAuthenticated");
        if (hasAccessToken && !isAuthenticated) {
            const error = new HTTPException(401, { message: "Invalid or expired access token." });
            throw error;
        }
        return {
            accessToken: context.get("accessToken"),
            authenticatedUser: context.get("authenticatedUser"),
            isAuthenticated
        };
    };
    const handleAnonymousRateLimit = (context, isAuthenticated) => {
        if (isAuthenticated) {
            return; // Skip rate limiting for authenticated users
        }
        const sessionCookieName = anonymousGenerationLimiter.sessionCookieName;
        const existingSessionId = getCookie(context, sessionCookieName);
        const sessionId = existingSessionId ?? sessionIdFactory();
        const clientIp = getClientIp(context.req.raw.headers);
        if (!existingSessionId) {
            setCookie(context, sessionCookieName, sessionId, {
                httpOnly: true,
                maxAge: 60 * 60 * 24 * 31,
                path: "/",
                sameSite: "Lax"
            });
        }
        const limitResult = anonymousGenerationLimiter.consume(buildAnonymousIdentifier(existingSessionId, sessionId, clientIp));
        if (!limitResult.allowed) {
            const error = new HTTPException(429, {
                message: `Anonymous users can generate up to ${limitResult.limit} MCP servers per month. Sign in or try again next month.`
            });
            throw error;
        }
    };
    const processGeneration = async (context) => {
        const payload = await validateJsonBody(context.req, generatePayloadSchema);
        return await generateZipFromParsedSpecImpl(payload);
    };
    const trackUserGeneration = async (isAuthenticated, accessToken, authenticatedUser) => {
        if (isAuthenticated) {
            await userGenerationTracker.trackGeneration({
                accessToken: requireAccessToken(accessToken),
                user: requireAuthenticatedUser(authenticatedUser)
            });
        }
    };
    const formatZipResponse = (result) => {
        const filename = `${result.project.projectName}.zip`;
        return {
            body: new Uint8Array(result.zip),
            filename,
            headers: {
                "Content-Disposition": `attachment; filename="${filename}"`,
                "Content-Type": "application/zip"
            }
        };
    };
    route.post("/", async (context) => {
        try {
            // 1. Validate authentication
            const authResult = validateAuthentication(context);
            // 2. Handle rate limiting for anonymous users
            handleAnonymousRateLimit(context, authResult.isAuthenticated);
            // 3. Process the generation request
            const result = await processGeneration(context);
            // 4. Track generation for authenticated users
            await trackUserGeneration(authResult.isAuthenticated, authResult.accessToken, authResult.authenticatedUser);
            // 5. Format and return response
            const response = formatZipResponse(result);
            return context.body(response.body, 200, response.headers);
        }
        catch (error) {
            const response = toErrorResponse(error, "Failed to generate MCP server.");
            context.status(response.status);
            return context.json({ error: response.error });
        }
    });
    return route;
}
export const generateRoute = createGenerateRoute();
function requireAccessToken(accessToken) {
    if (!accessToken) {
        throw new Error("Authenticated access token missing from request context.");
    }
    return accessToken;
}
function requireAuthenticatedUser(user) {
    if (!user) {
        throw new Error("Authenticated user missing from request context.");
    }
    return user;
}
function buildAnonymousIdentifier(existingSessionId, generatedSessionId, clientIp) {
    if (existingSessionId) {
        return `session:${existingSessionId}`;
    }
    if (clientIp) {
        return `ip:${clientIp}`;
    }
    return `session:${generatedSessionId}`;
}
function getClientIp(headers) {
    const forwardedFor = headers.get("x-forwarded-for");
    if (forwardedFor) {
        const [firstIp] = forwardedFor.split(",");
        return firstIp?.trim() || null;
    }
    return headers.get("x-real-ip");
}
function toErrorResponse(error, fallbackMessage) {
    if (error instanceof HTTPException) {
        return {
            status: error.status,
            error: error.message || fallbackMessage
        };
    }
    if (error instanceof z.ZodError) {
        return {
            status: 400,
            error: formatZodError(error)
        };
    }
    if (error instanceof SyntaxError) {
        return {
            status: 400,
            error: "Request body must be valid JSON."
        };
    }
    return {
        status: 500,
        error: fallbackMessage
    };
}
//# sourceMappingURL=generate.js.map