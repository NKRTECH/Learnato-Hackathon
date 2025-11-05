import type {
  AddReplyInput,
  CreatePostInput,
  ListPostsParams,
  Post
} from "../domain/post.js";
import { NotFoundError } from "../errors/http-error.js";
import { postsRepository } from "../repositories/posts.repository.js";
import { SOCKET_EVENTS, emitForumEvent } from "../socket/realtime.js";
import { toPostDto, toReplyDto } from "../transformers/post.transformer.js";

export const postsService = {
  async createPost(input: CreatePostInput): Promise<Post> {
    const post = await postsRepository.createPost(input);
    emitForumEvent(SOCKET_EVENTS.POST_NEW, toPostDto(post));
    return post;
  },

  async listPosts(params: ListPostsParams): Promise<Post[]> {
    return postsRepository.listPosts(params);
  },

  async getPostById(postId: string): Promise<Post> {
    const post = await postsRepository.getPostById(postId);
    if (!post) {
      throw new NotFoundError("Post not found");
    }

    return post;
  },

  async addReply(input: AddReplyInput) {
    const reply = await postsRepository.addReply(input);
    emitForumEvent(SOCKET_EVENTS.REPLY_NEW, toReplyDto(reply), input.postId);
    return reply;
  },

  async upvote(postId: string) {
    const post = await postsRepository.upvotePost(postId);
    emitForumEvent(SOCKET_EVENTS.POST_UPDATED, toPostDto(post), postId);
    return post;
  },

  async markAnswered(postId: string, answered: boolean) {
    const post = await postsRepository.markPostAnswered(postId, answered);
    emitForumEvent(SOCKET_EVENTS.POST_UPDATED, toPostDto(post), postId);
    return post;
  }
};
