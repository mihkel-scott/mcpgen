import { createHmac, timingSafeEqual } from "node:crypto";
import { createSupabaseUserStore } from "./user-store.js";
export class LemonSqueezyWebhookSignatureError extends Error {
}
const LEMONSQUEEZY_PLAN_VALUES = new Set(["free", "pro", "team"]);
export function createLemonSqueezyWebhookHandler(dependencies = {}) {
    const userStore = dependencies.userStore ?? createSupabaseUserStore();
    const webhookSecret = dependencies.webhookSecret ?? process.env.LEMONSQUEEZY_WEBHOOK_SECRET?.trim() ?? "";
    return {
        async handleWebhook(input) {
            if (!webhookSecret) {
                throw new Error("Set LEMONSQUEEZY_WEBHOOK_SECRET to verify Lemon Squeezy webhooks.");
            }
            verifyLemonSqueezySignature({
                body: input.body,
                secret: webhookSecret,
                signature: input.signature
            });
            const event = JSON.parse(input.body);
            const eventType = toLemonSqueezyWebhookEventType(event.meta?.event_name);
            if (!eventType) {
                return;
            }
            const userId = event.meta?.custom_data?.mcpgen_user_id;
            const planFromMeta = toUserPlan(event.meta?.custom_data?.mcpgen_plan);
            if (!userId) {
                return;
            }
            let plan;
            // Handle different event types
            switch (eventType) {
                case "order_created":
                case "subscription_created":
                case "subscription_updated":
                case "subscription_resumed":
                case "subscription_unpaused":
                    // Active subscription
                    plan = planFromMeta || "pro"; // Default to pro if plan not specified
                    break;
                case "subscription_cancelled":
                case "subscription_expired":
                case "subscription_paused":
                    // Inactive subscription - downgrade to free
                    plan = "free";
                    break;
                default:
                    return;
            }
            const customerId = event.data?.attributes?.customer_id?.toString();
            await userStore.updateSubscription({
                plan,
                stripeCustomerId: customerId, // Reusing same field for Lemon Squeezy customer ID
                userId
            });
        }
    };
}
function verifyLemonSqueezySignature(input) {
    if (!input.signature) {
        throw new LemonSqueezyWebhookSignatureError("Lemon Squeezy webhook signature is missing.");
    }
    const hmac = createHmac("sha256", input.secret);
    hmac.update(input.body);
    const expectedSignature = hmac.digest("hex");
    if (!areSecurelyEqual(input.signature, expectedSignature)) {
        throw new LemonSqueezyWebhookSignatureError("Lemon Squeezy webhook signature verification failed.");
    }
}
function areSecurelyEqual(left, right) {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    if (leftBuffer.length !== rightBuffer.length) {
        return false;
    }
    return timingSafeEqual(leftBuffer, rightBuffer);
}
function toLemonSqueezyWebhookEventType(value) {
    const validEvents = [
        "order_created",
        "subscription_created",
        "subscription_updated",
        "subscription_cancelled",
        "subscription_resumed",
        "subscription_expired",
        "subscription_paused",
        "subscription_unpaused"
    ];
    return typeof value === "string" && validEvents.includes(value) ? value : null;
}
function toUserPlan(value) {
    return typeof value === "string" && LEMONSQUEEZY_PLAN_VALUES.has(value) ? value : null;
}
//# sourceMappingURL=lemon-squeezy-webhook.js.map