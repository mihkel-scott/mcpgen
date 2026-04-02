export interface LemonSqueezyPortalSession {
    id: string;
    url: string;
}
export interface LemonSqueezyPortalSessionCreator {
    createPortalSession(input: {
        customerId: string;
        returnUrl: string;
    }): Promise<LemonSqueezyPortalSession>;
}
interface CreateLemonSqueezyPortalSessionCreatorDependencies {
    apiBaseUrl?: string;
    fetchImpl?: typeof fetch;
    apiKey?: string;
}
export declare function createLemonSqueezyPortalSessionCreator(dependencies?: CreateLemonSqueezyPortalSessionCreatorDependencies): LemonSqueezyPortalSessionCreator;
export {};
//# sourceMappingURL=lemon-squeezy-portal.d.ts.map