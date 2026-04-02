import SwaggerParser from "@apidevtools/swagger-parser";
import swagger2openapi from "swagger2openapi";
import YAML from "yaml";
const HTTP_METHODS = ["get", "post", "put", "patch", "delete", "head", "options"];
export async function parseOpenApiSpec(input) {
    const normalized = await loadDocument(input);
    const validated = (await SwaggerParser.validate(normalized));
    const title = validated.info?.title ?? "Generated MCP Server";
    const version = validated.info?.version ?? "1.0.0";
    const description = validated.info?.description;
    const baseUrl = extractBaseUrl(validated);
    const securitySchemes = normalizeSecuritySchemes(validated);
    const tools = extractTools(validated, securitySchemes);
    return {
        title,
        version,
        description,
        baseUrl,
        tools,
        securitySchemes,
        rawDocument: validated
    };
}
async function loadDocument(input) {
    if (input.source.kind === "url") {
        const dereferenced = (await SwaggerParser.dereference(input.source.url));
        return convertSwaggerIfNeeded(dereferenced);
    }
    const parsed = parseRawDocument(input.source.raw);
    const converted = await convertSwaggerIfNeeded(parsed);
    const dereferenced = (await dereferenceDocument(converted, input.source.filename));
    return dereferenced;
}
async function dereferenceDocument(document, filename) {
    if (!filename) {
        return SwaggerParser.dereference(document);
    }
    return SwaggerParser.dereference(filename, document);
}
function parseRawDocument(raw) {
    try {
        return JSON.parse(raw);
    }
    catch {
        return YAML.parse(raw);
    }
}
async function convertSwaggerIfNeeded(document) {
    if (!document?.swagger || document.swagger !== "2.0") {
        return document;
    }
    const result = (await swagger2openapi.convertObj(document, {}));
    return result.openapi;
}
function extractBaseUrl(document) {
    const serverUrl = document.servers?.[0]?.url;
    if (typeof serverUrl === "string" && serverUrl.length > 0) {
        return serverUrl;
    }
    if (document.host && document.basePath) {
        const scheme = Array.isArray(document.schemes) && document.schemes.length > 0 ? document.schemes[0] : "https";
        return `${scheme}://${document.host}${document.basePath}`;
    }
    return undefined;
}
function normalizeSecuritySchemes(document) {
    const entries = Object.entries(document.components?.securitySchemes ?? {});
    if (entries.length === 0) {
        return [
            {
                id: "none",
                type: "none",
                description: "No authentication required."
            }
        ];
    }
    return entries.map(([id, scheme]) => {
        const type = normalizeSecuritySchemeType(scheme.type);
        return {
            id,
            type,
            name: typeof scheme.name === "string" ? scheme.name : undefined,
            in: normalizeSecuritySchemeLocation(scheme.in),
            scheme: typeof scheme.scheme === "string" ? scheme.scheme : undefined,
            description: typeof scheme.description === "string" ? scheme.description : undefined
        };
    });
}
function normalizeSecuritySchemeType(value) {
    switch (value) {
        case "apiKey":
        case "http":
        case "oauth2":
        case "openIdConnect":
            return value;
        default:
            return "none";
    }
}
function normalizeSecuritySchemeLocation(value) {
    switch (value) {
        case "query":
        case "header":
        case "cookie":
            return value;
        default:
            return undefined;
    }
}
function extractTools(document, globalSecuritySchemes) {
    const operations = [];
    const paths = document.paths ?? {};
    for (const [path, pathItem] of Object.entries(paths)) {
        for (const method of HTTP_METHODS) {
            const operation = pathItem?.[method];
            if (!operation) {
                continue;
            }
            const operationId = operation.operationId || `${method}_${path}`;
            const group = slugify(operation.tags?.[0] ?? path.split("/").filter(Boolean)[0] ?? "default");
            const parameters = normalizeParameters(pathItem?.parameters, operation.parameters, operation.requestBody);
            const successResponse = pickSuccessResponse(operation.responses);
            const security = resolveSecurity(operation.security, document.security, globalSecuritySchemes);
            const description = operation.summary || operation.description || `${method.toUpperCase()} ${path}`;
            operations.push({
                id: `${method}:${path}`,
                name: buildToolName(operationId, method, path),
                description,
                method,
                path,
                group,
                operationId: slugify(operationId, false),
                parameters,
                requestBodyRequired: parameters.some((parameter) => parameter.in === "body" && parameter.required),
                responseSchema: successResponse?.content?.["application/json"]?.schema,
                successStatus: successResponse?.status ?? "200",
                security
            });
        }
    }
    return operations.sort((a, b) => a.name.localeCompare(b.name));
}
function normalizeParameters(pathParameters, operationParameters, requestBody) {
    const merged = [...(pathParameters ?? []), ...(operationParameters ?? [])];
    const parameters = merged.map((parameter) => ({
        name: parameter.name,
        in: parameter.in,
        required: Boolean(parameter.required),
        description: parameter.description,
        schema: parameter.schema ?? { type: "string" }
    }));
    const jsonBody = requestBody?.content?.["application/json"]?.schema;
    if (jsonBody) {
        parameters.push({
            name: "body",
            in: "body",
            required: Boolean(requestBody.required),
            description: requestBody.description ?? "JSON request body",
            schema: jsonBody
        });
    }
    return parameters;
}
function pickSuccessResponse(responses) {
    if (!responses) {
        return undefined;
    }
    const preferredStatus = Object.keys(responses).find((status) => /^2\d\d$/.test(status)) ?? Object.keys(responses)[0];
    if (!preferredStatus) {
        return undefined;
    }
    return {
        status: preferredStatus,
        ...responses[preferredStatus]
    };
}
function resolveSecurity(operationSecurity, globalSecurity, schemes) {
    if (operationSecurity && operationSecurity.length === 0) {
        return [];
    }
    if (globalSecurity && globalSecurity.length === 0) {
        return [];
    }
    const securitySet = operationSecurity ?? globalSecurity;
    if (!securitySet) {
        return schemes.filter((scheme) => scheme.type !== "none");
    }
    const ids = new Set(securitySet.flatMap((item) => Object.keys(item)));
    return schemes.filter((scheme) => ids.has(scheme.id));
}
function buildToolName(operationId, method, path) {
    if (operationId && !operationId.includes("/")) {
        return slugify(operationId, false);
    }
    const pathParts = path.split("/").filter(Boolean).map((part) => part.replace(/[{}]/g, "by"));
    return slugify([method, ...pathParts].join("_"), false);
}
function slugify(value, lower = true) {
    const normalized = value
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .replace(/_+/g, "_");
    return lower ? normalized.toLowerCase() : normalized;
}
//# sourceMappingURL=openapi.js.map