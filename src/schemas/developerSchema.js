import { z } from "zod";

export const createDeveloperSchema = z.object({
  name: z.string().min(1, "name is required").max(100),
  email: z.string().email("invalid email format"),
  company: z.string().optional().default(""),
  projects: z.array(z.string()).optional().default([])
});
