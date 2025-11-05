import { z } from "zod";

export const createPostSchema = z.object({
  title: z.string().min(3).max(140),
  content: z.string().min(3).max(10_000),
  tags: z.array(z.string().min(1).max(24)).max(10).optional()
});

export const listPostsSchema = z.object({
  sort: z.enum(["recent", "votes"]).optional(),
  q: z.string().max(140).optional()
});

export const addReplySchema = z.object({
  content: z.string().min(1).max(5_000)
});

export const markAnsweredSchema = z.object({
  answered: z.boolean()
});
