import { Prisma, type Post as PrismaPost, type Reply as PrismaReply } from "@prisma/client";

import type {
  AddReplyInput,
  CreatePostInput,
  ListPostsParams,
  Post,
  Reply
} from "../domain/post.js";
import { NotFoundError } from "../errors/http-error.js";
import { prisma } from "../lib/prisma.js";

type PostWithReplies = Prisma.PostGetPayload<{ include: { replies: { orderBy: { createdAt: "asc" } } } }>;

const listOrderBy = (sort: ListPostsParams["sort"]) =>
  sort === "votes"
    ? [{ votes: "desc" as const }, { createdAt: "desc" as const }]
    : [{ createdAt: "desc" as const }];

const buildWhereClause = (query?: string): Prisma.PostWhereInput | undefined => {
  if (!query) return undefined;
  const trimmed = query.trim();
  if (!trimmed) return undefined;

  return {
    OR: [
      { title: { contains: trimmed } },
      { content: { contains: trimmed } },
      { authorId: { contains: trimmed } }
    ]
  } satisfies Prisma.PostWhereInput;
};

const toDomainPost = (post: PostWithReplies): Post => ({
  id: post.id,
  title: post.title,
  content: post.content,
  authorId: post.authorId,
  tags: parseTags(post),
  votes: post.votes,
  answered: post.answered,
  createdAt: post.createdAt,
  updatedAt: post.updatedAt,
  replies: post.replies.map(toDomainReply)
});

const toDomainReply = (reply: PrismaReply): Reply => ({
  id: reply.id,
  postId: reply.postId,
  authorId: reply.authorId,
  content: reply.content,
  createdAt: reply.createdAt,
  updatedAt: reply.updatedAt
});

const parseTags = (post: PrismaPost): string[] => {
  try {
    const parsed = JSON.parse(post.tagsJson);
    return Array.isArray(parsed) ? (parsed.filter((tag) => typeof tag === "string") as string[]) : [];
  } catch (error) {
    return [];
  }
};

const serialiseTags = (tags?: string[]) => JSON.stringify(tags ?? []);

const includeReplies = {
  replies: {
    orderBy: { createdAt: "asc" as const }
  }
} as const;

export const postsRepository = {
  async createPost(input: CreatePostInput): Promise<Post> {
    const created = await prisma.post.create({
      data: {
        title: input.title,
        content: input.content,
        authorId: input.authorId,
        tagsJson: serialiseTags(input.tags)
      },
      include: includeReplies
    });

    return toDomainPost(created);
  },

  async listPosts({ sort = "recent", query }: ListPostsParams): Promise<Post[]> {
    const posts = await prisma.post.findMany({
      where: buildWhereClause(query),
      orderBy: listOrderBy(sort),
      include: includeReplies
    });

    return posts.map(toDomainPost);
  },

  async getPostById(id: string): Promise<Post | undefined> {
    const post = await prisma.post.findUnique({
      where: { id },
      include: includeReplies
    });

    if (!post) return undefined;

    return toDomainPost(post);
  },

  async addReply({ postId, authorId, content }: AddReplyInput): Promise<Reply> {
    try {
      const reply = await prisma.reply.create({
        data: {
          postId,
          authorId,
          content
        }
      });

      await prisma.post.update({
        where: { id: postId },
        data: { updatedAt: new Date() }
      });

      return toDomainReply(reply);
    } catch (error) {
      throw mapError(error);
    }
  },

  async upvotePost(postId: string): Promise<Post> {
    try {
      const post = await prisma.post.update({
        where: { id: postId },
        data: {
          votes: { increment: 1 }
        },
        include: includeReplies
      });

      return toDomainPost(post);
    } catch (error) {
      throw mapError(error);
    }
  },

  async markPostAnswered(postId: string, answered = true): Promise<Post> {
    try {
      const post = await prisma.post.update({
        where: { id: postId },
        data: { answered },
        include: includeReplies
      });

      return toDomainPost(post);
    } catch (error) {
      throw mapError(error);
    }
  },

  async clear(): Promise<void> {
    await prisma.reply.deleteMany();
    await prisma.post.deleteMany();
  }
};

const mapError = (error: unknown) => {
  if (error instanceof NotFoundError) {
    return error;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    return new NotFoundError("Post not found");
  }

  return error;
};
