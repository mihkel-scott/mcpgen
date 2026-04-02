type UsageRecord = {
    count: number;
    month: string;
};
export type AnonymousGenerationLimitResult = {
    allowed: boolean;
    limit: number;
    remaining: number;
};
export type AnonymousGenerationLimiter = {
    consume(identifier: string): AnonymousGenerationLimitResult;
    check(identifier: string): AnonymousGenerationLimitResult;
    sessionCookieName: string;
};
export type AnonymousGenerationLimiterDependencies = {
    limit?: number;
    now?: () => Date;
    sessionCookieName?: string;
    store?: Map<string, UsageRecord>;
};
export declare function createAnonymousGenerationLimiter(dependencies?: AnonymousGenerationLimiterDependencies): AnonymousGenerationLimiter;
export {};
//# sourceMappingURL=anonymous-generation-limit.d.ts.map