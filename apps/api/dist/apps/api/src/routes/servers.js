import { Hono } from "hono";
import { createSupabaseHostedServerStore } from "../services/hosted-server-store.js";
export function createServersRoute(dependencies = {}) {
    let hostedServerStore = dependencies.hostedServerStore;
    const route = new Hono();
    route.get("/", async (context) => {
        const authentication = requireAuthenticatedUser(context);
        if ("response" in authentication) {
            return authentication.response;
        }
        try {
            const items = await getHostedServerStore().listByUser(authentication.user.id);
            return context.json({
                items
            });
        }
        catch {
            context.status(500);
            return context.json({
                error: "Failed to load hosted servers."
            });
        }
    });
    route.delete("/:id", async (context) => {
        const authentication = requireAuthenticatedUser(context);
        if ("response" in authentication) {
            return authentication.response;
        }
        try {
            const deleted = await getHostedServerStore().deleteById({
                id: context.req.param("id"),
                userId: authentication.user.id
            });
            if (!deleted) {
                context.status(404);
                return context.json({
                    error: "Hosted server not found."
                });
            }
            return context.body(null, 204);
        }
        catch {
            context.status(500);
            return context.json({
                error: "Failed to delete hosted server."
            });
        }
    });
    return route;
    function getHostedServerStore() {
        hostedServerStore ??= createSupabaseHostedServerStore();
        return hostedServerStore;
    }
}
function requireAuthenticatedUser(context) {
    const authError = context.get("authError");
    if (authError) {
        context.status(500);
        return {
            response: context.json({
                error: "Failed to verify access token."
            })
        };
    }
    const hasAccessToken = context.get("hasAccessToken");
    const isAuthenticated = context.get("isAuthenticated");
    const authenticatedUser = context.get("authenticatedUser");
    if (hasAccessToken && !isAuthenticated) {
        context.status(401);
        return {
            response: context.json({
                error: "Invalid or expired access token."
            })
        };
    }
    if (!authenticatedUser) {
        context.status(401);
        return {
            response: context.json({
                error: "Sign in required to manage hosted servers."
            })
        };
    }
    return { user: authenticatedUser };
}
//# sourceMappingURL=servers.js.map