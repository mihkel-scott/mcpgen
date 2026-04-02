import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { createLemonSqueezyCheckoutSessionCreator } from "../services/lemon-squeezy-checkout.js";
import { createLemonSqueezyPortalSessionCreator } from "../services/lemon-squeezy-portal.js";
import { createLemonSqueezyWebhookHandler, LemonSqueezyWebhookSignatureError } from "../services/lemon-squeezy-webhook.js";
import { createSupabaseUserStore } from "../services/user-store.js";
import { formatZodError, validateJsonBody } from "./validation.js";
const createCheckoutSessionPayloadSchema = z.object({
    cancelUrl: z.string().url(),
    plan: z.enum(["pro", "team"]),
    successUrl: z.string().url()
});
const createPortalSessionPayloadSchema = z.object({
    returnUrl: z.string().url()
});
export function createLemonSqueezyRoute(dependencies = {}) {
    let lemonSqueezyCheckoutSessionCreator = dependencies.lemonSqueezyCheckoutSessionCreator;
    let lemonSqueezyPortalSessionCreator = dependencies.lemonSqueezyPortalSessionCreator;
    let lemonSqueezyWebhookHandler = dependencies.lemonSqueezyWebhookHandler;
    let userStore = dependencies.userStore;
    const route = new Hono();
    route.post("/create-checkout-session", async (context) => {
        try {
            const authenticatedUser = requireAuthenticatedUser(context, "Sign in required to start Lemon Squeezy Checkout.");
            const payload = await validateJsonBody(context.req, createCheckoutSessionPayloadSchema);
            const session = await getLemonSqueezyCheckoutSessionCreator().createCheckoutSession({
                cancelUrl: payload.cancelUrl,
                customerEmail: authenticatedUser.email,
                plan: payload.plan,
                successUrl: payload.successUrl,
                userId: authenticatedUser.id
            });
            return context.json(session);
        }
        catch (error) {
            const response = toErrorResponse(error, "Failed to create Lemon Squeezy Checkout session.");
            context.status(response.status);
            return context.json({ error: response.error });
        }
    });
    route.post("/create-portal-session", async (context) => {
        try {
            const authenticatedUser = requireAuthenticatedUser(context, "Sign in required to manage Lemon Squeezy billing.");
            const payload = await validateJsonBody(context.req, createPortalSessionPayloadSchema);
            const customerId = await getUserStore().getStripeCustomerIdById(authenticatedUser.id);
            if (!customerId) {
                throw new HTTPException(400, {
                    message: "Lemon Squeezy customer not found for the authenticated user."
                });
            }
            const session = await getLemonSqueezyPortalSessionCreator().createPortalSession({
                customerId,
                returnUrl: payload.returnUrl
            });
            return context.json(session);
        }
        catch (error) {
            const response = toErrorResponse(error, "Failed to create Lemon Squeezy portal session.");
            context.status(response.status);
            return context.json({ error: response.error });
        }
    });
    route.post("/webhook", async (context) => {
        try {
            await getLemonSqueezyWebhookHandler().handleWebhook({
                body: await context.req.text(),
                signature: context.req.header("x-signature") ?? null
            });
            return context.json({ received: true });
        }
        catch (error) {
            const response = toErrorResponse(error, "Failed to process Lemon Squeezy webhook.");
            context.status(response.status);
            return context.json({ error: response.error });
        }
    });
    return route;
    function getLemonSqueezyCheckoutSessionCreator() {
        lemonSqueezyCheckoutSessionCreator ??= createLemonSqueezyCheckoutSessionCreator();
        return lemonSqueezyCheckoutSessionCreator;
    }
    function getLemonSqueezyPortalSessionCreator() {
        lemonSqueezyPortalSessionCreator ??= createLemonSqueezyPortalSessionCreator();
        return lemonSqueezyPortalSessionCreator;
    }
    function getLemonSqueezyWebhookHandler() {
        lemonSqueezyWebhookHandler ??= createLemonSqueezyWebhookHandler({
            userStore: getUserStore()
        });
        return lemonSqueezyWebhookHandler;
    }
    function getUserStore() {
        userStore ??= createSupabaseUserStore();
        return userStore;
    }
}
function requireAuthenticatedUser(context, unauthenticatedMessage) {
    const authError = context.get("authError");
    if (authError) {
        throw authError;
    }
    const accessToken = context.get("accessToken");
    const authenticatedUser = context.get("authenticatedUser");
    const hasAccessToken = context.get("hasAccessToken");
    const isAuthenticated = context.get("isAuthenticated");
    if (hasAccessToken && !isAuthenticated) {
        throw new HTTPException(401, {
            message: "Invalid or expired access token."
        });
    }
    if (!isAuthenticated || !accessToken || !authenticatedUser) {
        throw new HTTPException(401, {
            message: unauthenticatedMessage
        });
    }
    return authenticatedUser;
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
    if (error instanceof LemonSqueezyWebhookSignatureError) {
        return {
            status: 400,
            error: error.message || fallbackMessage
        };
    }
    return {
        status: 500,
        error: error instanceof Error && error.message ? error.message : fallbackMessage
    };
}
//# sourceMappingURL=lemon-squeezy.js.map