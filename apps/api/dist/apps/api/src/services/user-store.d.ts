export type UserPlan = "free" | "pro" | "team";
export interface UserStore {
    getPlanById(userId: string): Promise<UserPlan>;
    getStripeCustomerIdById(userId: string): Promise<string | null>;
    updateSubscription(input: {
        plan: UserPlan;
        stripeCustomerId?: string | null;
        userId: string;
    }): Promise<void>;
}
interface CreateSupabaseUserStoreDependencies {
    fetchImpl?: typeof fetch;
    supabaseServiceRoleKey?: string;
    supabaseUrl?: string;
}
export declare function createSupabaseUserStore(dependencies?: CreateSupabaseUserStoreDependencies): UserStore;
export {};
//# sourceMappingURL=user-store.d.ts.map