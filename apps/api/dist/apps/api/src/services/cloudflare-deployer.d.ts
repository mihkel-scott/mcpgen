import type { AuthenticatedUser } from "./supabase-auth.js";
export interface CloudflareDeployment {
    workerId: string;
    workerUrl: string;
    scriptName: string;
    subdomain: string;
}
export interface CloudflareDeployer {
    deploy(input: {
        workerCode: string;
        scriptName: string;
        subdomain?: string;
        user: AuthenticatedUser;
    }): Promise<CloudflareDeployment>;
    delete(input: {
        scriptName: string;
        user: AuthenticatedUser;
    }): Promise<boolean>;
}
interface CreateCloudflareDeployerDependencies {
    accountId?: string;
    apiToken?: string;
    workersSubdomain?: string;
    fetchImpl?: typeof fetch;
}
export declare function createCloudflareDeployer(dependencies?: CreateCloudflareDeployerDependencies): CloudflareDeployer;
export {};
//# sourceMappingURL=cloudflare-deployer.d.ts.map