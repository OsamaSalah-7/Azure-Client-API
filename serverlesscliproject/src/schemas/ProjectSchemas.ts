import { z } from 'zod';

export const AzureProjectCreateSchema = z.object({
  name: z.string().nonempty("Project name is required"),
  description: z.string().nullable().optional(),
  visibility: z.union([z.literal("private"), z.literal("public")]).refine(
    (value) => value === "private" || value === "public",
    { message: "Visibility must be either 'private' or 'public'" }
  ),
});