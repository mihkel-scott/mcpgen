export interface AuthenticatedUser {
    id: string;
    email?: string | null;
}
export interface AccessTokenVerifier {
    verify(accessToken: string): Promise<AuthenticatedUser | boolean | null>;
}
export type ApiAuthVariables = {
    accessToken: string | null;
    authenticatedUser: AuthenticatedUser | null;
    authError: Error | null;
    hasAccessToken: boolean;
    isAuthenticated: boolean;
};
export type ApiAuthEnv = {
    Variables: ApiAuthVariables;
};
interface CreateSupabaseAccessTokenVerifierDependencies {
    fetchImpl?: typeof fetch;
    supabaseAnonKey?: string;
    supabaseUrl?: string;
}
type CreateSupabaseAuthMiddlewareDependencies = CreateSupabaseAccessTokenVerifierDependencies & {
    accessTokenVerifier?: AccessTokenVerifier;
};
export declare function createSupabaseAccessTokenVerifier(dependencies?: CreateSupabaseAccessTokenVerifierDependencies): AccessTokenVerifier;
export declare function createSupabaseAuthMiddleware(dependencies?: CreateSupabaseAuthMiddlewareDependencies): import("hono").MiddlewareHandler<ApiAuthEnv, string, {}, Response>;
export declare function getBearerToken(headers: Headers): string | null;
export {};
//# sourceMappingURL=supabase-auth.d.ts.map