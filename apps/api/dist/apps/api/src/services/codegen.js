import { generateProject, getPrebuiltLibraryProjectById, libraryTemplates, packageProjectAsZip, parseOpenApiSpec } from "@mcpgen/codegen";
export async function generateZipFromParsedSpec(input) {
    const project = generateProject({
        parsed: input.parsedSpec,
        selectedToolIds: input.selectedToolIds,
        serverName: input.serverName
    });
    const zip = await packageProjectAsZip(project);
    return {
        parsed: input.parsedSpec,
        project,
        zip
    };
}
export async function getLibraryTemplateById(id) {
    const template = libraryTemplates.find((item) => item.id === id);
    if (!template) {
        return null;
    }
    const parsed = await parseOpenApiSpec({
        source: {
            kind: "raw",
            raw: template.rawSpec
        }
    });
    return {
        template,
        parsed
    };
}
export async function generateLibraryZip(id) {
    const template = libraryTemplates.find((item) => item.id === id);
    const project = getPrebuiltLibraryProjectById(id);
    if (!template || !project) {
        return null;
    }
    const zip = await packageProjectAsZip(project);
    return {
        template,
        project,
        zip
    };
}
//# sourceMappingURL=codegen.js.map