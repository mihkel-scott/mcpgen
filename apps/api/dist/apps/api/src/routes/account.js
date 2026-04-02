import { Hono } from "hono";
import { createSupabaseUserStore } from "../services/user-store.js";
export function createAccountRoute(dependencies = {}) {
    let userStore = dependencies.userStore;
    const route = new Hono();
    route.get("/", async (context) => {
        const authError = context.get("authError");
        if (authError) {
            context.status(500);
            return context.json({
                error: "Failed to verify access token."
            });
        }
        const hasAccessToken = context.get("hasAccessToken");
        const isAuthenticated = context.get("isAuthenticated");
        const authenticatedUser = context.get("authenticatedUser");
        if (hasAccessToken && !isAuthenticated) {
            context.status(401);
            return context.json({
                error: "Invalid or expired access token."
            });
        }
        if (!authenticatedUser) {
            context.status(401);
            return context.json({
                error: "Sign in required to load account details."
            });
        }
        const plan = await getUserStore().getPlanById(authenticatedUser.id);
        return context.json({
            plan
        });
    });
    return route;
    function getUserStore() {
        userStore ??= createSupabaseUserStore();
        return userStore;
    }
}
//# sourceMappingURL=account.js.map