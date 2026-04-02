export interface StripeCatalogProvisioner {
    ensureCatalog(): Promise<void>;
}
interface CreateStripeCatalogProvisionerDependencies {
    apiBaseUrl?: string;
    fetchImpl?: typeof fetch;
    secretKey?: string;
}
export declare function createStripeCatalogProvisioner(dependencies?: CreateStripeCatalogProvisionerDependencies): StripeCatalogProvisioner;
export {};
//# sourceMappingURL=stripe-catalog.d.ts.map