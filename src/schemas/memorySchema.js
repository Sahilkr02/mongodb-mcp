import { z } from "zod";
import { MEMORY_TYPES } from "../models/memoryTypes.js";

export const createMemorySchema = z.object({
  projectId: z.string().min(1, "projectId is required"),
  type: z.enum(MEMORY_TYPES, {
    errorMap: () => ({
      message: `Invalid type. Must be one of: ${MEMORY_TYPES.join(", ")}`
    })
  }),
  title: z.string().min(1, "title is required").max(200),
  content: z.string().min(1, "content is required"),
  tags: z.array(z.string()).default([]),
  metadata: z.record(z.any()).default({}),
  embedding: z.array(z.number()).optional()
});

export const updateMemorySchema = z.object({
  id: z.string().min(1, "id is required"),
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  tags: z.array(z.string()).optional(),
  metadata: z.record(z.any()).optional(),
  embedding: z.array(z.number()).optional()
});

export const queryMemorySchema = z.object({
  projectId: z.string().optional(),
  type: z.enum(MEMORY_TYPES).optional(),
  tag: z.string().optional(),
  query: z.string().optional(),
  limit: z.number().int().positive().max(100).default(20),
  skip: z.number().int().nonnegative().default(0)
});
