export class RouteError extends Error {
    status;
    constructor(status, message) {
        super(message);
        this.name = "RouteError";
        this.status = status;
    }
}
async function defaultParseOpenApiSpec(input) {
    const { parseOpenApiSpec } = await import("@mcpgen/codegen");
    return parseOpenApiSpec(input);
}
export async function parseSpecSource(input, dependencies = {}) {
    const fetchImpl = dependencies.fetchImpl ?? fetch;
    const parseOpenApiSpecImpl = dependencies.parseOpenApiSpecImpl ?? defaultParseOpenApiSpec;
    if (input.url) {
        let response;
        try {
            response = await fetchImpl(input.url);
        }
        catch {
            throw new RouteError(502, "Failed to fetch specification from URL.");
        }
        if (!response.ok) {
            throw new RouteError(502, `Failed to fetch specification from URL: ${response.status} ${response.statusText}`.trim());
        }
        return parseParsedSpec({
            source: {
                kind: "raw",
                raw: await response.text(),
                filename: input.url
            }
        }, parseOpenApiSpecImpl);
    }
    if (input.rawSpec) {
        return parseParsedSpec({
            source: {
                kind: "raw",
                raw: input.rawSpec
            }
        }, parseOpenApiSpecImpl);
    }
    throw new RouteError(400, "Either url or rawSpec is required.");
}
async function parseParsedSpec(input, parseOpenApiSpecImpl) {
    try {
        return await parseOpenApiSpecImpl(input);
    }
    catch (error) {
        throw new RouteError(400, formatInvalidSpecMessage(error));
    }
}
function formatInvalidSpecMessage(error) {
    const detail = error instanceof Error ? error.message.trim() : "";
    return detail
        ? `Invalid OpenAPI specification. ${detail}`
        : "Invalid OpenAPI specification. Check that the document is valid JSON or YAML and follows the OpenAPI schema.";
}
//# sourceMappingURL=parser.js.map