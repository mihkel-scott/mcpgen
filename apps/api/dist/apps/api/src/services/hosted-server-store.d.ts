import type { HostedServerDeployment } from "./hosted-server-deployer.js";
export interface HostedServerRecord extends HostedServerDeployment {
    userId: string;
    name: string;
    createdAt: string;
}
export interface HostedServerStore {
    create(input: {
        deployment: HostedServerDeployment;
        name: string;
        userId: string;
    }): Promise<void>;
    listByUser(userId: string): Promise<HostedServerRecord[]>;
    deleteById(input: {
        id: string;
        userId: string;
    }): Promise<boolean>;
}
interface CreateSupabaseHostedServerStoreDependencies {
    fetchImpl?: typeof fetch;
    supabaseServiceRoleKey?: string;
    supabaseUrl?: string;
}
export declare function createSupabaseHostedServerStore(dependencies?: CreateSupabaseHostedServerStoreDependencies): HostedServerStore;
export {};
//# sourceMappingURL=hosted-server-store.d.ts.map