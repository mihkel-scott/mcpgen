import { createHmac, timingSafeEqual } from "node:crypto";
import { createSupabaseUserStore } from "./user-store.js";
export class StripeWebhookSignatureError extends Error {
}
const STRIPE_SIGNATURE_TOLERANCE_IN_SECONDS = 300;
const STRIPE_PLAN_VALUES = new Set(["free", "pro", "team"]);
const STRIPE_PLAN_LOOKUP_KEYS = {
    mcpgen_pro_monthly: "pro",
    mcpgen_team_monthly: "team"
};
export function createStripeWebhookHandler(dependencies = {}) {
    const userStore = dependencies.userStore ?? createSupabaseUserStore();
    const webhookSecret = dependencies.webhookSecret ?? process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";
    const nowInSecondsImpl = dependencies.nowInSecondsImpl ?? (() => Math.floor(Date.now() / 1000));
    return {
        async handleWebhook(input) {
            if (!webhookSecret) {
                throw new Error("Set STRIPE_WEBHOOK_SECRET to verify Stripe webhooks.");
            }
            verifyStripeSignature({
                body: input.body,
                nowInSeconds: nowInSecondsImpl(),
                secret: webhookSecret,
                signature: input.signature
            });
            const event = JSON.parse(input.body);
            const eventType = toStripeWebhookEventType(event.type);
            const object = event.data?.object;
            if (!eventType || !object) {
                return;
            }
            if (eventType === "checkout.session.completed") {
                const userId = getObjectString(object, "client_reference_id") ?? getMetadataValue(object, "mcpgen_user_id");
                const plan = toUserPlan(getMetadataValue(object, "mcpgen_plan"));
                const stripeCustomerId = getObjectString(object, "customer");
                if (!userId || !plan) {
                    return;
                }
                await userStore.updateSubscription({
                    plan,
                    stripeCustomerId,
                    userId
                });
                return;
            }
            const userId = getMetadataValue(object, "mcpgen_user_id");
            if (!userId) {
                return;
            }
            const plan = eventType === "customer.subscription.deleted" ? "free" : getSubscriptionPlan(object);
            if (!plan) {
                return;
            }
            await userStore.updateSubscription({
                plan,
                stripeCustomerId: getObjectString(object, "customer"),
                userId
            });
        }
    };
}
function verifyStripeSignature(input) {
    const parsedSignature = parseStripeSignature(input.signature);
    if (!parsedSignature) {
        throw new StripeWebhookSignatureError("Stripe webhook signature is missing or invalid.");
    }
    if (Math.abs(input.nowInSeconds - parsedSignature.timestamp) > STRIPE_SIGNATURE_TOLERANCE_IN_SECONDS) {
        throw new StripeWebhookSignatureError("Stripe webhook signature timestamp is outside the allowed tolerance.");
    }
    const signedPayload = `${parsedSignature.timestamp}.${input.body}`;
    const expectedSignature = createHmac("sha256", input.secret).update(signedPayload).digest("hex");
    const hasMatchingSignature = parsedSignature.signatures.some((signature) => areSecurelyEqual(signature, expectedSignature));
    if (!hasMatchingSignature) {
        throw new StripeWebhookSignatureError("Stripe webhook signature verification failed.");
    }
}
function parseStripeSignature(signature) {
    if (!signature) {
        return null;
    }
    const fields = new Map();
    for (const part of signature.split(",")) {
        const separatorIndex = part.indexOf("=");
        if (separatorIndex <= 0) {
            continue;
        }
        const key = part.slice(0, separatorIndex).trim();
        const value = part.slice(separatorIndex + 1).trim();
        const existingValues = fields.get(key) ?? [];
        existingValues.push(value);
        fields.set(key, existingValues);
    }
    const timestamp = Number(fields.get("t")?.[0]);
    const signatures = fields.get("v1")?.filter((value) => value.length > 0) ?? [];
    if (!Number.isFinite(timestamp) || signatures.length === 0) {
        return null;
    }
    return {
        timestamp,
        signatures
    };
}
function areSecurelyEqual(left, right) {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    if (leftBuffer.length !== rightBuffer.length) {
        return false;
    }
    return timingSafeEqual(leftBuffer, rightBuffer);
}
function toStripeWebhookEventType(value) {
    return value === "checkout.session.completed"
        || value === "customer.subscription.updated"
        || value === "customer.subscription.deleted"
        ? value
        : null;
}
function getMetadataValue(object, key) {
    const metadata = object.metadata;
    if (!metadata || typeof metadata !== "object") {
        return null;
    }
    const value = metadata[key];
    return typeof value === "string" && value.length > 0 ? value : null;
}
function getObjectString(object, key) {
    const value = object[key];
    return typeof value === "string" && value.length > 0 ? value : null;
}
function toUserPlan(value) {
    return typeof value === "string" && STRIPE_PLAN_VALUES.has(value) ? value : null;
}
function getSubscriptionPlan(object) {
    const metadataPlan = toUserPlan(getMetadataValue(object, "mcpgen_plan"));
    if (metadataPlan) {
        return metadataPlan;
    }
    const items = getObjectRecord(object, "items");
    const itemList = Array.isArray(items?.data) ? items.data : [];
    for (const item of itemList) {
        if (!item || typeof item !== "object") {
            continue;
        }
        const price = getObjectRecord(item, "price");
        const priceMetadataPlan = toUserPlan(getMetadataValue(price ?? {}, "mcpgen_plan"));
        if (priceMetadataPlan) {
            return priceMetadataPlan;
        }
        const lookupKey = getObjectString(price ?? {}, "lookup_key");
        if (lookupKey && lookupKey in STRIPE_PLAN_LOOKUP_KEYS) {
            return STRIPE_PLAN_LOOKUP_KEYS[lookupKey];
        }
    }
    return null;
}
function getObjectRecord(object, key) {
    const value = object[key];
    return value && typeof value === "object" ? value : null;
}
//# sourceMappingURL=stripe-webhook.js.map