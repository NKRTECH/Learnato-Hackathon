export type PostSortOption = "recent" | "votes";

export interface ReplyDto {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostDto {
  id: string;
  title: string;
  content: string;
  authorId: string;
  tags: string[];
  votes: number;
  answered: boolean;
  createdAt: string;
  updatedAt: string;
  replies: ReplyDto[];
}

export interface PostListResponse {
  items: PostDto[];
}
