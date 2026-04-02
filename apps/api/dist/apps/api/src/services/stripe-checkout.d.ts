export type StripeCheckoutPlan = "pro" | "team";
export interface StripeCheckoutSession {
    id: string;
    url: string;
}
export interface StripeCheckoutSessionCreator {
    createCheckoutSession(input: {
        cancelUrl: string;
        customerEmail?: string | null;
        plan: StripeCheckoutPlan;
        successUrl: string;
        userId: string;
    }): Promise<StripeCheckoutSession>;
}
interface CreateStripeCheckoutSessionCreatorDependencies {
    apiBaseUrl?: string;
    fetchImpl?: typeof fetch;
    secretKey?: string;
}
export declare function createStripeCheckoutSessionCreator(dependencies?: CreateStripeCheckoutSessionCreatorDependencies): StripeCheckoutSessionCreator;
export {};
//# sourceMappingURL=stripe-checkout.d.ts.map