export interface StripePortalSession {
    id: string;
    url: string;
}
export interface StripePortalSessionCreator {
    createPortalSession(input: {
        customerId: string;
        returnUrl: string;
    }): Promise<StripePortalSession>;
}
interface CreateStripePortalSessionCreatorDependencies {
    apiBaseUrl?: string;
    fetchImpl?: typeof fetch;
    secretKey?: string;
}
export declare function createStripePortalSessionCreator(dependencies?: CreateStripePortalSessionCreatorDependencies): StripePortalSessionCreator;
export {};
//# sourceMappingURL=stripe-portal.d.ts.map