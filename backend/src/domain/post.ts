export interface Reply {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  tags: string[];
  votes: number;
  answered: boolean;
  createdAt: Date;
  updatedAt: Date;
  replies: Reply[];
}

export type PostSortOption = "recent" | "votes";

export interface CreatePostInput {
  title: string;
  content: string;
  authorId: string;
  tags?: string[];
}

export interface ListPostsParams {
  sort?: PostSortOption;
  query?: string;
}

export interface AddReplyInput {
  postId: string;
  authorId: string;
  content: string;
}
