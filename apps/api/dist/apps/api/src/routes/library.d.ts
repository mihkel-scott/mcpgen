import { Hono } from "hono";
import { generateLibraryZip, getLibraryTemplateById } from "../services/codegen.js";
type LibraryRouteDependencies = {
    generateLibraryZipImpl?: typeof generateLibraryZip;
    getLibraryTemplateByIdImpl?: typeof getLibraryTemplateById;
};
export type { LibraryRouteDependencies };
export declare function createLibraryRoute(dependencies?: LibraryRouteDependencies): Hono<import("hono/types").BlankEnv, import("hono/types").BlankSchema, "/">;
export declare const libraryRoute: Hono<import("hono/types").BlankEnv, import("hono/types").BlankSchema, "/">;
//# sourceMappingURL=library.d.ts.map