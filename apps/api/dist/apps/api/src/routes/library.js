import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { libraryTemplates, prebuiltLibraryProjects } from "@mcpgen/codegen";
import { generateLibraryZip, getLibraryTemplateById } from "../services/codegen.js";
import { formatZodError, validateParams } from "./validation.js";
const libraryParamsSchema = z.object({
    id: z.string().trim().min(1).regex(/^[a-z0-9-]+$/i, "Template id must contain only letters, numbers, and hyphens.")
});
export function createLibraryRoute(dependencies = {}) {
    const generateLibraryZipImpl = dependencies.generateLibraryZipImpl ?? generateLibraryZip;
    const getLibraryTemplateByIdImpl = dependencies.getLibraryTemplateByIdImpl ?? getLibraryTemplateById;
    const route = new Hono();
    route.get("/", (context) => {
        return context.json({
            items: libraryTemplates.map((template) => ({
                id: template.id,
                name: template.name,
                description: template.description,
                category: template.category,
                sourceUrl: template.sourceUrl,
                toolCount: prebuiltLibraryProjects[template.id]?.toolCount ?? 0
            }))
        });
    });
    route.get("/:id/download", async (context) => {
        try {
            const { id } = validateParams(context.req, libraryParamsSchema);
            const result = await generateLibraryZipImpl(id);
            if (!result) {
                return context.json({ error: "Template not found." }, { status: 404 });
            }
            return new Response(new Uint8Array(result.zip), {
                headers: {
                    "Content-Disposition": `attachment; filename="${result.project.projectName}.zip"`,
                    "Content-Type": "application/zip"
                }
            });
        }
        catch (error) {
            const response = toErrorResponse(error, "Failed to generate library template.");
            context.status(response.status);
            return context.json({ error: response.error });
        }
    });
    route.get("/:id", async (context) => {
        try {
            const { id } = validateParams(context.req, libraryParamsSchema);
            const library = await getLibraryTemplateByIdImpl(id);
            if (!library) {
                return context.json({ error: "Template not found." }, { status: 404 });
            }
            return context.json({
                id: library.template.id,
                name: library.template.name,
                description: library.template.description,
                category: library.template.category,
                sourceUrl: library.template.sourceUrl,
                toolCount: library.parsed.tools.length,
                tools: library.parsed.tools
            });
        }
        catch (error) {
            const response = toErrorResponse(error, "Failed to load library template.");
            context.status(response.status);
            return context.json({ error: response.error });
        }
    });
    return route;
}
export const libraryRoute = createLibraryRoute();
function toErrorResponse(error, fallbackMessage) {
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
    return {
        status: 500,
        error: fallbackMessage
    };
}
//# sourceMappingURL=library.js.map