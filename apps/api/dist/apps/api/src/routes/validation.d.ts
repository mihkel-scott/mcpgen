import { z } from "zod";
type RequestWithValidationInputs = {
    formData(): Promise<FormData>;
    json(): Promise<unknown>;
    param(): Record<string, string>;
};
export declare function formatZodError(error: z.ZodError): string;
export declare function validateJsonBody<TSchema extends z.ZodTypeAny>(request: RequestWithValidationInputs, schema: TSchema): Promise<z.infer<TSchema>>;
export declare function validateFormData<TSchema extends z.ZodTypeAny, TPayload>(request: RequestWithValidationInputs, schema: TSchema, mapFormData: (form: FormData) => Promise<TPayload> | TPayload): Promise<z.infer<TSchema>>;
export declare function validateParams<TSchema extends z.ZodTypeAny>(request: RequestWithValidationInputs, schema: TSchema): z.infer<TSchema>;
export {};
//# sourceMappingURL=validation.d.ts.map