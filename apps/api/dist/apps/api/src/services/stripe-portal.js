const STRIPE_API_BASE_URL = "https://api.stripe.com";
const STRIPE_API_VERSION = "2025-02-24.acacia";
export function createStripePortalSessionCreator(dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const secretKey = dependencies.secretKey ?? process.env.STRIPE_SECRET_KEY?.trim() ?? "";
    const apiBaseUrl = (dependencies.apiBaseUrl ?? STRIPE_API_BASE_URL).replace(/\/+$/g, "");
    return {
        async createPortalSession(input) {
            if (!secretKey) {
                throw new Error("Set STRIPE_SECRET_KEY to create portal sessions.");
            }
            const session = await stripeRequest({
                apiBaseUrl,
                body: {
                    customer: input.customerId,
                    return_url: input.returnUrl
                },
                fetchImpl,
                method: "POST",
                path: "/v1/billing_portal/sessions",
                secretKey
            });
            if (!session.id || !session.url) {
                throw new Error("Stripe portal session response was missing required fields.");
            }
            return {
                id: session.id,
                url: session.url
            };
        }
    };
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
//# sourceMappingURL=stripe-portal.js.map