import { http } from "./http";
import type { PostDto, PostListResponse } from "../types";

export interface CreatePostPayload {
  title: string;
  content: string;
  tags?: string[];
}

export interface AddReplyPayload {
  content: string;
}

export const forumApi = {
  async listPosts(params: { sort?: string; q?: string } = {}) {
    const response = await http.get<PostListResponse>("/posts", { params });
    return response.data.items;
  },

  async getPost(postId: string) {
    const response = await http.get<PostDto>(`/posts/${postId}`);
    return response.data;
  },

  async createPost(payload: CreatePostPayload) {
    const response = await http.post<PostDto>("/posts", payload);
    return response.data;
  },

  async addReply(postId: string, payload: AddReplyPayload) {
    const response = await http.post(`/posts/${postId}/replies`, payload);
    return response.data;
  },

  async upvote(postId: string) {
    const response = await http.post<PostDto>(`/posts/${postId}/upvote`);
    return response.data;
  },

  async markAnswered(postId: string, answered: boolean) {
    const response = await http.post<PostDto>(`/posts/${postId}/mark-answered`, { answered });
    return response.data;
  }
};
