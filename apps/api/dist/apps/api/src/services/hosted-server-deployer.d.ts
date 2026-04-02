import type { ParsedApiSpec } from "@mcpgen/codegen";
import { type CloudflareDeployer } from "./cloudflare-deployer.js";
import type { AuthenticatedUser } from "./supabase-auth.js";
export interface HostedServerDeployment {
    id: string;
    projectName: string;
    specHash: string;
    status: "live";
    workerUrl: string;
}
export interface HostedServerDeployer {
    deploy(input: {
        parsedSpec: ParsedApiSpec;
        selectedToolIds?: string[];
        serverName?: string;
        user: AuthenticatedUser;
    }): Promise<HostedServerDeployment>;
}
interface CreateCloudflareHostedServerDeployerDependencies {
    compatibilityDate?: string;
    deploymentDomain?: string;
    idFactory?: () => string;
    cloudflareDeployer?: CloudflareDeployer;
}
export declare function createCloudflareHostedServerDeployer(dependencies?: CreateCloudflareHostedServerDeployerDependencies): HostedServerDeployer;
export {};
//# sourceMappingURL=hosted-server-deployer.d.ts.map