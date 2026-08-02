import { z } from "zod";

export const createProjectSchema = z.object({
  projectId: z.string().min(1, "projectId is required").max(50),
  name: z.string().min(1, "name is required").max(100),
  description: z.string().optional().default(""),
  ownerDeveloperId: z.string().optional().default(""),
  tags: z.array(z.string()).optional().default([])
});
