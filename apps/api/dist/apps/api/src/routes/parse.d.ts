import { Hono } from "hono";
import { parseSpecSource } from "../services/parser.js";
export type ParseRouteDependencies = {
    parseSpecSourceImpl?: typeof parseSpecSource;
};
export declare function createParseRoute(dependencies?: ParseRouteDependencies): Hono<import("hono/types").BlankEnv, import("hono/types").BlankSchema, "/">;
export declare const parseRoute: Hono<import("hono/types").BlankEnv, import("hono/types").BlankSchema, "/">;
//# sourceMappingURL=parse.d.ts.map