import { type UserStore } from "./user-store.js";
export interface LemonSqueezyWebhookHandler {
    handleWebhook(input: {
        body: string;
        signature: string | null;
    }): Promise<void>;
}
export declare class LemonSqueezyWebhookSignatureError extends Error {
}
interface CreateLemonSqueezyWebhookHandlerDependencies {
    userStore?: UserStore;
    webhookSecret?: string;
}
export declare function createLemonSqueezyWebhookHandler(dependencies?: CreateLemonSqueezyWebhookHandlerDependencies): LemonSqueezyWebhookHandler;
export {};
//# sourceMappingURL=lemon-squeezy-webhook.d.ts.map