import { cors } from "hono/cors";
import { Hono } from "hono";
import { createAccountRoute } from "./routes/account.js";
import { createCorsOriginResolver } from "./cors.js";
import { createDeployRoute } from "./routes/deploy.js";
import { createServersRoute } from "./routes/servers.js";
import { createSecurityHeadersMiddleware } from "./middleware/security-headers.js";
import { createRequestLimitsMiddleware } from "./middleware/request-limits.js";
import { createSecurityLoggingMiddleware } from "./middleware/security-logging.js";
import { createSupabaseAuthMiddleware } from "./services/supabase-auth.js";
import { createGenerateRoute } from "./routes/generate.js";
import { createLibraryRoute } from "./routes/library.js";
import { createParseRoute } from "./routes/parse.js";
import { createRateLimitStatusRoute } from "./routes/rate-limit-status.js";
import { createHealthRoutes } from "./routes/health.js";
import { createLemonSqueezyRoute } from "./routes/lemon-squeezy.js";
import { createServiceContainer } from "./services/service-container.js";
export function createApp(dependencies = {}) {
    // Create service container with defaults
    const services = dependencies.services || createServiceContainer();
    const app = new Hono();
    // Security middleware - applied to all routes
    app.use(createSecurityHeadersMiddleware());
    app.use(createRequestLimitsMiddleware());
    app.use(createSecurityLoggingMiddleware());
    app.use("/api/*", cors({
        origin: createCorsOriginResolver()
    }));
    app.use("/api/*", createSupabaseAuthMiddleware({
        accessTokenVerifier: dependencies.accessTokenVerifier
    }));
    app.get("/", (context) => {
        return context.json({
            name: "MCPGen API",
            status: "ok"
        });
    });
    app.route("/api/parse", createParseRoute({
        parseSpecSourceImpl: dependencies.parseSpecSourceImpl
    }));
    app.route("/api/account", createAccountRoute({
        userStore: dependencies.userStore
    }));
    app.route("/api/generate", createGenerateRoute({
        anonymousGenerationLimiter: dependencies.anonymousGenerationLimiter,
        generateZipFromParsedSpecImpl: dependencies.generateZipFromParsedSpecImpl,
        sessionIdFactory: dependencies.sessionIdFactory,
        userGenerationTracker: dependencies.userGenerationTracker
    }));
    app.route("/api/deploy", createDeployRoute({
        hostedServerDeployer: dependencies.hostedServerDeployer,
        hostedServerStore: dependencies.hostedServerStore,
        userStore: dependencies.userStore
    }));
    app.route("/api/servers", createServersRoute({
        hostedServerStore: dependencies.hostedServerStore
    }));
    app.route("/api/library", createLibraryRoute({
        generateLibraryZipImpl: dependencies.generateLibraryZipImpl,
        getLibraryTemplateByIdImpl: dependencies.getLibraryTemplateByIdImpl
    }));
    // DISABLED FOR FREE TIER LAUNCH - CEO directive to launch without payments
    // app.route("/api/stripe", createStripeRoute({
    //   stripeCheckoutSessionCreator: dependencies.stripeCheckoutSessionCreator,
    //   stripePortalSessionCreator: dependencies.stripePortalSessionCreator,
    //   stripeWebhookHandler: dependencies.stripeWebhookHandler,
    //   userStore: dependencies.userStore
    // }));
    // LEMON SQUEEZY INTEGRATION - Parallel payment processor implementation
    app.route("/api/payments", createLemonSqueezyRoute({
        lemonSqueezyCheckoutSessionCreator: dependencies.lemonSqueezyCheckoutSessionCreator,
        lemonSqueezyPortalSessionCreator: dependencies.lemonSqueezyPortalSessionCreator,
        lemonSqueezyWebhookHandler: dependencies.lemonSqueezyWebhookHandler,
        userStore: dependencies.userStore
    }));
    app.route("/api/rate-limit-status", createRateLimitStatusRoute({
        anonymousGenerationLimiter: dependencies.anonymousGenerationLimiter
    }));
    app.route("/health", createHealthRoutes());
    return app;
}
//# sourceMappingURL=app.js.map