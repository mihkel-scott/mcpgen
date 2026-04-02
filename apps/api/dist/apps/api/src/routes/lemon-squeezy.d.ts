import { Hono } from "hono";
import type { ApiAuthEnv } from "../services/supabase-auth.js";
import { type LemonSqueezyCheckoutSessionCreator } from "../services/lemon-squeezy-checkout.js";
import { type LemonSqueezyPortalSessionCreator } from "../services/lemon-squeezy-portal.js";
import { type LemonSqueezyWebhookHandler } from "../services/lemon-squeezy-webhook.js";
import { type UserStore } from "../services/user-store.js";
export type LemonSqueezyRouteDependencies = {
    lemonSqueezyCheckoutSessionCreator?: LemonSqueezyCheckoutSessionCreator;
    lemonSqueezyPortalSessionCreator?: LemonSqueezyPortalSessionCreator;
    lemonSqueezyWebhookHandler?: LemonSqueezyWebhookHandler;
    userStore?: UserStore;
};
export declare function createLemonSqueezyRoute(dependencies?: LemonSqueezyRouteDependencies): Hono<ApiAuthEnv, import("hono/types").BlankSchema, "/">;
//# sourceMappingURL=lemon-squeezy.d.ts.map