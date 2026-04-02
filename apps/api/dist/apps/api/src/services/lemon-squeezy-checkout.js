const LEMONSQUEEZY_API_BASE_URL = "https://api.lemonsqueezy.com";
const PLAN_VARIANT_IDS = {
    pro: process.env.LEMONSQUEEZY_PRO_VARIANT_ID ?? "",
    team: process.env.LEMONSQUEEZY_TEAM_VARIANT_ID ?? ""
};
export function createLemonSqueezyCheckoutSessionCreator(dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const apiKey = dependencies.apiKey ?? process.env.LEMONSQUEEZY_API_KEY?.trim() ?? "";
    const storeId = dependencies.storeId ?? process.env.LEMONSQUEEZY_STORE_ID?.trim() ?? "";
    const apiBaseUrl = (dependencies.apiBaseUrl ?? LEMONSQUEEZY_API_BASE_URL).replace(/\/+$/g, "");
    return {
        async createCheckoutSession(input) {
            if (!apiKey) {
                throw new Error("Set LEMONSQUEEZY_API_KEY to create checkout sessions.");
            }
            if (!storeId) {
                throw new Error("Set LEMONSQUEEZY_STORE_ID to create checkout sessions.");
            }
            const variantId = PLAN_VARIANT_IDS[input.plan];
            if (!variantId) {
                throw new Error(`Lemon Squeezy variant ID not configured for ${input.plan} plan.`);
            }
            const checkoutData = {
                data: {
                    type: "checkouts",
                    attributes: {
                        checkout_options: {
                            embed: false,
                            media: false,
                            logo: true
                        },
                        checkout_data: {
                            email: input.customerEmail || "",
                            name: "",
                            custom: {
                                mcpgen_user_id: input.userId,
                                mcpgen_plan: input.plan
                            }
                        },
                        product_options: {
                            name: `MCPGen ${input.plan.charAt(0).toUpperCase() + input.plan.slice(1)}`,
                            description: `MCPGen ${input.plan} plan subscription`,
                            media: [],
                            redirect_url: input.successUrl,
                            receipt_button_text: "Go to Dashboard",
                            receipt_link_url: input.successUrl,
                            receipt_thank_you_note: "Thank you for subscribing to MCPGen!"
                        },
                        preview: false
                    },
                    relationships: {
                        store: {
                            data: {
                                type: "stores",
                                id: storeId
                            }
                        },
                        variant: {
                            data: {
                                type: "variants",
                                id: variantId
                            }
                        }
                    }
                }
            };
            const response = await lemonSqueezyRequest({
                apiBaseUrl,
                body: checkoutData,
                fetchImpl,
                method: "POST",
                path: "/v1/checkouts",
                apiKey
            });
            if (!response.data?.id || !response.data?.attributes?.url) {
                throw new Error("Lemon Squeezy checkout response was missing required fields.");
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
//# sourceMappingURL=lemon-squeezy-checkout.js.map