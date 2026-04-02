import type { AuthenticatedUser } from "./supabase-auth.js";
export interface UserGenerationTracker {
    trackGeneration(input: {
        accessToken: string;
        user: AuthenticatedUser;
    }): Promise<void>;
}
interface CreateSupabaseUserGenerationTrackerDependencies {
    fetchImpl?: typeof fetch;
    supabaseAnonKey?: string;
    supabaseUrl?: string;
}
export declare function createSupabaseUserGenerationTracker(dependencies?: CreateSupabaseUserGenerationTrackerDependencies): UserGenerationTracker;
export {};
//# sourceMappingURL=user-generation-tracker.d.ts.map