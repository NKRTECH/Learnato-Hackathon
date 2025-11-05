import type { Post, Reply } from "../domain/post.js";
import type { PostDto, ReplyDto } from "../dto/post.dto.js";

export const toReplyDto = (reply: Reply): ReplyDto => ({
  id: reply.id,
  postId: reply.postId,
  authorId: reply.authorId,
  content: reply.content,
  createdAt: reply.createdAt.toISOString(),
  updatedAt: reply.updatedAt.toISOString()
});

export const toPostDto = (post: Post): PostDto => ({
  id: post.id,
  title: post.title,
  content: post.content,
  authorId: post.authorId,
  tags: post.tags,
  votes: post.votes,
  answered: post.answered,
  createdAt: post.createdAt.toISOString(),
  updatedAt: post.updatedAt.toISOString(),
  replies: post.replies.map(toReplyDto)
});
