export function formatZodError(error) {
    return error.issues.map((issue) => {
        const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
        return `${path}${issue.message}`;
    }).join("; ");
}
export async function validateJsonBody(request, schema) {
    return schema.parse(await request.json());
}
export async function validateFormData(request, schema, mapFormData) {
    return schema.parse(await mapFormData(await request.formData()));
}
export function validateParams(request, schema) {
    return schema.parse(request.param());
}
//# sourceMappingURL=validation.js.map