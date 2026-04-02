export type LemonSqueezyCheckoutPlan = "pro" | "team";
export interface LemonSqueezyCheckoutSession {
    id: string;
    url: string;
}
export interface LemonSqueezyCheckoutSessionCreator {
    createCheckoutSession(input: {
        cancelUrl: string;
        customerEmail?: string | null;
        plan: LemonSqueezyCheckoutPlan;
        successUrl: string;
        userId: string;
    }): Promise<LemonSqueezyCheckoutSession>;
}
interface CreateLemonSqueezyCheckoutSessionCreatorDependencies {
    apiBaseUrl?: string;
    fetchImpl?: typeof fetch;
    apiKey?: string;
    storeId?: string;
}
export declare function createLemonSqueezyCheckoutSessionCreator(dependencies?: CreateLemonSqueezyCheckoutSessionCreatorDependencies): LemonSqueezyCheckoutSessionCreator;
export {};
//# sourceMappingURL=lemon-squeezy-checkout.d.ts.map