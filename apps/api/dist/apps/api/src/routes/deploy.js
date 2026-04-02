import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { createCloudflareHostedServerDeployer } from "../services/hosted-server-deployer.js";
import { createSupabaseHostedServerStore } from "../services/hosted-server-store.js";
import { createSupabaseUserStore } from "../services/user-store.js";
import { formatZodError, validateJsonBody } from "./validation.js";
const parsedParameterSchema = z.object({
    name: z.string(),
    in: z.enum(["path", "query", "header", "cookie", "body"]),
    required: z.boolean(),
    description: z.string().optional(),
    schema: z.record(z.unknown()).optional()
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
const deployPayloadSchema = z.object({
    parsedSpec: parsedSpecSchema,
    selectedToolIds: z.array(z.string()).optional(),
    serverName: z.string().min(1).optional()
});
export function createDeployRoute(dependencies = {}) {
    const hostedServerDeployer = dependencies.hostedServerDeployer ?? createCloudflareHostedServerDeployer();
    let hostedServerStore = dependencies.hostedServerStore;
    let userStore = dependencies.userStore;
    const route = new Hono();
    route.post("/", async (context) => {
        try {
            const authError = context.get("authError");
            if (authError) {
                throw authError;
            }
            const accessToken = context.get("accessToken");
            const authenticatedUser = context.get("authenticatedUser");
            const hasAccessToken = context.get("hasAccessToken");
            const isAuthenticated = context.get("isAuthenticated");
            if (hasAccessToken && !isAuthenticated) {
                context.status(401);
                return context.json({
                    error: "Invalid or expired access token."
                });
            }
            if (!isAuthenticated || !accessToken || !authenticatedUser) {
                context.status(401);
                return context.json({
                    error: "Sign in required to deploy hosted MCP servers."
                });
            }
            const userPlan = await getUserStore().getPlanById(authenticatedUser.id);
            const existingHostedServers = await getHostedServerStore().listByUser(authenticatedUser.id);
            if (getHostedServerLimit(userPlan) <= existingHostedServers.length) {
                context.status(403);
                return context.json({
                    error: "Your current plan does not include hosted MCP servers. Free users can download only."
                });
            }
            const payload = await validateJsonBody(context.req, deployPayloadSchema);
            const deployment = await hostedServerDeployer.deploy({
                parsedSpec: payload.parsedSpec,
                selectedToolIds: payload.selectedToolIds,
                serverName: payload.serverName,
                user: authenticatedUser
            });
            await getHostedServerStore().create({
                deployment,
                name: payload.serverName ?? deployment.projectName,
                userId: authenticatedUser.id
            });
            return context.json(deployment);
        }
        catch (error) {
            const response = toErrorResponse(error, "Failed to deploy hosted MCP server.");
            context.status(response.status);
            return context.json({ error: response.error });
        }
    });
    return route;
    function getHostedServerStore() {
        hostedServerStore ??= createSupabaseHostedServerStore();
        return hostedServerStore;
    }
    function getUserStore() {
        userStore ??= createSupabaseUserStore();
        return userStore;
    }
}
function getHostedServerLimit(plan) {
    if (plan === "team") {
        return 10;
    }
    if (plan === "pro") {
        return 3;
    }
    return 0;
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
//# sourceMappingURL=deploy.js.map