import { z } from "zod";

export const generateApiKeySchema = z.object({
  developerId: z.string().min(1, "developerId is required"),
  projectId: z.string().min(1, "projectId is required"),
  name: z.string().min(1, "name is required").max(100),
  permissions: z
    .array(z.string())
    .optional()
    .default(["read", "write", "delete"])
});
