const STRIPE_API_BASE_URL = "https://api.stripe.com";
const STRIPE_API_VERSION = "2025-02-24.acacia";
const PLAN_LOOKUP_KEYS = {
    pro: "mcpgen_pro_monthly",
    team: "mcpgen_team_monthly"
};
export function createStripeCheckoutSessionCreator(dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const secretKey = dependencies.secretKey ?? process.env.STRIPE_SECRET_KEY?.trim() ?? "";
    const apiBaseUrl = (dependencies.apiBaseUrl ?? STRIPE_API_BASE_URL).replace(/\/+$/g, "");
    return {
        async createCheckoutSession(input) {
            if (!secretKey) {
                throw new Error("Set STRIPE_SECRET_KEY to create checkout sessions.");
            }
            const priceId = await findPriceIdForPlan({
                apiBaseUrl,
                fetchImpl,
                plan: input.plan,
                secretKey
            });
            if (!priceId) {
                throw new Error(`Stripe price not found for ${input.plan} plan.`);
            }
            const session = await stripeRequest({
                apiBaseUrl,
                body: {
                    cancel_url: input.cancelUrl,
                    client_reference_id: input.userId,
                    "line_items[0][price]": priceId,
                    "line_items[0][quantity]": "1",
                    "metadata[mcpgen_plan]": input.plan,
                    "metadata[mcpgen_user_id]": input.userId,
                    mode: "subscription",
                    success_url: input.successUrl,
                    "subscription_data[metadata][mcpgen_plan]": input.plan,
                    "subscription_data[metadata][mcpgen_user_id]": input.userId,
                    ...(input.customerEmail ? { customer_email: input.customerEmail } : {})
                },
                fetchImpl,
                method: "POST",
                path: "/v1/checkout/sessions",
                secretKey
            });
            if (!session.id || !session.url) {
                throw new Error("Stripe Checkout session response was missing required fields.");
            }
            return {
                id: session.id,
                url: session.url
            };
        }
    };
}
async function findPriceIdForPlan(input) {
    const response = await stripeRequest({
        apiBaseUrl: input.apiBaseUrl,
        fetchImpl: input.fetchImpl,
        method: "GET",
        path: "/v1/prices",
        query: {
            active: "true",
            limit: "1",
            "lookup_keys[0]": PLAN_LOOKUP_KEYS[input.plan]
        },
        secretKey: input.secretKey
    });
    return response.data?.[0]?.id ?? null;
}
async function stripeRequest(input) {
    const query = new URLSearchParams(input.query);
    const url = `${input.apiBaseUrl}${input.path}${query.size > 0 ? `?${query.toString()}` : ""}`;
    const response = await input.fetchImpl(url, {
        method: input.method,
        headers: {
            Authorization: `Bearer ${input.secretKey}`,
            "Content-Type": "application/x-www-form-urlencoded",
            "Stripe-Version": STRIPE_API_VERSION
        },
        body: input.body ? new URLSearchParams(input.body).toString() : undefined
    });
    if (!response.ok) {
        const message = await response.text().catch(() => "");
        throw new Error(message || `Stripe request failed with status ${response.status}.`);
    }
    return await response.json();
}
//# sourceMappingURL=stripe-checkout.js.map