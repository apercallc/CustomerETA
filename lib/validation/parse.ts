import type { ZodSchema, ZodIssue } from "zod";

export type ParseResult<T> =
  | { success: true; data: T }
  | { success: false; issues: ZodIssue[] };

export function parseBody<T>(schema: ZodSchema<T>, data: unknown): ParseResult<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    return { success: false, issues: result.error.issues };
  }
  return { success: true, data: result.data };
}
