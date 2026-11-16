import { z } from "zod";

export const productFilterSchema = z.object({
  categoryId: z.string().uuid().optional(),
  search: z.string().trim().max(100).optional(),
  origin: z.string().trim().max(100).optional(),
});

export type ProductFilterInput = z.infer<typeof productFilterSchema>;