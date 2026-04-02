/**
 * Creates a default service container with all services optional
 */
export function createServiceContainer(overrides = {}) {
    return {
        auth: overrides.auth || {},
        limiting: overrides.limiting || {},
        hosting: overrides.hosting || {},
        payments: overrides.payments || {},
        core: overrides.core || {}
    };
}
/**
 * Type guard to check if a service is available
 */
export function hasService(service) {
    return service !== undefined;
}
//# sourceMappingURL=service-container.js.map