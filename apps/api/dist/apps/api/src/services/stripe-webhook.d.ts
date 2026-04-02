import { type UserStore } from "./user-store.js";
export interface StripeWebhookHandler {
    handleWebhook(input: {
        body: string;
        signature: string | null;
    }): Promise<void>;
}
export declare class StripeWebhookSignatureError extends Error {
}
interface CreateStripeWebhookHandlerDependencies {
    nowInSecondsImpl?: () => number;
    userStore?: UserStore;
    webhookSecret?: string;
}
export declare function createStripeWebhookHandler(dependencies?: CreateStripeWebhookHandlerDependencies): StripeWebhookHandler;
export {};
//# sourceMappingURL=stripe-webhook.d.ts.map