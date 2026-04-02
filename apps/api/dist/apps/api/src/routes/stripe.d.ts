import { Hono } from "hono";
import type { ApiAuthEnv } from "../services/supabase-auth.js";
import { type StripeCheckoutSessionCreator } from "../services/stripe-checkout.js";
import { type StripePortalSessionCreator } from "../services/stripe-portal.js";
import { type StripeWebhookHandler } from "../services/stripe-webhook.js";
import { type UserStore } from "../services/user-store.js";
export type StripeRouteDependencies = {
    stripeCheckoutSessionCreator?: StripeCheckoutSessionCreator;
    stripePortalSessionCreator?: StripePortalSessionCreator;
    stripeWebhookHandler?: StripeWebhookHandler;
    userStore?: UserStore;
};
export declare function createStripeRoute(dependencies?: StripeRouteDependencies): Hono<ApiAuthEnv, import("hono/types").BlankSchema, "/">;
//# sourceMappingURL=stripe.d.ts.map