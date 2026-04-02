import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { parseSpecSource, RouteError } from "../services/parser.js";
import { formatZodError, validateFormData, validateJsonBody } from "./validation.js";
import { validateFile, readFileAsText } from "../utils/file-validator.js";
const parsePayloadSchema = z.object({
    url: z.string().url().optional(),
    rawSpec: z.string().min(1).optional()
}).refine((value) => Boolean(value.url || value.rawSpec), {
    message: "Provide either a spec URL or raw spec content."
});
export function createParseRoute(dependencies = {}) {
    const parseSpecSourceImpl = dependencies.parseSpecSourceImpl ?? parseSpecSource;
    const route = new Hono();
    route.post("/", async (context) => {
        try {
            const contentType = context.req.header("content-type") ?? "";
            const payload = contentType.includes("multipart/form-data")
                ? await validateFormData(context.req, parsePayloadSchema, readMultipartPayload)
                : await validateJsonBody(context.req, parsePayloadSchema);
            const parsed = await parseSpecSourceImpl(payload);
            return context.json({
                parsedSpec: parsed,
                tools: parsed.tools
            });
        }
        catch (error) {
            const response = toErrorResponse(error, "Failed to parse specification.");
            context.status(response.status);
            return context.json({ error: response.error });
        }
    });
    return route;
}
export const parseRoute = createParseRoute();
async function readMultipartPayload(form) {
    const file = form.get("file");
    let rawSpec;
    if (file instanceof File) {
        validateFile(file);
        rawSpec = await readFileAsText(file);
    }
    else if (typeof form.get("rawSpec") === "string") {
        rawSpec = String(form.get("rawSpec"));
    }
    return {
        url: typeof form.get("url") === "string" ? String(form.get("url")) : undefined,
        rawSpec
    };
}
function toErrorResponse(error, fallbackMessage) {
    if (error instanceof RouteError) {
        return {
            status: error.status,
            error: error.message
        };
    }
    if (error instanceof HTTPException) {
        return {
            status: error.status,
            error: error.message || fallbackMessage
        };
    }
    if (error instanceof z.ZodError) {
        return {
            status: 400,
            error: formatZodError(error)
        };
    }
    if (error instanceof SyntaxError) {
        return {
            status: 400,
            error: "Request body must be valid JSON."
        };
    }
    return {
        status: 500,
        error: fallbackMessage
    };
}
//# sourceMappingURL=parse.js.map