import type { AnonymousGenerationLimiter } from "./anonymous-generation-limit.js";
import type { AccessTokenVerifier } from "./supabase-auth.js";
import type { HostedServerDeployer } from "./hosted-server-deployer.js";
import type { HostedServerStore } from "./hosted-server-store.js";
import type { UserStore } from "./user-store.js";
import type { UserGenerationTracker } from "./user-generation-tracker.js";
import type { StripeCheckoutSessionCreator } from "./stripe-checkout.js";
import type { StripePortalSessionCreator } from "./stripe-portal.js";
import type { StripeWebhookHandler } from "./stripe-webhook.js";
/**
 * Authentication and authorization services
 */
export interface AuthServices {
    accessTokenVerifier: AccessTokenVerifier;
    userStore: UserStore;
}
/**
 * Rate limiting and analytics services
 */
export interface LimitingServices {
    anonymousGenerationLimiter: AnonymousGenerationLimiter;
    userGenerationTracker: UserGenerationTracker;
}
/**
 * Hosting and deployment services
 */
export interface HostingServices {
    hostedServerDeployer: HostedServerDeployer;
    hostedServerStore: HostedServerStore;
}
/**
 * Payment and subscription services
 */
export interface PaymentServices {
    stripeCheckoutSessionCreator: StripeCheckoutSessionCreator;
    stripePortalSessionCreator: StripePortalSessionCreator;
    stripeWebhookHandler: StripeWebhookHandler;
}
/**
 * Core business logic services
 */
export interface CoreServices {
    parseSpecSource: (source: any) => Promise<any>;
    generateZipFromParsedSpec: (spec: any) => Promise<any>;
    generateLibraryZip: (templateId: string) => Promise<any>;
    getLibraryTemplateById: (id: string) => Promise<any>;
    sessionIdFactory: () => string;
}
/**
 * Service container that groups related services together
 */
export interface ServiceContainer {
    auth: Partial<AuthServices>;
    limiting: Partial<LimitingServices>;
    hosting: Partial<HostingServices>;
    payments: Partial<PaymentServices>;
    core: Partial<CoreServices>;
}
/**
 * Creates a default service container with all services optional
 */
export declare function createServiceContainer(overrides?: Partial<ServiceContainer>): ServiceContainer;
/**
 * Type guard to check if a service is available
 */
export declare function hasService<T>(service: T | undefined): service is T;
//# sourceMappingURL=service-container.d.ts.map