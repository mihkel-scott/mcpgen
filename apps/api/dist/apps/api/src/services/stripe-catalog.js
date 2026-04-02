const STRIPE_API_BASE_URL = "https://api.stripe.com";
const STRIPE_API_VERSION = "2025-02-24.acacia";
const PRODUCT_METADATA_KEY = "mcpgen_plan";
const PRICE_METADATA_KEY = "mcpgen_price";
const MONTHLY_PLANS = [
    {
        lookupKey: "mcpgen_pro_monthly",
        plan: "pro",
        productName: "MCPGen Pro",
        unitAmount: 1900
    },
    {
        lookupKey: "mcpgen_team_monthly",
        plan: "team",
        productName: "MCPGen Team",
        unitAmount: 4900
    }
];
export function createStripeCatalogProvisioner(dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const secretKey = dependencies.secretKey ?? process.env.STRIPE_SECRET_KEY?.trim() ?? "";
    const apiBaseUrl = (dependencies.apiBaseUrl ?? STRIPE_API_BASE_URL).replace(/\/+$/g, "");
    if (!secretKey) {
        return {
            async ensureCatalog() { }
        };
    }
    return {
        async ensureCatalog() {
            for (const plan of MONTHLY_PLANS) {
                const product = await findProduct({
                    apiBaseUrl,
                    fetchImpl,
                    plan,
                    secretKey
                }) ?? await createProduct({
                    apiBaseUrl,
                    fetchImpl,
                    plan,
                    secretKey
                });
                const existingPrice = await findMonthlyPrice({
                    apiBaseUrl,
                    fetchImpl,
                    productId: product.id,
                    secretKey,
                    unitAmount: plan.unitAmount
                });
                if (!existingPrice) {
                    await createMonthlyPrice({
                        apiBaseUrl,
                        fetchImpl,
                        plan,
                        productId: product.id,
                        secretKey
                    });
                }
            }
        }
    };
}
async function findProduct(input) {
    for await (const product of listStripeResources({
        apiBaseUrl: input.apiBaseUrl,
        fetchImpl: input.fetchImpl,
        path: "/v1/products",
        query: {
            active: "true",
            limit: "100"
        },
        secretKey: input.secretKey
    })) {
        if (product.metadata?.[PRODUCT_METADATA_KEY] === input.plan.plan) {
            return product;
        }
    }
    return null;
}
async function createProduct(input) {
    return stripeRequest({
        apiBaseUrl: input.apiBaseUrl,
        body: {
            active: "true",
            name: input.plan.productName,
            [`metadata[${PRODUCT_METADATA_KEY}]`]: input.plan.plan
        },
        fetchImpl: input.fetchImpl,
        method: "POST",
        path: "/v1/products",
        secretKey: input.secretKey
    });
}
async function findMonthlyPrice(input) {
    for await (const price of listStripeResources({
        apiBaseUrl: input.apiBaseUrl,
        fetchImpl: input.fetchImpl,
        path: "/v1/prices",
        query: {
            active: "true",
            limit: "100",
            product: input.productId,
            type: "recurring"
        },
        secretKey: input.secretKey
    })) {
        if (price.currency === "usd" &&
            price.unit_amount === input.unitAmount &&
            price.recurring?.interval === "month") {
            return price;
        }
    }
    return null;
}
async function createMonthlyPrice(input) {
    return stripeRequest({
        apiBaseUrl: input.apiBaseUrl,
        body: {
            active: "true",
            currency: "usd",
            [`metadata[${PRICE_METADATA_KEY}]`]: input.plan.lookupKey,
            [`metadata[${PRODUCT_METADATA_KEY}]`]: input.plan.plan,
            product: input.productId,
            recurring: {
                interval: "month"
            },
            lookup_key: input.plan.lookupKey,
            unit_amount: String(input.plan.unitAmount)
        },
        fetchImpl: input.fetchImpl,
        method: "POST",
        path: "/v1/prices",
        secretKey: input.secretKey
    });
}
async function* listStripeResources(input) {
    let startingAfter = null;
    do {
        const response = await stripeRequest({
            apiBaseUrl: input.apiBaseUrl,
            fetchImpl: input.fetchImpl,
            method: "GET",
            path: input.path,
            query: {
                ...input.query,
                ...(startingAfter ? { starting_after: startingAfter } : {})
            },
            secretKey: input.secretKey
        });
        for (const item of response.data) {
            yield item;
        }
        startingAfter = response.has_more ? response.data.at(-1)?.id ?? null : null;
    } while (startingAfter);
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
        body: input.body ? toFormBody(input.body).toString() : undefined
    });
    if (!response.ok) {
        const message = await response.text().catch(() => "");
        throw new Error(message || `Stripe request failed with status ${response.status}.`);
    }
    return await response.json();
}
function toFormBody(values) {
    const formBody = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) {
        if (typeof value === "string") {
            formBody.set(key, value);
            continue;
        }
        for (const [nestedKey, nestedValue] of Object.entries(value)) {
            formBody.set(`${key}[${nestedKey}]`, nestedValue);
        }
    }
    return formBody;
}
//# sourceMappingURL=stripe-catalog.js.map