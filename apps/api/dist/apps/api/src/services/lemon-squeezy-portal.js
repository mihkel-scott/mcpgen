const LEMONSQUEEZY_API_BASE_URL = "https://api.lemonsqueezy.com";
export function createLemonSqueezyPortalSessionCreator(dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const apiKey = dependencies.apiKey ?? process.env.LEMONSQUEEZY_API_KEY?.trim() ?? "";
    const apiBaseUrl = (dependencies.apiBaseUrl ?? LEMONSQUEEZY_API_BASE_URL).replace(/\/+$/g, "");
    return {
        async createPortalSession(input) {
            if (!apiKey) {
                throw new Error("Set LEMONSQUEEZY_API_KEY to create portal sessions.");
            }
            // Get customer portal URL directly using customer ID
            const portalData = {
                data: {
                    type: "customer-portal",
                    attributes: {
                        return_url: input.returnUrl
                    }
                }
            };
            const response = await lemonSqueezyRequest({
                apiBaseUrl,
                body: portalData,
                fetchImpl,
                method: "POST",
                path: `/v1/customers/${input.customerId}/portal`,
                apiKey
            });
            if (!response.data?.id || !response.data?.attributes?.url) {
                throw new Error("Lemon Squeezy portal session response was missing required fields.");
            }
            return {
                id: response.data.id,
                url: response.data.attributes.url
            };
        }
    };
}
async function lemonSqueezyRequest(input) {
    const query = new URLSearchParams(input.query);
    const url = `${input.apiBaseUrl}${input.path}${query.size > 0 ? `?${query.toString()}` : ""}`;
    const response = await input.fetchImpl(url, {
        method: input.method,
        headers: {
            Authorization: `Bearer ${input.apiKey}`,
            "Content-Type": "application/vnd.api+json",
            Accept: "application/vnd.api+json"
        },
        body: input.body ? JSON.stringify(input.body) : undefined
    });
    if (!response.ok) {
        const message = await response.text().catch(() => "");
        throw new Error(message || `Lemon Squeezy request failed with status ${response.status}.`);
    }
    return await response.json();
}
//# sourceMappingURL=lemon-squeezy-portal.js.map